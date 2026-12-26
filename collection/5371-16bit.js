window.pixelBatch("5371-16bit",[
function(){
const flower_footsteps_16bit = (() => {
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
    const STEPS = [[27, 61, -0.1], [45, 51, 0.25], [36, 38, -0.35], [47, 25, 0.15], [30, 17, -0.6], [19, 29, -0.95]];
    const FLOWERS = [[15, 57, 0], [57, 54, 1], [21, 42, 2], [58, 30, 3], [41, 12, 4], [12, 20, 5]];
    const PET = [["#c8387c", "#ff6fa8", "#ffb0d0"], ["#c88a0c", "#ffc93c", "#ffe98a"], ["#6a48c8", "#9c78f0", "#cdb4ff"], ["#c8c0dc", "#eeeaf8", "#ffffff"], ["#d0482c", "#ff7a4c", "#ffb090"], ["#2874c8", "#4aa4f0", "#a0d8ff"]];
    STEPS.forEach(([x, y, a], i) => {
      const age = (f - i * 8 + 48) % 48;
      if (age >= 30) return;
      const c = Math.cos(a), s = Math.sin(a);
      const pal = age < 4 ? ["#ffffff", "#fff8c0"] : age < 16 ? ["#fff8c0", "#ffe060"] : ["#ffe060", "#f0a830"];
      const oval = (ox, oy, rx, ry) => {
        const wx = x + ox * c - oy * s, wy = y + ox * s + oy * c;
        area(wx - 7, wy - 7, wx + 7, wy + 7, (p, q) => {
          const u = (p - wx) * c + (q - wy) * s, v = -(p - wx) * s + (q - wy) * c;
          const d = Math.hypot(u / rx, v / ry);
          if (d > 1) return null;
          if (age >= 23 && (p + q) % 2 === 0) return null;
          return d < 0.6 ? pal[0] : pal[1];
        });
      };
      part(() => { oval(0, -2.5, 3.8, 4.8); oval(0, 5, 2.8, 2.8); }, age < 23 ? "#b8741c" : null);
      if (age < 8) spark(x + 6, y - 6, age < 4 ? 3 : 2, "#ffd93d");
    });
    FLOWERS.forEach(([x, y, i]) => {
      const age = (f - i * 8 - 5 + 96) % 48;
      if (age >= 40) return;
      const size = age < 2 ? 0.35 : age < 4 ? 0.7 : age < 6 ? 1.15 : age < 32 ? 1 : age < 36 ? 0.75 : 0.45;
      const col = PET[i];
      const sway = Math.round(Math.sin(f * TAU / 24 + i));
      part(() => {
        line(x, y + 2, x + 1, y + 2 + 6 * size, "#3a8c3c"); line(x + 1, y + 2, x + 2, y + 2 + 6 * size, "#56b447");
        cap(x, y + 6 * size, x - 5 * size, y + 4 * size, 1.8 * size, 0.6, ["#2f7a38", "#56b447", "#a4e45c"]);
        cap(x + 1, y + 7 * size, x + 6 * size, y + 5 * size, 1.8 * size, 0.6, ["#2f7a38", "#56b447", "#a4e45c"]);
      }, "#24442c");
      part(() => {
        for (let k = 0; k < 5; k++) {
          const a = k * TAU / 5 - Math.PI / 2 + i * 0.4;
          ell(x + sway + Math.cos(a) * 4.3 * size, y + Math.sin(a) * 4.3 * size, 3.3 * size, 3.3 * size, col);
        }
      });
      part(() => ell(x + sway, y, 2.4 * size, 2.4 * size, i === 1 ? ["#8a3c14", "#c8641c", "#f0983c"] : ["#c87a0c", "#ffc020", "#fff080"]), "#8a4a18");
    });
    for (let i = 0; i < 12; i++) {
      const p = ((f + i * 13) % 48) / 48;
      const src = FLOWERS[i % 6];
      const x = src[0] + Math.sin(p * TAU + i) * 4 + p * 6 * (i % 2 ? 1 : -1), y = src[1] - 3 - p * 9;
      if (p > 0.85) continue;
      const col = PET[i % 6];
      px(x, y, col[1]); px(x + 1, y, col[2]);
      if (p < 0.55) { px(x, y + 1, col[0]); px(x + 1, y + 1, col[1]); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return flower_footsteps_16bit;
},
function(){
const paver_machine_16bit = (() => {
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
    const YL = ["#8a5a08", "#c98a0c", "#f5b81c", "#ffd93d", "#fff29a"];
    const shake = f % 4 < 2 ? 0 : 1;
    const body = (x0, y0, w, h) => rect(x0, y0, w, h, (x, y) => y === y0 ? YL[4] : y < y0 + 3 ? YL[3] : y > y0 + h - 3 ? YL[1] : YL[2]);
    part(() => {
      poly([[2, 55], [22, 55], [25, 61], [2, 61]], (x, y) => y === 55 ? "#8e8ca6" : (x * 7 + y * 5 - f * 0) % 11 === 0 ? "#6a687e" : y > 58 ? "#1c1a28" : "#34324a");
    });
    part(() => {
      rect(3, 62, 63, 4, (x, y) => y === 62 ? "#d0c0a0" : (x + y * 3 + f) % 9 === 0 ? "#8a7658" : "#a89274");
    });
    part(() => {
      rect(17, 48, 9, 9, (x, y) => y < 50 ? YL[3] : "#59607a");
      poly([[13, 54], [27, 54], [29, 59], [13, 59]], (x, y) => y === 54 ? "#eef2fa" : y > 57 ? "#59607a" : "#8e97b0");
      line(24, 46, 18, 50, "#c3cbdc"); line(25, 47, 19, 51, "#59607a");
    });
    part(() => {
      poly([[46, 40], [51, 30 + shake], [67, 33 + shake], [64, 50], [48, 52]], (x, y) => y < 38 ? YL[3] : y > 47 ? YL[1] : YL[2]);
      line(51, 31 + shake, 66, 34 + shake, YL[4]);
      line(56, 36, 55, 50, YL[1]); line(61, 37, 60, 49, YL[1]);
    });
    part(() => {
      for (let x = 52; x <= 64; x += 3) ell(x, 31 + (x - 52) * 0.18 + shake - 1 - (x % 2), 2.6, 2.4, ["#14121e", "#2a2838", "#4c4a62"]);
    });
    part(() => {
      body(23, 36, 25, 14);
      rect(27, 40, 12, 6, "#59607a");
      for (let x = 28; x < 39; x += 2) line(x, 41, x, 44, "#2d3144");
      for (let x = 23; x < 48; x++) rect(x, 47, 1, 3, ((x + 47) % 6) < 3 ? K : YL[3]);
      ell(43, 41, 2, 2, ["#8c1c2c", "#ff6a48", "#ffd0b0"]);
    });
    part(() => {
      rect(29, 16, 2, 20, "#59607a"); rect(45, 18, 2, 18, "#59607a");
      body(25, 13, 25, 5);
    });
    part(() => {
      rect(32, 26, 6, 10, "#2e8a5a"); rect(33, 30, 7, 3, "#ffb020"); rect(33, 33, 7, 1, "#fff29a");
      ell(35, 23, 3.6, 3.6, ["#d88a64", "#f5b488", "#ffd6ae"]);
      ell(35, 21, 4.2, 2.8, ["#c98a0c", "#ffd93d", "#fff29a"]);
      rect(34, 22, 8, 1, "#ffd93d");
      px(37, 24, K);
      line(38, 30, 42, 32, "#2e8a5a"); line(42, 30, 44, 36, "#2d3144");
    });
    const lamp = f % 12 < 6;
    part(() => ell(46, 10, 3, 3, lamp ? ["#f07818", "#ffa02a", "#fff29a"] : ["#8a3c14", "#b85a18", "#e0802a"]));
    if (lamp) { line(51, 8, 54, 6, "#ffb020"); line(51, 12, 54, 13, "#ffb020"); line(40, 8, 38, 6, "#ffb020"); }
    part(() => {
      cap(32, 55, 59, 55, 6.5, 6.5, ["#171a2a", "#2d3144", "#4c5268"]);
      for (let x = 33; x <= 59; x += 8.6) {
        ell(x, 55, 3.4, 3.4, ["#59607a", "#8e97b0", "#c3cbdc"]);
        const a = f * TAU / 12;
        line(x - Math.cos(a) * 2, 55 - Math.sin(a) * 2, x + Math.cos(a) * 2, 55 + Math.sin(a) * 2, "#3c4258");
      }
      for (let x = 27 + ((48 - f) % 4); x <= 64; x += 4) { px(x, 49, "#8e97b0"); px(x, 61, "#8e97b0"); }
    });
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 24) / 24;
      const x = 8 + i * 4 + Math.sin(p * TAU + i) * 1.5, y = 50 - p * 24;
      const r = 1.6 + Math.sin(p * Math.PI) * 2.4;
      if (p < 0.9) part(() => ell(x, y, r, r * 0.85, p < 0.6 ? ["#b4b8d0", "#dfe3f2", "#ffffff"] : ["#c8cce0", "#eef0fa"]), "#7a7e9c");
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return paver_machine_16bit;
},
function(){
const tiller_16bit = (() => {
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
    const shake = f % 4 < 2 ? 0 : 1;
    const RD = ["#6d1027", "#a4172f", "#d0292f", "#ee4a38", "#ff8466"];
    const STEEL = ["#3c4258", "#6a728c", "#a4acc4", "#e4e8f4"];
    part(() => {
      for (let x = 3; x <= 67; x++) {
        const tilled = x < 40;
        const top = tilled ? 57 - Math.round(Math.abs(Math.sin((x + f) * Math.PI / 12)) * 4) : 58 - (x > 52 && (x % 6) < 2 ? 1 : 0);
        for (let y = top; y <= 66; y++) {
          const d = y - top;
          px(x, y, tilled ? (d < 1 ? "#8a5434" : (x + f + y * 3) % 7 === 0 ? "#6e3c24" : d < 5 ? "#4c2818" : "#341a14")
            : (d < 1 ? "#d0a064" : (x * 5 + y * 3) % 11 === 0 ? "#8a5c38" : "#a8743f"));
        }
      }
    });
    for (let x = 56; x <= 66; x += 5) part(() => { line(x, 57, x - 2, 52, "#56b447"); line(x, 57, x + 2, 53, "#a4e45c"); }, "#24442c");
    const dy = shake;
    part(() => {
      cap(34, 36 + dy, 14, 18 + dy, 1.6, 1.6, STEEL);
      cap(14, 18 + dy, 7, 18 + dy, 1.6, 1.6, STEEL);
      cap(10, 18 + dy, 6, 18 + dy, 2.6, 2.6, ["#14121e", "#2a2838", "#59607a"]);
      cap(32, 43 + dy, 18, 24 + dy, 1.2, 1.2, STEEL);
      line(9, 15 + dy, 14, 15 + dy, "#6a728c"); line(14, 15 + dy, 19, 22 + dy, "#2a2838");
    });
    const a = f * TAU / 12;
    part(() => {
      for (let k = 0; k < 6; k++) {
        const b = a + k * TAU / 6;
        const mx = 40 + Math.cos(b) * 8, my = 53 + Math.sin(b) * 8;
        const ex = 40 + Math.cos(b + 0.6) * 12, ey = 53 + Math.sin(b + 0.6) * 12;
        cap(40, 53, mx, my, 1.8, 1.5, STEEL);
        cap(mx, my, ex, ey, 1.5, 0.5, STEEL);
      }
      ell(40, 53, 3.6, 3.6, STEEL);
      px(40, 53, "#f0bd3c");
    });
    part(() => {
      poly([[28, 47 + dy], [29, 43 + dy], [37, 40 + dy], [49, 41 + dy], [53, 49 + dy], [50, 50 + dy], [45, 45 + dy], [34, 45 + dy]], (x, y) => y < 43 + dy ? RD[3] : RD[2]);
    });
    part(() => {
      rect(34, 30 + dy, 19, 12, (x, y) => y % 3 === 0 ? "#59607a" : x < 39 ? "#c3cbdc" : "#8e97b0");
      ell(49, 36 + dy, 5.5, 5.5, RD);
      ell(49, 36 + dy, 2.2, 2.2, STEEL);
      const b = f * TAU / 8;
      px(49 + Math.cos(b) * 3.5, 36 + Math.sin(b) * 3.5, "#fff29a");
    });
    part(() => {
      poly([[33, 29 + dy], [34, 22 + dy], [38, 19 + dy], [49, 19 + dy], [53, 23 + dy], [53, 29 + dy]], (x, y) => tone(RD, 1 - (y - 19 - dy) / 13 - (x - 33) / 60));
      line(37, 21 + dy, 45, 21 + dy, "#ffd0c0");
      rect(36, 25 + dy, 12, 2, "#fff6e0");
      rect(40, 15 + dy, 6, 4, "#2a2838"); line(40, 15 + dy, 45, 15 + dy, "#8e97b0");
    });
    part(() => { rect(55, 24 + dy, 5, 13, (x, y) => y % 3 === 0 ? "#3c4258" : x < 57 ? "#a4acc4" : "#6a728c"); rect(52, 32 + dy, 4, 3, "#6a728c"); rect(56, 20 + dy, 3, 4, "#3c4258"); });
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 8) % 24) / 24;
      const r = 1.2 + p * 2.6;
      if (p < 0.85) part(() => ell(58 + p * 6, 17 - p * 11 + dy, r, r, ["#a8acc4", "#d0d4e4", "#f4f6ff"]), "#6a6e8c");
    }
    for (let i = 0; i < 14; i++) {
      const p = ((f + i * 7) % 12) / 12;
      const x = 30 - p * (8 + (i % 5) * 4), y = 57 - Math.sin(p * Math.PI) * (5 + (i % 4) * 3.5);
      part(() => {
        rect(x, y, i % 3 ? 2 : 3, 2, i % 2 ? "#6e3c24" : "#9a6038");
        px(x, y, "#c08450");
      }, "#2a1418");
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return tiller_16bit;
},
function(){
const mars_helicopter_16bit = (() => {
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
    const t = f * TAU / 48;
    const hov = Math.round(3 * Math.sin(t * 2));
    const METAL = ["#3c4258", "#6a728c", "#a4acc4", "#e4e8f4"];
    part(() => {
      poly([[3, 62], [9, 59], [22, 61], [36, 59], [50, 61], [61, 58], [67, 61], [67, 68], [3, 68]], (x, y) => (x * 7 + y * 5) % 13 === 0 ? "#e8804a" : y < 62 ? "#d8643a" : y > 65 ? "#7c2c24" : "#b04428");
    });
    part(() => {
      ell(10, 61, 4, 3, ["#5a2420", "#8c3c2c", "#c45c38"]);
      ell(60, 62, 5, 3.4, ["#5a2420", "#8c3c2c", "#c45c38"]);
      ell(52, 65, 2.5, 2, ["#5a2420", "#8c3c2c", "#c45c38"]);
    });
    ell(35, 62, 13 - hov, 2, "#7c2c24");
    const y = hov;
    part(() => {
      for (const [x0, y0, x1, y1] of [[30, 42, 16, 55], [40, 42, 54, 55], [32, 42, 24, 58], [38, 42, 46, 58]]) {
        cap(x0, y0 + y, x1, y1 + y, 1.1, 0.9, METAL);
        rect(x1 - 1, y1 + y, 3, 2, "#e4e8f4");
      }
    });
    part(() => { rect(34, 11 + y, 3, 25, (x) => x === 34 ? "#e4e8f4" : "#6a728c"); });
    const rotor = (cy, phase) => {
      const c = Math.cos(f * TAU / 16 * phase + (phase > 0 ? 0 : 1.2));
      const len = 8 + Math.abs(c) * 23;
      if (Math.abs(c) < 0.75) {
        for (let x = -28; x <= 28; x += 2) {
          if (Math.abs(x) > len + 2) px(35 + x, cy + y + (Math.abs(x) % 4 === 0 ? 1 : 0), "#c89c94");
        }
      }
      part(() => {
        for (const s of [-1, 1]) {
          cap(35 + s * 3, cy + y, 35 + s * len * 0.6, cy + y - s * 0.6, 1, 2.2, ["#2a2838", "#4c4a62", "#8a88a4"]);
          cap(35 + s * len * 0.6, cy + y - s * 0.6, 35 + s * len, cy + y, 2.2, 0.7, ["#2a2838", "#4c4a62", "#8a88a4"]);
          px(35 + s * (len - 1), cy + y, "#ffb020");
        }
      });
      part(() => ell(35, cy + y, 3, 2, METAL));
    };
    rotor(29, -1);
    rotor(19, 1);
    part(() => {
      poly([[24, 6 + y], [49, 6 + y], [45, 12 + y], [20, 12 + y]], (x, yy) => (x + yy) % 5 === 0 ? "#8fd0ff" : yy < 8 + y ? "#2e58b0" : "#1c3474");
      line(24, 6 + y, 49, 6 + y, "#c3cbdc");
    });
    part(() => {
      rect(26, 35 + y, 19, 13, (x, yy) => {
        if (yy < 37 + y) return "#fff6c8";
        if (x > 40) return (x + yy) % 4 === 0 ? "#c98a0c" : "#a06c10";
        return (x * 3 + yy * 7) % 11 === 0 ? "#fff29a" : x < 30 ? "#ffd93d" : "#e8a81c";
      });
      ell(33, 42 + y, 4, 4, METAL);
      ell(33, 42 + y, 2.2, 2.2, "#132a3c");
      px(32, 41 + y, "#8fe4ff");
      px(42, 40 + y, f % 12 < 6 ? "#5cff7a" : "#1f5a36"); px(43, 40 + y, f % 12 < 6 ? "#5cff7a" : "#1f5a36");
    });
    for (let i = 0; i < 26; i++) {
      const p = ((f + i * 5) % 16) / 16;
      const s = i % 2 ? 1 : -1;
      const x = 35 + s * (7 + p * (18 + (i % 4) * 3)), yy = 60 - Math.sin(p * Math.PI * 0.8) * (2 + (i % 5) * 2.4);
      const col = i % 3 === 0 ? "#f0a060" : i % 3 === 1 ? "#d8643a" : "#a83c28";
      px(x, yy, col);
      if (p < 0.6) { px(x + 1, yy, col); px(x, yy + 1, col); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return mars_helicopter_16bit;
},
function(){
const party_status_frames_16bit = (() => {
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
    let hp = 1, hurt = false, heal = false;
    if (f >= 10 && f < 18) { hp = 1 - (f - 9) / 8 * 0.78; hurt = true; }
    else if (f >= 18 && f < 30) { hp = 0.22; hurt = true; }
    else if (f >= 30 && f < 40) { hp = 0.22 + (f - 29) / 10 * 0.78; heal = true; }
    const flash = hurt && f % 6 < 3;
    const SKINR = ["#d88a64", "#f5b488", "#ffd6ae"];
    const rows = [3, 25, 47];
    rows.forEach((y, i) => {
      const sel = i === 1;
      part(() => {
        rect(3, y, 20, 20, (x, yy) => x < 5 || yy < y + 2 ? "#ffe27a" : x > 20 || yy > y + 17 ? "#b8771c" : "#f0bd3c");
        const bg = sel && flash ? ["#a4172f", "#d0292f"] : sel && heal ? ["#2f9a58", "#6cd884"] : [["#24408c", "#3a62c0"], ["#5a2c80", "#8448b0"], ["#1f6b5c", "#2f9c80"]][i];
        rect(5, y + 2, 16, 16, (x, yy) => yy < y + 9 ? bg[1] : bg[0]);
      });
      const hy = y + 11 + (sel && hurt && f % 4 < 2 ? 1 : 0);
      part(() => {
        if (i === 0) {
          ell(13, hy - 2, 7, 7, ["#59607a", "#8e97b0", "#c3cbdc", "#eef2fa"]);
          rect(9, hy - 1, 9, 6, "#f5b488");
          rect(8, hy - 2, 11, 1, "#59607a");
          rect(12, hy - 1, 2, 3, "#8e97b0");
          line(13, y + 2, 16, y + 2, "#d0292f"); line(12, y + 3, 14, y + 3, "#ff6a58");
          rect(10, hy + 1, 2, 2, K); rect(15, hy + 1, 2, 2, K);
        } else if (i === 1) {
          ell(13, hy + 1, 6, 5.5, SKINR);
          poly([[5, hy - 2], [11, hy - 3], [13, y + 1], [17, hy - 3], [21, hy - 2], [18, hy - 4], [8, hy - 4]], "#8448b0");
          poly([[8, hy - 4], [13, y + 1], [18, hy - 4]], (x) => x < 13 ? "#b478e0" : "#8448b0");
          rect(7, hy - 3, 13, 2, "#5a2c80");
          px(13, hy - 6, "#ffe27a"); px(12, hy - 6, "#ffe27a"); px(13, hy - 7, "#ffe27a");
          rect(6, hy - 1, 2, 7, "#f08a3c"); rect(19, hy - 1, 2, 7, "#c8601c");
          if (hurt) { line(9, hy, 11, hy + 1, K); line(17, hy, 15, hy + 1, K); line(10, hy + 2, 11, hy + 1, K); line(16, hy + 2, 15, hy + 1, K); }
          else { rect(10, hy, 2, 2, K); rect(15, hy, 2, 2, K); }
        } else {
          ell(13, hy - 1, 7.5, 7.5, ["#c8a028", "#f0cc48", "#ffe890"]);
          ell(13, hy + 1, 5.5, 5, SKINR);
          poly([[7, hy - 1], [9, hy - 5], [17, hy - 5], [19, hy - 1], [15, hy - 3], [13, hy - 1], [11, hy - 3]], "#ffd95a");
          px(13, hy - 5, "#5ce0ff"); px(12, hy - 5, "#5ce0ff");
          rect(10, hy, 2, 2, K); rect(15, hy, 2, 2, K);
        }
        if (!(sel && hurt)) line(12, hy + 4, 14, hy + 4, "#b0433c");
        else rect(12, hy + 4, 3, 2, "#8c2a30");
        px(9, hy + 3, "#f08a80"); px(17, hy + 3, "#f08a80");
      });
      const v = sel ? hp : [0.92, 1, 0.78][i];
      part(() => {
        rect(25, y + 7, 43, 10, sel && flash ? "#ff6a58" : "#c3cbdc");
        rect(27, y + 9, 39, 6, "#2a1c30");
        const w = Math.max(1, Math.round(39 * v));
        const bar = sel && hurt ? (flash ? ["#ffb0a0", "#ff4a38", "#b81828"] : ["#ff7a5c", "#d0292f", "#8c1020"]) : ["#c4ff8a", "#52d444", "#218a34"];
        rect(27, y + 9, w, 6, (x, yy) => yy < y + 11 ? bar[0] : yy > y + 12 ? bar[2] : bar[1]);
        for (let x = 34; x < 66; x += 8) line(x, y + 13, x, y + 14, "#2a1c30");
      });
      part(() => {
        rect(26, y + 2, 26 - i * 4, 3, "#ffffff");
      });
      for (let k = 0; k < 3; k++) rect(55 + k * 4, y + 2, 3, 3, (k + i) % 3 === 2 ? "#59607a" : ["#59c8f0", "#ffc93c", "#ff8fc0"][k]);
    });
    if (heal || (f >= 40 && f < 43)) {
      for (let i = 0; i < 7; i++) {
        const p = ((f + i * 3) % 10) / 10;
        const x = 8 + i * 9, y = 45 - p * 18 - (i % 3) * 2;
        part(() => spark(x, y, i % 2 ? 2 : 1, "#7cff8a"), "#1f6b35");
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
return party_status_frames_16bit;
},
function(){
const recipe_card_16bit = (() => {
  // 調理レシピの札
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const k = (f + 40) % N;
    part(() => {
      poly([[9, 10], [57, 10], [56, 24], [58, 34], [56, 46], [57, 57], [9, 57], [10, 44], [8, 33], [10, 21]], TAN.slice(2));
      for (let i = 0; i < 40; i++) px(11 + (i * 17) % 45, 13 + (i * 29) % 42, TAN[2], true);
    });
    for (const y of [8, 58]) {
      part(() => { seg(9, y, 57, y, 3, 3, BRN); });
      part(() => { ell(8, y, 3, 3.6, GOLD); ell(58, y, 3, 3.6, GOLD); });
    }
    const icons = [
      (x, y) => { part(() => { ell(x, y, 4.5, 5.5, WHT.slice(1)); }); px(x - 2, y - 3, W); },
      (x, y) => {
        part(() => { ell(x, y + 1, 5.5, 4.8, RED); });
        poly([[x - 4, y - 4], [x, y - 2], [x + 4, y - 4], [x + 1, y - 4], [x, y - 7], [x - 1, y - 4]], GRN[2]);
        px(x - 3, y - 1, RED[4]); px(x - 2, y - 2, RED[4]);
      },
      (x, y) => {
        part(() => { poly([[x - 5, y + 6], [x, y - 4], [x + 4, y - 1]], ORG.slice(1)); });
        seg(x + 2, y - 3, x + 3, y - 7, 1.2, 0.8, GRN[2]); seg(x + 2, y - 3, x + 6, y - 5, 1.2, 0.8, GRN[3]);
        line(x - 2, y + 2, x, y + 2, ORG[1]); line(x, y - 1, x + 2, y, ORG[1]);
      }
    ];
    icons.forEach((draw, n) => {
      const x = 18 + n * 15, on = k >= n * 8 && k < n * 8 + 8;
      part(() => { ell(x, 22, 7.2, 7.8, on ? GOLD[4] : TAN[1]); ell(x, 22, 6, 6.6, on ? "#fff8d0" : TAN[4]); }, on ? GOLD[1] : BRN[2]);
      draw(x, on ? 21 : 22);
      if (on) spark(x + 6, 16, 2, GOLD[3]);
    });
    poly([[30, 32], [36, 32], [36, 35], [40, 35], [33, 41], [26, 35], [30, 35]], k >= 24 ? RED[2] : BRN[3]);
    line(31, 32, 31, 35, k >= 24 ? RED[4] : TAN[2]);
    ell(33, 51, 17, 4, TAN[1]);
    if (k < 24) {
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * TAU + f / N * TAU * 2 / 14;
        rect(33 + Math.cos(a) * 11, 48 + Math.sin(a) * 6, 2, 2, BRN[3]);
      }
    } else {
      const s = k === 24 ? 0.45 : k === 25 ? 0.8 : k === 26 ? 1.18 : k === 27 ? 1.08 : 1;
      part(() => {
        ell(33, 50, 16 * s, 5 * s, WHT.slice(1));
        ell(33, 49.5, 12 * s, 3.2 * s, WHT[1]);
        ell(33, 47, 10 * s, 5.5 * s, GOLD.slice(1));
      });
      if (s >= 1) {
        path([[25, 46], [29, 44], [33, 48], [37, 44], [41, 47]], 1.2, 1.2, RED[2]);
        seg(34, 43, 38, 41, 1.6, 0.8, GRN[2]); seg(34, 43, 30, 42, 1.6, 0.8, GRN[3]);
        px(27, 47, GOLD[4]); px(28, 46, GOLD[4]);
      }
      if (k < 36) {
        const r = 12 + (k - 24);
        for (let i = 0; i < 7; i++) {
          const a = Math.PI + i * Math.PI / 6;
          spark(33 + Math.cos(a) * Math.min(r + 4, 23), 49 + Math.sin(a) * Math.min(r, 17) * 0.8, k < 30 ? 2 : 1, GOLD[2], GOLD[3]);
        }
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return recipe_card_16bit;
},
function(){
const qte_prompt_16bit = (() => {
  // 瞬発入力の丸ボタン
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function ring(cx, cy, r0, r1, c, over) {
    area(cx - r1, cy - r1, cx + r1, cy + r1, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d > r1 || d < r0) return null;
      return typeof c === "string" ? c : pick(c, 0.55 - 0.45 * ((x - cx) * 0.55 + (y - cy) * 0.83) / r1);
    }, over);
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  function scene(f) {
    const k = (f + 14) % N, hit = k >= 32, h = k - 32, down = hit && h < 5 ? 2 : 0;
    part(() => { ring(33, 33, 0, 21, GRY); ring(33, 33, 0, 18, DRK); });
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2;
      px(33 + Math.cos(a) * 19.5, 33 + Math.sin(a) * 19.5, hit ? GOLD[3] : GRY[4]);
    }
    const col = hit ? GOLD : BLUE;
    part(() => { ell(33, 34, 16, 15.5, col[1]); ell(33, 32 + down, 16, 15, col); });
    ring(33, 32 + down, 12.2, 13.4, col[hit ? 4 : 3]);
    const d = down;
    part(() => { poly([[36, 21 + d], [26, 34 + d], [32, 34 + d], [29, 44 + d], [41, 29 + d], [35, 29 + d], [39, 21 + d]], hit ? [W, "#fffce0", W] : [GOLD[2], GOLD[3], GOLD[4]]); }, col[0]);
    seg(23, 27 + d, 27, 22 + d, 1.2, 1.2, col[4], true);
    px(22, 30 + d, W);
    if (!hit) {
      const r = 28.5 - 11 * (k / 32);
      const rc = k > 26 ? GOLD.slice(1) : [ORG[1], ORG[2], ORG[3], ORG[4]];
      part(() => { ring(33, 33, r - 1.3, r + 1, rc); });
    } else {
      if (h < 8) {
        const r = 19 + h * 1.5;
        part(() => { ring(33, 33, r - (h < 4 ? 2.2 : 0.8), r, h < 4 ? GOLD[3] : GOLD[2]); }, GOLD[0]);
      }
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + i * TAU / 6 + 0.45, r = 17 + Math.min(h, 9) * 1.1;
        const x = 33 + Math.cos(a) * r, y = 33 + Math.sin(a) * r;
        if (h < 11) part(() => { star(x, y, h < 7 ? 4.6 : 3, h * 0.2, GOLD[3]); px(x, y, W); });
        else spark(x, y, h < 14 ? 2 : 1, GOLD[2], GOLD[3]);
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return qte_prompt_16bit;
},
function(){
const siheyuan_16bit = (() => {
  // 中庭を囲む四合院
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const tiles = [GRY[0], GRY[1], GRY[2], GRY[3]];
    function roof(p, step, vert) {
      part(() => {
        poly(p, tiles.slice(1));
        for (let v = 6; v < 62; v += step) {
          if (vert) rect(v, 4, 1, 60, tiles[0], true);
          else rect(4, v, 60, 1, tiles[0], true);
        }
      });
    }
    // 庭
    part(() => {
      rect(14, 20, 39, 32, TAN.slice(2));
      for (let y = 26; y < 48; y += 4) for (let x = 15 + (y % 8) / 2; x < 52; x += 7) rect(x, y, 3, 1, TAN[2]);
    });
    // 正房
    part(() => {
      rect(14, 14, 39, 11, WHT.slice(0, 4));
      for (const x of [17, 23, 41, 47]) { rect(x, 17, 3, 5, BRN[1]); rect(x + 1, 18, 1, 3, GOLD[3]); }
      rect(29, 17, 9, 8, RED[1]); rect(33, 17, 1, 8, RED[0]); rect(14, 24, 39, 1, GRY[2]);
    });
    roof([[18, 6], [48, 6], [55, 16], [11, 16]], 3, true);
    part(() => { seg(18, 6, 48, 6, 1.3, 1.3, GRY); seg(18, 6, 15, 5, 1.2, 0.6, GRY); seg(48, 6, 51, 5, 1.2, 0.6, GRY); });
    // 東西の廂房
    for (const m of [1, -1]) {
      const X = x => 33 + (x - 33) * m;
      part(() => {
        poly([[X(13), 23], [X(18), 25], [X(18), 45], [X(13), 48]], WHT[2]);
        for (const y of [28, 37]) seg(X(16), y, X(16), y + 4, 1.1, 1.1, RED[1]);
      });
      roof([[X(7), 18], [X(13), 21], [X(14), 49], [X(5), 49]], 3, false);
      part(() => { seg(X(9), 20, X(8), 47, 1.1, 1.1, GRY); });
    }
    // 中庭の大木
    ell(36, 43, 9, 2.4, TAN[1], true);
    part(() => { seg(34, 43, 33, 33, 2.2, 1.5, BRN); seg(33, 37, 28, 32, 1.2, 0.8, BRN); });
    part(() => {
      [[27, 32, 5.5, 0], [40, 31, 5.5, 1], [33, 28, 7, 2], [34, 34, 4.5, 3]].forEach(l => {
        ell(l[0] + Math.round(Math.sin(a + l[3])), l[1], l[2], l[2] * 0.82, GRN);
      });
      for (let i = 0; i < 14; i++) {
        const x = 26 + (i * 7) % 16 + Math.round(Math.sin(a * 2 + i)), y = 24 + (i * 5) % 13;
        px(x, y, i % 3 ? GRN[4] : GRN[1], true);
      }
    }, GRN[0]);
    // 南の倒座と門
    part(() => {
      rect(6, 52, 55, 8, GRY.slice(2));
      for (let y = 54; y < 60; y += 3) for (let x = 8 + (y % 2) * 3; x < 59; x += 6) rect(x, y, 3, 1, GRY[2], true);
      rect(11, 54, 5, 3, BRN[1]); rect(12, 55, 3, 1, GOLD[3]); rect(51, 54, 5, 3, BRN[1]); rect(52, 55, 3, 1, GOLD[3]);
    });
    roof([[7, 48], [59, 48], [62, 53], [4, 53]], 3, true);
    part(() => {
      rect(25, 49, 17, 11, RED.slice(0, 3));
      rect(28, 51, 11, 9, RED.slice(1, 4));
      rect(33, 51, 1, 9, RED[0]);
      px(31, 55, GOLD[3]); px(35, 55, GOLD[3]); px(31, 56, GOLD[2]); px(35, 56, GOLD[2]);
      rect(24, 60, 19, 2, GRY[3]);
    });
    roof([[27, 43], [39, 43], [45, 50], [21, 50]], 3, true);
    part(() => { seg(27, 43, 39, 43, 1.2, 1.2, GRY); seg(27, 43, 24, 41, 1.1, 0.6, GRY); seg(39, 43, 42, 41, 1.1, 0.6, GRY); });
    // 提灯
    for (const [x, ph] of [[20, 0], [47, 1.2]]) {
      const dx = Math.round(Math.sin(a * 2 + ph) * 1.6);
      line(x, 50, x + dx, 52, K);
      part(() => { ell(x + dx, 55, 3.2, 3.2, RED); rect(x + dx - 1, 52, 3, 1, GOLD[2]); rect(x + dx - 1, 58, 3, 1, GOLD[2]); px(x + dx, 55, GOLD[3]); });
      px(x + dx, 60, GOLD[1]);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return siheyuan_16bit;
},
function(){
const opera_shell_house_16bit = (() => {
  // 貝殻屋根の歌劇場
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const sweep = -10 + (f / N) * 90;
    function shell(bx0, bx1, tipx, tipy, by) {
      const left = bez([bx0, by], [bx0 + 2, (by + tipy) / 2], [(bx0 + tipx) / 2, tipy + 3], [tipx, tipy], 10);
      const right = bez([tipx, tipy], [tipx + (bx1 - tipx) * 0.45, tipy + (by - tipy) * 0.3], [bx1, by - (by - tipy) * 0.35], [bx1, by], 10);
      part(() => {
        poly(left.concat(right), WHT.slice(1));
        for (let i = 1; i < 4; i++) {
          const bx = bx0 + (bx1 - bx0) * i / 4;
          path(bez([bx, by], [bx, (by + tipy) / 2], [(bx + tipx) / 2, tipy + 5], [tipx, tipy], 8), 0.6, 0.6, WHT[1], true);
        }
        area(5, 5, 61, 60, (x, y) => {
          const v = x + y * 0.5 - sweep;
          return v >= 0 && v < 5 ? (v >= 1 && v < 3 ? "#fff2a8" : "#fffbe0") : null;
        }, true);
      }, "#46406a");
    }
    shell(31, 57, 50, 13, 45);
    shell(21, 49, 40, 8, 45);
    shell(12, 39, 29, 14, 45);
    shell(6, 25, 16, 26, 45);
    shell(42, 60, 56, 28, 45);
    part(() => {
      rect(6, 44, 55, 4, TAN.slice(2));
      rect(8, 48, 51, 4, BRN.slice(2, 4));
    });
    for (let i = 0; i < 9; i++) {
      const on = (f + i * 5) % N > 6;
      const x = 10 + i * 6;
      rect(x, 45, 2, 2, on ? GOLD[3] : BRN[2]);
      if (on && (f + i * 11) % N < 5) spark(x, 45, 1, GOLD[2]);
    }
    part(() => {
      poly([[5, 51], [61, 51], [59, 57], [52, 60], [14, 60], [7, 57]], BLUE.slice(1, 4));
      for (let r = 0; r < 3; r++) {
        for (let x = 0; x < 62; x += 2) {
          const y = 52 + r * 3 + Math.round(Math.sin(x * 0.35 + (r % 2 ? -a : a) * 2 + r * 2));
          rect(x, y, 2, 1, r === 0 ? BLUE[4] : BLUE[3], true);
        }
      }
    });
    for (let i = 0; i < 4; i++) {
      const x = 18 + i * 10 + Math.round(Math.sin(a * 2 + i));
      rect(x, 54 + (i % 2) * 3, 2, 1, GOLD[3], true);
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return opera_shell_house_16bit;
},
function(){
const anemone_bloom_16bit = (() => {
  // 風のアネモネ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const RED = ["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"];
  const ORG = ["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"];
  const GOLD = ["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"];
  const GRN = ["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"];
  const LIME = ["#3d6220", "#649428", "#94c232", "#c4e250", "#eefa98"];
  const BLUE = ["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"];
  const PUR = ["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"];
  const PINK = ["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"];
  const BRN = ["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"];
  const TAN = ["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"];
  const SKIN = ["#94503c", "#c47858", "#eaa478", "#fcc89c", "#ffe4c4"];
  const WHT = ["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"];
  const GRY = ["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"];
  const DRK = ["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"];
  const VERD = ["#143c3c", "#206058", "#348a74", "#5cb494", "#a0dcbc"];

  let g = new Array(S * S).fill("");
  const post = [];
  const LO = 4, HI = 62;

  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0)), xb = Math.min(HI, Math.ceil(x1));
    const ya = Math.max(LO, Math.floor(y0)), yb = Math.min(HI, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (over && (!g[i] || (over !== true && over.indexOf(g[i]) < 0))) continue;
        const c = fn(x, y);
        if (c) g[i] = c;
      }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x); y = Math.round(y);
    area(x, y, x, y, () => c, over);
  }
  // 楕円。色に配列を渡すと左上光源の球面陰影になる
  function ell(cx, cy, rx, ry, c, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return typeof c === "string" ? c : pick(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(1 - d));
    }, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      const sx = x + 0.01, sy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.56 - 0.3 * ((x - a) / (e - a || 1) * 2 - 1) - 0.3 * ((y - b) / (f - b || 1) * 2 - 1));
    }, over);
  }
  function rect(x, y, w, h, c, over) {
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < Math.round(x) || j < Math.round(y) || i >= Math.round(x) + w || j >= Math.round(y) + h) return null;
      return typeof c === "string" ? c : pick(c, 0.56 - 0.3 * ((i - x) / (w - 1 || 1) * 2 - 1) - 0.25 * ((j - y) / (h - 1 || 1) * 2 - 1));
    }, over);
  }
  // 太さが変化する線分。配列なら円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      return typeof c === "string" ? c : pick(c, 0.6 - 0.45 * (ox * 0.55 + oy * 0.83) / (r || 1));
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function rot(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 別レイヤーに描いて、輪郭線つきで重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
      }
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    x = Math.round(x); y = Math.round(y);
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  const cache = {};
  function rgb(c) {
    if (!cache[c]) {
      const n = parseInt(c.slice(1), 16);
      cache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return cache[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] >= 3 && q[1] >= 3 && q[0] <= 63 && q[1] <= 63) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f / N * TAU;
    const s1 = Math.sin(a) * 2.4, s2 = Math.sin(a - 1.1) * 2;
    const A = [24 + s1, 22 + Math.abs(s1) * 0.3], B = [46 + s2, 36];
    part(() => { path(bez([31, 61], [30, 46], [24, 36], [A[0], A[1] + 6], 14), 1.5, 1.3, GRN); });
    part(() => { path(bez([33, 61], [38, 52], [45, 48], [B[0], B[1] + 5], 12), 1.4, 1.1, GRN); });
    for (const [x, y, x2, y2] of [[31, 57, 10, 50], [32, 58, 55, 53], [30, 54, 16, 41]]) {
      part(() => {
        seg(x, y, x2, y2, 1.4, 0.9, GRN);
        for (let i = 1; i <= 3; i++) {
          const t = 0.3 + i * 0.2, mx = x + (x2 - x) * t, my = y + (y2 - y) * t;
          const sd = x2 < x ? -1 : 1;
          seg(mx, my, mx + sd * 4, my - 5 + (i === 3 ? 2 : 0), 1.7, 0.5, GRN.slice(1));
          seg(mx, my, mx + sd * 4, my + 3, 1.6, 0.5, GRN.slice(1));
        }
      }, GRN[0]);
    }
    function bloom(c, R, ramp, tilt, edge) {
      const [cx, cy] = c;
      const order = [4, 3, 5, 2, 6, 1, 0];
      for (const i of order) {
        const q = Math.PI / 2 + i * TAU / 7 + tilt;
        const x = cx + Math.cos(q) * R * 0.52, y = cy + Math.sin(q) * R * 0.4;
        part(() => {
          ell(x, y, R * 0.52, R * 0.46, ramp);
          seg(cx, cy, cx + (x - cx) * 1.45, cy + (y - cy) * 1.45, 0.6, 0.5, edge, true);
        }, ramp[0]);
      }
      ell(cx, cy, R * 0.4, R * 0.34, W, true);
      part(() => { ell(cx, cy, R * 0.27, R * 0.23, PUR.slice(0, 4)); }, PUR[0]);
      for (let i = 0; i < 12; i++) {
        const q = i * TAU / 12 + tilt, d = i % 2 ? 0.34 : 0.4;
        px(cx + Math.cos(q) * R * d, cy + Math.sin(q) * R * d * 0.85, i % 3 ? PUR[0] : PUR[2]);
      }
      px(cx - 1, cy - 2, PUR[4]);
    }
    bloom(A, 17, RED, s1 * 0.05, RED[3]);
    bloom(B, 13.5, [PINK[3], WHT[2], WHT[3], WHT[4], W], s2 * 0.06 + 0.4, WHT[2]);
    const t = f / N;
    const x = 37 + t * 20 + Math.sin(a * 2) * 3, y = 14 + t * 38;
    const q = a * 2;
    if (t < 0.92) part(() => { seg(x - Math.cos(q) * 2.5, y - Math.sin(q) * 2, x + Math.cos(q) * 2.5, y + Math.sin(q) * 2, 2.4, 1.2, RED.slice(1)); });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return anemone_bloom_16bit;
}
]);
