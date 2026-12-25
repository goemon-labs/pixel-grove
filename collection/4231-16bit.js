window.pixelBatch("4231-16bit",[
function(){
const ice_castle_16bit = (() => {
  const S = 76, N = 48, OX = 3, OY = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#2c5a9c", b: "#3f86c4", c: "#62b4e4", d: "#92d8f4", e: "#c4f0ff", W: "#ffffff",
    m: "#1b3a80", n: "#2a60bc", o: "#4f8ee8", p: "#7a5cc0", s: "#a9c4e8", u: "#e8f4ff"
  };
  function scene(f, t) {
    const tower = (x, top, w, base, roof) => {
      part(() => {
        for (let i = 0; i < w; i++) {
          const v = i / (w - 1);
          rect(x + i, top, 1, base - top, v < 0.18 ? "d" : v < 0.38 ? "e" : v < 0.65 ? "d" : v < 0.85 ? "c" : "b");
        }
        for (let y = top + 7; y < base; y += 7) line(x, y, x + w - 1, y, "c", "de");
      });
      const cx = x + (w - 1) / 2;
      part(() => {
        poly([[x - 2, top + 1], [cx, top - roof], [x + w + 1, top + 1]], (px0) => px0 < cx - 1 ? "c" : px0 < cx + 1 ? "e" : "b");
        rect(x - 1, top, w + 2, 2, "u");
      });
    };
    const flag = (x, y, dir) => {
      line(x, y, x, y - 6, "m");
      part(() => {
        for (let i = 1; i <= 8; i++) {
          const dy = Math.round(Math.sin(t * 3 - i * 0.8) * 1.3 * i / 6);
          const h = i > 6 ? 2 : 4;
          rect(x + i * dir, y - 6 + dy, 1, h, "o");
          px(x + i * dir, y - 6 + dy + h - 1, "n");
        }
      });
      px(x, y - 7, "u");
    };
    flag(36, 10, 1);
    flag(13, 24, 1);
    flag(59, 24, -1);
    tower(31, 23, 11, 56, 13);
    tower(9, 34, 9, 60, 11);
    tower(55, 34, 9, 60, 11);
    tower(20, 38, 8, 60, 10);
    tower(45, 38, 8, 60, 10);
    // 中央の城壁
    part(() => {
      for (let x = 18; x <= 54; x++) {
        const v = (x - 18) / 36;
        const top = Math.floor((x - 18) / 4) % 2 === 0 ? 45 : 48;
        for (let y = top; y < 61; y++) px(x, y, y === top ? "u" : v < 0.3 ? "e" : v < 0.7 ? "d" : "c");
      }
      for (let y = 51; y < 61; y += 4) {
        line(18, y, 54, y, "c", "de");
        for (let x = 21 + (y % 8 ? 3 : 0); x < 54; x += 7) line(x, y + 1, x, y + 3, "c", "de");
      }
    });
    // 窓
    for (const [x, y] of [[35, 30], [12, 42], [58, 42], [23, 42], [48, 42], [35, 39]]) {
      rect(x, y + 1, 3, 4, "n"); px(x + 1, y, "n"); px(x, y + 1, "o"); rect(x, y + 5, 3, 1, "u");
    }
    // 扉
    part(() => {
      ell(36.5, 54, 7, 7, "m");
      rect(30, 54, 14, 7, "m");
      ell(36.5, 54.5, 5.6, 5.6, "n");
      rect(31, 54, 12, 7, "n");
      line(36, 49, 36, 60, "m"); line(33, 51, 33, 60, "o"); line(40, 51, 40, 60, "o");
      px(34, 55, "u"); px(39, 55, "u");
    });
    // 氷の土台
    part(() => {
      poly([[5, 60], [67, 60], [64, 65], [52, 67], [40, 65], [24, 67], [10, 65]], (x, y) => y < 62 ? "u" : y < 64 ? "s" : "c");
    });
    for (const [x, h] of [[7, 8], [65, 7], [27, 5], [46, 5]]) part(() => poly([[x - 3, 62], [x, 62 - h], [x + 3, 62]], (px0) => px0 < x ? "e" : "c"));
    // 塔の面を走るきらめき
    const sweep = ((f % 24) / 24) * 120 - 10;
    area(6, 8, 66, 60, (x, y) => {
      const d = x + y * 0.7 - sweep;
      return d >= 0 && d < 3 ? "W" : d >= 5 && d < 6 ? "e" : null;
    }, "bcde");
    [[36, 14], [13, 30], [59, 30], [24, 33], [50, 52]].forEach(([x, y], i) => {
      const p = (f + i * 9) % 24;
      if (p < 6) spark(x, y, p < 2 ? 1 : p < 4 ? 2 : 1, "W", "c");
    });
    // 雪片
    for (let k = 0; k < 9; k++) {
      const u = ((f + k * 21) % 48) / 48;
      const x = 4 + (k * 23) % 64 + Math.sin(t * 2 + k) * 2;
      const y = 2 + u * 50 + (k % 3) * 3;
      if (k % 3 === 0) spark(x, y, 1, "c", "b");
      else { glint(x, y, "c"); glint(x + 1, y, "b"); }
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
return ice_castle_16bit;
},
function(){
const yakatabune_16bit = (() => {
  const S = 76, N = 48, OX = 1, OY = -2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const PAL = {
    K: "#251728", a: "#4a2418", b: "#733820", c: "#a2562a", d: "#c87a38", e: "#eaa858",
    m: "#23304a", n: "#37486c", o: "#56709a", y: "#ffd860", Y: "#fff2a8", u: "#fffbe0",
    r: "#b81f28", q: "#ec3a30", p: "#ff8a58", w: "#1f5a9c", x: "#3488cc", z: "#72c4ec", W: "#eefaff"
  };
  function scene(f, t) {
    const b = Math.round(Math.sin(t) * 1.4);
    // 屋根
    part(() => {
      poly([[14, 19 + b], [55, 19 + b], [65, 28 + b], [68, 27 + b], [66, 31 + b], [5, 31 + b], [3, 27 + b], [6, 28 + b]], (x, y) => y < 21 + b ? "o" : y > 28 + b ? "m" : (x % 4 === 0 ? "m" : "n"));
    });
    part(() => { rect(18, 16 + b, 35, 3, "c"); rect(18, 16 + b, 35, 1, "e"); rect(15, 14 + b, 4, 5, "b"); rect(52, 14 + b, 4, 5, "b"); });
    // 船室と障子窓
    part(() => {
      rect(10, 31 + b, 51, 16, "b");
      rect(10, 31 + b, 51, 2, "a");
      for (let i = 0; i < 5; i++) {
        const x = 13 + i * 10;
        rect(x, 34 + b, 7, 11, "y");
        rect(x, 34 + b, 7, 3, "Y");
        rect(x + 3, 34 + b, 1, 11, "c");
        for (const dy of [3, 7]) rect(x, 34 + dy + b, 7, 1, "c");
        px(x + 1, 35 + b, "u");
      }
    });
    // 提灯の綱と提灯
    line(5, 32 + b, 66, 32 + b, "a");
    for (let i = 0; i < 6; i++) {
      const x = 9 + i * 11, sw = Math.round(Math.sin(t * 2 + i) * 0.8);
      const on = ((f + i * 4) % 16) < 10;
      part(() => {
        ell(x + sw, 35 + b, 3, 3.4, on ? "qqpy" : "rrqq");
        rect(x + sw - 2, 32 + b, 5, 2, "m");
        rect(x + sw - 1, 38 + b, 3, 1, "m");
        if (on) { px(x + sw, 34 + b, "Y"); px(x + sw, 35 + b, "y"); px(x + sw - 1, 35 + b, "y"); }
      });
      px(x + sw, 40 + b, "y");
    }
    // 手すりと船体
    part(() => {
      for (let x = 9; x <= 62; x += 6) rect(x, 46 + b, 2, 4, "c");
      rect(8, 46 + b, 56, 2, "d");
    });
    part(() => {
      poly([[3, 45 + b], [9, 49 + b], [60, 49 + b], [69, 40 + b], [68, 48 + b], [61, 58 + b], [13, 58 + b], [6, 53 + b]], (x, y) => y < 51 + b ? "e" : y < 53 + b ? "d" : y < 56 + b ? "c" : "b");
      line(7, 52 + b, 64, 52 + b, "b");
      line(10, 55 + b, 63, 55 + b, "a");
      for (let x = 14; x < 60; x += 8) px(x, 50 + b, "a");
    });
    // 水面
    part(() => {
      for (let x = 4; x <= 67; x++) {
        const top = 56 + Math.round(Math.sin(x * 0.38 - t * 2) * 1.3);
        const bottom = 64 - (x < 9 ? 9 - x : x > 62 ? x - 62 : 0) + Math.round(Math.sin(x * 0.3 + t) * 0.7);
        for (let y = top; y <= bottom; y++) px(x, y, y === top ? "W" : y === top + 1 ? "z" : y < 62 ? "x" : "w");
      }
    });
    for (let k = 0; k < 6; k++) {
      const x = 8 + k * 10 + Math.round(Math.sin(t + k) * 2);
      line(x, 60 + (k % 2) * 2, x + 3, 60 + (k % 2) * 2, "z");
      if ((f + k * 8) % 24 < 12) px(x + 1, 61 + (k % 2) * 2, "p");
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
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return yakatabune_16bit;
},
function(){
const aerial_work_platform_16bit = (() => {
  const S = 74, N = 48, OX = 0, OY = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const PAL = {
    K: "#251728", a: "#a84410", b: "#e06a14", c: "#ff9424", d: "#ffc25a",
    s: "#8890a8", t: "#c4ccdc", u: "#eef2fa", W: "#ffffff", m: "#2c2c40", n: "#4a4a62", o: "#73748e",
    g: "#2f74b8", h: "#8ad0f4", y: "#ffd830", f: "#f6c090", r: "#d83028"
  };
  function scene(f, t) {
    const e = (1 - Math.cos(t)) / 2;
    const base = [51, 46], elbow = [58 - e * 3, 31 - e * 7], end = [30 - e * 6, 26 - e * 8];
    const bx = Math.round(end[0]) - 8, by = Math.round(end[1]) - 2;
    // 荷台
    part(() => {
      rect(27, 49, 40, 9, "u");
      rect(27, 49, 40, 1, "W");
      rect(27, 54, 40, 2, "c");
      rect(27, 56, 40, 2, "s");
      for (const x of [38, 53]) line(x, 50, x, 53, "t");
      rect(64, 50, 3, 3, "r");
    });
    // 旋回台
    part(() => { poly([[45, 49], [47, 42], [56, 42], [58, 49]], (x) => x < 49 ? "d" : x < 54 ? "c" : "b"); });
    // 関節腕
    part(() => {
      seg(base[0], base[1], elbow[0], elbow[1], 3.4, 3, "abcd");
    });
    part(() => {
      const mid = [(elbow[0] + end[0]) / 2, (elbow[1] + end[1]) / 2];
      seg(mid[0], mid[1], end[0], end[1], 2, 2, "stuW");
      seg(elbow[0], elbow[1], mid[0], mid[1], 3, 2.8, "abcd");
    });
    seg(base[0] - 3, base[1] - 2, (base[0] + elbow[0]) / 2 - 3, (base[1] + elbow[1]) / 2, 1.2, 1.2, "sut");
    part(() => ell(elbow[0], elbow[1], 3.2, 3.2, "mnot"));
    part(() => ell(base[0], base[1], 2.6, 2.6, "mnot"));
    // 作業員
    part(() => {
      rect(bx + 2, by - 4, 8, 9, "g");
      rect(bx + 3, by - 4, 2, 9, "y");
      rect(bx + 7, by - 4, 2, 9, "y");
    });
    part(() => { ell(bx + 6, by - 7, 4, 4, "bff"); px(bx + 4, by - 7, "K"); px(bx + 7, by - 7, "K"); });
    part(() => { ell(bx + 6, by - 10, 5, 3.4, "bcyW"); rect(bx, by - 9, 12, 1, "y"); });
    // かご
    part(() => {
      rect(bx - 1, by + 2, 15, 9, "c");
      rect(bx - 1, by + 2, 15, 2, "d");
      rect(bx - 1, by + 9, 15, 2, "a");
      for (let x = bx + 2; x < bx + 13; x += 4) rect(x, by + 5, 2, 3, "b");
    });
    rect(bx + 1, by + 1, 3, 2, "f");
    // 運転席
    part(() => {
      poly([[5, 52], [6, 44], [11, 36], [25, 36], [25, 58], [5, 58]], (x, y) => y < 38 ? "W" : x < 20 ? "u" : "t");
      rect(5, 51, 21, 2, "c");
      rect(5, 56, 21, 2, "s");
    });
    part(() => {
      poly([[8, 45], [12, 39], [17, 39], [17, 47], [8, 47]], (x, y) => x + y < 55 ? "h" : "g");
      rect(20, 39, 3, 8, "g"); rect(20, 39, 1, 8, "h");
    });
    px(5, 53, "y"); px(6, 53, "y"); px(18, 49, "m");
    part(() => rect(14, 33, 6, 3, (f % 12) < 6 ? "y" : "a"));
    // 車輪と支え脚
    for (const x of [36, 63]) part(() => { rect(x - 1, 57, 3, 7, "t"); rect(x - 4, 63, 9, 3, "n"); rect(x - 4, 63, 9, 1, "o"); });
    for (const x of [15, 48]) part(() => {
      ell(x, 59, 7, 7, "mmn");
      ell(x, 59, 3.4, 3.4, "sstu");
      px(x + Math.round(Math.cos(0.8) * 1), 59, "m");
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
    ctx.putImageData(img, 0, 0);
  }
  return function(frame = 0) {
    g.fill("");
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return aerial_work_platform_16bit;
},
function(){
const ice_axe_16bit = (() => {
  const S = 70, N = 48, OX = 5, OY = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#4a5470", b: "#7d8aa8", c: "#b4c0da", d: "#e4ecfa", W: "#ffffff",
    m: "#17141f", n: "#2e2b3e", o: "#57556e", r: "#a81c2a", q: "#e8343a", p: "#ff8468",
    h: "#8fd8ff", i: "#3c8ed4"
  };
  function scene(f, t) {
    // ゆっくり振り上げて素早く打ち込む
    let ang;
    if (f < 18) ang = -0.34 * Math.sin((f / 18) * Math.PI / 2);
    else if (f < 24) ang = -0.34 + 0.56 * ((f - 17) / 7);
    else if (f < 36) ang = 0.2;
    else ang = 0.2 * (1 - (f - 35) / 13);
    const C = [44, 54];
    const R = p => rot(p, C[0], C[1], ang * 0.8);
    // 手首紐
    const sw = Math.sin(t * 3) * 3 + (f >= 22 && f < 34 ? 3 : 0);
    const anchor = R([[46, 52]])[0];
    part(() => {
      curve(bez(anchor, [anchor[0] + 14, anchor[1] - 6], [anchor[0] + 10 + sw * 0.4, anchor[1] + 5], 10), 1.6, 1.6, "rqp");
      curve(bez(anchor, [anchor[0] + 2 + sw, anchor[1] + 12], [anchor[0] + 10 + sw * 0.4, anchor[1] + 5], 10), 1.6, 1.6, "rrq");
    });
    // 柄
    part(() => {
      const p = R([[23, 18], [34, 36], [47, 57]]);
      curve([p[0], p[1]], 2.8, 2.8, "abcd");
      curve([p[1], p[2]], 3.4, 3.4, "mnno");
      const s = R([[48.5, 59], [50, 61]]);
      seg(s[0][0], s[0][1], s[1][0], s[1][1], 2.4, 0.8, "abcd");
    });
    for (let k = 0; k < 4; k++) {
      const q = R([[36 + k * 3, 36 + k * 5.6], [41 + k * 3, 36 + k * 5.6 - 3]]);
      line(q[0][0], q[0][1], q[1][0], q[1][1], "o", "mn");
    }
    // ヘッド: ピックと平刃
    part(() => {
      poly(R([[24, 11], [18, 12], [11, 17], [6, 25], [5, 34], [9, 29], [10, 31], [12, 27], [13, 28], [15, 24], [18, 21], [24, 21]]), "c");
      const hi = R([[23, 13], [17, 14], [11, 19], [7, 26]]);
      for (let i = 0; i < 3; i++) line(hi[i][0], hi[i][1], hi[i + 1][0], hi[i + 1][1], "W", "c");
      const lo = R([[23, 19], [17, 19], [12, 24], [8, 29]]);
      for (let i = 0; i < 3; i++) line(lo[i][0], lo[i][1], lo[i + 1][0], lo[i + 1][1], "b", "c");
    });
    part(() => {
      poly(R([[25, 11], [33, 10], [38, 7], [43, 15], [40, 18], [36, 16], [30, 20], [24, 21]]), "c");
      const e = R([[38, 8], [42, 15], [26, 12], [33, 11]]);
      line(e[0][0], e[0][1], e[1][0], e[1][1], "d");
      line(e[2][0], e[2][1], e[3][0], e[3][1], "W", "c");
    });
    part(() => {
      const h = R([[24.5, 17]])[0];
      ell(h[0], h[1], 4.4, 5.4, "abccd");
      ell(h[0], h[1], 1.6, 1.6, "a");
    });
    // 打ち込みの氷片
    if (f >= 23 && f < 36) {
      const u = (f - 23) / 12;
      const o = rot([[6, 34]], C[0], C[1], 0.16)[0];
      [[-3, -9], [6, 8], [-1, 14], [12, -2], [3, 18], [15, 10]].forEach(([vx, vy], i) => {
        const x = o[0] + vx * u * 1.2 + 2, y = o[1] + vy * u + u * u * 8;
        if (u < 0.6) spark(x, y, i % 2 ? 1 : 2, "h", "i");
        else { glint(x, y, "h"); glint(x + 1, y + 1, "i"); }
      });
      if (f < 27) spark(o[0] + 1, o[1] + 2, 4, "W", "h");
    }
    if (f < 12 && f % 12 < 6) { const g0 = R([[17, 15]])[0]; spark(g0[0], g0[1], f < 2 || f > 3 ? 1 : 3, "W", "h"); }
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
return ice_axe_16bit;
},
function(){
const gold_panning_dish_16bit = (() => {
  const S = 74, N = 48, OX = 2, OY = -2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#17141f", b: "#2c2a3a", c: "#47465e", d: "#6e708c", e: "#a4a8c4",
    m: "#8a5c28", n: "#b98a40", o: "#dcb468", p: "#f4d894",
    w: "#2a6ea8", x: "#4aa0d8", z: "#9adcf4", W: "#ffffff",
    g: "#b87808", h: "#f4b414", i: "#ffe04c", j: "#fff8b8"
  };
  function scene(f, t) {
    const ox = Math.round(Math.cos(t * 2) * 2.6), oy = Math.round(Math.sin(t * 2) * 1.8);
    const cx = 34 + ox, cy = 35 + oy;
    // 皿の側面
    part(() => {
      ell(cx, cy + 9, 26, 17, "a");
      ell(cx, cy + 6, 28, 18, "abbc");
    });
    part(() => {
      ell(cx, cy, 29, 19, "bccde");
      ell(cx, cy + 0.5, 25.5, 16, "a");
      ell(cx, cy + 2, 24.5, 14.5, "b");
      ell(cx, cy + 4, 20, 11, "c");
    });
    for (let k = 0; k < 2; k++) line(cx - 22 + k * 3, cy - 8 - k * 2, cx - 14 + k * 3, cy - 13 - k * 1, "e", "bcde");
    // 砂(水に流れて寄る)
    const sx = Math.round(Math.cos(t * 2 - 1.3) * 5), sy = Math.round(Math.sin(t * 2 - 1.3) * 3);
    const inside = "abcmnop";
    ell(cx + sx, cy + 5 + sy, 15, 7.5, "mnnoop", "abc");
    ell(cx - 4 + sx, cy + 3 + sy, 8, 4, "nop", inside);
    for (let k = 0; k < 24; k++) {
      const x = cx + sx + ((k * 13) % 31) - 15, y = cy + 5 + sy + ((k * 7) % 15) - 7;
      px(x, y, k % 3 ? "m" : "p", "nop");
    }
    // 水
    area(cx - 24, cy - 12, cx + 24, cy + 14, (x, y) => {
      const nx = (x - cx) / 24, ny = (y - cy - 2) / 14;
      if (nx * nx + ny * ny >= 1) return null;
      const wave = y - cy + Math.sin((x - cx) * 0.28 + t * 2) * 2.4;
      if (wave < -5) return "w";
      if (wave < -3) return "x";
      if (Math.abs(wave - 4) < 0.6 && (x + f) % 14 < 6) return "z";
      return null;
    }, "abcmnop");
    const ripple = (r, a0, len, col) => {
      for (let i = 0; i < len; i++) {
        const a = a0 + i * 0.07;
        px(cx + Math.cos(a) * 22 * r, cy + 2 + Math.sin(a) * 12 * r, col, "abcwxmnop");
      }
    };
    ripple(1, t * 2, 14, "z");
    ripple(0.82, t * 2 + 2.6, 9, "x");
    ripple(1, t * 2 + 3.6, 7, "W");
    // 砂金
    [[-6, 5, 3], [3, 8, 2.4], [8, 2, 2], [-1, 1, 1.6], [-11, 8, 1.5]].forEach(([dx, dy, r], i) => {
      const p = (f + i * 9) % 48;
      if (p > 36) return;
      const x = cx + dx, y = cy + dy;
      part(() => { ell(x, y, r, r * 0.8, "ghij"); px(x - 1, y - 1, "j"); });
      const q = (f + i * 9) % 24;
      if (q < 6) spark(x, y - 1, q < 2 ? 1 : q < 4 ? 3 : 2, "W", "i");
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
return gold_panning_dish_16bit;
},
function(){
const kitchen_makisu_16bit = (() => {
  const S = 68, N = 48, OX = 1, OY = -4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#2e5a24", b: "#4c8a30", c: "#74b440", d: "#a6d85c", e: "#d4f48c",
    s: "#fff4d8", n: "#12241c", m: "#2a4434", o: "#48664c",
    u: "#fffdf4", v: "#e4dccc", y: "#ffc42c", Y: "#ffe878", r: "#e0402c", q: "#ff8a5c",
    g: "#3ea43c", h: "#8ad850", p: "#f47ca0", w: "#8a4a22", x: "#c07a34"
  };
  function scene(f, t) {
    // 巻き具合 0(開く) → 1(巻いて押さえる) → 0
    const ease = u => u * u * (3 - 2 * u);
    const k = f < 8 ? 0 : f < 22 ? ease((f - 8) / 14) : f < 34 ? 1 : f < 46 ? 1 - ease((f - 34) / 12) : 0;
    const press = f >= 23 && f < 33 ? (Math.floor((f - 23) / 3) % 2 === 0 ? 2 : 0) : 0;
    const slat = (y, x0, x1, lit) => {
      for (let x = x0; x <= x1; x++) {
        const thread = (x - x0) % 9 === 4;
        px(x, y, thread ? "s" : lit ? "e" : "d");
        px(x, y + 1, thread ? "s" : "c");
        px(x, y + 2, "a");
      }
    };
    // 下に敷いた巻きす
    part(() => {
      for (let i = 0; i < 3; i++) slat(19 + i * 3 + 12, 6 + i, 52 + i, false);
      const depth = Math.round(6 - 4 * k);
      for (let i = 0; i < depth; i++) slat(42 + i * 3, 9 - i, 56 - i, i % 2 === 0);
    });
    const top = 22 + press;
    // 太巻きの胴(海苔)
    part(() => {
      for (let y = top; y <= 49; y++) {
        const v = (y - top) / (49 - top);
        const col = v < 0.12 ? "m" : v < 0.3 ? "o" : v < 0.6 ? "m" : "n";
        line(14, y, 47, y, col);
      }
      ell(14, (top + 49) / 2, 6, (49 - top) / 2 + 0.6, "nnm");
      for (let i = 0; i < 14; i++) px(16 + (i * 11) % 29, top + 3 + (i * 7) % 18, "o", "mn");
    });
    // 断面
    const cy = (top + 49) / 2, ry = (49 - top) / 2 + 1.2;
    part(() => {
      ell(48, cy, 12.5, ry, "n");
      ell(48, cy, 10.6, ry - 2, "u");
      for (let i = 0; i < 26; i++) px(48 + ((i * 7) % 19) - 9, cy + ((i * 11) % 21) - 10, "v", "u");
      rect(43, cy - 7, 5, 5, "y"); rect(43, cy - 7, 5, 2, "Y");
      ell(52, cy - 4, 3, 3, "gghh");
      ell(45, cy + 4, 3.4, 3.4, "wwx");
      rect(49, cy + 2, 5, 5, "r"); rect(49, cy + 2, 5, 2, "q");
      ell(48.5, cy - 0.5, 2.2, 2.2, "p");
    });
    // 手前から巻き上がる巻きす
    if (k > 0.04) {
      const edge = Math.round(52 - k * (52 - top + 3));
      part(() => {
        for (let y = 49; y >= edge; y -= 3) slat(y - 1, 11, 41, y - 3 < edge);
        for (let y = edge; y <= 51; y++) {
          for (const x of [9, 10]) px(x, y, (y - edge) % 3 === 2 ? "a" : "c");
        }
      });
      part(() => { rect(9, edge - 2, 35, 2, "d"); rect(9, edge - 2, 35, 1, "e"); });
    } else {
      part(() => { for (let i = 0; i < 2; i++) slat(55 + i * 3, 7 - i, 54 - i, i === 0); });
    }
    if (press && f < 32) {
      for (const x of [16, 30, 40]) { line(x, top - 7, x, top - 4, "c"); px(x - 1, top - 5, "c"); px(x + 1, top - 5, "c"); }
    }
    if (f < 8 || f >= 46) spark(55, 17, f % 4 < 2 ? 3 : 2, "y", "x");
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
return kitchen_makisu_16bit;
},
function(){
const night_noctiluca_16bit = (() => {
  const S = 69, N = 48, OX = 0, OY = -6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#171a38", b: "#262a50", c: "#3a3c66", d: "#55527c",
    m: "#0c1c4c", n: "#14307a", o: "#1c4ca8", p: "#2474d4",
    g: "#1cb4f4", h: "#54e4ff", i: "#b8fbff", W: "#ffffff"
  };
  function scene(f, t) {
    const surge = (1 - Math.cos(t)) / 2;
    const shore = x => 38 + surge * 11 + Math.sin(x * 0.2 + 1) * 2.4 + Math.sin(x * 0.45 - t * 2) * 1.2 - (x - 34) * 0.1;
    const inIsle = (x, y) => {
      const nx = (x - 34) / 30, ny = (y - 40) / 24;
      return nx * nx + ny * ny * ny * ny < 1;
    };
    // 砂浜と海
    area(3, 16, 65, 65, (x, y) => {
      if (!inIsle(x, y)) return null;
      const s = shore(x);
      if (y > s) {
        const wet = y - shore(x) < 49 - s + 4;
        return wet ? "a" : y > 58 ? "b" : "c";
      }
      const v = y + Math.sin(x * 0.3 + t * 2) * 2;
      return v < 25 ? "m" : v < 34 ? "n" : v < 40 ? "o" : "p";
    });
    for (let k = 0; k < 40; k++) {
      const x = 7 + (k * 29) % 55, y = 42 + (k * 17) % 22;
      px(x, y, k % 2 ? "d" : "b", "bc");
    }
    // 沖のうねり
    for (let x = 6; x <= 62; x++) {
      const y = 27 + surge * 4 + Math.sin(x * 0.22 + 2) * 2;
      if ((x + f) % 17 < 11) px(x, y, "g", "mno");
      if ((x + f) % 17 < 5) px(x, y - 1, "h", "mno");
    }
    // 盛り上がる波頭
    const wx = 25 + surge * 3, wy = 30 + surge * 7;
    part(() => {
      poly([[5, wy + 8], [12, wy - 4], [wx - 4, wy - 13], [wx + 6, wy - 14], [wx + 14, wy - 8], [wx + 15, wy - 3], [wx + 9, wy - 7], [wx + 4, wy - 5], [wx + 8, wy], [wx + 20, wy + 4], [58, wy + 5], [40, wy + 9]], (x, y) => {
        const d = y - (wy - 13) + Math.abs(x - wx) * 0.15;
        return d < 3 ? "h" : d < 6 ? "g" : d < 11 ? "p" : "o";
      });
      curve(bez([12, wy - 3], [wx - 2, wy - 18], [wx + 14, wy - 6], 12), 1.2, 2, "ghi");
      curve(bez([14, wy + 3], [wx - 4, wy - 8], [wx + 6, wy - 8], 10), 0.8, 0.8, "g");
    });
    for (let k = 0; k < 6; k++) {
      const x = wx + 8 + (k * 5) % 11, y = wy - 9 + (k * 7) % 9;
      const bx = Math.round(x + Math.sin(t * 3 + k) * 1.2);
      px(bx, y, "W"); px(bx + 1, y, "i"); px(bx, y + 1, "h");
    }
    // 波打ちぎわの光る泡
    for (let x = 4; x <= 64; x++) {
      const s = Math.round(shore(x));
      if (!inIsle(x, s)) continue;
      px(x, s - 3, "g");
      px(x, s - 2, "h");
      px(x, s - 1, (x + f) % 9 < 3 ? "W" : "i");
      px(x, s, "h");
      if ((x * 3 + f) % 11 < 4) px(x, s + 1, "g");
    }
    // 砂に残る青い粒
    for (let k = 0; k < 22; k++) {
      const x = 9 + (k * 19) % 51, y = 45 + (k * 13) % 18;
      if (!inIsle(x, y) || y <= shore(x) + 1) continue;
      const p = (f + k * 11) % 24;
      if (p < 16) {
        px(x, y, p < 4 ? "i" : p < 10 ? "h" : "g");
        if (p < 5) { px(x + 1, y, "g"); px(x - 1, y, "g"); px(x, y - 1, "g"); px(x, y + 1, "g"); }
      }
    }
    [[18, 44], [46, 46], [33, 22], [55, 33]].forEach(([x, y], i) => {
      const p = (f + i * 7) % 24;
      if (p < 6) spark(x, y, p < 2 ? 1 : p < 4 ? 2 : 1, "i", "g");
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
return night_noctiluca_16bit;
},
function(){
const jade_vine_flower_16bit = (() => {
  const S = 76, N = 48, OX = 1, OY = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#0c6a6c", b: "#10968c", c: "#22c4aa", d: "#60e4c4", e: "#b4fae0", W: "#f0fffa",
    g: "#1e5a2c", h: "#328a38", i: "#5cb446", j: "#98d858", w: "#5a3a22", x: "#8a5c30", y: "#b88448", p: "#6a3a7c"
  };
  function scene(f, t) {
    const sway = y => Math.sin(t) * 3.2 * Math.max(0, (y - 12) / 50) + Math.sin(t * 2 - y * 0.1) * 0.7 * ((y - 12) / 50);
    const leaf = (x, y, a, len) => part(() => {
      const p = rot([[x, y], [x + len * 0.35, y - len * 0.34], [x + len * 0.75, y - len * 0.25], [x + len, y], [x + len * 0.7, y + len * 0.3], [x + len * 0.3, y + len * 0.3]], x, y, a);
      const m = rot([[x, y], [x + len * 0.85, y]], x, y, a);
      poly(p, (qx, qy) => {
        const side = (m[1][0] - m[0][0]) * (qy - m[0][1]) - (m[1][1] - m[0][1]) * (qx - m[0][0]);
        return side < 0 ? "i" : "h";
      });
      line(m[0][0], m[0][1], m[1][0], m[1][1], "j");
    });
    const wig = Math.sin(t * 2) * 0.08;
    leaf(19, 11, 2.5 + wig, 15);
    leaf(52, 11, 0.6 - wig, 15);
    leaf(25, 12, 1.9 - wig, 13);
    leaf(47, 10, 1.15 + wig, 13);
    // つる
    part(() => {
      curve([[6, 13], [16, 7], [28, 11], [36, 8], [48, 7], [58, 11], [66, 7]], 2.4, 2.4, "wxy");
      curve(bez([14, 9], [12, 2], [20, 4], 6), 1, 0.8, "j");
      curve(bez([56, 10], [63, 17], [65, 12], 6), 1, 0.8, "j");
    });
    leaf(31, 8, -2.5 + wig, 11);
    leaf(43, 8, -0.6 - wig, 11);
    // 花房の軸
    const pts = [];
    for (let y = 10; y <= 54; y += 4) pts.push([36 + sway(y), y]);
    curve(pts, 1.6, 1, "ghi");
    // 爪形の花 (上から順に光る)
    const flowers = [
      [-6, 17, -1], [7, 19, 1], [-12, 25, -1], [12, 27, 1], [-4, 27, -1], [5, 32, 1],
      [-10, 36, -1], [11, 39, 1], [-3, 40, -1], [4, 45, 1], [-8, 45, -1], [8, 49, 1], [-2, 52, -1], [2, 56, 1]
    ];
    flowers.forEach(([dx, y, dir], n) => {
      const x = 36 + dx + sway(y);
      const stem = 36 + sway(y - 6);
      line(stem, y - 6, x - dir, y - 3, "p");
      const lit = ((f - n * 3 + 48) % 48) < 8;
      const tip = [x + dir * 7, y + 7];
      part(() => {
        const hook = bez([x, y - 1], [x + dir * 1, y + 8], tip, 8);
        curve(hook, 3.4, 0.7, lit ? "cdeW" : "bccd");
        curve(bez([x - dir * 1, y - 1], [x + dir * 7, y], [x + dir * 6, y + 4], 6), 2.2, 0.7, lit ? "deW" : "abcd");
      });
      part(() => { ell(x - dir * 0.5, y - 3, 2.6, 2, "aabc"); });
      px(x - dir, y - 4, "e");
      if (lit) {
        const q = (f - n * 3 + 48) % 48;
        spark(tip[0], tip[1] + 1, q < 2 ? 1 : q < 5 ? 2 : 1, "W", "d");
      }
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
return jade_vine_flower_16bit;
},
function(){
const insulin_pen_16bit = (() => {
  const S = 68, N = 48, OX = -1, OY = -6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#173a86", b: "#2462c0", c: "#3c90e8", d: "#80c4ff", e: "#c8e8ff",
    s: "#8e94ac", t: "#c0c8dc", u: "#eef2fc", W: "#ffffff", m: "#3a3a54", n: "#606482", h: "#7ad8ff", i: "#2a88d0"
  };
  function scene(f, t) {
    // 軸方向 (u) と直交方向 (v) で組み立てる
    const O = [10, 57], D = [0.7433, -0.669];
    const P = (u, v) => [O[0] + D[0] * u - D[1] * v, O[1] + D[1] * u + D[0] * v];
    const tube = (u0, u1, r, ramp) => part(() => {
      area(0, 0, S - 1, S - 1, (x, y) => {
        const dx = x - O[0], dy = y - O[1];
        const u = dx * D[0] + dy * D[1], v = -dx * D[1] + dy * D[0];
        if (u < u0 || u > u1 || Math.abs(v) > r) return null;
        const k = Math.floor((r - v) / (2 * r + 0.01) * ramp.length);
        return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
      });
    });
    // 回すダイヤル
    tube(0, 4, 4.6, "abcd");
    tube(3, 13, 7.6, "mnstu");
    const turn = f < 30 ? Math.floor(f / 2) : 15;
    for (let i = 0; i < 6; i++) {
      const a = ((i + (turn % 3) / 3) / 6) * Math.PI;
      const v = Math.cos(a) * 6.8;
      const p0 = P(4, v), p1 = P(12, v);
      line(p0[0], p0[1], p1[0], p1[1], "m", "nstu");
    }
    tube(13, 17, 6, "abbc");
    // 本体
    tube(16, 40, 7, "stuuW");
    tube(19, 31, 7, "abcde");
    // 目盛り窓
    const win = [P(33, -4), P(39, -4), P(39, 3), P(33, 3)];
    part(() => poly(win, "W"));
    for (let k = 0; k < 4; k++) {
      const u = 33.5 + ((k * 2 + turn * 0.7) % 6);
      const p0 = P(u, -3), p1 = P(u, k % 2 ? 0 : 2);
      line(p0[0], p0[1], p1[0], p1[1], "m", "W");
    }
    const h0 = P(21, 4), h1 = P(30, 4);
    line(h0[0], h0[1], h1[0], h1[1], "e");
    // クリップ
    part(() => { const c0 = P(20, -8.5), c1 = P(35, -8.5); seg(c0[0], c0[1], c1[0], c1[1], 1.8, 1.4, "abcd"); });
    // 先端と針
    tube(40, 45, 5.4, "abcde");
    tube(45, 49, 3.6, "stuW");
    const n0 = P(49, 0), n1 = P(60, 0);
    seg(n0[0], n0[1], n1[0], n1[1], 0.9, 0.7, "stt");
    // ダイヤル操作の矢印
    if (f < 28) {
      const s = (f % 8) < 4 ? 0 : 1;
      const arc = bez(P(2 + s, 10), P(9 + s, 15), P(15 + s, 10), 10);
      for (const q of arc) { glint(q[0], q[1], "c"); glint(q[0], q[1] + 1, "b"); }
      const end = arc[arc.length - 1];
      glint(end[0] - 2, end[1], "c"); glint(end[0] - 1, end[1], "c"); glint(end[0], end[1] + 2, "c"); glint(end[0], end[1] + 3, "c");
    }
    // 針先の一滴
    if (f >= 28) {
      const x = Math.round(n1[0]), y = Math.round(n1[1]);
      const grow = Math.min(1, (f - 28) / 9);
      const fall = f > 40 ? (f - 40) * (f - 40) * 0.34 : 0;
      const r = 1.2 + grow * 2;
      part(() => {
        ell(x, y + r + fall, r, r, "ihh");
        poly([[x - r * 0.7, y + r * 0.6 + fall], [x, y - 1 + fall], [x + r * 0.7, y + r * 0.6 + fall]], "h");
        px(x - 1, y + r - 1 + fall, "W");
      });
      if (f > 33 && f < 40) spark(x + 4, y - 1, f % 4 < 2 ? 2 : 1, "h", "i");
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
return insulin_pen_16bit;
},
function(){
const walking_frame_16bit = (() => {
  const S = 71, N = 48, OX = 1, OY = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", a: "#4c5672", b: "#77839e", c: "#a8b4cc", d: "#d4def0", W: "#ffffff",
    m: "#3c3a4c", n: "#62607a", o: "#8e8ca6", p: "#b8b6cc", y: "#ffe890"
  };
  function scene(f, t) {
    // 持ち上げず少し進んで止まる
    const c = f % 24;
    const move = c < 10 ? Math.sin((c / 10) * Math.PI / 2) : 1;
    const back = f < 24 ? 0 : 0;
    const ox = f < 24 ? Math.round(3 - move * 4) : f < 36 ? Math.round(-1 - Math.sin(((f - 24) / 12) * Math.PI / 2) * 3) : Math.round(-4 + 7 * (1 - Math.cos(((f - 36) / 12) * Math.PI)) / 2);
    const bob = c > 2 && c < 8 && f < 36 ? -1 : back;
    const X = x => x + ox, Y = y => y + bob;
    const tube = (p, r, ramp) => part(() => curve(p.map(q => [X(q[0]), Y(q[1])]), r, r, ramp));
    const wheel = (x, y) => {
      part(() => { ell(X(x), y, 5, 5.4, "mmn"); ell(X(x), y, 2.4, 2.6, "cdd"); });
      const a = -ox * 0.7;
      line(X(x), y, X(x) + Math.cos(a) * 2, y + Math.sin(a) * 2, "a");
    };
    const foot = (x, y) => part(() => {
      poly([[X(x) - 3, y - 1], [X(x) + 3, y - 1], [X(x) + 4, y + 4], [X(x) - 4, y + 4]], (qx, qy) => qy > y + 2 ? "m" : qx < X(x) ? "o" : "n");
    });
    // 奥側の脚
    tube([[27, 15], [23, 50]], 2.2, "abbc");
    tube([[52, 15], [56, 50]], 2.2, "abbc");
    tube([[25, 36], [54, 36]], 1.8, "abbc");
    wheel(23, 52);
    foot(56, 50);
    // 左右をつなぐ横棒
    tube([[27, 15], [17, 21]], 2.2, "abcd");
    tube([[25, 30], [15, 40]], 2.2, "abcd");
    tube([[52, 15], [42, 21]], 2.2, "abcd");
    // 手前側の枠
    tube([[17, 21], [21, 15], [39, 15], [42, 21]], 2.6, "bcdW");
    tube([[17, 21], [12, 57]], 2.6, "abcdW");
    tube([[42, 21], [47, 58]], 2.6, "abcdW");
    tube([[14, 43], [45, 43]], 2, "bcdd");
    // 伸縮の調節穴
    for (let k = 0; k < 3; k++) {
      px(X(13 + (2 - k) * 0.5), Y(46 + k * 3), "a");
      px(X(46 - (2 - k) * 0.3), Y(47 + k * 3), "a");
    }
    // 握り
    for (const [x0, y0, x1] of [[29, 12, 42], [44, 14, 54]]) {
      part(() => {
        seg(X(x0), Y(y0), X(x1), Y(y0), 3.4, 3.4, "mnop");
        for (let x = x0 + 2; x < x1; x += 3) line(X(x), Y(y0 - 1), X(x), Y(y0 + 2), "m", "no");
      });
    }
    wheel(12, 59);
    foot(47, 58);
    // 進む線
    if (c > 1 && c < 9) {
      for (const [x, y] of [[57, 24], [59, 33], [58, 43]]) {
        for (let i = 0; i < 5 - (c > 6 ? 2 : 0); i++) glint(X(x) + i, y, i < 2 ? "b" : "c");
      }
    }
    // 金属の光
    const s = (f % 24) / 24;
    const gy = 19 + s * 38;
    spark(X(17 - (gy - 21) * 0.14), Y(gy), s < 0.2 || s > 0.8 ? 1 : 2, "W", "y");
    if (f % 24 >= 12 && f % 24 < 20) spark(X(31), Y(15), f % 24 < 14 || f % 24 > 17 ? 1 : 3, "W", "y");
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
return walking_frame_16bit;
}
]);
