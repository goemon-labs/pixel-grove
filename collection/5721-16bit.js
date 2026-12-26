window.pixelBatch("5721-16bit",[
function(){
const beach_shower_16bit = (() => {
  // 浜辺の屋外シャワー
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
  const BLUE = ["#14407c", "#1f68b4", "#3a98e0", "#8ed0ff"];
  const SAND = ["#b8833c", "#dcab58", "#f4d080", "#ffe9ac"];
  const WATER = ["#2a7ad0", "#4ab4f0", "#a8e4ff"];
  // 虹
  const cols = ["#ff5a5a", "#ffa52a", "#ffe34a", "#52c860", "#3a9af0", "#8a66d8"];
  for (let i = 0; i < 6; i++) {
    const r = 29 - i;
    arc(33, 45, r, Math.PI * 1.03, Math.PI * (1.36 + 0.03 * Math.sin(ph)), cols[i]);
  }
  // 砂
  part(() => {
    ell(34, 59, 30, 5, SAND);
  });
  for (let i = 0; i < 24; i++) {
    const x = 7 + (i * 13 + (f >> 1)) % 55, y = 57 + (i * 5) % 6;
    px(x, y, i % 3 ? SAND[0] : SAND[3]);
  }
  // すのこ
  part(() => {
    for (let i = 0; i < 6; i++) box(11 + i * 8, 52, 6, 6, WOOD);
  });
  rect(13, 58, 43, 1, WOOD[0]);
  // 柱
  part(() => {
    cyl(44, 14, 6, 40, BLUE);
    tube([[46, 15], [44, 9], [37, 8], [33, 12]], 2.6, 2.6, BLUE);
    box(42, 52, 10, 4, STEEL);
  });
  part(() => {
    ell(47, 33, 4, 4, STEEL);
    rect(48, 32, 6, 2, RED[2]);
  });
  part(() => {
    poly([[29, 11], [37, 11], [42, 18], [24, 18]], (x, y) => x < 30 ? BLUE[3] : x > 37 ? BLUE[1] : BLUE[2]);
    ell(33, 18, 9.5, 2.5, STEEL);
  });
  for (let x = 27; x <= 39; x += 3) px(x, 19, "#262a3c");
  // 降る水
  for (let i = 0; i < 7; i++) {
    const x0 = 25 + i * 2.7, spread = (i - 3) * 1.6;
    for (let k = 0; k < 4; k++) {
      const t = ((f % 12) / 12 + k / 4 + i * 0.37) % 1;
      const x = x0 + spread * t, y = 21 + 31 * t * (0.6 + 0.4 * t);
      glint(x, y, WATER[1]); glint(x, y + 1, WATER[1]); glint(x, y - 1, WATER[2]); glint(x, y + 2, WATER[0]);
    }
  }
  // はね
  for (let i = 0; i < 10; i++) {
    const t = ((f + i * 5) % 12) / 12;
    const d = i % 2 ? 1 : -1;
    const x = 33 + d * (3 + (i % 5) * 2 + t * 9), y = 52 - Math.sin(t * Math.PI) * (4 + i % 4);
    glint(x, y, WATER[1]); glint(x + d, y, WATER[2]);
  }
  for (let x = 22; x <= 44; x++) {
    if ((x + f) % 5 < 3) glint(x, 51 + ((x + (f >> 1)) % 2), WATER[(x >> 1) % 2 + 1]);
  }
  // ひとで
  part(() => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 2 : 5;
      p.push([11 + r * Math.cos(a), 48 + r * Math.sin(a)]);
    }
    poly(p, "#ff8a4a");
    px(11, 47, "#ffd0a0"); px(10, 49, "#ffd0a0"); px(12, 49, "#ffd0a0");
  });
  if (f % 24 < 8) star(14, 24, 2, "#ffb200", "#fff7c0");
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
return beach_shower_16bit;
},
function(){
const bake_zori_16bit = (() => {
  // 化け草履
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
  const STRAW = ["#7a5416", "#a87c24", "#d4a838", "#f2d262"];
  const LIMB = ["#4a2a20", "#724430", "#9a6446", "#c48a66"];
  const h = Math.abs(Math.sin(ph * 2));
  const lift = Math.round(8 * h);
  const squash = h < 0.3 ? 1 : 0;
  const lean = Math.round(3 * Math.sin(ph));
  const cy = 34 - lift + squash * 2;
  const rx = 15 + squash * 2, ry = 21 - squash * 2;
  // 影
  ell(34, 62, 16 - lift / 2, 1.8, "#5a5478");
  // 脚
  for (const d of [-1, 1]) {
    const hipx = 34 + d * 6 + lean / 2;
    const fx = 34 + d * (10 + (lift > 4 ? 2 : 0)), fy = 60 - Math.round(lift * (d * Math.sin(ph * 2) > 0 ? 0.8 : 0.35));
    part(() => {
      tube([[hipx, cy + ry - 4], [34 + d * 12, (cy + ry + fy) / 2], [fx, fy]], 1.8, 1.5, LIMB);
      ell(fx + d * 2, fy + 0.5, 4, 2, LIMB);
    });
  }
  // 腕
  for (const d of [-1, 1]) {
    const wave = Math.round(7 * Math.sin(ph * 4 + (d > 0 ? Math.PI : 0)));
    const hx = 34 + d * 27, hy = cy - 2 + wave;
    part(() => {
      tube(curve([34 + d * 12, cy + 4], [34 + d * 21, cy + 10], [hx, hy], 10), 1.8, 1.4, LIMB);
      ell(hx, hy, 2.4, 2.4, LIMB);
      line(hx, hy, hx + d * 3, hy - 2, LIMB[2]);
      line(hx, hy, hx + d, hy - 4, LIMB[2]);
      line(hx, hy, hx - d * 2, hy - 4, LIMB[2]);
    });
  }
  // 胴（わらぞうり）
  const off = y => Math.round(lean * (cy - y) / ry);
  part(() => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / ry;
      const w = rx * Math.pow(Math.max(0, 1 - v * v), 0.38);
      for (let x = Math.round(-w); x <= Math.round(w); x++) {
        const weave = ((y - cy) + Math.abs((x + 40) % 8 - 4) + 80) % 4;
        let i = weave === 0 ? 1 : weave === 1 ? 3 : 2;
        if (x > w - 3 || v > 0.82) i = Math.max(0, i - 1);
        if (Math.abs(x) > w - 2) i = (y % 3 === 0) ? 0 : 1;
        px(34 + x + off(y), y, STRAW[i]);
      }
    }
  });
  // ほつれ
  for (let i = 0; i < 5; i++) {
    const x = 26 + i * 4 + off(cy - ry);
    line(x, cy - ry + 1, x + (i - 2) * 2, cy - ry - 2 - (i % 2), STRAW[2]);
  }
  line(34 - rx + off(cy + 8), cy + 8, 30 - rx + off(cy + 8), cy + 12, STRAW[1]);
  // 鼻緒
  const sw = Math.round(2 * Math.sin(ph * 4));
  const top = cy - ry + 4;
  part(() => {
    tube(curve([34 + off(top), top], [26, cy - 10], [34 - rx + 2 + sw, cy - 1], 10), 2, 2, RED);
    tube(curve([34 + off(top), top], [42, cy - 10], [34 + rx - 2 + sw, cy - 1], 10), 2, 2, RED);
    ell(34 + off(top), top, 3, 2.6, RED);
  });
  // 一つ目
  const ex = 34 + off(cy + 1), ey = cy;
  part(() => ell(ex, ey, 8, 7.5, WHITE));
  if (f % 24 >= 21) {
    rect(ex - 7, ey - 6, 15, 7, STRAW[2]);
    rect(ex - 7, ey + 1, 15, 1, K);
  } else {
    const look = Math.round(2 * Math.sin(ph));
    ell(ex + look, ey + 1, 4, 4.4, ["#8a2410", "#c43c18", "#ee6420", "#ffa23a"]);
    ell(ex + look, ey + 1, 2, 2.4, K);
    rect(ex + look - 2, ey - 2, 2, 2, "#ffffff");
  }
  // 口と舌
  const my = cy + 11, mx = 34 + off(my);
  part(() => {
    ell(mx, my, 7, 3, "#4a0c1c");
    tube([[mx + 1, my + 1], [mx + 3, my + 6], [mx + 6 + sw, my + 9]], 3, 2.4, ["#a82850", "#d8406a", "#ff6a8a", "#ffa8b8"]);
  });
  line(mx + 1, my + 2, mx + 4 + Math.round(sw / 2), my + 7, "#c23460");
  px(mx - 4, my - 2, "#ffffff"); px(mx + 4, my - 2, "#ffffff");
  // ぺたんの衝撃
  if (lift < 3) {
    for (const d of [-1, 1]) {
      beam(34 + d * 20, 61, 34 + d * 25, 59, "#8a7ac8");
      beam(34 + d * 18, 57, 34 + d * 21, 53, "#8a7ac8");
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
return bake_zori_16bit;
},
function(){
const bookbinder_16bit = (() => {
  // 製本職人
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
  const SKIN = ["#b8765a", "#dc9c76", "#f8c49c", "#ffe0c2"];
  const HAIR = ["#3a2a30", "#5c4448", "#80625e", "#a8887a"];
  const SHIRT = ["#a9a6c4", "#d5d3e6", "#f4f1f8", "#ffffff"];
  const APRON = ["#4a2414", "#74381c", "#9e5228", "#c4743a"];
  const COVER = ["#14304a", "#1f4a70", "#2e6a98", "#5a98c4"];
  const pull = 0.5 - 0.5 * Math.cos(ph * 2);
  const nod = pull > 0.6 ? 1 : 0;
  // 胴と前掛け
  part(() => {
    poly([[18, 30], [26, 26], [42, 26], [50, 30], [51, 48], [17, 48]], (x, y) => x < 24 ? SHIRT[3] : x > 44 ? SHIRT[0] : SHIRT[2]);
  });
  part(() => {
    poly([[27, 31], [41, 31], [42, 36], [46, 37], [46, 48], [22, 48], [22, 37], [26, 36]], (x, y) => x < 29 ? APRON[3] : x > 39 ? APRON[1] : APRON[2]);
    line(27, 31, 29, 26, APRON[1]); line(41, 31, 39, 26, APRON[1]);
    box(29, 37, 11, 6, APRON);
  });
  // 頭
  part(() => {
    ell(34, 16 + nod, 11, 11, HAIR);
    ell(34, 18 + nod, 9, 8.5, SKIN);
    poly([[24, 17 + nod], [25, 10 + nod], [31, 8 + nod], [39, 8 + nod], [44, 12 + nod], [44, 17 + nod], [38, 13 + nod], [30, 14 + nod]], HAIR[1]);
    ell(34, 6 + nod, 4, 3, HAIR);
    ell(29, 10 + nod, 3, 1.5, HAIR[2]);
  });
  // 丸眼鏡と顔
  for (const x of [30, 39]) {
    for (let a = 0; a < 16; a++) px(x + 3 * Math.cos(a * TAU / 16), 18 + nod + 3 * Math.sin(a * TAU / 16), "#4a3a5a");
    if (f % 24 >= 22) rect(x - 1, 19 + nod, 3, 1, K);
    else rect(x - 1, 18 + nod, 2, 2, K);
  }
  rect(33, 18 + nod, 3, 1, "#4a3a5a");
  px(26, 22 + nod, "#ff8d86"); px(27, 22 + nod, "#ff8d86"); px(41, 22 + nod, "#ff8d86"); px(42, 22 + nod, "#ff8d86");
  rect(33, 23 + nod, 4, 1, "#8a3a2a");
  // 作業台
  part(() => {
    box(3, 50, 62, 7, WOOD);
    for (let x = 7; x < 62; x += 13) rect(x, 53, 7, 1, WOOD[1]);
  });
  part(() => { box(7, 57, 6, 7, WOOD); box(55, 57, 6, 7, WOOD); });
  // 紙束と背
  part(() => {
    box(19, 42, 24, 9, ["#b4a488", "#d8c8a8", "#f4ead0", "#fffaea"]);
    for (let y = 44; y < 50; y += 2) rect(20, y, 22, 1, "#c4b494");
    rect(19, 40, 24, 3, COVER[2]);
    rect(19, 40, 24, 1, COVER[3]);
  });
  const stitches = 1 + Math.floor((f % 48) / 12);
  for (let i = 0; i < 4; i++) {
    const x = 22 + i * 5;
    rect(x, 43, 1, 7, i < stitches ? RED[2] : "#a89878");
  }
  // 締め具
  part(() => {
    box(45, 41, 16, 4, WOOD);
    box(45, 47, 16, 4, WOOD);
    cyl(51, 30, 4, 11, STEEL);
    rect(47, 45, 2, 2, STEEL[1]); rect(57, 45, 2, 2, STEEL[1]);
  });
  for (let y = 32; y < 41; y += 2) rect(51, y + ((f >> 2) % 2), 4, 1, STEEL[0]);
  part(() => {
    const a = f * TAU / 24;
    const ex = 9 * Math.cos(a), ey = 2 * Math.sin(a);
    tube([[53 - ex, 30 - ey], [53 + ex, 30 + ey]], 1.4, 1.4, APRON);
    ell(53 - ex, 30 - ey, 2.4, 2.4, GOLD);
    ell(53 + ex, 30 + ey, 2.4, 2.4, GOLD);
  });
  // 押さえる手
  part(() => {
    tube([[20, 31], [11, 40], [17, 44]], 4, 3, SHIRT);
    tube([[12, 40], [17, 44]], 3.4, 3, COVER);
    ell(19.5, 45, 3.2, 3, SKIN);
  });
  // 針を引く手
  const hx = 43 + 4 * pull, hy = 40 - 12 * pull;
  part(() => {
    tube([[48, 31], [56 - 2 * pull, 41 - 6 * pull], [hx + 3, hy + 1]], 4, 2.8, SHIRT);
    tube([[55 - 2 * pull, 40 - 6 * pull], [hx + 3, hy + 1]], 3.4, 2.8, COVER);
    ell(hx, hy, 3.2, 3, SKIN);
  });
  // 針と糸
  const nx = hx - 7, ny = hy - 3;
  beam(hx - 2, hy - 1, nx, ny, "#6a708e");
  glint(nx, ny, "#ffffff"); glint(nx + 1, ny, "#aab3cf");
  const sx = 22 + (stitches - 1) * 5;
  const sag = 7 * (1 - pull);
  const th = curve([sx, 43], [(sx + nx) / 2, (43 + ny) / 2 + sag], [nx + 3, ny + 2], 16);
  for (let i = 0; i < th.length - 1; i++) beam(th[i][0], th[i][1], th[i + 1][0], th[i + 1][1], RED[2]);
  if (pull > 0.9) star(nx - 1, ny - 1, 2, "#ffb200", "#fff7c0");
  // 道具（糸巻き）
  part(() => {
    cyl(5, 43, 8, 7, RED);
    rect(4, 42, 10, 2, WOOD[3]);
    rect(4, 49, 10, 2, WOOD[2]);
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
return bookbinder_16bit;
},
function(){
const evaporating_dish_16bit = (() => {
  // 蒸発皿の食塩結晶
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
  const CHINA = ["#9a9ac0", "#c8c8e2", "#eeeefa", "#ffffff"];
  const WATER = ["#2a86c8", "#4ab4ec", "#86d8ff", "#d0f4ff"];
  const lv = f < 40 ? 1 - f / 40 * 0.85 : 0.15 + (f - 40) / 8 * 0.85;
  // 皿の外側
  part(() => {
    for (let x = 5; x <= 63; x++) {
      const u = (x - 34) / 29.5, k = Math.sqrt(Math.max(0, 1 - u * u));
      for (let y = Math.round(40 - 4 * k); y <= Math.round(40 + 19 * k); y++) {
        px(x, y, u < -0.75 ? CHINA[2] : u < -0.3 ? CHINA[3] : u < 0.45 ? CHINA[2] : u < 0.78 ? CHINA[1] : CHINA[0]);
      }
    }
    rect(24, 59, 21, 3, CHINA[1]);
    rect(24, 59, 8, 2, CHINA[2]);
  });
  for (let x = 9; x <= 59; x++) {
    const u = (x - 34) / 29.5;
    const y = 40 + 14 * Math.sqrt(1 - u * u);
    px(x, y, "#3e68c0"); px(x, y + 1, "#5a88dc");
  }
  // 内側
  part(() => {
    ell(34, 40, 29.5, 11, CHINA[3]);
    ell(34, 40, 26.5, 9, CHINA[1]);
    ell(34, 41.5, 25, 7.5, CHINA[2]);
  });
  // 水
  const wr = 12 + 13 * lv, wh = 3 + 4.5 * lv;
  ell(34, 49 - wh - 0.5, wr, wh, WATER[1]);
  ell(34, 49 - wh, wr - 3, wh - 1.4, WATER[2]);
  for (let i = 0; i < 3; i++) {
    const x = 34 - wr * 0.6 + ((i * 11 + (f >> 1)) % Math.round(wr * 1.1));
    rect(x, 47 - wh + i * 2 - 1, 4, 1, WATER[3]);
  }
  // 結晶
  const cr = [[34, 45, 4], [22, 42, 3], [45, 43, 4], [28, 40, 3], [53, 40, 3], [15, 39, 3], [40, 39, 2], [28, 46, 3], [50, 45, 2], [39, 46, 3]];
  const count = f < 6 ? 0 : f < 42 ? Math.min(cr.length, 1 + Math.floor((f - 6) / 3.2)) : Math.max(0, cr.length - (f - 41) * 2);
  cr.slice(0, count).map((c, i) => [c, i]).sort((a, b) => a[0][1] - b[0][1]).forEach(e => {
    const x = e[0][0], y = e[0][1], s = e[0][2];
    part(() => {
      rect(x - 2, y - s + 2, s + 1, s, "#e4e4f6");
      poly([[x - 2, y - s + 2], [x, y - s], [x + s + 1, y - s], [x + s - 1, y - s + 2]], "#ffffff");
      poly([[x + s - 1, y - s + 2], [x + s + 1, y - s], [x + s + 1, y], [x + s - 1, y + 2]], "#a4a8d8");
      rect(x - 2, y - s + 2, s + 1, 1, "#ffffff");
    });
    const u = (f + e[1] * 7) % 20;
    if (u < 6) star(x + 1, y - s, u < 2 || u > 3 ? 1 : 2, "#4ab4ec", "#ffffff");
  });
  // 湯気
  for (let j = 0; j < 4; j++) {
    const bx = 16 + j * 12;
    for (let k = 0; k < 20; k++) {
      const y = 30 - k - (j % 2) * 3;
      const x = bx + 3 * Math.sin(k / 3 - ph * 3 + j * 1.7);
      if (y > 3 && (k - (f >> 1) + 48 + j * 3) % 12 < 8) {
        glint(x, y, "#9c98c4"); glint(x + 1, y, "#c4c2e0");
        if (k < 10) glint(x + 2, y, "#dddcee");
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
return evaporating_dish_16bit;
},
function(){
const tap_shoes_16bit = (() => {
  // 鳴らすタップシューズ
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
  const LEA = ["#0e0a18", "#161222", "#231e34", "#423c5c"];
  const SHINE = "#b4b8ee";
  const beat = Math.floor(f / 6) % 4;
  const u = (f % 6) / 6;
  const air = [0.6, 0, 0, 0.35, 0.8, 1][f % 6];
  function shoe(ox, oy, mode, bright) {
    // mode: 0=つま先で打つ, 1=かかとで打つ, -1=休み
    let ang = 0, lift = 0;
    if (mode === 0) { ang = 0.26 * (1 - air); lift = 5 * air; }
    if (mode === 1) { ang = -0.26 * (1 - air); lift = 5 * air; }
    const pvx = mode === 1 ? ox - 14 : ox + 15, pvy = oy + 6;
    const c = Math.cos(ang), s = Math.sin(ang);
    const T = (x, y) => {
      const dx = ox + x - pvx, dy = oy + y - pvy;
      return [pvx + dx * c - dy * s, pvy + dx * s + dy * c - lift];
    };
    const P = list => list.map(p => T(p[0], p[1]));
    // 足首
    part(() => {
      poly(P([[-13, -19], [-2, -19], [-2, -8], [-13, -8]]), bright ? "#f4f1f8" : "#d5d3e6");
      poly(P([[-13, -19], [-10, -19], [-10, -8], [-13, -8]]), "#a9a6c4");
      tube(P([[-12, -17], [-3, -17]]), 1.2, 1.2, RED);
    });
    // 靴
    part(() => {
      poly(P([[-16, -11], [-12, -13], [-8, -9], [-2, -11], [1, -8], [7, -5], [13, -3], [17, 0], [17, 3], [-16, 3]]), LEA[2]);
      tube(P([[-13, -7], [-13, 0]]), 3.6, 3.6, LEA);
      tube(P([[-10, -1], [3, -1]]), 4.6, 4.6, LEA);
      tube(P([[4, 0], [13, 0]]), 3.8, 3.4, LEA);
    });
    // つや
    const g0 = T(9, -3), g1 = T(14, -2);
    line(g0[0], g0[1], g1[0], g1[1], SHINE);
    const g2 = T(-15, -8), g3 = T(-15, -3);
    line(g2[0], g2[1], g3[0], g3[1], SHINE);
    const gl = T(-6 + ((f >> 1) % 12), -3);
    px(gl[0], gl[1], "#ffffff"); px(gl[0] + 1, gl[1], SHINE);
    // ひも
    for (let i = 0; i < 3; i++) {
      const a = T(-6 + i * 3, -9 + i * 1.3), b = T(-3 + i * 3, -7 + i * 1.3);
      line(a[0], a[1], b[0], b[1], "#b0aacc");
    }
    part(() => {
      const k = T(-6, -10);
      ell(k[0] - 2, k[1] - 1, 2.4, 1.6, LEA);
      ell(k[0] + 2, k[1], 2.4, 1.6, LEA);
    });
    // 底と金具
    part(() => {
      poly(P([[-16, 3], [17, 3], [16, 5], [-16, 5]]), WOOD[2]);
      poly(P([[-16, 5], [-8, 5], [-8, 7], [-16, 7]]), LEA[1]);
      poly(P([[-16, 7], [-8, 7], [-9, 9], [-15, 9]]), STEEL[2]);
      poly(P([[8, 5], [17, 4], [16, 7], [9, 7]]), STEEL[2]);
      line(...T(-15, 7), ...T(-9, 7), STEEL[3]);
      line(...T(9, 5), ...T(16, 5), STEEL[3]);
    });
    return mode === 1 ? T(-12, 9) : T(12, 7);
  }
  // 舞台の床
  part(() => {
    poly([[13, 33], [63, 33], [66, 60], [2, 60]], (x, y) => y === 34 ? WOOD[3] : WOOD[2]);
    for (let y = 39; y < 58; y += 6) {
      const l = Math.ceil(13 - 11 * (y - 33) / 27), r = Math.floor(63 + 3 * (y - 33) / 27);
      rect(l, y, r - l + 1, 1, WOOD[1]);
      for (let x = 10 + (y % 4) * 5; x < 62; x += 19) rect(x, y + 1, 1, 5, WOOD[1]);
    }
    box(2, 59, 65, 5, ["#3a1a14", "#5a2a1c", "#8a4626", "#bd6c34"]);
  });
  ell(43, 41, 16, 1.8, WOOD[0]);
  ell(24, 58, 16, 1.8, WOOD[0]);
  const back = beat >= 2 ? beat - 2 : -1;
  const front = beat < 2 ? beat : -1;
  const a = shoe(43, 31, back, false);
  const b = shoe(24, 49, front, true);
  // 音の輪
  const hit = front >= 0 ? b : a;
  const t = f % 6;
  if (t >= 1 && t <= 4) {
    const r = 3 + t * 1.5;
    const col = beat % 2 ? "#fff4b0" : "#d8fbff";
    arc(hit[0], hit[1], r, Math.PI * 1.06, Math.PI * 1.32, col);
    arc(hit[0], hit[1], r, -Math.PI * 0.32, -Math.PI * 0.06, col);
    arc(hit[0], hit[1], r + 1, Math.PI * 1.1, Math.PI * 1.28, col);
    arc(hit[0], hit[1], r + 1, -Math.PI * 0.28, -Math.PI * 0.1, col);
    if (t < 3) star(hit[0], Math.min(62, hit[1] + 1), 2, "#ffb200", "#fff7c0");
  }
  // 音の粒
  [[9, 22, 0], [20, 17, 8], [59, 53, 16]].forEach(n => {
    const k = (f + n[2]) % 24;
    const y = n[1] - (k >> 2);
    const col = "#7a58c8";
    beam(n[0] + 2, y - 5, n[0] + 2, y, col);
    glint(n[0] + 3, y - 5, col); glint(n[0] + 4, y - 4, col);
    glint(n[0], y, col); glint(n[0] + 1, y, col); glint(n[0], y + 1, col); glint(n[0] + 1, y + 1, col);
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
return tap_shoes_16bit;
},
function(){
const gulper_eel_16bit = (() => {
  // 大口のフウセンウナギ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa",
    "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", "0": "#a5a8d0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", q: "#fff6ae",
    h: "#4a2418", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373",
    F: "#14503a", G: "#1f7a43", H: "#3fa64b", I: "#7fcb52", J: "#c4ec7a",
    B: "#1d3a7a", C: "#2767b8", D: "#3f9ce0", E: "#83cdf5", Q: "#d4f3ff",
    s: "#b9805f", t: "#e3a67c", u: "#ffcc9e", v: "#ffe9cf",
    r: "#a83a10", x: "#e2621a", y: "#ff9427", z: "#ffc163",
    P: "#3d1b52", R: "#663089", T: "#9650b8", U: "#c98ae0",
    M: "#a8324f", N: "#f0668a", O: "#ffb0bd",
    V: "#7d6a52", X: "#b8a27c", Y: "#dfcda2", Z: "#f6ecca"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const LO = 4, HI = S - 5;

  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO + 1, Math.floor(x0)), xb = Math.min(HI - 1, Math.ceil(x1));
    const ya = Math.max(LO + 1, Math.floor(y0)), yb = Math.min(HI - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = y * S + x;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  function dot(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    if (x <= LO || y <= LO || x >= HI || y >= HI) return;
    const at = y * S + x;
    if (over && (!g[at] || over.indexOf(g[at]) < 0)) return;
    g[at] = c;
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const lum = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const at = Math.floor((lum + 0.12) * n * 0.95);
      return ramp[at < 0 ? 0 : at >= n ? n - 1 : at];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 多角形
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const sy = y + 0.01;
        if ((yi > sy) !== (yj > sy) && x + 0.01 < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 横方向の円柱陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return (x) => {
      const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
      const lum = 1 - Math.abs(t - 0.32) * 1.5;
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(lum * n)))];
    };
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    const line = edge || "K";
    for (let at = S + 1; at < S * S - S - 1; at++) {
      if (top[at]) g[at] = top[at];
      else if (top[at - 1] || top[at + 1] || top[at - S] || top[at + S]) g[at] = line;
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < LO || y < LO || x > HI || y > HI) return;
    post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (put || dot)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };

  function flush(soft) {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c) {
          const near = (x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]);
          if (near) c = soft[near] || "K";
        }
        if (c) {
          const col = rgb[c], o = at * 4;
          d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const SOFT = {};
  function scene(f, t, ph) {
    const o = 0.5 - 0.5 * Math.cos(ph);
    const bob = Math.round(Math.sin(ph) * 1.2);
    // 糸のような尾
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const u = k / 30;
      const x = 34 + 25 * Math.sin(u * 2.35);
      const y = 25 + bob + 34 * u * u - 4 * u + Math.sin(u * 7 - ph * 2) * 2.2 * u;
      pts.push([x, y]);
    }
    pts.push([pts[30][0] - 6, pts[30][1] - 1 + Math.sin(ph * 2)]);
    for (let k = 0; k < 31; k++) {
      const r = Math.max(0.6, 5 * Math.pow(1 - k / 24, 1.3));
      if (r > 1) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, k < 12 ? "8" : "9");
      else line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], "9");
    }
    for (let k = 2; k < 14; k++) dot(pts[k][0], pts[k][1] - 2, "0", "8");
    // 袋状の下あご
    const top = 17 - 7 * o + bob, low = 40 + 3 * o + bob, belly = 42 + 13 * o + bob;
    part(() => {
      poly([[42, 27 + bob], [30, 31 + bob], [8, low - 3], [7, low], [12, belly - 3], [20, belly], [30, belly - 2], [38, belly - 9], [44, 32 + bob]], (x, y) => {
        const v = (y - 30) / (belly - 30) + (x - 26) / 60;
        return v > 0.85 ? "6" : v > 0.55 ? "7" : v > 0.25 ? "8" : "9";
      });
      for (let k = 0; k < 4; k++) line(14 + k * 7, low + 1, 18 + k * 6, belly - 2, "7");
    });
    // 口の中
    part(() => {
      poly([[8, top + 3], [30, 24 + bob], [38, 29 + bob], [30, 32 + bob + o * 2], [9, low - 2]], (x, y) => x < 18 ? "M" : x < 28 ? "a" : "P");
      seg(16, low - 7, 30, 31 + bob + o * 3, 1.5 + o, 2.5, "M");
    });
    part(() => {
      poly([[6, top + 2], [10, top - 1], [24, top + 1], [36, 19 + bob], [46, 24 + bob], [45, 31 + bob], [36, 31 + bob], [24, 24 + bob - 2 * o], [8, top + 5]], (x, y) => y < 21 + bob - 3 * o ? "9" : y < 26 + bob ? "8" : "7");
      seg(11, top, 30, 18 + bob - 3 * o, 0.6, 0.6, "0");
    });
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      dot(10 + u * 18, top + 5 + u * (19 + bob - 2 * o - top) , "Q");
      dot(11 + u * 17, low - 3 - u * (low - 33 - bob - 2 * o), "Q");
    }
    ell(33, 23 + bob - o, 3.2, 3.2, "W");
    ell(32.5, 23 + bob - o, 1.6, 1.8, "K");
    dot(32, 22 + bob - o, "W");
    // 尾の先の灯
    const tip = pts[31];
    const glow = 0.5 + 0.5 * Math.sin(ph * 4);
    ell(tip[0], tip[1], 2.6 + glow, 2.6 + glow, "NOW");
    if (glow > 0.5) sparkle(tip[0], tip[1], 5, "O");
    for (let k = 0; k < 3; k++) {
      const a = (t * 2 + k / 3) % 1;
      const x = 46 + k * 6 + Math.sin(a * 9) * 1.5, y = 26 - a * 18;
      glint(x, y, "E"); glint(x + 1, y, "Q"); glint(x, y + 1, "D"); glint(x + 1, y + 1, "E");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush(SOFT);
    return canvas;
  };
})();
return gulper_eel_16bit;
},
function(){
const plaster_trowel_16bit = (() => {
  // 左官のこて板
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa",
    "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", "0": "#a5a8d0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", q: "#fff6ae",
    h: "#4a2418", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373",
    F: "#14503a", G: "#1f7a43", H: "#3fa64b", I: "#7fcb52", J: "#c4ec7a",
    B: "#1d3a7a", C: "#2767b8", D: "#3f9ce0", E: "#83cdf5", Q: "#d4f3ff",
    s: "#b9805f", t: "#e3a67c", u: "#ffcc9e", v: "#ffe9cf",
    r: "#a83a10", x: "#e2621a", y: "#ff9427", z: "#ffc163",
    P: "#3d1b52", R: "#663089", T: "#9650b8", U: "#c98ae0",
    M: "#a8324f", N: "#f0668a", O: "#ffb0bd",
    V: "#7d6a52", X: "#b8a27c", Y: "#dfcda2", Z: "#f6ecca"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const LO = 4, HI = S - 5;

  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO + 1, Math.floor(x0)), xb = Math.min(HI - 1, Math.ceil(x1));
    const ya = Math.max(LO + 1, Math.floor(y0)), yb = Math.min(HI - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = y * S + x;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  function dot(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    if (x <= LO || y <= LO || x >= HI || y >= HI) return;
    const at = y * S + x;
    if (over && (!g[at] || over.indexOf(g[at]) < 0)) return;
    g[at] = c;
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const lum = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const at = Math.floor((lum + 0.12) * n * 0.95);
      return ramp[at < 0 ? 0 : at >= n ? n - 1 : at];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 多角形
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const sy = y + 0.01;
        if ((yi > sy) !== (yj > sy) && x + 0.01 < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 横方向の円柱陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return (x) => {
      const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
      const lum = 1 - Math.abs(t - 0.32) * 1.5;
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(lum * n)))];
    };
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    const line = edge || "K";
    for (let at = S + 1; at < S * S - S - 1; at++) {
      if (top[at]) g[at] = top[at];
      else if (top[at - 1] || top[at + 1] || top[at - S] || top[at + S]) g[at] = line;
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < LO || y < LO || x > HI || y > HI) return;
    post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (put || dot)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };

  function flush(soft) {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c) {
          const near = (x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]);
          if (near) c = soft[near] || "K";
        }
        if (c) {
          const col = rgb[c], o = at * 4;
          d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const SOFT = {};
  function scene(f, t, ph) {
    const s = Math.sin(ph);
    const tx = 34 + 13 * s, ty = 42 - 8 * Math.cos(s * 1.45);
    // 壁片
    part(() => {
      poly([[8, 22], [20, 18], [34, 20], [50, 16], [61, 23], [58, 34], [61, 46], [55, 60], [40, 58], [26, 61], [9, 57], [12, 44], [7, 34]], (x, y) => {
        const row = Math.floor(y / 6), bx = (x + (row & 1) * 6) % 12;
        if (y % 6 === 0 || bx === 0) return "h";
        return hash(x, y) > 0.85 ? "k" : "j";
      });
    });
    // 漆喰
    part(() => {
      poly([[11, 34], [17, 27], [30, 24], [45, 24], [56, 29], [55, 42], [58, 50], [50, 54], [36, 52], [22, 55], [13, 50], [15, 42]], (x, y) => {
        const r = Math.hypot(x - 34, y - 66);
        const band = Math.floor(r + 100) % 8;
        if (band === 0) return "4";
        if (band === 1) return "W";
        return y > 47 ? "4" : "5";
      });
    }, "V");
    // 弧のつや
    const a0 = Math.atan2(ty - 66, tx - 34);
    for (let k = -14; k <= 14; k++) {
      const a = a0 + k * 0.022;
      for (const r of [27, 35]) {
        const x = 34 + Math.cos(a) * r, y = 66 + Math.sin(a) * r;
        dot(x, y, "W", "45"); dot(x, y + 1, "Q", "45");
      }
    }
    // こて
    const tilt = s * 0.45;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const R = (x, y) => [tx + x * cs - y * sn, ty + x * sn + y * cs];
    part(() => {
      poly([R(-15, -4), R(13, -5), R(17, 1), R(13, 5), R(-15, 6)], (x, y) => {
        const v = (x - tx) * -sn + (y - ty) * cs;
        const u = (x - tx) * cs + (y - ty) * sn;
        if (v < -2.5) return "4";
        if (Math.abs(u + v - 2) < 1.6) return "5";
        return v > 3 ? "1" : u > 6 ? "2" : "3";
      });
    });
    part(() => {
      const p = R(-3, -4), q = R(-3, -10), r = R(8, -10), w = R(8, -4);
      seg(p[0], p[1], q[0], q[1], 1.3, 1.3, "3");
      seg(w[0], w[1], r[0], r[1], 1.3, 1.3, "3");
    });
    part(() => {
      const a = R(-7, -11), b = R(11, -11);
      seg(a[0], a[1], b[0], b[1], 3, 2.6, (x, y) => ((x - tx) * -sn + (y - ty) * cs) < -11.5 ? "l" : ((x - tx) * -sn + (y - ty) * cs) > -9.6 ? "j" : "k");
    });
    // こてにのる漆喰
    part(() => {
      const a = R(-13, 6), b = R(-6, 6), c = R(2, 6);
      ell(a[0], a[1], 3.5, 2.5, "45W"); ell(b[0], b[1], 4.5, 3, "45W"); ell(c[0], c[1], 3, 2, "45W");
    }, "3");
    if (f % 12 < 6) { const p = R(9, -2); sparkle(p[0], p[1], f % 12 < 3 ? 1 : 2, "Q"); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush(SOFT);
    return canvas;
  };
})();
return plaster_trowel_16bit;
},
function(){
const filter_pitcher_16bit = (() => {
  // 浄水ポット
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa",
    "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", "0": "#a5a8d0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", q: "#fff6ae",
    h: "#4a2418", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373",
    F: "#14503a", G: "#1f7a43", H: "#3fa64b", I: "#7fcb52", J: "#c4ec7a",
    B: "#1d3a7a", C: "#2767b8", D: "#3f9ce0", E: "#83cdf5", Q: "#d4f3ff",
    s: "#b9805f", t: "#e3a67c", u: "#ffcc9e", v: "#ffe9cf",
    r: "#a83a10", x: "#e2621a", y: "#ff9427", z: "#ffc163",
    P: "#3d1b52", R: "#663089", T: "#9650b8", U: "#c98ae0",
    M: "#a8324f", N: "#f0668a", O: "#ffb0bd",
    V: "#7d6a52", X: "#b8a27c", Y: "#dfcda2", Z: "#f6ecca"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const LO = 4, HI = S - 5;

  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO + 1, Math.floor(x0)), xb = Math.min(HI - 1, Math.ceil(x1));
    const ya = Math.max(LO + 1, Math.floor(y0)), yb = Math.min(HI - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = y * S + x;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  function dot(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    if (x <= LO || y <= LO || x >= HI || y >= HI) return;
    const at = y * S + x;
    if (over && (!g[at] || over.indexOf(g[at]) < 0)) return;
    g[at] = c;
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const lum = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const at = Math.floor((lum + 0.12) * n * 0.95);
      return ramp[at < 0 ? 0 : at >= n ? n - 1 : at];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 多角形
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const sy = y + 0.01;
        if ((yi > sy) !== (yj > sy) && x + 0.01 < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 横方向の円柱陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return (x) => {
      const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
      const lum = 1 - Math.abs(t - 0.32) * 1.5;
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(lum * n)))];
    };
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    const line = edge || "K";
    for (let at = S + 1; at < S * S - S - 1; at++) {
      if (top[at]) g[at] = top[at];
      else if (top[at - 1] || top[at + 1] || top[at - S] || top[at + S]) g[at] = line;
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < LO || y < LO || x > HI || y > HI) return;
    post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (put || dot)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };

  function flush(soft) {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c) {
          const near = (x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]);
          if (near) c = soft[near] || "K";
        }
        if (c) {
          const col = rgb[c], o = at * 4;
          d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const SOFT = {"E":"B","D":"B","Q":"B"};
  function scene(f, t, ph) {
    const rise = 0.5 - 0.5 * Math.cos(ph);
    const lower = Math.round(49 - 6 * rise);
    const upper = Math.round(20 + 5 * rise);
    // 取っ手
    part(() => {
      seg(46, 19, 58, 21, 3, 3, "C"); seg(58, 21, 58, 40, 3, 3, "D");
      seg(58, 40, 47, 46, 3, 2.5, "C"); line(57, 23, 57, 38, "E");
    });
    // 本体
    part(() => {
      poly([[8, 13], [17, 15], [49, 15], [48, 40], [46, 58], [43, 61], [19, 61], [16, 58], [15, 24]], (x) => x < 19 ? "Q" : x > 43 ? "E" : "5");
    });
    // 下の水
    poly([[16, lower], [48, lower], [46, 58], [43, 60], [19, 60], [16, 57]], (x, y) => {
      const w = lower + Math.round(Math.sin(x * 0.5 + ph * 4) * 0.8);
      if (y < w) return null;
      if (y <= w + 1) return "Q";
      return x < 21 ? "E" : x > 41 || y > 56 ? "C" : "D";
    });
    // 上の水（ろ過前）
    poly([[16, upper], [48, upper], [47, 32], [40, 35], [24, 35], [16, 32]], (x, y) => y === upper ? "Q" : x < 21 ? "Q" : x > 41 ? "D" : "E");
    // ろ過筒
    part(() => {
      rect(23, 18, 18, 4, cyl(23, 40, "345W"));
      poly([[26, 22], [38, 22], [37, 39], [34, 42], [30, 42], [27, 39]], cyl(26, 38, "345W"));
      for (let y = 26; y < 38; y += 3) line(27, y, 37, y, "4");
      rect(27, 30, 11, 3, cyl(27, 38, "CDE"));
    }, "2");
    // ふた
    part(() => {
      poly([[10, 11], [20, 9], [46, 9], [51, 13], [51, 16], [14, 16]], (x, y) => y < 11 ? "E" : y > 14 ? "B" : x < 24 ? "D" : "C");
      rect(27, 6, 12, 3, cyl(27, 38, "CDE"));
    });
    // つや
    line(19, 19, 19, 45, "W"); line(20, 19, 20, 30, "W"); line(19, 49, 19, 55, "Q");
    for (let y = 46; y < 58; y += 4) line(44, y, 46, y, "4", (x, yy, c) => dot(x, yy, "Q"));
    // しずく
    for (let k = 0; k < 2; k++) {
      const a = (t * 4 + k * 0.5) % 1;
      const y = 43 + (lower - 43) * a * a;
      if (a < 0.85) { dot(32, y, "D"); dot(32, y - 1, "E"); dot(31, y, "E"); dot(32, y + 1, "C"); }
      else { for (const d of [-4, -3, 3, 4]) dot(32 + d, lower - (a > 0.92 ? 1 : 2), "Q"); }
    }
    for (let k = 0; k < 3; k++) {
      const a = (t * 2 + k / 3) % 1;
      dot(24 + k * 8, 58 - a * (56 - lower), "Q", "DC");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush(SOFT);
    return canvas;
  };
})();
return filter_pitcher_16bit;
},
function(){
const steam_burst_16bit = (() => {
  // 噴き出す蒸気の一撃
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa",
    "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", "0": "#a5a8d0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", q: "#fff6ae",
    h: "#4a2418", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373",
    F: "#14503a", G: "#1f7a43", H: "#3fa64b", I: "#7fcb52", J: "#c4ec7a",
    B: "#1d3a7a", C: "#2767b8", D: "#3f9ce0", E: "#83cdf5", Q: "#d4f3ff",
    s: "#b9805f", t: "#e3a67c", u: "#ffcc9e", v: "#ffe9cf",
    r: "#a83a10", x: "#e2621a", y: "#ff9427", z: "#ffc163",
    P: "#3d1b52", R: "#663089", T: "#9650b8", U: "#c98ae0",
    M: "#a8324f", N: "#f0668a", O: "#ffb0bd",
    V: "#7d6a52", X: "#b8a27c", Y: "#dfcda2", Z: "#f6ecca"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const LO = 4, HI = S - 5;

  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO + 1, Math.floor(x0)), xb = Math.min(HI - 1, Math.ceil(x1));
    const ya = Math.max(LO + 1, Math.floor(y0)), yb = Math.min(HI - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = y * S + x;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  function dot(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    if (x <= LO || y <= LO || x >= HI || y >= HI) return;
    const at = y * S + x;
    if (over && (!g[at] || over.indexOf(g[at]) < 0)) return;
    g[at] = c;
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const lum = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const at = Math.floor((lum + 0.12) * n * 0.95);
      return ramp[at < 0 ? 0 : at >= n ? n - 1 : at];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 多角形
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const sy = y + 0.01;
        if ((yi > sy) !== (yj > sy) && x + 0.01 < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 横方向の円柱陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return (x) => {
      const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
      const lum = 1 - Math.abs(t - 0.32) * 1.5;
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(lum * n)))];
    };
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    const line = edge || "K";
    for (let at = S + 1; at < S * S - S - 1; at++) {
      if (top[at]) g[at] = top[at];
      else if (top[at - 1] || top[at + 1] || top[at - S] || top[at + S]) g[at] = line;
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < LO || y < LO || x > HI || y > HI) return;
    post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (put || dot)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };

  function flush(soft) {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c) {
          const near = (x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]);
          if (near) c = soft[near] || "K";
        }
        if (c) {
          const col = rgb[c], o = at * 4;
          d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 24;
  const SOFT = {"4":"3","5":"3","W":"3","Q":"3"};
  function scene(f, t, ph) {
    const puffs = [];
    for (let k = 0; k < 15; k++) {
      const age = (t + k / 15) % 1;
      const lane = (k * 7) % 5 - 2;
      const ang = -Math.PI / 2 + lane * 0.4 + Math.sin(k * 3.1) * 0.12;
      const dist = 4 + 33 * Math.pow(age, 0.75);
      const r = age < 0.7 ? 2.5 + age * 8.5 : 8.4 * (1 - age) / 0.3;
      puffs.push({ age, x: 34 + Math.cos(ang) * dist * 0.92, y: 47 + Math.sin(ang) * dist, r });
    }
    puffs.sort((a, b) => b.age - a.age);
    for (const p of puffs) {
      if (p.r < 1.2) continue;
      part(() => {
        ell(p.x, p.y, p.r, p.r * 0.9, p.age < 0.55 ? "45WW" : "445W");
      }, "3");
    }
    // 根元の勢い
    part(() => {
      poly([[29, 49], [25, 36], [31, 39], [34, 31], [37, 39], [43, 36], [39, 49]], (x, y) => y > 42 || Math.abs(x - 34) < 3 ? "W" : "5");
    }, "4");
    for (const p of puffs) {
      if (p.age > 0.72) {
        const x = p.x + (p.x - 34) * 0.15, y = p.y + (p.age - 0.72) * 24;
        glint(x, y, "E"); glint(x, y - 1, "Q"); glint(x, y + 1, "D"); glint(x - 1, y, "D");
      }
    }
    // 金具
    const shake = f % 2;
    part(() => {
      rect(24, 53, 20, 9, cyl(24, 43, "mnopq"));
      line(30, 54, 30, 61, "m"); line(38, 54, 38, 61, "m");
    });
    part(() => {
      poly([[21, 49 + shake], [47, 49 + shake], [45, 54 + shake], [23, 54 + shake]], cyl(21, 47, "mnopq"));
      ell(34, 49 + shake, 13, 3.6, "nnopq");
      ell(34, 49 + shake, 6, 2, "h");
      ell(34, 48.6 + shake, 4, 1, "5");
      dot(25, 52 + shake, "q"); dot(42, 52 + shake, "q");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush(SOFT);
    return canvas;
  };
})();
return steam_burst_16bit;
},
function(){
const ball_lightning_16bit = (() => {
  // 漂う球電
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff",
    "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa",
    "6": "#1e1b2e", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", "0": "#a5a8d0",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", q: "#fff6ae",
    h: "#4a2418", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373",
    F: "#14503a", G: "#1f7a43", H: "#3fa64b", I: "#7fcb52", J: "#c4ec7a",
    B: "#1d3a7a", C: "#2767b8", D: "#3f9ce0", E: "#83cdf5", Q: "#d4f3ff",
    s: "#b9805f", t: "#e3a67c", u: "#ffcc9e", v: "#ffe9cf",
    r: "#a83a10", x: "#e2621a", y: "#ff9427", z: "#ffc163",
    P: "#3d1b52", R: "#663089", T: "#9650b8", U: "#c98ae0",
    M: "#a8324f", N: "#f0668a", O: "#ffb0bd",
    V: "#7d6a52", X: "#b8a27c", Y: "#dfcda2", Z: "#f6ecca"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const LO = 4, HI = S - 5;

  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO + 1, Math.floor(x0)), xb = Math.min(HI - 1, Math.ceil(x1));
    const ya = Math.max(LO + 1, Math.floor(y0)), yb = Math.min(HI - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const at = y * S + x;
        if (over && (!g[at] || over.indexOf(g[at]) < 0)) continue;
        const c = fn(x, y);
        if (c) g[at] = c;
      }
    }
  }
  function dot(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    if (x <= LO || y <= LO || x >= HI || y >= HI) return;
    const at = y * S + x;
    if (over && (!g[at] || over.indexOf(g[at]) < 0)) return;
    g[at] = c;
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const lum = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const at = Math.floor((lum + 0.12) * n * 0.95);
      return ramp[at < 0 ? 0 : at >= n ? n - 1 : at];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  // 多角形
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        const sy = y + 0.01;
        if ((yi > sy) !== (yj > sy) && x + 0.01 < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 横方向の円柱陰影
  function cyl(x0, x1, ramp) {
    const n = ramp.length;
    return (x) => {
      const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
      const lum = 1 - Math.abs(t - 0.32) * 1.5;
      return ramp[Math.max(0, Math.min(n - 1, Math.floor(lum * n)))];
    };
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    const line = edge || "K";
    for (let at = S + 1; at < S * S - S - 1; at++) {
      if (top[at]) g[at] = top[at];
      else if (top[at - 1] || top[at + 1] || top[at - S] || top[at + S]) g[at] = line;
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < LO || y < LO || x > HI || y > HI) return;
    post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (put || dot)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };

  function flush(soft) {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c) {
          const near = (x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]);
          if (near) c = soft[near] || "K";
        }
        if (c) {
          const col = rgb[c], o = at * 4;
          d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      const o = (q[1] * S + q[0]) * 4, col = rgb[q[2]];
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  const SOFT = {"Q":"C","E":"B","D":"B","W":"D","C":"B"};
  function scene(f, t, ph) {
    const cx = Math.round(34 + 3 * Math.sin(ph)), cy = Math.round(34 + 2.5 * Math.sin(ph * 2));
    let R = 14 + Math.sin(ph * 6) * 0.8;
    const pop = f >= 36 && f < 42;
    if (pop) R = 0;
    else if (f >= 42) R = 4 + (f - 42) * 1.7;
    const seed = f >> 1;
    function bolt(a, r0, r1, k) {
      let px = cx + Math.cos(a) * r0, py = cy + Math.sin(a) * r0;
      for (let i = 1; i <= 4; i++) {
        const r = r0 + (r1 - r0) * i / 4;
        const off = (hash(seed + k * 17, i) - 0.5) * 9 * (i < 4 ? 1 : 0.4);
        const x = cx + Math.cos(a) * r - Math.sin(a) * off, y = cy + Math.sin(a) * r + Math.cos(a) * off;
        line(px, py + 1, x, y + 1, "C", glint);
        line(px, py, x, y, i < 3 ? "Q" : "E", glint);
        if (i === 2) line(x, y, x + Math.cos(a + 1) * 5, y + Math.sin(a + 1) * 5, "D", glint);
        px = x; py = y;
      }
      glint(px, py, "W");
    }
    if (!pop) {
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + ph + (hash(seed, k) - 0.5) * 0.5;
        bolt(a, R - 1, Math.min(27, R + 9 + hash(k, seed) * 6), k);
      }
      part(() => {
        ell(cx, cy, R, R, "BCDEQ");
        ell(cx - 1, cy - 1, R * 0.68, R * 0.68, "DEEQW");
        ell(cx - 2, cy - 2, R * 0.38, R * 0.38, "QWW");
        for (let k = 0; k < 4; k++) {
          const a = ph * 2 + k * 1.6;
          line(cx + Math.cos(a) * R * 0.2, cy + Math.sin(a) * R * 0.2, cx + Math.cos(a + 0.9) * R * 0.75, cy + Math.sin(a + 0.9) * R * 0.75, k % 2 ? "W" : "Q");
        }
      }, "B");
      if (R > 8) sparkle(cx - 6, cy - 6, 2, "Q");
    } else {
      const u = (f - 36) / 6;
      for (let k = 0; k < 24; k++) {
        const a = k * Math.PI / 12;
        const r = 7 + u * 18 + (k % 2) * 3;
        line(cx + Math.cos(a) * r * 0.75, cy + Math.sin(a) * r * 0.75, cx + Math.cos(a) * r, cy + Math.sin(a) * r, k % 2 ? "E" : "Q", glint);
        glint(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "W");
      }
      if (f < 39) part(() => ell(cx, cy, 8 - (f - 36) * 2, 8 - (f - 36) * 2, "EQW"), "D");
      else for (let k = 0; k < 4; k++) sparkle(cx + (k % 2 ? 5 : -5), cy + (k < 2 ? -4 : 4), 1, "E");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush(SOFT);
    return canvas;
  };
})();
return ball_lightning_16bit;
}
]);
