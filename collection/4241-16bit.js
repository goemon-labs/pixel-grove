window.pixelBatch("4241-16bit",[
function(){
const dentures_model_16bit = (() => {
  const S = 72, N = 48, OX = 2, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#8e2a4c", b: "#c24468", c: "#e86888", d: "#ff94a8", e: "#ffc0cc",
    s: "#a8a4bc", t: "#d8d4e0", u: "#f6f2ec", W: "#ffffff", m: "#4a1430", y: "#ffd848", i: "#8ad4ff"
  };
  function scene(f, t) {
    const c = f % 16;
    const open = f >= 34 ? 7 : c < 6 ? Math.round(7 * Math.sin((c / 6) * Math.PI / 2)) : c < 10 ? 7 : c < 12 ? 4 : 0;
    const top = 8 + (7 - open) , bot = 38 - (7 - open);
    // 奥の歯ぐきと口の中
    if (open > 1) {
      part(() => {
        for (const x of [11, 57]) seg(x, top + 16, x, bot + 8, 4, 4, "abbc");
        for (let x = 17; x <= 51; x += 7) {
          rect(x, top + 17, 5, 3, "s");
          rect(x, bot + 2, 5, 3, "s");
        }
      });
    }
    const tooth = (x, y, w, h, down) => part(() => {
      for (let j = 0; j < h; j++) {
        const end = down ? j === h - 1 : j === 0;
        for (let i = 0; i < w; i++) {
          if (end && (i === 0 || i === w - 1)) continue;
          px(x + i, y + j, i === 0 ? "u" : i === w - 1 ? "s" : i === w - 2 ? "t" : i === 1 && j > 0 && j < h - 2 ? "W" : "u");
        }
      }
    });
    const widths = [[6, 7, -3], [13, 7, -1], [20, 7, 0], [27, 7, 1], [34, 7, 1], [41, 7, 0], [48, 7, -1], [55, 7, -3]];
    // 下の義歯
    part(() => {
      poly([[5, bot + 7], [13, bot + 11], [34, bot + 13], [55, bot + 11], [63, bot + 7], [62, bot + 17], [52, bot + 24], [34, bot + 26], [16, bot + 24], [6, bot + 17]], (x, y) => {
        const d = y - bot - Math.abs(x - 34) * -0.08;
        return d < 14 ? "d" : d < 19 ? "c" : d < 23 ? "b" : "a";
      });
      line(12, bot + 17, 24, bot + 20, "e");
    });
    for (const [x, w, dy] of widths) tooth(x, bot + 3 + dy * 1, w, 11, false);
    part(() => { for (const [x, w, dy] of widths) ell(x + 3, bot + 14 + dy, 4.6, 3.4, "bcdde"); });
    // 上の義歯
    part(() => {
      poly([[6, top + 3], [16, top - 3], [34, top - 5], [52, top - 3], [62, top + 3], [63, top + 14], [55, top + 11], [34, top + 9], [13, top + 11], [5, top + 14]], (x, y) => {
        const d = y - top;
        return d < 0 ? "e" : d < 5 ? "d" : d < 9 ? "c" : "b";
      });
      line(15, top + 1, 28, top - 2, "W");
      for (const x of [20, 34, 48]) line(x, top + 3, x, top + 7, "c", "d");
    });
    for (const [x, w, dy] of widths) tooth(x, top + 10 - dy, w, 11, true);
    part(() => { for (const [x, w, dy] of widths) ell(x + 3, top + 10 - dy, 4.6, 3.4, "bcdde"); });
    // かちっと噛んだ合図
    if (open === 0 && f < 34) {
      for (const [x, s] of [[3, -1], [64, 1]]) {
        const y = top + 20;
        glint(x, y, "y"); glint(x + s, y, "y");
        glint(x, y - 4, "y"); glint(x + s, y - 5, "y");
        glint(x, y + 4, "y"); glint(x + s, y + 5, "y");
      }
    }
    [[23, 2], [44, 6], [16, 8]].forEach(([x, off], i) => {
      const p = (f + off * 3 + i * 5) % 24;
      if (p < 8) spark(x + i, top + 14, p < 2 || p > 5 ? 1 : 3, "W", "i");
    });
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = k === r && c2 ? c2 : c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return dentures_model_16bit;
},
function(){
const medicine_grinder_yagen_16bit = (() => {
  const S = 76, N = 48, OX = 3, OY = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#15131f", b: "#2b2a3c", c: "#45465e", d: "#666a86", e: "#9aa0bc", W: "#ffffff",
    g: "#47681c", h: "#749a28", i: "#a6c63c", j: "#d6e878",
    w: "#5a2e18", x: "#8e5028", y: "#c07c3c", z: "#eab068"
  };
  function scene(f, t) {
    const wx = Math.round(34 + Math.sin(t * 2) * 11);
    const dip = Math.round(Math.pow((wx - 34) / 11, 2) * -2);
    const wy = 33 + dip;
    const roll = (wx - 34) / 14;
    // 舟形の受け皿 (奥の縁と内側)
    part(() => {
      poly([[3, 37], [10, 40], [20, 43], [48, 43], [58, 40], [65, 37], [58, 49], [10, 49]], "a");
      curve([[3, 37], [12, 42], [24, 45], [44, 45], [56, 42], [65, 37]], 1.6, 1.6, "cde");
      ell(34, 48, 20, 3.4, "ghhi");
    });
    // 円盤の車輪
    part(() => {
      ell(wx, wy, 15, 15, "abbccde");
      ell(wx, wy, 11.5, 11.5, "a");
      ell(wx, wy, 10.5, 10.5, "bccd");
    });
    for (let k = 0; k < 4; k++) {
      const a = roll + k * Math.PI / 2;
      seg(wx + Math.cos(a) * 5, wy + Math.sin(a) * 5, wx + Math.cos(a) * 9, wy + Math.sin(a) * 9, 1.1, 1.1, "de");
    }
    // 受け皿の手前
    part(() => {
      poly([[3, 38], [12, 44], [24, 47], [44, 47], [56, 44], [65, 38], [63, 46], [56, 55], [46, 58], [22, 58], [12, 55], [5, 46]], (x, y) => {
        const d = y - 46 + Math.abs(x - 34) * 0.18;
        return d < 2 ? "d" : d < 8 ? "c" : "b";
      });
      curve([[3, 38], [12, 44], [24, 47], [44, 47], [56, 44], [65, 38]], 1.3, 1.3, "de");
      line(13, 49, 22, 52, "e"); line(23, 52, 27, 52, "e");
    });
    for (const x of [14, 44]) part(() => { rect(x, 58, 11, 5, "b"); rect(x, 58, 11, 1, "d"); rect(x, 61, 11, 2, "a"); });
    // 軸(車輪の中心を通る木の握り)
    part(() => {
      seg(wx - 17, wy + 1, wx + 17, wy - 1, 2.6, 2.6, "wxyz");
      for (const s of [-1, 1]) seg(wx + s * 14, wy - s, wx + s * 18, wy - s, 3.4, 3.4, "wxyz");
    });
    part(() => { ell(wx, wy, 4.4, 4.4, "cdeW"); ell(wx, wy, 1.8, 1.8, "xyz"); });
    // こぼれた粉
    part(() => { ell(8, 62, 5.5, 3, "ghij"); ell(61, 62, 4.5, 2.6, "ghij"); });
    // 舞う薬草の粉
    const dir = Math.cos(t * 2) >= 0 ? -1 : 1;
    const speed = Math.abs(Math.cos(t * 2));
    if (speed > 0.3) {
      for (let k = 0; k < 7; k++) {
        const u = ((f * 2 + k * 7) % 16) / 16;
        const x = wx + dir * (11 + u * 10 + (k % 3) * 2);
        const y = 40 - Math.sin(u * Math.PI) * (6 + (k % 4) * 3);
        glint(x, y, k % 2 ? "i" : "h");
        if (u < 0.6) { glint(x + 1, y, "g"); glint(x, y - 1, k % 2 ? "j" : "i"); }
      }
    }
    if (f % 24 < 6) spark(wx - 7, wy - 8, f % 24 < 2 || f % 24 > 3 ? 1 : 2, "W", "e");
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function curve(p, r0, r1, ramp, over) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = k === r && c2 ? c2 : c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return medicine_grinder_yagen_16bit;
},
function(){
const skin_cross_section_16bit = (() => {
  const S = 72, N = 48, OX = 0, OY = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#a84a56", b: "#d0706c", c: "#ee9686", d: "#ffb8a0", e: "#ffd8c0", f: "#fff0e0",
    m: "#c87c14", n: "#eaa41c", y: "#ffcc34", Y: "#ffe87a", W: "#ffffff",
    h: "#3a2018", i: "#6e4028", s: "#3c9cd8", t: "#a8e4ff", r: "#c82c3c", u: "#3c64c8", p: "#8c3a5c"
  };
  function scene(f, t) {
    const sw = Math.sin(t);
    // 正面: 表皮・真皮・脂肪
    part(() => {
      area(6, 27, 49, 66, (x, y) => {
        const w = Math.sin(x * 0.55) * 1.3;
        if (y < 33 + w) return y < 29 ? "c" : "b";
        if (y < 51 + Math.sin(x * 0.35) * 1.2) return "d";
        return "m";
      });
      for (let k = 0; k < 22; k++) px(8 + (k * 17) % 41, 36 + (k * 11) % 14, k % 2 ? "c" : "e", "d");
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 7; i++) {
          const x = 9 + i * 7 + (j % 2) * 3, y = 54 + j * 5;
          if (x < 49) ell(x, y, 3.8, 3, "mnyY", "mnyY");
        }
      }
    });
    // 側面
    part(() => {
      poly([[50, 27], [65, 15], [65, 54], [50, 66]], (x, y) => {
        const v = y + (x - 50) * 0.8;
        if (v < 33) return "b";
        if (v < 51) return "c";
        return ((x + y) % 7 < 2) || (v % 5 < 1) ? "m" : "n";
      });
    });
    // 上面
    part(() => {
      poly([[6, 27], [21, 15], [65, 15], [50, 27]], (x, y) => y < 18 ? "f" : y < 24 ? "e" : "d");
      for (const [x, y] of [[17, 23], [26, 19], [31, 24], [42, 18], [47, 23], [56, 18], [37, 21]]) { px(x, y, "a"); px(x + 1, y, "b"); }
    });
    // 血管
    line(8, 48, 20, 45, "r"); line(20, 45, 30, 49, "r"); line(30, 49, 48, 46, "r");
    line(8, 50, 22, 48, "u"); line(22, 48, 32, 51, "u"); line(32, 51, 48, 49, "u");
    // 汗腺と汗の管
    const duct = [[37, 27], [35, 31], [38, 35], [35, 39], [37, 42]];
    for (let i = 0; i < duct.length - 1; i++) line(duct[i][0], duct[i][1], duct[i + 1][0], duct[i + 1][1], "p");
    for (const [x, y] of [[35, 43], [39, 42], [37, 45]]) { ell(x, y, 2.6, 2.2, "p"); px(x, y, "d"); }
    // 毛根
    for (const x of [15, 26]) {
      seg(x, 27, x + 5, 43, 1.8, 2.2, "a");
      ell(x + 5.5, 44, 3, 3, "aab");
      line(x, 27, x + 5, 43, "h");
      px(x + 5, 44, "h"); px(x + 6, 44, "h");
      ell(x + 6, 34, 2.4, 1.8, "nyY");
    }
    // 毛
    const hair = (x, y, len, off) => {
      const s = Math.sin(t * 2 + off) * 2.6;
      part(() => curve(bez([x, y], [x - 2, y - len * 0.7], [x + 2 + s, y - len], 10), 1.3, 0.6, "hi"));
    };
    hair(25, 19, 12, 0.6);
    hair(45, 20, 13, 1.8);
    hair(56, 17, 10, 2.6);
    hair(15, 26, 15, 0);
    hair(26, 26, 13, 1.1);
    // ぷくりと出る汗
    const drop = (x, y, off, max) => {
      const c = (f + off) % 48;
      if (c < 36) {
        const r = 0.9 + Math.min(1, c / 24) * max;
        part(() => { ell(x, y - r * 0.6, r, r, "sstt"); if (r > 1.6) px(x - 1, y - r, "W"); });
      } else if (c < 44) {
        spark(x, y - 2, c < 40 ? 2 : 3, "t", "s");
      }
    };
    drop(37, 26, 0, 3.4);
    drop(52, 22, 22, 2.4);
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function curve(p, r0, r1, ramp, over) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp, over);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = k === r && c2 ? c2 : c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return skin_cross_section_16bit;
},
function(){
const ahoge_hair_16bit = (() => {
  const S = 71, N = 48, OX = -1, OY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#3e1e14", b: "#62301c", c: "#8a4826", d: "#b56a32", e: "#dc9648", y: "#ffd488",
    s: "#d88c6c", t: "#f4b48c", u: "#ffd8b8", g: "#1c6a72", h: "#2a94a0", i: "#56c0c4", W: "#ffffff", l: "#ffcc34"
  };
  function scene(f, t) {
    // ばねのように弾む
    const c = f % 24;
    const spring = Math.cos(c * Math.PI / 4) * Math.exp(-c / 9);
    const head = c < 3 ? 1 : 0;
    // 首と服
    part(() => { rect(28, 53, 13, 8, "t"); rect(28, 53, 13, 3, "s"); });
    part(() => {
      poly([[14, 66], [19, 59], [28, 57], [34, 61], [40, 57], [49, 59], [54, 66]], (x, y) => y < 61 ? "i" : x < 40 ? "h" : "g");
    });
    // 耳
    for (const [x, ramp] of [[14, "stu"], [54, "sst"]]) part(() => { ell(x, 45 + head, 4, 5.5, ramp); ell(x, 45 + head, 1.6, 2.6, "s"); });
    // 後ろ頭
    part(() => {
      ell(34, 40 + head, 20, 18.5, "abccdde");
      poly([[15, 40], [14, 52], [19, 51], [19, 58], [25, 53], [29, 60], [34, 54], [40, 60], [43, 53], [49, 57], [49, 51], [55, 52], [53, 40]], (x) => x < 26 ? "c" : x < 44 ? "b" : "a");
    });
    // つむじと毛流れ
    const flow = (a, b, d, col) => {
      const p = bez([a[0], a[1] + head], [b[0], b[1] + head], [d[0], d[1] + head], 12);
      for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], col, "abcde");
    };
    flow([36, 27], [22, 30], [17, 46], "b");
    flow([36, 27], [28, 37], [24, 52], "b");
    flow([36, 27], [40, 40], [35, 53], "a");
    flow([36, 27], [50, 33], [50, 48], "a");
    flow([34, 26], [22, 27], [18, 37], "e");
    flow([34, 28], [26, 34], [22, 44], "d");
    flow([38, 28], [48, 32], [51, 40], "c");
    // 天使の輪
    for (let x = 20; x <= 45; x++) {
      const y = 30 + head + Math.round((x - 31) * (x - 31) / 38) + ((x % 3) === 0 ? 1 : 0);
      if (x % 9 !== 0) { px(x, y, "e", "abcd"); if (x > 23 && x < 34) px(x, y - 1, "y", "abcde"); }
    }
    // アホ毛
    const root = [35, 23 + head];
    const tip = [47 + spring * 7, 13 - spring * 6 + Math.abs(spring) * 2];
    const ctrl = [33 - spring * 2, 3 - spring * 2 + 2];
    part(() => {
      curve(bez(root, ctrl, tip, 14), 3, 0.8, "bcde");
      curve(bez([root[0] - 1, root[1] - 3], [ctrl[0] - 1, ctrl[1] + 1], [tip[0] - 5, tip[1] - 4], 10), 0.6, 0.6, "y", "de");
    });
    // 弾む動きの線
    if (c < 10) {
      const r = c < 5 ? 0 : 2;
      for (const [x, y, dx, dy] of [[55, 8, 1, -1], [58, 15, 1, 0], [56, 21, 1, 1]]) {
        for (let i = 0; i < 3; i++) glint(x + (i + r) * dx, y + (i + r) * dy, "l");
      }
      for (let i = 0; i < 3; i++) { glint(22 - i - r, 12 - i, "l"); glint(20 - i - r, 19, "l"); }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function curve(p, r0, r1, ramp, over) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp, over);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ahoge_hair_16bit;
},
function(){
const third_eye_16bit = (() => {
  const S = 71, N = 48, OX = 1, OY = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#2a1848", b: "#44286e", c: "#643c98", d: "#8e5cc4",
    s: "#c4785c", t: "#e8a47c", u: "#fcc8a0", v: "#ffe0c0", W: "#ffffff",
    m: "#a86408", y: "#f4b01c", Y: "#ffe450", p: "#b44cf0", q: "#e0a0ff", r: "#e87884", l: "#7a3048"
  };
  function scene(f, t) {
    const ease = u => u * u * (3 - 2 * u);
    const open = f < 8 ? 0 : f < 22 ? ease((f - 8) / 14) : f < 38 ? 1 : f < 46 ? 1 - ease((f - 38) / 8) : 0;
    // 後ろ髪
    part(() => { poly([[8, 58], [8, 30], [13, 16], [23, 9], [34, 7], [45, 9], [55, 16], [60, 30], [60, 58], [54, 54], [52, 60], [46, 50], [22, 50], [16, 60], [14, 54]], (x) => x < 34 ? "b" : "a"); });
    // 顔の上半分
    part(() => {
      poly([[14, 22], [54, 22], [54, 48], [51, 55], [44, 58], [24, 58], [17, 55], [14, 48]], (x, y) => x < 18 ? "u" : x > 50 ? "t" : y > 55 ? "t" : "v");
    });
    // 鼻すじと頬
    line(34, 49, 33, 53, "t"); line(33, 54, 35, 54, "s");
    ell(21, 52, 3, 1.6, "r"); ell(47, 52, 3, 1.6, "r");
    // 伏せた両目
    for (const [x, d] of [[19, -1], [39, 1]]) {
      const up = open > 0.9;
      curve(bez([x, 45], [x + 5, up ? 48 : 49], [x + 10, 45], 8), 1, 1, "l");
      px(d < 0 ? x - 1 : x + 11, 44, "l");
      line(x + 3, 49, x + 3, 49, "l"); px(x + 7, 49, "l");
      curve(bez([x, 39], [x + 5, 36], [x + 10, 39 + (d < 0 ? 1 : -1)], 8), 1, 0.8, "b");
    }
    // 前髪 (中央は分けて額を見せる)
    part(() => {
      poly([[11, 34], [12, 18], [22, 10], [34, 8], [46, 10], [56, 18], [57, 34], [53, 28], [52, 41], [47, 26], [44, 34], [40, 18], [34, 14], [28, 18], [24, 34], [21, 26], [16, 41], [15, 28]], (x, y) => y < 14 ? "d" : x < 30 ? "c" : x < 38 ? "c" : "b");
      for (const p of [[[34, 11], [22, 14], [15, 30]], [[34, 11], [27, 16], [22, 27]], [[34, 11], [45, 16], [50, 30]], [[34, 11], [40, 16], [43, 27]]]) {
        const q = bez(p[0], p[1], p[2], 10);
        for (let i = 0; i < 10; i++) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], p[2][0] < 25 ? "d" : "a", "bcd");
      }
      line(18, 17, 28, 11, "q", "cd");
    });
    for (const x of [12, 56]) part(() => seg(x, 28, x + (x < 34 ? -1 : 1), 56, 3.2, 1.2, "abcd"));
    // 第三の目
    const cx = 34, cy = 27;
    const half = 9.5, w = open * 5.4;
    const almond = (ww, col) => area(cx - 7, cy - 11, cx + 7, cy + 11, (x, y) => {
      const v = (y - cy) / half;
      if (Math.abs(v) >= 1) return null;
      return Math.abs(x - cx) <= ww * (1 - v * v) ? col(x, y) : null;
    });
    part(() => {
      almond(6, () => "t");
      if (w > 0.6) {
        almond(w, (x, y) => {
          const d = Math.hypot((x - cx) * 1.15, (y - cy) * 0.75);
          return d < 1.6 ? "a" : d < 3.6 ? "Y" : d < 5.4 ? "y" : "m";
        });
        px(cx - 1, cy - 3, "W"); px(cx - 1, cy - 2, "W");
        line(cx, cy - 2, cx, cy + 2, "a", "aY");
      } else {
        almond(3.6, x => x < cx ? "u" : "s");
        line(cx, cy - 8, cx, cy + 8, "m");
        line(cx, cy - 4, cx, cy + 4, "y");
      }
    });
    px(cx, cy - 11, "y"); px(cx, cy + 11, "y");
    // 紫の光
    if (open > 0.6) {
      const pulse = (f % 8);
      for (let k = 0; k < 8; k++) {
        const ang = k * Math.PI / 4 + Math.PI / 8;
        for (let i = 0; i < 5; i++) {
          const r = 11 + i * 1.3 + (pulse % 4) * 1.6 + (k % 2) * 2;
          glint(cx + Math.cos(ang) * r * 1.1, cy + Math.sin(ang) * r, i < 2 ? "q" : "p");
        }
      }
      for (const [x, y] of [[6, 12], [62, 14], [5, 40], [63, 38], [34, 3]]) {
        if ((f + x) % 12 < 7) spark(x, y, (f + x) % 12 < 2 ? 1 : 2, "q", "p");
      }
    } else if (open > 0.05) {
      for (const [x, y] of [[cx - 9, cy], [cx + 9, cy]]) { glint(x, y, "q"); glint(x + (x < cx ? -1 : 1), y, "p"); }
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function curve(p, r0, r1, ramp, over) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp, over);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = k === r && c2 ? c2 : c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return third_eye_16bit;
},
function(){
const electromagnet_coil_16bit = (() => {
  const S = 72, N = 48, OX = 1, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#4c5470", b: "#7a86a4", c: "#aebbd4", d: "#dce6f8", W: "#ffffff",
    r: "#8e1c1c", q: "#cc3420", p: "#f4642c", o: "#ffa458",
    y: "#ffd830", Y: "#fff6a0", g: "#1c6a3c", h: "#2ea04c", i: "#6cd064", m: "#2a2a3e", n: "#4a4a66"
  };
  function scene(f, t) {
    const on = f < 30;
    // 導線
    part(() => {
      curve([[17, 21], [8, 24], [5, 36], [5, 50], [10, 53]], 1.3, 1.3, "rqp");
      curve([[43, 21], [42, 32], [40, 40], [39, 47], [36, 53]], 1.3, 1.3, "rqp");
    });
    // 鉄釘
    part(() => {
      seg(9, 17, 56, 17, 3.2, 3.2, "abcd");
      poly([[56, 14], [64, 17.5], [56, 21]], (x, y) => y < 17 ? "c" : "a");
    });
    part(() => { rect(7, 9, 4, 17, "b"); rect(7, 9, 1, 17, "d"); rect(10, 9, 1, 17, "a"); });
    // コイル
    part(() => {
      for (let k = 0; k < 9; k++) {
        const x = 16 + k * 3.6;
        seg(x, 11, x + 2.4, 23, 2, 2, "rqpo");
      }
    });
    for (let k = 0; k < 9; k++) {
      const x = 16 + k * 3.6;
      line(x + 2, 10, x + 4.4, 22, "r", "rqpo");
    }
    // 乾電池
    part(() => {
      rect(10, 47, 27, 13, "h");
      rect(10, 49, 27, 3, "i");
      rect(10, 56, 27, 4, "g");
      rect(27, 47, 10, 13, "n");
      rect(27, 49, 10, 3, "c");
      rect(27, 56, 10, 4, "m");
    });
    part(() => { rect(37, 50, 3, 7, "c"); rect(37, 50, 3, 2, "d"); });
    part(() => { rect(8, 49, 2, 9, "c"); });
    line(15, 54, 21, 54, "Y"); line(18, 51, 18, 57, "Y");
    line(30, 54, 34, 54, "W");
    // 通電の光
    if (on) {
      const paths = [[[36, 53], [39, 47], [40, 40], [42, 32], [43, 21]], [[17, 21], [8, 24], [5, 36], [5, 50], [10, 53]]];
      paths.forEach(p => {
        for (let i = 0; i < p.length - 1; i++) {
          for (let s = 0; s < 6; s++) {
            const u = s / 6, x = p[i][0] + (p[i + 1][0] - p[i][0]) * u, y = p[i][1] + (p[i + 1][1] - p[i][1]) * u;
            if ((i * 6 + s - f * 2 + 96) % 12 < 3) { px(x, y, "Y"); px(x + 1, y, "y"); }
          }
        }
      });
      const k = Math.floor(f / 2) % 9;
      for (const [n, col] of [[k, "Y"], [(k + 8) % 9, "y"], [(k + 4) % 9, "Y"]]) {
        const x = 16 + n * 3.6;
        line(x, 11, x + 2.4, 23, col, "rqpo");
      }
      if (f % 8 < 4) {
        for (const [x, y, dx, dy] of [[24, 6, -1, -1], [31, 5, 0, -1], [38, 6, 1, -1], [62, 11, 1, -1], [64, 24, 1, 1]]) {
          glint(x, y, "y"); glint(x + dx, y + dy, "y"); glint(x + dx * 2, y + dy * 2, "y");
        }
      }
    }
    // クリップ (吸い付いて落ちる)
    const clip = (x, y, ang) => part(() => {
      const L = p => rot(p, x, y, ang);
      const path = L([[x + 1, y - 2], [x + 1, y + 6], [x - 1, y + 7], [x - 3, y + 5], [x - 3, y - 5], [x, y - 7], [x + 4, y - 4], [x + 4, y + 7], [x + 1, y + 10]]);
      for (let i = 0; i < path.length - 1; i++) seg(path[i][0], path[i][1], path[i + 1][0], path[i + 1][1], 0.9, 0.9, "cdW");
    });
    const lift = (start, end) => {
      if (f < start) return 0;
      if (f < start + 6) return Math.pow((f - start) / 6, 2);
      if (f < end) return 1;
      if (f < end + 6) return 1 - Math.pow((f - end) / 6, 2);
      return 0;
    };
    const a = lift(3, 30), b = lift(8, 31);
    clip(57, 53 - a * 24, 0.9 * (1 - a) + Math.sin(t * 4) * 0.08 * a);
    clip(46 + b * 3, 57 - b * 15, 1.5 - b * 1.9);
    if (f >= 36 && f < 40) for (const x of [44, 49, 55, 61]) glint(x, 64, "b");
    if (f >= 9 && f < 14) spark(60, 25, 2, "Y", "y");
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function curve(p, r0, r1, ramp, over) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp, over);
    }
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = k === r && c2 ? c2 : c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return electromagnet_coil_16bit;
},
function(){
const pet_bottle_rocket_16bit = (() => {
  const S = 76, N = 48, OX = -1, OY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#6c9cc4", b: "#9cccea", c: "#c8e8fa", d: "#eaf8ff", W: "#ffffff",
    w: "#1c6cc8", x: "#30a0ec", z: "#8cdcff",
    r: "#a41c2a", q: "#e43434", p: "#ff7c5c", m: "#3c3c54", n: "#62647e", o: "#8e92aa",
    y: "#ffd030", g: "#b06c24", h: "#da9a40"
  };
  function scene(f, t) {
    let up = 0;
    if (f >= 10 && f < 18) up = 7 * Math.sin(((f - 10) / 8) * Math.PI / 2);
    else if (f >= 18 && f < 28) up = 7;
    else if (f >= 28 && f < 40) up = 7 * (1 - Math.pow((f - 28) / 12, 2));
    up = Math.round(up);
    const shake = f >= 4 && f < 10 ? (f % 2) : 0;
    const x = 36 + shake, y = 13 - up;
    // 発射台
    part(() => {
      for (const s of [-1, 1]) seg(36 + s * 10, 55, 36 + s * 17, 63, 1.8, 1.8, "mno");
    });
    part(() => { rect(18, 56, 37, 5, "h"); rect(18, 56, 37, 1, "y"); rect(18, 59, 37, 2, "g"); });
    part(() => { rect(30, 49, 3, 7, "n"); rect(40, 49, 3, 7, "n"); rect(29, 49, 5, 2, "o"); rect(39, 49, 5, 2, "o"); });
    // 噴き出す水
    if (f >= 10 && f < 34) {
      const nozzle = y + 39;
      const width = f < 26 ? 1 : 1 - (f - 26) / 8;
      part(() => {
        poly([[x - 2, nozzle], [x + 2, nozzle], [x + 2 + 7 * width, 57], [x - 2 - 7 * width, 57]], (qx, qy) => {
          const v = (qy * 2 - f * 5 + Math.abs(qx - x) * 3 + 400) % 9;
          return Math.abs(qx - x) < 2 ? (v < 4 ? "W" : "z") : v < 3 ? "z" : v < 6 ? "x" : "w";
        });
        for (const s of [-1, 1]) ell(x + s * (8 * width + 2), 56, 4 * width + 0.5, 2.5, "wxzW");
      });
      for (let k = 0; k < 14; k++) {
        const u = ((f * 3 + k * 5) % 16) / 16;
        const s = k % 2 ? 1 : -1;
        const qx = x + s * (5 + u * (12 + (k % 4) * 3));
        const qy = 56 - Math.sin(u * Math.PI) * (4 + (k % 5) * 3);
        glint(qx, qy, "x"); glint(qx + 1, qy, "z");
        if (u < 0.5) glint(qx, qy + 1, "w");
      }
    }
    // 口とふた
    part(() => { rect(x - 3, y + 32, 7, 5, "c"); rect(x + 1, y + 32, 3, 5, "a"); rect(x - 4, y + 33, 9, 2, "d"); });
    part(() => { rect(x - 3, y + 37, 7, 3, "n"); rect(x - 3, y + 37, 7, 1, "o"); });
    // 透明な胴と中の水
    const water = y + (f < 10 ? 17 : f < 26 ? 17 + (f - 10) * 0.9 : f < 40 ? 31 : 17);
    part(() => {
      for (let j = 0; j <= 32; j++) {
        const yy = y + j;
        let hw = j < 4 ? 6 + j * 0.9 : 10;
        if (j === 14 || j === 15) hw = 9;
        if (j > 25) hw = 10 - (j - 25) * 1.0;
        for (let i = -Math.round(hw); i <= Math.round(hw); i++) {
          const v = i / (hw + 0.5);
          const wet = yy > water + Math.round(Math.sin(i * 0.5 + t * 4));
          px(x + i, yy, wet ? (v < -0.6 ? "z" : v < 0.45 ? "x" : "w") : (v < -0.75 ? "b" : v < -0.35 ? "d" : v < 0.45 ? "c" : v < 0.75 ? "b" : "a"));
        }
      }
      line(x - 7, y + 6, x - 7, y + 23, "W");
      line(x - 5, y + 7, x - 5, y + 10, "W");
      line(x - 9, y + 14, x + 9, y + 14, "a");
      px(x + 3, water + 4, "d"); px(x - 2, water + 8, "d");
    });
    // ラベル帯
    part(() => { rect(x - 10, y + 17, 21, 5, "y"); rect(x + 5, y + 17, 6, 5, "g"); rect(x - 10, y + 17, 21, 1, "W"); });
    // 先端の丸帽
    part(() => {
      for (let j = 0; j < 8; j++) {
        const hw = Math.sqrt(1 - Math.pow((7 - j) / 8, 2)) * 7;
        for (let i = -Math.round(hw); i <= Math.round(hw); i++) px(x + i, y - 8 + j, i < -hw * 0.5 ? "p" : i < hw * 0.4 ? "q" : "r");
      }
      rect(x - 8, y - 1, 17, 2, "q"); rect(x + 4, y - 1, 5, 2, "r");
    });
    px(x - 3, y - 6, "W"); px(x - 4, y - 5, "W");
    // 羽根
    for (const s of [-1, 1]) {
      part(() => poly([[x + s * 9, y + 21], [x + s * 18, y + 36], [x + s * 18, y + 41], [x + s * 8, y + 31]], (qx, qy) => s < 0 ? (qy < y + 30 ? "p" : "q") : (qy < y + 30 ? "q" : "r")));
    }
    part(() => { poly([[x - 1, y + 22], [x + 2, y + 22], [x + 2, y + 33], [x - 1, y + 33]], "q"); line(x - 1, y + 24, x - 1, y + 31, "p"); });
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return pet_bottle_rocket_16bit;
},
function(){
const anemometer_16bit = (() => {
  const S = 71, N = 48, OX = -1, OY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#48526e", b: "#737f9c", c: "#a6b2ca", d: "#d8e2f2", W: "#ffffff",
    r: "#a81c2a", q: "#e43a34", p: "#ff8058", o: "#ffb088", g: "#2a5a9c", h: "#3c8cd8", i: "#8ccaff", y: "#ffd848"
  };
  function scene(f, t) {
    const th = t * 2 + 0.75 * Math.sin(t);
    const speed = 1 + 0.375 * Math.cos(t);
    const va = Math.sin(t) * 0.55 + Math.sin(t * 3) * 0.18;
    // 柱と台座
    part(() => { poly([[23, 65], [26, 59], [43, 59], [46, 65]], (x, y) => y < 61 ? "d" : x < 35 ? "c" : "b"); });
    part(() => { rect(32, 17, 5, 43, "c"); rect(32, 17, 2, 43, "d"); rect(35, 17, 2, 43, "a"); });
    part(() => { rect(30, 55, 9, 4, "b"); rect(30, 55, 9, 1, "d"); });
    // 矢羽根
    const vy = 41;
    const V = (u, v) => [34 + Math.cos(va) * u, vy + Math.sin(va) * u * 0.5 + v];
    part(() => {
      const a = V(-23, 0), b = V(22, 0);
      seg(a[0], a[1], b[0], b[1], 1.6, 1.6, "abcd");
    });
    part(() => poly([V(-28, 0), V(-19, -6), V(-19, 6)], (x, y) => y < V(-22, 0)[1] ? "p" : "r"));
    part(() => poly([V(12, -1), V(20, -10), V(28, -10), V(23, 0), V(28, 9), V(20, 9), V(12, 1)], (x, y) => y < V(18, 0)[1] ? "q" : "r"));
    line(V(16, -2)[0], V(16, -2)[1], V(22, -8)[0], V(22, -8)[1], "o", "qr");
    part(() => ell(34.5, vy, 4, 4, "abcdW"));
    // 回る椀
    const cups = [0, 1, 2].map(k => {
      const a = th + k * Math.PI * 2 / 3;
      return { a, x: 34.5 + Math.cos(a) * 21, y: 17 + Math.sin(a) * 6.5, z: Math.sin(a) };
    }).sort((m, n) => m.z - n.z);
    const cup = c => {
      part(() => seg(34.5, 17, c.x, c.y, 1.3, 1.3, "abcd"));
      part(() => {
        const r = 7.4 + c.z * 1.2;
        // 開口の向き(回転の接線): 横向きは半球、正面は内側、背面は丸い外側
        const side = -Math.sin(c.a) >= 0 ? 1 : -1, depth = Math.cos(c.a), w = Math.abs(depth);
        area(c.x - r, c.y - r, c.x + r, c.y + r, (x, y) => {
          const nx = (x - c.x) / r, ny = (y - c.y) / r, d = nx * nx + ny * ny;
          const mouth = w > 0.08 && (nx * nx) / (w * w) + ny * ny < 1;
          if (d >= 1 || (nx * side > 0.12 && !mouth)) return null;
          if (mouth && depth > 0) return (nx * nx) / (w * w) + ny * ny > 0.62 ? "o" : ny < -0.1 ? "r" : "q";
          const v = -0.45 * nx - 0.6 * ny + 0.6 * Math.sqrt(1 - d);
          return v > 0.75 ? "o" : v > 0.35 ? "p" : v > -0.15 ? "q" : "r";
        });
        px(c.x - side * r * 0.45, c.y - r * 0.5, "W");
      });
    };
    cups.filter(c => c.z < 0).forEach(cup);
    part(() => { ell(34.5, 16, 4.4, 4.4, "abcdW"); rect(33, 9, 4, 4, "c"); rect(33, 9, 1, 4, "d"); });
    cups.filter(c => c.z >= 0).forEach(cup);
    // 風の線
    const len = Math.round(3 + speed * 3);
    [[5, 27, 0], [52, 33, 17], [7, 52, 31], [50, 50, 8]].forEach(([x, y, off]) => {
      const u = (f * 2 + off) % 16;
      for (let k = 0; k < len; k++) glint(x + u * 0.6 + k, y + (k > len - 3 ? -1 : 0), k < len / 2 ? "i" : "h");
    });
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return anemometer_16bit;
},
function(){
const paramecium_16bit = (() => {
  const S = 76, N = 48, OX = 4, OY = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#2e7a4c", b: "#48a45c", c: "#74cc6c", d: "#a4e884", e: "#d0f8ac", W: "#f4ffe4",
    r: "#c02c40", q: "#f0545c", p: "#ffa09c", n: "#5c8c3c", y: "#f0d44c", s: "#3cb4b0", t: "#a8ece0"
  };
  function scene(f, t) {
    const ang = -0.62 + Math.sin(t) * 0.22;
    const cx = 34 + Math.sin(t) * 1.6, cy = 34 + Math.cos(t * 2) * 1.4;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    // 草履形の輪郭 (前が丸く後ろがやや細い、片側がくびれる)
    const half = u => {
      const n = u / 25;
      if (Math.abs(n) >= 1) return 0;
      return Math.pow(1 - n * n, 0.55) * (12.6 - n * 1.6);
    };
    const lower = u => half(u) - 3 * Math.exp(-Math.pow((u - 4) / 8, 2));
    // 繊毛
    const cilia = (u, v, du, dv, i) => {
      const wave = Math.sin(t * 6 - i * 0.8) * 2.2;
      const len = Math.hypot(du, dv) || 1;
      const nx = du / len, ny = dv / len;
      const a = P(u, v), m = P(u + nx * 2.4 + ny * wave * 0.3, v + ny * 2.4 - nx * wave * 0.3), b = P(u + nx * 4.4 + ny * wave, v + ny * 4.4 - nx * wave);
      line(a[0], a[1], m[0], m[1], "a");
      line(m[0], m[1], b[0], b[1], "b");
    };
    let i = 0;
    for (let u = -22; u <= 22; u += 3.4) { cilia(u, -half(u), u * 0.012, -1, i); i++; }
    for (let a = -1.1; a <= 1.1; a += 0.55) { cilia(24.4, Math.sin(a) * 6, Math.cos(a), Math.sin(a), i); i++; }
    for (let u = 22; u >= -22; u -= 3.4) { cilia(u, lower(u), u * 0.012, 1, i); i++; }
    for (let a = -1.1; a <= 1.1; a += 0.55) { cilia(-24.4, Math.sin(a) * 5, -Math.cos(a), Math.sin(a), i); i++; }
    // 体
    part(() => {
      area(0, 0, S - 1, S - 1, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        const top = half(u), bot = lower(u);
        if (Math.abs(u) >= 25 || v < -top || v > bot) return null;
        const rim = Math.min(v + top, bot - v, 25 - Math.abs(u));
        if (rim < 1.6) return v < 0 ? "c" : "b";
        if (rim < 3.2) return v < 0 ? "e" : "c";
        return (x + y) % 2 === 0 && v < -2 ? "e" : "d";
      });
    });
    // くぼみ(口)
    const g0 = P(14, 6), g1 = P(4, 4), g2 = P(-2, 0);
    curve(bez(g0, g1, g2, 8), 1.8, 0.8, "bc");
    // 収縮胞
    for (const [u, off] of [[-15, 0], [15, 24]]) {
      const r = 2 + (((f + off) % 48) < 36 ? ((f + off) % 48) / 36 : 0) * 1.8;
      const q = P(u, -2);
      part(() => { ell(q[0], q[1], r, r, "stt"); });
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3;
        px(q[0] + Math.cos(a) * (r + 2.6), q[1] + Math.sin(a) * (r + 2.6), "s", "de");
      }
    }
    // 核と赤い粒
    const n0 = P(-3, -4);
    part(() => ell(n0[0], n0[1], 5.4, 4.4, "nccd"));
    [[5, -6, 2.4], [-9, 3, 2.6], [9, -1, 2], [-2, 6, 2.2], [-19, 2, 1.6], [19, -3, 1.6]].forEach(([u, v, r], k) => {
      const q = P(u + Math.sin(t + k) * 1.4, v + Math.cos(t * 2 + k) * 0.8);
      part(() => { ell(q[0], q[1], r, r, "rqp"); });
    });
    [[2, 3], [-12, -5], [13, -6], [-6, 8]].forEach(([u, v]) => { const q = P(u, v); px(q[0], q[1], "y", "cde"); px(q[0] + 1, q[1], "n", "cde"); });
    const h0 = P(-16, -7), h1 = P(-7, -10);
    line(h0[0], h0[1], h1[0], h1[1], "W", "cde");
    // 泳ぐ泡
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % 48) / 48;
      const q = P(-26 - u * 8, (k % 2 ? 1 : -1) * (5 + u * 7));
      glint(q[0], q[1], "s"); glint(q[0] + 1, q[1], "t"); glint(q[0], q[1] + 1, "t");
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function curve(p, r0, r1, ramp, over) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp, over);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return paramecium_16bit;
},
function(){
const vietnam_aodai_16bit = (() => {
  const S = 76, N = 48, OX = 1, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#3c82b4", b: "#66b0d8", c: "#96d4ee", d: "#c4ecfa", e: "#eafaff",
    s: "#a8a4c0", u: "#e4e2f0", W: "#ffffff",
    h: "#1e1830", i: "#3c3058", t: "#d8946c", v: "#ffd4b0", r: "#f08890",
    m: "#8a5a1c", n: "#c0903c", o: "#e8c468", p: "#fce8a4", q: "#e85a78", g: "#3c9c60"
  };
  function scene(f, t) {
    const w = Math.sin(t), w2 = Math.sin(t * 2 - 1.2);
    // 後ろの裾
    part(() => {
      poly([[30, 40], [40, 40], [49 + w * 2, 52], [60 + w * 3, 58], [65 + w2 * 2, 63 + w2], [55 + w * 2, 63], [46 + w, 65], [33, 60]], (x, y) => y > 59 ? "a" : "b");
      curve(bez([38, 45], [46, 56], [60 + w * 3, 61], 8), 1, 1, "a");
    });
    // 後ろ髪
    part(() => {
      poly([[24, 18], [42, 18], [44 + w, 30], [50 + w * 2, 40], [44 + w2, 39], [40, 34], [24, 34]], "h");
      curve(bez([39, 24], [42, 33], [48 + w * 2, 39], 8), 1, 0.8, "i");
    });
    // 白い下衣
    part(() => { poly([[26, 42], [33, 42], [31, 65], [20, 65]], (x, y) => x < 25 ? "W" : "u"); line(28, 50, 25, 64, "s"); });
    part(() => { poly([[33, 42], [41, 42], [44, 65], [34, 65]], (x, y) => x < 38 ? "u" : "s"); });
    part(() => { ell(24, 66, 4.5, 2, "mno"); ell(40, 66, 4.5, 2, "mno"); });
    // 胴と前の裾
    part(() => {
      poly([[27, 29], [40, 29], [42, 34], [39, 41], [41, 46], [43 + w, 54], [45 + w * 2, 60], [38 + w * 2, 62], [30 + w, 60], [23 + w, 61], [24, 50], [27, 45], [28, 40], [25, 34]], (x, y) => x < 29 ? "d" : x < 36 ? "d" : "c");
      curve(bez([30, 42], [28, 52], [27 + w, 59], 8), 0.8, 0.8, "e");
      curve(bez([37, 43], [38, 52], [39 + w * 2, 60], 8), 0.8, 0.8, "b");
      line(40, 34, 38, 40, "b");
      // 斜めの合わせ
      line(34, 30, 39, 35, "a");
      px(35, 31, "W"); px(37, 33, "W");
    });
    // 裾の花刺繍
    for (const [x, y] of [[30, 54], [33, 50], [29, 58]]) {
      const dx = Math.round(w * (y - 45) / 15);
      px(x + dx, y, "p"); px(x - 1 + dx, y, "q"); px(x + 1 + dx, y, "q"); px(x + dx, y - 1, "q"); px(x + dx, y + 1, "q"); px(x + 2 + dx, y + 2, "g");
    }
    // 腕
    part(() => { curve([[27, 31], [20, 37], [17, 45]], 3.6, 2.4, "bcde"); });
    part(() => ell(16.5, 48, 2.6, 2.8, "tvv"));
    part(() => { curve([[40, 31], [46, 36], [50 + w2, 42]], 3.6, 2.4, "abcd"); });
    part(() => ell(51 + w2, 44, 2.6, 2.8, "tvv"));
    // 立ち襟
    part(() => { rect(29, 27, 10, 4, "c"); rect(29, 27, 10, 1, "e"); rect(36, 28, 3, 3, "b"); });
    // 顔
    part(() => {
      ell(33.5, 20, 9.5, 8.6, "tvvv");
    });
    part(() => {
      poly([[23, 14], [44, 14], [44, 27], [41, 18], [36, 16], [30, 19], [28, 17], [26, 20], [24, 28], [23, 24]], "h");
      line(30, 15, 38, 15, "i");
    });
    const blink = f % 48 > 40 && f % 48 < 43;
    for (const x of [29, 36]) {
      if (blink) line(x, 22, x + 2, 22, "h");
      else { rect(x, 20, 2, 4, "h"); px(x, 20, "W"); }
    }
    px(27, 24, "r"); px(28, 24, "r"); px(40, 24, "r"); px(39, 24, "r");
    line(33, 26, 34, 26, "q");
    // 三角の笠
    part(() => {
      poly([[33.5, 2], [55, 17], [46, 18.5], [34, 17], [20, 18.5], [12, 17]], (x, y) => {
        const k = (x - 33.5) / (y - 1);
        return k < -0.9 ? "o" : k < -0.2 ? "p" : k < 0.7 ? "o" : "n";
      });
      for (const y of [7, 11, 15]) line(8, y, 60, y, "n", "op");
      line(13, 17, 54, 17, "m", "nop");
    });
    // あご下の紐飾り
    px(33, 29, "q"); px(34, 29, "q"); px(32, 30, "q"); px(35, 30, "q");
    // 風
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const x = 5 + u * 8, y = 36 + k * 9;
      for (let n = 0; n < 5; n++) glint(x + n, y + (n === 4 ? -1 : 0), n < 2 ? "c" : "b");
    }
  }
  function px(x, y, c, over) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function area(x0, y0, x1, y1, fn, over) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, over);
  }
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function seg(x0, y0, x1, y1, r0, r1, ramp, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = ramp.length;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      if (n === 1) return ramp;
      const k = Math.floor((1 - (0.55 * ox + 0.75 * oy) / r) / 2 * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  function curve(p, r0, r1, ramp, over) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, ramp, over);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function line(x0, y0, x1, y1, c, over) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, over);
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "string" ? c : c(x, y)) : null;
    }, over);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!top[i] && g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
      const p = c ? rgb[c] : null;
      d[i * 4] = p ? p[0] : 0; d[i * 4 + 1] = p ? p[1] : 0; d[i * 4 + 2] = p ? p[2] : 0; d[i * 4 + 3] = p ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return vietnam_aodai_16bit;
}
]);
