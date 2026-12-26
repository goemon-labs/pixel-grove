window.pixelBatch("5271-8bit",[
function(){
const articulated_bus_8bit = (() => {
  // 蛇腹でつながる連節バス　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const stretch = Math.round(Math.sin(ph * 2) * 0.9);
    const bend = Math.round(Math.sin(ph * 2 + 1.4) * 0.9);
    const spin = Math.floor(f / 3) % 2;
    const bounce = (k) => Math.floor((f + k * 6) / 6) % 2 ? -1 : 0;
    const rx = stretch > 0 ? 2 : 3, fx = stretch < 0 ? 11 : 12;
    const w = 6;
    const ry = 7 + bounce(0) + bend, fy = 7 + bounce(1);
    // 蛇腹
    for (let x = rx + w; x < fx; x++) {
      const y = x < 10 ? ry : fy;
      rect(x, y + 1, 1, 9, x % 2 ? "#4a4660" : "#a8aec2");
      put(x, y + 1 + (x % 2), "#e8ecf6");
    }
    const body = (x, y, w) => {
      part(() => {
        rect(x, y, w, 10, "#3b7ddd");
        rect(x, y, w, 1, "#e8ecf6"); rect(x, y + 1, w, 5, "#63aef5");
        rect(x, y + 6, w, 1, "#ffffff"); rect(x, y + 9, w, 1, "#2a50a8");
      });
    };
    body(rx, ry, w);
    body(fx, fy, 8);
    for (const x of [rx + 1, rx + 3]) { rect(x, ry + 2, 2, 3, "#e4f8ff"); put(x, ry + 4, "#8fd0ff"); }
    rect(fx + 1, fy + 2, 2, 3, "#e4f8ff"); put(fx + 1, fy + 4, "#8fd0ff");
    rect(fx + 4, fy + 2, 1, 7, "#2c2840"); put(fx + 4, fy + 3, "#8fd0ff");
    rect(fx + 6, fy + 2, 2, 3, "#e4f8ff");
    put(fx + 7, fy + 8, "#fff09a"); put(rx, ry + 8, "#ec3d3c");
    part(() => { rect(rx + 1, ry - 2, 4, 2, "#b9c0d4"); rect(fx + 2, fy - 2, 3, 2, "#b9c0d4"); });
    for (const [x, y] of [[rx + 1, ry + 9], [fx + 1, fy + 9], [fx + 5, fy + 9]]) {
      part(() => { rect(x, y, 3, 3, "#2c2840"); });
      put(x + 1, y + 1, "#e8ecf6"); put(x + 1 + (spin ? 1 : 0), y + 1 + (spin ? 0 : 1), "#8a8ea8");
    }
    for (let x = 2; x <= 19; x++) put(x, 19, (x + f) % 6 < 3 ? "#fff09a" : "#5e5e7c");
    for (let k = 0; k < 2; k++) {
      const t = ((f * 2 + k * 12) % 24) / 24;
      dot(10 - t * 7, 2 + k, "#8a8ea8"); dot(11 - t * 7, 2 + k, "#8a8ea8");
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
return articulated_bus_8bit;
},
function(){
const solar_car_8bit = (() => {
  // 太陽電池カー　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, Array.isArray(c) ? c[nx + ny < -0.55 ? 2 : nx + ny > 0.6 ? 0 : 1] : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "string" ? c : c(x, y));
      }
    }
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const bob = Math.floor(f / 6) % 2 ? -1 : 0;
    const spin = Math.floor(f / 3) % 4;
    // 太陽
    const turn = Math.floor(f / 6) % 2;
    for (let k = 0; k < 4; k++) {
      const a = k * TAU / 4 + turn * TAU / 8;
      dot(4.5 + Math.cos(a) * 3.6, 4.5 + Math.sin(a) * 3.6, "#ffcb3d");
    }
    rect(3, 4, 4, 2, "#ffcb3d"); rect(4, 3, 2, 4, "#ffcb3d");
    put(4, 4, "#fff09a"); put(5, 5, "#cf8d1e");
    // 屋根の電池板と車体
    const sweep = ((f * 2) % 48) / 48 * 28 - 4;
    part(() => {
      poly([[2, 14.5 + bob], [6, 9.5 + bob], [12, 9 + bob], [16, 10 + bob], [19.5, 14.5 + bob]], (x, y) => {
        const d = Math.abs(x + (y - 11) * 0.6 - sweep);
        const grid = x % 4 === 0 || y === 12 + bob;
        if (grid) return d < 2 ? "#e4f8ff" : "#63aef5";
        return d < 1.2 ? "#b4e0ff" : d < 2.4 ? "#3b7ddd" : "#1c2f6b";
      });
    });
    part(() => { ell(13, 8 + bob, 3, 2.2, ["#2a86a8", "#63d0e8", "#e8fcff"]); });
    part(() => {
      rect(2, 14 + bob, 18, 1, "#f4f8ff");
      rect(2, 15 + bob, 18, 1, "#ff9c32");
      rect(3, 16 + bob, 16, 1, "#8a8ea8");
    });
    put(19, 14 + bob, "#fff09a"); put(2, 15 + bob, "#ec3d3c");
    for (const x of [4, 14]) {
      part(() => { rect(x + 1, 16, 2, 4, "#2c2840"); rect(x, 17, 4, 2, "#2c2840"); });
      const p = [[1, 17], [2, 17], [2, 18], [1, 18]];
      rect(x + 1, 17, 2, 2, "#b9c0d4");
      put(x + p[spin][0], p[spin][1], "#ffffff");
    }
    if (sweep > 3 && sweep < 18) spark(sweep, 9 + bob, f % 4 < 2 ? 2 : 1, "#63aef5");
    for (let k = 0; k < 3; k++) {
      const t = ((f * 3 + k * 8) % 24) / 24;
      const x = [3, 12, 11][k] - t * 2;
      const y = [11, 19, 18][k];
      dot(x, y, "#63aef5"); dot(x - 1, y, "#b4e0ff");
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
return solar_car_8bit;
},
function(){
const photo_mode_frame_8bit = (() => {
  // 写真撮影モードの枠　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, Array.isArray(c) ? c[nx + ny < -0.55 ? 2 : nx + ny > 0.6 ? 0 : 1] : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    let inset = 0, flash = 0, press = 0;
    if (f >= 16 && f < 28) inset = Math.round((f - 15) / 12 * 2);
    else if (f >= 28 && f < 36) { inset = 2; flash = f >= 30 ? 36 - f : 0; press = f < 33 ? 1 : 0; }
    else if (f >= 36 && f < 44) inset = Math.round((44 - f) / 8 * 2);
    const x0 = 2 + inset, x1 = 19 - inset, y0 = 2 + inset, y1 = 14 - Math.round(inset * 0.5);
    for (let k = 1; k <= 2; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / 3), y = Math.round(y0 + (y1 - y0) * k / 3);
      for (let v = y0 + 2; v <= y1 - 2; v++) if (v % 3 < 2) dot(x, v, "#9aacd4");
      for (let u = x0 + 2; u <= x1 - 2; u++) if (u % 3 < 2) dot(u, y, "#9aacd4");
    }
    for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
      part(() => { line(x, y, x + sx * 4, y, "#f4f8ff"); line(x, y, x, y + sy * 4, "#f4f8ff"); put(x + sx, y + sy, "#8fa4d0"); });
    }
    const fc = inset >= 2 ? "#74cf4e" : "#ffcb3d";
    const my = Math.round((y0 + y1) / 2);
    for (const [a, b] of [[-2, -2], [3, -2], [-2, 2], [3, 2]]) {
      dot(10 + a, my + b, fc); dot(10 + a + (a < 0 ? 1 : -1), my + b, fc); dot(10 + a, my + b + (b < 0 ? 1 : -1), fc);
    }
    dot(10, my, fc); dot(11, my, fc);
    put(5, 5, f % 24 < 16 ? "#ec3d3c" : "#a3162a");
    put(15, 5, "#74cf4e"); put(16, 5, "#74cf4e"); put(17, 5, "#f4f8ff");
    // 撮影ボタン
    part(() => { ell(10.5, 17.5, 2.9, 2.6, "#f4f8ff"); });
    part(() => { rect(press ? 10 : 9, press ? 17 : 16, press ? 2 : 4, press ? 2 : 4, press ? "#a3162a" : "#d02432"); });
    if (!press) put(9, 16, "#ff9a8a");
    if (flash > 0) {
      const r = flash * 1.2;
      ell(10.5, my, r * 0.6, r * 0.6, "#fff6b0");
      ell(10.5, my, r * 0.35, r * 0.35, "#ffffff");
      for (let i = 1; i <= r + 1; i++) { dot(10 - i, my, "#fff6b0"); dot(11 + i, my, "#fff6b0"); dot(10, my - i, "#fff6b0"); dot(11, my + i, "#fff6b0"); }
      if (flash > 3) for (let x = x0 + 2; x <= x1 - 2; x += 2) for (let y = y0 + 2; y <= y1 - 2; y += 2) dot(x, y, "#ffffff");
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
return photo_mode_frame_8bit;
},
function(){
const damage_direction_8bit = (() => {
  // 被弾方向の赤い弧　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const cx = 10.5, cy = 10.5;
    const arc = (dir, age) => {
      if (age >= 30) return;
      const w = age < 3 ? 4 : age < 14 ? 3.2 : 2.6;
      const pal = age < 3 ? ["#ec3d3c", "#ffd0a8"] : age < 14 ? ["#a3162a", "#ff4a48"] : age < 22 ? ["#6e0f1e", "#c82434"] : ["#4c0a1a", "#8c1a2c"];
      const pts = [];
      for (let y = 1; y <= 20; y++) {
        for (let x = 1; x <= 20; x++) {
          const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
          let d = Math.atan2(dy, dx) - dir;
          d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
          if (d > 0.9) continue;
          const t = w * (1 - 0.7 * Math.pow(d / 0.9, 2));
          if (r > 9.8 || r < 9.8 - t) continue;
          pts.push([x, y, r > 9.8 - t / 2 ? pal[1] : pal[0]]);
        }
      }
      if (age < 22) part(() => { for (const p of pts) put(p[0], p[1], p[2]); });
      else for (const p of pts) if ((p[0] + p[1]) % 2 === 0) dot(p[0], p[1], p[2]);
      if (age < 8) {
        for (const k of [-0.45, 0, 0.45]) dot(cx + Math.cos(dir + k) * (5.4 - age * 0.2), cy + Math.sin(dir + k) * (5.4 - age * 0.2), "#ff7a62");
      }
    };
    [0, Math.PI, Math.PI / 2].forEach((d, i) => arc(d, (f - i * 16 + N) % N));
    // 中央の点
    const hit = f % 16 < 3;
    part(() => {
      rect(10, 9, 2, 4, hit ? "#ec3d3c" : "#f4f8ff"); rect(9, 10, 4, 2, hit ? "#ec3d3c" : "#f4f8ff");
      put(10, 10, "#ffffff");
    });
    const d = hit ? 1 : 0;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      for (let i = 0; i < 2; i++) dot(10.5 + a * (3.5 + d + i), 10.5 + b * (3.5 + d + i), "#8a8ea8");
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
return damage_direction_8bit;
},
function(){
const department_store_8bit = (() => {
  // 百貨店の本館　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "string" ? c : c(x, y));
      }
    }
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const order = Math.floor(f / 4) % 12;
    const pane = (x, y, h, idx) => {
      const on = idx <= order && order < 11;
      rect(x, y, 2, h, on ? "#ffd456" : "#3b5a94");
      put(x, y, on ? "#fff6b0" : "#8fd0ff");
    };
    // 旗
    const wv = Math.sin(f * TAU / 16) > 0 ? 1 : 0;
    rect(10, 2, 1, 4, "#b9c0d4");
    rect(11, 2, 2, 2, "#ec3d3c"); rect(13, 2 + wv, 2, 2, "#d02432");
    // 両翼と中央塔
    part(() => { rect(2, 9, 6, 10, "#d8bc9c"); rect(14, 9, 6, 10, "#d8bc9c"); });
    part(() => {
      rect(6, 7, 10, 12, "#eed8b8");
      poly([[5.5, 7], [10.5, 3.6], [16.5, 7]], "#d8bc9c");
    });
    rect(2, 8, 5, 1, "#fff0d4"); rect(15, 8, 5, 1, "#fff0d4"); rect(6, 6, 10, 1, "#fff0d4");
    // 丸時計
    part(() => { rect(9, 7, 4, 4, "#ffcb3d"); rect(8, 8, 6, 2, "#ffcb3d"); });
    rect(9, 8, 4, 2, "#fffaf0"); rect(10, 7, 2, 4, "#fffaf0");
    const m = f * TAU / N - Math.PI / 2;
    put(10, 9, K); put(10 + Math.cos(m) * 1.4, 9 + Math.sin(m) * 1.4, "#5e5e7c");
    // 灯る飾り窓
    pane(3, 10, 3, 0); pane(17, 10, 3, 4);
    pane(5, 10, 0, 1);
    pane(3, 14, 1, 2); pane(17, 14, 1, 6);
    pane(7, 12, 2, 3); pane(13, 12, 2, 5);
    pane(10, 12, 2, 8);
    // 赤い日よけと1階
    for (let x = 2; x <= 19; x++) {
      const stripe = Math.floor(x / 2) % 2;
      put(x, 15, stripe ? "#ff7a62" : "#d02432"); put(x, 16, stripe ? "#ec3d3c" : "#a3162a");
    }
    rect(2, 17, 18, 2, "#b4947c");
    rect(3, 17, 4, 2, "#ffe9a8"); rect(15, 17, 4, 2, "#ffe9a8");
    put(4, 18, "#d02432"); put(17, 18, "#3aa845");
    rect(9, 17, 4, 2, "#733828"); put(10, 17, "#ffd456"); put(11, 17, "#ffd456");
    rect(2, 19, 18, 1, "#8a8ea8");
    if (order >= 9 && order < 11) { spark(4, 4, 1, "#ffcb3d"); spark(18, 5, f % 4 < 2 ? 2 : 1, "#ffcb3d"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return department_store_8bit;
},
function(){
const gerbera_8bit = (() => {
  // 大輪のガーベラ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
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
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      line(p[i][0], p[i][1], q[0], q[1], c);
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
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const ph = f * TAU / N, sway = Math.round(Math.sin(ph));
    const cx = 11 + sway, cy = 9;
    line(11, 20, 11, 16, "#2a6b35"); line(12, 20, 12, 16, "#3f8f3d");
    line(12, 16, cx + 1, 12, "#3f8f3d"); line(11, 16, cx, 12, "#2a6b35");
    const d = Math.round(Math.sin(ph + 1) * 0.6);
    poly([[10, 19], [7, 16], [3, 16 + d], [6, 20]], "#3f8f3d");
    poly([[13, 19], [16, 16], [20, 16 - d], [17, 20]], "#66b449");
    line(5, 17 + d, 9, 19, "#9ad65c"); line(14, 19, 18, 17 - d, "#9ad65c");
    part(() => {
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12;
        const open = 0.5 + 0.5 * Math.sin(ph - a);
        const r = 5.8 + open * 1.4;
        line(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, cx + Math.cos(a) * r, cy + Math.sin(a) * r, i % 2 ? "#fb8415" : "#e4620f");
      }
      ell(cx, cy, 5, 5, "#fb8415");
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.4;
        line(cx + Math.cos(a) * 2, cy + Math.sin(a) * 2, cx + Math.cos(a) * 4.6, cy + Math.sin(a) * 4.6, "#ffbd45");
      }
    });
    const r = 2.2 + 0.5 * Math.sin(ph);
    part(() => {
      ell(cx, cy, r, r, "#ffd93a");
      put(cx, cy, "#7a3d0c"); put(cx - 1, cy - 1, "#fff58a"); put(cx + 1, cy + 1, "#c17a14");
    }, "#a8380a");
    if (f % 24 < 6) spark(4, 3, f % 24 < 3 ? 1 : 2, "#ffd070");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gerbera_8bit;
},
function(){
const bougainvillea_8bit = (() => {
  // 白壁のブーゲンビリア　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    rect(8, 7, 10, 14, "#f4f3f6");
    rect(18, 7, 2, 13, "#b9bdd0");
    rect(8, 20, 10, 1, "#d8dae6");
    rect(11, 12, 4, 5, "#2b5f9e"); rect(12, 11, 2, 1, "#2b5f9e");
    rect(12, 12, 1, 5, "#8fc4ee"); rect(11, 14, 4, 1, "#8fc4ee");
    rect(10, 17, 6, 1, "#b9684a");
    line(5, 9, 6, 17, "#6e4430"); line(6, 8, 17, 4, "#6e4430");
    const C = [[18, 6], [3, 18], [4, 14], [5, 10], [16, 4], [6, 6], [10, 4], [13, 6]];
    C.forEach((c, i) => {
      const x = c[0] + Math.round(Math.sin(ph + c[1] * 0.45) * 0.8), y = c[1];
      const col = i % 3 === 0 ? "#f050a8" : "#d0208a";
      part(() => {
        rect(x - 1, y, 3, 2, col); rect(x, y - 1, 2, 4, col);
        put(x, y, "#ff96cc"); put(x + 1, y + 1, "#9c1070");
        if (i % 2) put(x - 1, y + 2, "#3f8f3d");
      }, "#6a0a50");
    });
    put(8, 9, "#3f8f3d"); put(15, 7, "#56a046"); put(7, 12, "#3f8f3d");
    for (let k = 0; k < 2; k++) {
      const q = ((f + k * 24) % N) / N;
      const x = [9, 17][k] - q * 4 + Math.sin(q * TAU * 2), y = [9, 8][k] + q * [11, 12][k];
      dot(x, y, "#f050a8"); dot(x + 1, y, "#d0208a");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bougainvillea_8bit;
},
function(){
const chestnut_burr_8bit = (() => {
  // はじける栗のいが　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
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
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      line(p[i][0], p[i][1], q[0], q[1], c);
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
  function map(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const q = (f + 24) % N;
    const ripe = q < 8 ? 0 : q < 18 ? (q - 8) / 10 : q < 40 ? 1 : 1 - (q - 40) / 8;
    const open = q < 12 ? 0 : q < 20 ? (q - 12) / 8 : q < 40 ? 1 : 1 - (q - 40) / 8;
    const C = ripe < 0.34 ? ["#37743a", "#55a046", "#a4d860"] : ripe < 0.67 ? ["#6a6420", "#a08a2a", "#e0c85a"] : ["#6e4418", "#a8701e", "#eec050"];
    const sh = q >= 8 && q < 14 ? (q % 2 ? 1 : 0) : 0;
    const cx = 11 + sh, cy = 12;
    line(11, 5, 13, 2, "#6a4128");
    poly([[13, 3], [16, 2], [20, 4], [16, 5]], "#55a046"); line(14, 3, 18, 4, "#24502a");
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + 0.1;
      line(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, cx + Math.cos(a) * 7.8, cy + Math.sin(a) * 8, i % 2 ? C[1] : C[2]);
    }
    ell(cx, cy, 7, 6.6, C[1]);
    for (let y = 6; y <= 18; y++) for (let x = 4; x <= 18; x++) {
      if (!g[y][x]) continue;
      if ((x * 3 + y * 5) % 7 === 0) put(x, y, C[0]);
      else if ((x + y * 3) % 11 === 2) put(x, y, C[2]);
    }
    if (open > 0) {
      const w = 1 + open * 5;
      poly([[cx - w * 0.5, 7], [cx + w * 0.5 + 1, 7], [cx + w, 13], [cx + w * 0.6, 18], [cx - w * 0.6, 18], [cx - w, 13]], "#f0dca4");
    }
    const nut = (x, y) => part(() => {
      map([".bb.", "bwbb", "bbbb", "ttt."], x, y, { b: "#8a3c14", w: "#ffc888", t: "#dfb46c" });
    }, "#3a180a");
    if (open > 0.3) {
      nut(cx - 4, 9); nut(cx + 1, 9);
      let x = cx - 2, y = 13;
      if (q >= 24 && q < 34) { const k = (q - 24) / 10; y = 13 + Math.round(k * k * 4); x = cx - 2 + Math.round(k * 2); }
      else if (q >= 34 && q < 40) { x = cx; y = 17 - [0, 1, 1, 1, 0, 0][q - 34]; }
      if (q < 40) nut(x, y);
    }
    if (q >= 34 && q < 37) { dot(cx - 2 - (q - 34), 19, "#f0dca4"); dot(cx + 5 + (q - 34), 19, "#f0dca4"); }
    if (q >= 20 && q < 26) spark(cx - 4, cy - 4, q % 2 + 1, "#ffd070");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chestnut_burr_8bit;
},
function(){
const gladius_sword_8bit = (() => {
  // 剣闘の短剣グラディウス　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const q = (f + 10) % N;
    const sweep = q < 24 ? -4 + q : -99;
    const tight = f % 24 < 5;
    part(() => {
      for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
        const e = x - y, v = x + y - 22;
        if (e < -2 || e > 18 || Math.abs(v) > Math.min(3, 18 - e)) continue;
        let c = v === 0 ? "#6d7aa2" : v < 0 ? (v < -2 ? "#eef6ff" : "#c4d4ea") : (v > 2 ? "#6d7aa2" : "#98a8c8");
        if (Math.abs(e - sweep) <= 1) c = "#ffffff";
        put(x, y, c);
      }
    });
    part(() => {
      for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
        const e = x - y, v = x + y - 22;
        if (e >= -11 && e <= -6 && Math.abs(v) <= 2) put(x, y, (e + 30) % 3 === 0 ? (tight ? "#f08c48" : "#3f1410") : "#a3502a");
      }
    });
    part(() => {
      for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
        const e = x - y, v = x + y - 22;
        if (e >= -5 && e <= -3 && Math.abs(v) <= 5) put(x, y, e === -3 ? "#ffcb3d" : v < -1 ? "#d8923e" : "#a85c22");
      }
      put(9, 13, "#fff09a");
    });
    part(() => {
      ell(4.5, 17.5, 2.6, 2.6, "#b56c2c");
      put(3, 16, "#ffd09a"); put(4, 16, "#ffd09a"); put(5, 19, "#6a3018"); put(6, 18, "#6a3018");
    });
    put(2, 20, "#ffcb3d");
    if (q >= 17 && q < 25) spark(19, 3, [1, 1, 2, 2, 2, 2, 1, 1][q - 17], "#9fe0ff");
    if (q >= 30 && q < 36) spark(13, 7, 1, "#ffffff");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gladius_sword_8bit;
},
function(){
const sasumata_8bit = (() => {
  // 捕り物のさすまた　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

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
  function map(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const q = f % 24;
    const d = [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, -1, -1, -1, -1, -1, -1, -1, 0, 1, 1][q];
    const L = (a, b, c, e, col) => line(a + d, b - d, c + d, e - d, col);
    L(3, 19, 11, 11, "#c47e30"); L(4, 19, 11, 12, "#8a4a1c");
    L(3, 19, 4, 19, "#8893b6"); L(3, 18, 3, 18, "#c4d4ea");
    put(6 + d, 16 - d, "#e8c070"); put(8 + d, 14 - d, "#e8c070");
    const w = Math.round(Math.sin(f * TAU / 8));
    const fast = q >= 20 || q < 5;
    part(() => {
      L(11, 12, fast ? 9 : 11, fast ? 17 : 18, "#ec3d3c");
      L(12, 12, 13 + (fast ? 0 : w), fast ? 16 : 17, "#d02432");
    });
    part(() => map([
      "....ww.....",
      "...wi......",
      "..wi.......",
      ".wi........",
      "wwi........",
      ".wi........",
      ".wwi.......",
      "..wwi....ww",
      "...wwiiiwi.",
      "....wwwwi.."
    ], 9 + d, 3 - d, { w: "#eef6ff", i: "#8893b6" }));
    put(11 + d, 11 - d, "#ffcb3d");
    if (q < 4) spark(13 + d, 3 - d, q < 2 ? 2 : 1, "#9fe0ff");
    else if (q < 7) spark(19, 10, 1, "#9fe0ff");
    if (q >= 22 || q < 3) for (const [x, y] of [[4, 12], [7, 9]]) { dot(x, y + 1, "#98a8c8"); dot(x + 1, y, "#98a8c8"); dot(x + 2, y - 1, "#c4d4ea"); }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sasumata_8bit;
}
]);
