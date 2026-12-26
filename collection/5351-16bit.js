window.pixelBatch("5351-16bit",[
function(){
const papel_picado_16bit = (() => {
  const S = 76;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const FLOWER = [
    "......##.......",
    ".....####......",
    "..##.####.##...",
    ".####.##.####..",
    ".#####..#####..",
    "..###.##.###...",
    "....#.##.#.....",
    "..###.##.###...",
    ".#####..#####..",
    ".####.##.####..",
    "..##.####.##...",
    ".....####......",
    "......##......."
  ];
  const BIRD = [
    "..........##...",
    ".##......####..",
    ".####....##.##.",
    "..#####..####..",
    "...#####.###...",
    "....########...",
    ".....######....",
    "##..#######....",
    "###########....",
    ".#########.....",
    "...######......",
    ".....#..#......",
    "....##.##......"
  ];
  function flag(x0, y0, pat, ramp, glow, phase, f) {
    const t = f * TAU / 48;
    const sway = 3 * Math.sin(t * 2 - phase);
    const W = 17, H = 36;
    part(() => {
      for (let v = 0; v < H; v++) {
        const q = v / H;
        const dx = Math.round(sway * q * q * 1.2 + Math.sin(v / 6 - t * 3 + phase) * q);
        for (let u = 0; u < W; u++) {
          const sc = v - (H - 4);
          if (sc > 0 && Math.abs((u % 6) - 2.5) > 3.4 - sc) continue;
          const fold = Math.sin(u / 3.2 + v / 9 - t * 2 + phase);
          let c = ramp[fold > 0.45 ? 2 : fold < -0.5 ? 0 : 1];
          if (u === 0 || v < 2) c = ramp[2];
          if (u === W - 1) c = ramp[0];
          const i = u - 2, j = v - 9;
          if (pat[j] && pat[j][i] === "#") c = glow[Math.sin(t * 3 - (i + j) / 4 - phase) > 0.3 ? 1 : 0];
          if ((v === 5 || v === 27) && u % 3 === 1) c = glow[0];
          if (v === 30 && u % 4 === 2) c = glow[0];
          px(x0 + u + dx, y0 + v, c);
        }
      }
    });
  }
  function scene(f) {
    const t = f * TAU / 48;
    const sag = x => Math.round(11 + 5 * Math.sin((x - 4) / 62 * Math.PI));
    part(() => { for (let x = 5; x <= 64; x++) { px(x, sag(x), "#c99a62"); px(x, sag(x) + 1, "#8a5c3a"); } });
    flag(6, sag(14) + 1, FLOWER, ["#a81f63", "#e63b87", "#ff79ae"], ["#ffd3e6", "#ffffff"], 0, f);
    flag(26, sag(34) + 1, BIRD, ["#14709c", "#22a7cf", "#6bd5ea"], ["#d4f8ff", "#ffffff"], 1.6, f);
    flag(46, sag(54) + 1, FLOWER, ["#d68a0c", "#ffbe18", "#ffdf55"], ["#fff3b8", "#ffffff"], 3.2, f);
    part(() => { ell(5, sag(5), 2, 2, ["#8a5c3a", "#c99a62", "#f0cc90"]); ell(64, sag(64), 2, 2, ["#8a5c3a", "#c99a62", "#f0cc90"]); });
    const k = Math.floor(f / 4) % 6;
    const pts = [[14, 30], [53, 27], [35, 38], [21, 42], [59, 40], [31, 25]];
    if (f % 4 < 3) spark(pts[k][0], pts[k][1], f % 4 === 1 ? 3 : 2, "#fff6c2");
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return papel_picado_16bit;
},
function(){
const moai_statue_16bit = (() => {
  const S = 74;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const STONE = ["#3f3f4e", "#5d5f6c", "#7e828b", "#a0a4a6", "#c3c6c0"];
  function scene(f) {
    const t = f * TAU / 48;
    const cloud = -18 + f * 2.2;
    const shade = (k, x, y) => {
      const d = Math.hypot((x - cloud) / 11, (y - 26 - 0.3 * (x - 34)) / 30);
      if (d < 1 || (d < 1.2 && (x + y) % 2 === 0)) k -= 1;
      const n = (x * 37 + y * 91 + x * y * 7) % 29;
      if (n === 0) k -= 1;
      if (n === 11) k += 1;
      return STONE[k < 0 ? 0 : k > 4 ? 4 : k];
    };
    const st = k => (x, y) => shade(k, x, y);
    part(() => {
      poly([[14, 58], [18, 47], [24, 44], [47, 47], [53, 54], [55, 62], [13, 62]], (x, y) => shade(x < 22 ? 3 : x > 44 ? 1 : 2, x, y));
    });
    part(() => {
      poly([[22, 8], [27, 5], [45, 5], [50, 9], [52, 19], [47, 21], [48, 30], [46, 40], [49, 44], [46, 46], [49, 49], [45, 52], [45, 56], [38, 58], [26, 54], [21, 40], [20, 20]],
        (x, y) => shade(x < 25 ? 3 : x < 36 ? 2 : x < 42 ? 3 : 2, x, y));
      poly([[24, 6], [46, 6], [49, 10], [23, 10]], st(3));
      poly([[30, 17], [52, 17], [52, 20], [31, 20]], st(4));
      poly([[30, 20], [47, 20], [47, 29], [43, 30], [33, 27]], st(0));
      poly([[43, 21], [47, 21], [52, 36], [55, 39], [53, 41], [45, 40], [43, 37]], st(3));
      line(43, 22, 43, 37, shade(4, 43, 30));
      line(44, 22, 44, 37, shade(4, 44, 30));
      poly([[45, 40], [53, 41], [45, 42]], st(0));
      line(38, 44, 49, 44, STONE[0]);
      line(38, 45, 47, 45, STONE[1]);
      line(37, 43, 47, 42, STONE[4]);
      line(39, 48, 48, 48, STONE[4]);
      line(38, 53, 45, 53, STONE[1]);
      line(29, 33, 36, 42, STONE[1]);
      line(22, 10, 24, 6, STONE[4]);
    });
    part(() => {
      poly([[25, 18], [29, 19], [30, 41], [27, 45], [23, 42], [22, 21]], st(3));
      line(25, 22, 26, 38, STONE[1]);
      line(26, 22, 27, 36, STONE[1]);
      line(23, 21, 24, 40, STONE[4]);
      ell(26.5, 41, 1.6, 2.2, st(2));
    });
    part(() => {
      ell(39, 24, 4.4, 2.8, ["#b9bfd0", "#dfe5ee", "#ffffff"]);
      ell(40, 24, 1.8, 2.2, "#31405a");
      px(39, 23, "#ffffff");
    }, "#31323f");
    const blink = f % 24;
    if (blink < 6) spark(38, 23, blink < 2 || blink > 3 ? 1 : 3, "#c8f4ff");
    part(() => {
      poly([[5, 60], [13, 58], [24, 59], [40, 58], [57, 59], [65, 61], [62, 65], [8, 65]], (x, y) => y < 61 ? "#8fd14f" : (x + y * 3) % 7 === 0 ? "#6cb33f" : y > 63 ? "#35703a" : "#4d9a3e");
    });
    part(() => {
      for (let i = 0; i < 9; i++) {
        const x = 8 + i * 7 + (i % 2);
        const lean = Math.round(Math.sin(t * 2 - i * 0.7) * 1.4);
        line(x, 61, x - 2 + lean, 57, "#8fd14f");
        line(x + 1, 61, x + 1 + lean, 55 + (i % 3), "#c3ea6b");
        line(x + 2, 61, x + 4 + lean, 58, "#6cb33f");
      }
    }, "#24442c");
    px(12, 62, "#fff4a0"); px(52, 63, "#ffffff"); px(33, 62, "#fff4a0");
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return moai_statue_16bit;
},
function(){
const terracotta_warrior_16bit = (() => {
  const S = 72;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const CLAY = ["#4a3430", "#6e5248", "#917364", "#b29686", "#d3bba8"];
  function scene(f) {
    const t = f * TAU / 48;
    const breathe = Math.sin(t * 2) > 0.5 ? 1 : 0;
    const lit = Math.floor(f / 2) % 24;
    const c = k => CLAY[k];
    const vol = (x0, x1) => (x, y) => tone([c(3), c(3), c(2), c(2), c(1)], (x - x0) / (x1 - x0 + 1));
    part(() => {
      poly([[26, 49], [33, 49], [32, 59], [26, 59]], vol(26, 33));
      poly([[37, 49], [44, 49], [44, 59], [38, 59]], vol(37, 44));
      for (const y of [53, 56]) { line(26, y, 32, y, c(1)); line(38, y, 44, y, c(1)); }
    });
    part(() => {
      poly([[24, 59], [32, 59], [33, 64], [20, 64], [21, 61]], (x, y) => y < 61 ? c(3) : y > 62 ? c(1) : c(2));
      poly([[38, 59], [46, 59], [49, 61], [50, 64], [37, 64]], (x, y) => y < 61 ? c(3) : y > 62 ? c(1) : c(2));
    });
    part(() => {
      poly([[24, 41], [46, 41], [49, 52], [21, 52]], (x, y) => (x % 6 === 2 && y > 45) ? c(1) : vol(22, 48)(x, y));
      line(22, 50, 48, 50, c(4));
    });
    const by = breathe;
    part(() => {
      poly([[23, 25 + by], [31, 22 + by], [39, 22 + by], [47, 25 + by], [45, 44], [39, 47], [31, 47], [25, 44]], c(1));
      let i = 0;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++, i++) {
          const x = 26 + col * 5, y = 26 + row * 5 + by;
          const on = i === lit % 16;
          rect(x, y, 4, 4, on ? "#f1dcc0" : col < 2 ? c(3) : c(2));
          line(x, y, x + 3, y, on ? "#fff6de" : c(4));
          px(x + 1, y + 2, on ? "#ffffff" : c(0));
        }
      }
      line(25, 45, 45, 45, "#8c4a38");
      line(26, 46, 44, 46, "#6a342c");
    });
    part(() => {
      cap(21, 30 + by, 17, 40, 4, 3.5, CLAY.slice(1, 4));
      cap(17, 40, 22, 46, 3.5, 2.8, CLAY.slice(1, 4));
    });
    part(() => {
      cap(49, 30 + by, 53, 40, 4, 3.5, CLAY.slice(1, 4));
      cap(53, 40, 52, 46, 3.5, 2.8, CLAY.slice(1, 4));
    });
    for (const [hx, hy] of [[23, 47], [52, 49]]) part(() => { ell(hx, hy, 3, 3, CLAY.slice(2)); line(hx - 1, hy, hx + 1, hy, c(1)); });
    for (const [x0, s] of [[17, 0], [43, 1]]) {
      part(() => {
        poly([[x0 + 1, 24 + by], [x0 + 9, 24 + by], [x0 + 11 - s, 33 + by], [x0 - 1 + s, 33 + by]], (x, y) => (y - by) % 3 === 0 ? c(1) : (x - x0) % 4 === 0 ? c(1) : s ? c(2) : c(3));
        line(x0 + 2, 24 + by, x0 + 8, 24 + by, c(4));
        if (lit >= 16 && lit % 2 === s) rect(x0 + 3, 28 + by, 3, 2, "#fff6de");
      });
    }
    part(() => { rect(31, 20 + by, 8, 4, c(1)); line(31, 23 + by, 38, 23 + by, "#8c4a38"); });
    part(() => {
      ell(35, 14 + by, 8, 8.5, CLAY.slice(1));
      ell(27, 15 + by, 1.5, 2.5, c(2));
      ell(43, 15 + by, 1.5, 2.5, c(1));
    });
    part(() => {
      poly([[27, 13 + by], [27, 9 + by], [31, 6 + by], [39, 6 + by], [43, 9 + by], [43, 13 + by], [40, 10 + by], [30, 10 + by]], (x, y) => (x + 100) % 3 === 0 ? c(2) : c(1));
    });
    part(() => {
      ell(40, 5 + by, 4, 3, CLAY.slice(0, 4));
      line(36, 7 + by, 43, 7 + by, "#b0533c");
    });
    const y = by;
    line(30, 12 + y, 33, 12 + y, c(0)); line(37, 12 + y, 40, 12 + y, c(0));
    rect(31, 14 + y, 2, 2, K); rect(38, 14 + y, 2, 2, K);
    line(35, 14 + y, 35, 17 + y, c(4)); line(34, 17 + y, 36, 17 + y, c(1));
    line(31, 19 + y, 34, 18 + y, c(0)); line(36, 18 + y, 39, 19 + y, c(0));
    line(33, 20 + y, 37, 20 + y, "#8c4a38");
    for (let i = 0; i < 14; i++) {
      const p = ((f + i * 11) % 24) / 24;
      const side = i % 2 ? 1 : -1;
      const x = 35 + side * (15 + (i % 4) * 2 + p * 9), yy = 64 - p * (6 + (i % 5) * 2);
      const col = p < 0.5 ? "#d8c09a" : "#b59a7a";
      px(x, yy, col);
      if (p < 0.55) { px(x + 1, yy, col); px(x, yy - 1, "#eddcb8"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return terracotta_warrior_16bit;
},
function(){
const xmas_stocking_16bit = (() => {
  const S = 70;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const RED = ["#6d1027", "#a4172f", "#d0292f", "#ee4a38", "#ff7b59"];
  const WHITE = ["#a9b4cf", "#d5ddec", "#f4f6fb", "#ffffff"];
  function scene(f) {
    const t = f * TAU / 48;
    const bob = Math.round(2.5 * Math.sin(t * 2) - 0.5);
    const tilt = Math.round(Math.sin(t * 2 - 1));
    part(() => {
      const cx = 44 + tilt;
      const pts = [[cx, 30], [cx, 11], [cx + 1, 8], [cx + 4, 6], [cx + 8, 6], [cx + 11, 9], [cx + 11, 14]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        cap(a[0], a[1], b[0], b[1], 2.6, 2.6, (x, y) => ((x + y + 200) % 6) < 3 ? "#e12b34" : "#fdf7f2");
      }
    });
    const by = bob;
    const FUR = ["#6b3d25", "#9a5f33", "#c4854a", "#e3ac6b"];
    part(() => {
      ell(22, 11 + by, 4.5, 4.5, FUR);
      ell(39, 11 + by, 4.5, 4.5, FUR);
      ell(22, 11 + by, 2, 2, "#f0b9a0");
      ell(39, 11 + by, 2, 2, "#c98574");
    });
    part(() => {
      ell(30.5, 20 + by, 11, 10, FUR);
      ell(30.5, 24 + by, 5.5, 4, ["#d9b184", "#f4d9ac", "#fff0d0"]);
      ell(30.5, 22 + by, 2.2, 1.6, K);
      px(30, 21 + by, "#8c7590");
      line(30, 24 + by, 30, 25 + by, K); line(28, 26 + by, 29, 26 + by, K); line(31, 26 + by, 33, 25 + by, K);
      const blink = f % 24 >= 20 && f % 24 < 22;
      for (const ex of [24, 35]) {
        if (blink) line(ex, 19 + by, ex + 2, 19 + by, K);
        else { rect(ex, 17 + by, 3, 4, K); px(ex, 17 + by, "#ffffff"); }
      }
      px(23, 23 + by, "#f08a80"); px(24, 23 + by, "#f08a80"); px(37, 23 + by, "#f08a80"); px(38, 23 + by, "#f08a80");
    });
    const leg = [[21, 30], [50, 30], [49, 47], [48, 57], [43, 63], [34, 65], [18, 65], [11, 62], [9, 57], [11, 52], [17, 49], [23, 47], [22, 39]];
    part(() => {
      poly(leg, (x, y) => {
        let v = 0.62 - (x - 30) / 48 - (y - 50) / 90;
        if ((x + y * 2) % 5 === 0) v -= 0.14;
        return tone(RED, v);
      });
      poly([[11, 55], [16, 52], [20, 56], [20, 65], [13, 63], [9, 58]], (x, y) => (x + y) % 4 === 0 ? "#2b6a45" : x < 14 ? "#56a85e" : "#39874e");
      poly([[50, 49], [42, 50], [39, 55], [41, 63], [46, 61], [49, 55]], (x, y) => (x + y) % 4 === 0 ? "#2b6a45" : "#39874e");
      line(20, 56, 20, 64, "#f6e27a");
      line(39, 55, 41, 62, "#f6e27a");
    });
    const flake = (x, y, on) => {
      const c = on ? "#ffffff" : "#e6dcf0";
      spark(x, y, 3, c, c);
      px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
    };
    const s = Math.floor(f / 8) % 3;
    flake(35, 42, s === 0);
    flake(28, 55, s === 1);
    flake(43, 36, s === 2);
    px(27, 39, "#ffd9a0"); px(44, 47, "#ffd9a0"); px(33, 49, "#ffd9a0"); px(28, 41, "#ffd9a0");
    part(() => {
      for (let x = 21; x <= 50; x += 4) { ell(x, 30, 3, 3, WHITE); ell(x, 37, 3, 2.6, WHITE); }
      rect(19, 30, 34, 8, (x, y) => tone(WHITE, 0.95 - (x - 19) / 60 - ((x * 5 + y * 3) % 7 === 0 ? 0.35 : 0)));
    });
    for (const x of [25, 35, 45]) {
      px(x, 33, "#d0292f"); px(x + 1, 33, "#d0292f"); px(x - 1, 34, "#39874e"); px(x, 34, "#d0292f"); px(x + 2, 34, "#39874e");
    }
    part(() => { cap(49, 29, 55, 27, 1.2, 1.2, "#f0bd3c"); cap(55, 27, 55, 35, 1.2, 1.2, "#c98c22"); }, K);
    part(() => { ell(20, 26 + by, 3, 2.6, FUR); ell(42, 27 + by, 3, 2.6, FUR); });
    const sp = [[12, 16], [60, 42], [10, 36], [62, 22]];
    const k = Math.floor(f / 6) % 4;
    if (f % 6 < 4) spark(sp[k][0], sp[k][1], f % 6 === 1 || f % 6 === 2 ? 3 : 1, "#ffe27a");
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return xmas_stocking_16bit;
},
function(){
const sarangi_16bit = (() => {
  const S = 74;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = ["#4b1f22", "#76301f", "#a44a22", "#c96d2c", "#e89a47"];
  function scene(f) {
    const t = f * TAU / 48;
    const bow = Math.round(6 * Math.sin(t * 2));
    const moving = Math.abs(Math.cos(t * 2)) > 0.3;
    part(() => {
      poly([[28, 5], [40, 5], [42, 8], [42, 24], [26, 24], [26, 8]], (x, y) => tone(WOOD, 0.85 - (x - 26) / 22));
      rect(30, 9, 8, 12, "#4b1f22");
      line(29, 6, 39, 6, "#e89a47");
    });
    for (let i = 0; i < 4; i++) {
      const y = 8 + i * 4;
      part(() => { cap(26, y, 22, y, 0.8, 0.8, "#c96d2c"); ell(21, y, 2.2, 1.6, ["#8a6a4a", "#d8b47c", "#fff0c8"]); });
      part(() => { cap(42, y + 2, 46, y + 2, 0.8, 0.8, "#c96d2c"); ell(47, y + 2, 2.2, 1.6, ["#8a6a4a", "#d8b47c", "#fff0c8"]); });
    }
    part(() => {
      poly([[22, 22], [47, 22], [50, 27], [50, 33], [45, 38], [45, 43], [52, 48], [52, 62], [49, 65], [20, 65], [17, 62], [17, 48], [24, 43], [24, 38], [19, 33], [19, 27]],
        (x, y) => tone(WOOD, 0.92 - (x - 17) / 40 - ((x * 3 + y) % 11 === 0 ? 0.18 : 0)));
      poly([[30, 24], [39, 24], [38, 44], [31, 44]], (x, y) => x < 33 ? "#4b1f22" : "#33161e");
      for (let y = 26; y < 43; y += 3) { px(31, y, "#f4d9a0"); px(37, y + 1, "#f4d9a0"); }
    });
    part(() => {
      poly([[22, 47], [47, 47], [48, 61], [21, 61]], (x, y) => tone(["#c9a477", "#e6c896", "#f7e3b4", "#fff2d2"], 1 - (x - 22) / 30 - (y - 47) / 60));
      rect(21, 46, 28, 2, "#f0bd3c");
      for (let x = 23; x < 47; x += 4) px(x, 46, "#7a3a20");
    });
    part(() => { rect(28, 55, 13, 3, "#fff6e0"); rect(30, 58, 2, 2, "#c9a477"); rect(37, 58, 2, 2, "#c9a477"); });
    const amp = moving ? 1 : 0;
    [31, 34, 37].forEach((x, i) => {
      const phase = (f + i) % 2 ? 1 : -1;
      for (let y = 9; y <= 62; y++) {
        const env = y > 24 && y < 55 ? Math.sin((y - 24) / 31 * Math.PI) : 0;
        px(x + Math.round(env * amp * phase * 1.1), y, i === 1 ? "#fff6c8" : "#d9d2e6");
      }
    });
    for (let y = 27; y < 55; y += 2) { px(29, y, "#a99cbc"); px(40, y, "#a99cbc"); }
    part(() => {
      for (let i = 0; i <= 46; i++) {
        const q = i / 46, x = 11 + bow + i, y = 56 - q * 14;
        const arch = Math.sin(q * Math.PI) * 6;
        rect(x, y - 2 - arch, 2, 2, q < 0.5 ? "#c96d2c" : "#a44a22");
        rect(x, y + 1, 1, 2, i % 5 === 0 ? "#d9d2e6" : "#ffffff");
      }
      rect(9 + bow, 54, 4, 5, "#f0bd3c");
      rect(56 + bow, 40, 4, 5, "#33161e");
      px(57 + bow, 41, "#f0bd3c");
    });
    if (moving) {
      const k = f % 8;
      const note = (x, y, c) => { part(() => { ell(x, y, 2, 1.6, c); line(x + 2, y, x + 2, y - 6, c); line(x + 2, y - 6, x + 4, y - 4, c); }); };
      note(10, 34 - k, "#ffd44a");
      note(56, 26 - (k + 4) % 8, "#7fd8e8");
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sarangi_16bit;
},
function(){
const claves_16bit = (() => {
  const S = 76;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const ROSE = ["#4a1620", "#7b2420", "#ab3d22", "#d2622c", "#f29a52"];
  const SKIN = ["#a85a48", "#d88a64", "#f5b488", "#ffd6ae"];
  function stick(x0, y0, x1, y1) {
    part(() => {
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
      cap(x0, y0, x1, y1, 3.6, 3.6, ROSE);
      let nx = -dy / len, ny = dx / len;
      if (ny > 0) { nx = -nx; ny = -ny; }
      line(x0 + nx * 1.6, y0 + ny * 1.6, x0 + dx * 0.55 + nx * 1.6, y0 + dy * 0.55 + ny * 1.6, "#ffc58a");
      line(x0 + dx * 0.3 - nx, y0 + dy * 0.3 - ny, x0 + dx * 0.8 - nx, y0 + dy * 0.8 - ny, "#7b2420");
      ell(x1, y1, 2.6, 2.6, ["#d2622c", "#f29a52", "#ffc58a"]);
      ell(x1, y1, 1, 1, "#ab3d22");
    });
  }
  function hand(x, y, s, sleeve) {
    part(() => { cap(x - s * 4, y + 4, x - s * 6, y + 7, 4.8, 5, sleeve); });
    part(() => {
      cap(x - s * 5, y + 5, x - s * 1, y + 1, 4.5, 5, SKIN);
      ell(x, y, 5.5, 5, SKIN);
    });
    for (let i = 0; i < 3; i++) part(() => { cap(x + s * (i * 2.6 - 3), y + i * 1.2 - 1, x + s * (i * 2.6 - 1), y + i * 1.2 + 4, 1.6, 1.6, SKIN); }, "#7a3a38");
    part(() => { cap(x - s * 3, y - 4, x + s * 3, y - 3, 1.9, 1.7, SKIN); }, "#7a3a38");
  }
  function scene(f) {
    const k = f % 24;
    const lift = [0, 0, 1, 2, 4, 6, 8, 9, 10, 11, 11, 11, 11, 11, 11, 10, 10, 10, 11, 12, 11, 8, 4, 1][k];
    stick(17 - lift * 0.3, 52 + lift * 0.3, 48 - lift * 0.3, 25 + lift * 0.3);
    stick(53 + lift * 0.3, 52 - lift, 22 + lift * 0.3, 25 - lift);
    hand(20 - Math.round(lift * 0.3), 50 + Math.round(lift * 0.3), 1, ["#1d4f86", "#2d78b8", "#57a8e0"]);
    hand(50 + Math.round(lift * 0.3), 50 - lift, -1, ["#a96510", "#e0981c", "#ffc93c"]);
    if (k < 6) {
      const r = 5 + k * 2.4;
      const cx = 35, cy = 36;
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * 0.85;
        const x = Math.round(cx + Math.cos(a) * r * 1.6), y = Math.round(cy - 6 + Math.sin(a) * r * 1.25);
        const s = k < 4 ? 3 : 2;
        part(() => {
          spark(x, y, s, i % 2 ? "#ffd93d" : "#ff8fc0", "#ffffff");
          if (s === 3) rect(x - 1, y - 1, 3, 3, i % 2 ? "#fff29a" : "#ffc4de");
        });
      }
      if (k < 3) spark(cx, cy, 5 - k, "#fff29a");
    } else {
      const q = (f % 12) / 12;
      spark(12, 20 - q * 4, 1, "#ffd93d");
      spark(60, 26 - q * 4, 1, "#ff8fc0");
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return claves_16bit;
},
function(){
const ocean_drum_16bit = (() => {
  const S = 74;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 48;
    const tilt = 5 * Math.sin(t);
    const sh = x => tilt * (x - 35) / 31;
    const WOODR = ["#5a2a1c", "#8a4423", "#b8652b", "#dd8c3a", "#f6b85c"];
    const inEll = (x, y, cx, cy, rx, ry) => Math.hypot((x - cx) / rx, (y - cy) / ry) <= 1;
    part(() => {
      area(2, 2, 68, 68, (x, y) => {
        const yy = y - sh(x);
        const side = inEll(x, yy, 35, 40, 31, 21) || (yy >= 31 && yy <= 40 && x >= 4 && x <= 66);
        if (!side || inEll(x, yy, 35, 31, 31, 21)) return null;
        const v = 0.95 - (x - 4) / 72;
        return tone(WOODR.slice(0, 4), (x % 12 === 0 ? v - 0.3 : v));
      });
      for (let x = 10; x < 66; x += 9) {
        const y = 31 + 21 * Math.sqrt(1 - ((x - 35) / 31) ** 2) + 4 + sh(x);
        rect(x, y, 2, 2, "#ffe27a"); px(x + 1, y + 1, "#b8771c");
      }
    });
    part(() => {
      area(2, 2, 68, 62, (x, y) => {
        const yy = y - sh(x);
        if (!inEll(x, yy, 35, 31, 31, 21)) return null;
        if (!inEll(x, yy, 35, 31, 26.5, 17)) {
          return tone(WOODR.slice(1), 0.62 - (x - 35) / 90 - (yy - 31) / 55);
        }
        if (!inEll(x, yy, 35, 31, 25.5, 16)) return "#5a2a1c";
        const wave = Math.sin(x / 4 + yy / 2.5 - t * 2);
        if (yy > 34 + 2 * Math.sin(x / 6 + t * 2)) return wave > 0.6 ? "#7fd4e4" : "#4fb4d4";
        return wave > 0.85 ? "#eafcff" : "#bfeaf2";
      });
    });
    const slosh = -Math.sin(t);
    for (let i = 0; i < 40; i++) {
      const a = (i * 2.39996) % TAU, r = Math.sqrt((i + 0.5) / 40);
      const bx = Math.cos(a) * r, by = Math.sin(a) * r;
      const x = 35 + slosh * 8 + bx * (19 - 4 * Math.abs(slosh)) + Math.sin(t * 3 + i) * 0.6;
      const crest = Math.sin(x / 5 - t * 3) * 2.2 * Math.abs(Math.cos(t));
      let y = 34 + by * 11 + crest - (bx * slosh) * 2;
      const nx = (x - 35) / 24, ny = (y - 31) / 14.5, d = Math.hypot(nx, ny);
      if (d > 1) y = 31 + ny / d * 14.5;
      const yy = y + sh(x);
      art(Math.round(x) - 1, Math.round(yy) - 1, [".dd.", "dlmd", "dmmd", ".dd."], { d: "#2a3050", m: i % 3 ? "#7c88b0" : "#59678c", l: "#ffffff" });
    }
    for (let i = 0; i < 9; i++) {
      px(16 + i, 24 - Math.round(i * 0.55) + sh(16 + i), "#ffffff");
      if (i < 5) px(19 + i, 27 - Math.round(i * 0.55) + sh(19 + i), "#ffffff");
    }
    const dir = Math.cos(t) > 0 ? -1 : 1;
    if (Math.abs(Math.cos(t)) > 0.55) {
      for (let k = 0; k < 2; k++) {
        const x = 35 + dir * (20 + k * 5);
        line(x - 3, 8 + k * 2, x, 6 + k * 3, "#4fb4d4");
        line(x, 6 + k * 3, x + 3, 8 + k * 2, "#4fb4d4");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ocean_drum_16bit;
},
function(){
const reed_organ_16bit = (() => {
  const S = 74;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const AMB = ["#4a2016", "#7a3618", "#a85420", "#d07a2c", "#eea348"];
    const wood = (x0, w) => (x, y) => tone(AMB, 0.78 - (x - x0) / w * 0.4 + ((y * 3 + Math.floor(x / 7)) % 5 === 0 ? -0.18 : 0));
    const beat = Math.floor(f / 6) % 8;
    const left = Math.floor(f / 6) % 2 === 0;
    part(() => {
      poly([[14, 13], [18, 9], [28, 8], [35, 5], [42, 8], [52, 9], [56, 13]], wood(14, 42));
      rect(10, 13, 51, 3, (x, y) => y === 13 ? "#eea348" : "#a85420");
      rect(30, 8, 11, 3, "#4a2016");
      px(35, 9, "#f0bd3c"); px(32, 9, "#f0bd3c"); px(38, 9, "#f0bd3c");
    });
    part(() => {
      rect(11, 17, 49, 11, wood(11, 49));
      for (let i = 0; i < 6; i++) {
        const x = 16 + i * 8;
        const pulled = (i + beat) % 5 === 0;
        ell(x, 22, 3.2, 3.2, "#4a2016");
        ell(x, 22 + (pulled ? 1 : 0), 2.4, 2.4, ["#bcb4c8", "#e8e2ee", "#ffffff"]);
        px(x, 22 + (pulled ? 1 : 0), pulled ? "#d0292f" : "#4a2016");
      }
    });
    const down = [[1, 4], [2, 6], [0, 5], [3, 7], [1, 6], [4, 8], [2, 5], [0, 4]][beat];
    part(() => {
      rect(6, 29, 59, 10, "#33161e");
      for (let i = 0; i < 11; i++) {
        const x = 8 + i * 5, d = down.includes(i);
        rect(x, 30 + (d ? 1 : 0), 4, 8, d ? "#d8c9a8" : "#fffaf0");
        line(x, 37 + (d ? 1 : 0), x + 3, 37 + (d ? 1 : 0), d ? "#a8936c" : "#d5ccb8");
      }
      for (let i = 0; i < 10; i++) {
        if (i % 7 === 2 || i % 7 === 6) continue;
        rect(11 + i * 5, 30, 3, 5, "#2a1c30");
        px(11 + i * 5, 30, "#6a5a78");
      }
      rect(5, 29, 2, 11, "#d07a2c"); rect(64, 29, 2, 11, "#7a3618");
    });
    part(() => {
      rect(7, 40, 57, 3, (x, y) => y === 40 ? "#eea348" : "#a85420");
      rect(10, 43, 51, 19, wood(10, 51));
      rect(8, 62, 8, 4, wood(8, 8)); rect(55, 62, 8, 4, wood(55, 8));
    });
    part(() => {
      for (const x0 of [15, 39]) {
        rect(x0, 45, 17, 10, (x, y) => (x + y) % 4 === 0 || (x - y + 100) % 4 === 0 ? "#8c2f3a" : "#5e1b2e");
        rect(x0, 45, 17, 1, "#f0bd3c");
      }
    });
    [[21, left], [39, !left]].forEach(([x, on]) => {
      const d = on ? 3 : 0;
      part(() => {
        poly([[x + 1, 57 + d], [x + 11, 57 + d], [x + 13, 65 + d / 3], [x - 1, 65 + d / 3]], (xx, y) => y < 59 + d ? "#d9a06a" : (xx + 100) % 3 === 0 ? "#4a2016" : "#8a5030");
      });
    });
    const k = f % 24;
    const note = (x, y, c) => part(() => { ell(x, y, 2, 1.6, c); line(x + 2, y, x + 2, y - 5, c); line(x + 2, y - 5, x + 4, y - 3, c); });
    note(8 - Math.round(Math.sin(k / 4)), 14 - k * 0.35, "#ff8fc0");
    note(60 + Math.round(Math.sin(k / 4)), 14 - ((k + 12) % 24) * 0.35, "#7fd8e8");
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return reed_organ_16bit;
},
function(){
const transform_robot_16bit = (() => {
  const S = 74;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const BLUE = ["#132a6b", "#1d47a8", "#2b6fe0", "#4f9cff", "#9fd2ff"];
    const SIL = ["#59607a", "#8e97b0", "#c3cbdc", "#eef2fa"];
    const RD = ["#8c1c2c", "#d0292f", "#ff6a48"];
    let p = 1;
    if (f >= 18 && f < 26) p = 1 - (f - 17) / 8;
    else if (f >= 26 && f < 38) p = 0;
    else if (f >= 38) p = (f - 37) / 11;
    p = Math.round(p * 6) / 6;
    const L = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * p));
    const moving = p > 0 && p < 1;
    const block = (r, ramp, deco) => part(() => {
      const [x, y, w, h] = r;
      rect(x, y, w, h, (i, j) => {
        if (j === y || i === x) return ramp[Math.min(ramp.length - 1, 3)];
        if (j === y + h - 1 || i === x + w - 1) return ramp[0];
        return ramp[j < y + h / 2 ? 2 : 1];
      });
      if (deco) deco(x, y, w, h);
    });
    const wheel = (c) => part(() => {
      const [x, y] = c;
      ell(x, y, 5.5, 5.5, ["#171a2a", "#2d3144", "#4c5268"]);
      ell(x, y, 2.8, 2.8, SIL);
      const a = f * TAU / 24;
      px(x + Math.cos(a) * 2, y + Math.sin(a) * 2, "#59607a");
      px(x, y, "#f0bd3c");
    });
    const hover = p === 1 && f % 24 < 12 ? 1 : 0;
    const wheels = () => {
      wheel(L([18, 50], [17, 22 + hover]));
      wheel(L([52, 50], [53, 22 + hover]));
    };
    if (p >= 0.5) wheels();
    block(L([19, 38, 16, 11], [23, 46, 10, 17]), BLUE, (x, y, w, h) => { rect(x + 2, y + h - 6, w - 4, 2, "#c3cbdc"); });
    block(L([35, 38, 16, 11], [37, 46, 10, 17]), BLUE, (x, y, w, h) => { rect(x + 2, y + h - 6, w - 4, 2, "#c3cbdc"); });
    block(L([20, 46, 14, 4], [19, 60, 14, 6]), RD);
    block(L([36, 46, 14, 4], [37, 60, 14, 6]), RD);
    block(L([29, 34, 12, 10], [28, 9 + hover, 14, 13]), BLUE, (x, y, w, h) => {
      rect(x + 3, y + 4, w - 6, h - 4, "#eef2fa");
      rect(x + 3, y + 6, w - 6, 2, "#132a6b");
      px(x + 4, y + 6, "#7ffcff"); px(x + 5, y + 6, "#7ffcff"); px(x + w - 6, y + 6, "#7ffcff"); px(x + w - 5, y + 6, "#7ffcff");
      line(x + 5, y + h - 2, x + w - 6, y + h - 2, "#8e97b0");
      rect(x + w / 2 - 1, y, 2, 3, "#ffd93d");
    });
    if (p > 0.5) part(() => { line(28, 11 + hover, 25, 5 + hover, "#ffd93d"); line(42, 11 + hover, 45, 5 + hover, "#ffd93d"); line(29, 11 + hover, 27, 6 + hover, "#f0a81c"); line(41, 11 + hover, 43, 6 + hover, "#f0a81c"); });
    block(L([22, 30, 26, 15], [23, 23 + hover, 24, 18]), BLUE, (x, y, w, h) => {
      if (p < 0.5) {
        rect(x + 2, y + 2, w - 4, 7, "#8fe4ff");
        rect(x + w / 2 - 1, y + 2, 2, 7, "#1d47a8");
        line(x + 4, y + 7, x + 8, y + 3, "#ffffff"); line(x + 15, y + 7, x + 19, y + 3, "#ffffff");
        rect(x + 2, y + 11, w - 4, 1, "#132a6b");
      } else {
        rect(x + 3, y + 3, 7, 6, "#8fe4ff"); rect(x + w - 10, y + 3, 7, 6, "#8fe4ff");
        px(x + 4, y + 4, "#ffffff"); px(x + w - 9, y + 4, "#ffffff");
        for (let j = 0; j < 3; j++) rect(x + 6, y + 11 + j * 2, w - 12, 1, "#c3cbdc");
        rect(x + w / 2 - 2, y + 3, 4, 4, "#ffd93d"); px(x + w / 2 - 1, y + 4, "#ffffff");
      }
    });
    block(L([24, 45, 22, 5], [27, 41 + hover, 16, 6]), RD, (x, y, w) => { rect(x + w / 2 - 2, y + 1, 4, 2, "#ffd93d"); });
    const pose = p === 1 && f % 24 >= 6 && f % 24 < 18 ? 1 : 0;
    block(L([8, 39, 12, 10], [9, 27 + hover, 9, 16]), BLUE, (x, y, w, h) => {
      if (p < 0.5) rect(x + 1, y + 3, 4, 3, "#ff6a48");
      else rect(x + 1, y + h - 4, w - 2, 3, "#c3cbdc");
    });
    block(L([50, 39, 12, 10], pose ? [53, 10, 9, 16] : [52, 27 + hover, 9, 16]), BLUE, (x, y, w) => {
      if (p < 0.5) rect(x + w - 5, y + 3, 4, 3, "#fff29a");
      else rect(x + 1, y + (pose ? 1 : 12), w - 2, 3, "#c3cbdc");
    });
    if (pose) block([47, 24, 9, 7], BLUE);
    for (const [a, b] of [[[9, 47, 5, 3], [10, 42, 7, 6]], [[56, 47, 5, 3], pose ? [54, 5, 7, 6] : [53, 42, 7, 6]]]) block(L(a, b), SIL);
    if (p < 0.5) wheels();
    if (moving) {
      const s = f % 2 ? 3 : 2;
      spark(13, 18, s, "#ffd93d"); spark(58, 34, 5 - s, "#7ffcff"); spark(33, 58, s, "#ffffff");
      line(5, 30, 10, 33, "#ffd93d"); line(65, 20, 60, 24, "#ffd93d");
    }
    if (pose) spark(64, 6, f % 6 < 3 ? 3 : 2, "#fff29a");
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return transform_robot_16bit;
},
function(){
const stacking_cups_16bit = (() => {
  const S = 76;
  const OFF = Math.floor((S - 70) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const TAU = Math.PI * 2;
  const rgb = {};
  let g = new Array(S * S).fill("");
  const pool = [];
  let left = S, up = S, right = -1, down = -1;

  function px(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    g[y * S + x] = c;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < up) up = y;
    if (y > down) down = y;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = y; j < y + Math.round(h); j++) {
      for (let i = x; i < x + Math.round(w); i++) px(i, j, typeof c === "function" ? c(i, j) : c);
    }
  }
  // 楕円。c が配列（暗→明）なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y);
      return typeof c === "string" ? c : tone(c, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  // 太さが変わる丸端の棒
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "function") return c(x, y, t);
      return typeof c === "string" ? c : tone(c, (-0.45 * ox - 0.55 * oy) / r + 0.68 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j], yy = y + 0.01;
        if ((a[1] > yy) !== (b[1] > yy) && x + 0.01 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // まとまりごとに描き、外周へ輪郭線を付けて重ねる
  function part(draw, edge = K) {
    const base = g, layer = pool.pop() || new Array(S * S).fill("");
    const l = left, u = up, r = right, d = down;
    g = layer;
    left = up = S; right = down = -1;
    draw();
    g = base;
    const x0 = Math.max(0, left - 1), x1 = Math.min(S - 1, right + 1);
    const y0 = Math.max(0, up - 1), y1 = Math.min(S - 1, down + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) base[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill("", y * S + x0, y * S + x1 + 1);
    pool.push(layer);
    left = Math.min(l, x0); up = Math.min(u, y0); right = Math.max(r, x1); down = Math.max(d, y1);
  }
  function art(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    for (let k = 1; k <= r; k++) {
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
    px(x, y, c2);
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < g.length; i++) {
      const c = g[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else {
        d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const CUPS = [
      ["#8c1c34", "#c8283c", "#ef4a48", "#ff8d78"],
      ["#a8500c", "#e07a14", "#ffa02a", "#ffcb6a"],
      ["#a88408", "#e0b510", "#ffda2e", "#fff08a"],
      ["#1f6b35", "#2f9a44", "#52c454", "#9ce884"],
      ["#1b4a8c", "#2670c4", "#3f9cee", "#8fd0ff"]
    ];
    const W = [38, 33, 28, 23, 18], H = [12, 11, 10, 9, 9];
    const BASE = 65;
    const tower = [];
    let top = BASE;
    for (let i = 0; i < 5; i++) { top -= H[i] - 1; tower.push(top); }
    const nest = [BASE - 11, BASE - 14, BASE - 17, BASE - 20, BASE - 23];
    let prog = [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) {
      let q = 0;
      if (f >= 16 && f < 32) q = Math.min(1, Math.max(0, (f - 16 - (4 - i)) / 7));
      else if (f >= 32 && f < 38) q = 1;
      else if (f >= 38) q = 1 - Math.min(1, Math.max(0, (f - 38 - i) / 6));
      prog[i] = q;
    }
    const cupY = i => Math.round(tower[i] + (nest[i] - tower[i]) * prog[i] * prog[i]);
    const wob = i => Math.round(Math.sin(prog[i] * Math.PI) * (i % 2 ? 7 : -7));
    const cup = i => part(() => {
      const y = cupY(i), h = H[i], cx = 35 + wob(i), w = W[i], r = CUPS[i];
      for (let j = 0; j < h; j++) {
        const hw = w / 2 - (h - 1 - j) * 0.28;
        for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
          const u = (x - cx + hw) / (2 * hw);
          let c = r[u < 0.12 ? 2 : u < 0.3 ? 3 : u < 0.62 ? 2 : u < 0.85 ? 1 : 0];
          if (j === h - 1) c = r[u < 0.6 ? 2 : 0];
          if (j === h - 2) c = r[u < 0.6 ? 3 : 1];
          if (j === 0) c = r[u < 0.7 ? 3 : 2];
          px(x, y + j, c);
        }
      }
      const sx = Math.round(cx), sy = y + Math.floor(h / 2) - 1;
      art(sx - 2, sy - 2, ["..#..", "#####", ".###.", ".#.#."], { "#": "#fff6e0" });
    });
    for (let i = 4; i >= 0; i--) {
      if (prog[i] > 0.98 && i > 0) cup(i);
    }
    cup(0);
    for (let i = 1; i < 5; i++) if (prog[i] <= 0.98) cup(i);
    const hop = f < 16 ? Math.round(Math.abs(Math.sin(f * Math.PI / 8)) * 4) : 0;
    let by = cupY(4) - 6 - hop;
    if (f >= 16 && f < 30) by -= Math.round(Math.sin((f - 16) / 14 * Math.PI) * 7);
    const flap = (f % 4 < 2) && (hop > 1 || (f >= 16 && f < 30) || f >= 38);
    const YB = ["#c98a0c", "#f5b81c", "#ffd93d", "#fff29a"];
    part(() => {
      ell(35, by, 6.5, 5.5, YB);
      ell(37, by - 4, 4.5, 4, YB);
      poly([[29, by - 1], [24, by - 4], [26, by + 2]], "#f5b81c");
      rect(36, by - 6, 2, 2, K);
      px(36, by - 6, "#ffffff");
      poly([[41, by - 5], [46, by - 3], [41, by - 2]], "#f07818");
      px(38, by - 2, "#ff8f80");
    });
    part(() => {
      if (flap) poly([[32, by], [27, by - 8], [37, by - 2]], "#f5b81c");
      else ell(32, by + 1, 4, 2.6, ["#c98a0c", "#f5b81c", "#ffd93d"]);
    }, "#8a5412");
    if (f < 16) line(37, by - 10, 37, by - 9, "#f07818");
    if (f >= 30 && f < 36) { spark(12, 40, 2, "#ffd93d"); spark(58, 36, 3, "#ff8fc0"); spark(16, 54, 1, "#7fd8e8"); }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return stacking_cups_16bit;
}
]);
