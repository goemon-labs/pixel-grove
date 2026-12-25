window.pixelBatch("4431-16bit",[
function(){
const cave_temple_16bit = (() => {
  // 石窟寺院
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const fl = [0, 1, 2, 1, 0, 2, 1, 2][Math.floor(f / 2) % 8];
    // 岩壁
    part(() => {
      P([[5, 65], [6, 44], [10, 30], [8, 24], [17, 15], [23, 8], [34, 9], [42, 5], [52, 11], [57, 10], [65, 24], [62, 31], [67, 46], [66, 65]], (x, y) => {
        const n = Math.sin(x * 0.31 + y * 0.13) + Math.sin(y * 0.55 - x * 0.09);
        let k = 2 + (x < 24 ? 1 : x > 54 ? -1 : 0) + (n > 1.1 ? 1 : n < -1.1 ? -1 : 0);
        if ((y + Math.round(Math.sin(x * 0.2) * 2)) % 11 === 0) k--;
        return "afhij"[Math.max(0, Math.min(4, k))];
      });
      line([[13, 22], [18, 28], [15, 34]], 0.5, "f");
      line([[57, 17], [54, 23], [60, 29]], 0.5, "f");
      line([[17, 15], [23, 9], [34, 10]], 0.6, "j");
    });
    // 彫り込まれた正面
    part(() => {
      R(15, 28, 43, 36, "g");
      P([[13, 31], [36, 17], [60, 31]], "i");
      P([[20, 30], [36, 20], [53, 30]], "h");
      R(13, 30, 47, 4, "j");
      R(13, 33, 47, 1, "h");
      for (let x = 16; x < 58; x += 5) R(x, 31, 2, 2, "h");
    });
    // 丸窓
    part(() => { E(36.5, 25.5, 4.6, 4.6, "j"); });
    E(36.5, 25.5, 2.8, 2.8, fl === 2 ? "q" : "p");
    R(36, 23, 1, 6, "g"); R(34, 25, 6, 1, "g");
    // 入口の灯
    part(() => {
      E(36, 46, 9, 9, "6");
      R(27, 46, 19, 18, "6");
    });
    clip("6", () => {
      E(36, 58, 8 + fl * 0.5, 12 + fl, "m");
      E(36, 60, 6 + fl * 0.5, 9 + fl, "n");
      E(36, 61, 3.5, 6 + fl, "o");
    });
    part(() => {
      P([[33, 63], [36, 52 - fl], [39, 58], [40, 63]], "p");
      P([[35, 63], [36, 57 - fl], [38, 63]], "q");
      R(32, 63, 9, 2, "f");
    });
    // 柱
    for (const x of [17, 23, 46, 52]) {
      part(() => {
        R(x, 36, 4, 26, cyl("ghij", x, x + 3));
        R(x - 1, 34, 6, 3, cyl("hijj", x - 1, x + 4));
        R(x - 1, 61, 6, 3, cyl("ghij", x - 1, x + 4));
      });
    }
    // 階段
    part(() => {
      R(12, 64, 49, 2, "i");
      R(12, 64, 49, 1, "j");
    });
    // こぼれる砂
    for (const [sx, sy, len, off] of [[10, 34, 28, 0], [63, 40, 22, 20]]) {
      line([[sx - 2, sy], [sx + 2, sy]], 0.6, "f");
      for (let k = 0; k < 9; k++) {
        const s = (f + off + k * 2) % 48;
        if (s < 24) {
          const y = sy + 1 + s * len / 24, x = sx + ((k * 3) % 3) - 1;
          glint(x, y, k % 2 ? "q" : "y");
          glint(x, y - 1, "j");
        }
      }
      E(sx, sy + len + 2, 3, 1.6, "xyz");
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cave_temple_16bit;
},
function(){
const rear_cart_rickshaw_16bit = (() => {
  // リヤカー
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const hop = k => -Math.round(Math.abs(Math.sin(ph * 4 + k * 1.3)) * 2.2);
    const spin = ph / 4 * 3;
    const wheel = (x, y, r, near) => {
      part(() => {
        each(x - r, y - r, x + r, y + r, (px, py) => {
          const d = Math.hypot(px - x, py - y);
          if (d > r) return null;
          if (d > r - 3.2) return d > r - 1.4 ? "7" : (px + py < x + y ? "9" : "8");
          if (d > r - 4.4) return near ? "u" : "s";
          return null;
        });
        for (let k = 0; k < 8; k++) {
          const a = spin + k * TAU / 8;
          L(x, y, x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4), 0.6, 0.6, near ? (k % 2 ? "u" : "t") : "s");
        }
        E(x, y, 3, 3, "stuv");
        put(x + Math.cos(spin) * (r - 2), y + Math.sin(spin) * (r - 2), "u");
      });
    };
    wheel(34, 49, 11.5, false);
    // 野菜
    const daikon = (x, y, a, k) => {
      const dy = hop(k);
      part(() => {
        const ex = x + Math.cos(a) * 17, ey = y + Math.sin(a) * 17;
        for (const [ox, oy] of [[-7, -5], [-8, 0], [-4, -8]]) {
          L(x, y + dy, x + ox, y + oy + dy, 1.2, 2.6, ox === -8 ? "H" : "I");
          line([[x, y + dy], [x + ox, y + oy + dy]], 0.4, "L");
        }
        L(x, y + dy, ex, ey + dy, 4.2, 1.8, "z");
        line([[x + 1, y - 2 + dy], [ex - 2, ey - 2 + dy]], 0.8, "Z");
        line([[x + 1, y + 3 + dy], [ex - 3, ey + 2 + dy]], 0.6, "x");
        E(x, y + dy, 3, 3, "JL");
        put(x + 7, y + dy + 1, "x"); put(x + 11, y + dy, "x");
      });
    };
    daikon(17, 23, 0.12, 0);
    part(() => {
      const d = hop(2);
      E(42, 27 + d, 9, 8, "HIJL");
      line([[36, 25 + d], [42, 30 + d], [47, 23 + d]], 0.5, "L");
      line([[42, 30 + d], [42, 34 + d]], 0.5, "L");
      line([[37, 22 + d], [41, 21 + d]], 0.5, "L");
    });
    daikon(22, 31, 0.02, 1);
    part(() => {
      const d = hop(3);
      E(33, 34 + d, 4, 3.5, "bcde");
      E(29, 36 + d, 3.5, 3, "bcde");
      put(32, 32 + d, "W"); put(33, 30 + d, "I"); put(34, 29 + d, "J");
    });
    // 緑の荷台
    part(() => {
      P([[8, 36], [51, 36], [49, 49], [10, 49]], vg("GHIIJ", 36, 49));
      R(7, 36, 46, 3, "J");
      R(7, 36, 46, 1, "L");
      for (const x of [17, 27, 37]) { R(x, 39, 1, 10, "G"); R(x + 1, 39, 1, 10, "J"); }
      for (const x of [11, 46]) { put(x, 42, "u"); put(x, 46, "u"); }
    });
    // 引き手の枠
    part(() => {
      line([[48, 46], [55, 45], [66, 40]], 1.6, "u");
      line([[48, 45], [55, 44], [65, 39]], 0.5, "v");
      line([[49, 39], [58, 40], [63, 40]], 1.2, "t");
    });
    part(() => { E(65, 40, 3, 3, "789t"); });
    part(() => { L(50, 48, 52, 63, 1.2, 1.2, "s"); R(49, 63, 7, 2, "r"); });
    wheel(24, 51, 14, true);
    // 路面の揺れ
    for (let k = 0; k < 3; k++) {
      const s = (f * 2 + k * 8) % 24;
      if (s < 12) { glint(9 - s * 0.5 + 2, 63 - k, "t"); glint(10 - s * 0.5 + 2, 63 - k, "u"); }
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rear_cart_rickshaw_16bit;
},
function(){
const ice_cream_van_16bit = (() => {
  // アイス移動販売車
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const bob = Math.round(Math.abs(Math.sin(ph * 3)) * 1.5);
    const sw = Math.sin(ph * 2) * 2.4;
    // 屋根のソフトクリーム
    part(() => {
      P([[24, 24 - bob], [38, 24 - bob], [33, 36 - bob], [29, 36 - bob]], (x, y) => ((x + y) % 4 === 0 || (x - y + 72) % 4 === 0 ? "n" : x < 30 ? "p" : "o"));
    });
    part(() => { E(31 + sw * 0.25, 22 - bob, 10, 4.5, "xyzZW"); });
    part(() => { E(31 + sw * 0.55, 17 - bob, 8, 4, "xyzZW"); });
    part(() => { E(31 + sw * 0.8, 12.5 - bob, 6, 3.5, "xyzZW"); });
    part(() => {
      P([[28 + sw * 0.8, 10 - bob], [31 + sw * 0.9, 7 - bob], [34 + sw * 1.4, 4 - bob], [34 + sw, 8 - bob], [35 + sw * 0.8, 10 - bob]], "Z");
    });
    for (const [x, y, c] of [[25, 21, "d"], [34, 23, "D"], [28, 17, "J"], [36, 17, "R"], [31, 12, "d"]]) {
      put(x + sw * 0.5, y - bob, c); put(x + sw * 0.5 + 1, y - bob, c);
    }
    // 車体
    part(() => {
      P([[7, 37], [10, 32], [16, 30], [48, 30], [55, 33], [59, 41], [65, 45], [66, 58], [6, 58]].map(q => [q[0], q[1] - bob]), (x, y) => {
        const yy = y + bob;
        if (yy < 33) return "T";
        if (yy < 46) return yy < 35 ? "Z" : x < 40 ? "z" : "y";
        return yy < 48 ? "S" : yy < 54 ? "R" : "Q";
      });
      for (let x = 8; x < 66; x += 6) E(x, 46.5 - bob, 3, 2.5, "z");
    });
    // 運転席の窓
    part(() => {
      P([[47, 34 - bob], [52, 34 - bob], [57, 43 - bob], [47, 43 - bob]], vg("DEF", 34 - bob, 43 - bob));
    });
    line([[49, 40 - bob], [52, 36 - bob]], 0.5, "W");
    // 販売窓と日よけ
    part(() => {
      R(15, 36 - bob, 25, 10, "8");
      R(16, 37 - bob, 23, 8, vg("78", 37 - bob, 45 - bob));
    });
    E(21, 43 - bob, 3, 2.5, "Z"); R(20, 45 - bob, 3, 1, "o");
    E(29, 43 - bob, 3, 2.5, "S"); R(28, 45 - bob, 3, 1, "o");
    E(36, 43 - bob, 2.5, 2.5, "4"); R(35, 45 - bob, 3, 1, "o");
    part(() => {
      for (let k = 0; k < 7; k++) {
        const x = 13 + k * 4;
        R(x, 33 - bob, 4, 4, k % 2 ? "Z" : "d");
        E(x + 1.5, 37 - bob, 2, 2, k % 2 ? "y" : "c");
      }
    });
    part(() => { R(14, 46 - bob, 27, 2, "j"); });
    // ライトとバンパー
    part(() => { E(62, 49 - bob, 2.5, 2.5, "opqW"); });
    R(7, 49 - bob, 3, 4, "d");
    part(() => { R(5, 56 - bob, 5, 3, "u"); R(61, 56 - bob, 6, 3, "u"); });
    // 車輪
    for (const x of [18, 52]) {
      part(() => {
        E(x, 58, 7.5, 7.5, "6789");
        E(x, 58, 3.5, 3.5, "stuv");
      });
      const a = ph * 3;
      put(x + Math.cos(a) * 2, 58 + Math.sin(a) * 2, "r");
      put(x - Math.cos(a) * 2, 58 - Math.sin(a) * 2, "r");
      put(x + Math.cos(a) * 5.5, 58 + Math.sin(a) * 5.5, "t");
    }
    if (f % 24 < 8) spark(58, 17, f % 24 < 4 ? 2 : 3, "p");
    if ((f + 12) % 24 < 8) spark(11, 20, 2, "S");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ice_cream_van_16bit;
},
function(){
const threshing_comb_16bit = (() => {
  // 千歯こき
  const S = 76, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const dx = Math.round(pull * 9) - 3, dy = Math.round(pull * 5) - 2;
    // 脚
    part(() => {
      L(22, 46, 17, 63, 2.5, 2.5, "g");
      L(52, 46, 58, 63, 2.5, 2.5, "g");
    });
    // 稲束（穂先を歯の向こうへ通して手前に引く）
    const bx = 38 + dx, by = 24 + dy;
    part(() => {
      for (const [k, ox, oy] of [[0, -24, 6], [1, -23, 12], [2, -19, 17], [3, -13, 20], [4, -25, 0]]) {
        line([[bx, by], [bx + ox * 0.5, by + oy * 0.3 - 1], [bx + ox, by + oy]], 0.6, k % 2 ? "o" : "n");
      }
    });
    for (const [ox, oy] of [[-25, 0], [-24, 6], [-23, 12], [-19, 17], [-13, 20]]) {
      part(() => {
        for (let j = 0; j < 4; j++) E(bx + ox * (1 - j * 0.11) + (j % 2), by + oy * (1 - j * 0.14) - (j % 2), 2.2, 1.7, "opqq");
      });
    }
    part(() => {
      for (let k = -2; k <= 2; k++) L(bx - 2, by + k * 1.2, bx + 22 - dx, by - 15 + k * 2.4 - dy, 1.3, 1.3, k % 2 ? "o" : "p");
    });
    part(() => { L(bx + 4, by - 7, bx + 9, by + 1, 1.8, 1.8, "h"); });
    // 鉄の歯
    part(() => {
      for (let k = 0; k < 9; k++) {
        const x = 19 + k * 4;
        P([[x - 1, 45], [x - 1, 30], [x + 0.5, 25], [x + 2, 30], [x + 2, 45]], (px) => px <= x - 1 ? "v" : px <= x ? "u" : "s");
      }
    });
    // 木の台
    part(() => {
      R(14, 42, 45, 7, vg("ghij", 42, 49));
      R(14, 42, 45, 1, "j");
      line([[18, 46], [30, 46]], 0.4, "g");
      line([[38, 45], [52, 45]], 0.4, "g");
      for (const x of [17, 55]) { put(x, 45, "v"); put(x + 1, 45, "s"); }
    });
    part(() => {
      L(24, 49, 15, 65, 2.6, 2.6, "h");
      L(49, 49, 59, 65, 2.6, 2.6, "h");
      R(18, 56, 37, 3, "i");
    });
    // 落ちた籾の山
    part(() => {
      P([[24, 66], [30, 62], [36, 60], [42, 63], [49, 66]], vg("nopq", 60, 66));
    });
    for (const [x, y] of [[33, 63], [39, 64], [36, 62], [29, 65], [44, 65]]) glint(x, y, "q");
    // ぱらぱら落ちる粒
    for (let k = 0; k < 8; k++) {
      const s = (f + k * 3) % 24;
      if (s < 18) {
        const x = 20 + (k * 11) % 23 - s * 0.2, y = 48 + s * 0.8 + s * s * 0.012;
        glint(x, y, "p"); glint(x, y + 1, "n"); glint(x + 1, y, "q");
      }
    }
    if (pull > 0.85) spark(27, 26, 2, "F");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return threshing_comb_16bit;
},
function(){
const egg_slicer_16bit = (() => {
  // ゆで卵スライサー
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    let lift, open;
    const ease = k => k * k * (3 - 2 * k);
    if (f < 10) { lift = 1 - ease(f / 10); open = 0; }
    else if (f < 16) { lift = 0; open = 0; }
    else if (f < 28) { lift = ease((f - 16) / 12); open = ease((f - 16) / 12); }
    else if (f < 36) { lift = 1; open = 1; }
    else { lift = 1; open = 1 - ease((f - 36) / 11); }
    // 受け台
    part(() => {
      E(36, 56, 30, 9.5, "tuv");
      R(6, 50, 61, 6, cyl("tuvv", 6, 66));
    });
    part(() => {
      E(36, 50, 30, 9.5, "uvvW");
    });
    E(36, 50, 23, 6, "u");
    clip("u", () => { E(36, 52, 22, 5, "v"); });
    for (let x = 20; x <= 52; x += 5) R(x, 46, 1, 9, "t");
    // 蝶番
    part(() => { R(5, 41, 6, 10, cyl("stuv", 5, 10)); });
    const egg = (x, y, rx, ry) => {
      E(x, y, rx, ry, "xyzZW");
    };
    if (open < 0.08) {
      part(() => { egg(36, 42, 17, 12); });
      if (f >= 10 && f < 18) {
        for (let x = 24; x <= 48; x += 6) {
          const h = 12 * Math.sqrt(1 - ((x - 36) / 17) * ((x - 36) / 17));
          line([[x, 42 - h + 1], [x - 1, 42 + h - 1]], 0.4, "x");
        }
      }
    } else {
      for (let k = 4; k >= 0; k--) {
        const x = 36 + (k - 2) * (5 + open * 6.2);
        const tall = k === 0 || k === 4 ? 8 : k === 2 ? 12 : 11;
        const y = 43 + open * 2 + (12 - tall) * 0.4;
        const lean = open * (k - 2) * 1.2;
        part(() => {
          E(x + lean, y, 3.6 + open * 2.4, tall, "xyzZ");
          E(x + lean + 0.5, y, 3 + open * 1.9, tall - 2, "zZW");
          if (k > 0 && k < 4) {
            E(x + lean + 0.5, y + 0.5, 1.6 + open * 1.5, 6, "nopq");
            E(x + lean + 0.8, y + 1, 0.8 + open * 0.8, 3.2, "no");
          }
        });
      }
    }
    // 鋼線の枠
    const rise = lift * 25;
    const a0 = [9, 45], a1 = [62, 45 - rise], b0 = [13, 36], b1 = [66, 36 - rise];
    const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    part(() => {
      for (let k = 1; k <= 7; k++) {
        const u = 0.14 + k * 0.105;
        const p = mix(a0, a1, u), q = mix(b0, b1, u);
        line([p, q], 0.45, k % 2 ? "t" : "s");
      }
    });
    part(() => {
      line([b0, b1], 1.2, "t");
      line([b1, a1], 1.5, "u");
      line([a0, a1], 1.6, "u");
      line([[a0[0], a0[1] - 1], [a1[0], a1[1] - 1]], 0.4, "v");
      line([a0, b0], 1.4, "t");
      E(a1[0], a1[1], 2.5, 2.5, "stuv");
    });
    const s = (f * 2) % 24;
    const g = mix(a0, a1, 0.3 + s / 48);
    if (f < 8 || (f > 27 && f < 36)) spark(g[0], g[1] - 1, 2, "F");
    if (f >= 10 && f < 16) { spark(20, 25, 2, "p"); spark(52, 24, f < 13 ? 3 : 2, "p"); }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return egg_slicer_16bit;
},
function(){
const cobbler_shoe_last_16bit = (() => {
  // 靴の木型と金槌
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const c = f % 16;
    const ang = c < 8 ? -0.95 * Math.sin(c / 8 * Math.PI * 0.5) : c < 11 ? -0.95 : -0.95 * (1 - (c - 10) / 6);
    const hit = c === 0 || c === 1;
    const jolt = hit ? 1 : 0;
    // 鉄の台
    part(() => {
      R(26, 46 + jolt, 9, 14, cyl("789t", 26, 34));
      E(30, 46 + jolt, 9, 3.5, "789t");
    });
    part(() => {
      P([[12, 66], [16, 60], [27, 57], [34, 57], [46, 60], [50, 66], [43, 66], [38, 62], [24, 62], [19, 66]], vg("789", 57, 66));
      line([[17, 60], [27, 58], [34, 58]], 0.5, "t");
    });
    // 木型の首
    part(() => {
      P([[35, 42 + jolt], [48, 41 + jolt], [47, 54 + jolt], [37, 54 + jolt]], cyl("hijj", 35, 48));
    });
    // 甲革（逆さ向き）
    part(() => {
      const y = jolt;
      P([[7, 32 + y], [55, 32 + y], [55, 40 + y], [51, 46 + y], [39, 47 + y], [31, 42 + y], [20, 45 + y], [11, 44 + y], [7, 39 + y]], vg("fghi", 32 + y, 47 + y));
      E(14, 39 + y, 6, 4.5, "ghij");
      line([[20, 35 + y], [23, 43 + y]], 0.5, "f");
      line([[43, 35 + y], [42, 46 + y]], 0.5, "f");
      for (let x = 25; x <= 39; x += 4) { put(x, 39 + y, "p"); put(x, 40 + y, "n"); line([[x, 37 + y], [x + 3, 42 + y]], 0.4, "y"); }
    });
    // 靴底とかかと
    part(() => {
      const y = jolt;
      P([[5, 31 + y], [8, 27 + y], [16, 26 + y], [27, 29 + y], [40, 28 + y], [58, 28 + y], [57, 33 + y], [40, 33 + y], [27, 34 + y], [10, 34 + y]], vg("ijA", 26 + y, 34 + y));
    });
    part(() => {
      const y = jolt;
      R(43, 24 + y, 15, 5, "h");
      R(43, 24 + y, 15, 1, "j");
      for (let x = 45; x < 57; x += 3) { put(x, 26 + y, "v"); put(x + 1, 26 + y, "s"); }
    });
    for (const [x, yy] of [[9, 31], [14, 29], [20, 30], [26, 31], [32, 31], [38, 30]]) {
      put(x, yy + jolt, "v"); put(x + 1, yy + jolt, "s");
    }
    // 金槌
    const px = 61, py = 18;
    const rot = (x, y) => [px + (x - px) * Math.cos(ang) - (y - py) * Math.sin(ang), py + (x - px) * Math.sin(ang) + (y - py) * Math.cos(ang)];
    part(() => {
      const h = rot(40, 18);
      L(px + 2, py, h[0], h[1], 2.4, 1.8, "i");
      line([[px + 1, py - 1], [h[0], h[1] - 1]], 0.5, "j");
    });
    part(() => {
      P([rot(36, 9), rot(44, 9), rot(44, 16), rot(43, 22), rot(37, 22), rot(36, 16)], "s");
      P([rot(36, 9), rot(39, 9), rot(39, 21), rot(37, 21)], "u");
      line([rot(37, 23), rot(43, 23)], 1, "t");
      line([rot(37, 10), rot(43, 10)], 0.5, "v");
    });
    if (hit) {
      spark(33, 22, c === 0 ? 3 : 2, "p");
      spark(48, 21, 2, "p");
      for (const [x, y] of [[30, 17], [31, 18], [49, 16], [48, 17]]) glint(x, y, "o");
    }
    const k = Math.floor(f / 16);
    if (c > 3 && c < 11) spark([14, 32, 50][k], [29, 31, 26][k], c > 5 && c < 9 ? 3 : 2, "F");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cobbler_shoe_last_16bit;
},
function(){
const glowing_moss_16bit = (() => {
  // ヒカリゴケ
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const sh = Math.sin(ph);
    const lv = (k) => Math.sin(ph * (1 + k % 2) + k * 2.399);
    // 岩穴
    part(() => {
      P([[5, 64], [6, 40], [10, 24], [18, 13], [29, 7], [43, 6], [55, 13], [63, 25], [66, 43], [66, 64]], (x, y) => {
        const n = Math.sin(x * 0.37 - y * 0.21) + Math.sin(y * 0.47 + x * 0.13 + sh * 0.5);
        let k = (x + y < 58 ? 2 : x + y > 92 ? 0 : 1) + (n > 0.9 ? 1 : n < -1 ? -1 : 0);
        return "6789"[Math.max(0, Math.min(3, k))];
      });
    });
    part(() => {
      P([[13, 60], [14, 40], [19, 27], [28, 19], [40, 17], [50, 23], [57, 34], [59, 48], [58, 60]], (x, y) => { const q = Math.hypot((x - 36) / (19 + sh), (y - 56) / (21 + sh)); return q < 0.55 ? "G" : q < 0.82 ? "1" : q < 1 ? "7" : "6"; });
    });
    part(() => {
      P([[24, 18], [28, 19], [29, 29 + sh], [27, 27]], "7");
      P([[43, 18], [48, 22], [45, 33 - sh]], "7");
    });
    // 土の地面
    part(() => {
      P([[5, 65], [7, 55], [18, 51], [28, 55], [40, 49], [52, 54], [62, 51], [66, 57], [66, 66], [5, 66]], vg("fggh", 50, 66));
    });
    // 苔の塊
    const clumps = [[14, 53, 8, 4.5], [29, 57, 10, 5], [43, 51, 10, 5.5], [57, 55, 8, 4.5], [20, 62, 9, 3.5], [49, 62, 11, 3.5], [11, 30, 3.5, 6], [60, 38, 3, 6]];
    clumps.forEach(([x, y, rx, ry], k) => {
      part(() => {
        E(x, y, rx, ry, lv(k) > 0.3 ? "HIJ" : "GHI");
        for (let j = 0; j < 9; j++) {
          const a = j * 2.4 + k, d = Math.sqrt((j + 0.5) / 9) * 0.82;
          const gx = x + Math.cos(a) * rx * d, gy = y + Math.sin(a) * ry * d;
          const v = lv(j + k * 3);
          E(gx, gy, 1.6, 1.4, v > 0.55 ? "L" : v > -0.2 ? "J" : "I");
          if (v > 0.55) { put(gx, gy - 1, "5"); put(gx, gy, "4"); }
        }
      });
    });
    // 小石
    part(() => { E(36, 63, 3, 2, "789"); E(9, 61, 2.5, 2, "89"); });
    // 漂う光の粒
    for (let k = 0; k < 9; k++) {
      const s = (f + k * 16 + k * 5) % 48;
      const x = 18 + (k * 17) % 37 + Math.sin(ph + k) * 2;
      const y = 48 - (k * 7) % 20 - s * 0.18;
      if (s < 26) {
        if (s > 7 && s < 18) spark(x, y, 2, "4");
        else { glint(x, y, "4"); glint(x + 1, y, "3"); }
      }
    }
    for (let k = 0; k < 3; k++) if (lv(k * 5) > 0.7) spark([29, 43, 57][k], [54, 47, 52][k], 2, "5");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return glowing_moss_16bit;
},
function(){
const titan_arum_16bit = (() => {
  // ショクダイオオコンニャク
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const open = (1 - Math.cos(ph)) * 1.8;
    // 地面と葉柄
    part(() => { E(36, 63, 21, 3.5, "fghi"); });
    part(() => {
      R(31, 49, 11, 15, cyl("GHIJ", 31, 41));
      for (const [x, y] of [[33, 54], [38, 57], [35, 61], [39, 52]]) { put(x, y, "L"); put(x + 1, y, "L"); }
    });
    // 苞の奥側（深紅のひだ）
    part(() => {
      P([[36, 55], [19, 46], [8 - open, 30 + open], [14 - open, 31], [15 - open, 25], [22, 29], [25, 24 - open * 0.5], [30, 29], [36, 25 - open * 0.5], [42, 29], [47, 24 - open * 0.5], [50, 29], [57 + open, 25], [58 + open, 31], [64 + open, 30 + open], [53, 46]], (x, y) => {
        const a = Math.atan2(y - 60, x - 36);
        const w = Math.sin(a * 22);
        return w > 0.4 ? "c" : w > -0.3 ? "b" : "a";
      });
      line([[9 - open, 30 + open], [15 - open, 26], [22, 30], [25, 25], [30, 30], [36, 26], [42, 30], [47, 25], [50, 30], [57 + open, 26], [63 + open, 30 + open]], 0.7, "d");
    });
    // 中央の太い棒
    part(() => {
      L(36, 44, 37, 9, 5.8, 2.2, (x, y) => {
        const c = x - 36 - (44 - y) / 35;
        const ridge = (y + Math.round(c * 0.5)) % 7 === 0;
        return ridge ? "I" : c < -2 ? "q" : c < 1 ? "L" : c < 3 ? "J" : "I";
      });
      E(36, 43, 7, 3, "HIJL");
    });
    // 苞の手前側
    part(() => {
      P([[8 - open, 30 + open], [15, 39], [24, 42], [30, 39], [36, 43], [43, 39], [49, 42], [57, 39], [64 + open, 30 + open], [61, 41], [52, 53], [43, 57], [29, 57], [20, 53], [11, 41]], (x, y) => {
        const a = Math.atan2(y - 66, x - 36);
        const rib = Math.sin(a * 26) > 0.82;
        if (rib) return "H";
        return x < 25 ? "L" : x < 43 ? "J" : x < 54 ? "I" : "H";
      });
      line([[9 - open, 31 + open], [15, 39], [24, 42], [30, 39], [36, 43], [43, 39], [49, 42], [57, 39], [63 + open, 31 + open]], 1.1, "c");
      line([[10 - open, 31 + open], [15, 38], [23, 41]], 0.4, "e");
    });
    // 立ちのぼる熱気
    for (let k = 0; k < 4; k++) {
      const s = ((f + k * 12) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      const x = 36.5 + side * (8 + (k > 1 ? 6 : 0)), y = 24 - s * 16;
      if (s < 0.85) {
        for (let j = 0; j < 7; j++) {
          const gx = x + Math.sin((j + f * 0.5) * 0.9) * 1.6;
          glint(gx, y + j, j < 3 ? "T" : "S");
          glint(gx + 1, y + j, j < 3 ? "S" : "R");
        }
      }
    }
    if (f % 24 < 8) spark(33, 14, 2, "q");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return titan_arum_16bit;
},
function(){
const dental_drill_16bit = (() => {
  // 歯科用ドリル
  const S = 72, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const jit = f % 2;
    const hum = Math.round(Math.sin(ph * 4) * 0.8);
    // 青いコード
    part(() => {
      const pts = [[56, 45], [61, 52], [59, 60], [50, 64], [39, 61], [31, 55], [22, 55], [13, 60], [7, 58]];
      line(pts, 2.4, "C");
      line(pts.map(q => [q[0] - 0.5, q[1] - 1]), 0.6, "E");
    });
    for (let k = 0; k < 3; k++) {
      const s = ((f + k * 16) % 48) / 48;
      const i = Math.floor(s * 4);
      const pts = [[13, 59], [22, 54], [31, 54], [39, 60], [50, 63]];
      const a = pts[i], b = pts[i + 1], u = s * 4 - i;
      glint(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, "F");
    }
    // 持ち手
    part(() => {
      L(58, 47 + hum, 52, 42 + hum, 4.5, 5, "s");
    });
    part(() => {
      L(52, 42 + hum, 32, 24 + hum, 6, 5, (x, y) => {
        const d = (y - hum) - (x - 32) * 0.9 - 24;
        return d < -3 ? "v" : d < 0 ? "u" : d < 3 ? "t" : "s";
      });
      for (let k = 0; k < 4; k++) line([[46 - k * 3, 30 - k * 2.7 + 6 + hum], [41 - k * 3, 36 - k * 2.7 + 7 + hum]], 0.5, "s");
    });
    part(() => {
      L(32, 24 + hum, 20, 19 + hum, 4.5, 3.8, vg("stuv", 15 + hum, 26 + hum));
      line([[30, 21 + hum], [21, 17 + hum]], 0.7, "W");
    });
    part(() => {
      E(17, 20 + hum, 7, 7, "rstuv");
      E(17, 18 + hum, 3, 2, "uvW");
    });
    part(() => { R(14, 27 + hum, 7, 4, cyl("stuv", 14, 20)); });
    // 回転刃
    part(() => {
      R(16, 31 + hum, 3, 6, cyl("stv", 16, 18));
      E(17, 41 + hum, 4, 5, (x, y) => ((x * 1 + y + f * 2) % 4 < 2 ? "v" : (x < 17 ? "u" : "s")));
    });
    line([[10, 39 + jit * 3], [11, 37 + jit * 3]], 0.4, "t");
    line([[24, 37 + (1 - jit) * 3], [23, 35 + (1 - jit) * 3]], 0.4, "t");
    // 水の霧としぶき
    for (let k = 0; k < 14; k++) {
      const s = ((f + k * 5) % 16) / 16;
      const a = 0.25 + (k / 13) * 2.65;
      const r = 6 + s * 9;
      const x = 17 + Math.cos(a) * r, y = 42 + Math.sin(a) * r * 0.8 + s * s * 5;
      glint(x, y, s < 0.5 ? "F" : "E");
      if (k % 3 === 0 && s < 0.7) { glint(x + 1, y, "E"); glint(x, y + 1, "D"); glint(x + 1, y + 1, "D"); }
    }
    if (f % 12 < 6) spark(17, 48, f % 6 < 3 ? 3 : 2, "E");
    if (f % 24 < 8) spark(42, 25, 3, "F");
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dental_drill_16bit;
},
function(){
const trial_lens_frame_16bit = (() => {
  // 検眼用メガネ枠
  const S = 76, OFF = (S - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    m: "#7a4312", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a",
    f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868",
    G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a",
    B: "#1e2a66", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff",
    r: "#3d4260", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa",
    w: "#a89078", x: "#cdb79a", y: "#ead9bd", z: "#fbf0d8", Z: "#fffaf0",
    P: "#8e2a5c", Q: "#c4487c", R: "#ec6e9c", S: "#ff9dba", T: "#ffd0dc",
    U: "#35205c", V: "#553a94", X: "#7f60c8", Y: "#ab8ee8", O: "#d8c4ff",
    "1": "#0e4a56", "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", "5": "#c4fff0",
    "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78",
    k: "#a85a48", l: "#d8886a", M: "#f4b48a", A: "#ffd6ae"
  };
  const rgb = {};
  for (const key in PAL) {
    const num = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }
  let grid = new Array(S * S).fill("");
  let mask = null;
  const post = [];

  function put(x, y, c) {
    x = Math.round(x) + OFF; y = Math.round(y) + OFF;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const at = y * S + x;
    if (mask && (!grid[at] || mask.indexOf(grid[at]) < 0)) return;
    grid[at] = c;
  }
  function each(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  const paint = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  // 球状の陰影つき楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - q) + 0.06);
    });
  }
  function P(pts, c) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => {
      const px = x + 0.013, py = y + 0.017;
      let inside = false;
      for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
        const a = pts[i], b = pts[k];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      return inside ? paint(c, x, y) : null;
    });
  }
  // 太さが変化する線分
  function L(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(c, x, y) : null;
    });
  }
  function line(pts, r, c) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, c);
  }
  function R(x, y, w, h, c) {
    each(x, y, x + w - 1, y + h - 1, (px, py) => px >= x - 0.5 && px <= x + w - 0.5 && py >= y - 0.5 && py <= y + h - 0.5 ? paint(c, px, py) : null);
  }
  // 別レイヤーに描いて内側の輪郭線つきで重ねる
  function part(fn) {
    const base = grid;
    grid = new Array(S * S).fill("");
    fn();
    const top = grid;
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) grid[i] = top[i];
      else if (grid[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) grid[i] = "K";
    }
  }
  function clip(colors, fn) { mask = colors; fn(); mask = null; }
  const cyl = (ramp, x0, x1) => x => pick(ramp, 1.02 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.4);
  const vg = (ramp, y0, y1) => (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 0.01));
  // 輪郭の後に載せる光の粒
  function glint(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    const turn = ph;
    const stage = Math.floor(f / 16);
    const u = (f % 16) / 16;
    const tint = [["E", "F", "D"], ["S", "T", "R"], ["4", "5", "3"]];
    const by = Math.round(Math.sin(ph) * 1.5);
    // つる
    part(() => {
      line([[7, 33 + by], [6, 21 + by], [10, 13 + by], [17, 11 + by]], 1.6, "8");
      line([[65, 33 + by], [66, 21 + by], [62, 13 + by], [55, 11 + by]], 1.6, "8");
      line([[6, 22 + by], [10, 14 + by], [16, 11 + by]], 0.5, "9");
      line([[65, 22 + by], [62, 14 + by], [56, 11 + by]], 0.5, "9");
    });
    // 鼻当てと上の橋
    part(() => {
      line([[22, 23 + by], [36, 19 + by], [50, 23 + by]], 1.8, "s");
      line([[22, 22 + by], [36, 18 + by], [50, 22 + by]], 0.5, "v");
      line([[32, 39 + by], [36, 34 + by], [40, 39 + by]], 1.4, "8");
      E(33, 43 + by, 2, 3, "tuv");
      E(39, 43 + by, 2, 3, "tuv");
      R(34, 16 + by, 5, 6, cyl("stuv", 34, 38));
      E(36, 14 + by, 4, 2.5, "789t");
    });
    for (const side of [0, 1]) {
      const cx = side ? 51 : 21, cy = 39 + by;
      part(() => {
        E(cx, cy, 15, 15, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          const lit = (x - cx) + (y - cy) < -6;
          if (d > 13) return lit ? "9" : "7";
          if (d > 11.5) return lit ? "8" : "7";
          return lit ? "u" : "t";
        });
        for (let k = 0; k <= 12; k++) {
          const a = k * Math.PI / 12;
          put(cx + Math.cos(a) * 10.5, cy + Math.sin(a) * 10.5, k % 3 ? "r" : "K");
        }
      });
      const col = tint[(stage + side) % 3];
      part(() => {
        E(cx, cy, 8.8, 8.8, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          if (d > 7.4) return "7";
          const a = ((Math.atan2(y - cy, x - cx) - turn * (side ? -1 : 1) * 2) % TAU + TAU) % TAU;
          if (d > 3.5 && d < 6.4 && a < 1.3) return "W";
          if (d > 4.5 && a > 3.1 && a < 3.9) return col[1];
          return (x - cx) + (y - cy) > 3 ? col[2] : (x - cx) + (y - cy) > -5 ? col[0] : col[1];
        });
      });
      // レンズの取っ手
      const a = turn * (side ? -1 : 1) - Math.PI / 2;
      part(() => { E(cx + Math.cos(a) * 9.5, cy + Math.sin(a) * 9.5, 2, 2, "opqq"); });
      // ねじ
      const ox = side ? cx + 14 : cx - 14;
      part(() => {
        E(ox, cy, 3, 4, "stuv");
        R(Math.round(ox) - 2, cy + ((f >> 2) % 3) - 1, 5, 1, "r");
      });
      part(() => { E(cx, cy + 15, 3.5, 3, "stuvv"); });
      put(cx, cy + 15, "r"); put(cx + 1, cy + 15, "r");
    }
    if (u < 0.4) {
      spark(16, 34 + by, u < 0.2 ? 3 : 2, "F");
      spark(46, 34 + by, u < 0.2 ? 2 : 3, "F");
    }
  }

  function flush() {
    const data = img.data;
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = grid[i];
        if (!c && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) c = "K";
        if (c) {
          const p = rgb[c], o = i * 4;
          data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = rgb[q[2]];
      data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    grid.fill("");
    mask = null;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return trial_lens_frame_16bit;
}
]);
