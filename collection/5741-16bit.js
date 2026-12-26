window.pixelBatch("5741-16bit",[
function(){
const finish_tape_16bit = (() => {
  // 歓喜のゴールテープ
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
    const run = Math.sin(ph * 6);
    const bob = Math.round(Math.abs(run) * 2);
    const cut = f >= 12 && f < 44;
    const u = cut ? ease((f - 12) / 16) : 0;
    const hy = 17 - bob;
    // 脚
    for (const d of [-1, 1]) {
      const lift = Math.max(0, run * d) * 7;
      part(() => {
        const kx = 34 + d * (7 + lift * 0.3), ky = 50 - lift;
        seg(34 + d * 4, 43 - bob, kx, ky, 3.6, 3, "u");
        seg(kx, ky, 34 + d * 8, 57 - lift, 2.8, 2.3, "t");
      });
      part(() => {
        ell(34 + d * 9, 58.5 - lift, 4.5, 2.6, "mnop"); line(34 + d * 6, 60 - lift, 34 + d * 12, 60 - lift, "W");
      });
    }
    // 腕（ばんざい）
    for (const d of [-1, 1]) {
      part(() => {
        const ex = 34 + d * 16, ey = 24 - bob;
        seg(34 + d * 8, 30 - bob, ex, ey, 3.2, 2.8, "u");
        seg(ex, ey, 34 + d * 18, 12 - bob + run * d, 2.6, 2.3, "u");
        ell(34 + d * 18.5, 10 - bob + run * d, 3, 3.2, "tuv");
      });
    }
    part(() => {
      poly([[24, 27 - bob], [44, 27 - bob], [42, 41 - bob], [42, 45 - bob], [26, 45 - bob], [26, 41 - bob]], (x, y) => {
        if (y > 39 - bob) return x < 34 ? "C" : "B";
        return x < 27 ? "e" : x > 40 ? "b" : "d";
      });
      rect(29, 32 - bob, 11, 6, "W");
      rect(31, 33 - bob, 2, 4, "1"); rect(36, 33 - bob, 2, 4, "1");
    });
    part(() => {
      ell(34, hy, 9, 9, "tuuv");
      poly([[24, hy], [25, hy - 7], [31, hy - 10], [40, hy - 9], [44, hy - 3], [43, hy + 1], [40, hy - 4], [32, hy - 3], [27, hy - 4]], (x, y) => y < hy - 7 ? "j" : "i");
      rect(25, hy - 5, 19, 2, "o", "hij");
    });
    for (const d of [-1, 1]) {
      line(34 + d * 5, hy + 1, 34 + d * 4, hy, "K"); line(34 + d * 4, hy, 34 + d * 2, hy + 1, "K");
      ell(34 + d * 6, hy + 3, 1.8, 1.2, "O");
    }
    ell(34, hy + 5, 2.8, 2, "a"); dot(34, hy + 6, "M");
    // ゴールテープ
    const ty = 33 - bob;
    if (!cut) {
      const slide = f >= 44 ? 1 - ease((f - 43) / 4) : 0;
      for (const d of [-1, 1]) {
        part(() => {
          const x0 = 34 + d * (slide * 22), x1 = 34 + d * 27;
          if (Math.abs(x1 - x0) > 1) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
            const y = ty + 2 + Math.pow(Math.abs(x - 34) / 28, 1) * 2 - 2 + Math.round(Math.sin(x * 0.4 + ph * 8) * 0.4);
            rect(x, y, 1, 5, (xx, yy) => yy === Math.round(y) ? "W" : yy > y + 3 ? "4" : "5");
          }
        });
      }
    } else {
      for (const d of [-1, 1]) {
        part(() => {
          let px = 34 + d * 26, py = ty + 3;
          for (let k = 1; k <= 12; k++) {
            const q = k / 12;
            const x = 34 + d * (26 - q * (25 - u * 15));
            const y = ty + 3 + q * u * 18 + Math.sin(q * 7 - ph * 8 + d) * 3.5 * q * u;
            seg(px, py, x, y, 2, 2, k % 4 < 2 ? "5" : "W");
            px = x; py = y;
          }
        });
      }
      if (f < 18) { sparkle(34, ty + 3, 8 - (f - 12), "p"); for (const d of [-1, 1]) line(34 + d * 3, ty - 2, 34 + d * 8, ty - 7, "p", glint); }
    }
    const cols = ["d", "o", "D", "H", "N", "T"];
    for (let k = 0; k < 24; k++) {
      const a = (t * 2 + hash(k, 1)) % 1;
      const x = 9 + hash(k, 2) * 49 + Math.sin(ph * 3 + k) * 2, y = 6 + a * 53;
      const c = cols[k % 6], flip = (f + k * 3) % 8 < 4;
      glint(x, y, c); glint(x + 1, y + (flip ? 0 : 1), c); glint(x + (flip ? 0 : 1), y + 1, c);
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
return finish_tape_16bit;
},
function(){
const rosti_16bit = (() => {
  // かりかり芋のレシュティ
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
    const half = f % 24;
    const second = f >= 24;
    const u = clamp((half - 8) / 12);
    const jump = Math.sin(u * Math.PI);
    const rot = Math.cos(u * Math.PI);
    const faceBrown = (rot > 0) !== second;
    // 鉄鍋
    part(() => { seg(48, 44, 60, 33, 3.2, 2.8, (x, y) => (x - 48) + (y - 44) < -1 ? "3" : "2"); ell(59, 34, 1, 1, "6"); }, "K");
    part(() => {
      ell(31, 49, 24, 12.5, "1");
      ell(31, 46, 24, 12.5, "2");
      ell(31, 46, 22, 11, "4", "2");
      ell(31, 47, 21.5, 10.5, "1");
      ell(31, 48, 19, 8.5, "6");
    });
    line(14, 40, 22, 36, "5"); line(12, 43, 13, 42, "W");
    // 脂
    for (let k = 0; k < 14; k++) {
      const x = 14 + hash(k, 5) * 34, y = 42 + hash(k, 9) * 11;
      if (((f >> 1) + k) % 5 === 0) { dot(x, y, "q", "61"); dot(x + 1, y, "o", "61"); }
      else if (((f >> 1) + k) % 5 === 1) dot(x, y, "m", "61");
    }
    // レシュティ
    const cy = 46 - jump * 27;
    const ry = Math.max(1.5, 9.5 * Math.abs(rot));
    const thick = 3;
    part(() => {
      ell(31, cy + thick, 18, ry, "m");
      rect(14, cy, 35, thick, "n", "m");
      ell(31, cy, 18, ry, "n");
      ell(31, cy, 17, Math.max(1, ry - 1), faceBrown ? "n" : "p");
      for (let k = 0; k < 75; k++) {
        const a = hash(k, 2) * 6.283, r = Math.sqrt(hash(k, 3)) * 0.95;
        const x = 31 + Math.cos(a) * r * 18, y = cy + Math.sin(a) * r * ry;
        const dir = hash(k, 4) * 3.14;
        const c = faceBrown ? ["m", "o", "j", "p", "m"][k % 5] : ["o", "q", "q", "n", "Z"][k % 5];
        line(x - Math.cos(dir) * 2, y - Math.sin(dir) * ry / 9, x + Math.cos(dir) * 2, y + Math.sin(dir) * ry / 9, c, (xx, yy, cc) => dot(xx, yy, cc, "mnopqjZ"));
      }
    }, "h");
    for (let k = 0; k < 8; k++) {
      const a = (t * 6 + hash(k, 11)) % 1;
      const x = 31 + (k - 3.5) * 5.4 + (k - 3.5) * a * 1.5, y = 52 - Math.sin(a * 3.14) * (6 + k % 3 * 3);
      if (a < 0.7) { glint(x, y, k % 2 ? "q" : "p"); if (a < 0.35) glint(x, y + 1, "y"); }
    }
    for (const [x, off] of [[18, 0], [34, 0.4], [44, 0.7]]) {
      const a = (t * 2 + off) % 1;
      for (let k = 0; k < 7; k++) {
        const y = 32 - a * 16 - k;
        if (jump < 0.2) glint(x + Math.sin((y + f) * 0.6) * 1.8, y, a < 0.5 ? "5" : "4");
      }
    }
    if (u >= 1 && half < 23) { sparkle(17, 39, half % 4 < 2 ? 2 : 1, "p"); sparkle(45, 43, 1, "p"); }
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
return rosti_16bit;
},
function(){
const artificial_heart_16bit = (() => {
  // 人工心臓ポンプ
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
    const beat = Math.sin(ph * 3);
    const L = 0.5 + 0.5 * Math.tanh(beat * 2.5), R = 1 - L;
    // 土台
    part(() => {
      poly([[12, 52], [56, 52], [60, 61], [8, 61]], (x, y) => y < 54 ? "5" : y < 58 ? "3" : "2");
      for (let k = 0; k < 3; k++) ell(29 + k * 5, 57, 1.5, 1.5, (f % 16) / 4 > k ? "J" : "F");
    });
    // 管
    function tube(pts, fill, off) {
      part(() => {
        for (let k = 0; k < pts.length - 1; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 3.6, 3.6, "4");
        for (let k = 0; k < pts.length - 1; k++) seg(pts[k][0] - 1, pts[k][1] - 1, pts[k + 1][0] - 1, pts[k + 1][1] - 1, 1, 1, "W");
        for (let k = 0; k < pts.length - 1; k++) line(pts[k][0] + 1, pts[k][1] + 1, pts[k + 1][0] + 1, pts[k + 1][1] + 1, fill);
      });
      let d = -((f + off) % 8);
      for (let k = 0; k < pts.length - 1; k++) {
        const [a, b] = pts[k], [c, e] = pts[k + 1];
        const len = Math.hypot(c - a, e - b);
        for (let s = d + 8; s < len; s += 8) if (s >= 0) { dot(a + (c - a) * s / len + 1, b + (e - b) * s / len + 1, "O"); }
        d += len % 8; if (d > 0) d -= 8;
      }
    }
    tube([[22, 27], [18, 14], [11, 9]], "c", 0);
    tube([[30, 27], [33, 13], [43, 8]], "c", 4);
    tube([[46, 27], [50, 15], [58, 14]], "M", 2);
    tube([[39, 28], [39, 20], [24, 9]], "M", 6);
    // 室
    function chamber(cx, amt, col, off) {
      const rx = 10.5 + amt * 3, ry = 12 + amt * 2.5, cy = 41 - amt * 0.5;
      part(() => {
        ell(cx, cy, rx, ry, "E");
        ell(cx - 0.5, cy - 0.5, rx - 1.5, ry - 1.5, "Q");
        const level = cy - ry * 0.55 + (1 - amt) * 3;
        const ramp = col;
        const n = ramp.length;
        poly(Array.from({ length: 24 }, (_, k) => [cx + Math.cos(k / 12 * Math.PI) * (rx - 2), cy + Math.sin(k / 12 * Math.PI) * (ry - 2)]), (x, y) => {
          const surf = level + Math.sin(x * 0.6 + ph * 6 + off) * 1.2;
          if (y < surf) return null;
          if (y < surf + 2) return "O";
          const lum = 1 - Math.hypot((x - cx + 4) / rx, (y - cy + 2) / ry) * 0.75;
          return ramp[Math.max(0, Math.min(n - 1, Math.floor(lum * n)))];
        });
        for (let k = 0; k < 3; k++) {
          const a = (t * 3 + k / 3 + off) % 1;
          dot(cx - 4 + k * 4, cy + ry - 4 - a * ry, "O", "abcde");
        }
      });
      for (let k = 0; k < 20; k++) {
        const a = Math.PI * (1.05 + k / 19 * 0.4);
        dot(cx + Math.cos(a) * (rx - 2.5), cy + Math.sin(a) * (ry - 2.5), "W");
      }
      dot(cx + rx * 0.5, cy + ry * 0.55, "W"); dot(cx + rx * 0.5 - 1, cy + ry * 0.55 + 1, "W");
    }
    chamber(22, L, "abcd", 0);
    chamber(45, R, "abMN", 2);
    part(() => {
      for (const x of [22, 45]) { rect(x - 6, 26, 13, 5, cyl(x - 6, x + 6, "2345W")); line(x - 5, 28, x + 5, 28, "3"); }
      rect(31, 42, 6, 5, cyl(31, 36, "2345"));
    });
    part(() => { rect(19, 52, 7, 2, "3"); rect(42, 52, 7, 2, "3"); });
    // 脈の波
    for (let x = 6; x < 24; x++) {
      const k = (x + f) % 16;
      const y = 21 + (k === 4 ? -3 : k === 5 ? -6 : k === 6 ? 3 : k === 7 ? 1 : 0);
      const k2 = (x - 1 + f) % 16;
      const y2 = 21 + (k2 === 4 ? -3 : k2 === 5 ? -6 : k2 === 6 ? 3 : k2 === 7 ? 1 : 0);
      if (x > 6) line(x - 1, y2, x, y, "H", glint);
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
return artificial_heart_16bit;
},
function(){
const bath_bubbler_16bit = (() => {
  // お風呂の泡ジェット器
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
    const bulge = Math.sin(ph * 4);
    const surf = (x) => 24 - Math.exp(-Math.pow((x - 34) / 11, 2)) * (7 + bulge * 1.5) + Math.sin(x * 0.35 - ph * 3) * 1.4;
    // 浴槽
    part(() => {
      poly([[6, 17], [12, 17], [12, 51], [18, 55], [50, 55], [56, 51], [56, 17], [62, 17], [61, 53], [54, 61], [14, 61], [7, 53]], (x, y) => y > 58 ? "3" : x < 9 || y < 19 ? "W" : x > 58 ? "4" : "5");
    });
    // 湯
    poly([[13, 14], [55, 14], [55, 51], [50, 54], [18, 54], [13, 51]], (x, y) => {
      const s = surf(x);
      if (y < s) return null;
      if (y < s + 2) return "Q";
      if (y < s + 8) return "E";
      if (y < 44) return (x + y) % 2 && y > 40 ? "C" : "D";
      return "C";
    });
    for (let k = 0; k < 4; k++) line(16 + k * 10, 34 + (k % 2) * 5, 19 + k * 10, 34 + (k % 2) * 5, "E", (x, y, c) => dot(x, y, c, "DC"));
    // 本体
    part(() => {
      ell(34, 52, 19, 5.5, "1234");
      ell(34, 50, 17, 4, "345W");
      for (let k = -3; k <= 3; k++) { dot(34 + k * 4, 50, "1"); dot(34 + k * 4 + 1, 50, "1"); }
      for (let k = -2; k <= 2; k++) dot(34 + k * 4 + 2, 52, "2");
      dot(18, 52, f % 12 < 6 ? "J" : "H"); dot(19, 52, f % 12 < 6 ? "J" : "H");
    });
    // 泡
    function bubble(x, y, r) {
      if (r < 1) { dot(x, y, "Q"); return; }
      if (r < 1.6) { rect(x, y, 2, 2, "Q"); dot(x, y, "W"); return; }
      ell(x, y, r, r, "Q");
      ell(x + 0.3, y + 0.3, r - 1, r - 1, "E");
      dot(x - r * 0.4, y - r * 0.4, "W"); dot(x - r * 0.4 + 1, y - r * 0.4, "W"); dot(x + r * 0.35, y + r * 0.45, "Q");
    }
    for (let k = 0; k < 30; k++) {
      const a = (t * (2 + (k % 3 === 0 ? 1 : 0)) + hash(k, 1)) % 1;
      const x0 = 22 + hash(k, 2) * 24;
      const x = x0 + (x0 - 34) * a * 0.7 + Math.sin(a * 12 + k) * 1.5;
      const y = 48 - (48 - surf(x) - 1) * a;
      const r = (k % 5 === 0 ? 3.8 : k % 3 === 0 ? 2.6 : 1.3) * (0.6 + a * 0.5);
      bubble(x, y, r);
    }
    // はじける泡
    for (let k = 0; k < 6; k++) {
      const a = (t * 4 + k / 6) % 1;
      const x = 20 + ((k * 17) % 29), y = surf(x) - 2;
      if (a < 0.55) {
        part(() => bubble(x, y, 1.8 + a * 2.5), "C");
      } else {
        const d = (a - 0.55) * 14;
        glint(x - d - 1, y - d * 0.5, "D"); glint(x + d + 1, y - d * 0.5, "D"); glint(x, y - d - 2, "E"); glint(x - d * 0.6, y - d - 1, "C"); glint(x + d * 0.6, y - d - 1, "C");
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
return bath_bubbler_16bit;
},
function(){
const board_magnets_16bit = (() => {
  // 黒板の丸マグネット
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
    // 小黒板
    part(() => {
      rect(7, 14, 52, 45, "j");
      rect(7, 14, 52, 2, "l"); rect(7, 14, 2, 45, "k"); rect(7, 57, 52, 2, "i"); rect(57, 16, 2, 43, "i");
    });
    part(() => {
      rect(11, 18, 44, 37, (x, y) => (x - 11) + (y - 18) < 16 ? "G" : hash(x, y) > 0.94 ? "G" : "F");
    }, "h");
    line(14, 50, 25, 50, "3"); line(15, 51, 20, 51, "4"); line(14, 22, 14, 27, "H"); line(15, 21, 19, 21, "H");
    part(() => { rect(38, 55, 10, 3, cyl(38, 47, "45W")); rect(16, 55, 7, 3, "N"); }, "h");
    function magnet(x, y, ramp, rx, ry) {
      ell(x + 1.5, y + 2.5, rx, ry, "6", "FGH3");
      part(() => {
        ell(x, y + 2, rx, ry, ramp[0]);
        ell(x, y, rx, ry, ramp[1]);
        ell(x - 0.3, y - 0.3, rx - 1.5, ry - 1.5, ramp.slice(1));
        dot(x - rx * 0.45, y - ry * 0.45, "W"); dot(x - rx * 0.45 + 1, y - ry * 0.45, "W"); dot(x - rx * 0.45, y - ry * 0.45 + 1, "W");
      });
    }
    magnet(21, 29, "abcde", 7, 7);
    magnet(25, 43, "BCDEQ", 7, 7);
    // 飛んでくる黄色
    let x = 43, y = 37, rx = 8, ry = 8;
    if (f < 12) {
      const u = (f / 12) * (f / 12);
      x = 55 + (43 - 55) * u; y = 10 + 27 * u - Math.sin(u * 3.14) * 3;
    } else if (f < 24) {
      const k = f - 12;
      const sq = Math.cos(k * 1.3) * Math.exp(-k * 0.28);
      rx = 8 + sq * 2.6; ry = 8 - sq * 2.6;
    } else if (f >= 38) {
      const u = ease((f - 38) / 10);
      x = 43 + 12 * u; y = 37 - 27 * u;
    }
    magnet(x, y, "mnopq", rx, ry);
    if (f < 12 && f > 2) for (let k = 0; k < 3; k++) line(x + 4 + k * 3, y - 9 + k * 4, x + 8 + k * 3, y - 13 + k * 4, "5", glint);
    if (f >= 12 && f < 18) {
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.3, r = 10 + (f - 12);
        line(43 + Math.cos(a) * r, 37 + Math.sin(a) * r, 43 + Math.cos(a) * (r + 3), 37 + Math.sin(a) * (r + 3), k % 2 ? "q" : "W", glint);
      }
    }
    if (f >= 24 && f < 38 && f % 8 < 5) sparkle(48, 24, f % 8 < 3 ? 2 : 1, "p");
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
return board_magnets_16bit;
},
function(){
const klein_bottle_16bit = (() => {
  // 裏表のないクラインの壺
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
  const SOFT = {"5":"B","E":"B","Q":"B"};
  function scene(f, t, ph) {
    function bez(p, u) {
      const v = 1 - u;
      return [0, 1].map((i) => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]);
    }
    // 首の道すじ: 上へ伸び、曲がって胴を突き抜け、底の口へ
    const curves = [
      [[31, 29], [31, 18], [31, 9], [43, 10]],
      [[43, 10], [57, 11], [61, 30], [50, 37]],
      [[50, 37], [42, 42], [33, 41], [31, 55]]
    ];
    const path = [];
    curves.forEach((c) => { for (let k = 0; k < 24; k++) path.push(bez(c, k / 24)); });
    path.push([31, 56]);
    const radius = (i) => i < 48 ? 4.6 : 4.6 + Math.pow((i - 48) / 24, 3) * 6;
    function tube(from, to, edge, fill, lite) {
      part(() => {
        for (let i = from; i < to; i++) seg(path[i][0], path[i][1], path[i + 1][0], path[i + 1][1], radius(i), radius(i + 1), edge);
        for (let i = from; i < to; i++) seg(path[i][0], path[i][1], path[i + 1][0], path[i + 1][1], radius(i) - 1.3, radius(i + 1) - 1.3, fill);
        for (let i = from + 1; i < to - 1; i++) {
          const r = radius(i) - 2.4;
          line(path[i][0] - r * 0.7, path[i][1] - r * 0.6, path[i + 1][0] - r * 0.7, path[i + 1][1] - r * 0.6, lite);
        }
      }, "B");
    }
    // 胴
    part(() => {
      poly([[26, 26], [36, 26], [37, 31], [45, 36], [52, 43], [53, 51], [48, 57], [39, 60], [23, 60], [14, 57], [9, 51], [10, 43], [17, 36], [25, 31]], (x, y) => {
        const d = Math.hypot((x - 31) / 22, (y - 47) / 15);
        if (d > 0.88) return x + y < 70 ? "E" : "D";
        if (d > 0.7) return "E";
        return "Q";
      });
    }, "B");
    tube(0, 48, "D", "E", "W");
    // 胴の中を通る首
    tube(48, path.length - 1, "C", "E", "Q");
    // 突き抜ける穴と底の口
    for (let k = 0; k < 30; k++) {
      const a = k / 30 * Math.PI * 2;
      dot(47 + Math.cos(a) * 2.6, 38.5 + Math.sin(a) * 5.6, "B");
    }
    ell(31, 57, 9.5, 3, "C"); ell(31, 56.5, 7.5, 2, "D"); ell(31, 56.2, 5, 1, "E");
    line(14, 46, 17, 40, "W"); line(13, 48, 13, 50, "W"); line(18, 39, 22, 35, "W"); line(46, 53, 48, 49, "W");
    line(28, 24, 28, 31, "W");
    // 表から内へ巡る光
    const route = path.slice();
    [[31, 57], [21, 55], [16, 47], [21, 38], [28, 33], [31, 29]].forEach((p, k, a) => {
      const from = k ? a[k - 1] : path[path.length - 1];
      for (let j = 1; j <= 8; j++) route.push([from[0] + (p[0] - from[0]) * j / 8, from[1] + (p[1] - from[1]) * j / 8]);
    });
    for (let n = 0; n < 2; n++) {
      const head = Math.floor((t + n * 0.5) * route.length);
      for (let k = 12; k > 0; k -= 2) {
        const p = route[(head - k + route.length) % route.length];
        glint(p[0], p[1], n ? "N" : "o");
      }
      const p = route[head % route.length];
      ell(p[0], p[1], 2.2, 2.2, n ? "N" : "o");
      sparkle(p[0], p[1], 1, n ? "O" : "p");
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
return klein_bottle_16bit;
},
function(){
const park_bbq_hearth_16bit = (() => {
  // 公園の共同かまど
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
  const SOFT = {"3":"2","4":"2","5":"3"};
  function scene(f, t, ph) {
    // 煙
    for (let k = 0; k < 6; k++) {
      const a = (t * 2 + k / 6) % 1;
      const x = 34 + (k % 2 ? 7 : -7) * (1 - a * 0.3) + Math.sin(a * 6 + k) * 5;
      const y = 30 - a * 20;
      const r = (2 + a * 4) * (a > 0.75 ? (1 - a) * 4 : 1);
      if (r > 1.2) part(() => ell(x, y, r, r * 0.85, a < 0.5 ? "345" : "445"), "3");
    }
    // 炉の背と焚き口
    part(() => { rect(11, 37, 46, 22, (x, y) => y < 40 ? "1" : "6"); }, "K");
    function stone(x, y, w, h, k) {
      part(() => {
        const ramp = k % 3 === 0 ? ["V", "X", "Y"] : k % 3 === 1 ? ["2", "3", "4"] : ["8", "9", "0"];
        rect(x + 1, y, w - 2, h, ramp[1]); rect(x, y + 1, w, h - 2, ramp[1]);
        rect(x + 1, y, w - 2, 1, ramp[2]); rect(x, y + 1, 1, h - 2, ramp[2]);
        rect(x + 1, y + h - 1, w - 2, 1, ramp[0]); rect(x + w - 1, y + 1, 1, h - 2, ramp[0]);
        dot(x + 2 + hash(k, 1) * (w - 4), y + 2 + hash(k, 2) * (h - 4), ramp[0]);
      });
    }
    // 薪
    part(() => { seg(20, 53, 46, 49, 3, 3, "i"); line(21, 52, 45, 48, "j"); ell(20, 53, 2.5, 3, "kl"); });
    part(() => { seg(23, 48, 47, 54, 3, 3, "h"); line(24, 47, 46, 52, "i"); ell(47, 54, 2.5, 3, "jk"); });
    // 炎
    const flames = [[24, 14, 0], [34, 20, 2], [44, 15, 4], [29, 10, 1], [39, 11, 5]];
    for (const [layer, col] of [[1, "c"], [0.72, "y"], [0.45, "p"]]) {
      for (const [x, h, off] of flames) {
        const hh = (h + Math.sin(ph * 5 + off) * 3) * layer;
        const sway = Math.sin(ph * 4 + off * 2) * 2.5;
        const w = 5.5 * layer;
        poly([[x - w, 51], [x - w * 0.8, 51 - hh * 0.45], [x + sway, 51 - hh], [x + w * 0.4, 51 - hh * 0.55], [x + w, 51 - hh * 0.3], [x + w * 0.8, 51]], col);
      }
    }
    line(28, 50, 40, 50, "q");
    // 石積み
    let k = 0;
    for (const [y, x] of [[38, 7], [46, 8]]) {
      stone(x, y, 11, 8, k++);
      stone(68 - x - 11, y, 11, 8, k++);
    }
    stone(7, 54, 14, 7, k++); stone(21, 54, 13, 7, k++); stone(34, 54, 14, 7, k++); stone(48, 54, 13, 7, k++);
    // 鉄網
    part(() => {
      rect(9, 33, 50, 2, "2"); rect(9, 33, 50, 1, "3");
      for (let x = 14; x < 56; x += 5) { rect(x, 31, 2, 7, "1"); dot(x, 31, "4"); }
      rect(7, 34, 3, 4, "1"); rect(58, 34, 3, 4, "1");
    });
    // 火の粉
    for (let n = 0; n < 9; n++) {
      const a = (t * 3 + hash(n, 4)) % 1;
      const x = 22 + hash(n, 6) * 24 + Math.sin(a * 8 + n) * 3, y = 34 - a * 26;
      if (a < 0.8) { glint(x, y, a < 0.4 ? "p" : "y"); if (a < 0.3) glint(x, y + 1, "x"); }
    }
    if (f % 24 >= 18 && f % 24 < 22) sparkle(f < 24 ? 47 : 21, 26, f % 24 < 20 ? 3 : 2, "o");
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
return park_bbq_hearth_16bit;
},
function(){
const platform_boots_16bit = (() => {
  // 超厚底ブーツ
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
    function boot(x, lift, dir, k) {
      const y = 1 - lift;
      // 甲と筒
      part(() => {
        poly([[x, 10 + y], [x + 15, 10 + y], [x + 15, 30 + y], [x + 17, 35 + y], [x + 23, 39 + y], [x + 25, 43 + y], [x + 25, 47 + y], [x - 1, 47 + y], [x - 1, 36 + y], [x + 1, 28 + y]], (xx, yy) => {
          if (xx < x + 3) return "R";
          if (xx < x + 5 && yy < 34 + y) return "T";
          if (yy > 42 + y) return "7";
          return xx > x + 18 ? "R" : "P";
        });
        line(x + 18, 39 + y, x + 22, 41 + y, "U");
      });
      // 履き口
      part(() => { rect(x - 1, 9 + y, 18, 4, cyl(x - 1, x + 16, "PRTU")); });
      // ひも
      part(() => { rect(x + 8, 14 + y, 7, 22, "7"); }, "6");
      for (let j = 0; j < 4; j++) {
        const yy = 15 + j * 5 + y;
        line(x + 8, yy, x + 14, yy + 4, "4"); line(x + 14, yy, x + 8, yy + 4, "5");
        rect(x + 7, yy, 2, 2, "W"); rect(x + 14, yy, 2, 2, "4");
      }
      line(x + 10, 14 + y, x + 7, 11 + y, "5"); line(x + 12, 14 + y, x + 15, 11 + y, "5");
      // ベルト
      part(() => { rect(x - 1, 33 + y, 9, 3, "7"); rect(x + 2, 32 + y, 4, 5, "o"); rect(x + 3, 34 + y, 2, 1, "h"); });
      // 厚底
      part(() => { rect(x - 2, 47 + y, 29, 4, (xx) => xx < x + 3 ? "9" : "8"); });
      part(() => { rect(x - 2, 51 + y, 29, 4, (xx) => xx < x + 3 ? "8" : "7"); });
      part(() => {
        rect(x - 2, 55 + y, 29, 5, "6");
        for (let xx = x; xx < x + 26; xx += 5) rect(xx, 58 + y, 3, 2, "8");
      });
      for (let j = 0; j < 5; j++) {
        const sx = x + 1 + j * 5.5, sy = 48 + y;
        const shine = (f + j * 2 + k * 12) % 24 < 3;
        rect(sx, sy, 2, 2, "4"); dot(sx, sy, "W");
        if (shine) sparkle(sx, sy, 2, "5");
      }
      line(x, 14 + y, x, 24 + y, "U");
    }
    const step = (p) => {
      const q = p % 24;
      return q < 8 ? ease(q / 8) * 4 : q < 12 ? 4 : q < 15 ? 4 * (1 - (q - 12) / 3) : 0;
    };
    const a = step(f), b = step(f + 12);
    boot(8, Math.round(a), -1, 0);
    boot(34, Math.round(b), 1, 1);
    for (const [p, x] of [[f % 24, 8], [(f + 12) % 24, 34]]) {
      if (p >= 15 && p < 22) {
        const d = p - 15;
        for (const [ex, dir] of [[x - 1, -1], [x + 25, 1]]) {
          const px = ex + dir * d * 0.4, py = 59 - d * 0.6;
          if (d < 5) part(() => ell(px, py, 2.6 - d * 0.3, 2.2 - d * 0.25, "45W"), "3");
          glint(px + dir * 2, py - 3 - d * 0.4, "4");
        }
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
return platform_boots_16bit;
},
function(){
const luffa_fiber_16bit = (() => {
  // 乾いたへちまの繊維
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
    const hop = Math.max(0, Math.sin(ph * 2));
    const sq = Math.max(0, -Math.sin(ph * 2)) * 1.5;
    function net(x, y, shift) {
      const a = (x * 2 + y * 2 + Math.round(Math.sin(y * 0.5) * 3) + shift) % 9;
      const b = (x * 2 - y * 2 + Math.round(Math.sin(x * 0.45) * 3) + 180) % 9;
      return a < 2 || b < 2;
    }
    // 長い繊維の筒
    const dy = -Math.round(hop * 3);
    const ax = 13, ay = 50 + dy, bx = 45, by = 16 + dy;
    const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    part(() => {
      const top = [], bot = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16, w = 7.5 + Math.sin(u * 2.6) * 3.5 + sq * Math.sin(u * 3.14);
        const x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
        top.push([x + uy * w, y - ux * w]); bot.push([x - uy * w, y + ux * w]);
      }
      poly(top.concat(bot.reverse()), (x, y) => {
        const v = (x - ax) * -uy + (y - ay - 0) * ux;
        const shade = v < -4 ? 2 : v < 3 ? 1 : 0;
        const on = net(x, y - dy, 0);
        return on ? ["X", "Z", "Z"][shade] : ["V", "X", "Y"][shade];
      });
      for (const off of [-5, 4]) line(ax - uy * off + ux * 2, ay + ux * off + uy * 2, bx - uy * off - ux * 3, by + ux * off - uy * 3, "Z");
    }, "h");
    part(() => {
      ell(bx, by, 7.5, 7.5, "Y");
      ell(bx, by, 6, 6, "X");
      for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; ell(bx + Math.cos(a) * 3, by + Math.sin(a) * 3, 2, 2, "V"); dot(bx + Math.cos(a) * 3, by + Math.sin(a) * 3, "h"); }
    }, "V");
    part(() => { seg(ax, ay, ax - 4, ay + 4, 3, 1.4, "X"); line(ax - 1, ay, ax - 4, ay + 3, "Y"); }, "h");
    // 輪切り
    const cy = 47 - Math.round(Math.max(0, Math.sin(ph * 2 - 1)) * 2);
    part(() => {
      ell(46, cy + 4, 14, 10, "V");
      rect(32, cy, 29, 4, (x, y) => net(x, y, 3) ? "Y" : "V");
    }, "h");
    part(() => {
      ell(46, cy, 14, 10, "Z");
      ell(46, cy, 12, 8.5, "Y");
      for (let y = cy - 8; y <= cy + 8; y++) for (let x = 34; x <= 58; x++) if (net(x, y, 5)) dot(x, y, "Z", "Y");
      for (const [ox, oy] of [[-5, -2], [5, -2], [0, 4]]) {
        ell(46 + ox, cy + oy, 4, 3, "X"); ell(46 + ox, cy + oy + 0.5, 3, 2, "V");
      }
    }, "h");
    for (const [ox, oy] of [[-6, -2], [4, -2]]) { part(() => ell(46 + ox, cy + oy, 1.6, 1.3, "689")); }
    // 落ちる黒い種
    for (let k = 0; k < 3; k++) {
      const a = (t * 2 + k / 3) % 1;
      const x = 24 + k * 4 - a * 14 + k * a * 3;
      const y = a < 0.6 ? 40 + 19 * Math.pow(a / 0.6, 2) : 59 - Math.sin((a - 0.6) / 0.4 * Math.PI) * 5;
      const flip = Math.floor(a * 16) % 2;
      part(() => { ell(x, y, flip ? 2.8 : 2, flip ? 2 : 2.8, "6789"); dot(x - 1, y - 1, "0"); }, "K");
    }
    if (f % 24 < 8) sparkle(18, 22, f % 24 < 4 ? 2 : 1, "p");
    if ((f + 12) % 24 < 8) sparkle(56, 29, f % 24 < 16 ? 1 : 2, "p");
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
return luffa_fiber_16bit;
},
function(){
const bucket_wheel_excavator_16bit = (() => {
  // 巨大な回転バケット掘削機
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
    const wx = 19, wy = 35;
    // 土の山
    part(() => {
      poly([[6, 61], [9, 52], [13, 46], [18, 44], [23, 50], [27, 56], [31, 61]], (x, y) => hash(x, y) > 0.8 ? "k" : y > 55 ? "i" : "j");
    });
    // 履帯
    part(() => {
      rect(30, 53, 28, 8, "1"); ell(31, 57, 4, 4, "1"); ell(56, 57, 4, 4, "1");
      for (let x = 28; x < 58; x += 4) { rect(x + (f % 4), 53, 2, 1, "3"); rect(x + 3 - (f % 4), 60, 2, 1, "3"); }
      for (const x of [32, 40, 48, 55]) { ell(x, 57, 2.8, 2.8, "234"); dot(x + Math.cos(ph * 4) * 1.5, 57 + Math.sin(ph * 4) * 1.5, "6"); }
    });
    // 車体と塔
    part(() => { rect(34, 45, 26, 8, (x, y) => y < 47 ? "p" : y > 50 ? "n" : "o"); });
    part(() => {
      seg(42, 45, 46, 12, 1.6, 1.3, "o"); seg(53, 45, 46, 12, 1.6, 1.3, "n");
      line(43, 37, 51, 33, "o"); line(44, 27, 50, 33, "n"); line(44, 27, 48, 22, "o");
    });
    line(46, 12, 20, 33, "4"); line(46, 12, 32, 34, "3"); line(46, 13, 59, 42, "3");
    part(() => {
      rect(48, 34, 13, 11, (x, y) => y < 36 ? "p" : x > 57 ? "n" : "o");
      rect(50, 37, 8, 5, "C"); rect(50, 37, 8, 1, "E"); line(51, 40, 53, 38, "Q");
      for (let k = 0; k < 8; k++) dot(50 + k, 43, k % 2 ? "6" : "p");
    });
    // 腕と搬送帯
    part(() => {
      seg(wx, wy, 44, 42, 2.8, 3.6, "o");
      line(wx + 2, wy - 2, 44, 39, "q"); line(wx + 2, wy + 3, 42, 46, "n");
    });
    part(() => { seg(22, 39, 45, 49, 1.8, 1.8, "2"); });
    for (let k = 0; k < 4; k++) {
      const u = (k / 4 + t * 4) % 1;
      const x = 23 + 21 * u, y = 37.5 + 9.7 * u;
      part(() => { ell(x, y, 2.6, 1.9, "hijk"); }, "h");
    }
    // 大車輪
    const rot = -t * Math.PI * 2;
    for (let k = 0; k < 8; k++) {
      const a = rot + k * Math.PI / 4;
      const c = Math.cos(a), s = Math.sin(a);
      const P = (r, v) => [wx + c * r - s * v, wy + s * r + c * v];
      part(() => {
        poly([P(9, -2), P(13.5, -4), P(14.5, 1), P(10, 3.5)], c * -0.5 + s * -0.8 > 0 ? "4" : "3");
        const a1 = P(13.5, -4), a2 = P(12, -7.5), a3 = P(11.5, -3.5);
        poly([a1, a2, a3], "5");
        if (Math.sin(a) < 0.3 && Math.cos(a) < 0.5) { const d = P(11.5, -1); ell(d[0], d[1], 2.2, 2.2, "ijk"); }
      });
    }
    part(() => { ell(wx, wy, 10, 10, "nop"); ell(wx, wy, 7, 7, "m"); });
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI / 2;
      line(wx, wy, wx + Math.cos(a) * 7.5, wy + Math.sin(a) * 7.5, "p");
      line(wx + 1, wy, wx + 1 + Math.cos(a) * 7.5, wy + Math.sin(a) * 7.5, "o");
    }
    part(() => { ell(wx, wy, 3, 3, "2345"); });
    // 削れる土
    for (let k = 0; k < 10; k++) {
      const a = (t * 4 + hash(k, 2)) % 1;
      const x = 13 - a * 7 + hash(k, 3) * 10, y = 46 - Math.sin(a * 3.14) * 7 + a * 8;
      glint(x, y, k % 2 ? "j" : "k"); if (k % 3 === 0) { glint(x + 1, y, "i"); glint(x, y + 1, "i"); }
    }
    const blink = f % 12 < 6;
    part(() => { rect(44, 9, 5, 3, blink ? "d" : "a"); });
    if (blink) { glint(43, 7, "y"); glint(46, 6, "y"); glint(49, 7, "y"); }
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
return bucket_wheel_excavator_16bit;
}
]);
