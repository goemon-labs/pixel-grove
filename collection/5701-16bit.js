window.pixelBatch("5701-16bit",[
function(){
const laser_level_16bit = (() => {
  // 墨出しレーザー器
  const S = 74;
  const M = 3;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const WOOD = ["#5a2a1c", "#8a4626", "#bd6c34", "#e79c55"];
  const STEEL = ["#454a66", "#737b9c", "#aab3cf", "#e6ecfb"];
  const RED = ["#7a1228", "#bd2233", "#ea4138", "#ff7d62"];
  const WHITE = ["#a9a6c4", "#d5d3e6", "#f4f1f8", "#ffffff"];
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;

  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 面取りした箱（ramp は暗→明）
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[3]);
    rect(x, y, 1, h, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const v = 1 - Math.abs((i + 0.5) / w - 0.32) * 1.5;
      const k = Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)));
      rect(x + i, y, 1, h, r[k]);
    }
  }
  function tone(r, nx, ny, d) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d <= 1) px(x, y, typeof c === "string" ? c : tone(c, nx, ny, d));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 太さが変わる立体的な管（手足・角・ひもなど）
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b - R); y <= Math.ceil(f + R); y++) {
      for (let x = Math.floor(a - R); x <= Math.ceil(e + R); x++) {
        let best = 9, bx = 0, by = 0;
        for (let i = 0; i < p.length - 1; i++) {
          const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
          let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x - ax - dx * t, oy = y - ay - dy * t;
          const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
          const d = (ox * ox + oy * oy) / (r * r);
          if (d < best) { best = d; bx = ox / r; by = oy / r; }
        }
        if (best <= 1.05) px(x, y, typeof c === "string" ? c : tone(c, bx * 0.9, by * 0.9, best * 0.8));
      }
    }
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = K;
      }
    }
  }
  // 輪郭を付けない光・しぶきなど
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function beam(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => glint(x, y, c)); }
  function star(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
    if (r > 1) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
    glint(x, y, core || "#ffffff");
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * 1.3);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(cx + r * Math.cos(a), cy + r * Math.sin(a), c);
    }
  }
  function hash(x, y) { return (((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 7) % 100; }

  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) put(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const Y = ["#9a5a0e", "#d98e12", "#ffc423", "#ffe877"];
  const DARK = ["#262a3c", "#3e445c", "#636b87", "#98a1bd"];
  const o = Math.round(3 * Math.sin(ph));
  // 三脚
  tube([[34, 45], [33, 62]], 1.6, 1.2, DARK);
  tube([[31, 45], [16, 61]], 2.2, 1.4, STEEL);
  tube([[37, 45], [52, 61]], 2.2, 1.4, STEEL);
  part(() => {
    rect(14, 61, 5, 3, DARK[1]);
    rect(50, 61, 5, 3, DARK[1]);
    rect(31, 62, 5, 2, DARK[1]);
  });
  part(() => box(26, 42, 17, 5, DARK));
  // 本体（首振りで側面が見える）
  part(() => {
    box(23 + o, 20, 22, 21, Y);
    if (o > 0) box(23, 22, o + 1, 18, ["#7a4408", "#9a5a0e", "#b97610", "#d98e12"]);
    if (o < 0) box(44 + o, 22, 1 - o, 18, ["#7a4408", "#9a5a0e", "#b97610", "#d98e12"]);
  });
  part(() => box(26 + o, 16, 16, 4, DARK));
  part(() => ell(34 + o, 13, 4, 3, DARK));
  rect(23 + o, 36, 22, 3, DARK[1]);
  rect(23 + o, 36, 22, 1, DARK[2]);
  // レンズ
  const cx = 34 + 2 * o, cy = 28;
  part(() => {
    ell(cx, cy, 5.5, 5.5, DARK);
    ell(cx, cy, 3, 3, RED);
  });
  px(27 + o, 23, "#8dff7a"); px(28 + o, 23, "#3fae52");
  rect(38 + o, 22, 5, 3, "#c9f5d0"); px(40 + o, 23, "#3fae52");
  // 十字の光
  const t = f < 16 ? f / 15 : f < 38 ? 1 : 1 - (f - 38) / 12;
  const L = Math.round(6 + 25 * t), V = Math.round(5 + 19 * t);
  const col = f % 4 < 2 ? "#ff2a4d" : "#ff4f6a";
  beam(cx - 2, cy, Math.max(3, cx - L), cy, col);
  beam(cx + 2, cy, Math.min(64, cx + L), cy, col);
  beam(cx, cy - 2, cx, cy - V, col);
  beam(cx, cy + 2, cx, cy + Math.round(3 + 10 * t), col);
  for (let k = 8; k < L; k += 6) {
    const s = (k + f) % 12 < 3;
    if (s) { glint(cx - k, cy, "#ffb3bd"); glint(cx + k, cy, "#ffb3bd"); }
  }
  star(cx, cy, f % 12 < 6 ? 2 : 3, "#ff9aa6");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    post.length = 0;
    g = main;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return laser_level_16bit;
},
function(){
const gearwork_room_16bit = (() => {
  // 時計塔の歯車部屋
  const S = 74;
  const M = 3;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const WOOD = ["#5a2a1c", "#8a4626", "#bd6c34", "#e79c55"];
  const STEEL = ["#454a66", "#737b9c", "#aab3cf", "#e6ecfb"];
  const RED = ["#7a1228", "#bd2233", "#ea4138", "#ff7d62"];
  const WHITE = ["#a9a6c4", "#d5d3e6", "#f4f1f8", "#ffffff"];
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;

  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 面取りした箱（ramp は暗→明）
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[3]);
    rect(x, y, 1, h, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const v = 1 - Math.abs((i + 0.5) / w - 0.32) * 1.5;
      const k = Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)));
      rect(x + i, y, 1, h, r[k]);
    }
  }
  function tone(r, nx, ny, d) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d <= 1) px(x, y, typeof c === "string" ? c : tone(c, nx, ny, d));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 太さが変わる立体的な管（手足・角・ひもなど）
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b - R); y <= Math.ceil(f + R); y++) {
      for (let x = Math.floor(a - R); x <= Math.ceil(e + R); x++) {
        let best = 9, bx = 0, by = 0;
        for (let i = 0; i < p.length - 1; i++) {
          const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
          let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x - ax - dx * t, oy = y - ay - dy * t;
          const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
          const d = (ox * ox + oy * oy) / (r * r);
          if (d < best) { best = d; bx = ox / r; by = oy / r; }
        }
        if (best <= 1.05) px(x, y, typeof c === "string" ? c : tone(c, bx * 0.9, by * 0.9, best * 0.8));
      }
    }
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = K;
      }
    }
  }
  // 輪郭を付けない光・しぶきなど
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function beam(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => glint(x, y, c)); }
  function star(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
    if (r > 1) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
    glint(x, y, core || "#ffffff");
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * 1.3);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(cx + r * Math.cos(a), cy + r * Math.sin(a), c);
    }
  }
  function hash(x, y) { return (((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 7) % 100; }

  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) put(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const WALL = ["#2c1a2a", "#43263a", "#5a3544", "#74485026"];
  const BRASS = ["#7a4a16", "#b0741f", "#dda032", "#ffd56a"];
  const COPPER = ["#6e2e1e", "#a04a28", "#cd6f38", "#f4a064"];
  // 壁（れんが）
  rect(4, 4, 60, 56, "#4a2b3d");
  for (let y = 4; y < 60; y += 5) {
    rect(4, y, 60, 1, WALL[0]);
    for (let x = 4 + ((y / 5) % 2 ? 4 : 0); x < 64; x += 9) rect(x, y, 1, 5, WALL[0]);
    for (let x = 6; x < 62; x += 9) if (hash(x, y) < 45) rect(x, y + 1, 4, 1, "#63394a");
  }
  // 裏返しの文字盤の光窓
  part(() => {
    ell(34, 21, 17, 17, BRASS);
    ell(34, 21, 14, 14, "#ffd27a");
    ell(34, 21, 11, 11, "#ffe9a8");
    ell(32, 19, 6, 6, f % 24 < 12 ? "#fff6cf" : "#fff0bc");
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12, r0 = i % 3 ? 11.5 : 10;
      line(34 + r0 * Math.cos(a), 21 + r0 * Math.sin(a), 34 + 13 * Math.cos(a), 21 + 13 * Math.sin(a), "#8a4a22");
    }
    line(34, 21, 26, 17, "#4a2418");
    line(34, 21, 34, 11, "#4a2418");
    ell(34, 21, 1.5, 1.5, "#4a2418");
  });
  function gear(cx, cy, R, teeth, spokes, rot, r) {
    part(() => {
      for (let y = Math.floor(cy - R - 3); y <= cy + R + 3; y++) {
        for (let x = Math.floor(cx - R - 3); x <= cx + R + 3; x++) {
          if (x < 4 || x > 63 || y < 4 || y > 59) continue;
          const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
          const a = Math.atan2(dy, dx) - rot;
          if (d > R + (Math.cos(a * teeth) > 0 ? 2.2 : 0)) continue;
          const spoke = Math.abs(Math.sin(a * spokes / 2)) * d < 1.6;
          if (d < R - 2.6 && d > R * 0.32 && !spoke) continue;
          const li = (-dx - dy) / (R * 1.6);
          px(x, y, r[li > 0.45 ? 3 : li > 0 ? 2 : li > -0.5 ? 1 : 0]);
        }
      }
      ell(cx, cy, Math.max(2, R * 0.22), Math.max(2, R * 0.22), STEEL);
    });
  }
  const t = f / N;
  gear(14, 41, 11, 12, 4, t * TAU / 4, BRASS);
  gear(27, 51, 6, 8, 4, -t * TAU / 4, COPPER);
  gear(53, 40, 10, 12, 6, -t * TAU / 3, COPPER);
  gear(56, 15, 6, 8, 4, t * TAU / 4, BRASS);
  gear(11, 13, 5, 8, 4, -t * TAU / 4, COPPER);
  // 振り子
  const sw = 0.42 * Math.sin(ph * 2);
  const bx = 39 + 17 * Math.sin(sw), by = 36 + 17 * Math.cos(sw);
  part(() => {
    tube([[39, 36], [bx, by]], 1, 1, BRASS);
    ell(bx, by, 5, 5, BRASS);
    ell(bx, by, 2, 2, COPPER);
  });
  part(() => box(36, 34, 7, 4, STEEL));
  // 床の梁
  part(() => box(4, 59, 60, 5, WOOD));
  for (let x = 10; x < 62; x += 12) rect(x, 61, 2, 1, "#3a1a14");
  for (let i = 0; i < 5; i++) {
    const y = 8 + ((f + i * 11) % 48);
    glint(22 + i * 6 + Math.round(2 * Math.sin(ph + i)), y, "#ffe9a8");
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    post.length = 0;
    g = main;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return gearwork_room_16bit;
},
function(){
const glowworm_cave_16bit = (() => {
  // 土ボタルの光る洞窟
  const S = 74;
  const M = 3;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const WOOD = ["#5a2a1c", "#8a4626", "#bd6c34", "#e79c55"];
  const STEEL = ["#454a66", "#737b9c", "#aab3cf", "#e6ecfb"];
  const RED = ["#7a1228", "#bd2233", "#ea4138", "#ff7d62"];
  const WHITE = ["#a9a6c4", "#d5d3e6", "#f4f1f8", "#ffffff"];
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;

  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 面取りした箱（ramp は暗→明）
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[3]);
    rect(x, y, 1, h, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const v = 1 - Math.abs((i + 0.5) / w - 0.32) * 1.5;
      const k = Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)));
      rect(x + i, y, 1, h, r[k]);
    }
  }
  function tone(r, nx, ny, d) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d <= 1) px(x, y, typeof c === "string" ? c : tone(c, nx, ny, d));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 太さが変わる立体的な管（手足・角・ひもなど）
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b - R); y <= Math.ceil(f + R); y++) {
      for (let x = Math.floor(a - R); x <= Math.ceil(e + R); x++) {
        let best = 9, bx = 0, by = 0;
        for (let i = 0; i < p.length - 1; i++) {
          const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
          let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x - ax - dx * t, oy = y - ay - dy * t;
          const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
          const d = (ox * ox + oy * oy) / (r * r);
          if (d < best) { best = d; bx = ox / r; by = oy / r; }
        }
        if (best <= 1.05) px(x, y, typeof c === "string" ? c : tone(c, bx * 0.9, by * 0.9, best * 0.8));
      }
    }
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = K;
      }
    }
  }
  // 輪郭を付けない光・しぶきなど
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function beam(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => glint(x, y, c)); }
  function star(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
    if (r > 1) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
    glint(x, y, core || "#ffffff");
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * 1.3);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(cx + r * Math.cos(a), cy + r * Math.sin(a), c);
    }
  }
  function hash(x, y) { return (((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 7) % 100; }

  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) put(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const ROCK = ["#1c1830", "#2d2848", "#433d63", "#625c85"];
  // 洞窟の奥
  ell(34, 33, 29, 28, "#17142c");
  ell(34, 34, 21, 19, "#1d1c3c");
  // 水面
  part(() => {
    ell(34, 53, 29, 10, "#123350");
    ell(34, 54, 25, 7, "#174260");
  });
  // 天井と左右の岩
  part(() => {
    poly([[4, 26], [5, 14], [11, 8], [20, 5], [31, 3], [45, 4], [55, 8], [62, 15], [64, 27], [58, 22], [55, 16], [51, 19], [48, 12], [43, 14], [40, 9], [36, 16], [33, 10], [27, 12], [23, 19], [20, 12], [15, 15], [12, 24], [9, 20]], (x, y) => {
      const n = hash(x >> 2, y >> 2);
      return n < 30 ? ROCK[0] : n < 68 ? ROCK[1] : n < 92 ? ROCK[2] : ROCK[3];
    });
    tube([[12, 9], [34, 4], [56, 10]], 2.4, 2.4, ROCK);
  });
  part(() => {
    poly([[3, 30], [8, 24], [10, 36], [13, 44], [15, 52], [9, 55], [4, 46]], (x, y) => ROCK[hash(x >> 1, y >> 2) < 50 ? 1 : 2]);
    poly([[65, 28], [59, 24], [58, 34], [54, 45], [52, 52], [60, 55], [64, 45]], (x, y) => ROCK[hash(x >> 1, y >> 2) < 50 ? 0 : 1]);
  });
  part(() => {
    ell(10, 56, 7, 5, ROCK);
    ell(60, 57, 6, 4.5, ROCK);
    ell(19, 60, 5, 3, ROCK);
  });
  // 光る糸
  const th = [[13, 20, 17], [18, 14, 14], [22, 17, 22], [26, 12, 14], [30, 11, 26], [34, 12, 17], [38, 12, 28], [42, 14, 15], [46, 14, 23], [50, 18, 12], [55, 18, 20]];
  th.forEach((t, i) => {
    const x = t[0], y0 = t[1], len = t[2];
    for (let k = 0; k < len; k++) {
      const sx = x + Math.round(Math.sin(ph + i + k * 0.1) * k / len);
      px(sx, y0 + k, k % 4 === 3 ? "#8fe8da" : "#3b7f8e");
    }
  });
  th.forEach((t, i) => {
    const x = t[0], y0 = t[1], len = t[2];
    for (let j = 0; j < 3; j++) {
      const k = j === 0 ? len : Math.round(len * (j === 1 ? 0.6 : 0.2));
      const sx = x + Math.round(Math.sin(ph + i + k * 0.1) * k / len);
      const y = y0 + k;
      const w = Math.sin(ph * 2 - x * 0.19 - j);
      const c = w > 0.5 ? "#e8fff6" : w > -0.3 ? "#5ff5cf" : "#2fb5ad";
      px(sx, y, c);
      if (w > 0.5 && j === 0) star(sx, y, 1, "#5ff5cf", "#ffffff");
      else if (j === 0) px(sx, y - 1, c);
      // 水面の映り込み
      const ry = 63 - Math.round((y - 8) * 0.34);
      const rx = sx + Math.round(Math.sin(ph * 2 + ry * 0.9));
      if (j < 2) {
        px(rx, ry, w > 0.5 ? "#8ff0dc" : "#2f9aa0");
        if (w > 0) px(rx + 1, ry, "#2f9aa0");
      }
    }
  });
  // さざ波
  for (let i = 0; i < 4; i++) {
    const y = 49 + i * 3, x = 14 + ((i * 13 + Math.round(f * 0.5)) % 24);
    for (let k = 0; k < 6; k++) px(x + k, y, "#2b6d86");
    for (let k = 0; k < 4; k++) px(x + 22 + k, y + 1, "#2b6d86");
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    post.length = 0;
    g = main;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return glowworm_cave_16bit;
},
function(){
const lucky_rake_16bit = (() => {
  // 酉の市の縁起熊手
  const S = 74;
  const M = 3;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const WOOD = ["#5a2a1c", "#8a4626", "#bd6c34", "#e79c55"];
  const STEEL = ["#454a66", "#737b9c", "#aab3cf", "#e6ecfb"];
  const RED = ["#7a1228", "#bd2233", "#ea4138", "#ff7d62"];
  const WHITE = ["#a9a6c4", "#d5d3e6", "#f4f1f8", "#ffffff"];
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;

  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 面取りした箱（ramp は暗→明）
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[3]);
    rect(x, y, 1, h, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const v = 1 - Math.abs((i + 0.5) / w - 0.32) * 1.5;
      const k = Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)));
      rect(x + i, y, 1, h, r[k]);
    }
  }
  function tone(r, nx, ny, d) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d <= 1) px(x, y, typeof c === "string" ? c : tone(c, nx, ny, d));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 太さが変わる立体的な管（手足・角・ひもなど）
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b - R); y <= Math.ceil(f + R); y++) {
      for (let x = Math.floor(a - R); x <= Math.ceil(e + R); x++) {
        let best = 9, bx = 0, by = 0;
        for (let i = 0; i < p.length - 1; i++) {
          const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
          let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x - ax - dx * t, oy = y - ay - dy * t;
          const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
          const d = (ox * ox + oy * oy) / (r * r);
          if (d < best) { best = d; bx = ox / r; by = oy / r; }
        }
        if (best <= 1.05) px(x, y, typeof c === "string" ? c : tone(c, bx * 0.9, by * 0.9, best * 0.8));
      }
    }
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = K;
      }
    }
  }
  // 輪郭を付けない光・しぶきなど
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function beam(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => glint(x, y, c)); }
  function star(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
    if (r > 1) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
    glint(x, y, core || "#ffffff");
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * 1.3);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(cx + r * Math.cos(a), cy + r * Math.sin(a), c);
    }
  }
  function hash(x, y) { return (((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 7) % 100; }

  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) put(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const BAM = ["#7c5a1c", "#b08a2c", "#dcb848", "#f7e083"];
  const PINE = ["#14452f", "#1f6b3c", "#2f9648", "#6cc55c"];
  // 柄と扇形の竹かご（ふちの爪は手前に曲がる）
  tube([[34, 50], [34, 63]], 2.6, 2.6, BAM);
  rect(32, 57, 5, 1, BAM[0]); rect(32, 61, 5, 1, BAM[0]);
  const rim = [];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (1 + i / 10);
    rim.push([34 + 27 * Math.cos(a), 35 + 23 * Math.sin(a)]);
  }
  part(() => {
    poly([[34, 55]].concat(rim), (x, y) => {
      const k = Math.floor(Math.atan2(55 - y, x - 34) * 11);
      return k % 2 ? BAM[1] : BAM[2];
    });
    for (let i = 1; i < 10; i++) line(34, 54, rim[i][0], rim[i][1], BAM[0]);
    tube(rim, 1.8, 1.8, BAM);
  });
  part(() => {
    rim.forEach(t => {
      const s = t[0] < 33 ? -1 : t[0] > 35 ? 1 : 0;
      const hx = t[0] + s * 2, hy = t[1] - (s ? 3 : 4);
      tube([t, [hx, hy], [hx + s * 2, hy + 2], [hx + s, hy + 4]], 1.2, 1, BAM);
    });
  });
  part(() => {
    ell(20, 31, 6, 5, PINE);
    ell(48, 31, 6, 5, PINE);
    ell(23, 24, 4.5, 4, PINE);
    ell(45, 24, 4.5, 4, PINE);
  });
  // 紅白の扇
  part(() => {
    poly([[34, 27], [20, 18], [25, 13], [32, 11]], (x, y) => ((x + 40) >> 2) % 2 ? RED[2] : WHITE[2]);
  });
  part(() => {
    poly([[34, 27], [48, 18], [43, 13], [36, 11]], (x, y) => (x >> 2) % 2 ? WHITE[2] : RED[2]);
  });
  // 鶴
  const wing = Math.round(Math.sin(ph * 2));
  part(() => {
    poly([[32, 16], [23, 11 - wing], [25, 18], [30, 21]], WHITE[1]);
    poly([[36, 16], [45, 11 - wing], [43, 18], [38, 21]], WHITE[2]);
    ell(34, 18, 5, 5, WHITE);
    tube([[34, 15], [33, 10], [35, 7]], 1.6, 1.4, WHITE);
    ell(36, 7, 2.6, 2.4, WHITE);
  });
  rect(35, 4, 3, 2, RED[2]);
  px(37, 7, K);
  line(39, 8, 42, 9, "#e0a020");
  px(23, 11 - wing, "#33304a"); px(24, 12 - wing, "#33304a"); px(45, 11 - wing, "#33304a"); px(44, 12 - wing, "#33304a");
  // お多福
  part(() => {
    ell(34, 32, 9.5, 10, ["#d9a98e", "#f3cdb0", "#fde6d2", "#fff7ec"]);
    poly([[25, 32], [25, 26], [29, 22], [34, 21], [39, 22], [43, 26], [43, 32], [40, 27], [36, 25], [34, 26], [32, 25], [28, 27]], "#2e2238");
  });
  line(28, 30, 30, 29, K); line(30, 29, 31, 30, K);
  line(37, 30, 38, 29, K); line(38, 29, 40, 30, K);
  ell(28, 35, 2, 1.6, "#ff8d86"); ell(40, 35, 2, 1.6, "#ff8d86");
  rect(32, 37, 5, 2, RED[2]); rect(33, 39, 3, 1, RED[1]);
  px(34, 33, "#d9a98e");
  // 小判
  function koban(x, y, s) {
    const d = Math.round(1.6 * Math.sin(ph * 2 + s));
    line(x, y - 7, x + d, y - 4, RED[1]);
    part(() => {
      ell(x + d, y + 1, 4, 5.4, GOLD);
      rect(x + d - 2, y - 2, 5, 1, GOLD[0]);
      rect(x + d - 1, y + 1, 3, 1, GOLD[0]);
      rect(x + d - 2, y + 4, 5, 1, GOLD[0]);
    });
  }
  koban(17, 41, 0);
  koban(51, 41, 1.6);
  koban(25, 46, 3);
  koban(43, 46, 4.4);
  // 中央の俵と紅白ひも
  part(() => {
    ell(34, 48, 7.5, 5, GOLD);
    rect(30, 44, 2, 9, RED[2]);
    rect(37, 44, 2, 9, RED[2]);
    ell(34, 48, 2.6, 2.6, WHITE);
    ell(34, 48, 1, 1, RED[2]);
  });
  const sp = [[8, 7], [60, 7], [26, 28], [56, 54], [13, 54], [47, 5]];
  sp.forEach((s, i) => {
    const t = (f + i * 8) % 24;
    if (t < 8) star(s[0], s[1], t < 2 || t > 5 ? 1 : 2, "#ffb200", "#fff7c0");
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    post.length = 0;
    g = main;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return lucky_rake_16bit;
},
function(){
const shofar_16bit = (() => {
  // 羊の角笛ショファル
  const S = 74;
  const M = 3;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const WOOD = ["#5a2a1c", "#8a4626", "#bd6c34", "#e79c55"];
  const STEEL = ["#454a66", "#737b9c", "#aab3cf", "#e6ecfb"];
  const RED = ["#7a1228", "#bd2233", "#ea4138", "#ff7d62"];
  const WHITE = ["#a9a6c4", "#d5d3e6", "#f4f1f8", "#ffffff"];
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;

  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 面取りした箱（ramp は暗→明）
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[3]);
    rect(x, y, 1, h, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const v = 1 - Math.abs((i + 0.5) / w - 0.32) * 1.5;
      const k = Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)));
      rect(x + i, y, 1, h, r[k]);
    }
  }
  function tone(r, nx, ny, d) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d <= 1) px(x, y, typeof c === "string" ? c : tone(c, nx, ny, d));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 太さが変わる立体的な管（手足・角・ひもなど）
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b - R); y <= Math.ceil(f + R); y++) {
      for (let x = Math.floor(a - R); x <= Math.ceil(e + R); x++) {
        let best = 9, bx = 0, by = 0;
        for (let i = 0; i < p.length - 1; i++) {
          const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
          let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x - ax - dx * t, oy = y - ay - dy * t;
          const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
          const d = (ox * ox + oy * oy) / (r * r);
          if (d < best) { best = d; bx = ox / r; by = oy / r; }
        }
        if (best <= 1.05) px(x, y, typeof c === "string" ? c : tone(c, bx * 0.9, by * 0.9, best * 0.8));
      }
    }
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = K;
      }
    }
  }
  // 輪郭を付けない光・しぶきなど
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function beam(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => glint(x, y, c)); }
  function star(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
    if (r > 1) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
    glint(x, y, core || "#ffffff");
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * 1.3);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(cx + r * Math.cos(a), cy + r * Math.sin(a), c);
    }
  }
  function hash(x, y) { return (((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 7) % 100; }

  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) put(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const AMB = ["#6b3414", "#a25a1c", "#d28a2c", "#f6bd55", "#ffe29a"];
  const bob = Math.round(Math.sin(ph));
  const pts = curve([21, 27 + bob], [20, 46 + bob], [34, 52 + bob], 10)
    .concat(curve([34, 52 + bob], [52, 60 + bob], [55, 28 + bob], 12).slice(1));
  // 本体
  part(() => {
    tube(pts, 2.2, 8.5, AMB);
  });
  // ねじれの節
  const hi = Math.floor((f % 24) / 2);
  for (let i = 3, n = 0; i < pts.length - 2; i += 2, n++) {
    const a = pts[i - 1], b = pts[i + 1], c = pts[i];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.sqrt(dx * dx + dy * dy) || 1;
    dx /= l; dy /= l;
    const r = 2.2 + 6.3 * i / (pts.length - 1);
    const lit = hi === n;
    for (let k = -Math.floor(r - 0.5); k <= r - 0.5; k++) {
      const s = k / r;
      const x = c[0] - dy * k + dx * 2 * (1 - s * s), y = c[1] + dx * k + dy * 2 * (1 - s * s);
      px(x, y, lit ? "#fff3c4" : AMB[1]);
      px(x + dx, y + dy, lit ? AMB[4] : AMB[3]);
    }
    if (lit) star(c[0] - 1, c[1] - 1, 1, "#ffe29a");
  }
  // 先端の開口
  part(() => {
    ell(55, 27 + bob, 9.5, 5, AMB);
    ell(55, 27 + bob, 7, 3, "#3b1a10");
    ell(56, 28 + bob, 4, 1.6, "#6b3414");
  });
  // 吹き口
  part(() => {
    ell(21, 26 + bob, 3.6, 2.2, AMB);
    px(21, 25 + bob, "#3b1a10"); px(20, 25 + bob, "#3b1a10"); px(22, 25 + bob, "#3b1a10");
  });
  // 音の扇形
  const cols = ["#ff7a18", "#ffab1f", "#e2557a"];
  for (let i = 0; i < 3; i++) {
    const t = ((f + i * 4) % 12) / 12;
    const r = 6 + (i + t) * 4.6;
    const a0 = Math.PI * 1.04, a1 = Math.PI * 1.62;
    arc(21, 25 + bob, r, a0 + 0.05, a1 - 0.05, cols[i]);
    arc(21, 25 + bob, r + 1, a0 + 0.14, a1 - 0.14, cols[i]);
  }
  beam(14, 21, 11, 20, "#ff7a18");
  beam(18, 17, 17, 14, "#ff7a18");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    post.length = 0;
    g = main;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return shofar_16bit;
},
function(){
const blinking_lashes_16bit = (() => {
  // ぱちぱちまつげ
  const S = 74;
  const M = 3;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const WOOD = ["#5a2a1c", "#8a4626", "#bd6c34", "#e79c55"];
  const STEEL = ["#454a66", "#737b9c", "#aab3cf", "#e6ecfb"];
  const RED = ["#7a1228", "#bd2233", "#ea4138", "#ff7d62"];
  const WHITE = ["#a9a6c4", "#d5d3e6", "#f4f1f8", "#ffffff"];
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;

  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 面取りした箱（ramp は暗→明）
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[3]);
    rect(x, y, 1, h, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const v = 1 - Math.abs((i + 0.5) / w - 0.32) * 1.5;
      const k = Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)));
      rect(x + i, y, 1, h, r[k]);
    }
  }
  function tone(r, nx, ny, d) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d <= 1) px(x, y, typeof c === "string" ? c : tone(c, nx, ny, d));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 太さが変わる立体的な管（手足・角・ひもなど）
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b - R); y <= Math.ceil(f + R); y++) {
      for (let x = Math.floor(a - R); x <= Math.ceil(e + R); x++) {
        let best = 9, bx = 0, by = 0;
        for (let i = 0; i < p.length - 1; i++) {
          const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
          let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x - ax - dx * t, oy = y - ay - dy * t;
          const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
          const d = (ox * ox + oy * oy) / (r * r);
          if (d < best) { best = d; bx = ox / r; by = oy / r; }
        }
        if (best <= 1.05) px(x, y, typeof c === "string" ? c : tone(c, bx * 0.9, by * 0.9, best * 0.8));
      }
    }
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = K;
      }
    }
  }
  // 輪郭を付けない光・しぶきなど
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function beam(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => glint(x, y, c)); }
  function star(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
    if (r > 1) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
    glint(x, y, core || "#ffffff");
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * 1.3);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(cx + r * Math.cos(a), cy + r * Math.sin(a), c);
    }
  }
  function hash(x, y) { return (((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 7) % 100; }

  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) put(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const LASH = ["#100a18", "#251728", "#3d2a4a", "#6a4d78"];
  const IRIS = ["#35205e", "#5a37a0", "#8a5fd6", "#c9a2ff"];
  const SKIN = ["#d98a78", "#f2b29a", "#ffd3bb", "#ffe8d8"];
  let shut = 0;
  for (const s of [14, 32]) {
    const t = f - s;
    if (t >= 0 && t < 6) shut = [0.55, 1, 1, 1, 0.6, 0.25][t];
  }
  const cy = 36;
  for (const side of [-1, 1]) {
    const cx = 34 + side * 13;
    const top = cy - 10 + shut * 15;
    // 白目と瞳
    if (shut < 1) {
      part(() => {
        for (let x = cx - 10; x <= cx + 10; x++) {
          const u = (x - cx) / 10.5, k = 1 - u * u;
          const a = Math.round(top + (cy - 1 - top) * (1 - k));
          const b = Math.round(cy - 1 + 9 * Math.sqrt(Math.max(0, k)));
          for (let y = a; y <= b; y++) {
            const dx = x - cx, dy = y - (cy - 1), d = dx * dx / 40 + dy * dy / 58;
            let c = y < a + 2 ? "#cfc6e2" : "#ffffff";
            if (d <= 1) c = dy < -3 ? IRIS[0] : dy < 1 ? IRIS[1] : dy < 4 ? IRIS[2] : IRIS[3];
            if (dx * dx / 8 + (dy + 0.5) * (dy + 0.5) / 12 <= 1) c = "#160c28";
            px(x, y, c);
          }
        }
        if (shut < 0.5) {
          rect(cx - 4, cy - 4, 3, 3, "#ffffff");
          rect(cx + 2, cy + 3, 2, 2, "#ffffff");
        }
      });
    }
    // まぶた
    if (shut > 0 && shut < 1) {
      const p = [];
      for (let i = 0; i <= 12; i++) {
        const u = -1 + i / 6;
        p.push([cx + u * 10.5, cy - 1 - 9 * Math.sqrt(Math.max(0, 1 - u * u))]);
      }
      for (let i = 12; i >= 0; i--) {
        const u = -1 + i / 6;
        p.push([cx + u * 10.5, shut < 1 ? top + (cy - 1 - top) * u * u : cy + 4 - u * u * 5]);
      }
      part(() => poly(p, (x, y) => y < cy - 5 ? SKIN[3] : y < cy ? SKIN[2] : SKIN[1]));
    }
    // 上まぶたの線
    const lid = [];
    for (let i = 0; i <= 12; i++) {
      const u = -1 + i / 6;
      const y = shut < 1 ? top + (cy - 1 - top) * u * u : cy + 4 - u * u * 4;
      lid.push([cx + u * 10.5, y]);
    }
    tube(lid, 1.7, 1.7, LASH);
    // まつげ
    const tips = [];
    for (let i = 0; i < 4; i++) {
      const k = side < 0 ? 1 + i * 3 : 11 - i * 3;
      const root = lid[k];
      const flick = f % 24 < 12 ? 0 : 1;
      const open = shut < 0.8;
      const end = open
        ? [root[0] + side * [8, 5, 3, 1][i], root[1] - [6, 9, 10, 9][i] - flick * (i % 2)]
        : [root[0] + side * [5, 3, 1, 0][i], root[1] + [5, 7, 7, 6][i]];
      const mid = open ? [root[0] + side, root[1] - 5] : [root[0], root[1] + 5];
      tube(curve(root, mid, end, 7), 1.1, 0.5, LASH);
      tips.push(end);
    }
    // 下まつげ
    if (shut < 0.8) {
      for (let i = 0; i < 3; i++) {
        const x = cx + side * (2 + i * 3);
        const y = cy - 1 + 9 * Math.sqrt(1 - Math.pow((x - cx) / 10.5, 2));
        line(x, y + 1, x + side * 2, y + 4, K);
      }
    }
    // 眉
    const up = shut > 0 ? 1 : 0;
    tube(curve([cx - 9, 12 + up + (side < 0 ? 2 : 0)], [cx, 6 + up], [cx + 9, 12 + up + (side > 0 ? 2 : 0)], 8), 1.4, 1.4, ["#4a2630", "#6e3a3a", "#8e5044", "#b26d52"]);
    // 星の光
    [0, 2].forEach((i, j) => {
      const t = (f + j * 9 + (side > 0 ? 5 : 0)) % 16;
      const hop = Math.round(3 * Math.sin(Math.PI * t / 16));
      star(tips[i][0] + side, tips[i][1] - 2 - hop, t > 3 && t < 12 ? 2 : 1, j ? "#ff6fae" : "#ffb200", "#fff7c0");
    });
    // ほお
    ell(cx + side * 4, 53, 5, 2.4, "#ff8f9c");
    rect(cx + side * 4 - 3, 52, 1, 2, "#ffc4c4"); rect(cx + side * 4, 52, 1, 2, "#ffc4c4");
  }
  if (f % 24 < 14) star(34, 58 - (f % 24 >> 2), 1, "#ff6fae", "#ffffff");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    post.length = 0;
    g = main;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return blinking_lashes_16bit;
},
function(){
const kagome_circle_16bit = (() => {
  // かごめかごめの輪
  const S = 74;
  const M = 3;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const WOOD = ["#5a2a1c", "#8a4626", "#bd6c34", "#e79c55"];
  const STEEL = ["#454a66", "#737b9c", "#aab3cf", "#e6ecfb"];
  const RED = ["#7a1228", "#bd2233", "#ea4138", "#ff7d62"];
  const WHITE = ["#a9a6c4", "#d5d3e6", "#f4f1f8", "#ffffff"];
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;

  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 面取りした箱（ramp は暗→明）
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[3]);
    rect(x, y, 1, h, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const v = 1 - Math.abs((i + 0.5) / w - 0.32) * 1.5;
      const k = Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)));
      rect(x + i, y, 1, h, r[k]);
    }
  }
  function tone(r, nx, ny, d) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d <= 1) px(x, y, typeof c === "string" ? c : tone(c, nx, ny, d));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 太さが変わる立体的な管（手足・角・ひもなど）
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b - R); y <= Math.ceil(f + R); y++) {
      for (let x = Math.floor(a - R); x <= Math.ceil(e + R); x++) {
        let best = 9, bx = 0, by = 0;
        for (let i = 0; i < p.length - 1; i++) {
          const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
          let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x - ax - dx * t, oy = y - ay - dy * t;
          const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
          const d = (ox * ox + oy * oy) / (r * r);
          if (d < best) { best = d; bx = ox / r; by = oy / r; }
        }
        if (best <= 1.05) px(x, y, typeof c === "string" ? c : tone(c, bx * 0.9, by * 0.9, best * 0.8));
      }
    }
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = K;
      }
    }
  }
  // 輪郭を付けない光・しぶきなど
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function beam(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => glint(x, y, c)); }
  function star(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
    if (r > 1) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
    glint(x, y, core || "#ffffff");
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * 1.3);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(cx + r * Math.cos(a), cy + r * Math.sin(a), c);
    }
  }
  function hash(x, y) { return (((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 7) % 100; }

  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) put(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const SKIN = ["#cf8a68", "#eab08a", "#ffd0ac", "#ffe6cf"];
  const HAIR = ["#1d1224", "#2e1f34", "#4a3350", "#6c4c6c"];
  const KIM = [RED, ["#143a78", "#2560b4", "#3e8fe0", "#86c4ff"], GOLD, ["#14523a", "#218556", "#38b56e", "#8ae29c"], ["#6a2070", "#a036a0", "#d45cc4", "#ff9ce4"], ["#8a3a10", "#c96018", "#f4892a", "#ffbb6a"]];
  const moving = f < 36;
  const rot = moving ? f / 36 * TAU : 0;
  const list = [];
  for (let i = 0; i < 6; i++) {
    const a = rot + i * TAU / 6 + 0.02;
    list.push({ i, a, x: 34 + 25 * Math.cos(a), y: 40 + 17 * Math.sin(a) });
  }
  function kid(k) {
    const x = Math.round(k.x), hop = moving && ((f >> 1) + k.i) % 2 ? 1 : 0;
    const y = Math.round(k.y) - hop;
    const r = KIM[k.i];
    part(() => {
      rect(x - 3, y + 6, 2, 3 + hop, SKIN[1]);
      rect(x + 2, y + 6, 2, 3 + hop, SKIN[1]);
      rect(x - 3, y + 8 + hop, 3, 1, "#8a4626");
      rect(x + 2, y + 8 + hop, 3, 1, "#8a4626");
      poly([[x - 3, y - 3], [x + 4, y - 3], [x + 6, y + 7], [x - 5, y + 7]], (px0, py0) => px0 < x - 1 ? r[3] : px0 > x + 2 ? r[1] : r[2]);
      rect(x - 4, y + 1, 9, 2, k.i === 2 ? RED[2] : GOLD[2]);
      px(x - 2, y + 4, WHITE[3]); px(x + 2, y + 5, WHITE[3]);
    });
    part(() => {
      ell(x, y - 8, 5.5, 5.5, HAIR);
      const s = Math.sin(k.a);
      if (s < 0.5) {
        ell(x, y - 7, 4.2, 4, SKIN);
        rect(x - 4, y - 11, 9, 2, HAIR[1]);
        px(x - 2, y - 7, K); px(x + 2, y - 7, K);
        px(x - 3, y - 5, "#ff8d86"); px(x + 3, y - 5, "#ff8d86");
        px(x, y - 4, RED[1]);
      } else {
        rect(x - 2, y - 3, 5, 1, SKIN[1]);
      }
      if (k.i % 2) { rect(x + 2, y - 13, 3, 2, r[2]); px(x + 3, y - 13, r[3]); }
    });
  }
  function hands(a, b) {
    line(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2 + 2, SKIN[2]);
    line(b.x, b.y, (a.x + b.x) / 2, (a.y + b.y) / 2 + 2, SKIN[2]);
    line(a.x, a.y + 1, (a.x + b.x) / 2, (a.y + b.y) / 2 + 3, SKIN[0]);
    line(b.x, b.y + 1, (a.x + b.x) / 2, (a.y + b.y) / 2 + 3, SKIN[0]);
  }
  part(() => {
    for (let i = 0; i < 6; i++) hands(list[i], list[(i + 1) % 6]);
  });
  const sorted = list.slice().sort((a, b) => a.y - b.y);
  sorted.filter(k => k.y < 42).forEach(kid);
  // 中央のしゃがんだ子
  part(() => {
    ell(34, 42, 8, 6, ["#35304e", "#55507a", "#7a76a8", "#b2aedc"]);
    rect(29, 45, 11, 2, RED[2]);
    ell(34, 34, 6.5, 6, HAIR);
    ell(30, 37, 2.6, 2.6, SKIN);
    ell(38, 37, 2.6, 2.6, SKIN);
    rect(32, 27, 5, 2, RED[2]);
    ell(29, 48, 3, 1.6, SKIN);
    ell(39, 48, 3, 1.6, SKIN);
  });
  sorted.filter(k => k.y >= 42).forEach(kid);
  if (!moving) {
    const t = f - 36;
    [[11, 12], [57, 12], [21, 34], [47, 34], [8, 60], [60, 60]].forEach((s, i) => {
      const u = (t + i * 2) % 8;
      star(s[0], s[1], u < 2 ? 1 : u < 6 ? 3 : 2, "#ffb200", "#fff7c0");
    });
  } else {
    const a = rot * 1;
    for (let k = 0; k < 2; k++) arc(34, 37, 30, a + k * Math.PI - 0.25, a + k * Math.PI + 0.2, "#8a7ac8");
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    post.length = 0;
    g = main;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return kagome_circle_16bit;
},
function(){
const standing_desk_16bit = (() => {
  // 昇降式の立ち机
  const S = 74;
  const M = 3;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const WOOD = ["#5a2a1c", "#8a4626", "#bd6c34", "#e79c55"];
  const STEEL = ["#454a66", "#737b9c", "#aab3cf", "#e6ecfb"];
  const RED = ["#7a1228", "#bd2233", "#ea4138", "#ff7d62"];
  const WHITE = ["#a9a6c4", "#d5d3e6", "#f4f1f8", "#ffffff"];
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;

  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 面取りした箱（ramp は暗→明）
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[3]);
    rect(x, y, 1, h, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const v = 1 - Math.abs((i + 0.5) / w - 0.32) * 1.5;
      const k = Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)));
      rect(x + i, y, 1, h, r[k]);
    }
  }
  function tone(r, nx, ny, d) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d <= 1) px(x, y, typeof c === "string" ? c : tone(c, nx, ny, d));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 太さが変わる立体的な管（手足・角・ひもなど）
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b - R); y <= Math.ceil(f + R); y++) {
      for (let x = Math.floor(a - R); x <= Math.ceil(e + R); x++) {
        let best = 9, bx = 0, by = 0;
        for (let i = 0; i < p.length - 1; i++) {
          const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
          let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x - ax - dx * t, oy = y - ay - dy * t;
          const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
          const d = (ox * ox + oy * oy) / (r * r);
          if (d < best) { best = d; bx = ox / r; by = oy / r; }
        }
        if (best <= 1.05) px(x, y, typeof c === "string" ? c : tone(c, bx * 0.9, by * 0.9, best * 0.8));
      }
    }
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = K;
      }
    }
  }
  // 輪郭を付けない光・しぶきなど
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function beam(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => glint(x, y, c)); }
  function star(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
    if (r > 1) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
    glint(x, y, core || "#ffffff");
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * 1.3);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(cx + r * Math.cos(a), cy + r * Math.sin(a), c);
    }
  }
  function hash(x, y) { return (((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 7) % 100; }

  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) put(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const DARK = ["#262a3c", "#3e445c", "#636b87", "#98a1bd"];
  const ease = t => t * t * (3 - 2 * t);
  const up = f < 6 ? 0 : f < 20 ? ease((f - 6) / 14) : f < 30 ? 1 : f < 44 ? 1 - ease((f - 30) / 14) : 0;
  const top = Math.round(40 - 14 * up);
  // 脚
  for (const x of [13, 49]) {
    cyl(x + 1, top + 4, 4, 57 - top - 4, STEEL);
    part(() => cyl(x, 48, 6, 11, DARK));
    part(() => box(x - 6, 58, 18, 4, DARK));
  }
  rect(19, 51, 30, 2, DARK[1]);
  rect(19, 51, 30, 1, DARK[2]);
  // 天板
  part(() => {
    box(5, top, 58, 6, WOOD);
    for (let x = 8; x < 58; x += 11) rect(x, top + 2, 6, 1, WOOD[1]);
  });
  // 操作部
  part(() => box(43, top + 6, 15, 5, DARK));
  const moving = (f >= 6 && f < 20) || (f >= 30 && f < 44);
  rect(45, top + 7, 6, 2, moving && f % 4 < 2 ? "#d8fbff" : "#4fd6f0");
  px(53, top + 8, f >= 6 && f < 20 ? "#8dff7a" : "#2f7a46");
  px(55, top + 8, f >= 30 && f < 44 ? "#ff8a5a" : "#8a3a2a");
  // 植物
  part(() => {
    const s = Math.round(Math.sin(ph * 2));
    tube([[16, top - 9], [11 + s, top - 17]], 3, 1, ["#14523a", "#218556", "#38b56e", "#8ae29c"]);
    tube([[16, top - 9], [22 + s, top - 16]], 3, 1, ["#14523a", "#218556", "#38b56e", "#8ae29c"]);
    tube([[16, top - 9], [16 + s, top - 21]], 3, 1, ["#1a6040", "#2a9a5c", "#50c878", "#a6f0b0"]);
  });
  part(() => {
    poly([[10, top - 9], [23, top - 9], [20, top - 1], [13, top - 1]], (x, y) => x < 14 ? "#f49a6a" : x > 19 ? "#a8482c" : "#d8683c");
    rect(10, top - 10, 13, 2, "#f49a6a");
  });
  // マグ
  part(() => {
    ell(52, top - 5, 3.5, 3.5, ["#143a78", "#2560b4", "#3e8fe0", "#86c4ff"]);
    ell(51, top - 5, 1.3, 1.5, K);
    cyl(41, top - 9, 10, 9, ["#143a78", "#2560b4", "#3e8fe0", "#86c4ff"]);
    rect(41, top - 9, 10, 2, "#6a3420");
  });
  rect(43, top - 5, 3, 3, WHITE[2]);
  for (let k = 0; k < 6; k++) {
    const y = top - 11 - ((k * 2 + (f >> 1)) % 11);
    glint(45 + Math.round(1.5 * Math.sin(k + ph * 3)), y, "#9a98bc");
  }
  // 昇降の矢印
  if (moving) {
    const dir = f < 20 ? -1 : 1;
    const o = (f % 6) >> 1;
    for (const x of [31, 34]) {
      const y = top - 9 + dir * o - (x === 34 ? 5 : 0);
      for (let k = 0; k < 3; k++) {
        glint(x - k, y - dir * k, "#2aa8d8");
        glint(x + k, y - dir * k, "#2aa8d8");
      }
      glint(x, y - dir, "#2aa8d8");
    }
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    post.length = 0;
    g = main;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return standing_desk_16bit;
},
function(){
const sbiten_16bit = (() => {
  // 蜂蜜香るスビテン
  const S = 74;
  const M = 3;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const WOOD = ["#5a2a1c", "#8a4626", "#bd6c34", "#e79c55"];
  const STEEL = ["#454a66", "#737b9c", "#aab3cf", "#e6ecfb"];
  const RED = ["#7a1228", "#bd2233", "#ea4138", "#ff7d62"];
  const WHITE = ["#a9a6c4", "#d5d3e6", "#f4f1f8", "#ffffff"];
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;

  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 面取りした箱（ramp は暗→明）
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[3]);
    rect(x, y, 1, h, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const v = 1 - Math.abs((i + 0.5) / w - 0.32) * 1.5;
      const k = Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)));
      rect(x + i, y, 1, h, r[k]);
    }
  }
  function tone(r, nx, ny, d) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d <= 1) px(x, y, typeof c === "string" ? c : tone(c, nx, ny, d));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 太さが変わる立体的な管（手足・角・ひもなど）
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b - R); y <= Math.ceil(f + R); y++) {
      for (let x = Math.floor(a - R); x <= Math.ceil(e + R); x++) {
        let best = 9, bx = 0, by = 0;
        for (let i = 0; i < p.length - 1; i++) {
          const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
          let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x - ax - dx * t, oy = y - ay - dy * t;
          const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
          const d = (ox * ox + oy * oy) / (r * r);
          if (d < best) { best = d; bx = ox / r; by = oy / r; }
        }
        if (best <= 1.05) px(x, y, typeof c === "string" ? c : tone(c, bx * 0.9, by * 0.9, best * 0.8));
      }
    }
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = K;
      }
    }
  }
  // 輪郭を付けない光・しぶきなど
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function beam(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => glint(x, y, c)); }
  function star(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
    if (r > 1) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
    glint(x, y, core || "#ffffff");
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * 1.3);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(cx + r * Math.cos(a), cy + r * Math.sin(a), c);
    }
  }
  function hash(x, y) { return (((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 7) % 100; }

  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) put(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const COP = ["#6e2718", "#a84522", "#de7132", "#ffb067"];
  const HON = ["#a85808", "#e08a10", "#ffbb2a", "#ffe37a"];
  // 脚と台
  part(() => box(14, 57, 28, 6, COP));
  part(() => {
    cyl(21, 50, 14, 8, COP);
  });
  // 取っ手
  tube(curve([13, 27], [2, 34], [13, 43], 8), 1.8, 1.8, GOLD);
  // 胴
  part(() => {
    ell(28, 37, 18, 16, COP);
    rect(13, 29, 31, 2, GOLD[1]);
    rect(15, 29, 12, 1, GOLD[3]);
    rect(13, 46, 31, 2, GOLD[1]);
    ell(28, 38, 5, 5, GOLD);
    ell(28, 38, 2, 2, COP);
  });
  ell(18, 34, 2, 4, "#ffd2a0");
  // ふた
  part(() => {
    ell(28, 21, 12, 4.5, COP);
    ell(28, 17, 5, 3.5, COP);
    ell(28, 12, 3, 3, GOLD);
  });
  // 蛇口
  part(() => {
    tube([[43, 39], [51, 39], [52, 43]], 2.4, 2, GOLD);
    rect(47, 33, 3, 5, GOLD[1]);
    rect(45, 32, 7, 2, GOLD[2]);
  });
  // 杯
  part(() => {
    tube(curve([59, 55], [67, 56], [58, 61], 8), 1.4, 1.4, STEEL);
    poly([[43, 54], [61, 54], [58, 64], [46, 64]], (x, y) => x < 47 ? GOLD[3] : x > 55 ? GOLD[1] : GOLD[2]);
    ell(52, 54, 9, 2.6, GOLD[3]);
    ell(52, 54, 7.4, 1.6, HON[1]);
    rect(46, 58, 13, 2, RED[1]);
    px(49, 58, GOLD[3]); px(53, 59, GOLD[3]);
  });
  // 注がれる流れ
  for (let y = 45; y <= 54; y++) {
    const w = Math.sin(y * 1.3 - f * TAU / 8) > 0 ? 1 : 0;
    glint(51, y, HON[3]); glint(52, y, HON[2]); glint(53, y, HON[1]);
    if (w) glint(50, y, HON[2]);
  }
  const sp = f % 8;
  glint(47 - (sp >> 2), 52 - (sp >> 1), HON[2]);
  glint(57 + (sp >> 2), 52 - (sp >> 1), HON[2]);
  // 香辛料の星
  [[48, 0], [57, 2.6]].forEach(s => {
    const x = s[0] + Math.round(Math.sin(ph * 2 + s[1])), y = 54 - Math.round(0.6 + 0.6 * Math.sin(ph * 4 + s[1]));
    star(x, y, 1, "#8a3a14", "#d8782c");
  });
  [[58, 24, 0], [53, 13, 16], [62, 37, 32]].forEach(s => {
    const t = (f + s[2]) % 48;
    if (t < 30) star(s[0] + Math.round(Math.sin(t / 5)), s[1] - (t >> 3), t % 10 < 5 ? 2 : 1, "#c25a18", "#ffd45a");
  });
  // 湯気
  for (const s of [[12, 0], [44, 5], [59, 9]]) {
    const base = s[0] > 50 ? 50 : 24;
    for (let k = 0; k < 14; k++) {
      const x = s[0] + 2 * Math.sin(k / 2.5 - ph * 3 + s[1]), y = base - k;
      if ((k - (f >> 1) + 48 + s[1]) % 12 < 8) {
        glint(x, y, "#9c98c4"); glint(x + 1, y, "#c4c2e0");
      }
    }
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    post.length = 0;
    g = main;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return sbiten_16bit;
},
function(){
const sock_monkey_16bit = (() => {
  // 靴下で作ったおさるさん
  const S = 74;
  const M = 3;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
  const WOOD = ["#5a2a1c", "#8a4626", "#bd6c34", "#e79c55"];
  const STEEL = ["#454a66", "#737b9c", "#aab3cf", "#e6ecfb"];
  const RED = ["#7a1228", "#bd2233", "#ea4138", "#ff7d62"];
  const WHITE = ["#a9a6c4", "#d5d3e6", "#f4f1f8", "#ffffff"];
  const main = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  const rgb = {};
  let g = main;

  function px(x, y, c) {
    x = Math.round(x) + M; y = Math.round(y) + M;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 面取りした箱（ramp は暗→明）
  function box(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[3]);
    rect(x, y, 1, h, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
    rect(x + 1, y + h - 1, w - 1, 1, r[0]);
  }
  // 縦向きの円柱
  function cyl(x, y, w, h, r) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const v = 1 - Math.abs((i + 0.5) / w - 0.32) * 1.5;
      const k = Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)));
      rect(x + i, y, 1, h, r[k]);
    }
  }
  function tone(r, nx, ny, d) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d <= 1) px(x, y, typeof c === "string" ? c : tone(c, nx, ny, d));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        const ly = y + 0.01, lx = x + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 太さが変わる立体的な管（手足・角・ひもなど）
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b - R); y <= Math.ceil(f + R); y++) {
      for (let x = Math.floor(a - R); x <= Math.ceil(e + R); x++) {
        let best = 9, bx = 0, by = 0;
        for (let i = 0; i < p.length - 1; i++) {
          const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
          let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x - ax - dx * t, oy = y - ay - dy * t;
          const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
          const d = (ox * ox + oy * oy) / (r * r);
          if (d < best) { best = d; bx = ox / r; by = oy / r; }
        }
        if (best <= 1.05) px(x, y, typeof c === "string" ? c : tone(c, bx * 0.9, by * 0.9, best * 0.8));
      }
    }
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    layer.fill("");
    g = layer;
    fn();
    g = main;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (main[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = K;
      }
    }
  }
  // 輪郭を付けない光・しぶきなど
  function glint(x, y, c) { post.push([Math.round(x) + M, Math.round(y) + M, c]); }
  function beam(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => glint(x, y, c)); }
  function star(x, y, r, c, core) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
    if (r > 1) { glint(x - 1, y - 1, c); glint(x + 1, y - 1, c); glint(x - 1, y + 1, c); glint(x + 1, y + 1, c); }
    glint(x, y, core || "#ffffff");
  }
  function arc(cx, cy, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * 1.3);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(cx + r * Math.cos(a), cy + r * Math.sin(a), c);
    }
  }
  function hash(x, y) { return (((x * 374761393 + y * 668265263) ^ (x * y * 1274126177)) >>> 7) % 100; }

  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) put(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) put(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const SOCK = ["#4a2c22", "#6e4632", "#946248", "#b98a68"];
  const CREAM = ["#bda88e", "#dccab0", "#f4e8d2", "#fffaf0"];
  const s = Math.sin(ph), s2 = Math.sin(ph * 2);
  const bob = Math.round(s2);
  const sway = Math.round(3 * s);
  function speckle() {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const c = g[y * S + x];
        const i = SOCK.indexOf(c);
        if (i < 0) continue;
        const h = hash(x, y - bob);
        if (h < 14 && i < 3) g[y * S + x] = SOCK[i + 1];
        else if (h < 20) g[y * S + x] = "#d8c0a4";
      }
    }
  }
  function paw(x, y) {
    ell(x, y, 4, 3.6, CREAM);
    rect(x - 4, y - 4, 9, 2, RED[2]);
  }
  // しっぽ
  part(() => {
    tube(curve([43, 48 + bob], [62 + sway, 52], [57 + sway, 28 + bob], 12), 2.6, 2, SOCK);
    ell(57 + sway, 28 + bob, 3, 3, RED);
    speckle();
  });
  // 脚
  for (const d of [-1, 1]) {
    const fx = 34 + d * 12 + Math.round(2.6 * Math.sin(ph + d)), fy = 58 + (d > 0 ? Math.round(s2) : -Math.round(s2));
    part(() => {
      tube(curve([34 + d * 6, 49 + bob], [34 + d * 12, 50], [fx, fy], 8), 3.4, 3, SOCK);
      speckle();
    });
    part(() => paw(fx, fy + 2));
  }
  // 胴
  part(() => {
    ell(34, 43 + bob, 11, 11.5, SOCK);
    speckle();
    ell(34, 46 + bob, 6, 6.5, CREAM);
  });
  px(34, 43 + bob, RED[1]); px(34, 47 + bob, RED[1]);
  // 腕
  for (const d of [-1, 1]) {
    const hx = 34 + d * 23 + Math.round(2 * Math.sin(ph * 2 + d)), hy = 46 + Math.round(4 * Math.sin(ph + (d > 0 ? Math.PI : 0)));
    part(() => {
      tube(curve([34 + d * 8, 38 + bob], [34 + d * 19, 35 + bob], [hx, hy], 10), 3, 2.6, SOCK);
      speckle();
    });
    part(() => paw(hx, hy + 2));
  }
  // 耳
  for (const d of [-1, 1]) {
    part(() => {
      ell(34 + d * 16, 22 + bob, 6, 6.5, SOCK);
      speckle();
      ell(34 + d * 16, 22 + bob, 3, 3.5, CREAM);
    });
  }
  // 頭と帽子
  part(() => {
    ell(34, 23 + bob, 14, 13, SOCK);
    speckle();
  });
  part(() => {
    poly([[24, 15 + bob], [27, 9 + bob], [34, 6 + bob], [42, 9 + bob], [44, 15 + bob]], (x, y) => ((y - bob) >> 1) % 2 ? RED[2] : WHITE[2]);
    ell(34, 6 + bob, 3, 3, RED);
  });
  // 口元（赤いかかと）
  part(() => {
    ell(34, 31 + bob, 11, 7, CREAM);
  });
  part(() => {
    ell(34, 33 + bob, 8.5, 4.6, RED);
  });
  rect(28, 33 + bob, 13, 1, "#5a0c1c");
  px(27, 32 + bob, "#5a0c1c"); px(41, 32 + bob, "#5a0c1c");
  px(31, 28 + bob, SOCK[0]); px(37, 28 + bob, SOCK[0]);
  // ボタンの目
  const blink = f % 24 > 21;
  for (const x of [28, 40]) {
    part(() => ell(x, 22 + bob, 3.6, 3.6, CREAM));
    if (blink) rect(x - 2, 22 + bob, 5, 1, K);
    else { ell(x, 22 + bob, 2, 2, K); px(x - 1, 21 + bob, "#ffffff"); }
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill("");
    post.length = 0;
    g = main;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return sock_monkey_16bit;
}
]);
