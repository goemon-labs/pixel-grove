window.pixelBatch("5261-8bit",[
function(){
const croquet_set_8bit = (() => {
  // 芝生のクロッケー　12fps・48コマ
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
    let a;
    if (f < 10) a = 0.25 * Math.sin(f / 10 * Math.PI / 2);
    else if (f < 13) a = 0.25 - (f - 9) / 3 * 0.45;
    else if (f < 24) a = -0.2;
    else if (f < 36) a = -0.2 * (36 - f) / 12;
    else a = 0;
    let b1 = 10, b2 = 17;
    if (f >= 12 && f < 28) b1 = 10 + (f - 12) / 16 * 4;
    else if (f >= 28 && f < 40) { b1 = 14; b2 = 17 + Math.sin((f - 28) / 12 * Math.PI / 2); }
    else if (f >= 40) { const u = (f - 40) / 8; b1 = 14 - 4 * u; b2 = 18 - u; }
    // 芝
    for (let x = 2; x <= 19; x++) {
      rect(x, 16, 1, 3, Math.floor(x / 3) % 2 ? "#3aa845" : "#4cbc4a");
      put(x, 19, "#733828");
    }
    for (const x of [4, 8, 13, 18]) put(x, 18, "#c4f07a");
    // 小門の奥
    part(() => { line(11, 15, 11, 10, "#b9c0d4"); put(12, 9, "#dce4f2"); });
    const ball = (x, c, hi) => {
      part(() => { rect(x - 1, 14, 3, 3, c); });
      put(x - 1 + (Math.round(x) % 2), 14, hi);
    };
    ball(Math.round(b1), "#d02432", "#ff9a8a");
    ball(Math.round(b2), "#3b7ddd", "#b4e0ff");
    // 小門の手前
    part(() => { line(13, 8, 14, 8, "#ffffff"); put(15, 9, "#ffffff"); line(16, 10, 16, 17, "#dce4f2"); });
    // 木槌
    const sx = Math.round(-a * 8);
    part(() => { line(5, 3, 5 + sx, 13, "#c47a3e"); line(5, 3, 5 + sx * 0.2, 5, "#444a78"); });
    part(() => {
      rect(2 + sx, 13, 7, 3, "#e6a65c"); rect(2 + sx, 13, 7, 1, "#ffd08a");
      rect(3 + sx, 13, 1, 3, "#d02432"); rect(7 + sx, 13, 1, 3, "#d02432");
    });
    if (f >= 12 && f < 16) spark(9, 13, 1, "#ffcb3d");
    if (f >= 28 && f < 32) spark(16, 12, 1, "#ffcb3d");
    if (f >= 14 && f < 28) { dot(b1 - 2, 16, "#ffffff"); dot(b1 - 3, 15, "#ffffff"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return croquet_set_8bit;
},
function(){
const artistic_swim_8bit = (() => {
  // 水面の脚技演技　12fps・48コマ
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
    const ph = f * TAU / N;
    const open = 0.5 - 0.5 * Math.cos(ph * 2 + 1.6);
    const sink = Math.round(1.4 - 1.4 * Math.cos(ph));
    const twist = Math.abs(Math.cos(ph * 2));
    const hipY = 13 + sink;
    for (const cx of [6, 15]) {
      const spread = open * 1.6 * (0.6 + 0.4 * twist);
      for (const s of [-1, 1]) {
        const x0 = s < 0 ? cx - 1.6 : cx + 0.6;
        const kx = x0 + s * spread * 0.5, ky = hipY - 5 + open;
        const fx = x0 + s * spread, fy = hipY - 9 + open * 2.5;
        part(() => {
          const in1 = s < 0 ? 1 : 0;
          line(x0, hipY, kx, ky, "#ffd2a8"); line(x0 + 1, hipY, kx + 1, ky, "#f4b184");
          line(kx + in1, ky, fx + in1, fy, "#f4b184");
          put(fx + in1 + s * open, fy - 1, "#d98a62");
        });
      }
      part(() => { rect(cx - 2, hipY, 5, 3, "#e04498"); rect(cx - 2, hipY, 5, 1, "#ff86c0"); });
      put(cx, hipY + 1, "#ffcb3d");
    }
    // 水面
    for (let x = 2; x <= 19; x++) {
      const y = 15 + (Math.sin(x * 0.8 + ph * 3) > 0.2 ? 1 : 0);
      rect(x, y, 1, 20 - y, "#3b7ddd");
      put(x, y, "#b4e0ff"); put(x, 18, "#2a50a8"); put(x, 19, "#1c2f6b");
    }
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const rx = 3 + t * 6;
      for (const s of [-1, 1]) { dot(10.5 + s * rx, 17, "#e4f6ff"); dot(10.5 + s * (rx - 1), 18, "#63aef5"); }
    }
    for (let k = 0; k < 4; k++) {
      const t = ((f * 2 + k * 6) % 24) / 24;
      const s = k % 2 ? 1 : -1;
      dot(10.5 + s * t, 14 - Math.sin(t * Math.PI) * (2 + k), "#63aef5");
    }
    if (open > 0.9) spark(10, 3, 1, "#ffcb3d");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return artistic_swim_8bit;
},
function(){
const garnet_crystals_8bit = (() => {
  // 柘榴石の結晶　12fps・48コマ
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
    part(() => {
      poly([[1.5, 15.5], [4, 11.5], [9, 12.5], [15, 10], [19.5, 13], [20, 17], [17, 20], [4, 20]], (x, y) => y >= 18 ? "#4e4c66" : x + y < 19 ? "#b8bccc" : x > 16 ? "#4e4c66" : "#6c6c86");
    });
    for (const [x, y] of [[4, 15], [7, 18], [15, 17], [18, 15], [13, 19]]) put(x, y, "#9094a8");
    const now = Math.floor(f / 12) % 4;
    const gem = (cx, cy, r, on) => {
      part(() => {
        poly([[cx, cy - r - 0.6], [cx + r + 0.3, cy - r * 0.5], [cx + r + 0.3, cy + r * 0.5], [cx, cy + r + 0.6], [cx - r - 0.3, cy + r * 0.5], [cx - r - 0.3, cy - r * 0.5]], (x, y) => {
          const dx = x - cx, dy = y - cy;
          if (Math.abs(dx) + Math.abs(dy) < r * 0.75) return on ? "#ff5c6c" : "#cc2440";
          if (dx + dy < 0) return on ? "#ffb4b8" : dy < -Math.abs(dx) ? "#ff5c6c" : "#cc2440";
          return dx > dy ? "#a0102e" : "#6e0a22";
        });
      });
      put(cx - 1, cy - 1, "#ffffff");
    };
    gem(14, 8, 4, now === 0);
    gem(6, 9, 3, now === 1);
    gem(10, 14, 3, now === 2);
    gem(17, 15, 2, now === 3);
    const at = [[13, 6], [5, 7], [9, 12], [16, 14]][now];
    const u = f % 12;
    spark(at[0], at[1], u < 2 ? 1 : u < 7 ? 2 : 1, "#ffb4b8");
    const t = (f % 24) / 24;
    for (let k = 0; k < 3; k++) dot(2 + (t - k * 0.06) * 17, 4 - Math.sin((t - k * 0.06) * Math.PI) * 2, k ? "#ff5c6c" : "#ffb4b8");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return garnet_crystals_8bit;
},
function(){
const velvet_bolt_8bit = (() => {
  // 深紅のベルベット巻き　12fps・48コマ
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
    const VL = ["#2e0828", "#52103e", "#7c1850", "#a82462", "#d44a80", "#f48cb0"];
    const sheen = (f / N) * 26 - 5;
    const lit = (base, s) => {
      const d = Math.abs(s - sheen);
      return VL[Math.max(0, Math.min(5, base + (d < 1.2 ? 2 : d < 2.6 ? 1 : 0)))];
    };
    // 垂れた布
    part(() => {
      poly([[2, 8], [13, 13], [14, 18], [16, 20], [12, 19], [10, 20], [7, 18.5], [4, 20], [2, 18]], (x, y) => {
        const k = (x + Math.floor(y / 4)) % 4;
        return lit(k === 0 ? 3 : k === 3 ? 1 : 2, x + y * 0.2);
      });
    });
    // 斜めの筒
    const ax = 5, ay = 7, L = Math.hypot(10, 4), ux = 10 / L, uy = 4 / L;
    part(() => {
      for (let y = 2; y <= 16; y++) {
        for (let x = 2; x <= 19; x++) {
          const t = (x - ax) * ux + (y - ay) * uy, v = (-(x - ax) * uy + (y - ay) * ux) / 4.3;
          if (Math.abs(v) > 1 || t > L || t < -Math.sqrt(1 - v * v) * 2) continue;
          put(x, y, lit(v < -0.6 ? 4 : v < -0.1 ? 3 : v < 0.45 ? 2 : 1, t + v));
        }
      }
    });
    // 端の断面
    part(() => {
      ell(15.5, 11.2, 3, 4.4, "#a82462");
      ell(15.5, 11.2, 2, 3.2, "#52103e");
      ell(15.5, 11.2, 1.2, 2.2, "#d4ae86");
    });
    put(15.5, 11, "#4a2318");
    // 毛足のつぶ
    for (const [x, y] of [[6, 7], [9, 10], [11, 9], [5, 14], [9, 17]]) put(x, y, "#d44a80");
    if (sheen > 2 && sheen < 12) spark(5 + sheen * 0.8, 5 + sheen * 0.35, f % 6 < 3 ? 2 : 1, "#f48cb0");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return velvet_bolt_8bit;
},
function(){
const plastic_pellets_8bit = (() => {
  // 樹脂の成形ペレット　12fps・48コマ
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
    const ph = f * TAU / N;
    const COL = [["#ec3d3c", "#ff9a8a"], ["#4a94ee", "#b4e0ff"], ["#4cbc4a", "#c4f07a"], ["#ffcb3d", "#fff6b0"], ["#a45cd8", "#e0b4ff"], ["#f4f8ff", "#ffffff"]];
    const grow = Math.round(1 + Math.sin(ph));
    const peak = 13 - grow;
    // 漏斗
    part(() => {
      poly([[3, 4], [19, 4], [13, 8.5], [8.5, 8.5]], (x) => x < 7 ? "#e8ecf6" : x > 14 ? "#5e5e7c" : "#8a8ea8");
      rect(9, 8, 4, 2, "#8a8ea8");
      ell(10.5, 3.8, 8, 1.8, "#b9c0d4");
    });
    rect(5, 3, 12, 2, "#3c3a52");
    for (let i = 0; i < 10; i++) {
      const x = 5 + (i * 7) % 12;
      put(x, 3 + (i % 2) - ((i + Math.floor(f / 4)) % 5 === 0 ? 1 : 0), COL[(i * 5 + 1) % 6][0]);
    }
    // 山
    part(() => {
      poly([[1.5, 19.5], [6, 16.5], [9, peak + 0.5], [12, peak + 0.5], [15, 16.5], [19.5, 19.5], [19, 20], [2, 20]], (x, y) => {
        const k = (Math.floor((x + y % 2) / 2) * 5 + y * 7) % 6;
        return COL[k][(x + y) % 2 ? 0 : 1];
      });
    });
    // 落ちる粒
    for (let i = 0; i < 6; i++) {
      const t = ((f * 3 + i * 8) % 48) / 48;
      const y = 10 + t * t * (peak - 9);
      if (y < peak) put(10 + (i % 3) - 1 + Math.round((i % 3 - 1) * t), y, COL[i][0]);
    }
    for (let i = 0; i < 4; i++) {
      const t = ((f * 2 + i * 12) % 24) / 24;
      const s = i % 2 ? 1 : -1;
      dot(10.5 + s * (2 + t * 6), peak + 1 - Math.sin(t * Math.PI) * 2 + t * 3, COL[i][0]);
    }
    const sp = [[5, 17], [15, 17], [10, 14], [12, 18]][Math.floor(f / 12) % 4];
    if (f % 12 < 6) spark(sp[0], sp[1], 1, "#fff09a");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return plastic_pellets_8bit;
},
function(){
const body_pillow_8bit = (() => {
  // 猫形の抱き枕　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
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
  function paint(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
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
    const t = (f + 30) % 48;
    const squeeze = t < 20 ? 0 : t < 28 ? (t - 20) / 8 : t < 36 ? 1 : t < 42 ? 1 - (t - 36) / 6 * 1.2 : -0.2 * (48 - t) / 6;
    const puff = Math.max(0, squeeze);
    const FUR = ["#6e6e8c", "#9498b0", "#bcc2d4"];
    const wag = Math.round(Math.sin(f * TAU / N * 2));
    part(() => { line(16, 16, 18, 14, "#9498b0"); line(17, 16, 19, 14, "#6e6e8c"); line(18, 13, 18 + wag, 10, "#9498b0"); });
    part(() => {
      for (let i = 0; i <= 10; i++) {
        const u = i / 10, d = (u - 0.55) / 0.2;
        const r = 3.7 - squeeze * 1.8 * Math.exp(-d * d);
        ell(8.5 + 7 * u, 10 + 6.3 * u, r, r, FUR);
      }
    });
    line(10, 13, 13, 16, "#e0e4f0"); line(13, 16, 15, 17, "#e0e4f0");
    put(14, 11, "#6e6e8c"); put(13, 12, "#6e6e8c"); put(16, 13, "#6e6e8c"); put(15, 14, "#6e6e8c");
    // 頭
    part(() => {
      paint([".a.......a.", ".aa.....aa.", ".apa...apa."], 2, 2, { a: "#9498b0", p: "#ff9cb4" });
      ell(7.5, 8, 5.3, 4.2, FUR);
    });
    put(7, 4, "#6e6e8c"); put(7, 5, "#6e6e8c"); put(5, 5, "#6e6e8c"); put(9, 5, "#6e6e8c");
    rect(6, 10, 4, 2, "#e0e4f0"); put(7, 10, "#e0587c"); put(8, 10, "#e0587c");
    if (puff > 0.5) {
      put(4, 7, K); put(5, 8, K); put(4, 9, K);
      put(11, 7, K); put(10, 8, K); put(11, 9, K);
    } else {
      put(4, 9, K); put(5, 8, K); put(6, 9, K);
      put(9, 9, K); put(10, 8, K); put(11, 9, K);
    }
    put(3, 10, "#ff9cb4"); put(12, 10, "#ff9cb4");
    // 足
    part(() => { rect(7, 15, 3, 2, "#bcc2d4"); rect(12, 18, 3, 2, "#bcc2d4"); });
    if (puff > 0.5) {
      const up = Math.floor((t - 28) / 4);
      paint(["h.h", "hhh", ".h."], 16, 6 - up, { h: "#ff5c8a" });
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
return body_pillow_8bit;
},
function(){
const toothpick_holder_8bit = (() => {
  // 小鳥の爪楊枝入れ　12fps・48コマ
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
    let bow = 0, lift = 0;
    const smooth = (u) => u * u * (3 - 2 * u);
    const t = (f + 28) % 48;
    if (t >= 8 && t < 16) bow = smooth((t - 8) / 8);
    else if (t >= 16 && t < 24) { bow = 1 - smooth((t - 16) / 8); lift = 1; }
    else if (t >= 24 && t < 36) { lift = 1; bow = -0.25; }
    else if (t >= 36 && t < 44) { bow = smooth((t - 36) / 8) * 1.25 - 0.25; lift = 1; }
    else if (t >= 44) bow = 1 - smooth((t - 44) / 4);
    const bx = Math.round(bow * 2), by = Math.round(bow * 3);
    // 筒の楊枝
    part(() => { line(14, 12, 13, 8, "#ffe4a8"); });
    part(() => { line(16, 12, 16, 6, "#ffe4a8"); });
    part(() => { line(18, 12, 19, 8, "#c8964c"); });
    // 木の筒
    part(() => {
      rect(12, 12, 8, 8, "#9c5230");
      rect(13, 12, 2, 8, "#e6a65c"); rect(18, 12, 2, 8, "#733828");
      rect(12, 14, 8, 1, "#ffcb3d"); rect(12, 18, 8, 1, "#4a2318");
    });
    rect(13, 12, 6, 1, "#4a2318");
    put(16, 16, "#fff09a"); put(15, 16, "#ffcb3d"); put(17, 16, "#ffcb3d");
    // 止まり台
    part(() => { rect(2, 17, 9, 2, "#c47a3e"); rect(2, 17, 9, 1, "#e6a65c"); rect(4, 19, 3, 1, "#733828"); });
    put(5, 16, "#cf8d1e"); put(8, 16, "#cf8d1e");
    // 鳥
    part(() => { line(2, 8 + by, 4, 11 + by, "#2a86a8"); line(3, 8 + by, 5, 11 + by, "#70dcdc"); });
    part(() => {
      ell(6.5, 12.5 + Math.round(bow), 3.6, 3.2, ["#2a86a8", "#3cb4c8", "#70dcdc"]);
      ell(7.5 + bx, 8 + by, 3, 3, ["#2a86a8", "#3cb4c8", "#70dcdc"]);
    });
    rect(7, 13 + Math.round(bow), 3, 2, "#f0d4ac");
    line(4, 12 + Math.round(bow), 6, 13 + Math.round(bow), "#1c5a78");
    put(8 + bx, 7 + by, K); put(8 + bx, 8 + by, K); put(8 + bx, 6 + by, "#ffffff");
    put(8 + bx, 10 + by, "#ff9a8a");
    put(7 + bx, 4 + by, "#70dcdc");
    part(() => { rect(11 + bx, 8 + by, 1, 3, "#ffcb3d"); put(12 + bx, 9 + by, "#ffcb3d"); });
    if (lift) part(() => { line(12 + bx, 8 + by, 15 + bx, 3 + by, "#ffe4a8"); });
    if (t >= 26 && t < 36) spark(18, 3, t % 4 < 2 ? 1 : 2, "#ffcb3d");
    if (t >= 28 && t < 34) spark(3, 3, 1, "#63aef5");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return toothpick_holder_8bit;
},
function(){
const rewind_clock_fx_8bit = (() => {
  // 時の巻き戻し　12fps・48コマ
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
    const ph = f * TAU / N;
    const cx = 10.5, cy = 11;
    ell(cx, cy, 7.6, 7.6, ["#cf8d1e", "#ffcb3d", "#fff09a"]);
    part(() => { ell(cx, cy, 5.8, 5.8, "#e4f8ff"); });
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 8; i++) {
        const a = k * TAU / 3 - ph * 2 + i * 0.2;
        const r = 2 + i * 0.4;
        put(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "#8fcaf6");
      }
    }
    for (const [x, y] of [[10, 6], [15, 11], [10, 16], [5, 11]]) put(x, y, "#2a50a8");
    // 逆回転する針
    const hand = (a, len, col) => line(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len, col);
    const long = -Math.PI / 2 - ph * 4;
    hand(long + 0.45, 4, "#63aef5");
    hand(long, 5, "#1c2f6b");
    hand(Math.PI - 0.5 - ph, 3, "#3a2468");
    rect(10, 10, 2, 2, "#cf8d1e"); put(10, 10, "#fff09a");
    part(() => { rect(9, 2, 4, 2, "#ffcb3d"); put(9, 2, "#fff09a"); });
    // 吸い込まれる残像の輪
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 16) % 48) / 48;
      const r = 10.2 - t * 1.6;
      const col = t < 0.35 ? "#2a50a8" : t < 0.7 ? "#3b7ddd" : "#63aef5";
      for (let i = 0; i < 9; i++) {
        const a = k * TAU / 3 - ph + i * 0.1;
        dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, col);
      }
    }
    // 昇る砂粒
    for (let i = 0; i < 8; i++) {
      const t = ((f + i * 11) % 24) / 24;
      const s = i % 2 ? 1 : -1;
      dot(cx + s * (7.5 + i % 3), 20 - t * 18, i % 3 ? "#ffcb3d" : "#cf8d1e");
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
return rewind_clock_fx_8bit;
},
function(){
const ofuda_storm_8bit = (() => {
  // 舞い飛ぶ護符の嵐　12fps・48コマ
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
    const ph = f * TAU / N;
    const cx = 10.5, cy = 10.5;
    let aim = 0, red = 0, rad = 6.6;
    if (f >= 24 && f < 30) aim = (f - 24) / 6;
    else if (f >= 30 && f < 36) { aim = 1; red = 1; rad = 6.6 - (f - 29) * 0.22; }
    else if (f >= 36 && f < 40) { aim = 1; red = 1; rad = 5.3 + (f - 35) * 0.45; }
    else if (f >= 40) { const u = (48 - f) / 8; aim = u; rad = 6.6 + 0.5 * u; }
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < 5; i++) {
        const a = k * TAU / 4 + ph * 2 + i * 0.3;
        const r = 1.8 + i * 0.55;
        dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, red ? (i < 3 ? "#ffcb3d" : "#ff5a48") : (i < 3 ? "#e0b4ff" : "#9c6cd0"));
      }
    }
    const n = 5;
    for (let k = 0; k < n; k++) {
      const a = k * TAU / n + ph;
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      const swirl = a + 0.5 + 0.3 * Math.sin(ph * 3 + k * 2);
      let d = a + Math.PI / 2 - swirl;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      const rot = swirl + d * aim;
      const CA = Math.cos(rot), SA = Math.sin(rot);
      const at = (u, v) => [x + u * CA - v * SA, y + u * SA + v * CA];
      part(() => {
        poly([at(-2, -3.3), at(2, -3.3), at(2, 3.3), at(-2, 3.3)], red ? "#fff0d4" : "#fffdf4");
        const p = at(0, -2), q = at(0, 2), r = at(-1, -0.5), s = at(1, -0.5);
        const ink = red ? "#ff2a1e" : "#c8242c";
        line(p[0], p[1], q[0], q[1], ink);
        line(r[0], r[1], s[0], s[1], ink);
      });
    }
    if (red) {
      const r = 1.4 + (f - 30) * 0.16;
      part(() => { ell(cx, cy, r, r, "#ff3a28"); ell(cx, cy, r * 0.6, r * 0.6, "#ffcb3d"); });
    } else {
      part(() => { rect(10, 10, 2, 2, "#a45cd8"); put(10, 10, "#ffffff"); });
    }
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 - ph * 2;
      if ((f + i * 3) % 12 < 6) dot(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, red ? "#ff5a48" : "#ffcb3d");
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
return ofuda_storm_8bit;
},
function(){
const car_carrier_8bit = (() => {
  // 車を積むキャリアカー　12fps・48コマ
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
    const spin = Math.floor(f / 3) % 4;
    const j = (k) => Math.floor((f + k * 5) / 4) % 2 ? -1 : 0;
    const car = (x, y, c) => {
      rect(x + 1, y, 4, 1, c[2]);
      rect(x + 1, y + 1, 4, 1, "#e4f8ff"); put(x + 3, y + 1, c[1]);
      rect(x, y + 2, 6, 2, c[1]); rect(x, y + 2, 6, 1, c[2]);
      put(x + 1, y + 4, "#2c2840"); put(x + 4, y + 4, "#2c2840");
    };
    car(2, 4 + j(2), ["#6e0f1e", "#d02432", "#ff7a62"]);
    car(9, 4 + j(3), ["#661a90", "#a45cd8", "#e0b4ff"]);
    car(2, 11 + j(0), ["#8a5412", "#ffcb3d", "#fff09a"]);
    car(9, 11 + j(1), ["#174a2c", "#3aa845", "#74cf4e"]);
    // 支柱と二段の荷台
    rect(2, 9, 13, 1, "#e0e4f0");
    for (const x of [2, 8, 14]) rect(x, 10, 1, 1, "#74788e");
    rect(2, 16, 13, 1, "#a8aec2");
    // 運転席
    part(() => {
      rect(15, 8, 4, 9, "#63aef5"); rect(19, 11, 1, 6, "#3b7ddd");
      rect(15, 8, 4, 1, "#b4e0ff"); rect(15, 15, 5, 2, "#2a50a8");
    });
    rect(16, 10, 3, 3, "#e4f8ff"); put(18, 12, "#63aef5"); put(16, 12, "#63aef5");
    rect(16, 14, 4, 1, "#ffffff"); put(19, 15, "#fff09a");
    for (const x of [2, 7, 16]) {
      part(() => { rect(x, 17, 3, 3, "#46405c"); });
      const d = [[0, -1], [1, 0], [0, 1], [-1, 0]][spin];
      put(x + 1, 18, "#e8ecf6"); put(x + 1 + d[0], 18 + d[1], "#b9c0d4");
    }
    for (let k = 0; k < 2; k++) {
      const x = 14 - ((f + k * 6) % 12) * 0.5;
      dot(x, 20, "#8a8ea8"); dot(x - 1, 20, "#8a8ea8");
    }
    if (f % 24 < 8) spark(17, 5, 1, "#63aef5");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return car_carrier_8bit;
}
]);
