window.pixelBatch("5731-16bit",[
function(){
const survey_total_station_16bit = (() => {
  // 測量用の光波測距儀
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
    const tilt = -0.12 + 0.4 * Math.sin(ph);
    const yaw = Math.cos(ph * 2);
    const px = 29, py = 24;
    // 三脚
    part(() => { seg(28, 41, 29, 57, 1.8, 1.4, "j"); });
    part(() => { seg(26, 40, 13, 61, 2.2, 1.6, "k"); line(25, 41, 13, 60, "l"); });
    part(() => { seg(32, 40, 45, 61, 2.2, 1.6, "j"); line(32, 41, 44, 60, "k"); });
    part(() => { seg(18, 53, 15, 58, 1.2, 1.2, "4"); seg(40, 53, 43, 58, 1.2, 1.2, "3"); });
    part(() => { rect(20, 38, 19, 5, cyl(20, 38, "12345")); });
    // 本体
    part(() => {
      poly([[18, 17], [23, 15], [23, 32], [35, 32], [35, 15], [40, 17], [41, 35], [38, 38], [20, 38], [17, 35]], (x, y) => x < 20 ? "p" : x > 37 ? "n" : y > 35 ? "n" : "o");
      rect(19, 14, 4, 2, "o"); rect(36, 14, 4, 2, "n");
    });
    part(() => {
      rect(23, 34, 12, 4, "1"); rect(24, 34, 8, 3, "E"); line(25, 35, 29, 35, "B"); dot(31, 36, "H");
    });
    // 望遠鏡
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const half = 8 + 4 * Math.abs(yaw);
    const dir = yaw >= -0.3 ? 1 : -1;
    const R = (u, v) => [px + (u * cs - v * sn) * dir, py + u * sn + v * cs];
    part(() => {
      poly([R(-half + 2, -5), R(half - 3, -5), R(half - 3, -6), R(half + 1, -6), R(half + 1, 6), R(half - 3, 6), R(half - 3, 5), R(-half + 2, 5)], (x, y) => {
        const v = -(x - px) * dir * sn + (y - py) * cs;
        const u = (x - px) * dir * cs + (y - py) * sn;
        if (u > half - 3) return v < -2 ? "3" : "1";
        return v < -3 ? "q" : v < -0.5 ? "p" : v < 3 ? "o" : "n";
      });
      const a = R(-half, 0), b = R(-half + 2, 0);
      seg(a[0], a[1], b[0], b[1], 2.5, 2.5, "2");
    });
    const lens = R(half + 1, 0);
    ell(lens[0] - dir, lens[1], 1.8, 3.5, "CDEQ");
    ell(px, py, 2.6, 2.6, "1234");
    // 光と反射点
    const ux = cs * dir, uy = sn;
    const len = Math.min(26, dir > 0 ? (61 - lens[0]) / cs : (lens[0] - 7) / cs);
    for (let k = 2; k < len; k++) {
      const on = (k - f * 2 + 960) % 8;
      glint(lens[0] + ux * k, lens[1] + uy * k, on < 3 ? "N" : "c");
    }
    const ex = lens[0] + ux * len, ey = lens[1] + uy * len;
    sparkle(ex, ey, f % 8 < 4 ? 3 : 2, "N");
    const u = (t * 3) % 1;
    const rx = ex + (lens[0] - ex) * u, ry = ey + (lens[1] - ey) * u;
    glint(rx, ry - 2, "H"); glint(rx + 1, ry - 2, "J"); glint(rx, ry - 1, "H"); glint(rx + 1, ry - 1, "H");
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
return survey_total_station_16bit;
},
function(){
const frozen_pond_rink_16bit = (() => {
  // 凍った池の冬景色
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
    // 空と雪原
    part(() => {
      poly([[6, 14], [12, 8], [56, 8], [62, 14], [62, 55], [56, 61], [12, 61], [6, 55]], (x, y) => {
        if (y < 17) return "B";
        if (y < 23) return (x + y) % 2 && y < 19 ? "B" : "8";
        if (y < 28) return (x + y) % 2 && y > 25 ? "T" : "9";
        return y > 57 ? "4" : "5";
      });
    });
    for (let k = 0; k < 10; k++) if ((f + k * 5) % 24 < 16) dot(9 + hash(k, 1) * 50, 10 + hash(k, 2) * 9, "Q");
    // 雪の丘
    ell(16, 34, 16, 7, "445W", "89T45");
    ell(54, 34, 17, 8, "445W", "89T45");
    function tree(x, y, h) {
      part(() => {
        rect(x - 1, y - 2, 2, 4, "h");
        for (let i = 0; i < 3; i++) {
          const top = y - h + i * h * 0.25, bot = top + h * 0.45, w = 3 + i * 1.6;
          poly([[x, top], [x + w + 0.5, bot], [x - w - 0.5, bot]], (xx) => xx < x ? "G" : "F");
          line(x, top, x - w + 1, bot - 1, "W"); line(x, top, x + 2, top + 3, "4");
        }
      });
    }
    tree(20, 31, 14); tree(30, 29, 11); tree(52, 33, 18); tree(13, 37, 19); tree(43, 30, 12);
    // 氷面
    part(() => {
      ell(34, 47, 24, 11.5, "D");
      ell(34, 48, 22, 10, "E");
      ell(34, 49, 16, 6, "D", "E");
      line(18, 44, 27, 41, "Q"); line(20, 46, 25, 44, "W"); line(43, 54, 51, 50, "Q");
    }, "C");
    // 滑った跡
    for (let k = 0; k < 90; k++) {
      const a = k / 90 * Math.PI * 2;
      const x = 34 + 17 * Math.sin(a), y = 48 + 7 * Math.sin(a * 2) * 0.8 + 1;
      const d = (k - f * 90 / 48 + 180) % 90;
      dot(x, y, d > 78 ? "W" : d > 60 ? "Q" : "5", "EDQ");
    }
    const a = t * Math.PI * 2;
    sparkle(34 + 17 * Math.sin(a), 49 + 5.6 * Math.sin(a * 2), 2, "Q");
    // 灯り
    for (const [lx, ly, ph0] of [[10, 43, 0], [57, 41, 2]]) {
      const big = Math.sin(ph * 3 + ph0) > 0;
      for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d < (big ? 6.5 : 5.5) && d > 2 && (dx + dy + 40) % 2 === 0) dot(lx + dx, ly + dy, d < 4 ? "z" : "y", "45WQ89FGE");
      }
      part(() => {
        rect(lx - 1, ly + 3, 2, 10, "1");
        rect(lx - 2, ly - 2, 5, 5, "y"); rect(lx - 1, ly - 1, 3, 3, "p"); dot(lx, ly, "W");
        rect(lx - 3, ly - 4, 7, 2, "1");
      });
    }
    for (let k = 0; k < 22; k++) {
      const fall = (t + hash(k, 7)) % 1;
      const x = 9 + hash(k, 3) * 49 + Math.sin(ph * 2 + k) * 1.8, y = 10 + fall * 48;
      glint(x, y, "W");
      if (k % 4 === 0) { glint(x + 1, y, "W"); glint(x, y + 1, "Q"); }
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
return frozen_pond_rink_16bit;
},
function(){
const lava_tube_16bit = (() => {
  // 溶岩が抜けた洞道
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
    const rim = [[7, 40], [8, 26], [15, 15], [26, 8], [40, 7], [52, 13], [60, 25], [61, 42], [59, 58], [48, 61], [20, 61], [9, 56]];
    part(() => {
      poly(rim, (x, y) => {
        const v = (x - 34) * 0.5 + (y - 34) * 0.8;
        if (hash(x >> 1, y >> 1) > 0.82) return v < 0 ? "0" : "8";
        return v < -16 ? "9" : v < 6 ? "8" : "7";
      });
    });
    // 奥へ続く筋の輪
    const rings = [[34, 37, 22, 23, "1"], [34, 36, 19, 20, "7"], [35, 35, 15.5, 17, "h"], [35, 34, 12.5, 14, "6"], [36, 33, 9, 10.5, "K"]];
    for (const [cx, cy, rx, ry, c] of rings) {
      ell(cx, cy, rx, ry, c);
      for (let k = 0; k < 40; k++) {
        const a = Math.PI + k / 39 * Math.PI * 0.95;
        dot(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c === "K" ? "7" : "i");
        dot(cx - Math.cos(a) * rx, cy - Math.sin(a) * ry, "9", "17h6");
      }
    }
    // 床
    poly([[13, 53], [24, 47], [33, 45], [45, 48], [55, 54], [52, 59], [18, 59]], (x, y) => y < 50 ? "i" : hash(x, y) > 0.8 ? "8" : "h", "17h6Ki");
    // 天窓と光の柱
    part(() => { ell(39, 14, 7, 4, "DEQQ"); ell(40, 14, 4, 2.2, "W"); }, "6");
    poly([[34, 15], [45, 15], [40, 55], [20, 55]], (x, y) => {
      const flick = (x + y + (f >> 3)) % 2;
      const mid = 39.5 - (y - 15) * 0.36;
      if (Math.abs(x - mid) < 2 && flick) return "Q";
      return flick ? "E" : null;
    }, "17h6Ki");
    ell(30, 54, 11, 3.5, "lZZq", "ih8QE");
    // 岩と苔
    part(() => { ell(16, 55, 7, 5, "1789"); ell(52, 56, 8, 5, "1789"); });
    for (const [x, y, w] of [[16, 51, 6], [51, 52, 7], [14, 22, 5], [55, 28, 4], [28, 11, 4]]) {
      for (let k = 0; k < 16; k++) {
        const dx = (hash(x, k) - 0.5) * w * 2, dy = (hash(k, y) - 0.5) * 4;
        dot(x + dx, y + dy, dy < -0.5 ? "I" : dy < 1 ? "H" : "G");
      }
    }
    // しずく
    for (const [x, y0, y1, off] of [[21, 17, 50, 0], [50, 20, 49, 0.5]]) {
      const a = (t * 2 + off) % 1;
      if (a < 0.75) { const y = y0 + (y1 - y0) * (a / 0.75) * (a / 0.75); glint(x, y, "E"); glint(x, y - 1, "Q"); glint(x, y + 1, "D"); }
      else { glint(x - 2, y1, "E"); glint(x + 2, y1, "E"); glint(x - 1, y1 - 1, "Q"); glint(x + 1, y1 - 1, "Q"); }
    }
    for (let k = 0; k < 7; k++) {
      const a = (t + k / 7) % 1;
      const y = 18 + a * 32;
      glint(39.5 - (y - 15) * 0.36 + Math.sin(k * 5 + ph) * 3, y, "W");
    }
    if (f % 24 < 8) sparkle(48, 53, f % 24 < 4 ? 2 : 1, "J");
    if ((f + 12) % 24 < 8) sparkle(15, 24, 2, "J");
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
return lava_tube_16bit;
},
function(){
const cuckoo_clock_16bit = (() => {
  // からくり鳩時計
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
    const sw = Math.sin(ph * 4);
    const openA = ease((f - 8) / 4) * (1 - ease((f - 34) / 4));
    const bird = ease((f - 11) / 5) * (1 - ease((f - 30) / 5));
    // 振り子と重り
    const bx = 34 + sw * 9, by = 55 - Math.abs(sw) * 2;
    for (const [x, len] of [[23, 50 + Math.round(Math.sin(ph) * 2)], [45, 53 - Math.round(Math.sin(ph) * 2)]]) {
      for (let y = 40; y < len - 4; y += 2) { dot(x, y, "n"); dot(x, y + 1, "p"); }
      part(() => {
        ell(x, len + 1, 3.6, 6, "hijk");
        for (let j = -3; j <= 5; j += 3) for (let i = -2; i <= 2; i += 2) { dot(x + i, len + j, "l"); dot(x + i, len + j + 1, "h"); }
      });
    }
    part(() => { seg(34, 40, bx, by, 1, 1, "j"); });
    part(() => { ell(bx, by, 5, 5, "mnopq"); ell(bx, by, 2, 2, "nop"); });
    // 家
    part(() => {
      rect(19, 20, 31, 22, (x) => x % 6 === 0 ? "h" : x < 26 ? "j" : "i");
      rect(16, 41, 37, 4, "j"); line(17, 41, 51, 41, "k"); line(18, 44, 50, 44, "h");
    });
    // 文字盤
    part(() => {
      ell(34, 33, 8, 8, "j"); ell(34, 33, 6.5, 6.5, "Z");
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; dot(34 + Math.cos(a) * 5, 33 + Math.sin(a) * 5, "h"); }
      line(34, 33, 34 + Math.sin(ph) * 4.5, 33 - Math.cos(ph) * 4.5, "1");
      line(34, 33, 37, 31, "K"); dot(34, 33, "c");
    }, "h");
    // 屋根
    part(() => {
      poly([[34, 6], [56, 23], [53, 26], [34, 12], [15, 26], [12, 23]], (x, y) => ((x + y * 2) % 5 === 0) ? "h" : x < 34 ? "k" : "j");
    });
    poly([[34, 12], [50, 23], [18, 23]], (x) => x % 4 === 0 ? "i" : "j", "ijhk");
    // 扉
    part(() => { rect(28, 14, 13, 11, "6"); }, "h");
    const half = Math.round(6 * (1 - openA));
    part(() => {
      if (openA < 0.95) {
        rect(28, 14, Math.max(1, half), 11, "k"); rect(41 - Math.max(1, half), 14, Math.max(1, half), 11, "j");
        if (half > 3) { dot(32, 19, "p"); dot(36, 19, "p"); }
      } else { rect(25, 14, 3, 11, "k"); rect(41, 14, 3, 11, "j"); }
    }, "h");
    // 鳥
    if (bird > 0.05) {
      const y = 22 - bird * 3, x = 34 - bird * 1, r = 2 + bird * 3;
      part(() => {
        ell(x + 1, y, r, r * 0.85, "xyzp");
        ell(x - 1, y - 2 - bird, r * 0.7, r * 0.7, "xyzp");
        if (bird > 0.7) {
          const sing = f % 6 < 3;
          poly([[x - 4, y - 5], [x - 9, y - 4 - (sing ? 1 : 0)], [x - 4, y - 2]], "p");
          if (sing) line(x - 7, y - 2, x - 4, y - 2, "x");
          dot(x - 2, y - 4, "K"); dot(x - 2, y - 5, "W");
          poly([[x + 1, y - 1], [x + 7, y - 3 - (sing ? 2 : 0)], [x + 4, y + 2]], "x");
        }
      });
      if (bird > 0.9 && f % 8 < 5) {
        const n = (f % 8) >> 1;
        for (const d of [-1, 1]) { line(34 + d * (11 + n), 15, 34 + d * (14 + n), 13, "p", glint); line(34 + d * (11 + n), 19, 34 + d * (15 + n), 19, "p", glint); }
      }
    }
    // 木の葉の彫り
    function leaf(x, y, a) {
      const c = Math.cos(a), s = Math.sin(a);
      part(() => {
        poly([[x, y], [x + c * 4 - s * 3, y + s * 4 + c * 3], [x + c * 9, y + s * 9], [x + c * 4 + s * 3, y + s * 4 - c * 3]], (xx, yy) => (xx - x) * -s + (yy - y) * c < 0 ? "I" : "G");
        line(x, y, x + c * 7, y + s * 7, "F");
      });
    }
    leaf(19, 27, 2.7); leaf(19, 37, 2.5); leaf(49, 27, 0.45); leaf(49, 37, 0.65);
    leaf(34, 11, -2.65); leaf(34, 11, -0.5);
    part(() => { ell(34, 10, 2.5, 2.5, "mnopq"); });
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
return cuckoo_clock_16bit;
},
function(){
const vuvuzela_16bit = (() => {
  // 応援のブブゼラ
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
    const jit = f % 2 ? 1 : 0;
    const x0 = 9, y0 = 56, x1 = 41 + jit * 0.7, y1 = 27 + jit;
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux;
    const P = (u, v) => [x0 + ux * u + nx * v, y0 + uy * u + ny * v];
    const width = (u) => 2.2 + u / L * 2 + Math.pow(Math.max(0, (u - L * 0.7) / (L * 0.3)), 2.2) * 6.5;
    const top = [], bot = [];
    for (let k = 0; k <= 20; k++) {
      const u = L * k / 20;
      top.push(P(u, -width(u))); bot.push(P(u, width(u)));
    }
    part(() => {
      poly(top.concat(bot.reverse()), (x, y) => {
        const u = (x - x0) * ux + (y - y0) * uy, v = (x - x0) * nx + (y - y0) * ny;
        const q = v / width(u);
        return q < -0.62 ? "p" : q < -0.3 ? "q" : q < 0.25 ? "p" : q < 0.65 ? "o" : "n";
      });
      for (const u of [9, 24]) {
        const a = P(u, -width(u) + 0.5), b = P(u, width(u) - 0.5);
        line(a[0], a[1], b[0], b[1], "n");
      }
    });
    // ベル口
    const rimW = width(L);
    part(() => {
      const c = P(L, 0);
      const pts = [], inner = [];
      for (let k = 0; k < 20; k++) {
        const a = k * Math.PI / 10;
        pts.push([c[0] + nx * Math.cos(a) * rimW + ux * Math.sin(a) * 3.6, c[1] + ny * Math.cos(a) * rimW + uy * Math.sin(a) * 3.6]);
        inner.push([c[0] + nx * Math.cos(a) * (rimW - 2.2) + ux * Math.sin(a) * 2, c[1] + ny * Math.cos(a) * (rimW - 2.2) + uy * Math.sin(a) * 2]);
      }
      poly(pts, (x, y) => y < c[1] ? "q" : "o");
      poly(inner, (x, y) => (x - c[0]) * nx + (y - c[1]) * ny < 0 ? "m" : "n");
    }, "m");
    // 吹き口
    part(() => {
      const a = P(-1, 0), b = P(3, 0), c = P(-2, 0);
      seg(a[0], a[1], b[0], b[1], 2.6, 2.6, "o");
      seg(c[0], c[1], a[0], a[1], 3.4, 3.4, "n");
      const d = P(0, -1); dot(d[0], d[1], "q");
    });
    // 音の輪
    const c = P(L, 0);
    const dir = Math.atan2(uy, ux);
    for (let k = 0; k < 3; k++) {
      const a = (t * 4 + k / 3) % 1;
      const r = 7 + a * 17;
      const span = 0.85 - a * 0.25;
      for (let i = -30; i <= 30; i++) {
        const ang = dir + i / 30 * span;
        const x = c[0] + Math.cos(ang) * r, y = c[1] + Math.sin(ang) * r;
        glint(x, y, a < 0.4 ? "y" : a < 0.75 ? "z" : "p");
        if (a < 0.65) glint(x - Math.cos(ang), y - Math.sin(ang), a < 0.3 ? "x" : "y");
      }
    }
    for (let k = 0; k < 2; k++) {
      const a = (t * 2 + k * 0.5) % 1;
      const x = 14 + k * 30 + Math.sin(a * 7) * 2, y = k ? 58 - a * 10 : 34 - a * 20;
      glint(x, y, "T"); glint(x + 1, y, "R"); glint(x + 1, y - 1, "T"); glint(x + 1, y - 2, "T"); glint(x + 1, y - 3, "U"); glint(x + 2, y - 3, "U"); glint(x, y + 1, "R");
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
return vuvuzela_16bit;
},
function(){
const expressive_brows_16bit = (() => {
  // 表情ゆたかな眉毛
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
    // 表情: 0=驚き 1=怒り 2=困り（各16コマ）
    const poses = [
      { in: 24, out: 25, mid: 20, gap: 5 },
      { in: 32, out: 21, mid: 26, gap: 2 },
      { in: 22, out: 31, mid: 25, gap: 4 }
    ];
    const g2 = (f + 4) % 48;
    const i = Math.floor(g2 / 16), u = ease((g2 % 16) / 4);
    const a = poses[(i + 2) % 3], b = poses[i];
    const m = (k) => a[k] + (b[k] - a[k]) * u;
    const bounce = g2 % 16 < 4 ? 0 : Math.round(Math.sin(f * Math.PI / 4) * 0.6);
    // 顔
    part(() => {
      ell(34, 37, 24, 24, "stuuuv");
      ell(10.5, 39, 3.5, 5, "stu"); ell(57.5, 39, 3.5, 5, "stu");
    });
    part(() => {
      poly([[11, 30], [13, 19], [22, 12], [34, 10], [48, 13], [55, 20], [57, 30], [51, 17], [42, 13], [34, 13], [24, 13], [17, 17]], (x, y) => (x + y) % 7 === 0 || y < 14 ? "j" : "i");
    });
    const inY = m("in"), outY = m("out"), midY = m("mid"), gap = m("gap");
    // 目
    const blink = g2 % 16 === 10;
    for (const d of [-1, 1]) {
      const ex = 34 + d * 11;
      if (blink) line(ex - 3, 41, ex + 3, 41, "K");
      else {
        const big = i === 0 ? u : 0;
        ell(ex, 41, 3.4 + big, 3.6 + big, "W");
        ell(ex - d * (i === 1 ? 1 : 0), 41 + (i === 2 ? 1 : 0), 2, 2.5, "K");
        dot(ex - 1, 40, "W");
      }
      ell(34 + d * 16, 48, 3.5, 2, "O");
    }
    line(33, 46, 35, 47, "s"); dot(33, 47, "s");
    if (i === 0) { ell(34, 53, 3.5, 3 * u + 1.5, "a"); ell(34, 55, 2, 1.2, "M"); }
    else if (i === 1) { line(28, 54, 31, 51, "a"); line(31, 51, 37, 51, "a"); line(37, 51, 40, 54, "a"); line(31, 52, 37, 52, "a"); }
    else { for (let x = 28; x <= 40; x++) { const y = 52 + Math.round(Math.sin(x * 0.9) * 1.2); dot(x, y, "a"); dot(x, y + 1, "M"); } }
    // 太い眉
    for (const d of [-1, 1]) {
      const X = (v) => 34 + d * v;
      const iy = inY + bounce, oy = outY + bounce, my = midY + bounce;
      part(() => {
        seg(X(gap), iy + 1, X(gap + 7), my + 1, 2.8, 3.1, "h");
        seg(X(gap + 7), my + 1, X(gap + 18), oy + 1, 3.1, 1.4, "h");
        line(X(gap), iy - 1, X(gap + 7), my - 1, "j");
        line(X(gap + 7), my - 1, X(gap + 15), (my + oy) / 2 - 1, "j");
        line(X(gap + 1), iy, X(gap + 6), my, "i");
      });
    }
    if (i === 1 && u > 0.6) {
      const x = 55, y = 12;
      for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { line(x + d[0], y + d[1], x + d[0] * 4, y + d[1], "c"); line(x + d[0], y + d[1], x + d[0], y + d[1] * 4, "c"); }
    }
    const k = (f % 16) / 16;
    for (const d of [-1, 1]) {
      const x = Math.round(34 + d * (20 + k * 8)), y = Math.round(20 - Math.sin(k * 3.14) * 9 + k * 8);
      if (k < 0.85) {
        glint(x, y - 3, "D"); glint(x, y - 2, "E"); glint(x - 1, y - 1, "D"); glint(x, y - 1, "Q"); glint(x + 1, y - 1, "D");
        glint(x - 2, y, "C"); glint(x - 1, y, "Q"); glint(x, y, "E"); glint(x + 1, y, "D"); glint(x + 2, y, "C");
        glint(x - 1, y + 1, "D"); glint(x, y + 1, "D"); glint(x + 1, y + 1, "C"); glint(x, y + 2, "C");
      }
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
return expressive_brows_16bit;
},
function(){
const hide_and_seek_16bit = (() => {
  // 木陰のかくれんぼ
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
    const counting = f < 26;
    const look = f < 28 ? 0 : f < 36 ? -1 : f < 44 ? 1 : 0;
    const peek = Math.round(Math.sin(ph * 3) * 1);
    // 地面
    part(() => { ell(33, 58, 26.5, 4, "FGH"); });
    // 隠れる子の頭
    part(() => {
      ell(55 + peek, 28, 6.5, 7, "tuv");
      ell(54 + peek, 22.5, 7.5, 4.2, "hij");
      poly([[56 + peek, 19], [60 + peek, 15], [59 + peek, 21]], "i");
      rect(57 + peek, 27, 2, 3, "K"); dot(57 + peek, 27, "W"); ell(59 + peek, 31.5, 1.5, 1, "O");
    });
    // 幹
    part(() => {
      poly([[37, 14], [53, 14], [52, 42], [55, 54], [59, 59], [50, 58], [45, 61], [40, 57], [33, 59], [37, 52], [38, 40]], (x, y) => {
        if ((x === 41 || x === 48) && (y + x) % 9 < 6) return "h";
        if (x === 44 && y % 11 < 5) return "h";
        return x < 41 ? "k" : x < 49 ? "j" : "i";
      });
      ell(46, 36, 2.2, 3, "h");
    });
    // 葉
    part(() => {
      const s = Math.sin(ph) * 0.8;
      for (const [x, y, r] of [[31, 14, 8], [54, 13, 6], [41, 13, 9], [51, 13, 8], [46, 17, 8]]) ell(x + s, y, r, r * 0.75, "FGHI");
      for (let k = 0; k < 40; k++) {
        const x = 27 + hash(k, 1) * 32 + s, y = 7 + hash(k, 2) * 12;
        dot(x, y, k % 3 ? "I" : "J", "GHI"); dot(x + 1, y, "H", "GHI");
      }
    });
    // くつ
    for (const [x, d] of [[53, 0], [58, 1]]) {
      part(() => {
        const up = d && f % 24 < 6 ? 1 : 0;
        rect(x - 2, 50, 3, 6, "C");
        ell(x - 0.5, 56 - up, 3.8, 2.8, "bcde"); line(x - 3, 58 - up, x + 2, 58 - up, "5");
      });
    }
    // 鬼
    const hop = !counting && f % 8 < 4 ? 1 : 0;
    part(() => {
      rect(13, 49, 4, 9, "B"); rect(20, 49, 4, 9, "B");
      ell(14.5, 58, 3.5, 2.2, "hij"); ell(22.5, 58, 3.5, 2.2, "hij");
    });
    part(() => {
      poly([[13, 38 - hop], [24, 38 - hop], [27, 51], [10, 51]], (x) => x < 14 ? "p" : x < 23 ? "o" : "n");
      rect(12, 46, 14, 2, "x");
    });
    const hx = 18 + look, hy = 30 - hop + (counting ? 2 : 0);
    part(() => {
      ell(hx, hy, 9.5, 9, "stuuv");
      poly([[hx - 10, hy - 1], [hx - 8, hy - 8], [hx, hy - 11], [hx + 8, hy - 8], [hx + 10, hy], [hx + 6, hy - 4], [hx + 2, hy - 3], [hx - 3, hy - 5], [hx - 7, hy - 2]], (x, y) => y < hy - 7 ? "8" : "7");
    });
    if (counting) {
      part(() => {
        seg(11, 43, 14, hy + 3, 2, 2, "y"); seg(26, 43, 23, hy + 3, 2, 2, "x");
      });
      for (const d of [-1, 1]) {
        part(() => {
          ell(hx + d * 4.5, hy + 1, 3.8, 4, "tuv");
          line(hx + d * 3, hy - 2, hx + d * 3, hy, "s"); line(hx + d * 5, hy - 2, hx + d * 5, hy, "s");
        }, "h");
      }
      line(hx - 1, hy + 6, hx + 1, hy + 6, "a");
      const n = Math.floor(f / 8) + 1;
      for (let k = 0; k < n && k < 3; k++) {
        const x = 9 + k * 8, y = 13 - (f % 8 < 3 && k === n - 1 ? 2 : 0);
        part(() => ell(x + 1, y, 2.6, 2.6, "nopq"));
      }
    } else {
      part(() => {
        seg(12, 41 - hop, 8, 46, 2, 2, "y"); seg(25, 41 - hop, 29, 46, 2, 2, "x");
        ell(8, 47, 2.2, 2.2, "tuv"); ell(29, 47, 2.2, 2.2, "tuv");
      });
      for (const d of [-1, 1]) {
        const ex = hx + d * 4 + look * 2;
        ell(ex, hy + 1, 1.8, 2.3, "K"); dot(ex, hy, "W");
        ell(hx + d * 6 + look, hy + 4, 1.6, 1, "O");
      }
      ell(hx + look * 2, hy + 5, 1.5, 1.4, "a");
      if (f < 34) {
        rect(17, 8, 3, 8, "c"); rect(17, 18, 3, 3, "c"); line(17, 9, 17, 14, "e");
      } else {
        line(15, 10, 17, 8, "B", glint); line(17, 8, 21, 8, "B", glint); line(21, 8, 22, 11, "B", glint); line(22, 11, 19, 14, "B", glint); line(19, 14, 19, 16, "B", glint); glint(19, 19, "B"); glint(19, 20, "B");
      }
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
return hide_and_seek_16bit;
},
function(){
const ladder_shelf_16bit = (() => {
  // はしご型の飾り棚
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
    const lx = (y) => 18 - (y - 8) / 51 * 8;
    const rx = (y) => 49 + (y - 8) / 51 * 8;
    // はしごの支柱
    part(() => {
      seg(lx(8), 8, lx(59), 59, 2, 2.2, (x, y) => x < lx(y) ? "l" : "j");
      seg(rx(8), 8, rx(59), 59, 2, 2.2, (x, y) => x < rx(y) ? "k" : "i");
    });
    // 棚板
    for (const y of [22, 38, 54]) {
      part(() => {
        const a = lx(y) - 3, b = rx(y) + 3;
        rect(a, y, b - a + 1, 2, "l"); rect(a, y + 2, b - a + 1, 2, (x) => x % 11 === 0 ? "i" : "j");
        dot(lx(y), y + 2, "h"); dot(rx(y), y + 2, "h");
      });
    }
    // 上段: 鉢と蔓
    part(() => {
      poly([[35, 14], [45, 14], [43, 21], [37, 21]], cyl(35, 45, "rxyz"));
      rect(34, 13, 13, 2, cyl(34, 46, "rxyz"));
    });
    part(() => {
      ell(37, 11, 3.5, 3, "GHI"); ell(43, 10, 3.8, 3.5, "GHI"); ell(40, 9, 3.5, 3.5, "HIJ");
    });
    // 上段: 小瓶
    part(() => {
      rect(22, 15, 7, 7, cyl(22, 28, "CDEQ")); rect(24, 12, 3, 3, "E"); rect(23, 11, 5, 2, "k");
      line(23, 17, 23, 20, "W");
    });
    // 中段: 本
    const books = [[16, 26, 4, "abcde"], [20, 28, 4, "FGHI"], [24, 25, 5, "BCDE"], [29, 29, 3, "mnop"]];
    for (const [x, y, w, c] of books) {
      part(() => {
        rect(x, y, w, 38 - y, (xx) => xx === x ? c[3] : xx === x + w - 1 ? c[0] : c[2]);
        rect(x, y + 2, w, 1, "p"); rect(x, 34, w, 1, "Z");
      });
    }
    part(() => { seg(35, 36, 40, 28, 2, 2, (x, y) => (x + y) % 9 === 0 ? "Z" : "R"); });
    part(() => {
      ell(47, 33, 4.5, 4.5, "3455W"); rect(45, 27, 5, 2, "4"); rect(46, 28, 3, 2, "4");
      line(44, 33, 50, 33, "D");
    });
    // 下段: 瓶と積んだ本と大きな鉢
    part(() => {
      rect(14, 50, 16, 4, "c"); rect(15, 50, 14, 1, "e"); rect(15, 52, 14, 1, "Z");
      rect(16, 46, 13, 4, "G"); rect(17, 46, 11, 1, "I"); rect(17, 48, 11, 1, "Z");
    });
    part(() => { ell(22, 43, 3, 3, "RTU"); rect(21, 39, 3, 2, "X"); });
    part(() => {
      poly([[38, 45], [50, 45], [48, 53], [40, 53]], cyl(38, 50, "345W"));
      rect(39, 48, 11, 2, cyl(38, 50, "BCDE"));
    });
    part(() => {
      for (const [x, y] of [[40, 43], [44, 41], [48, 43]]) ell(x, y, 3, 2.8, "FGHI");
    });
    // そよぐ蔓
    function vine(x, y, len, amp, off) {
      for (let k = 0; k <= len; k++) {
        const sx = x + Math.sin(k * 0.28 + off) * 1.5 + Math.sin(ph * 2 - k * 0.15 + off) * amp * k / len;
        dot(sx, y + k, "F"); dot(sx + 1, y + k, "G");
        if (k % 5 === 3) {
          const d = (k % 10 === 3) ? -1 : 1;
          const flap = Math.round(Math.sin(ph * 4 + k + off) * 0.8);
          part(() => { ell(sx + d * 3, y + k + flap, 2.6, 1.9, "GHIJ"); });
        }
      }
    }
    vine(46, 14, 22, 3, 0);
    vine(34, 14, 14, 2, 2);
    vine(50, 46, 12, 2, 4);
    if (f % 24 < 8) sparkle(23, 16, f % 24 < 4 ? 2 : 1, "Q");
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
return ladder_shelf_16bit;
},
function(){
const kompot_16bit = (() => {
  // 果実ごと煮たコンポート水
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
  const SOFT = {"E":"B","Q":"B"};
  function scene(f, t, ph) {
    const a = -0.62 - 0.07 * Math.sin(ph);
    const cs = Math.cos(a), sn = Math.sin(a);
    const R = (u, v) => [42 + u * cs - v * sn, 27 + u * sn + v * cs];
    // 取っ手
    part(() => {
      const p = [R(9, -13), R(19, -10), R(19, 7), R(9, 12)];
      for (let k = 0; k < 3; k++) seg(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], 2.2, 2.2, "E");
    }, "B");
    // 水差し
    const body = [R(-15, -18), R(-9, -16), R(9, -16), R(12, -4), R(13, 10), R(8, 17), R(-8, 17), R(-13, 10), R(-11, -4), R(-10, -13)];
    part(() => {
      poly(body, "Q");
      // 果実水（水面は水平）
      poly(body, (x, y) => {
        const surf = 23 + Math.sin(x * 0.45 + ph * 4) * 0.8;
        if (y < surf) return null;
        if (y < surf + 2) return "O";
        const v = (x - 42) * cs + (y - 27) * sn;
        return v < -7 ? "N" : v > 6 ? "b" : "c";
      });
    }, "B");
    // 果実
    const fruit = [[38, 34, 4.5, "PRTU", 0], [48, 30, 4.2, "rxyz", 2], [45, 39, 4, "rxyz", 4], [36, 26, 3.6, "PRTU", 1]];
    for (const [x, y, r, c, off] of fruit) {
      const by = y + Math.sin(ph * 2 + off) * 2.2;
      part(() => {
        ell(x, by, r, r, c);
        line(x, by - r + 1, x - 1, by, c[0]);
        dot(x - 2, by - 2, "W");
      }, "a");
    }
    // つや
    const h0 = R(-7, -12), h1 = R(-9, 8);
    line(h0[0], h0[1], h1[0], h1[1], "W");
    const r0 = R(-15, -18), r1 = R(9, -16);
    part(() => seg(r0[0], r0[1], r1[0], r1[1], 1.5, 1.5, "5"), "B");
    // 注ぎ
    const lip = R(-15, -17);
    const gx = 17, surf = 49 - 3 * (0.5 - 0.5 * Math.cos(ph));
    // 杯
    part(() => {
      poly([[8, 38], [27, 38], [24, 59], [11, 59]], (x) => x < 11 ? "W" : x > 22 ? "E" : "Q");
      poly([[9, surf], [26, surf], [24, 57], [11, 57]], (x, y) => y < surf + 2 ? "O" : x < 13 ? "N" : x > 21 ? "b" : "c");
      rect(10, 58, 16, 3, (x) => x < 13 ? "W" : x > 21 ? "D" : "E");
      line(10, 40, 12, 55, "W");
    }, "B");
    part(() => { ell(17 + Math.sin(ph) * 2, surf + 5, 3, 3, "PRTU"); }, "a");
    const ex = gx + 1, ey = surf;
    for (let k = 0; k <= 30; k++) {
      const u = k / 30;
      const x = lip[0] + (ex - lip[0]) * u, y = lip[1] + (ey - lip[1]) * u * u;
      const w = Math.sin(k * 0.9 - ph * 8);
      dot(x, y, w > 0.5 ? "O" : "c"); dot(x + 1, y, "c"); dot(x - 1, y, w > 0 ? "N" : "c"); dot(x + 2, y, "b");
    }
    for (let k = 0; k < 4; k++) {
      const u = (t * 4 + k / 4) % 1;
      const d = k % 2 ? 1 : -1;
      glint(ex + d * (2 + u * 6), ey - Math.sin(u * 3.14) * 5, u < 0.5 ? "N" : "O");
    }
    sparkle(12, 43, f % 24 < 12 ? 1 : 0, "E");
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
return kompot_16bit;
},
function(){
const rag_doll_16bit = (() => {
  // 手縫いの布人形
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
    const tilt = 0.17 * Math.sin(ph);
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const R = (x, y) => [34 + x * cs - (y - 36) * sn, 36 + x * sn + (y - 36) * cs];
    const E = (x, y, rx, ry, c) => { const p = R(x, y); ell(p[0], p[1], rx, ry, c); };
    const L = (a, b, c, d, col) => { const p = R(a, b), q = R(c, d); line(p[0], p[1], q[0], q[1], col); };
    // おさげ
    for (const d of [-1, 1]) {
      const swing = Math.sin(ph * 2 + d) * 1.2;
      part(() => {
        for (let k = 0; k < 4; k++) E(d * (16 + k * 1.3) + swing * k / 3, 23 + k * 5, 4.2 - k * 0.35, 3.6, "abcde");
        for (let k = 0; k < 3; k++) L(d * (14 + k * 1.3) + swing * k / 3, 24 + k * 5, d * (19 + k * 1.3) + swing * k / 3, 27 + k * 5, "a");
      });
      part(() => { E(d * 20 + swing, 43, 3.2, 1.8, "mnop"); E(d * 20.5 + swing, 46, 2.5, 2.5, "cde"); });
    }
    // 脚
    for (const d of [-1, 1]) {
      const flap = Math.round(Math.max(0, Math.sin(ph * 4) * d) * 4);
      const fx = 34 + d * 18, fy = 55 - flap;
      part(() => {
        seg(34 + d * 7, 52, fx, fy, 3.6, 3.4, (x, y, u) => Math.floor(u * 8) % 2 ? "Z" : "N");
      });
      part(() => {
        ell(fx + d * 2, fy + 1 - flap * 0.3, 4.5, 5, "hij");
        dot(fx + d * 2, fy - 1, "Z"); dot(fx + d * 2, fy + 1, "Z");
      });
    }
    // 腕
    for (const d of [-1, 1]) {
      const s = R(d * 7, 37);
      const hx = 34 + d * 19, hy = 47 + Math.sin(ph * 2 + d * 1.5) * 1.5;
      part(() => { seg(s[0], s[1], hx, hy, 3.2, 2.6, d < 0 ? "D" : "C"); });
      part(() => { ell(hx + d, hy + 1, 3.2, 3.2, "tuv"); });
    }
    // 服
    part(() => {
      poly([R(-7, 34), R(7, 34), R(15, 54), R(6, 56), R(-6, 56), R(-15, 54)], (x, y) => x < 26 ? "E" : x > 41 ? "C" : "D");
      for (let k = 0; k < 16; k++) { const p = R(-10 + (k % 6) * 4 + (k > 5 ? 2 : 0), 41 + Math.floor(k / 6) * 5); dot(p[0], p[1], "Q", "EDC"); }
    });
    part(() => {
      poly([R(4, 45), R(11, 46), R(10, 53), R(3, 52)], "o");
      L(5, 47, 9, 51, "x"); L(9, 47, 5, 51, "x");
    }, "n");
    part(() => { E(-4, 37, 4.5, 3, "45W"); E(4, 37, 4.5, 3, "45W"); E(0, 38, 1.8, 1.8, "cde"); });
    // 顔
    part(() => { E(0, 22, 15.5, 13.5, "tuuvv"); });
    part(() => {
      poly([R(-16, 23), R(-16, 14), R(-9, 7), R(0, 6), R(10, 8), R(16, 15), R(16, 23), R(12, 17), R(7, 15), R(4, 18), R(0, 14), R(-6, 17), R(-12, 17)], (x, y) => (x * 2 + y) % 6 < 2 ? "b" : y < R(0, 11)[1] ? "d" : "c");
      L(-9, 9, -3, 8, "e"); L(3, 9, 9, 11, "e");
    });
    for (const d of [-1, 1]) {
      const r = d < 0 ? 3.2 : 2.8;
      part(() => {
        E(d * 6, 23, r, r, d < 0 ? "1123" : "BBCD");
        const p = R(d * 6, 23);
        dot(p[0] - 1, p[1], "Z"); dot(p[0] + 1, p[1], "Z"); line(p[0] - 1, p[1], p[0] + 1, p[1], "Z");
      }, "K");
      E(d * 10, 28, 2.6, 1.7, "O");
    }
    L(-4, 29, -1, 31, "a"); L(-1, 31, 1, 31, "a"); L(1, 31, 4, 29, "a");
    for (const x of [-3, 0, 3]) L(x, 29, x, 32, "h");
    if (f % 24 < 8) sparkle(55, 15, f % 24 < 4 ? 2 : 1, "O");
    if ((f + 12) % 24 < 8) sparkle(12, 14, f % 24 < 16 ? 1 : 2, "p");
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
return rag_doll_16bit;
}
]);
