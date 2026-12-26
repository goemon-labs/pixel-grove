window.pixelBatch("5641-16bit",[
function(){
const moraine_lake_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 4, OY = 4;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 岩くずの土手に抱かれた乳青色の湖。峰の影がゆれ、小石が落ちる
    const ROCK = ["#4c4854", "#6e6a78", "#948e9a", "#c4bec8"];
    const TAN = ["#5a4434", "#80644c", "#a88c6c", "#d4bc98"];
    // 峰
    part(() => {
      poly([[4, 36], [12, 20], [17, 24], [27, 6], [35, 20], [39, 16], [49, 8], [57, 24], [59, 22], [64, 36]], ["#343c5c", "#4c587c", "#66749a", "#a4b4d0"]);
      for (const [a, b, c] of [[27, 6, 7], [49, 8, 6], [12, 20, 3]]) {
        poly([[a, b], [a + c, b + c + 3], [a + 2, b + c], [a, b + c + 3], [a - 2, b + c - 1], [a - c, b + c + 2]], ["#a8bcdc", "#d4e0f4", "#f4f8ff", "#ffffff"]);
      }
    });
    part(() => {
      poly([[4, 36], [10, 30], [15, 33], [20, 28], [26, 34], [40, 33], [47, 29], [52, 33], [58, 29], [64, 36]], ["#173c30", "#245840", "#347450", "#64a870"]);
    });
    // 湖
    part(() => {
      ell(34, 42, 30, 14, "#4cc4cc");
      area(5, 29, 63, 56, (x, y) => {
        const u = (x - 34) / 30, v = (y - 42) / 14;
        if (u * u + v * v > 1) return null;
        const wx = x + Math.round(Math.sin(t / 24 * TAU + y * 0.9) * 1.4);
        const depth = y - 30;
        for (const [px, h] of [[27, 18], [49, 16], [12, 10]]) {
          const half = (h - depth) * 0.75;
          if (depth >= 0 && half > 0 && Math.abs(wx - px) <= half) {
            return depth < h * 0.35 ? "#3c8ca4" : Math.abs(wx - px) < half * 0.35 && y % 2 ? "#c0f0f0" : "#48a4b8";
          }
        }
        if (v < -0.55) return "#38a0ac";
        return v > 0.35 ? "#8ce8e4" : "#64d4d8";
      });
      for (let i = 0; i < 7; i++) {
        const x = 14 + (i * 17) % 40, y = 40 + (i * 5) % 11;
        const d = Math.round(Math.sin(t / 24 * TAU + i * 2) * 2);
        seg(x + d, y, x + d + 4, y, 1, "#e0fcfc");
      }
    });
    // 土手の岩
    const rocks = [[6, 42, 4], [62, 42, 4], [8, 47, 5], [60, 47, 5], [13, 52, 6], [55, 52, 6], [21, 55, 6], [47, 55, 6], [30, 57, 6.5], [39, 57, 6.5], [6, 54, 4], [62, 54, 4], [14, 59, 5], [54, 59, 5], [24, 60, 5.5], [45, 60, 5.5], [34, 61, 5]];
    rocks.forEach(([x, y, r], i) => {
      part(() => {
        const c = i % 3 === 0 ? TAN : ROCK;
        poly([[x - r, y + 1], [x - r * 0.6, y - r * 0.6], [x + r * 0.2, y - r * 0.8 + (i % 2)], [x + r, y - r * 0.2], [x + r * 0.8, y + r * 0.6], [x - r * 0.4, y + r * 0.7]], c);
        put(x - 1, y - 1, c[3]);
      });
    });
    // 転がる小石
    const p = t < 30 ? t / 30 : 1;
    if (t < 36) {
      const px = 8 + p * 16, py = 40 + p * 9 - Math.abs(Math.sin(p * Math.PI * 3)) * 4 * (1 - p * 0.5);
      part(() => ell(px, py, 2.6, 2.4, ["#80502c", "#b07c44", "#dcac68", "#fff0b8"]));
    } else {
      const r = 2 + (t - 36) * 0.8;
      ring(24, 49, r, r * 0.45, 1, "#f0ffff");
      if (t < 40) for (const d of [-2, 0, 2]) fx(24 + d, 46 - (t - 36) + Math.abs(d), "#f0ffff");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return moraine_lake_16bit;
},
function(){
const prayer_flags_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 3, OY = 4;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 風が端から端へ伝わり、五色の小旗が順にはためく
    const COLS = [
      ["#123c90", "#1c58c0", "#2c7ce8", "#8cc4ff"],
      ["#98a0bc", "#c8cede", "#eef0f8", "#ffffff"],
      ["#8c1420", "#bc2028", "#e83c38", "#ff9078"],
      ["#14683c", "#1c9050", "#34bc64", "#98f0a0"],
      ["#b87808", "#e4a010", "#ffc828", "#fff090"]
    ];
    // 支柱と地面の石積み
    for (const x of [5, 60]) {
      part(() => box(x, 7, 4, 53, ["#4a2814", "#74441c", "#9a622c", "#cc9450"]));
      part(() => ell(x + 1.5, 7, 3, 3, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]));
    }
    function row(y0, sag, shift) {
      const at = (x) => y0 + sag * (1 - Math.pow((x - 34) / 28, 2));
      const pts = [];
      for (let x = 6; x <= 62; x += 4) pts.push([x, at(x)]);
      trail(pts, 1.4, "#e8d0a0");
      for (let i = 0; i < 5; i++) {
        const x0 = 9 + i * 10.4;
        const w = 9;
        part(() => {
          for (let dx = 0; dx < w; dx++) {
            const x = Math.round(x0) + dx;
            const wave = Math.sin(t / 48 * TAU * 2 - (x + shift) * 0.22);
            const top = Math.round(at(x)) + 1;
            const h = 12;
            const c = COLS[(i + (shift ? 2 : 0)) % 5];
            for (let dy = 0; dy < h; dy++) {
              const off = Math.round(wave * 2.4 * dy / h);
              const slope = Math.cos(t / 48 * TAU * 2 - (x + shift) * 0.22 - dy * 0.12);
              let col = slope > 0.45 ? c[3] : slope < -0.5 ? c[1] : c[2];
              if (dy === 0 || dx === w - 1) col = c[0];
              put(x, top + dy + off, col);
            }
            const off = Math.round(wave * 2.4);
            if (dx % 3 !== 1) put(x, top + h + off, c[1]);
          }
          const cx = Math.round(x0) + 4;
          const wave = Math.sin(t / 48 * TAU * 2 - (cx + shift) * 0.22);
          const cy = Math.round(at(cx) + 7 + wave * 1.2);
          const ink = COLS[(i + (shift ? 2 : 0)) % 5][0];
          put(cx, cy - 2, ink); put(cx - 2, cy, ink); put(cx, cy, ink); put(cx + 2, cy, ink); put(cx, cy + 2, ink);
        });
      }
    }
    row(9, 7, 0);
    row(32, 7, 23);
    part(() => {
      ell(8, 59, 5, 4, ["#4c4854", "#6e6a78", "#948e9a", "#c4bec8"]);
      ell(61, 59, 5, 4, ["#4c4854", "#6e6a78", "#948e9a", "#c4bec8"]);
    });
    part(() => {
      poly([[4, 60], [65, 60], [61, 65], [8, 65]], ["#2c5428", "#3c7434", "#549844", "#90cc68"]);
    });
    for (let k = 0; k < 3; k++) {
      const x = (t * 1.2 + k * 20) % 48 + 10;
      const y = 27 + k * 14 + Math.round(Math.sin(x / 6) * 2);
      seg(x, y + 1, x + 5, y, 1, "#b8d0f0");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return prayer_flags_16bit;
},
function(){
const ondes_martenot_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 4, OY = 4;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 蓮形の響き板と木の鍵盤。輪がすべり、波形の光が流れる
    const WOOD = ["#3c1a10", "#62301a", "#8a4a24", "#c07c40"];
    const GOLD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
    const slide = Math.sin(t / 48 * TAU);
    const rx = 33 + Math.round(slide * 17);
    // 蓮形の響き板（左奥）
    part(() => box(17, 32, 4, 10, WOOD));
    part(() => {
      poly([[19, 36], [9, 31], [5, 21], [7, 11], [13, 16], [14, 8], [19, 2], [24, 8], [25, 16], [31, 11], [33, 21], [29, 31]], ["#6a2c14", "#a0501c", "#cc7c2c", "#f4b050"]);
      poly([[19, 32], [12, 27], [10, 19], [14, 21], [19, 10], [24, 21], [28, 19], [26, 27]], ["#c89040", "#e8b860", "#fcd888", "#fff0c0"]);
      for (let k = -2; k <= 2; k++) seg(19 + k * 1.4, 14 + Math.abs(k) * 3, 19 + k * 2.6, 31, 1, "#8a4a1c");
      rect(15, 30, 9, 2, "#62301a");
    });
    // 筐体
    part(() => {
      box(6, 53, 4, 13, WOOD);
      box(57, 53, 4, 13, WOOD);
    });
    part(() => {
      poly([[6, 38], [61, 38], [65, 46], [2, 46]], ["#3c1a10", "#70381c", "#9c562c", "#d08c4c"]);
      box(2, 46, 64, 10, WOOD);
      seg(5, 51, 62, 51, 1, "#c07c40");
    });
    // 鍵盤
    part(() => {
      rect(8, 40, 52, 6, "#f8f4ec");
      rect(8, 45, 52, 1, "#c0b8b0");
      for (let x = 11; x < 60; x += 4) rect(x, 40, 1, 6, "#8c848c");
      for (let i = 0; i < 13; i++) {
        if (i % 7 === 2 || i % 7 === 6) continue;
        rect(10 + i * 4, 40, 3, 3, "#241c30");
      }
      const press = 8 + Math.floor((rx - 16) / 4) * 4;
      rect(press, 43, 3, 3, "#78d8ff");
    });
    // 輪を通す糸
    for (const x of [8, 59]) part(() => box(x - 1, 46, 4, 5, GOLD));
    seg(9, 49, 59, 49, 1, "#f4f4ff");
    part(() => {
      ring(rx, 49, 4.4, 4.4, 2, "#ffcb3d");
      put(rx - 2, 46, "#fff8c0"); put(rx - 3, 47, "#fff8c0");
    }, "#4a2408");
    // 操作つまみ
    for (let i = 0; i < 3; i++) part(() => ell(46 + i * 6, 34, 2.4, 2.4, GOLD));
    part(() => box(43, 36, 19, 3, WOOD));
    // 波形の光
    const amp = 3 + Math.round((slide + 1) * 1.2);
    for (let x = 35; x <= 63; x++) {
      const env = Math.sin((x - 35) / 28 * Math.PI);
      const freq = 0.45 + (slide + 1) * 0.1;
      const y = Math.round(17 + Math.sin(x * freq - t / 48 * TAU * 4) * amp * env);
      fx(x, y, "#2898e0"); fx(x, y + 1, "#70d8ff");
      const y2 = Math.round(24 - Math.sin(x * freq - t / 48 * TAU * 4 + 1.6) * amp * env * 0.7);
      if (x % 2 === 0) fx(x, y2, "#b878f0");
    }
    spark(35 + ((t * 2) % 28), 9, 2, "#a8e8ff");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ondes_martenot_16bit;
},
function(){
const kipp_apparatus_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 4, OY = 4;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 三つの球のガラス器具。液が上下し、金属片から泡が管へ抜ける
    const k = (Math.sin(t / 48 * TAU) + 1) / 2;
    const GL = ["#7ca4c4", "#b0d4e8", "#dcf0fa", "#ffffff"];
    const LQ = ["#187858", "#28a070", "#48c890", "#b0f8d0"];
    const cx = 28;
    function bulb(cy, r, level) {
      area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r) return null;
        const edge = d > r - 1.6;
        if (y >= level) {
          if (y - level < 1) return LQ[3];
          if (edge) return x < cx ? LQ[2] : LQ[0];
          return x - cx > r * 0.35 ? LQ[1] : LQ[2];
        }
        if (edge) return x < cx ? GL[2] : GL[0];
        return x - cx > r * 0.4 ? "#c0dcec" : "#e0f2fa";
      });
      seg(cx - r * 0.62, cy - r * 0.2, cx - r * 0.45, cy - r * 0.52, 1.6, "#ffffff");
      put(cx - r * 0.66, cy + r * 0.15, "#ffffff");
    }
    // 台
    part(() => box(10, 61, 37, 4, ["#3c4054", "#585e78", "#7c849c", "#c0c8dc"]));
    // 下の球
    part(() => bulb(50, 13, 46 - 3 * (1 - k)));
    // くびれ
    part(() => box(cx - 4, 34, 9, 6, GL));
    // 中の球
    part(() => bulb(29, 10.5, 39 - k * 9));
    // 上の首と漏斗球
    part(() => box(cx - 3, 16, 7, 4, GL));
    const topLv = 10 + k * 6;
    part(() => bulb(10, 8.5, topLv));
    part(() => box(cx - 4, 1, 9, 2, GL));
    // 中心管
    const tl = Math.round(topLv);
    rect(cx - 1, tl, 2, 50 - tl, "#38b480");
    rect(cx - 1, tl, 1, 50 - tl, "#8cf0c0");
    // 金属片
    const METAL = ["#40485c", "#687088", "#98a0b8", "#e0e8f8"];
    for (const [x, y] of [[21, 33], [26, 35], [31, 34], [35, 32], [29, 31], [23, 30]]) {
      if (x >= cx - 2 && x <= cx + 1) continue;
      part(() => poly([[x - 2, y], [x, y - 2], [x + 3, y - 1], [x + 2, y + 2], [x - 1, y + 2]], METAL), "#2c3044");
    }
    part(() => box(cx - 8, 36, 6, 2, METAL));
    // 泡
    for (let i = 0; i < 9; i++) {
      const p = (t * 2 + i * 11) % 24;
      const x = 21 + (i * 7) % 15, y = 33 - p * 0.55;
      if (y > 21) {
        if (i % 3 === 0) ring(x, y, 1.6, 1.6, 1, "#2890a0");
        else { fx(x, y, "#ffffff"); fx(x + 1, y + 1, "#58a8c0"); }
      }
    }
    // 栓と導管
    part(() => {
      seg(38, 27, 50, 27, 4, "#c4e4f4");
      seg(50, 27, 56, 22, 4, "#c4e4f4");
      seg(56, 22, 56, 12, 4, "#c4e4f4");
      seg(39, 26, 49, 26, 1, "#ffffff");
      seg(55, 21, 55, 13, 1, "#ffffff");
    });
    part(() => box(37, 24, 4, 7, ["#8a3818", "#b85828", "#d87c40", "#f8b878"]));
    part(() => {
      box(45, 24, 4, 7, GL);
      box(46, 18, 2, 7, ["#384058", "#505874", "#707894", "#b0b8d0"]);
      box(42, 16, 10, 3, ["#8c1420", "#bc2028", "#e83c38", "#ff9078"]);
    });
    for (let i = 0; i < 3; i++) {
      const p = (t + i * 8) % 24;
      if (p < 12) ring(38 + p * 1.5, 27, 1.2, 1.2, 1, "#3888a8");
      const y = 10 - p * 0.35;
      ring(56 + Math.round(Math.sin(p / 3 + i)) * 2, y, 1 + p / 14, 1 + p / 14, 1, "#88c8e0");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return kipp_apparatus_16bit;
},
function(){
const ainu_attus_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 4, OY = 4;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 樹皮布の長衣に紺の切り伏せと白い渦とげ模様。袖と裾がゆれる
    const s1 = Math.sin(t / 48 * TAU);
    const BARK = ["#6a4020", "#8c5a30", "#ac7844", "#d4a46c"];
    const NAVY = "#1c2858";
    const W = "#f4f0e0";
    const sw = (y) => Math.round(s1 * Math.max(0, y - 30) / 30 * 2);
    // 衣桁の棒
    part(() => {
      box(3, 7, 62, 3, ["#2c1810", "#4a2c1c", "#6c442c", "#a87c54"]);
      ell(3.5, 8, 2.4, 2.4, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]);
      ell(64, 8, 2.4, 2.4, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]);
    });
    const sl = Math.round(s1 * 1.5);
    const sr = Math.round(Math.sin(t / 48 * TAU - 1) * 1.5);
    // 袖
    part(() => {
      poly([[23, 11], [6, 13], [3 + sl, 33], [17 + sl, 35], [21, 27]], BARK);
    });
    part(() => {
      poly([[45, 11], [62, 13], [65 + sr, 33], [51 + sr, 35], [47, 27]], BARK);
    });
    // 身ごろ
    part(() => {
      poly([[22, 10], [46, 10], [48, 26], [50 + sw(62), 62], [34 + sw(62), 64], [18 + sw(62), 62], [20, 26]], BARK);
      for (let y = 13; y < 62; y += 4) {
        for (let x = 22 + (y % 8); x < 48; x += 7) put(x + sw(y), y, "#c8945c");
      }
      seg(34, 20, 34 + sw(62), 63, 1, "#5a3418");
    });
    const band = (pts) => part(() => poly(pts, NAVY), "#10142c");
    const line = (pts) => trail(pts, 1, W);
    function curl(x, y, dx, dy) {
      const P = (u, v) => [x + u * dx, y + v * dy];
      line([P(0, 0), P(3, 0), P(4, 1), P(4, 3), P(3, 4), P(2, 3), P(2, 2)]);
    }
    // 襟
    band([[26, 9], [31, 9], [34, 18], [37, 9], [42, 9], [37, 23], [31, 23]]);
    line([[28, 10], [33, 21], [34, 21], [40, 10]]);
    // 袖口
    band([[5 + sl, 25], [20 + sl, 27], [18 + sl, 34], [3 + sl, 32]]);
    line([[6 + sl, 27], [9 + sl, 30], [12 + sl, 28], [15 + sl, 32], [18 + sl, 29]]);
    band([[63 + sr, 25], [48 + sr, 27], [50 + sr, 34], [65 + sr, 32]]);
    line([[62 + sr, 27], [59 + sr, 30], [56 + sr, 28], [53 + sr, 32], [50 + sr, 29]]);
    // 裾
    const h = sw(56);
    band([[19 + h, 45], [28 + h, 45], [34 + h, 50], [40 + h, 45], [49 + h, 45], [50 + h, 61], [34 + h, 63], [18 + h, 61]]);
    curl(22 + h, 48, 1, 1);
    curl(46 + h, 48, -1, 1);
    curl(22 + h, 59, 1, -1);
    curl(46 + h, 59, -1, -1);
    line([[34 + h, 52], [30 + h, 55], [34 + h, 58], [38 + h, 55], [34 + h, 52]]);
    for (const [x, y, dx, dy] of [[34, 52, 0, -2], [34, 58, 0, 2], [30, 55, -2, 0], [38, 55, 2, 0]]) line([[x + h, y], [x + h + dx, y + dy]]);
    // 背の渦
    part(() => {
      poly([[25, 29], [30, 27], [34, 31], [38, 27], [43, 29], [43, 37], [38, 40], [34, 36], [30, 40], [25, 37]], NAVY);
    }, "#10142c");
    curl(27, 30, 1, 1);
    curl(41, 30, -1, 1);
    line([[31, 37], [34, 33], [37, 37]]);
    // 帯
    part(() => {
      box(20 + sw(42), 41, 29, 3, ["#101838", "#1c2858", "#2c3c78", "#6878b8"]);
      for (let x = 23; x < 48; x += 4) put(x + sw(42), 42, W);
    });
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ainu_attus_16bit;
},
function(){
const threshing_flail_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 4, OY = 4;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 唐竿を振り下ろすと、麦の束から粒が跳ねる
    const WD = ["#5a3014", "#86501e", "#b0742c", "#e4ac58"];
    let a, b;
    if (t < 18) { a = -0.55 - (t / 18) * 0.55; b = -1.9 + Math.sin(t / 18 * Math.PI) * 0.4 - (t / 18) * 1.6; }
    else if (t < 24) { const p = (t - 17) / 7; a = -1.1 + p * p * 1.15; b = -3.5 + p * p * 4.9; }
    else if (t < 34) { a = 0.05; b = 1.45 + (t < 28 ? Math.sin((t - 24) / 4 * Math.PI) * -0.25 : 0); }
    else { const p = (t - 34) / 14; a = 0.05 - p * 0.6; b = 1.45 - p * 3.35; }
    const hit = t >= 23 && t < 40;
    // 地面とむしろ
    part(() => {
      poly([[6, 56], [62, 56], [65, 65], [4, 65]], ["#8a6428", "#b08838", "#ccaa50", "#f0d880"]);
      for (let y = 58; y < 65; y += 3) for (let x = 5 + (y % 6); x < 62; x += 6) seg(x, y, x + 3, y, 1, "#a88030");
    });
    // 麦の束
    const sq = t >= 23 && t < 29 ? 2 : 0;
    part(() => {
      for (let i = 0; i < 9; i++) {
        const y = 54 + (i % 4) * 2.4 + sq * 0.5;
        seg(27, 58, 59 - (i % 3) * 3, y - 6 + i * 1.4, 1.6, i % 2 ? "#e8b838" : "#fcd860");
      }
      seg(27, 58, 40, 56, 5, "#d89c28");
      seg(34, 52 + sq, 36, 62, 2.4, "#8a4a18");
    });
    for (const [x, y] of [[55, 48], [60, 52], [51, 50], [58, 57], [48, 53]]) {
      part(() => {
        ell(x, y + sq, 3.4, 2.4, ["#a86c14", "#d89c28", "#fcd048", "#fff0a0"]);
        seg(x + 2, y - 1 + sq, x + 5, y - 3 + sq, 1, "#fcd860");
        put(x - 1, y + sq, "#a86c14");
      }, "#5a3408");
    }
    // 柄と打ち棒
    const gx = 7, gy = 45, L = 33;
    const jx = gx + Math.cos(a) * L, jy = gy + Math.sin(a) * L;
    part(() => {
      seg(gx, gy, jx, jy, 3.6, "#b0742c");
      seg(gx, gy - 0.8, jx, jy - 0.8, 1, "#e4ac58");
      seg(gx, gy, gx + Math.cos(a) * 8, gy + Math.sin(a) * 8, 4.2, "#6a3818");
    });
    const sx = jx + Math.cos(b) * 4, sy = jy + Math.sin(b) * 4;
    const ex = jx + Math.cos(b) * 18, ey = jy + Math.sin(b) * 18;
    part(() => {
      seg(sx, sy, ex, ey, 6, "#86501e");
      seg(sx - 1, sy - 0.5, ex - 1, ey - 0.5, 2, "#c8883c");
      seg(sx + (ex - sx) * 0.75, sy + (ey - sy) * 0.75, sx + (ex - sx) * 0.82, sy + (ey - sy) * 0.82, 6, "#4a2810");
    });
    part(() => {
      seg(jx, jy, sx, sy, 2, "#d84830");
      ell(jx, jy, 2.6, 2.6, ["#6a1810", "#a83020", "#d84830", "#ff9070"]);
    });
    if (hit) {
      const p = t - 23;
      [[-9, -3.4], [-4, -4.2], [1, -3], [6, -4.6], [10, -2.6], [-12, -2], [4, -2]].forEach(([vx, vy], i) => {
        const x = 47 + (i % 3) * 3 + vx * p * 0.11;
        const y = 52 + vy * p * 0.9 + 0.22 * p * p;
        if (y < 63) part(() => ell(x, y, 1.6, 1.4, "#ffe060"), "#8a5410");
      });
      if (p < 5) for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1.4]]) seg(52 + dx * 6, 50 + dy * 6, 52 + dx * 11, 50 + dy * 11, 1, "#ff8838");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return threshing_flail_16bit;
},
function(){
const graphene_layers_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 4, OY = 4;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 黒い六角網目の層。一番上がはがれて浮き、網目に光が走る
    const lift = (1 - Math.cos(t / 48 * TAU)) / 2;
    function hexEdge(u, v) {
      const R = 4.6, W = Math.sqrt(3) * R, H = 1.5 * R;
      let best = 1e9, next = 1e9;
      const r0 = Math.round(v / H);
      for (let r = r0 - 1; r <= r0 + 1; r++) {
        const off = (r & 1) ? W / 2 : 0;
        const c0 = Math.round((u - off) / W);
        for (let c = c0 - 1; c <= c0 + 1; c++) {
          const d = Math.hypot(u - (c * W + off), v - r * H);
          if (d < best) { next = best; best = d; }
          else if (d < next) next = d;
        }
      }
      return next - best < 1.15;
    }
    function sheet(cy, peel, glow) {
      const curl = (x) => peel * Math.pow(Math.max(0, x - 36) / 27, 2) * 8;
      const inside = (x, y) => {
        const yy = y + curl(x) - cy;
        const v = yy / 11;
        if (v < -1 || v > 1) return false;
        const u = x - 34 + v * 8;
        return u >= -23 && u <= 23;
      };
      part(() => {
        area(2, cy - 20, 67, cy + 18, (x, y) => {
          if (inside(x, y)) {
            const yy = y + curl(x) - cy;
            const u = x - 34 + (yy / 11) * 8;
            if (hexEdge(u, yy * 1.5)) {
              const wave = (x + y * 1.4 - t * 2 + 960) % 48;
              if (glow && wave < 5) return "#ffffff";
              if (glow && wave < 11) return "#58e8ff";
              return glow ? "#9ca4c4" : "#646a88";
            }
            return yy < -5 ? "#3c4058" : "#282a40";
          }
          for (let k = 1; k <= 3; k++) if (inside(x, y - k)) return k === 1 ? "#8890b4" : "#1c1c30";
          return null;
        });
      }, "#0c0c1c");
    }
    sheet(50, 0, false);
    sheet(43, 0, false);
    sheet(36, 0, false);
    sheet(28 - Math.round(2 + lift * 5), 0.35 + lift * 0.65, true);
    const up = Math.round(lift * 6);
    for (const [x, y, i] of [[7, 17, 0], [61, 31, 1], [12, 31, 2]]) {
      const p = (t + i * 16) % 48;
      if (p < 16) spark(x, y - up + 4, p < 4 || p > 11 ? 1 : 3, "#70e8ff");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return graphene_layers_16bit;
},
function(){
const tiltrotor_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 4, OY = 4;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 翼端の大きな回転翼が上向きから前向きへ傾き、浮いて前へ進む
    const GR = ["#4c5670", "#727e9a", "#9ca8c0", "#d8e0f0"];
    const DK = ["#303850", "#485470", "#647090", "#a0acc8"];
    const f = t < 14 ? 0 : t < 26 ? (t - 14) / 12 : t < 38 ? 1 : 1 - (t - 38) / 10;
    const ang = (1 - f) * Math.PI / 2;
    const ox = Math.round(f * 3) - 1;
    const oy = 2 - Math.round(Math.sin(t / 48 * TAU) * 1.5 + f * 2);
    function rotor(px, py, sc, col) {
      const ux = Math.cos(ang), uy = -Math.sin(ang);
      const nx = -uy, ny = ux;
      const hx = px + ux * 11 * sc, hy = py + uy * 11 * sc;
      part(() => {
        seg(px - ux * 5 * sc, py - uy * 5 * sc, px + ux * 7 * sc, py + uy * 7 * sc, 7 * sc, col[1]);
        seg(px - ux * 4 * sc - nx, py - uy * 4 * sc - ny, px + ux * 6 * sc - nx, py + uy * 6 * sc - ny, 2 * sc, col[2]);
        seg(px + ux * 7 * sc, py + uy * 7 * sc, hx, hy, 3 * sc, col[0]);
      });
      const R = 17 * sc;
      for (let q = 0; q < 90; q++) {
        const th = q / 90 * TAU;
        const x = hx + nx * Math.cos(th) * R + ux * Math.sin(th) * R * 0.36;
        const y = hy + ny * Math.cos(th) * R + uy * Math.sin(th) * R * 0.36;
        if ((q + t * 3) % 10 < 5) fx(x, y, "#88b0e8");
      }
      const sp = t * TAU / 12;
      part(() => {
        for (const d of [0, TAU / 3, TAU * 2 / 3]) {
          const c = Math.cos(sp + d) * R, s = Math.sin(sp + d) * R * 0.36;
          const ex = hx + nx * c + ux * s, ey = hy + ny * c + uy * s;
          seg(hx, hy, ex, ey, 2.2 * sc + 0.4, "#c4cce0");
          seg(hx + (ex - hx) * 0.82, hy + (ey - hy) * 0.82, ex, ey, 2.2 * sc + 0.4, "#ffc828");
        }
      }, "#283048");
      for (let a = -1; a <= 1; a += 0.04) {
        for (let b = -1; b <= 1; b += 0.2) {
          if (a * a + b * b > 1) continue;
          const x = Math.round(hx + nx * a * R + ux * b * R * 0.36);
          const y = Math.round(hy + ny * a * R + uy * b * R * 0.36);
          if ((x + y) % 2 === 0 && !g[(y + OY) * S + x + OX]) fx(x, y, "#b8d4f8");
        }
      }
      part(() => ell(hx, hy, 2.8 * sc, 2.8 * sc, ["#8c1420", "#bc2028", "#e83c38", "#ff9078"]));
    }
    // 奥の翼と回転翼
    rotor(17 + ox, 25 + oy, 0.65, DK);
    part(() => poly([[16 + ox, 25 + oy], [23 + ox, 24 + oy], [40 + ox, 40 + oy], [31 + ox, 41 + oy]], DK));
    // 胴体
    part(() => {
      poly([[5 + ox, 30 + oy], [11 + ox, 30 + oy], [18 + ox, 41 + oy], [12 + ox, 45 + oy]], GR);
      poly([[3 + ox, 29 + oy], [17 + ox, 31 + oy], [16 + ox, 34 + oy], [4 + ox, 33 + oy]], DK);
    });
    part(() => {
      poly([[11 + ox, 42 + oy], [20 + ox, 39 + oy], [50 + ox, 39 + oy], [59 + ox, 43 + oy], [63 + ox, 49 + oy], [58 + ox, 54 + oy], [28 + ox, 55 + oy], [19 + ox, 51 + oy]], GR);
      seg(22 + ox, 50 + oy, 58 + ox, 50 + oy, 1, "#4c5670");
      for (let k = 0; k < 4; k++) rect(27 + ox + k * 6, 44 + oy, 3, 3, "#285888");
    });
    part(() => {
      poly([[51 + ox, 41 + oy], [57 + ox, 43 + oy], [60 + ox, 47 + oy], [51 + ox, 47 + oy]], ["#14385c", "#1c5c94", "#3c90d0", "#c0ecff"]);
    });
    // 脚
    part(() => {
      for (const x of [28, 54]) {
        seg(x + ox, 55 + oy, x + ox, 58 + oy - f * 2, 2, "#8890a8");
        ell(x + ox, 59 + oy - f * 3, 2.6, 2.4, ["#181c28", "#2c3040", "#484c60", "#808498"]);
      }
    });
    // 手前の翼と回転翼
    part(() => poly([[33 + ox, 39 + oy], [45 + ox, 39 + oy], [42 + ox, 45 + oy], [35 + ox, 45 + oy]], GR));
    rotor(39 + ox, 39 + oy, 1, GR);
    // 気流と速度線
    if (f < 0.5) {
      for (let k = 0; k < 5; k++) {
        const x = 18 + k * 10, y = 61 + ((t + k * 3) % 6);
        seg(x, y, x, y + 1, 1, "#a8c4e8");
      }
    } else {
      for (let k = 0; k < 4; k++) {
        const x = 16 - ((t * 2 + k * 5) % 14), y = 48 + k * 5;
        seg(x, y, x + 7, y, 1, "#70a0e0");
      }
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return tiltrotor_16bit;
},
function(){
const ice_house_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 4, OY = 4;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 茅葺きの氷室。戸が開くと冷気と氷の光がもれる
    const open = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 36 ? 1 : t < 46 ? 1 - (t - 36) / 10 : 0;
    const STRAW = ["#6a4818", "#96702c", "#bc9444", "#e8c870"];
    const WD = ["#3c1c10", "#62301a", "#8a4a24", "#c07c40"];
    // 地面と石積み
    part(() => poly([[4, 56], [64, 56], [66, 66], [2, 66]], ["#38602c", "#4c7c38", "#689c48", "#a0cc6c"]));
    // 屋根
    part(() => {
      poly([[34, 7], [45, 13], [56, 28], [66, 54], [62, 58], [58, 55], [53, 60], [15, 60], [10, 55], [6, 58], [2, 54], [12, 28], [23, 13]], STRAW);
      for (let i = 0; i < 100; i++) {
        const x = 6 + (i * 29) % 57, y = 14 + (i * 17) % 42;
        if (g[(y + OY) * S + x + OX]) {
          const d = (x - 34) * 0.1;
          seg(x, y, x + d, y + 4, 1, i % 3 === 0 ? "#f4dc8c" : "#846020");
        }
      }
      trail([[13, 29], [23, 26], [34, 28], [45, 26], [55, 29]], 2, "#6a4818");
      trail([[7, 44], [20, 40], [34, 43], [48, 40], [61, 44]], 2, "#6a4818");
    });
    // 棟
    part(() => {
      poly([[24, 11], [34, 6], [44, 11], [44, 15], [34, 11], [24, 15]], ["#4a2c10", "#74481c", "#98682c", "#cc9c50"]);
    });
    part(() => {
      for (const s of [-1, 1]) {
        seg(34 - s * 6, 14, 34 + s * 7, 3, 2.4, "#8a4a24");
        put(34 + s * 7, 3, "#e4ac6c");
      }
    });
    // 戸口
    part(() => {
      poly([[21, 40], [34, 33], [47, 40], [45, 42], [34, 36], [23, 42]], WD);
      box(21, 40, 26, 22, WD);
    });
    const inner = open > 0;
    part(() => {
      rect(24, 43, 20, 18, inner ? "#183c68" : "#3c1c10");
      if (inner) {
        for (const [x, y, w, h] of [[25, 52, 9, 8], [35, 53, 8, 7], [30, 46, 8, 7]]) {
          box(x, y, w, h, ["#3890c8", "#60c0e8", "#a8e8f8", "#ffffff"]);
          seg(x + 2, y + 2, x + 3, y + 3, 1, "#ffffff");
        }
      }
    });
    const w = Math.round(20 * (1 - open * 0.78));
    part(() => {
      box(24, 43, Math.max(4, w), 18, ["#4a2410", "#74401c", "#9c5c2c", "#d09450"]);
      for (let x = 28; x < 24 + w - 1; x += 4) rect(x, 44, 1, 16, "#62301a");
      rect(24, 46, Math.max(4, w) - 1, 2, "#3c3c48");
      rect(24, 56, Math.max(4, w) - 1, 2, "#3c3c48");
    });
    if (w > 8) part(() => ell(24 + w - 3, 52, 1.6, 1.6, "#ffcb3d"));
    part(() => {
      for (const x of [17, 51]) {
        ell(x, 59, 5, 3.6, ["#4c4854", "#6e6a78", "#948e9a", "#c4bec8"]);
      }
      box(22, 61, 24, 3, ["#4c4854", "#6e6a78", "#948e9a", "#c4bec8"]);
    });
    if (open > 0.3) {
      for (let i = 0; i < 6; i++) {
        const p = (t * 1 + i * 6) % 18;
        const s = i % 2 ? 1 : -1;
        const x = 36 + s * (3 + p * 1.1), y = 59 + (i % 3) - p * 0.15;
        const r = 1.4 + p * 0.12;
        ring(x, y, r + 1, r, 1.4, p < 10 ? "#f0fcff" : "#b8e0f4");
      }
      spark(39, 46, t % 8 < 4 ? 3 : 1, "#a8f0ff");
      spark(48, 34, t % 12 < 6 ? 2 : 1, "#a8f0ff");
      spark(19, 37, (t + 6) % 12 < 6 ? 2 : 1, "#a8f0ff");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ice_house_16bit;
},
function(){
const battery_saver_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 4, OY = 3;
  const K = "#251728";
  const TAU = Math.PI * 2;
  let g = new Array(S * S).fill("");
  let touched = null;
  const pool = [];
  const post = [];
  const rgb = {};

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) {
      const i = y * S + x;
      if (touched && !g[i]) touched.push(i);
      g[i] = c;
    }
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, () => c);
  }
  // 左上を明るく右下を暗くする立体塗り（ramp は暗→明の4色）
  function bevel(x0, y0, x1, y1, test, r) {
    const seen = new Map();
    const inside = (x, y) => {
      const key = y * 512 + x;
      let v = seen.get(key);
      if (v === undefined) seen.set(key, v = test(x, y));
      return v;
    };
    area(x0, y0, x1, y1, (x, y) => {
      if (!inside(x, y)) return null;
      if (!inside(x + 1, y) || !inside(x, y + 1)) return r[0];
      if (!inside(x - 1, y) || !inside(x, y - 1)) return r[3];
      if (!inside(x + 2, y) || !inside(x, y + 2)) return r[1];
      return r[2];
    });
  }
  function box(x, y, w, h, r) {
    bevel(x, y, x + w - 1, y + h - 1, (a, b) => a >= Math.round(x) && b >= Math.round(y) && a < Math.round(x) + w && b < Math.round(y) + h, r);
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.02 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
    if (Array.isArray(c)) bevel(x0, y0, x1, y1, inside, c);
    else area(x0, y0, x1, y1, (x, y) => inside(x, y) ? c : null);
  }
  // 色が配列なら球状の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!Array.isArray(c)) return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((v + 0.15) * c.length * 0.9)))];
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return p * p + q * q > 1 ? c : null;
    });
  }
  // 太さつきの線（w は直径）
  function seg(x0, y0, x1, y1, w, c) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const r = w / 2;
    for (let i = 0; i <= n; i++) {
      const px = x0 + dx * i / n, py = y0 + dy * i / n;
      if (w <= 1) put(px, py, c);
      else area(px - r, py - r, px + r, py + r, (x, y) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r ? c : null);
    }
  }
  function trail(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }
  // 部品ごとに濃い輪郭線をつけて重ねる
  function part(fn, ink = K) {
    const base = g, outer = touched;
    const layer = g = pool.pop() || new Array(S * S).fill("");
    const list = touched = [];
    fn();
    g = base;
    touched = outer;
    const edge = (i) => {
      if (i < 0 || i >= S * S || layer[i]) return;
      if (touched && !g[i]) touched.push(i);
      g[i] = ink;
    };
    for (const i of list) {
      const x = i % S;
      if (x > 0) edge(i - 1);
      if (x < S - 1) edge(i + 1);
      edge(i - S);
      edge(i + S);
    }
    for (const i of list) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of list) layer[i] = "";
    pool.push(layer);
  }
  // 輪郭線をつけない光や湯気の点
  function fx(x, y, c) {
    post.push([Math.round(x) + OX, Math.round(y) + OY, c]);
  }
  function spark(x, y, r, c, core = "#ffffff") {
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }

  function scene(t) {
    // 橙の電池に緑の葉が芽を出して巻きつき、区切りが呼吸する
    const br = (1 - Math.cos(t / 24 * TAU)) / 2;
    const grow = (1 - Math.cos(t / 48 * TAU)) / 2;
    const OR = ["#a84808", "#d86810", "#fc8c1c", "#ffc468"];
    const LF = ["#14601c", "#229030", "#48c444", "#b4f478"];
    part(() => box(27, 3, 14, 7, ["#70788c", "#98a0b4", "#c8d0e0", "#ffffff"]));
    part(() => {
      box(17, 9, 34, 54, OR);
      rect(19, 8, 30, 2, "#ffa838");
      rect(19, 62, 30, 2, "#a84808");
    });
    part(() => rect(22, 13, 24, 44, "#241828"), "#7a2c04");
    // 残量の区切り
    for (let i = 0; i < 4; i++) {
      const y = 47 - i * 10.6;
      const lv = (1 - Math.cos(t / 24 * TAU - i * 0.7)) / 2;
      const on = i < 2;
      const c = on ? (lv > 0.66 ? ["#e87010", "#ff9820", "#ffc038", "#fff4b0"] : lv > 0.33 ? ["#d86408", "#ff8814", "#ffac28", "#ffe490"] : ["#c05008", "#e86c10", "#ff8c1c", "#ffc870"])
        : (i === 2 && br > 0.55 ? ["#6c3818", "#8c4c20", "#ac6028", "#d88c44"] : ["#342430", "#40303c", "#4c3844", "#6c545c"]);
      box(24, Math.round(y), 20, 8, c);
    }
    function leaf(x, y, a, len) {
      if (len < 2) return;
      const ux = Math.cos(a), uy = Math.sin(a);
      const P = (u, v) => [x + ux * u * len - uy * v * len, y + uy * u * len + ux * v * len];
      part(() => {
        poly([P(0, 0), P(0.3, -0.36), P(0.7, -0.32), P(1, 0), P(0.7, 0.32), P(0.3, 0.36)], LF);
        trail([P(0, 0), P(0.75, 0)], 1, "#b4f478");
      }, "#0c3814");
    }
    // つる
    const vine = (pts) => part(() => {
      trail(pts, 2.4, "#32a434");
      trail(pts.map(p => [p[0], p[1] - 0.6]), 1, "#8ce45c");
    }, "#0c3814");
    vine([[13, 63], [11, 55], [20, 58], [40, 57], [52, 52]]);
    vine([[52, 52], [55, 42], [50, 36], [42, 35], [24, 35], [15, 32]]);
    vine([[15, 32], [13, 23], [16, 14], [23, 10]]);
    vine([[50, 36], [53, 26], [52, 14]]);
    const br2 = Math.sin(t / 24 * TAU) * 0.12;
    leaf(12, 57, -2.5 + br2, 10);
    leaf(13, 63, 0.1 - br2, 10);
    leaf(54, 45, 0.5 + br2, 11);
    leaf(30, 58, 1.0 - br2, 8);
    leaf(14, 27, 3.5 + br2, 10);
    leaf(53, 27, 0.7 - br2, 8);
    leaf(52, 14, -0.9 + br2, 5 + grow * 7);
    leaf(52, 14, 0.4 - br2, 4 + grow * 6);
    leaf(17, 13, -2.3 + br2, 4 + grow * 4);
    for (const [x, y, i] of [[9, 14, 0], [61, 27, 1], [59, 58, 2]]) {
      const p = (t + i * 8) % 24;
      if (p < 12) spark(x, y, p < 3 || p > 8 ? 1 : 3, "#ffd048");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, c) => {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    };
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (g[i]) set(i, g[i]);
      else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) set(i, K);
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return battery_saver_16bit;
}
]);
