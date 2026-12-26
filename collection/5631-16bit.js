window.pixelBatch("5631-16bit",[
function(){
const uv_dish_sterilizer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 0, OY = 0;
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
    // ガラス扉が閉じると青紫の光が満ち、星がきらめく
    const open = t < 6 ? 1 : t < 12 ? 1 - (t - 5) / 7 : t < 40 ? 0 : (t - 39) / 9;
    const lit = t >= 13 && t < 40;
    const pulse = lit && Math.floor(t / 4) % 2 === 0;
    const bg = lit ? (pulse ? "#8a5cf0" : "#7248dc") : "#54607c";
    const bg2 = lit ? (pulse ? "#b48cff" : "#9c74f4") : "#6c7a98";
    part(() => {
      rect(13, 60, 7, 3, "#5a6078");
      rect(48, 60, 7, 3, "#5a6078");
    });
    part(() => {
      box(9, 7, 50, 53, ["#8c94ac", "#bcc4d8", "#e4e9f4", "#ffffff"]);
    });
    part(() => {
      rect(13, 12, 42, 37, bg);
      rect(15, 14, 38, 11, bg2);
      rect(15, 32, 38, 12, bg2);
      rect(17, 12, 34, 2, lit ? "#f0e0ff" : "#8c98b4");
      rect(13, 29, 42, 2, "#d0d8e8");
      rect(13, 46, 42, 2, "#d0d8e8");
      for (let x = 16; x < 54; x += 4) { put(x, 31, "#a0a8c0"); put(x, 48, "#a0a8c0"); }
    });
    const china = lit ? ["#8880c8", "#c0b8f0", "#e8e4ff", "#ffffff"] : ["#9ca4bc", "#ccd4e4", "#eef0f8", "#ffffff"];
    for (const x of [20, 27, 34]) {
      part(() => {
        ell(x, 22, 3.8, 7, china);
        ell(x + 0.6, 22, 1.6, 4, lit ? "#b4a8ec" : "#c4ccdc");
        seg(x - 2, 19, x - 2, 25, 1, "#5878e0");
      });
    }
    for (const [x, c] of [[41, "#f06858"], [49, "#38b8a8"]]) {
      part(() => {
        ring(x + 3, 23, 3, 3, 1.4, c);
        box(x - 3, 19, 7, 10, ["#8890b0", c, c, "#ffffff"]);
        rect(x - 3, 19, 7, 2, "#f4f8ff");
      });
    }
    for (const x of [20, 31]) {
      part(() => {
        poly([[x - 5, 37], [x + 6, 37], [x + 4, 45], [x - 3, 45]], china);
        seg(x - 3, 40, x + 4, 40, 1, "#e87858");
      });
    }
    part(() => {
      poly([[40, 34], [50, 34], [48, 45], [42, 45]], ["#6890c8", "#a8d8f0", "#d0f0ff", "#ffffff"]);
    });
    // 操作部
    part(() => box(13, 51, 42, 7, ["#60687c", "#8890a8", "#a8b0c4", "#d0d8e8"]));
    part(() => ell(20, 54, 2, 2, lit ? "#60ffe0" : "#386860"));
    part(() => ell(27, 54, 2, 2, lit ? "#c8a0ff" : "#584878"));
    part(() => rect(38, 53, 13, 3, "#30384c"));
    if (lit) rect(39, 54, Math.min(11, Math.floor((t - 13) / 2.4) + 1), 1, "#80f0ff");
    // ガラス扉（左の蝶番で開閉）
    const w = Math.round(44 - open * 39);
    const sk = Math.round(open * 4);
    part(() => {
      const x0 = 12, x1 = 12 + w;
      seg(x0, 11, x1, 11 - sk, 2, "#dce4f4");
      seg(x0, 49, x1, 49 + sk, 2, "#aab2cc");
      seg(x0, 11, x0, 49, 2, "#dce4f4");
      seg(x1, 11 - sk, x1, 49 + sk, 2, "#aab2cc");
    });
    const hx = 12 + w - 3;
    if (w > 10) part(() => rect(hx, 24, 2, 12, "#f8fbff"));
    const gl = lit ? "#e8d8ff" : "#d8f0ff";
    for (let k = 0; k < Math.round(w / 4); k++) {
      fx(15 + k, 27 - k, gl);
      if (k < 7) fx(18 + k, 45 - k, gl);
    }
    if (lit) {
      [[18, 17], [46, 16], [33, 35], [50, 41], [17, 43], [37, 19]].forEach(([x, y], i) => {
        const p = (t + i * 5) % 12;
        if (p < 8) spark(x, y, p < 2 || p > 5 ? 1 : 3, i % 2 ? "#e0c8ff" : "#a8e8ff");
      });
      for (let k = 0; k < 6; k++) {
        fx(5, 14 + k * 7 + (t % 4), "#a878ff");
        fx(63, 14 + k * 7 + ((t + 2) % 4), "#a878ff");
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
return uv_dish_sterilizer_16bit;
},
function(){
const water_brush_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 4, OY = -2;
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
    // 胴を押すと穂先から水がにじみ、色の輪がふわっと広がる
    const sq = t >= 10 && t < 30 ? Math.sin((t - 10) / 20 * Math.PI) : 0;
    // 紙の上の色の輪
    part(() => {
      ell(27, 55, 23, 8, "#f8f4e8");
      ell(27, 54, 21, 6.5, "#fffdf6");
    }, "#8a7a78");
    const q = (t - 16 + 48) % 48;
    for (const [d, col] of [[0, "#48b8f0"], [7, "#f078b0"], [14, "#a880f0"]]) {
      const a = q - d;
      if (a >= 0 && a < 24) {
        const r = 4 + a * 0.65;
        ring(19, 55, r, r * 0.32, a < 14 ? 2.2 : 1.1, col);
      }
    }
    ell(19, 55, 4 + sq * 2, 1.6 + sq * 0.6, "#48b8f0");
    // 軸の向きに沿った座標（穂先→尻）
    const tx = 17, ty = 50, ux = 0.69, uy = -0.724, nx = -uy, ny = ux;
    const P = (u, v) => [tx + ux * u + nx * v, ty + uy * u + ny * v];
    part(() => {
      poly([P(0, 0), P(5, -3.2), P(10, -3.5), P(13, -2.5), P(13, 2.5), P(10, 3.5), P(5, 3)], ["#24182c", "#40304c", "#5c4868", "#9880a8"]);
      trail([P(3, -1), P(11, -1.6)], 1, "#b8a0cc");
      trail([P(0, 0), P(4, -0.4)], 1.4, "#48b8f0");
    });
    part(() => {
      poly([P(12, -3.5), P(20, -4.5), P(20, 4.5), P(12, 3.5)], ["#2858a0", "#3878c8", "#58a0e8", "#c0e4ff"]);
    });
    const half = 6 - sq * 2;
    part(() => {
      poly([P(20, -5.5), P(25, -5.5), P(31, -half), P(37, -5.8), P(46, -5.8), P(46, 5.8), P(37, 5.8), P(31, half), P(25, 5.5), P(20, 5.5)], ["#8cb4d0", "#bcdcec", "#def2fa", "#ffffff"]);
      poly([P(22, -3), P(26, -3), P(31, -half + 2.6), P(37, -3.3), P(43, -3.3), P(43, 3.3), P(37, 3.3), P(31, half - 2.6), P(26, 3), P(22, 3)], "#6cc8f4");
      trail([P(23, 1.6), P(31, half - 3.6), P(42, 1.8)], 1.2, "#3c9cdc");
      trail([P(24, -3.6), P(31, -half + 1.8), P(43, -3.8)], 1, "#ffffff");
      for (let k = 0; k < 3; k++) {
        const u = 24 + ((t / 3 + k * 7) % 18);
        const p = P(u, Math.sin(u + k) * 1.4);
        put(p[0], p[1], "#e4f8ff");
      }
    });
    part(() => {
      poly([P(46, -5), P(53, -4.5), P(56, -2), P(56, 2), P(53, 4.5), P(46, 5)], ["#2858a0", "#3878c8", "#58a0e8", "#c0e4ff"]);
      trail([P(48, -4.6), P(48, 4.6)], 1, "#2858a0");
    });
    if (sq > 0.1) {
      const dy = ((t - 10) % 8) * 0.7;
      part(() => ell(14, 47 + dy, 1.8, 2.4, "#80d8ff"), "#2868a8");
      for (const u of [29, 34]) {
        const a = P(u, -9.5 + sq * 1.5), b = P(u, -12.5 + sq * 1.5);
        seg(a[0], a[1], b[0], b[1], 1, "#f08848");
        const c = P(u, 9.5 - sq * 1.5), d = P(u, 12.5 - sq * 1.5);
        seg(c[0], c[1], d[0], d[1], 1, "#f08848");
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
return water_brush_16bit;
},
function(){
const rail_switch_lever_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 2, OY = 2;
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
    // てこを倒すと細いレールの先がかちりと横へ切り替わる
    const k = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 32) / 8 : 0;
    const sw = Math.round(k * 5);
    const clack = (t >= 18 && t < 23) || (t >= 40 && t < 45);
    part(() => {
      poly([[10, 25], [36, 25], [55, 43], [64, 58], [58, 64], [7, 64], [4, 57]], ["#5a5460", "#726c78", "#8c8690", "#b8b0b8"]);
      for (let i = 0; i < 130; i++) {
        const x = 5 + (i * 37) % 56, y = 30 + (i * 23) % 33;
        if (g[(y + OY) * S + x + OX]) {
          put(x, y, i % 3 ? "#b4aeb8" : "#4c4652");
          put(x + 1, y, "#99929c");
        }
      }
    });
    for (let i = 0; i < 4; i++) {
      const y = 29 + i * 9 + Math.floor(i / 2) * 2;
      part(() => box(9 - i, y, 28 + i * 3, 4, ["#4a2814", "#744420", "#9a6434", "#c8945c"]));
    }
    const rail = (x0, y0, x1, y1) => {
      part(() => {
        seg(x0, y0, x1, y1, 2.6, "#b8c4dc");
        seg(x0 - 0.6, y0, x1 - 0.6, y1, 1, "#ffffff");
      });
    };
    rail(15, 25, 8, 62);
    rail(30, 25, 38, 62);
    rail(19 + sw, 25, 17, 61);
    rail(25 + sw, 25, 28, 61);
    // 連結棒
    part(() => {
      seg(24 + sw, 37, 48, 49 - 0, 2.4, "#70788c");
      seg(24 + sw, 36, 48, 48, 1, "#c8d0e0");
      ell(24 + sw, 37, 2, 2, "#c8d0e0");
    });
    // 台座
    part(() => {
      box(40, 50, 22, 9, ["#2c2c38", "#484858", "#646478", "#9c9cb0"]);
      box(45, 45, 12, 7, ["#2c2c38", "#484858", "#646478", "#9c9cb0"]);
      for (const x of [43, 58]) { put(x, 54, "#e8e8f0"); put(x + 1, 55, "#20202c"); }
    });
    const a = -0.5 + k * 1.0 + (clack ? (t % 2 ? 0.05 : -0.03) : 0);
    const px = 49, py = 47, ux = Math.sin(a), uy = -Math.cos(a);
    part(() => {
      seg(px, py, px + ux * 26, py + uy * 26, 4, "#585c70");
      seg(px - 1, py, px + ux * 26 - 1, py + uy * 26, 1.2, "#c8d0e4");
    });
    part(() => {
      seg(px + ux * 26, py + uy * 26, px + ux * 32, py + uy * 32, 4.4, "#d83c30");
      seg(px + ux * 27 - 1, py + uy * 27, px + ux * 31 - 1, py + uy * 31, 1, "#ff9a80");
    });
    const wx = px + ux * 14, wy = py + uy * 14;
    part(() => {
      ell(wx, wy, 8, 8, ["#1c1c28", "#383848", "#54546c", "#80809c", "#d0d4ec"]);
      ell(wx, wy, 3, 3, ["#8a5412", "#e0a020", "#ffd23c", "#fff09a"]);
    });
    part(() => ell(px, py, 3, 3, ["#484858", "#8890a4", "#c8d0e0", "#ffffff"]));
    if (clack) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 0.2]]) {
        seg(25 + sw + dx * 4, 26 + dy * 4, 25 + sw + dx * 8, 26 + dy * 8, 1, "#ffcb3d");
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
return rail_switch_lever_16bit;
},
function(){
const konaki_jiji_16bit = (() => {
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
    // 泣き声の波を出しながら、石のように重く灰色に沈む
    const stone = t < 24 ? 0 : t < 30 ? (t - 24) / 6 : t < 42 ? 1 : 1 - (t - 41) / 7;
    const sink = Math.round(stone * 4);
    const cry = t < 24;
    const b = cry ? (Math.floor(t / 3) % 2) : 0;
    const oy = sink - b;
    // 蓑
    part(() => {
      poly([[22, 31 + oy], [46, 31 + oy], [55, 48 + oy], [57, 56], [52, 53], [49, 59], [44, 54], [39, 60], [34, 55], [29, 60], [24, 54], [19, 59], [16, 53], [11, 56], [13, 48 + oy]], ["#6a4418", "#96682a", "#c49440", "#ecc460"]);
      for (let i = 0; i < 17; i++) {
        const x = 16 + i * 2.3;
        seg(34 + (x - 34) * 0.45, 37 + oy + (i % 3) * 2, x, 52 + (i % 4) * 1.5, 1, i % 2 ? "#8a5c20" : "#f4d478");
      }
      seg(19, 41 + oy, 49, 41 + oy, 2, "#7a4c1c");
    }, "#3a2008");
    // 足
    part(() => {
      for (const x of [25, 43]) ell(x, 59, 5, 2.8, ["#a86a50", "#d89470", "#f0b890", "#ffd8b8"]);
    });
    // 耳と頭
    const SK = ["#b8705a", "#e09c7c", "#f8c4a0", "#ffdec0", "#fff0dc"];
    part(() => {
      ell(16.5, 24 + oy, 4, 5, SK);
      ell(51.5, 24 + oy, 4, 5, SK);
    });
    part(() => ell(34, 22 + oy, 17, 15, SK));
    // 白髪
    part(() => {
      for (const s of [-1, 1]) {
        poly([[34 + s * 14, 14 + oy], [34 + s * 20, 16 + oy], [34 + s * 17, 19 + oy], [34 + s * 21, 22 + oy], [34 + s * 16, 22 + oy], [34 + s * 14, 20 + oy]], "#f4f4f8");
      }
      trail([[34, 8 + oy], [33, 4 + oy], [36, 3 + oy], [38, 5 + oy]], 1.2, "#e8e8f4");
    });
    // しわ
    for (const y of [11, 14]) trail([[28, y + 1 + oy], [31, y + oy], [37, y + oy], [40, y + 1 + oy]], 1, "#c88468");
    for (const s of [-1, 1]) {
      // 眉
      part(() => seg(34 + s * 3, 17 + oy, 34 + s * 12, 20 + oy, 2.4, "#ffffff"), "#a06858");
      const ex = 34 + s * 7;
      if (cry) {
        trail([[ex - s * 3, 24 + oy], [ex + s * 2, 22 + oy]], 1.2, K);
        trail([[ex - s * 3, 24 + oy], [ex + s * 2, 25 + oy]], 1.2, K);
      } else {
        trail([[ex - 3, 23 + oy], [ex, 24 + oy], [ex + 3, 23 + oy]], 1.4, K);
      }
      ell(34 + s * 11, 28 + oy, 2.6, 1.5, "#f8908a");
      trail([[34 + s * 14, 23 + oy], [34 + s * 12, 24 + oy]], 1, "#c88468");
    }
    ell(34, 25.5 + oy, 2.6, 2.2, ["#c07860", "#e8a888", "#ffd0b0", "#fff0dc"]);
    if (cry) {
      part(() => {
        ell(34, 32 + oy, 5.5, 3.6 + b, "#7a1828");
        ell(34, 34 + oy + b, 3.4, 1.6, "#f06070");
        rect(32, 29 + oy - b, 2, 2, "#ffffff");
      });
      for (const s of [-1, 1]) {
        const d = (t + (s > 0 ? 3 : 0)) % 8;
        part(() => {
          seg(34 + s * 9, 25 + oy, 34 + s * 12, 30 + oy, 1.6, "#80d0ff");
          ell(34 + s * (13 + d * 0.5), 31 + oy + d, 1.6, 2, "#80d0ff");
        }, "#2868a8");
      }
    } else {
      part(() => trail([[29, 33 + oy], [32, 31 + oy], [36, 31 + oy], [39, 33 + oy]], 1.6, "#7a1828"), "#a86050");
    }
    // 手
    part(() => {
      for (const s of [-1, 1]) {
        ell(34 + s * 10, 38 + oy, 4, 3.4, SK);
        trail([[34 + s * 10, 39 + oy], [34 + s * 7, 40 + oy]], 1, "#c07860");
      }
    });
    // 石化の灰色
    if (stone > 0) {
      const level = 62 - stone * 62;
      for (let i = 0; i < S * S; i++) {
        const c = g[i];
        if (!c || c === K || Math.floor(i / S) - OY < level) continue;
        const n = parseInt(c.slice(1), 16);
        const v = ((n >> 16) * 3 + ((n >> 8) & 255) * 5 + (n & 255) * 2) / 10;
        const q = v > 215 ? "#d4d6dc" : v > 170 ? "#aeb0ba" : v > 125 ? "#888a96" : v > 80 ? "#646674" : "#444654";
        g[i] = q;
      }
    }
    // 地面
    part(() => {
      box(7, 61, 54, 4, ["#4a3828", "#6c5438", "#8c7048", "#b49868"]);
    });
    if (stone > 0.6) {
      for (const s of [-1, 1]) {
        trail([[34 + s * 16, 61], [34 + s * 19, 63], [34 + s * 22, 62], [34 + s * 25, 64]], 1, K);
        const r = (t % 6);
        ell(34 + s * (25 + r * 0.4), 58 - r, 1.6, 1.4, "#a8a0a0");
      }
      trail([[41, 9 + oy], [38, 13 + oy], [41, 16 + oy]], 1, "#444654");
    }
    if (cry) {
      for (let k = 0; k < 2; k++) {
        const p = (t + k * 4) % 8;
        for (const s of [-1, 1]) {
          const r = 22 + p + k * 3;
          for (let a = -0.45; a <= 0.45; a += 0.04) fx(34 + s * Math.cos(a) * Math.min(r, 30), 27 + Math.sin(a) * r * 0.8, k ? "#b090f0" : "#8060d0");
        }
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
return konaki_jiji_16bit;
},
function(){
const butcher_shopkeeper_16bit = (() => {
  const S = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 3, OY = 5;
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
    // 包丁を手に、包み紙の肉を差し出してにっこり
    const bob = Math.round(Math.sin(t / 24 * TAU) * 0.8);
    const give = Math.round((1 - Math.cos(t / 48 * TAU)) * 1.6);
    const SK = ["#b86a50", "#e29474", "#f8bc94", "#ffdcba", "#fff0dc"];
    const WH = ["#98a4c0", "#c8d2e4", "#eef2fa", "#ffffff"];
    part(() => {
      box(24, 55, 8, 8, ["#1c2440", "#2c3860", "#404e80", "#6878ac"]);
      box(37, 55, 8, 8, ["#1c2440", "#2c3860", "#404e80", "#6878ac"]);
    });
    part(() => {
      box(21, 61, 12, 4, ["#2c1810", "#4a2c1c", "#6c442c", "#9c6c48"]);
      box(36, 61, 12, 4, ["#2c1810", "#4a2c1c", "#6c442c", "#9c6c48"]);
    });
    part(() => {
      poly([[23, 34 + bob], [46, 34 + bob], [50, 56], [19, 56]], WH);
    });
    part(() => {
      poly([[27, 37 + bob], [42, 37 + bob], [42, 43 + bob], [48, 44], [46, 57], [23, 57], [21, 44], [27, 43 + bob]], "#f4f0ec");
      for (let y = 36; y < 58; y++) {
        for (let x = 22; x < 48; x++) {
          if ((x + 1) % 6 < 3 && g[(y + OY) * S + x + OX]) put(x, y, "#3458a8");
        }
      }
      seg(22, 45, 47, 45, 2, "#203470");
    });
    // 首ひも
    trail([[29, 33 + bob], [30, 37 + bob]], 1.4, "#203470");
    trail([[40, 33 + bob], [39, 37 + bob]], 1.4, "#203470");
    // 包丁の手
    part(() => {
      seg(23, 39 + bob, 15, 41 + bob, 7, "#eef2fa");
      seg(22, 41 + bob, 16, 43 + bob, 2, "#c8d2e4");
    });
    part(() => {
      poly([[5, 16 + bob], [17, 16 + bob], [17, 34 + bob], [8, 34 + bob], [5, 30 + bob]], ["#5c6884", "#98a4bc", "#c8d2e4", "#ffffff"]);
      ell(8.5, 20 + bob, 1.4, 1.4, "#3c4664");
      seg(7, 26 + bob, 7, 31 + bob, 1, "#ffffff");
    });
    part(() => box(12, 34 + bob, 5, 11, ["#4a2410", "#70401c", "#98602c", "#c88c4c"]));
    part(() => ell(14.5, 40 + bob, 4, 3.6, SK));
    // 頭
    part(() => ell(34, 24 + bob, 13, 12, SK));
    part(() => {
      ell(21, 25 + bob, 2.4, 3, SK);
      ell(47, 25 + bob, 2.4, 3, SK);
    });
    part(() => {
      poly([[21, 18 + bob], [47, 18 + bob], [47, 23 + bob], [44, 19 + bob], [24, 19 + bob], [21, 23 + bob]], ["#2c1408", "#4c2810", "#6c3c18", "#9c6030"]);
    });
    part(() => {
      ell(27, 11 + bob, 7, 6, WH);
      ell(41, 11 + bob, 7, 6, WH);
      ell(34, 9.5 + bob, 9, 6.5, WH);
      box(22, 12 + bob, 25, 7, WH);
      seg(23, 15 + bob, 45, 15 + bob, 1, "#3458a8");
    });
    const smile = t % 48 >= 16 && t % 48 < 40;
    for (const s of [-1, 1]) {
      const ex = 34 + s * 5;
      trail([[ex - 3, 22 + bob], [ex + 2, 21 + bob]], 1, "#4c2810");
      if (smile) trail([[ex - 2, 26 + bob], [ex, 24 + bob], [ex + 2, 26 + bob]], 1, K);
      else {
        rect(ex - 1, 23 + bob, 3, 4, K);
        put(ex - 1, 23 + bob, "#ffffff");
      }
      ell(34 + s * 9, 28 + bob, 2.4, 1.4, "#f88880");
    }
    part(() => {
      poly([[29, 29 + bob], [40, 29 + bob], [37, 33 + bob], [32, 33 + bob]], "#8a1c28");
      rect(31, 29 + bob, 8, 1, "#ffffff");
      rect(33, 32 + bob, 3, 1, "#f87080");
    }, "#8a3c30");
    // 差し出す肉
    const mx = give, my = bob + give;
    part(() => {
      seg(46, 39 + bob, 50 + mx, 45 + my, 7, "#eef2fa");
    });
    part(() => {
      poly([[41 + mx, 38 + my], [60 + mx, 36 + my], [63 + mx, 47 + my], [45 + mx, 50 + my]], ["#9c7444", "#c8a064", "#e8c88c", "#fff0c4"]);
      poly([[44 + mx, 39 + my], [56 + mx, 37 + my], [59 + mx, 44 + my], [48 + mx, 46 + my]], ["#8a1830", "#b82840", "#e04458", "#ff8c94"]);
      trail([[47 + mx, 41 + my], [51 + mx, 42 + my], [55 + mx, 40 + my]], 1.2, "#ffe8e0");
      trail([[50 + mx, 45 + my], [54 + mx, 43 + my]], 1, "#ffe8e0");
    });
    part(() => ell(49 + mx, 49 + my, 4.6, 3.6, SK));
    if (t % 24 < 6) spark(8, 18 + bob, t % 24 < 2 || t % 24 > 3 ? 1 : 3, "#fff09a");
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
return butcher_shopkeeper_16bit;
},
function(){
const body_temp_gauge_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 0, OY = 0;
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
    // 雪と太陽の間を針が揺れ、端で青や赤に点滅する
    const s = Math.sin(t / 48 * TAU);
    const v = Math.max(-1, Math.min(1, s * 1.15));
    const cold = v <= -0.98, hot = v >= 0.98;
    const blink = Math.floor(t / 3) % 2 === 0;
    const edge = cold && blink ? "#40a8ff" : hot && blink ? "#ff4838" : "#8890b0";
    const edgeHi = cold && blink ? "#c0ecff" : hot && blink ? "#ffc0a0" : "#d8dcf0";
    part(() => {
      box(6, 18, 60, 37, [edge, edge, edge, edgeHi]);
      rect(9, 21, 54, 31, "#28284c");
      rect(10, 22, 52, 1, "#404470");
    });
    // 目盛りの帯
    const cols = [["#1c50c0", "#3480f0", "#90c8ff"], ["#1890b0", "#30c8e0", "#a8f4f8"], ["#1c9050", "#38c868", "#b0f8a8"], ["#c08010", "#f8b820", "#fff098"], ["#b82020", "#f04830", "#ffa888"]];
    part(() => {
      for (let i = 0; i < 10; i++) {
        const c = cols[i >> 1];
        const x = 11 + i * 5;
        rect(x, 39, 5, 8, c[1]);
        rect(x, 39, 5, 2, c[2]);
        rect(x, 45, 5, 2, c[0]);
        rect(x + 4, 39, 1, 8, "#28284c");
      }
    });
    for (let i = 0; i <= 10; i++) rect(11 + i * 5 - (i === 10 ? 1 : 0), 48, 1, i % 5 === 0 ? 3 : 2, "#c0c4e0");
    // 雪の結晶
    const sc = cold && blink ? "#ffffff" : "#90d8ff";
    part(() => {
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + TAU / 4;
        const ex = 18 + Math.cos(a) * 8, ey = 29 + Math.sin(a) * 8;
        seg(18, 29, ex, ey, 1.4, sc);
        const mx = 18 + Math.cos(a) * 5, my = 29 + Math.sin(a) * 5;
        for (const d of [-0.8, 0.8]) seg(mx, my, mx + Math.cos(a + d) * 2.8, my + Math.sin(a + d) * 2.8, 1, sc);
      }
      ell(18, 29, 1.6, 1.6, "#ffffff");
    }, "#1c50a0");
    // 太陽
    const ray = Math.floor(t / 6) % 2;
    part(() => {
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + ray * TAU / 16;
        seg(54 + Math.cos(a) * 6.5, 29 + Math.sin(a) * 6.5, 54 + Math.cos(a) * 8.5, 29 + Math.sin(a) * 8.5, 1.6, "#ffa828");
      }
      ell(54, 29, 4.8, 4.8, hot && blink ? ["#e03018", "#ff6830", "#ffa050", "#fff0b0"] : ["#d86010", "#ffa020", "#ffd840", "#fff8b0"]);
    }, "#8a2810");
    // 針
    const nx = Math.round(36 + v * 23);
    part(() => {
      poly([[nx - 5, 31], [nx + 6, 31], [nx + 1, 39], [nx, 39]], ["#98a0b8", "#d0d6e8", "#f4f6ff", "#ffffff"]);
      seg(nx, 38, nx, 48, 2, "#ffffff");
    });
    // 台座とランプ
    part(() => box(25, 55, 22, 5, ["#585c80", "#7c80a4", "#a4a8c8", "#dce0f4"]));
    part(() => ell(24, 14, 3.4, 3.4, cold && blink ? ["#1c70d0", "#40a8ff", "#90d8ff", "#ffffff"] : ["#182850", "#243c70", "#34549c", "#7890c8"]));
    part(() => ell(48, 14, 3.4, 3.4, hot && blink ? ["#c02018", "#ff4838", "#ff9070", "#ffffff"] : ["#401820", "#642830", "#8c3c44", "#c07880"]));
    if (cold && blink) for (const [x, y] of [[8, 12], [15, 8], [10, 60]]) spark(x, y, 2, "#90d8ff");
    if (hot && blink) for (const [x, y] of [[64, 12], [57, 8], [62, 60]]) spark(x, y, 2, "#ff8060");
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
return body_temp_gauge_16bit;
},
function(){
const mizugumo_16bit = (() => {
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
    // 木の輪の浮き板二枚。紐が揺れ、水面に交互の波紋
    part(() => {
      ell(34, 38, 31, 24, "#3a8cc8");
      ell(34, 37, 29, 22, "#48a4d8");
      ell(31, 33, 22, 15, "#5cb8e4");
    }, "#1c4878");
    for (let i = 0; i < 9; i++) {
      const x = 10 + (i * 29) % 46, y = 19 + (i * 17) % 38;
      const d = Math.round(Math.sin(t / 24 * TAU + i) * 2);
      seg(x + d, y, x + d + 5, y, 1, "#98e0f8");
    }
    const WD = ["#6a3814", "#9a5a22", "#c88434", "#f0b458"];
    function float(cx, cy, phase) {
      const p = (t + phase) % 48;
      const press = p < 24 ? Math.sin(p / 24 * Math.PI) : 0;
      const y = cy + Math.round(press * 2) - 1;
      for (let k = 0; k < 2; k++) {
        const a = (p + k * 8) % 24;
        if (p < 36) {
          const rx = 16 + a * 0.45, ry = 10 + a * 0.3;
          area(cx - rx, cy - ry, cx + rx, cy + ry, (x, yy) => {
            const u = (x - cx) / rx, v = (yy - cy - 2) / ry, d = u * u + v * v;
            if (d > 1.05 || d < 0.87 || x < 6 || x > 62 || yy > 58) return null;
            return a < 14 ? "#e4f8ff" : "#98e0f8";
          });
        }
      }
      part(() => {
        ell(cx, y + 3, 15, 9.5, "#6a3814");
        ell(cx, y, 15, 9.5, WD);
        ell(cx, y, 9.5, 5.4, "#2c6898");
        ring(cx, y, 12.6, 7.8, 1, "#8a4c1c");
        for (let i = 0; i < 8; i++) {
          const a = i * TAU / 8 + 0.2;
          seg(cx + Math.cos(a) * 10, y + Math.sin(a) * 6, cx + Math.cos(a) * 14.5, y + Math.sin(a) * 9, 1.6, "#5a2c10");
        }
      });
      const sway = Math.round(Math.sin(t / 12 * TAU + phase) * 1.4);
      part(() => {
        box(cx - 5, y - 2, 11, 5, WD);
      });
      part(() => {
        trail([[cx - 12, y - 3], [cx - 3 + sway, y - 6], [cx + 1, y]], 1.6, "#f4ecd0");
        trail([[cx + 12, y - 3], [cx + 4 + sway, y - 6], [cx, y]], 1.6, "#f4ecd0");
        trail([[cx - 10, y + 5], [cx, y]], 1.6, "#d8c8a0");
        trail([[cx + 10, y + 5], [cx, y]], 1.6, "#d8c8a0");
        ell(cx + 0.5, y, 2, 1.8, "#e03838");
        trail([[cx, y + 1], [cx - 2 + sway, y + 6]], 1, "#e03838");
      });
    }
    float(23, 29, 0);
    float(44, 46, 24);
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
return mizugumo_16bit;
},
function(){
const tonometer_puff_16bit = (() => {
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
    // 緑の目印が点滅し、小さな空気がぷしゅっと出て輪が広がる
    const CREAM = ["#8890a8", "#b8c0d4", "#e2e8f2", "#ffffff"];
    const BLUE = ["#1c3c68", "#2c5c94", "#4484c0", "#90c4ec"];
    const puff = t >= 20 && t < 40 ? t - 20 : -1;
    const kick = puff >= 0 && puff < 4 ? 1 : 0;
    // 台
    part(() => box(2, 59, 64, 7, ["#3c4460", "#58627e", "#78849e", "#b0bcd4"]));
    // あご台の支柱
    part(() => {
      box(4, 8, 4, 52, CREAM);
      box(20, 8, 4, 52, CREAM);
      box(4, 6, 20, 5, BLUE);
    });
    part(() => box(6, 11, 16, 4, ["#205868", "#308090", "#48a8b0", "#a0e4e0"]));
    part(() => {
      poly([[4, 42], [8, 46], [20, 46], [24, 42], [23, 50], [18, 52], [10, 52], [5, 50]], BLUE);
      seg(9, 46, 19, 46, 1.6, "#ffffff");
    });
    // 本体
    part(() => box(46, 46, 9, 14, CREAM));
    part(() => {
      poly([[40 + kick, 14], [59 + kick, 13], [64 + kick, 19], [64 + kick, 42], [59 + kick, 48], [40 + kick, 46]], CREAM);
      box(52 + kick, 19, 9, 13, ["#182840", "#243c60", "#34547c", "#6890b8"]);
      const h = 2 + Math.floor(t / 4) % 5;
      seg(54 + kick, 25, 56 + kick, 25 - h % 4, 1, "#60ffc0");
      seg(56 + kick, 25 - h % 4, 59 + kick, 25, 1, "#60ffc0");
      ell(55 + kick, 39, 2.2, 2.2, "#ff6058");
      ell(61 + kick, 39, 1.6, 1.6, "#ffd040");
    });
    // レンズ
    part(() => ell(40 + kick, 28, 7, 14, ["#30384c", "#505c78", "#7884a0", "#b4c0d8"]));
    part(() => {
      ell(39 + kick, 28, 4.6, 10, ["#0c2038", "#14385c", "#1c5484", "#58a8d8"]);
      seg(37 + kick, 21, 37 + kick, 25, 1.4, "#e0f8ff");
    });
    // 緑の目印
    const on = Math.floor(t / 6) % 2 === 0;
    part(() => ell(39 + kick, 29, 2.2, 2.6, on ? "#60ff70" : "#208848"), "#0c2038");
    if (on) spark(39 + kick, 29, 3, "#a0ffa0", "#f0fff0");
    // 噴射ノズル
    part(() => {
      box(34 + kick, 40, 8, 5, ["#384058", "#60688a", "#8890b0", "#d0d8ec"]);
    });
    // 空気の輪
    if (puff >= 0) {
      const x = 33 - puff * 0.8, r = 3 + puff * 0.45;
      part(() => {
        ring(x, 40 - puff * 0.35, r * 0.55, r, puff < 12 ? 2 : 1.2, puff < 12 ? "#d8f4ff" : "#a8d8f8");
      }, "#4880b8");
      if (puff < 8) {
        for (const d of [-4, 0, 4]) seg(33 - puff, 42 + d * 0.6, 30 - puff, 42 + d, 1, "#70b8f0");
        part(() => ell(32 - puff, 42, 2.4, 2, "#ffffff"), "#4880b8");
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
return tonometer_puff_16bit;
},
function(){
const fax_machine_16bit = (() => {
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
    // 通信灯が点滅し、絵の描かれた紙がゆっくり出てくる
    const u = (t + 30) % 48;
    const out = u < 36 ? Math.floor(u * 23 / 35) : u < 44 ? 23 : 23 - (u - 43) * 4;
    const len = Math.max(3, Math.min(23, out));
    const IV = ["#9c8864", "#c8b488", "#ecdcb0", "#fff8da"];
    // 紙
    part(() => {
      const top = 27 - len;
      box(28, top, 27, len + 3, ["#b8bcd0", "#e8ecf4", "#fcfcff", "#ffffff"]);
      const art = (x, y, c) => { if (y >= top + 1 && y < 27) put(x, y, c); };
      for (let y = 0; y < 22; y++) {
        for (let x = 0; x < 23; x++) {
          const yy = top + 2 + y, xx = 30 + x;
          const sun = (x - 17) * (x - 17) + (y - 4) * (y - 4) <= 9;
          const hill = y >= 17 - Math.max(0, 6 - Math.abs(x - 16));
          const roof = y >= 6 && y < 11 && Math.abs(x - 7) <= y - 5;
          const house = y >= 11 && y < 17 && Math.abs(x - 7) <= 4;
          const door = house && y >= 13 && Math.abs(x - 7) <= 1;
          if (sun) art(xx, yy, "#ff9828");
          else if (roof) art(xx, yy, "#e04848");
          else if (door) art(xx, yy, "#8a5028");
          else if (house) art(xx, yy, "#f8c860");
          else if (hill && y < 19) art(xx, yy, y < 14 ? "#70c850" : "#389840");
        }
      }
    });
    // 本体
    part(() => {
      poly([[8, 29], [61, 29], [65, 36], [3, 36]], ["#a89470", "#c8b488", "#dccb9c", "#fff8da"]);
      rect(26, 30, 31, 3, "#4c3c2c");
    });
    part(() => {
      box(3, 36, 63, 23, IV);
      rect(5, 54, 59, 1, "#c8b488");
    });
    part(() => {
      box(6, 59, 8, 4, ["#4c3c2c", "#6c5840", "#8c7858", "#b4a078"]);
      box(55, 59, 8, 4, ["#4c3c2c", "#6c5840", "#8c7858", "#b4a078"]);
    });
    // 受話器の置き場と受話器
    part(() => box(7, 29, 16, 27, ["#80704c", "#a89470", "#c8b488", "#ecdcb0"]));
    part(() => {
      box(10, 30, 10, 25, IV);
      ell(15, 29, 8, 6, IV);
      ell(15, 54, 8, 6, IV);
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) put(13 + x * 2, 27 + y * 2, "#9c8864");
      seg(17, 36, 17, 48, 1, "#ffffff");
    });
    trail([[8, 57], [5, 59], [9, 61], [5, 63], [13, 64], [17, 61]], 1.4, "#6c5840");
    // 画面とボタン
    part(() => {
      box(27, 39, 20, 8, ["#20483c", "#387060", "#58a080", "#b0f0c0"]);
      for (let k = 0; k < 5; k++) rect(30 + k * 3, 42, 2, 3, k <= Math.floor(t / 4) % 6 ? "#104030" : "#68b890");
    });
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        const press = t % 48 < 10 && (t >> 1) === r * 5 + c;
        part(() => box(27 + c * 4.6, 49 + r * 4, 3, 3, press ? ["#c87818", "#e89828", "#ffc040", "#fff0a0"] : ["#585c70", "#8488a0", "#acb0c8", "#e8ecf8"]), "#6c5840");
      }
    }
    const blink = Math.floor(t / 4) % 2 === 0;
    part(() => box(51, 39, 11, 5, ["#288850", "#38b868", "#58e088", "#c0ffd0"]));
    part(() => ell(53.5, 50, 2.6, 2.6, blink ? "#60ff80" : "#286848"));
    part(() => ell(60, 50, 2.6, 2.6, !blink ? "#ff5848" : "#783030"));
    if (blink) spark(53, 49, 3, "#b0ffc0");
    else spark(60, 49, 2, "#ffb0a0");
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
return fax_machine_16bit;
},
function(){
const captain_cabin_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const OX = 2, OY = 2;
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
    // 船の揺れで海が傾き、吊りランプの光が動く船長室
    const roll = Math.sin(t / 48 * TAU);
    const lx = 34 + Math.round(roll * 5);
    const PLANK = ["#3c1c10", "#5a2c18", "#743c20", "#8c4c28"];
    area(4, 4, 63, 63, (x, y) => {
      if (y >= 46) {
        if ((y - 46) % 6 === 5 || (x + Math.floor((y - 46) / 6) * 13) % 22 === 0) return "#3c1c10";
        return y < 49 ? "#6a3818" : "#8a4c24";
      }
      if (x % 8 === 0) return "#3c1c10";
      return x % 8 === 1 ? "#8c4c28" : "#64301a";
    });
    // 天井の梁
    part(() => box(4, 4, 60, 6, PLANK));
    // 格子の船尾窓と海
    const inWin = (x, y) => x >= 11 && x <= 56 && y <= 37 && y >= 13 + Math.round(Math.pow((x - 33.5) / 22.5, 2) * 5);
    part(() => {
      area(11, 13, 56, 37, (x, y) => {
        if (!inWin(x, y)) return null;
        const horizon = 24 + Math.round(roll * (x - 34) * 0.2);
        if (y < horizon) return y < horizon - 6 ? "#68b0f0" : y < horizon - 2 ? "#9cd0f8" : "#d8f0ff";
        if (y === horizon) return "#e8fcff";
        const w = (x + Math.floor(t / 4) * 2 + y * 5) % 14;
        if (w < 3 && (y - horizon) % 3 === 1) return "#a8e8f0";
        return y - horizon < 4 ? "#3890c8" : y - horizon < 9 ? "#2470a8" : "#185488";
      });
      const cloud = 16 + Math.round(t / 48 * 2);
      for (const [x, y, r] of [[cloud + 4, 18, 3], [cloud + 8, 19, 2.4], [cloud + 30, 17, 2]]) {
        area(x - r, y - r, x + r, y + r, (a, b) => inWin(a, b) && (a - x) * (a - x) + (b - y) * (b - y) * 2 <= r * r ? "#ffffff" : null);
      }
    });
    for (const x of [11, 22, 33, 45, 56]) {
      const top = 13 + Math.round(Math.pow((x - 33.5) / 22.5, 2) * 5);
      seg(x, top, x, 37, 2, "#c8883c");
    }
    seg(11, 28, 56, 28, 1.6, "#c8883c");
    for (let x = 11; x <= 56; x++) {
      const top = 12 + Math.round(Math.pow((x - 33.5) / 22.5, 2) * 5);
      put(x, top, "#f0b860");
      put(x, top + 1, "#a86828");
    }
    part(() => box(9, 37, 50, 4, ["#6a3c18", "#a86828", "#c8883c", "#f8cc78"]));
    // 光のにじむ壁と床
    const lampY = 19 - Math.round(Math.abs(roll) * 1);
    area(8, 41, 60, 46, (x, y) => (x - lx) * (x - lx) + (y - 41) * (y - 41) * 6 < 190 && x % 8 > 1 && (x + y) % 2 === 0 ? "#b06830" : null);
    // 卓の脚
    part(() => {
      box(14, 53, 5, 10, PLANK);
      box(49, 53, 5, 10, PLANK);
    });
    // 地図の卓
    part(() => {
      poly([[13, 44], [55, 44], [61, 53], [7, 53]], ["#5a2c10", "#8a4c1c", "#a86428", "#d89448"]);
      box(7, 53, 55, 4, ["#3c1c08", "#5a2c10", "#7a4018", "#a86428"]);
    });
    part(() => {
      poly([[19, 45], [44, 45], [47, 52], [16, 52]], ["#b89458", "#d8b87c", "#f4dca4", "#fff4cc"]);
      trail([[21, 48], [24, 47], [27, 49], [26, 51]], 1, "#5a9868");
      trail([[34, 46], [38, 48], [36, 50], [41, 51]], 1, "#5a9868");
      trail([[22, 51], [30, 47], [33, 49], [42, 47]], 1, "#d04038");
      put(42, 46, "#d04038"); put(43, 47, "#d04038");
    });
    part(() => {
      ell(52, 49, 4, 3, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]);
      ell(52, 49, 2.2, 1.6, "#eef8ff");
      seg(52, 49, 52 + Math.round(roll * 2), 47, 1, "#d02432");
    });
    // 吊りランプ
    trail([[34, 9], [lx, lampY]], 1, "#d8c088");
    area(lx - 11, lampY - 6, lx + 11, lampY + 14, (x, y) => {
      const d = Math.hypot(x - lx, y - lampY - 4);
      return d > 6.5 && d < 10.5 && (x + y) % 3 === 0 && y % 2 === 0 ? "#ffe490" : null;
    });
    part(() => {
      poly([[lx - 3, lampY], [lx + 4, lampY], [lx + 6, lampY + 3], [lx - 5, lampY + 3]], ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]);
      box(lx - 4, lampY + 3, 9, 8, ["#e88820", "#ffb830", "#ffe060", "#fff8c0"]);
      ell(lx, lampY + 7, 1.6, 2.6 + (t % 6 < 3 ? 0.4 : 0), "#ffffff");
      box(lx - 5, lampY + 11, 11, 3, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]);
    });
    // 柱
    part(() => {
      box(4, 10, 4, 36, PLANK);
      box(60, 10, 4, 36, PLANK);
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
return captain_cabin_16bit;
}
]);
