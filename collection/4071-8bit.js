window.pixelBatch("4071-8bit",[
function(){
const american_football_8bit = (() => {
  // アメフトボール　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function star(x, y, r, c, c2) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const BR = ["#642410", "#8c3818", "#b45424", "#dc7c3c"];
      const bob = Math.round(Math.sin(ph * 2));
      const L = 10.4, W = 6, a = -0.6, c = Math.cos(a), s = Math.sin(a), spin = ph * 2;
      const cx = 11, cy = 11 + bob;
      // 傾けた楕円球（らせん回転で縫い目が回る）
      for (let y = 1; y <= 22; y++) {
        for (let x = 1; x <= 22; x++) {
          const u = (x - cx) * c + (y - cy) * s, v = -(x - cx) * s + (y - cy) * c;
          if (Math.abs(u) > L) continue;
          const h = W * Math.pow(Math.max(0, 1 - (u / L) * (u / L)), 0.8);
          if (Math.abs(v) > h || h < 0.6) continue;
          const n = v / h;
          let col = BR[n < -0.55 ? 3 : n < 0.15 ? 2 : n < 0.65 ? 1 : 0];
          if (Math.abs(Math.abs(u) - 6.4) < 0.75) col = n > 0.35 ? "#c6cae2" : "#ffffff";
          else if (Math.cos(spin + 2.4) > 0.2 && Math.abs(v - Math.sin(spin + 2.4) * h) < 0.55) col = BR[0];
          put(x, y, col);
        }
      }
      // 白い縫い目
      if (Math.cos(spin) > -0.3) {
        const v = Math.sin(spin) * 3.6 - 0.6;
        const at = (u, dv) => [cx + u * c - (v + dv) * s, cy + u * s + (v + dv) * c];
        const p = at(-4, 0), q = at(4, 0);
        line(p[0], p[1], q[0], q[1], "#ffffff");
        if (Math.cos(spin) > 0.3) {
          for (const u of [-3, 0, 3]) {
            const m = at(u, -1.3), n = at(u, 1.3);
            put(m[0], m[1], "#ffffff"); put(n[0], n[1], "#f4f4fc");
          }
        }
      }
      // 風を切る線
      for (let i = 0; i < 3; i++) {
        const t = ((f + i * 8) % 24) / 24;
        const base = [[4, 16], [7, 19], [11, 20]][i];
        const x = base[0] + 1 - t * 2, y = base[1] + t;
        for (let k = 0; k < 3 - Math.floor(t * 2); k++) dot(x - k, y + Math.round(k * 0.6), k < 1 ? "#ffffff" : "#8cb4e8");
      }
      if (f % 24 < 8) star(4, 4, f % 24 < 4 ? 1 : 2, "#ffffff", "#ffcb3d");
      if ((f + 12) % 24 < 8) star(18, 18, 1, "#ffffff", "#ffcb3d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return american_football_8bit;
},
function(){
const boccia_ball_8bit = (() => {
  // ボッチャボール　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / (rx + 0.9), ny = (y - cy) / (ry + 0.9);
        if (nx * nx + ny * ny <= 1 && y >= 0 && y < S && x >= 0 && x < S && g[y][x]) g[y][x] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function star(x, y, r, c, c2) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const RD = ["#8c1028", "#d02438", "#ff7c74"];
      const BL = ["#14348c", "#2860cc", "#80b8ff"];
      const WH = ["#bcc4dc", "#f4f6ff", "#ffffff"];
      const ball = (cx, cy, r, ramp, rot) => {
        ring(cx, cy, r, r);
        ell(cx, cy, r, r, (nx, ny) => nx + ny > 0.55 ? ramp[0] : ramp[1]);
        for (let i = -2; i <= 2; i++) {
          put(cx + Math.cos(rot) * i * r * 0.36 - Math.sin(rot) * (i * i - 2) * 0.25, cy + Math.sin(rot) * i * r * 0.36 + Math.cos(rot) * (i * i - 2) * 0.25, ramp[0]);
        }
        put(cx - r * 0.45, cy - r * 0.5, ramp[2]);
        if (r > 3) put(cx - r * 0.45 + 1, cy - r * 0.5, ramp[2]);
      };
      // 床の影
      ell(11, 18, 9, 2.4, "#b8c0d8");
      // 奥の球
      ball(6, 9, 3.6, BL, 0.6);
      ball(14, 6, 3.5, RD, 2.2);
      ball(16.5, 11.5, 3.6, BL, 1.4);
      // 白い目標球
      const nudge = f >= 20 && f < 26 ? [1, 1, 1, 0, 0, 0][f - 20] : 0;
      ball(13.3 + nudge, 16.5, 2.4, WH, 0.3);
      // 転がって寄り添う赤球
      const t = f < 20 ? f / 20 : f < 36 ? 1 : 1 - (f - 36) / 12;
      const e = f < 20 ? 1 - (1 - t) * (1 - t) : t * t * (3 - 2 * t);
      const x = 5.6 + 1.6 * e;
      ball(x, 16, 3.8, RD, (x - 7) * 1.6);
      if (f > 1 && f < 15) {
        for (let k = 0; k < 2; k++) for (let i = 0; i < 2; i++) dot(2 + i, 10 + k * 2, i ? "#ff8c80" : "#ffffff");
      }
      if (f >= 19 && f < 29) star(11, 12, f < 22 ? 1 : f < 26 ? 2 : 1, "#ffffff", "#ffcb3d");
      if (f % 24 < 8) star(3, 3, f % 24 < 4 ? 1 : 2, "#ffffff", "#80b8ff");
      if ((f + 12) % 24 < 8) star(20, 4, 1, "#ffffff", "#ffcb3d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return boccia_ball_8bit;
},
function(){
const climbing_wall_8bit = (() => {
  // ボルダリング壁　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const WD = ["#8c5c38", "#b07c4c", "#d09c68", "#e8bc88"];
      const cols = { r: ["#f0404a", "#ffa0a0"], y: ["#ffd83c", "#fff6a8"], g: ["#3cc45c", "#a0f4a0"], b: ["#2458c0", "#a8d8ff"] };
      // 支柱
      rect(2, 4, 2, 14, "#5c6488"); rect(19, 4, 2, 14, "#444c6c");
      // 傾いた板壁
      for (let y = 2; y <= 17; y++) {
        const w = 6 + Math.floor((y - 2) / 6);
        for (let x = -w; x <= w; x++) {
          let c = y < 7 ? WD[2] : WD[3];
          if (x > 3) c = y < 7 ? WD[1] : WD[2];
          if (y === 7 || y === 12 || x === -w) c = WD[1];
          if (Math.abs(x) === 3) c = WD[1];
          put(11 + x, y, c);
        }
      }
      // 登る順に光るホールド
      const holds = [[5, 15, "g", 0], [10, 13, "y", 1], [6, 10, "r", 2], [11, 8, "b", 3], [8, 5, "y", 4], [13, 3, "g", 5], [15, 6, "r", 6], [15, 14, "b", -1], [15, 10, "r", -1], [6, 3, "b", -1]];
      const step = Math.floor(f / 6);
      holds.forEach(q => {
        const c = cols[q[2]], lit = q[3] === step, x = q[0], y = q[1];
        rect(x, y, 2, 2, c[0]); put(x, y, c[1]);
        if (lit) {
          rect(x, y, 2, 2, c[1]); put(x, y, "#ffffff");
          for (let i = 0; i < 2; i++) { dot(x + i, y - 1, "#ffffff"); dot(x + i, y + 2, "#ffffff"); dot(x - 1, y + i, "#ffffff"); dot(x + 2, y + i, "#ffffff"); }
        }
      });
      // 青いマット
      rect(2, 18, 19, 1, "#3c94f4"); rect(2, 19, 19, 2, "#2458c0");
      for (const x of [7, 15]) rect(x, 18, 1, 3, "#14307c");
      // 舞うチョークの粉
      const src = holds[Math.min(step, 6)];
      for (let i = 0; i < 6; i++) {
        const t = ((f + i * 5) % 12) / 12;
        const a = i * 2.4;
        if (t < 0.75) dot(src[0] + 0.5 + Math.cos(a) * (2 + t * 3), src[1] + 0.5 + Math.sin(a) * (1.5 + t * 2) + t * 2, "#ffffff");
      }
      for (let i = 0; i < 2; i++) {
        const t = ((f + i * 24) % 48) / 48;
        const x = [3, 13][i] + Math.floor(t * 2), y = 17 - Math.floor(t * 4);
        dot(x, y, "#ffffff"); dot(x + 1, y, "#eef2ff");
        if (t > 0.25 && t < 0.75) { dot(x, y - 1, "#eef2ff"); dot(x + 1, y + 1, "#b0b8d4"); }
      }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return climbing_wall_8bit;
},
function(){
const judo_uniform_8bit = (() => {
  // 柔道着と黒帯　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function star(x, y, r, c, c2) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const W = "#ffffff", L = "#dee0ee", V = "#bcc0da", E = "#9094b8", B = "#241e30", H = "#5c5474", M = "#3c3450";
      // 畳んだ厚手の道着
      for (let y = 7; y <= 17; y++) {
        const w = y < 10 ? 7 : y < 15 ? 8 : 9;
        for (let x = -w; x <= w; x++) put(11 + x, y, x > w - 3 ? V : x < -w + 3 ? L : W);
      }
      rect(2, 18, 19, 2, L); rect(2, 18, 19, 1, V); rect(3, 20, 17, 1, E);
      // 重なるえり
      poly([[7, 7], [15, 7], [11, 12]], E);
      for (let i = 0; i < 6; i++) { rect(13 - i, 7 + i, 2, 1, L); put(15 - i, 7 + i, E); }
      for (let i = 0; i < 6; i++) { rect(7 + i, 7 + i, 2, 1, W); put(9 + i, 7 + i, E); put(6 + i, 7 + i, V); }
      // 黒帯
      rect(2, 13, 19, 3, B); rect(2, 13, 19, 1, H);
      // ゆれる両端
      const a = Math.round(Math.sin(ph * 2)), b = Math.round(Math.sin(ph * 2 - 1.3));
      for (let i = 0; i < 5; i++) {
        const y = 16 + i;
        const xa = 9 - Math.round(i * 0.7) + (i > 2 ? a : 0);
        const xb = 12 + Math.round(i * 0.7) + (i > 2 ? b : 0);
        rect(xa, y, 2, 1, i === 3 ? "#e8b838" : M);
        rect(xb, y, 2, 1, i === 3 ? "#c8c8d8" : B);
      }
      // 固い結び目
      rect(9, 12, 5, 5, M); rect(9, 12, 5, 1, H); put(10, 13, B); put(11, 14, B); put(12, 15, B); put(12, 13, H); put(10, 15, H);
      // 気合の光
      const burst = (x, y, off) => {
        const t = (f + off) % 24;
        if (t >= 14) return;
        const r = 1 + Math.floor(t / 5);
        for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + d[0] * r, y + d[1] * r, t < 8 ? "#ff8c20" : "#ffcb3d");
        if (t < 8) star(x, y, t < 4 ? 1 : 0, "#fffbd0", "#ffcb3d");
      };
      burst(4, 4, 0);
      burst(18, 4, 12);
      burst(11, 3, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return judo_uniform_8bit;
},
function(){
const flower_clock_8bit = (() => {
  // 花時計　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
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
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function star(x, y, r, c, c2) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const ST = "#c0c4d8", SL = "#e4e8f4", SD = "#9498b4", LF = "#34983c", LL = "#68c44c";
      const cx = 11, cy = 13;
      // 斜面の縁石と植え込み
      ell(cx, cy + 1, 9.4, 6.6, SD);
      ell(cx, cy, 9.4, 6.4, (nx, ny) => ny < -0.2 ? SL : ST);
      ell(cx, cy, 8.2, 5.4, LF);
      // 赤黄紫の花の輪
      for (let i = 0; i < 20; i++) {
        const a = i * Math.PI / 10;
        put(cx + Math.cos(a) * 7.4, cy + Math.sin(a) * 4.7, i % 2 ? "#f4484c" : "#b81830");
      }
      ell(cx, cy, 6.4, 4.2, "#ffe048");
      ell(cx, cy, 5.2, 3.4, "#8a3cbc");
      // 緑の目盛り
      for (const q of [[11, 8], [11, 18], [4, 13], [18, 13]]) put(q[0], q[1], LL);
      // 白い針と秒針
      line(cx, cy, cx - 3, cy - 1, "#c8d4ec");
      line(cx, cy, cx + 3, cy - 2, "#c8d4ec");
      line(cx, cy, cx + Math.sin(ph) * 5.6, cy - Math.cos(ph) * 3.8, "#ffffff");
      put(cx, cy, "#ffcb3d");
      // 舞う蝶
      const bx = Math.round(11 + Math.sin(ph + 1) * 6), by = Math.round(4 + Math.sin(ph * 2));
      const open = Math.floor(f / 2) % 4;
      const wing = open === 2 ? 1 : open === 0 ? 3 : 2;
      for (let i = 1; i <= wing; i++) {
        for (const d of [-1, 1]) {
          put(bx + d * i, by, i === 2 ? "#c8f4ff" : "#38b8f0");
          put(bx + d * i, by - 1, "#38b8f0");
          if (i < 3) put(bx + d * i, by + 1, "#2480d0");
        }
      }
      rect(bx, by - 1, 1, 4, "#3c2c4c");
      if (f % 24 < 8) star(3, 6, f % 24 < 4 ? 0 : 1, "#ffffff", "#ffcb3d");
      if ((f + 12) % 24 < 8) star(19, 20, 1, "#ffffff", "#ffcb3d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return flower_clock_8bit;
},
function(){
const photo_cutout_board_8bit = (() => {
  // 顔はめ看板　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", g: "#7a4526", h: "#a9683a", i: "#d29658", t: "#b6e6fb", u: "#3f5fa8", y: "#6788cc", w: "#ffffff", j: "#2b2440", x: "#ff93a0", o: "#ffcb3d", c: "#d02432", p: "#fff09a", f: "#4a2a1c", r: "#ffd8b4", a: "#a3162a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const t = f / N;
    paint([
      "iiiiiiiiiiiiiiih",
      "itttttjjjjjtttth",
      "ittojjjjjjjjxxth",
      "itoojjggggjjxxth",
      "ittjgffffffgjtth",
      "ittjgffffffgjtth",
      "itwjgffffffgjtth",
      "iwwwgffffffgjyth",
      "iuuugffffffgooth",
      "iyuuugffffgooooh",
      "iuuccccggccccooh",
      "iccccccwwccccoch",
      "icwccccccccccwch",
      "icoooooooooooocg",
      "iccwccccccccwccg",
      "hhhhhhhhhhhhhhhg"
    ], 3, 2);
    box(4, 18, 2, 2, "g");
    box(16, 18, 2, 2, "g");
    // 穴から顔がひょこっと覗く
    const v = (t + 0.45) % 1;
    const k = v < 0.12 ? 0 : v < 0.3 ? (v - 0.12) / 0.18 : v < 0.75 ? 1 : v < 0.92 ? 1 - (v - 0.75) / 0.17 : 0;
    const dy = Math.round((1 - k) * 6);
    const smile = k > 0.99 && v > 0.4;
    const face = [".hhhh.", "hhrrhh", "hrrrrh", "rKrrKr", "xrrrrx", smile ? "raaaar" : "rraarr"];
    face.forEach((row, j) => {
      for (let i = 0; i < 6; i++) {
        const X = 8 + i, Y = 6 + j + dy;
        if (row[i] !== "." && Y <= 11 && !(Y === 11 && (i === 0 || i === 5))) put(X, Y, row[i]);
      }
    });
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return photo_cutout_board_8bit;
},
function(){
const fire_watchtower_8bit = (() => {
  // 火の見櫓　12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", g: "#7d3226", h: "#b34a2e", i: "#de7040", r: "#33405c", s: "#4f6288", t: "#7f98bd", n: "#cf8d1e", m: "#8a5412", o: "#ffcb3d", p: "#fff09a", y: "#9a9aa8", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    paint([
      ".....op.....",
      "...ttssss...",
      ".tttsssssrr.",
      "rrrrrrrrrrrr"
    ], 5, 2);
    box(7, 6, 1, 5, "h");
    box(14, 6, 1, 5, "g");
    // 半鐘が左右に揺れる
    const sw = Math.round(Math.sin(ph * 2));
    put(10, 6, "y"); put(11, 6, "y");
    paint(["tssr", "twsr", "tssr"], 9 + (sw > 0 ? 1 : sw < 0 ? -1 : 0), 7);
    paint(["nnnnmm"], 8 + sw, 9);
    put(10 + sw * 2, 10, "o");
    box(5, 11, 12, 1, "i");
    box(5, 12, 12, 1, "g");
    const bar = (x0, y0, x1, y1, c) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) fx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    };
    bar(8, 14, 14, 19, "g"); bar(13, 14, 7, 19, "h");
    bar(8, 13, 5, 20, "h"); bar(7, 13, 4, 20, "K");
    bar(13, 13, 16, 20, "g"); bar(14, 13, 17, 20, "K");
    // 打ち鳴らす音の弧
    for (let k = 0; k < 2; k++) {
      const u = (f / 12 + k / 2) % 1;
      const d = Math.floor(u * 3);
      const c = u < 0.4 ? "o" : "n";
      for (const s of [0, 1]) {
        const x = s ? 17 + d : 4 - d;
        const side = s ? -1 : 1;
        fx(x, 7, c); fx(x, 8, c); fx(x, 9, c);
        fx(x + side, 6, c); fx(x + side, 10, c);
      }
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return fire_watchtower_8bit;
},
function(){
const denden_drum_8bit = (() => {
  // でんでん太鼓　12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", g: "#8c4f28", h: "#bd7a3c", i: "#e6ad66", t: "#f4e3bf", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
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
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const swing = Math.sin(ph);
    // 柄（金の帯がくるくる回る）
    for (let y = 14; y <= 19; y++) {
      const band = (y * 2 - Math.floor(f / 2) + 48) % 6 < 2;
      put(10, y, band ? "o" : "d");
      put(11, y, band ? "n" : "b");
    }
    paint(["de", "cb"], 10, 2);
    // 太鼓（回転で幅がわずかに変わる）
    const narrow = Math.abs(Math.cos(ph)) > 0.7 ? 1 : 0;
    ell(10.5, 8.5, 5.6 - narrow, 5.7, (x, y) => x + y < 17 ? "i" : x + y > 22 ? "g" : "h");
    ell(10.5, 8.5, 3.9 - narrow, 4, "t");
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI * 2 / 3 - ph;
      put(10.5 + Math.cos(a) * 1.7, 8.5 + Math.sin(a) * 1.7, "c");
      put(10.5 + Math.cos(a - 0.9) * 2.1, 8.5 + Math.sin(a - 0.9) * 2.1, "d");
    }
    // 紐と玉
    for (const side of [-1, 1]) {
      const hit = Math.max(0, -swing * side);
      const out = 1 - hit;
      const bx = side < 0 ? Math.round(5 - out * 3) : Math.round(15 + out * 3);
      const by = Math.round(9 + out * 4);
      line(side < 0 ? 5 : 16, 8, bx + (side < 0 ? 1 : 0), by, "c");
      paint(["ed", "cb"], bx, by);
      if (hit > 0.95) {
        const x = side < 0 ? 3 : 18;
        fx(x, 5, "o"); fx(x - side, 6, "o"); fx(x, 14, "o"); fx(x - side, 13, "o");
      }
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return denden_drum_8bit;
},
function(){
const pompom_boat_8bit = (() => {
  // ポンポン船　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", h: "#4a93e0", g: "#2c62b8", i: "#8cc6f6", o: "#ffcb3d", p: "#fff09a", n: "#cf8d1e", v: "#fff3dc", V: "#e3cbb0", r: "#5cc3e6", s: "#a6e6f4", q: "#2f8fc4", u: "#c3cbdb", t: "#8a93a8", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const dy = Math.round(Math.sin(ph * 2));
    paint(["oon", "dcb", "vvV", "dcb", "dcb"], 9, 5 + dy);
    paint([".ddddddd.", "cccccccccb", ".vhivhivV", ".vggvggvV"], 5, 10 + dy);
    const fl = Math.floor(f / 3) % 4 === 1 ? 1 : 0;
    put(17 + fl, 9 + dy, "o");
    paint(["op", "nn"], 17, 10 + dy);
    paint(["v", "v"], 17, 12 + dy);
    paint([
      "iiihhhhhhhhhgggg",
      ".oooooooooooooo.",
      "..dccccccccbbb.."
    ], 3, 14 + dy);
    // 波
    for (let x = 2; x <= 19; x++) {
      const top = 17 + (Math.floor((x + f / 3) / 3) % 2);
      for (let y = top; y <= 19; y++) {
        if (y === 19 && (x === 2 || x === 19)) continue;
        put(x, y, y === top ? "s" : y === 19 ? "q" : "r");
      }
    }
    // 後ろの白い泡
    for (let k = 0; k < 3; k++) {
      const u = (f / 16 + k / 3) % 1;
      fx(5 - u * 3, 17 - Math.sin(u * Math.PI) * 2, "w");
    }
    // 輪の煙
    for (let k = 0; k < 2; k++) {
      const u = (f / 24 + k / 2) % 1;
      const x = Math.round(8 - u * 5), y = Math.round(4 + dy * (1 - u) - u * 1.5);
      const c = u < 0.55 ? "u" : "t";
      if (u < 0.3) { fx(x, y, c); fx(x + 1, y, c); fx(x, y + 1, c); fx(x + 1, y + 1, c); }
      else { fx(x, y - 1, c); fx(x + 1, y - 1, c); fx(x - 1, y, c); fx(x + 2, y, c); fx(x, y + 1, c); fx(x + 1, y + 1, c); }
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return pompom_boat_8bit;
},
function(){
const paper_tiger_bobble_8bit = (() => {
  // 張り子の虎　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#8a4a0e", g: "#d8860f", h: "#f7b21c", i: "#ffd94a", y: "#3a2440", v: "#fff3dc", V: "#e3cbb0", c: "#d02432", x: "#ff9a8a", o: "#ffcb3d", n: "#cf8d1e", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const hx = Math.round(1.2 * Math.sin(ph * 2)), hy = Math.round(Math.sin(ph * 4));
    const tw = Math.round(Math.sin(ph * 2) * 0.8);
    // 尾
    paint(["yy", ".y"], 3 + tw, 5);
    paint(["h.", "y.", "h.", ".h", ".y", ".h"], 2 + Math.max(0, tw), 7);
    // 胴と四本足
    paint([
      ".iiyiiyii..",
      "hhhyhhyhhh.",
      "hhhyhhyhhhh",
      "hhhhhhhhhhg",
      "hhvvvvvvhhg"
    ], 3, 11);
    for (const x of [4, 12]) paint(["hg", "yy", "hg", "vV"], x, 16);
    for (const x of [7, 15]) paint(["g", "f", "g", "V"], x, 16);
    // 首の赤い紐と鈴
    paint(["cccc"], 10, 14);
    put(11 + (hx > 0 ? 1 : 0), 15, "o");
    // 首振りの頭（胴との境目に輪郭）
    const edge = (x, y) => { if (y >= 0 && y < S && g[y][x]) put(x, y, "K"); };
    for (let y = 7; y <= 13; y++) edge(7 + hx, y + hy);
    for (let x = 9; x <= 17; x++) edge(x + hx, 13 + hy);
    paint([
      ".ii.....ii.",
      "icxiiyiicxi",
      ".iiiiyiiih.",
      "iwKhhyhhwKh",
      "yKKhhhhhKKy",
      "hhhvvcvvhhh",
      "yhvvcccvvhy",
      ".hhvcxcvhh.",
      "..hhhhhhh.."
    ], 8 + hx, 4 + hy);
    for (const s of [0, 1]) {
      const x = 8 + hx + (s ? 10 : 0);
      fx(x + (s ? 1 : -1), 9 + hy, "w"); fx(x + (s ? 1 : -1), 11 + hy, "w");
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return paper_tiger_bobble_8bit;
}
]);
