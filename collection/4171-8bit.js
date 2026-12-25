window.pixelBatch("4171-8bit",[
function(){
const bobsleigh_8bit = (() => {
  // ボブスレー　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows, ink) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, ink[row[i]]);
    });
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }

  function scene(f) {
    const p = f * TAU / N, tilt = Math.sin(p);
    const jy = f % 6 < 3 ? 0 : 1;
    const T = x => Math.round(tilt * (x - 12) / 8) + jy;
    const col = (x, y0, y1, c) => { for (let y = y0; y <= y1; y++) put(x, y + T(x), c); };
    part(() => {
      for (let x = 5; x <= 20; x++) col(x, 18, 18, "#dde3f2");
      col(3, 16, 17, "#bcc4d6"); col(4, 17, 18, "#bcc4d6"); col(21, 16, 17, "#bcc4d6");
      col(8, 17, 17, "#5d6580"); col(17, 17, 17, "#5d6580");
    });
    for (const q of [[8, "#f4f6fd", "#bcc5dc", "#3567c4"], [14, "#ffc436", "#cf8d1e", "#f4f6fd"]]) {
      const x = q[0], y = 8 + T(x);
      part(() => rect(x - 2, y + 2, 5, 4, q[3]));
      part(() => {
        art(x - 2, y - 2, [".aaa.", "aaaaa", "aaaaa", ".bbb."], { a: q[1], b: q[2] });
        rect(x, y - 1, 3, 2, "#262031"); put(x + 1, y - 1, "#a5d2ff");
      });
    }
    part(() => {
      const top = [13, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 13, 13, 14, 14, 15, 15];
      for (let x = 3; x <= 21; x++) {
        const t = top[x - 3];
        col(x, t, x > 20 ? 16 : 16, "#d02432");
        col(x, t, t, "#ff8a72");
        col(x, 16, 16, "#a3162a");
      }
      for (let x = 4; x <= 20; x++) col(x, x > 16 ? 15 : 14, x > 16 ? 15 : 14, "#ffffff");
      col(11, 13, 13, "#ffc436"); col(12, 13, 13, "#ffc436");
    });
    for (let i = 0; i < 4; i++) {
      const x = 20 - ((f + i * 5) % 18);
      for (let k = 0; k < 3; k++) dot(x + k, 21 + (i % 2), i % 2 ? "#7cc8ee" : "#aee2f6");
    }
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 4) % 12) / 12;
      dot(5 - t * 3, 19 - Math.sin(t * Math.PI * 0.8) * (3 + (i % 3) * 2), i % 2 ? "#7cb4dc" : "#aee2f6");
    }
    for (let i = 0; i < 2; i++) {
      const x = 19 - ((f * 2 + i * 9) % 16);
      for (let k = 0; k < 3; k++) dot(x + k, 3 + i * 2, "#7cc8ee");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bobsleigh_8bit;
},
function(){
const ski_goggles_8bit = (() => {
  // スキーゴーグル　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, ink) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, ink[row[i]]);
    });
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }

  function scene(f) {
    const p = f * TAU / N, dy = Math.round(Math.sin(p));
    part(() => {
      for (const x of [2, 19]) {
        rect(x, 11 + dy, 4, 1, "#42609f"); rect(x, 12 + dy, 4, 1, "#ee4640");
        rect(x, 13 + dy, 4, 2, "#f4f6fd"); rect(x, 15 + dy, 4, 1, "#2b3e78");
      }
    });
    part(() => { line(6, 7 + dy, 9, 5 + dy, "#2b3e78"); line(9, 5 + dy, 15, 5 + dy, "#2b3e78"); line(15, 5 + dy, 18, 7 + dy, "#2b3e78"); });
    part(() => art(4, 7 + dy, [
      "..wwwwwwwwwwwww..",
      ".wwwwwwwwwwwwwww.",
      "wwwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwwww",
      ".wwwwwww.wwwwwww.",
      "..ggggg...ggggg.."
    ], { w: "#f4f6fd", g: "#bcc5dc" }));
    const bow = ["#7a2ad0", "#3858e4", "#16a8e8", "#20d0a0", "#8ce040", "#ffe040", "#ff9428", "#f4486c"];
    const lens = [[1, 13], [1, 15], [1, 15], [1, 15], [1, 15], [1, 15], [1, 6], [2, 5]];
    const gx = (f % 48) / 2 - 2;
    lens.forEach((q, j) => {
      for (let i = q[0]; i <= q[1]; i++) {
        for (const k of j < 6 ? [i] : [i, 16 - i]) {
          let c = bow[Math.max(0, Math.min(7, Math.floor((k * 0.6 + j * 1.3) / 2.2)))];
          const u = k + j - gx;
          if (u >= 0 && u < 2) c = "#ffffff";
          else if (j >= 5 && j - 5 >= Math.abs((k + (f >> 2)) % 8 - 4)) c = j === 5 ? "#ffffff" : "#d4ecff";
          put(4 + k, 8 + j + dy, c);
        }
      }
    });
    for (let i = 0; i < 5; i++) {
      const x = 3 + ((i * 7) % 18) + Math.round(Math.sin(p * 2 + i)), y = 2 + ((f * (i % 2 ? 2 : 1) + i * 17) % 48) * 0.43;
      dot(x, y, "#5aa8e0");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ski_goggles_8bit;
},
function(){
const boxing_ring_8bit = (() => {
  // ボクシングリング　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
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
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const flex = f < 24 ? Math.round(Math.sin(f * TAU / 12) * 1.5 * (1 - f / 28)) : 0;
    part(() => {
      poly([[6, 10], [19, 10], [23, 18], [2, 18]], "#5a98ea");
      rect(3, 18, 19, 4, "#23408c");
      rect(3, 18, 19, 1, "#f4f6fd");
      for (let x = 4; x < 21; x += 4) rect(x, 20, 2, 1, "#ee4640");
    });
    ell(12.5, 13, 3.5, 1.6, "#a5d2ff");
    const rope = (a, b, c, bx, by) => {
      const mx = (a[0] + b[0]) / 2 + bx * flex, my = (a[1] + b[1]) / 2 + by * flex;
      line(a[0], a[1], mx, my, c, dot); line(mx, my, b[0], b[1], c, dot);
    };
    part(() => {
      for (const x of [5, 19]) { rect(x, 6, 2, 6, "#bcc4d6"); rect(x, 5, 2, 1, "#ffc436"); }
    });
    rope([7, 6], [18, 6], "#d02432", 0, 1); rope([7, 9], [18, 9], "#3567c4", 0, 1);
    rope([5, 7], [2, 12], "#d02432", -1, 0); rope([20, 7], [23, 12], "#d02432", 1, 0);
    rope([5, 10], [2, 15], "#3567c4", -1, 0); rope([20, 10], [23, 15], "#3567c4", 1, 0);
    part(() => {
      rect(2, 12, 2, 7, "#d02432"); rect(2, 11, 2, 1, "#ffc436");
      rect(21, 12, 2, 7, "#23408c"); rect(21, 11, 2, 1, "#ffc436");
    });
    rope([4, 13], [20, 13], "#d02432", 0, 1);
    rope([4, 15], [20, 15], "#ffffff", 0, 1);
    rope([4, 17], [20, 17], "#23408c", 0, 1);
    const jig = f < 20 && f % 4 < 2 ? 1 : 0;
    part(() => { ell(19 + jig, 4.5, 2.4, 2.4, "#ffc436"); put(19 + jig, 4, "#cf8d1e"); put(19 + jig, 5, "#cf8d1e"); put(18 + jig, 3, "#fff6bc"); });
    if (f < 20 && f % 8 < 5) { dot(15, 3, "#cf8d1e"); dot(14, 4, "#cf8d1e"); dot(15, 5, "#cf8d1e"); spark(22, 3, 1); }
    if (f >= 28 && f < 34) spark(3, 11, 1);
    if (f >= 36 && f < 42) spark(6, 5, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return boxing_ring_8bit;
},
function(){
const shot_put_ball_8bit = (() => {
  // 砲丸　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    let h = 0, sq = 0;
    if (f >= 14 && f < 26) h = 4 * Math.sin((f - 14) / 12 * Math.PI / 2);
    else if (f >= 26 && f < 30) h = 4;
    else if (f >= 30 && f < 36) h = 4 * (1 - Math.pow((f - 29) / 7, 2));
    if (f >= 36 && f < 40) sq = f < 38 ? 1 : 0;
    h = Math.round(h);
    part(() => {
      ell(12, 18.5, 10.4, 3.6, "#f4f6fd");
      ell(12, 18, 8.6, 2.6, (x, y) => (x * 5 + y * 3) % 7 === 0 ? "#96582a" : "#da9c58");
    });
    ell(12, 18, 6 - h * 0.5, 1.6, "#6c3c1c");
    const cy = 11.5 - h + sq, rx = 6.8 + sq * 0.6, ry = 6.8 - sq * 0.6;
    const sh = ((f * 2) % 48) * 0.45 - 9;
    part(() => ell(12, cy, rx, ry, (x, y) => {
      const nx = (x - 12) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let v = -0.42 * nx - 0.54 * ny + 0.66 * nz;
      const d = (x - 12) + (y - cy) * 0.5 - sh;
      if (d > 0 && d < 1.6 && nz > 0.35) v += 0.25;
      return v > 0.72 ? "#939bb4" : v > 0.45 ? "#676f8a" : v > 0.1 ? "#484f68" : "#31364c";
    }));
    put(9, cy - 3, "#ffffff"); put(10, cy - 4, "#d4daea"); put(9, cy - 4, "#d4daea"); put(8, cy - 3, "#d4daea");
    if (f >= 36) {
      const t = (f - 36) / 12;
      for (let i = 0; i < 10; i++) {
        const s = i % 2 ? 1 : -1;
        const x = 12 + s * (6 + (i % 3) + t * (2 + (i % 4)));
        const y = 18 - Math.sin(t * Math.PI) * (3 + (i % 5) * 1.6);
        dot(x, y, i % 3 ? "#bc7a3c" : "#96582a");
      }
    }
    if (f % 24 > 3 && f % 24 < 10) spark(9, cy - 3, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shot_put_ball_8bit;
},
function(){
const karakuri_clock_tower_8bit = (() => {
  // からくり時計　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, OUT = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const inside = (x, y) => x >= 2 && y >= 2 && x <= 22 && y <= 22;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  // 輪郭を付けない点（糸・湯気・きらめき）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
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
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重ねる部品ごとに輪郭を付ける
  function part(fn) {
    const under = g;
    g = new Array(S * S);
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = OUT;
    }
  }
  function spark(x, y, r) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? "#ffc436" : "#fff6bc";
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    let open = 0;
    if (f >= 6 && f < 12) open = (f - 5) / 6;
    else if (f >= 12 && f < 40) open = 1;
    else if (f >= 40 && f < 46) open = 1 - (f - 39) / 7;
    part(() => {
      rect(6, 8, 13, 12, "#b45434");
      rect(6, 8, 2, 12, "#d4724a");
      rect(17, 8, 2, 12, "#8a3a24");
      for (const q of [[7, 10], [16, 9], [7, 13], [17, 12]]) put(q[0], q[1], "#ee9c70");
      rect(5, 20, 15, 1, "#ffc436");
      rect(7, 21, 11, 1, "#8a93ac");
    });
    rect(7, 14, 11, 6, "#2a1630");
    [["#ee4640", 7], ["#5a98ea", 11], ["#6cc655", 15]].forEach((q, i) => {
      const y = 15 + (open === 1 && Math.sin(p * 6 + i * 2) > 0 ? 1 : 0);
      const look = open === 1 ? Math.round(Math.cos(p * 4 + i * 2)) : 0;
      rect(q[1], y, 3, 1, q[0]);
      rect(q[1], y + 1, 3, 1, "#ffd0a4");
      put(q[1] + 1 + look, y + 1, OUT);
      rect(q[1], y + 2, 3, 20 - y - 2, q[0]);
      put(q[1] + 1, y + 2, "#ffc436");
    });
    const w = Math.round(5.5 * (1 - open));
    for (const s of [-1, 1]) {
      const ww = Math.max(1, w);
      const x = s < 0 ? 7 : 18 - ww;
      rect(x, 14, ww, 6, s < 0 ? "#a25a2a" : "#713a1e");
      if (ww > 2) put(s < 0 ? x + ww - 1 : x, 17, "#ffc436");
    }
    if (w > 4) rect(12, 14, 1, 6, "#4a2416");
    part(() => {
      poly([[12.5, 2], [21, 8], [4, 8]], (x, y) => x < 12 ? "#3567c4" : "#23408c");
      rect(5, 7, 15, 1, "#ffc436");
    });
    part(() => ell(12, 10, 3.6, 3.4, "#ffc436"));
    ell(12, 10, 2.4, 2.3, "#ffffff");
    line(12, 10, 12 + Math.sin(p) * 2, 10 - Math.cos(p) * 2, OUT);
    put(13, 10, "#d02432"); put(12, 10, OUT);
    for (const s of [-1, 1]) {
      const a = Math.round(Math.sin(p * 6) * open) * s;
      const x = 12 + s * 8;
      line(12 + s * 6, 11, x, 11, "#262031", dot);
      part(() => {
        put(x, 12, "#ffe36a");
        rect(x - 1 + (a > 0 ? 1 : 0), 13, 2, 1, "#ffc436");
        rect(x - 1 + a, 14, 3, 1, "#ffc436");
        put(x + a, 15, "#cf8d1e");
      });
      if (open === 1 && f % 8 < 4) { dot(x + s * 2, 17, "#cf8d1e"); dot(x + s, 18, "#cf8d1e"); }
    }
    put(12, 2, "#ffe36a");
    if (open === 1) {
      for (let i = 0; i < 2; i++) {
        const t = ((f * 2 + i * 24) % 48) / 48;
        const x = i ? 20 : 3, y = 7 - t * 3;
        dot(x, y + 1, i ? "#9e68de" : "#d98296"); dot(x + 1, y + 1, i ? "#9e68de" : "#d98296");
        dot(x + 1, y, i ? "#9e68de" : "#d98296"); dot(x + 1, y - 1, i ? "#9e68de" : "#d98296");
      }
    }
    if (f < 6) spark(10, 8, 1);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 2; y <= 22; y++) {
      for (let x = 2; x <= 22; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? OUT : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S);
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return karakuri_clock_tower_8bit;
},
function(){
const revolving_door_8bit = (() => {
  // 回転ドア　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }

  function scene(f, t) {
    ell(11, 19, 9, 1.5, "#b4afc4");
    rect(3, 8, 17, 11, (x, y) => (y > 17 ? "#8c3a4a" : "#1d3452"));
    const a = f / N * Math.PI;
    const doors = [0, 1, 2, 3].map(i => a + i * Math.PI / 2 + 0.3).sort((p, q) => Math.sin(p) - Math.sin(q));
    for (const d of doors) {
      const ox = Math.round(11 + 6.4 * Math.cos(d)), front = Math.sin(d) > 0;
      const x0 = Math.min(11, ox), x1 = Math.max(11, ox), h = front ? 11 : 10;
      rect(x0, 8, x1 - x0 + 1, h, (x, y) => {
        if (x === ox) return front ? "#ffcb3d" : "#a8741c";
        const shine = (x + y - Math.floor(f / 2) + 48) % 12;
        if (shine === 0) return "#ffffff";
        if (shine < 3) return front ? "#d6f6ff" : "#8fd0e8";
        return front ? "#6fb6d8" : "#4f88b4";
      });
    }
    rect(11, 8, 1, 11, "#fff09a");
    for (const x of [2, 19]) rect(x, 8, 2, 12, (i) => (i === x ? "#ffcb3d" : "#cf8d1e"));
    ell(11, 7, 9, 4, (x, y) => (y > 7 ? null : x + y < 12 ? "#fff09a" : x + y < 19 ? "#ffcb3d" : "#cf8d1e"));
    rect(2, 7, 19, 1, "#cf8d1e");
    rect(11, 2, 1, 1, "#ffcb3d");
    for (let i = 0; i < 4; i++) put(5 + i * 4, 6, (i + Math.floor(f / 4)) % 3 ? "#8a5412" : "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return revolving_door_8bit;
},
function(){
const playground_spring_rider_8bit = (() => {
  // スプリング遊具　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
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
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, t) {
    const s = Math.sin(t * 2), dx = Math.round(1.4 * s), mx = Math.round(0.7 * s), dy = Math.round(0.8 * s);
    ell(11, 19.5, 6, 1.4, "#9b99b2");
    line(8, 18, 14, 17, "#f4f7ff");
    line(14, 17, 8 + mx, 16, "#6d718c");
    line(8 + mx, 16, 14 + mx, 15, "#f4f7ff");
    line(14 + mx, 15, 8 + dx, 14, "#6d718c");
    line(8 + dx, 14, 14 + dx, 13, "#f4f7ff");
    // 尻尾と胴
    rect(3 + dx, 8 - dy, 2, 3, "#e8981a");
    ell(10 + dx, 11.5 - dy * 0.5, 6, 2.6, (x, y) => (y < 11 - dy ? "#ffc62e" : "#e8981a"));
    // 頭と鼻先
    ell(15 + dx, 7 + dy, 3.6, 3.4, (x, y, nx, ny) => (nx + ny < -0.5 ? "#ffe866" : "#ffc62e"));
    rect(17 + dx, 8 + dy, 3, 2, "#ffdf9a");
    put(19 + dx, 8 + dy, "#5a2a22");
    rect(13 + dx, 3 + dy, 2, 2, "#c46a14");
    put(16 + dx, 6 + dy, f % 24 === 11 ? "#c46a14" : K);
    put(16 + dx, 9 + dy, "#ff7a5a");
    // 座席と握り棒
    rect(6 + dx, 9, 5, 2, (x, y) => (y === 9 ? "#ff6a58" : "#c22a38"));
    line(10 + dx, 9, 9 + dx, 5, "#dfe4f4");
    rect(8 + dx, 3, 2, 2, "#e0303a");
    put(12 + dx, 14, "#2f6fd0");
    if (Math.abs(s) > 0.8) {
      const x = s > 0 ? 2 : 20;
      dot(x, 14, "#8fa4d8"); dot(x, 17, "#8fa4d8");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return playground_spring_rider_8bit;
},
function(){
const daruma_tumbler_8bit = (() => {
  // 起き上がりこぼし　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function turn(cx, cy, a, fn) {
    const co = Math.cos(a), si = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - cx, dy = y - cy;
        const c = fn(dx * co + dy * si, dy * co - dx * si);
        if (c) put(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  function scene(f, t) {
    const a = f < 10 ? 0.62 * Math.sin(f / 10 * Math.PI / 2) : 0.62 * Math.exp(-(f - 10) / 15) * Math.cos((f - 10) * 0.33) * Math.min(1, (47 - f) / 6);
    const cx = 11 + Math.round(a * 3), cy = 13, co = Math.cos(a), si = Math.sin(a);
    const at = (x, y, c) => put(cx + x * co - y * si, cy + x * si + y * co, c);
    turn(cx, cy, a, (x, y) => {
      const body = (x / 7.2) ** 2 + ((y - 0.5) / 6.6) ** 2 <= 1;
      const head = (x / 5.6) ** 2 + ((y + 5) / 5.4) ** 2 <= 1;
      if (!body && !head) return null;
      if ((x / 4.3) ** 2 + ((y + 4) / 3.4) ** 2 <= 1) return "#fff0de";
      if (y < -0.5 || (head && y < 0)) return x < -3 ? "#ff6a58" : x < 3.5 ? "#e0303a" : "#b81a2c";
      if (y < 0.8) return "#ffd84a";
      return x < -3 ? "#ffffff" : x < 3.5 ? "#fbefe6" : "#dccbd2";
    });
    at(-2, -5, K); at(2, -5, K);
    at(-3, -3, "#ff8f86"); at(3, -3, "#ff8f86");
    at(-1, -3, "#8c1220"); at(0, -2, "#8c1220"); at(1, -3, "#8c1220");
    for (const q of [[0, 2], [-1, 3], [1, 3], [0, 4]]) at(q[0], q[1], "#e0303a");
    at(0, 3, "#ffd84a");
    at(-3, -8, "#ffb0a0");
    if (f >= 7 && f < 16) {
      dot(cx + 8, 6, "#8fa4d8"); dot(cx + 9, 8, "#8fa4d8");
    }
    if (f > 36 || f < 3) spark(20, 4, f % 4 < 2 ? 1 : 2, "#ffb81e");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return daruma_tumbler_8bit;
},
function(){
const pikopiko_hammer_8bit = (() => {
  // ピコピコハンマー　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function turn(cx, cy, a, fn) {
    const co = Math.cos(a), si = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - cx, dy = y - cy;
        const c = fn(dx * co + dy * si, dy * co - dx * si);
        if (c) put(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  function scene(f, t) {
    let s = 0;
    if (f >= 16 && f < 23) s = ((f - 16) / 7) ** 2;
    else if (f >= 23 && f < 32) s = 1;
    else if (f >= 32 && f < 44) { const u = (f - 32) / 12; s = 1 - u * u * (3 - 2 * u); }
    const a = -0.12 - s * 0.6 - (f < 16 ? 0.1 * Math.sin(f / 16 * Math.PI) : 0);
    const sq = f >= 23 && f < 32 ? Math.max(0, 1 - (f - 23) / 7) : 0;
    const hl = 5.5 - sq * 1.4, hw = 3.5 + sq * 0.8;
    turn(15.8, 19, a, (x, y) => {
      if (Math.abs(x) <= 1.3 && y <= 1.4 && y > -9) return x < -0.3 ? "#fff09a" : "#ffcb3d";
      const hy = y + 11.4, ax = Math.abs(x);
      if (ax > hl || Math.abs(hy) > hw) return null;
      if (ax <= 1.3) return hy < 0 ? "#ffcb3d" : "#cf8d1e";
      if (ax > hl - 2) return hy < -1 ? "#ff8a70" : hy < 1.6 ? "#f23c40" : "#a81830";
      if (Math.floor(ax) % 2 === 0) return Math.abs(hy) > hw - 1 ? null : "#74102a";
      return hy < 0 ? "#ff564a" : "#d8303a";
    });
    if (f >= 23 && f < 34) {
      const k = f - 23;
      spark(4 - Math.min(2, k >> 2), 5 - Math.min(2, k >> 2), k < 6 ? 2 : 1, "#ffb81e");
      spark(6, 19, k < 7 ? 2 : 1, "#ffb81e");
      dot(2, 12, "#4a78d8"); dot(3, 12, "#4a78d8");
      dot(11, 2, "#4a78d8"); dot(11, 3, "#4a78d8");
    } else if (f >= 18 && f < 23) {
      for (let k = 0; k < 3; k++) { dot(18 + k, 4 + k * 3, "#8fa4d8"); dot(19 + k, 5 + k * 3, "#8fa4d8"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const p of post) {
      if (p[0] < 1 || p[1] < 1 || p[0] > S - 2 || p[1] > S - 2) continue;
      ctx.fillStyle = p[2];
      ctx.fillRect(p[0], p[1], 1, 1);
    }
    return canvas;
  };
})();
return pikopiko_hammer_8bit;
},
function(){
const pin_art_toy_8bit = (() => {
  // ピンアート盤　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }

  function scene(f, t) {
    rect(4, 20, 3, 1, "#4f93bd"); rect(16, 20, 3, 1, "#4f93bd");
    rect(2, 2, 19, 18, (x, y) => (x < 4 || y < 4 ? "#bfeaf6" : x > 18 || y > 17 ? "#4f93bd" : "#8fd0e8"));
    rect(4, 4, 15, 14, (x, y) => {
      if (x % 2 || y % 2) return "#2c2e48";
      const w = Math.sin(Math.hypot(x - 11, y - 11) * 0.9 - t * 3);
      return w > 0.5 ? "#a0a8c8" : w > -0.3 ? "#6c7296" : "#4c5072";
    });
    const hand = [
      "....#......",
      "..#.#.#....",
      "..#.#.#.#..",
      "..#.#.#.#..",
      "..#.#.#.#..",
      "#.#######..",
      "##.######..",
      ".########..",
      "..######...",
      "...#####..."
    ];
    const amp = 0.62 + 0.38 * Math.cos(t);
    const lift = Math.round(amp * 1.4);
    hand.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== "#" || amp <= 0.3 - 0.01 * j) continue;
        const x = 6 + i, y = 7 + j;
        if (lift) put(x, y, "#14141e");
        put(x, y - lift, amp < 0.55 ? "#98a0c4" : (x + y) % 3 ? "#e8ecff" : "#ffffff");
      }
    });
    for (const q of [[3, 3], [19, 3], [3, 18], [19, 18]]) put(q[0], q[1], "#ffffff");
    const gx = 4 + Math.floor(f / 4) % 12;
    rect(gx, 2, 4, 1, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return pin_art_toy_8bit;
}
]);
