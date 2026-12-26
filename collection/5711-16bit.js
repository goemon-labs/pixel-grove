window.pixelBatch("5711-16bit",[
function(){
const steeplechase_16bit = (() => {
  // 水濠を跳ぶ障害走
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
  const SKIN = ["#8a4a30", "#b56a44", "#dc9064", "#f6b88c"];
  const SHIRT = ["#7a1228", "#bd2233", "#ea4138", "#ff7d62"];
  const BLUE = ["#14508c", "#1f7fc4", "#39aee8", "#9be4ff"];
  const lerp = (a, b, t) => a + (b - a) * t;
  // 水濠
  part(() => {
    poly([[28, 53], [63, 53], [60, 63], [28, 63]], (x, y) => y < 55 ? BLUE[2] : y < 59 ? BLUE[1] : BLUE[0]);
  });
  for (let i = 0; i < 5; i++) {
    const x = 33 + ((i * 11 + (f >> 1)) % 27), y = 55 + (i % 3) * 2;
    rect(x, y, 4, 1, BLUE[3]);
  }
  // 地面
  part(() => box(6, 56, 16, 7, ["#5a2a1c", "#a8482c", "#d0663a", "#ee8a54"]));
  // 障害
  part(() => {
    box(23, 46, 5, 17, WOOD);
    box(18, 40, 15, 7, WOOD);
    rect(20, 43, 8, 1, WOOD[1]);
    ell(31, 43, 2, 2.6, ["#9a6a34", "#c99452", "#eec07a", "#ffdca0"]);
  });
  // 走者の位置と姿勢
  let x, y, pose;
  if (f < 10) { x = lerp(14, 19, f / 10); y = lerp(37, 30, f / 10); pose = "run"; }
  else if (f < 18) { x = lerp(18, 28, (f - 10) / 8); y = lerp(27, 23, (f - 10) / 8); pose = "step"; }
  else if (f < 30) { const t = (f - 18) / 12; x = lerp(28, 45, t); y = lerp(23, 39, t) - 12 * Math.sin(Math.PI * t); pose = "air"; }
  else if (f < 42) { x = lerp(45, 49, (f - 30) / 12); y = 40 - Math.round((f - 30) / 4); pose = "land"; }
  else { const t = (f - 42) / 6; x = lerp(49, 14, t); y = 37 - 12 * Math.sin(Math.PI * t); pose = "air"; }
  x = Math.round(x); y = Math.round(y);
  const sw = Math.sin(f * TAU / 8);
  let legF, legB, armF, armB;
  if (pose === "run") {
    legF = [[x, y + 6], [x + 4 + 3 * sw, y + 11], [x + 2 + 7 * sw, y + 18]];
    legB = [[x - 1, y + 6], [x - 3 - 3 * sw, y + 12], [x - 6 - 5 * sw, y + 16]];
    armF = [[x + 2, y - 5], [x - 3 * sw, y], [x + 4 - 6 * sw, y + 1]];
    armB = [[x + 2, y - 5], [x + 4 + 3 * sw, y - 1], [x + 6 + 5 * sw, y - 4]];
  } else if (pose === "step") {
    legF = [[x, y + 6], [x + 7, y + 7], [26, 38]];
    legB = [[x - 1, y + 6], [x - 6, y + 12], [x - 12, y + 12]];
    armF = [[x + 2, y - 5], [x + 7, y - 2], [x + 10, y - 6]];
    armB = [[x + 2, y - 5], [x - 4, y - 4], [x - 7, y]];
  } else if (pose === "air") {
    legF = [[x, y + 6], [x + 8, y + 8], [x + 13, y + 13]];
    legB = [[x - 1, y + 6], [x - 7, y + 10], [x - 12, y + 7]];
    armF = [[x + 2, y - 5], [x + 8, y - 6], [x + 12, y - 11]];
    armB = [[x + 2, y - 5], [x - 5, y - 6], [x - 8, y - 2]];
  } else {
    legF = [[x, y + 6], [x + 6, y + 10], [x + 4, y + 18]];
    legB = [[x - 1, y + 6], [x - 6, y + 11], [x - 7, y + 17]];
    armF = [[x + 2, y - 5], [x + 8, y - 2], [x + 11, y + 2]];
    armB = [[x + 2, y - 5], [x - 4, y - 8], [x - 6, y - 12]];
  }
  function leg(l, r) {
    tube(l, 2.7, 1.8, r);
    ell(l[2][0] + 1, l[2][1], 3, 2, ["#44466a", "#c9cbe8", "#ffffff", "#ffffff"]);
  }
  part(() => { tube(armB, 1.9, 1.5, ["#6e3a26", "#8a4a30", "#b56a44", "#dc9064"]); leg(legB, ["#6e3a26", "#8a4a30", "#b56a44", "#dc9064"]); });
  part(() => {
    tube([[x + 3, y - 6], [x, y + 3]], 4.6, 3.8, SHIRT);
    ell(x - 0.5, y + 5, 4.4, 3.4, ["#10204a", "#1c3a7a", "#2e5cb0", "#5a8ee0"]);
    rect(x - 1, y - 3, 4, 4, WHITE[2]);
    px(x, y - 2, K); px(x + 1, y - 1, K);
  });
  part(() => leg(legF, SKIN));
  part(() => tube(armF, 1.9, 1.5, SKIN));
  part(() => {
    ell(x + 5, y - 13, 4.8, 4.8, SKIN);
    ell(x + 3.5, y - 15.5, 4.8, 3, ["#2a1620", "#48262a", "#6e3a30", "#95563a"]);
    rect(x + 1, y - 15, 9, 1, WHITE[3]);
    px(x + 7, y - 13, K); px(x + 8, y - 11, "#8a3a2a");
  });
  // しぶき
  if (f >= 28 && f < 46) {
    const t = (f - 28) / 17;
    const h = Math.sin(Math.PI * Math.min(1, t * 1.15));
    if (h > 0.15) {
      part(() => {
        for (const d of [-2, -1, 1, 2]) {
          tube([[47 + d * 3, 55], [47 + d * (4 + 4 * t), 55 - h * (Math.abs(d) === 1 ? 19 : 12)]], 2.2 * h + 0.6, 0.6, BLUE);
        }
        ell(47, 55, 11 * h + 2, 3 * h + 1, BLUE);
      });
    }
    for (let i = 0; i < 9; i++) {
      const vx = (i - 4) * 3.4, vy = 26 + (i * 7) % 11;
      const dx = 47 + vx * t, dy = 52 - vy * t + 26 * t * t;
      glint(dx, dy, BLUE[2]); glint(dx, dy + 1, BLUE[1]); glint(dx + 1, dy, BLUE[3]);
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
return steeplechase_16bit;
},
function(){
const yorkshire_pudding_16bit = (() => {
  // ふくらむヨークシャープディング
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
  const DOUGH = ["#8a4210", "#c06a18", "#e89a2a", "#ffc850", "#ffe58c"];
  const TIN = ["#33364e", "#555b78", "#8a93b0", "#c6cde2"];
  const GRAVY = ["#4a1e10", "#773314", "#a85422", "#d8843c"];
  const ease = t => t * t * (3 - 2 * t);
  const rise = f < 18 ? ease(f / 18) : f < 40 ? 1 : 1 - ease((f - 40) / 8);
  const top = Math.round(38 - 11 * rise);
  const w = 19 + Math.round(2 * rise);
  // 型の皿
  part(() => {
    poly([[5, 47], [63, 47], [59, 55], [9, 55]], TIN[2]);
    rect(5, 46, 59, 2, TIN[3]);
    rect(10, 53, 48, 2, TIN[1]);
  });
  part(() => {
    poly([[13, 48], [55, 48], [49, 63], [19, 63]], (x, y) => ((x + (y >> 3)) % 7 === 0) ? TIN[1] : x < 24 ? TIN[3] : x > 42 ? TIN[1] : TIN[2]);
    rect(13, 48, 43, 2, TIN[3]);
    rect(20, 61, 29, 2, TIN[0]);
  });
  // 生地
  part(() => {
    poly([[18, 49], [34 - w, top + 4], [34 + w, top + 4], [50, 49]], (x, y) => x < 24 ? DOUGH[3] : x > 45 ? DOUGH[1] : DOUGH[2]);
    ell(34 - w + 5, top + 6, 8, 8, DOUGH);
    ell(34 + w - 5, top + 6, 8, 8, DOUGH);
    ell(23, top + 14, 8, 7, DOUGH);
    ell(45, top + 15, 8, 7, DOUGH);
    ell(34, top + 16, 9, 7, DOUGH);
    ell(34, 47, 15, 4, DOUGH);
  });
  // 中空のくぼみ
  part(() => {
    ell(34, top + 3, w - 6, 5.5, DOUGH[1]);
    ell(34, top + 4, w - 8, 4.2, "#8a4210");
    const lv = Math.max(0, Math.min(1, (f - 12) / 24)) * (f < 42 ? 1 : (48 - f) / 6);
    if (lv > 0.05) {
      ell(34, top + 5.5, (w - 9) * (0.4 + 0.6 * lv), 2.8 * (0.4 + 0.6 * lv), GRAVY[1]);
      rect(29, top + 5, 5, 1, GRAVY[3]);
    }
  });
  for (let i = 0; i < 12; i++) {
    const x = 17 + (i * 17) % 34, y = top + 11 + (i * 7) % 14;
    px(x, y, DOUGH[4]); px(x + 1, y + 1, DOUGH[0]);
  }
  // 肉汁の器と流れ
  const pour = f >= 12 && f < 36;
  const tx = pour ? 0 : 3, ty = pour ? 0 : -2;
  part(() => {
    const x = 50 + tx, y = 13 + ty;
    tube(curve([x + 8, y - 4], [x + 15, y - 3], [x + 10, y + 4], 8), 1.4, 1.4, WHITE);
    poly(pour ? [[x - 8, y + 3], [x + 4, y - 8], [x + 12, y], [x + 4, y + 8]] : [[x - 6, y - 3], [x + 11, y - 5], [x + 9, y + 6], [x, y + 7]], (px0, py0) => px0 + py0 < x + y - 4 ? WHITE[3] : px0 + py0 > x + y + 6 ? WHITE[0] : WHITE[2]);
    line(x, y + 2, x + 8, y - 2, "#3e78d0");
    line(x, y + 3, x + 8, y - 1, "#3e78d0");
  });
  if (pour) {
    const end = top + 5;
    for (let y = 16; y <= end; y++) {
      const t = (y - 16) / Math.max(1, end - 16);
      const x = 41 - 4 * Math.sqrt(t) + (Math.sin(y * 0.9 - f * TAU / 6) > 0.6 ? 1 : 0);
      glint(x - 1, y, GRAVY[3]); glint(x, y, GRAVY[2]); glint(x + 1, y, GRAVY[0]);
    }
    glint(33 - (f % 3), end - 2 - (f % 3), GRAVY[2]);
    glint(41 + (f % 3), end - 2 - (f % 2), GRAVY[2]);
  }
  // 湯気
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 9; k++) {
      const x = 11 + j * 9 + 2 * Math.sin(k / 2 - ph * 3 + j * 2);
      const y = top - 2 - k - j * 2;
      if (y > 3 && (k + (f >> 1)) % 7 < 5) {
        glint(x, y, "#b4b0d0"); glint(x + 1, y, "#d8d6ea");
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
return yorkshire_pudding_16bit;
},
function(){
const season_reward_track_16bit = (() => {
  // 段階報酬の季節道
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
  const PANEL = ["#1d2250", "#2c3470", "#3f4a94", "#6270c4"];
  const ON = ["#14605a", "#1f9a7a", "#34d696", "#b4ffd4"];
  const OFF = ["#33364e", "#555b78", "#7a82a0", "#aab3cf"];
  part(() => {
    box(3, 13, 62, 42, PANEL);
    rect(5, 15, 58, 1, PANEL[1]);
  });
  // 見出しの飾り旗
  part(() => {
    poly([[14, 7], [54, 7], [50, 12], [54, 18], [14, 18], [18, 12]], (x, y) => y < 9 ? RED[3] : y > 15 ? RED[1] : RED[2]);
    poly([[34, 5], [37, 11], [43, 12], [38, 15], [40, 20], [34, 17], [28, 20], [30, 15], [25, 12], [31, 11]], GOLD[2]);
    ell(34, 12.5, 3, 3, GOLD);
  });
  const prog = Math.min(1, f / 32);
  const end = 9 + 40 * prog;
  // 進み具合の線
  part(() => {
    box(8, 38, 42, 6, OFF);
    rect(9, 39, Math.round(end - 9), 4, ON[2]);
    rect(9, 39, Math.round(end - 9), 1, ON[3]);
    rect(9, 42, Math.round(end - 9), 1, ON[1]);
  });
  if (prog < 1) star(end, 41, 2, "#b4ffd4");
  const xs = [11, 24, 37];
  xs.forEach((x, i) => {
    const lit = end >= x;
    const t = f - Math.ceil((x - 9) / 40 * 32);
    const pop = lit && t < 4 ? 1 : 0;
    part(() => {
      ell(x, 41, 6 + pop, 6 + pop, lit ? GOLD : OFF);
      ell(x, 41, 3.5, 3.5, lit ? ON : ["#262a3c", "#3e445c", "#555b78", "#737b9c"]);
    });
    if (lit) { px(x - 1, 41, "#ffffff"); px(x, 42, "#ffffff"); px(x + 1, 41, "#ffffff"); px(x + 2, 40, "#ffffff"); }
    if (lit && t < 8) {
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8, r = 6 + t * 0.3;
        glint(x + r * Math.cos(a), 41 + r * Math.sin(a), "#ffe477");
      }
    }
    // 報酬の印
    const y = 26 - (lit ? Math.round(Math.abs(Math.sin(ph * 2 + i))) : 0);
    part(() => {
      if (i === 0) { ell(x, y, 4.5, 4.5, GOLD); rect(x, y - 2, 1, 5, GOLD[0]); }
      if (i === 1) poly([[x - 5, y - 2], [x - 2, y - 5], [x + 3, y - 5], [x + 6, y - 2], [x, y + 5]], (px0, py0) => py0 < y - 2 ? "#b8f4ff" : px0 < x ? "#3ec6f4" : "#1f78c8");
      if (i === 2) {
        ell(x, y + 1, 3.5, 4, ["#6a2070", "#a036a0", "#d45cc4", "#ff9ce4"]);
        rect(x - 2, y - 5, 5, 3, WHITE[2]);
        rect(x - 1, y - 6, 3, 2, WOOD[2]);
      }
    });
    rect(x, 33, 1, 2, lit ? GOLD[2] : OFF[1]);
  });
  // 宝箱
  const open = f >= 33;
  part(() => {
    box(46, 36, 17, 14, RED);
    rect(46, 39, 17, 2, GOLD[2]);
    rect(49, 36, 2, 14, GOLD[1]);
    rect(58, 36, 2, 14, GOLD[1]);
    if (open) {
      rect(47, 33, 15, 4, "#4a1020");
      ell(54, 36, 6.5, 2.5, GOLD);
    }
  });
  part(() => {
    if (open) {
      const lift = f < 35 ? 2 : 0;
      box(46, 22 + lift, 17, 7, RED);
      rect(49, 22 + lift, 2, 7, GOLD[1]);
      rect(58, 22 + lift, 2, 7, GOLD[1]);
      rect(46, 27 + lift, 17, 2, GOLD[2]);
    } else {
      const shake = f >= 27 ? (f % 2 ? 1 : -1) : 0;
      ell(54 + shake, 36, 8.5, 5, RED);
      rect(46 + shake, 35, 17, 3, GOLD[2]);
      rect(52 + shake, 35, 5, 6, GOLD[3]);
      rect(54 + shake, 37, 1, 3, K);
    }
  });
  if (open) {
    rect(52, 41, 5, 4, GOLD[2]);
    const t = f - 33;
    for (let k = 0; k < 7; k++) {
      const a = Math.PI + (k + 0.5) * Math.PI / 7, r = 4 + (t % 8) * 0.8;
      star(54 + r * Math.cos(a), 34 + r * Math.sin(a) * 0.7, k % 3 === 0 ? 1 : 0, "#ffc423", "#fff09a");
    }
  }
  // 下段の点
  for (let i = 0; i < 7; i++) rect(14 + i * 6, 49, 3, 2, i <= prog * 6 ? GOLD[2] : PANEL[1]);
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
return season_reward_track_16bit;
},
function(){
const golden_spurs_16bit = (() => {
  // 金の拍車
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
  const LEA = ["#3e1c14", "#66301c", "#93492a", "#c06e3e"];
  const t = f / N;
  function spur(ox, oy, dir) {
    // 革帯
    part(() => {
      tube(curve([ox - 1, oy - 14], [ox + 12, oy - 4], [ox + 2, oy + 10], 10), 2.6, 2.6, LEA);
    });
    // かかと金具
    part(() => {
      tube(curve([ox - 9, oy - 10], [ox + 15, oy - 6], [ox + 14, oy + 1], 10), 2, 3, GOLD);
      tube(curve([ox + 14, oy + 1], [ox + 13, oy + 9], [ox - 7, oy + 9], 10), 3, 2, GOLD);
      ell(ox - 9, oy - 10, 3, 3, GOLD);
      ell(ox - 7, oy + 9, 3, 3, GOLD);
      px(ox - 9, oy - 10, LEA[0]); px(ox - 7, oy + 9, LEA[0]);
    });
    // 尾錠
    part(() => {
      box(ox + 2, oy - 13, 6, 6, STEEL);
      rect(ox + 4, oy - 11, 2, 2, LEA[0]);
    });
    // 軸と歯車
    const cx = ox + 25, cy = oy + 3;
    part(() => {
      tube([[ox + 14, oy + 1], [ox + 20, oy + 1], [cx, cy]], 2.4, 1.6, GOLD);
    });
    part(() => {
      const p = [];
      const rot = dir * t * TAU / 3;
      for (let i = 0; i < 16; i++) {
        const a = rot + i * TAU / 16, r = i % 2 ? 4 : 8.6;
        p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
      poly(p, (x, y) => {
        const v = (x - cx) + (y - cy);
        return v < -5 ? GOLD[3] : v < 1 ? GOLD[2] : v < 6 ? GOLD[1] : GOLD[0];
      });
      ell(cx, cy, 2.4, 2.4, STEEL);
    });
  }
  spur(16, 19, 1);
  spur(23, 45, -1);
  // 音と光
  const k = f % 12;
  if (k < 6) {
    arc(41, 22, 11 + k * 0.6, -0.9, -0.3, "#e89a10");
    arc(48, 48, 11 + k * 0.6, 0.3, 0.9, "#e89a10");
  }
  [[41, 17, 0], [52, 43, 12], [13, 13, 24], [18, 55, 36], [57, 17, 30], [8, 37, 6]].forEach(s => {
    const u = (f + s[2]) % 24;
    if (u < 8) star(s[0], s[1], u < 2 || u > 5 ? 1 : 3, "#ffb200", "#fff7c0");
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
return golden_spurs_16bit;
},
function(){
const cochlear_implant_16bit = (() => {
  // 人工内耳の体外機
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
  const SHELL = ["#565d80", "#8089ac", "#b4bdda", "#e2e8f8"];
  const DARK = ["#262a3c", "#3e445c", "#636b87", "#98a1bd"];
  const b = Math.round(Math.sin(ph));
  // ケーブル
  part(() => {
    tube(curve([26, 22 + b], [34, 3], [46, 17], 14), 1.3, 1.3, DARK);
    tube(curve([46, 17], [52, 24], [49, 34], 8), 1.3, 1.3, DARK);
  });
  // 耳かけフック
  part(() => {
    tube(curve([25, 24 + b], [9, 12 + b], [8, 30 + b], 14), 2.6, 1.3, ["#8a93b0", "#b4bdda", "#d8def0", "#ffffff"]);
  });
  // 本体
  part(() => {
    tube(curve([24, 26 + b], [39, 34 + b], [28, 52 + b], 14), 7, 6.4, SHELL);
  });
  part(() => {
    tube([[28, 52 + b], [23, 57 + b]], 6, 5, DARK);
  });
  line(25, 27 + b, 34, 33 + b, SHELL[0]);
  line(24, 47 + b, 33, 52 + b, SHELL[0]);
  rect(30, 37 + b, 3, 6, SHELL[0]);
  rect(30, 37 + b, 2, 2, "#5ff5ff");
  px(31, 41 + b, "#3e445c");
  ell(23, 25 + b, 1.6, 1.6, "#3e445c");
  px(22, 57 + b, "#8dff7a");
  // 送信コイル
  part(() => {
    ell(49, 44, 13, 13, SHELL);
    ell(49, 44, 9.5, 9.5, DARK);
    ell(49, 44, 5, 5, SHELL);
  });
  part(() => box(46, 30, 7, 5, DARK));
  // 青い点が順に光る
  const step = Math.floor((f % 24) / 3);
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * TAU / 8;
    const x = Math.round(49 + 7.2 * Math.cos(a)), y = Math.round(44 + 7.2 * Math.sin(a));
    const on = i === step, near = i === (step + 7) % 8;
    rect(x - 1, y - 1, 2, 2, on ? "#d8fbff" : near ? "#3ec6f4" : "#1c4a7a");
    if (on) star(x, y, 2, "#3ec6f4");
  }
  ell(49, 44, 2, 2, step < 4 ? "#3ec6f4" : "#1f78c8");
  // 音の波
  for (let i = 0; i < 3; i++) {
    const t = ((f % 16) / 16 + i / 3) % 1;
    const r = 15 - t * 11;
    const c = t > 0.6 ? "#1f78c8" : "#3ea6f4";
    arc(6 + r * 0.2, 45, r, -0.75, 0.75, c);
  }
  // 信号の点
  const cable = curve([26, 22 + b], [34, 3], [46, 17], 24).concat(curve([46, 17], [52, 24], [49, 30], 8));
  const k = Math.floor((f % 16) / 16 * cable.length);
  star(cable[k][0], cable[k][1], 1, "#3ec6f4");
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
return cochlear_implant_16bit;
},
function(){
const peat_block_16bit = (() => {
  // 切り出した泥炭の塊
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
  const PEAT = ["#1e120e", "#37211a", "#53342a", "#75503a", "#9a7050"];
  const MOSS = ["#1f4a22", "#35702a", "#5aa036", "#9ad24c"];
  function block(x, y, w, h, d, seed) {
    part(() => {
      poly([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], (a, b) => {
        const n = hash(a + seed, b);
        return n < 20 ? PEAT[2] : n < 85 ? PEAT[3] : PEAT[4];
      });
      poly([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]], (a, b) => {
        const n = hash((a + seed) >> 1, b);
        return n < 50 ? PEAT[0] : PEAT[1];
      });
      rect(x, y, w, h, PEAT[2]);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const n = hash((i + seed * 3 + j % 3) >> 2, j + seed);
          if (n < 26) px(x + i, y + j, PEAT[1]);
          else if (n > 86) px(x + i, y + j, PEAT[3]);
          else if (hash(i + seed, j * 7) < 4) px(x + i, y + j, "#c99a62");
        }
      }
      rect(x, y, w, 1, PEAT[4]);
      rect(x, y + h - 2, w, 2, PEAT[1]);
    });
  }
  block(5, 49, 27, 13, 6, 3);
  block(33, 50, 23, 12, 6, 11);
  block(16, 34, 30, 14, 8, 23);
  // 苔
  const s = Math.round(Math.sin(ph));
  part(() => {
    ell(26, 30, 6, 3.4, MOSS);
    ell(33, 29, 5, 4, MOSS);
    ell(40, 28, 4, 2.6, MOSS);
    ell(20, 33, 3.5, 2.5, MOSS);
    ell(10, 46, 4, 2.4, MOSS);
    ell(53, 46, 3.5, 2, MOSS);
  });
  [[23, 34, 3], [30, 33, 2], [37, 32, 4], [9, 48, 2]].forEach(m => rect(m[0], m[1], 2, m[2], MOSS[1]));
  // 芽
  part(() => {
    tube([[33, 27], [34 + s, 19]], 1, 1, MOSS);
    ell(31 + s, 18, 3, 2, MOSS);
    ell(37 + s, 16, 3.4, 2.2, MOSS);
  });
  // 根
  const ROOT = "#d4a870";
  line(44, 40, 50, 43 + s, ROOT); line(50, 43 + s, 54, 42 + s, ROOT); line(50, 43 + s, 52, 47 + s, ROOT);
  line(16, 41, 11, 39 + s, ROOT); line(11, 39 + s, 8, 41 + s, ROOT);
  line(28, 47, 30, 52, "#a87c4c"); line(30, 52, 27, 55, "#a87c4c");
  // 水滴
  function drop(x, y, floor, off) {
    const t = (f + off) % 24;
    if (t < 12) {
      const r = 1 + (t > 5 ? 1 : 0);
      rect(x, y, 2, r + 1, "#5ac8f4");
      glint(x, y, "#e8fbff");
    } else if (t < 19) {
      const k = t - 12;
      const dy = y + 2 + k * k * (floor - y - 2) / 36;
      glint(x, dy - 1, "#9be4ff"); glint(x, dy, "#5ac8f4"); glint(x + 1, dy, "#2a86c8");
      glint(x, dy + 1, "#2a86c8");
    } else {
      const k = t - 19;
      glint(x - 1 - k, floor - (k < 2 ? k : 1), "#5ac8f4");
      glint(x + 2 + k, floor - (k < 2 ? k : 1), "#5ac8f4");
      glint(x, floor, "#2a86c8"); glint(x + 1, floor, "#2a86c8");
    }
  }
  drop(48, 38, 43, 0);
  drop(61, 47, 63, 9);
  drop(11, 52, 63, 17);
  [[22, 40], [40, 55], [29, 38]].forEach((p, i) => {
    if ((f + i * 16) % 48 < 8) star(p[0], p[1], 1, "#9be4ff");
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
return peat_block_16bit;
},
function(){
const traction_engine_16bit = (() => {
  // 蒸気のけん引自動車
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
  const BLK = ["#1c1a2c", "#302e46", "#4a4a68", "#7c80a4"];
  const IRON = ["#3a3c54", "#5c607e", "#868cac", "#c0c6de"];
  const vib = (f >> 1) % 2;
  // 煙
  for (let i = 0; i < 3; i++) {
    const t = ((f % 24) / 24 + i / 3) % 1;
    const x = 53 - t * 24, y = 14 - 6 * t;
    const r = 2.5 + t * 3;
    part(() => {
      ell(x, y, r, r * 0.85, ["#8a88a8", "#b4b2cc", "#d8d6e8", "#f6f5fc"]);
      ell(x + r * 0.7, y + 1, r * 0.6, r * 0.6, ["#8a88a8", "#b4b2cc", "#d8d6e8", "#f6f5fc"]);
    });
  }
  // 煙突
  part(() => {
    cyl(50, 18 - vib, 7, 16, BLK);
    cyl(48, 15 - vib, 11, 4, GOLD);
  });
  // 屋根と柱
  part(() => {
    rect(9, 21 - vib, 2, 20, IRON[2]);
    rect(24, 21 - vib, 2, 16, IRON[1]);
    box(4, 17 - vib, 26, 5, RED);
    rect(6, 22 - vib, 22, 1, GOLD[2]);
  });
  // ボイラー
  part(() => {
    for (let j = 0; j < 17; j++) {
      const v = 1 - Math.abs((j + 0.5) / 17 - 0.3) * 1.5;
      rect(20, 32 - vib + j, 39, 1, BLK[Math.max(0, Math.min(3, Math.floor(v * 4)))]);
    }
    for (const x of [28, 37, 46]) {
      rect(x, 32 - vib, 2, 17, GOLD[1]);
      rect(x, 35 - vib, 2, 3, GOLD[3]);
    }
    cyl(53, 31 - vib, 8, 19, IRON);
    ell(60, 40 - vib, 3, 9, BLK);
  });
  part(() => {
    box(6, 37 - vib, 19, 14, RED);
    rect(8, 40 - vib, 14, 1, GOLD[2]);
    rect(8, 47 - vib, 14, 1, GOLD[2]);
  });
  part(() => {
    ell(33, 30 - vib, 5, 4, GOLD);
    rect(31, 26 - vib, 5, 2, GOLD[1]);
  });
  function wheel(cx, cy, R, spokes, rot, rimR, lugs) {
    part(() => {
      for (let y = Math.floor(cy - R - 2); y <= cy + R + 2; y++) {
        for (let x = Math.floor(cx - R - 2); x <= cx + R + 2; x++) {
          const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
          const a = Math.atan2(dy, dx) - rot;
          const lug = lugs && Math.cos(a * lugs) > 0.4 ? 1 : 0;
          if (d > R + lug) continue;
          const li = (-dx - dy) / (R * 1.4);
          if (d > R - rimR) px(x, y, IRON[li > 0.4 ? 3 : li > -0.1 ? 2 : li > -0.6 ? 1 : 0]);
          else if (d > R - rimR - 1) px(x, y, BLK[0]);
          else if (Math.abs(Math.sin(a * spokes / 2)) * d < 1.3) px(x, y, li > 0 ? RED[3] : RED[2]);
          else if (d < R - rimR - 1) px(x, y, "#2a1e34");
        }
      }
      ell(cx, cy, R * 0.24, R * 0.24, GOLD);
      px(cx, cy, BLK[0]);
    });
  }
  const t = f / N;
  wheel(51, 53, 9, 6, t * TAU * 8 / 6, 2.6, 10);
  wheel(19, 48, 14, 8, t * TAU * 5 / 8, 3.4, 15);
  // はずみ車
  wheel(42, 27 - vib, 8, 4, t * TAU * 8 / 4, 2, 0);
  // 連接棒
  const a = t * TAU * 8;
  part(() => tube([[42 + 3 * Math.cos(a), 27 - vib + 3 * Math.sin(a)], [55, 33 - vib]], 1.2, 1.2, STEEL));
  // 蒸気
  for (let i = 0; i < 4; i++) {
    const u = (f * 1 + i * 3) % 12;
    const x = 61 + u * 0.3, y = 50 - u * 0.2 + i;
    if (u < 8) { glint(x, y, "#b4b2cc"); glint(x + 1, y - 1, "#d8d6e8"); }
    const sx = 30 - u * 0.5 + i, sy = 27 - u - vib;
    if (u < 7 && f % 24 < 14) { glint(sx, sy, "#a7a4c8"); glint(sx - 1, sy - 1, "#cbc9e2"); }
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
return traction_engine_16bit;
},
function(){
const maple_sugar_shack_16bit = (() => {
  // 楓蜜の煮詰め小屋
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
  const CAB = ["#5a1e18", "#8a3020", "#b4482a", "#d8703c"];
  const SNOW = ["#8ea6d0", "#b8cdee", "#dcebff", "#ffffff"];
  const STEAM = ["#a4a2c4", "#c8c7e0", "#e8e8f6", "#ffffff"];
  // 雪の地面
  part(() => {
    ell(34, 57, 30, 7, SNOW);
  });
  // 小屋の壁
  part(() => {
    rect(9, 35, 36, 21, CAB[2]);
    for (let y = 37; y < 56; y += 4) { rect(9, y, 36, 1, CAB[1]); rect(9, y + 1, 36, 1, CAB[3]); }
    rect(9, 35, 36, 2, CAB[0]);
    rect(42, 35, 3, 21, CAB[1]);
    rect(9, 35, 2, 21, CAB[3]);
  });
  // 戸と窓
  part(() => {
    box(14, 42, 10, 14, WOOD);
    rect(18, 44, 1, 11, WOOD[1]);
    px(21, 49, GOLD[3]);
  });
  const glow = f % 16 < 8;
  part(() => {
    box(29, 41, 11, 9, WOOD);
    rect(31, 43, 7, 5, glow ? "#ffe066" : "#ffcf3a");
    rect(34, 43, 1, 5, WOOD[0]);
    rect(31, 45, 7, 1, WOOD[0]);
  });
  rect(28, 50, 13, 2, SNOW[3]);
  // 屋根
  part(() => {
    poly([[3, 38], [27, 20], [51, 38], [47, 40], [27, 26], [7, 40]], (x, y) => y > 34 ? SNOW[1] : x < 27 ? SNOW[3] : SNOW[2]);
    poly([[10, 37], [27, 25], [44, 37]], CAB[1]);
    line(15, 35, 39, 35, CAB[0]);
    line(21, 31, 33, 31, CAB[0]);
  });
  // つらら
  [[8, 40, 3], [12, 37, 2], [43, 38, 3], [47, 40, 2]].forEach(i => rect(i[0], i[1], 1, i[2], "#7fb0e8"));
  // 換気窓
  part(() => {
    box(20, 15, 14, 10, CAB);
    rect(23, 18, 8, 1, CAB[0]);
    rect(23, 20, 8, 1, CAB[0]);
    rect(23, 22, 8, 1, CAB[0]);
    poly([[17, 16], [27, 10], [37, 16]], (x, y) => x < 27 ? SNOW[3] : SNOW[1]);
  });
  // 湯気
  for (let i = 0; i < 4; i++) {
    const t = ((f % 24) / 24 + i / 4) % 1;
    const x = 27 + t * 17 + 2 * Math.sin(t * 6), y = 13 - t * 5;
    const r = 2 + t * 4;
    part(() => {
      ell(x, y, r, r * 0.8, STEAM);
      ell(x - r * 0.6, y + 1.5, r * 0.6, r * 0.55, STEAM);
    });
  }
  // 楓の幹と注ぎ口
  part(() => {
    cyl(57, 24, 7, 34, ["#3e2420", "#624034", "#8a6048", "#b08460"]);
    for (let y = 27; y < 56; y += 5) rect(58 + (y % 3), y, 2, 2, "#3e2420");
  });
  part(() => {
    ell(60, 24, 6, 5, ["#8a2410", "#c43c18", "#ee6420", "#ffa23a"]);
    ell(55, 27, 3.5, 3, ["#8a2410", "#c43c18", "#ee6420", "#ffa23a"]);
  });
  part(() => {
    rect(52, 36, 6, 2, STEEL[2]);
    rect(52, 38, 2, 2, STEEL[1]);
  });
  // 桶
  part(() => {
    poly([[46, 49], [60, 49], [58, 61], [48, 61]], (x, y) => x < 50 ? WOOD[3] : x > 55 ? WOOD[1] : WOOD[2]);
    rect(47, 52, 13, 1, STEEL[2]);
    rect(48, 58, 11, 1, STEEL[2]);
    ell(53, 49, 7, 2, WOOD[1]);
    ell(53, 49, 5.5, 1.2, "#d8860e");
  });
  const t = f % 12;
  const dy = 40 + t * t * 0.11;
  if (t < 9) { glint(52, dy - 1, "#ffd45a"); glint(52, dy, "#f0a014"); glint(53, dy, "#a86008"); glint(52, dy + 1, "#a86008"); }
  else { glint(49 - (t - 9), 47, "#ffc423"); glint(56 + (t - 9), 47, "#ffc423"); glint(52, 49, "#ffe37a"); glint(53, 49, "#ffe37a"); }
  // 降る雪
  for (let i = 0; i < 9; i++) {
    const y = 3 + ((i * 17 + f) % 48);
    const x = 4 + (i * 23) % 60 + Math.round(Math.sin(ph * 2 + i));
    glint(x, y, "#8fb4e8");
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
return maple_sugar_shack_16bit;
},
function(){
const ems_ab_belt_16bit = (() => {
  // 腹筋を刺激する電気ベルト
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
  const SHEET = ["#12101e", "#242234", "#3a3a52", "#60647e"];
  const PAD = ["#3a3e5a", "#565c7c", "#777e9e", "#a6aecb"];
  const step = Math.floor((f % 24) / 4);
  const row = step % 3;
  const tw = f % 4 < 2 ? 1 : -1;
  // 蝶形のシート
  part(() => {
    for (const d of [-1, 1]) {
      const half = [[34, 15], [44, 6], [58, 5], [65, 13], [61, 21], [52, 24], [66, 28], [66, 39], [52, 42], [60, 48], [62, 58], [54, 63], [42, 60], [34, 51]];
      poly(half.map(p => [34 + d * (p[0] - 34), p[1]]), d < 0 ? SHEET[2] : SHEET[1]);
    }
    rect(33, 14, 2, 38, SHEET[2]);
  });
  // 六つのパッド
  for (let r = 0; r < 3; r++) {
    for (const d of [-1, 1]) {
      const on = r === row;
      const x = 34 + d * [18, 23, 17][r] + (on ? tw : 0);
      const y = [14, 33, 53][r];
      part(() => {
        ell(x, y, 7.5, 5.5, on ? ["#14508c", "#1f7fc4", "#39aee8", "#9be4ff"] : PAD);
        ell(x, y, 4, 2.6, on ? "#d8fbff" : PAD[1]);
      });
      rect(x - 2, y, 5, 1, on ? "#1f7fc4" : PAD[2]);
      if (on) {
        const e = (f % 4) >> 1;
        for (let k = -1; k <= 1; k += 2) beam(x + d * 6, y + k * 6, x + d * (7 + e), y + k * (7 + e), "#2a9ae8");
      }
    }
  }
  // 中央の操作器
  part(() => {
    ell(34, 33, 8, 10, STEEL);
    ell(34, 33, 5.5, 7.5, ["#10204a", "#1c3a7a", "#2e5cb0", "#5a8ee0"]);
  });
  rect(32, 28, 5, 1, "#ffffff"); rect(34, 26, 1, 5, "#ffffff");
  rect(32, 38, 5, 1, "#ffffff");
  rect(33, 32, 3, 3, f % 8 < 4 ? "#5ff5ff" : "#2a9ae8");
  // パッドへ伝う青い波
  for (let r = 0; r < 3; r++) {
    const y1 = [14, 33, 53][r], x1 = [18, 23, 17][r] - 7;
    const pts = [[7, [27, 33, 39][r]], [x1, y1]];
    for (const d of [-1, 1]) {
      walk(34 + d * pts[0][0], pts[0][1], 34 + d * pts[1][0], pts[1][1], (x, y, i) => {
        const w = (i - f) % 8;
        const wave = y + Math.round(Math.sin(i * 1.4));
        if (r === row && (w + 8) % 8 < 5) { px(x, wave, "#5ff5ff"); px(x, wave + 1, "#1f7fc4"); }
        else px(x, wave, "#1c4a7a");
      });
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
return ems_ab_belt_16bit;
},
function(){
const glitter_glue_16bit = (() => {
  // きらきらラメのり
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
  const CLEAR = ["#5a86c4", "#86b4e8", "#b8dcff", "#e8f6ff"];
  const CAP = ["#6a2070", "#a036a0", "#d45cc4", "#ff9ce4"];
  const prog = f < 36 ? f / 35 : 1;
  const path = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    path.push([9 + 48 * t, 52 + 6 * Math.sin(t * TAU * 1.5) - 2 * t]);
  }
  const n = Math.max(2, Math.round(prog * 60));
  const tip = path[n];
  // のりの線
  part(() => {
    tube(path.slice(0, n + 1), 3.6, 3.6, ["#8a2a86", "#c046b0", "#ee74cc", "#ffb0e4"]);
  });
  for (let i = 3; i < n; i += 5) {
    const p = path[i];
    const k = (i + (f >> 2)) % 3;
    px(p[0] + (i % 3) - 1, p[1] + (i % 2) * 2 - 1, ["#ffe066", "#ffffff", "#6ff0ff"][k]);
    if ((i * 7 + f) % 24 < 6) star(p[0], p[1] - 1, 2, "#ffc423", "#ffffff");
  }
  // チューブ（先端を線の先に合わせ、斜めに立てる）
  const tx = tip[0], ty = tip[1] - 3;
  const lean = 1 - 0.9 * prog;
  const ux = 0.62 * (2 * lean - 1) + 0, uy = -1;
  const len = Math.sqrt(ux * ux + uy * uy);
  const dx = ux / len, dy = uy / len;
  const at = (d, s) => [tx + dx * d - dy * (s || 0), ty + dy * d + dx * (s || 0)];
  const squeeze = f < 36 ? (f % 8 < 4 ? 0 : 1.2) : 0;
  part(() => {
    poly([at(9, -4), at(14, -8 + squeeze), at(33, -7.5), at(33, 7.5), at(14, 8 - squeeze), at(9, 4)], (x, y) => {
      const s = -(x - tx) * dy + (y - ty) * dx;
      return s < -4 ? CLEAR[3] : s > 4 ? CLEAR[1] : CLEAR[2];
    });
    poly([at(33, -7.5), at(37, -8.5), at(37, 8.5), at(33, 7.5)], CAP[2]);
    tube([at(37, -7.5), at(37, 7.5)], 1.6, 1.6, CAP);
    tube([at(1), at(9)], 1.2, 2.6, CAP);
  });
  // 中の粒
  for (let i = 0; i < 16; i++) {
    const d = 12 + ((i * 13) % 20) - (f < 36 ? ((f + i * 3) % 12) / 4 : 0);
    const s = ((i * 7) % 11) - 5 + Math.sin(ph + i);
    const p = at(d, s);
    const gold = i % 2 === 0;
    px(p[0], p[1], gold ? "#f4ae10" : "#8e94b8");
    px(p[0] + 1, p[1], gold ? "#ffe066" : "#ffffff");
    if ((i * 5 + f) % 24 < 4) star(p[0], p[1], 1, gold ? "#ffc423" : "#8e94b8");
  }
  const l0 = at(14, -5), l1 = at(29, -5);
  line(l0[0], l0[1], l1[0], l1[1], "#ffffff");
  if (f < 36) star(tip[0], tip[1] - 1, 1, "#ffffff", "#ffe066");
  else {
    [[14, 40], [36, 40], [59, 41], [24, 61], [50, 62]].forEach((s, i) => {
      const u = (f + i * 3) % 12;
      star(s[0], s[1], u < 4 ? 1 : u < 8 ? 2 : 0, i % 2 ? "#e040b0" : "#ffb200", "#fff7c0");
    });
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
return glitter_glue_16bit;
}
]);
