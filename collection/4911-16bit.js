window.pixelBatch("4911-16bit",[
function(){
const ginger_honey_yu_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#fffdf8",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265",
    A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
    F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa",
    L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
    P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4",
    T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
    l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc",
    y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc",
    1: "#1f7a80", 2: "#35b5ac", 3: "#9ae8d8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const main = new Array(S * S), layer = new Array(S * S);
  let grid = main, post = [], F = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 塗りつぶし矩形
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱（ramp は 影・地・明・光 の4文字）
  function B(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && w > 4 && h > 4) continue;
      let c = ramp[1];
      if (j <= 1 || i === 0) c = ramp[2];
      if (j >= h - 2 || i >= w - 2) c = ramp[0];
      if (j === 1 && i >= 1 && i <= Math.max(1, w / 3)) c = ramp[3];
      put(x + i, y + j, c);
    }
  }
  // 球状陰影の楕円
  function E(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 円柱陰影の太線
  function C(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 多角形（左上ほど明るい段階塗り）
  function P(pts, ramp) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.01;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[b][0], yj = pts[b][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, tone(ramp, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1)));
      }
    }
  }
  // 1ドット線
  function L(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品ごとに濃い輪郭をつけて重ねる
  function part(fn) {
    const base = grid;
    layer.fill("");
    grid = layer;
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      const x = i % S;
      if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) {
        if (base[i]) base[i] = "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭をつけない光・粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = function(f) {
    // 湯のみ
    part(() => {
      P([[13, 29], [49, 29], [47, 52], [42, 58], [20, 58], [15, 52]], "tt");
      for (let y = 29; y <= 58; y++) {
        const half = y < 50 ? 18 - (y - 29) * 0.08 : 16.3 - (y - 50) * 0.75;
        for (let x = Math.round(31 - half); x <= Math.round(31 + half); x++) {
          const u = (x - 31) / half;
          let c = u < -0.75 ? "H" : u < -0.5 ? "I" : u < 0.3 ? "H" : u < 0.7 ? "G" : "F";
          if (y > 46) c = u < -0.4 ? "t" : u < 0.45 ? "s" : "r";
          if (y === 46 || y === 47) c = u < 0.3 ? "x" : "y";
          put(x, y, c);
        }
      }
      R(19, 35, 2, 8, "J");
      for (const x of [27, 36, 43]) { put(x, 39, "x"); put(x - 1, 40, "x"); put(x + 1, 40, "x"); put(x, 41, "x"); put(x, 40, "o"); }
    });
    part(() => B(22, 58, 18, 4, "qrst"));
    part(() => { E(31, 29, 18.5, 6.5, "GHIJ"); });
    E(31, 29.5, 15.5, 4.8, "nnoo");
    R(20, 31, 22, 1, "i");
    const bob = sn(2) > 0 ? 1 : 0;
    part(() => { E(23, 29 + bob, 5.5, 2.8, "jjpx"); });
    put(22, 29 + bob, "n"); put(25, 30 + bob, "n");
    part(() => { E(34, 31 - bob, 5.5, 2.6, "jjpx"); });
    put(33, 31 - bob, "n"); put(36, 31 - bob, "n");
    // 蜜の匙
    part(() => C(45, 17, 60, 6, 1.8, 1.8, "rstu"));
    part(() => {
      E(42, 19, 6.5, 6, "mnnop");
      L(37, 17, 44, 25, "m"); L(40, 14, 48, 22, "m"); L(43, 13, 49, 19, "p");
    });
    const u = (f % 24) / 24;
    const len = 2 + Math.round(u * 4);
    part(() => { C(41, 24, 41, 24 + len * 0.7, 1.4, 0.8, "noop"); E(41, 24 + len, 1.8, 2.2, "nop"); });
    if (u > 0.6) { fx(37, 28, "p"); fx(45, 28, "p"); }
    // 湯気
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % N) / N;
      const x = 13 + k * 9, y = 20 - t * 9, len = 3 + Math.round(Math.sin(t * Math.PI) * 6);
      if (t < 0.9) part(() => {
        for (let j = 0; j < len; j++) R(x + Math.sin((j + t * 12) * 0.8 + k) * 2, y - j, 2, 1, j > len - 3 ? "Y" : "W");
      });
    }
  };

  function flush() {
    const data = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S, o = i * 4;
      let c = main[i];
      if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || main[i - S] || main[i + S])) c = "K";
      const v = c ? rgb[c] : null;
      data[o] = v ? v[0] : 0; data[o + 1] = v ? v[1] : 0; data[o + 2] = v ? v[2] : 0; data[o + 3] = v ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, v = rgb[q[2]];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill("");
    grid = main;
    post.length = 0;
    scene(F);
    flush();
    return canvas;
  };
})();
return ginger_honey_yu_16bit;
},
function(){
const whirling_pole_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#fffdf8",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265",
    A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
    F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa",
    L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
    P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4",
    T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
    l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc",
    y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc",
    1: "#1f7a80", 2: "#35b5ac", 3: "#9ae8d8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const main = new Array(S * S), layer = new Array(S * S);
  let grid = main, post = [], F = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 塗りつぶし矩形
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱（ramp は 影・地・明・光 の4文字）
  function B(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && w > 4 && h > 4) continue;
      let c = ramp[1];
      if (j <= 1 || i === 0) c = ramp[2];
      if (j >= h - 2 || i >= w - 2) c = ramp[0];
      if (j === 1 && i >= 1 && i <= Math.max(1, w / 3)) c = ramp[3];
      put(x + i, y + j, c);
    }
  }
  // 球状陰影の楕円
  function E(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 円柱陰影の太線
  function C(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 多角形（左上ほど明るい段階塗り）
  function P(pts, ramp) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.01;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[b][0], yj = pts[b][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, tone(ramp, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1)));
      }
    }
  }
  // 1ドット線
  function L(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品ごとに濃い輪郭をつけて重ねる
  function part(fn) {
    const base = grid;
    layer.fill("");
    grid = layer;
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      const x = i % S;
      if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) {
        if (base[i]) base[i] = "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭をつけない光・粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = function(f) {
    const th = f * Math.PI * 2 / N / 2;
    const spread = 18 + sn(1) * 3.5;
    const cols = [["b", "c", "d", "e"], ["n", "o", "o", "p"], ["G", "H", "I", "J"], ["B", "C", "D", "E"], ["M", "N", "O", "S"], ["f", "g", "h", "j"]];
    const items = [];
    for (let k = 0; k < 6; k++) {
      const a = th * 2 / 1 * 1 + k * Math.PI / 3;
      items.push({ x: 34 + Math.cos(a) * spread, y: 39 - (spread - 15) * 0.5 + Math.sin(a) * 8, s: Math.sin(a), p: cols[k] });
    }
    const draw = it => {
      L(34, 10, it.x, it.y - 4, it.s < 0 ? "U" : "X");
      part(() => {
        for (let y = -6; y <= 6; y++) for (let x = -7; x <= 7; x++) {
          const d = (x * x) / 36 + (y * y) / 20;
          if (d > 1.15 || d < 0.3) continue;
          put(it.x + x, it.y + y, y < -2 ? it.p[2] : y < 2 ? it.p[1] : it.p[0]);
        }
        put(it.x - 3, it.y - 3, "W");
      });
    };
    // 土台
    part(() => { E(34, 59, 22, 4.5, "tuuj"); });
    items.filter(i => i.s < 0).forEach(draw);
    part(() => {
      C(34, 12, 34, 58, 2.6, 2.6, "TUVXY");
      for (let y = 16; y < 55; y += 8) R(32, y + ((f >> 1) % 8), 5, 2, "d");
    });
    part(() => B(28, 53, 13, 6, "TUVX"));
    items.filter(i => i.s >= 0).forEach(draw);
    part(() => E(34, 11, 8, 4.5, "bcdde"));
    part(() => E(34, 7.2, 3, 3, "noop"));
    if (f % 16 < 8) { fx(10, 22, "o"); fx(11, 22, "o"); fx(57, 24, "o"); fx(58, 24, "o"); }
    else { fx(8, 30, "J"); fx(9, 30, "J"); fx(59, 16, "J"); fx(60, 16, "J"); }
  };

  function flush() {
    const data = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S, o = i * 4;
      let c = main[i];
      if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || main[i - S] || main[i + S])) c = "K";
      const v = c ? rgb[c] : null;
      data[o] = v ? v[0] : 0; data[o + 1] = v ? v[1] : 0; data[o + 2] = v ? v[2] : 0; data[o + 3] = v ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, v = rgb[q[2]];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill("");
    grid = main;
    post.length = 0;
    scene(F);
    flush();
    return canvas;
  };
})();
return whirling_pole_16bit;
},
function(){
const macrame_hanger_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#fffdf8",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265",
    A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
    F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa",
    L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
    P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4",
    T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
    l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc",
    y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc",
    1: "#1f7a80", 2: "#35b5ac", 3: "#9ae8d8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const main = new Array(S * S), layer = new Array(S * S);
  let grid = main, post = [], F = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 塗りつぶし矩形
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱（ramp は 影・地・明・光 の4文字）
  function B(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && w > 4 && h > 4) continue;
      let c = ramp[1];
      if (j <= 1 || i === 0) c = ramp[2];
      if (j >= h - 2 || i >= w - 2) c = ramp[0];
      if (j === 1 && i >= 1 && i <= Math.max(1, w / 3)) c = ramp[3];
      put(x + i, y + j, c);
    }
  }
  // 球状陰影の楕円
  function E(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 円柱陰影の太線
  function C(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 多角形（左上ほど明るい段階塗り）
  function P(pts, ramp) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.01;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[b][0], yj = pts[b][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, tone(ramp, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1)));
      }
    }
  }
  // 1ドット線
  function L(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品ごとに濃い輪郭をつけて重ねる
  function part(fn) {
    const base = grid;
    layer.fill("");
    grid = layer;
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      const x = i % S;
      if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) {
        if (base[i]) base[i] = "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭をつけない光・粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = function(f) {
    const sw = sn(1) * 3;
    const X = (x, y) => x + sw * (y - 4) / 58;
    const cord = (x0, y0, x1, y1) => part(() => C(X(x0, y0), y0, X(x1, y1), y1, 1.1, 1.1, "yzx"));
    const knot = (x, y) => part(() => E(X(x, y), y, 2.2, 2, "yzzxW"));
    part(() => { for (let a = 0; a < 6.3; a += 0.15) R(34 + Math.cos(a) * 3.5 - 1, 8 + Math.sin(a) * 3.5 - 1, 2, 2, Math.sin(a) < 0 ? "u" : "s"); });
    cord(34, 11, 34, 17);
    part(() => B(31 + Math.round(sw * 0.2), 13, 7, 5, "yzxW"));
    cord(32, 18, 17, 36); cord(36, 18, 51, 36); cord(34, 18, 34, 30);
    // 植物の葉
    const leaf = (x, y, s, ph) => {
      const d = Math.round(sn(2, ph) * 1.2);
      part(() => { E(X(x, y) + d, y, 3.6 * s, 2.8 * s, "BCDE"); put(X(x, y) + d, y, "B"); });
    };
    leaf(26, 31, 1.3, 0); leaf(42, 30, 1.3, 1); leaf(34, 28, 1.4, 2); leaf(20, 35, 1.1, 3); leaf(48, 35, 1.1, 4);
    // 鉢
    part(() => {
      for (let y = 36; y <= 50; y++) {
        const half = 14 - (y - 36) * 0.4;
        for (let x = -Math.round(half); x <= half; x++) {
          const u = x / half;
          put(X(34, y) + x, y, u < -0.6 ? "k" : u < -0.35 ? "u" : u < 0.35 ? "t" : u < 0.7 ? "s" : "r");
        }
      }
    });
    part(() => B(19 + Math.round(sw * 0.55), 34, 31, 4, "stuj"));
    cord(17, 37, 26, 45); cord(26, 45, 34, 52); cord(51, 37, 42, 45); cord(42, 45, 34, 52); cord(26, 45, 34, 38); cord(42, 45, 34, 38);
    knot(17, 37); knot(51, 37); knot(26, 45); knot(42, 45); knot(34, 52);
    // 房
    part(() => {
      const t = sn(1, -0.8) * 2.5;
      for (let k = -3; k <= 3; k++) L(X(34 + k * 0.6, 53), 53, X(34, 61) + k * 2 + t, 60 - Math.abs(k) * 0.4, k % 2 ? "z" : "x");
    });
    part(() => B(31 + Math.round(sw * 0.86), 53, 7, 3, "yzxW"));
    // 垂れる蔓
    for (const [bx, by, len, ph] of [[20, 37, 21, 0], [48, 37, 18, 2], [40, 38, 8, 4]]) {
      part(() => {
        for (let k = 0; k <= len; k++) {
          const u = k / len;
          const x = X(bx, by + k) + (bx < 34 ? -1 : 1) * Math.sin(u * 2) * 5 + sn(2, ph + u * 3) * 2 * u;
          put(x, by + k, "B");
          if (k % 4 === 2) { const s = (k >> 2) % 2 ? 1 : -1; E(x + s * 2.4, by + k, 2.4, 1.8, "CDE"); }
        }
      });
    }
  };

  function flush() {
    const data = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S, o = i * 4;
      let c = main[i];
      if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || main[i - S] || main[i + S])) c = "K";
      const v = c ? rgb[c] : null;
      data[o] = v ? v[0] : 0; data[o + 1] = v ? v[1] : 0; data[o + 2] = v ? v[2] : 0; data[o + 3] = v ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, v = rgb[q[2]];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill("");
    grid = main;
    post.length = 0;
    scene(F);
    flush();
    return canvas;
  };
})();
return macrame_hanger_16bit;
},
function(){
const finger_sack_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#fffdf8",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265",
    A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
    F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa",
    L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
    P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4",
    T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
    l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc",
    y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc",
    1: "#1f7a80", 2: "#35b5ac", 3: "#9ae8d8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const main = new Array(S * S), layer = new Array(S * S);
  let grid = main, post = [], F = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 塗りつぶし矩形
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱（ramp は 影・地・明・光 の4文字）
  function B(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && w > 4 && h > 4) continue;
      let c = ramp[1];
      if (j <= 1 || i === 0) c = ramp[2];
      if (j >= h - 2 || i >= w - 2) c = ramp[0];
      if (j === 1 && i >= 1 && i <= Math.max(1, w / 3)) c = ramp[3];
      put(x + i, y + j, c);
    }
  }
  // 球状陰影の楕円
  function E(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 円柱陰影の太線
  function C(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 多角形（左上ほど明るい段階塗り）
  function P(pts, ramp) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.01;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[b][0], yj = pts[b][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, tone(ramp, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1)));
      }
    }
  }
  // 1ドット線
  function L(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品ごとに濃い輪郭をつけて重ねる
  function part(fn) {
    const base = grid;
    layer.fill("");
    grid = layer;
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      const x = i % S;
      if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) {
        if (base[i]) base[i] = "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭をつけない光・粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = function(f) {
    const u = (f % 24) / 24;
    const push = u < 0.25 ? u * 4 : u < 0.75 ? 1 : (1 - u) * 4;
    // 紙束
    part(() => {
      for (let k = 4; k >= 0; k--) P([[6, 38 + k * 2], [32, 32 + k * 2], [53, 44 + k * 2], [27, 52 + k * 2]], k % 2 ? "XY" : "VX");
    });
    part(() => P([[6, 37], [32, 31], [53, 43], [27, 51]], "YWWW"));
    for (let k = 0; k < 5; k++) L(15 + k * 4, 37.5 + k * 1.7, 30 + k * 3.4, 34 + k * 2, "X");
    // めくれる紙
    const lift = u < 0.2 ? 0 : u < 0.75 ? (u - 0.2) / 0.55 : 0;
    if (lift > 0) {
      const ex = 53 - lift * 30, ey = 43 - Math.sin(lift * Math.PI) * 14 - lift * 4;
      part(() => P([[32, 31], [ex - lift * 6, ey - 8], [ex, ey], [27 + (1 - lift) * 2, 51]], "XYWW"));
    }
    // 指とサック
    const ox = -Math.round(push * 5), oy = Math.round(push * 3);
    part(() => C(57, 13, 51 + ox, 25 + oy, 5.5, 5, "lkvw"));
    part(() => {
      C(52 + ox, 25 + oy, 43 + ox, 36 + oy, 5.8, 4.8, "fghij");
      C(53 + ox, 24 + oy, 52 + ox, 25 + oy, 6.4, 6.4, "fghi");
    });
    for (const [x, y] of [[46, 29], [50, 30], [43, 33], [47, 34], [43, 38]]) { put(x + ox, y + oy, "j"); put(x + ox + 1, y + oy + 1, "f"); }
    // 置いてあるサック
    const cap = (x, y, p) => {
      part(() => {
        C(x, y, x, y + 9, 5, 5.4, p);
        for (let j = 1; j <= 7; j += 3) for (let i = -3; i <= 3; i += 3) put(x + i + (j === 4 ? 1 : 0), y + j, p[p.length - 1]);
      });
      part(() => E(x, y + 11, 6, 2.6, p));
      E(x, y + 11.5, 3.5, 1.2, p[0]);
    };
    cap(13, 13, "ABCDE");
    cap(27, 9, "fghij");
    cap(56, 47, "ABCDE");
    if (u > 0.2 && u < 0.6) { fx(24, 24, "I"); fx(22, 22, "I"); fx(28, 22, "I"); fx(28, 24, "I"); }
  };

  function flush() {
    const data = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S, o = i * 4;
      let c = main[i];
      if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || main[i - S] || main[i + S])) c = "K";
      const v = c ? rgb[c] : null;
      data[o] = v ? v[0] : 0; data[o + 1] = v ? v[1] : 0; data[o + 2] = v ? v[2] : 0; data[o + 3] = v ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, v = rgb[q[2]];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill("");
    grid = main;
    post.length = 0;
    scene(F);
    flush();
    return canvas;
  };
})();
return finger_sack_16bit;
},
function(){
const sky_temple_clouds_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#fffdf8",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265",
    A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
    F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa",
    L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
    P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4",
    T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
    l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc",
    y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc",
    1: "#1f7a80", 2: "#35b5ac", 3: "#9ae8d8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const main = new Array(S * S), layer = new Array(S * S);
  let grid = main, post = [], F = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 塗りつぶし矩形
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱（ramp は 影・地・明・光 の4文字）
  function B(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && w > 4 && h > 4) continue;
      let c = ramp[1];
      if (j <= 1 || i === 0) c = ramp[2];
      if (j >= h - 2 || i >= w - 2) c = ramp[0];
      if (j === 1 && i >= 1 && i <= Math.max(1, w / 3)) c = ramp[3];
      put(x + i, y + j, c);
    }
  }
  // 球状陰影の楕円
  function E(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 円柱陰影の太線
  function C(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 多角形（左上ほど明るい段階塗り）
  function P(pts, ramp) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.01;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[b][0], yj = pts[b][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, tone(ramp, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1)));
      }
    }
  }
  // 1ドット線
  function L(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品ごとに濃い輪郭をつけて重ねる
  function part(fn) {
    const base = grid;
    layer.fill("");
    grid = layer;
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      const x = i % S;
      if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) {
        if (base[i]) base[i] = "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭をつけない光・粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = function(f) {
    const inside = (x, y) => {
      const ax = Math.max(0, Math.abs(x - 34) - 21), ay = Math.max(0, Math.abs(y - 34) - 21);
      return ax * ax + ay * ay <= 64;
    };
    const clip = (x, y, c) => { if (inside(x, y)) put(x, y, c); };
    // 空
    for (let y = 5; y <= 63; y++) for (let x = 5; x <= 63; x++) {
      const v = y + ((x + y) % 2) * 2;
      clip(x, y, v < 18 ? "H" : v < 31 ? "I" : v < 45 ? "J" : "Y");
    }
    // 光の筋
    for (let k = 0; k < 3; k++) {
      const on = sn(1, k * 2.1);
      if (on < -0.4) continue;
      for (let y = 6; y < 46; y++) {
        const x = 10 + k * 10 + Math.round(y * 0.55);
        for (let i = 0; i < 3; i++) if ((x + i + y) % 2 === 0 || (i === 1 && on > 0.5)) clip(x + i, y, "p");
      }
    }
    const cloud = (cy, r, speed, ramp, ph) => {
      for (let k = -1; k < 6; k++) {
        const x = ((k * 16 + ph + f * speed / N * 16) % 96 + 96) % 96 - 14;
        const rr = r + (((k % 3) + 3) % 3);
        for (let y = -rr; y <= rr; y++) for (let i = -rr - 3; i <= rr + 3; i++) {
          const d = (i * i) / ((rr + 3) * (rr + 3)) + (y * y) / (rr * rr);
          if (d > 1) continue;
          const v = -y / rr - i / (rr * 3);
          clip(Math.round(x) + i, cy + y, v > 0.35 ? ramp[2] : v > -0.25 ? ramp[1] : ramp[0]);
        }
      }
    };
    cloud(19, 2, 1, "JYW", 4);
    cloud(46, 5, 1, "JYW", 9);
    // 神殿
    part(() => { B(18, 40, 33, 4, "VXYW"); B(21, 37, 27, 3, "XYWW"); });
    part(() => {
      R(22, 24, 25, 13, "U");
      for (let k = 0; k < 5; k++) { B(22 + k * 6, 24, 3, 13, "XYWW"); R(21 + k * 6, 24, 5, 1, "W"); R(21 + k * 6, 36, 5, 1, "X"); }
    });
    R(32, 29, 5, 8, "o"); R(33, 28, 3, 1, "o"); R(33, 30, 3, 7, "p");
    part(() => B(19, 21, 31, 3, "XYWW"));
    part(() => { P([[34, 9], [52, 21], [16, 21]], "nop"); L(34, 10, 18, 20, "p"); P([[34, 13], [44, 19], [24, 19]], "mn"); });
    part(() => { E(34, 9, 2.6, 2.6, "noop"); });
    R(34, 6, 1, 2, "o");
    // 階段
    part(() => {
      for (let k = 0; k < 8; k++) {
        const w = 7 + k, x = 34 - (w >> 1) - Math.round(Math.sin(k / 7 * 3.1) * 2);
        R(x, 44 + k * 2, w, 1, "W"); R(x, 45 + k * 2, w, 1, "V");
      }
    });
    cloud(57, 6, 1, "XYW", 0);
    cloud(63, 6, 2, "JYW", 8);
    // 神殿の下をかすめる雲
    for (const [bx, sp] of [[10, 1], [58, -1]]) {
      const x = bx + Math.round(sn(1) * 4 * sp);
      for (let y = -3; y <= 3; y++) for (let i = -8; i <= 8; i++) if (i * i / 64 + y * y / 9 <= 1) clip(x + i, 42 + y, y < 0 ? "W" : "Y");
    }
    spark(34, 9, f % 16 < 8 ? 3 : 2, "p");
  };

  function flush() {
    const data = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S, o = i * 4;
      let c = main[i];
      if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || main[i - S] || main[i + S])) c = "K";
      const v = c ? rgb[c] : null;
      data[o] = v ? v[0] : 0; data[o + 1] = v ? v[1] : 0; data[o + 2] = v ? v[2] : 0; data[o + 3] = v ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, v = rgb[q[2]];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill("");
    grid = main;
    post.length = 0;
    scene(F);
    flush();
    return canvas;
  };
})();
return sky_temple_clouds_16bit;
},
function(){
const handball_throw_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#fffdf8",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265",
    A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
    F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa",
    L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
    P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4",
    T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
    l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc",
    y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc",
    1: "#1f7a80", 2: "#35b5ac", 3: "#9ae8d8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const main = new Array(S * S), layer = new Array(S * S);
  let grid = main, post = [], F = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 塗りつぶし矩形
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱（ramp は 影・地・明・光 の4文字）
  function B(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && w > 4 && h > 4) continue;
      let c = ramp[1];
      if (j <= 1 || i === 0) c = ramp[2];
      if (j >= h - 2 || i >= w - 2) c = ramp[0];
      if (j === 1 && i >= 1 && i <= Math.max(1, w / 3)) c = ramp[3];
      put(x + i, y + j, c);
    }
  }
  // 球状陰影の楕円
  function E(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 円柱陰影の太線
  function C(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 多角形（左上ほど明るい段階塗り）
  function P(pts, ramp) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.01;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[b][0], yj = pts[b][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, tone(ramp, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1)));
      }
    }
  }
  // 1ドット線
  function L(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品ごとに濃い輪郭をつけて重ねる
  function part(fn) {
    const base = grid;
    layer.fill("");
    grid = layer;
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      const x = i % S;
      if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) {
        if (base[i]) base[i] = "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭をつけない光・粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = function(f) {
    const shake = f >= 22 && f < 38 ? Math.sin((f - 22) * 1.3) * (1 - (f - 22) / 16) : 0;
    const bulge = f >= 22 && f < 38 ? Math.round((1 - (f - 22) / 16) * 4 + shake * 2) : 0;
    // ゴールの網
    for (let k = 0; k <= 5; k++) {
      const y = 24 + k * 6;
      const mid = Math.sin(k / 5 * Math.PI) * bulge;
      L(41, y, 49 + mid, y + 1 + shake, "V"); L(49 + mid, y + 1 + shake, 57, y + 3, "V");
    }
    for (let k = 0; k <= 4; k++) {
      const x = 41 + k * 4;
      const b = Math.sin((k + 0.5) / 5 * Math.PI) * bulge;
      L(x, 23 + k * 0.6, x + b, 39, "X"); L(x + b, 39, x, 57, "X");
    }
    // ゴール枠（紅白）
    const post = (x0, y0, x1, y1) => part(() => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        R(x, y, 3, 3, (i >> 2) % 2 ? "W" : "d");
      }
    });
    post(57, 26, 57, 57);
    post(40, 22, 57, 26);
    post(38, 22, 38, 60);
    // 腕の位置
    let hx, hy, held = true;
    if (f < 12) { const u = sn(4) * 1; hx = 15 - f * 0.25; hy = 19 + u; }
    else if (f < 17) { const u = (f - 12) / 5; hx = 12 + u * 15; hy = 19 + Math.sin(u * Math.PI) * -6 + u * 6; }
    else if (f < 40) { hx = 27; hy = 31; held = false; }
    else { const u = (f - 40) / 8; hx = 27 - u * 12; hy = 31 - u * 12; held = f >= 44; }
    const ex = 7 + (hx - 8) * 0.3, ey = 40 + (hy - 19) * 0.3;
    part(() => C(17, 52, ex, ey, 4.8, 4.2, "lkvvw"));
    part(() => C(ex, ey, hx - 2, hy + 7, 4.4, 3.4, "lkvvw"));
    part(() => {
      P([[5, 61], [7, 51], [14, 46], [24, 49], [30, 55], [31, 61]], "GHHI");
      L(8, 56, 29, 57, "o"); L(8, 57, 29, 58, "n");
    });
    part(() => C(15, 50, 19, 52, 5.2, 4.8, "GHIJ"));
    L(13, 47, 17, 45, "W");
    part(() => E(hx - 1, hy + 4, 5, 5, "lkvvw"));
    const ball = (x, y) => {
      part(() => E(x, y, 6.3, 6.3, "GHHIJ"));
      for (let a = -1.2; a <= 1.2; a += 0.12) {
        const t = f * 0.5 * (held ? 0 : 1);
        put(x + Math.cos(a + t) * 4 - Math.cos(t) * 2, y + Math.sin(a + t) * 5.5, "o");
      }
      put(x - 3, y - 3, "W"); put(x - 2, y - 3, "W");
    };
    if (held) {
      ball(hx + 2, hy - 3);
      part(() => { C(hx - 3, hy + 3, hx - 3, hy - 4, 1.8, 1.4, "lkvw"); C(hx + 2, hy + 5, hx + 8, hy + 1, 1.8, 1.4, "lkvw"); });
    } else {
      for (let k = 0; k < 3; k++) part(() => C(hx + 1, hy + 2 + k * 3, hx + 7, hy + 1 + k * 4, 1.7, 1.3, "lkvw"));
      let bx, by;
      if (f < 22) { const u = (f - 16) / 6; bx = 30 + u * 22; by = 28 + u * 11; }
      else if (f < 34) { bx = 52 + bulge * 0.5; by = 39 + (f > 26 ? (f - 26) * 1.6 : 0); }
      else { bx = 52; by = 52 - (f < 38 ? (38 - f) * 0.5 : 0); }
      ball(bx, by);
      if (f < 24) for (let k = 0; k < 3; k++) { const y = by - 4 + k * 4; L(bx - 15, y - 4, bx - 9, y - 1, "o"); }
      if (f >= 22 && f < 27) spark(56, 36, 27 - f, "o", "p");
    }
  };

  function flush() {
    const data = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S, o = i * 4;
      let c = main[i];
      if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || main[i - S] || main[i + S])) c = "K";
      const v = c ? rgb[c] : null;
      data[o] = v ? v[0] : 0; data[o + 1] = v ? v[1] : 0; data[o + 2] = v ? v[2] : 0; data[o + 3] = v ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, v = rgb[q[2]];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill("");
    grid = main;
    post.length = 0;
    scene(F);
    flush();
    return canvas;
  };
})();
return handball_throw_16bit;
},
function(){
const wall_arrow_trap_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#fffdf8",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265",
    A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
    F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa",
    L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
    P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4",
    T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
    l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc",
    y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc",
    1: "#1f7a80", 2: "#35b5ac", 3: "#9ae8d8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const main = new Array(S * S), layer = new Array(S * S);
  let grid = main, post = [], F = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 塗りつぶし矩形
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱（ramp は 影・地・明・光 の4文字）
  function B(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && w > 4 && h > 4) continue;
      let c = ramp[1];
      if (j <= 1 || i === 0) c = ramp[2];
      if (j >= h - 2 || i >= w - 2) c = ramp[0];
      if (j === 1 && i >= 1 && i <= Math.max(1, w / 3)) c = ramp[3];
      put(x + i, y + j, c);
    }
  }
  // 球状陰影の楕円
  function E(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 円柱陰影の太線
  function C(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 多角形（左上ほど明るい段階塗り）
  function P(pts, ramp) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.01;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[b][0], yj = pts[b][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, tone(ramp, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1)));
      }
    }
  }
  // 1ドット線
  function L(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品ごとに濃い輪郭をつけて重ねる
  function part(fn) {
    const base = grid;
    layer.fill("");
    grid = layer;
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      const x = i % S;
      if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) {
        if (base[i]) base[i] = "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭をつけない光・粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = function(f) {
    const t = (f + 5) % 24;
    const down = t < 12;
    // 石壁
    part(() => {
      R(6, 8, 23, 45, "T");
      const rows = [[8, [6, 16, 29]], [15, [6, 11, 22, 29]], [22, [6, 17, 29]], [29, [6, 10, 23, 29]], [36, [6, 18, 29]], [43, [6, 12, 24, 29]]];
      for (const [y, xs] of rows) for (let i = 0; i + 1 < xs.length; i++) B(xs[i], y, xs[i + 1] - xs[i] - 1, 6, "UVXY");
      R(6, 50, 23, 3, "U");
    });
    part(() => {
      for (let x = 5; x <= 30; x++) {
        const h = 2 + ((x * 7) % 5 > 2 ? 2 : 0) + (x % 9 === 0 ? 3 : 0);
        R(x, 6, 1, 3 + h - 2, "C");
        put(x, 6, "D"); put(x, 6 + h, "B");
      }
    });
    for (const [x, y] of [[8, 30], [9, 30], [8, 31], [25, 45], [26, 46], [25, 46], [7, 47], [13, 22]]) { put(x, y, "C"); put(x, y - 1, "D"); }
    // 獣の口の形の穴
    const mouths = [18, 31, 44];
    for (const y of mouths) {
      part(() => E(22, y, 6.8, 5.6, "UVXY"));
      E(22.5, y + 0.5, 4.6, 3.6, "K");
      for (const x of [19, 22, 25]) { put(x, y - 3, "W"); put(x, y - 2, "x"); put(x + 1, y + 4, "x"); }
      put(19, y - 5, down ? "d" : "o"); put(25, y - 5, down ? "d" : "o");
      put(18, y - 5, "K"); put(26, y - 5, "K");
    }
    // 床と踏み板
    part(() => { B(5, 55, 58, 7, "TUVX"); for (const x of [18, 34, 51]) R(x, 57, 1, 4, "T"); });
    const py = down ? 54 : 51;
    part(() => { B(37, py, 17, 56 - py + (down ? 1 : 0), "rstu"); put(39, py + 1, "Y"); put(51, py + 1, "Y"); });
    // 飛び出す矢
    for (let k = 0; k < 3; k++) {
      const u = (t - k * 3 + 24) % 24;
      if (u > 11) continue;
      const y = mouths[k], head = Math.min(61, 30 + u * 4.5), tail = Math.max(24, head - 17);
      part(() => {
        R(tail, y, head - tail - 3, 2, "t");
        R(tail, y, head - tail - 3, 1, "u");
        P([[head - 5, y - 3], [head + 1, y + 1], [head - 5, y + 5]], "UXY");
        if (head - 17 >= 24) { P([[tail, y], [tail + 4, y], [tail + 1, y - 4], [tail - 2, y - 4]], "cde"); P([[tail, y + 2], [tail + 4, y + 2], [tail + 1, y + 6], [tail - 2, y + 6]], "bcd"); }
      });
      for (let i = 2; i < 8; i += 2) fx(tail - i, y + (i % 4 ? -1 : 2), "V");
    }
    if (t < 4) { for (const x of [35, 56]) { part(() => E(x + (x < 45 ? -t : t), 53 - t, 2.5 - t * 0.3, 2.2 - t * 0.3, "XYW")); } }
  };

  function flush() {
    const data = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S, o = i * 4;
      let c = main[i];
      if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || main[i - S] || main[i + S])) c = "K";
      const v = c ? rgb[c] : null;
      data[o] = v ? v[0] : 0; data[o + 1] = v ? v[1] : 0; data[o + 2] = v ? v[2] : 0; data[o + 3] = v ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, v = rgb[q[2]];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill("");
    grid = main;
    post.length = 0;
    scene(F);
    flush();
    return canvas;
  };
})();
return wall_arrow_trap_16bit;
},
function(){
const glass_harp_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#fffdf8",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265",
    A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
    F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa",
    L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
    P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4",
    T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
    l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc",
    y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc",
    1: "#1f7a80", 2: "#35b5ac", 3: "#9ae8d8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const main = new Array(S * S), layer = new Array(S * S);
  let grid = main, post = [], F = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 塗りつぶし矩形
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱（ramp は 影・地・明・光 の4文字）
  function B(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && w > 4 && h > 4) continue;
      let c = ramp[1];
      if (j <= 1 || i === 0) c = ramp[2];
      if (j >= h - 2 || i >= w - 2) c = ramp[0];
      if (j === 1 && i >= 1 && i <= Math.max(1, w / 3)) c = ramp[3];
      put(x + i, y + j, c);
    }
  }
  // 球状陰影の楕円
  function E(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 円柱陰影の太線
  function C(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 多角形（左上ほど明るい段階塗り）
  function P(pts, ramp) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.01;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[b][0], yj = pts[b][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, tone(ramp, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1)));
      }
    }
  }
  // 1ドット線
  function L(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品ごとに濃い輪郭をつけて重ねる
  function part(fn) {
    const base = grid;
    layer.fill("");
    grid = layer;
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      const x = i % S;
      if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) {
        if (base[i]) base[i] = "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭をつけない光・粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = function(f) {
    const a = f * Math.PI * 2 / 12;
    // 台
    part(() => B(5, 54, 58, 6, "rstu"));
    part(() => B(8, 60, 5, 3, "qrst"));
    part(() => B(55, 60, 5, 3, "qrst"));
    const glasses = [
      { x: 13, level: 40, w: ["G", "H", "I"] }, { x: 27, level: 34, w: ["P", "Q", "R"] },
      { x: 41, level: 37, w: ["B", "C", "D"] }, { x: 55, level: 31, w: ["n", "o", "p"] }
    ];
    glasses.forEach((g, k) => {
      const x = g.x, top = 24, bot = 45;
      part(() => {
        for (let y = top; y <= bot; y++) {
          const v = (y - top) / (bot - top);
          const half = v < 0.55 ? 6 : Math.round(6 * Math.sqrt(Math.max(0.05, 1 - ((v - 0.55) / 0.48) ** 2)));
          for (let i = -half; i <= half; i++) {
            let c = i < -half + 2 ? "J" : i > half - 2 ? "X" : "Y";
            if (y >= g.level) c = i < -half + 2 ? g.w[2] : i > half - 3 ? g.w[0] : g.w[1];
            if (y === g.level) c = g.w[2];
            put(x + i, y, c);
          }
        }
        R(x - 6, top, 13, 1, "W");
        R(x - 4, top + 3, 1, bot - top - 9, "W"); put(x - 3, top + 3, "W");
      });
      part(() => { R(x - 1, bot + 1, 3, 7, "X"); R(x - 1, bot + 1, 1, 7, "W"); E(x, 53, 6, 1.8, "VXYW"); });
      for (let y = g.level + 3; y < bot - 1; y += 5) fx(x + 2 + ((y + f + k) % 3) - 1, y - ((f >> 2) % 3), "W");
    });
    // 水面の波紋
    const gx = 27;
    const u = (f % 12) / 12;
    for (let i = -Math.round(1 + u * 4); i <= Math.round(1 + u * 4); i++) if (Math.abs(i) >= u * 3) put(gx + i, 34 + (Math.abs(i) % 3 === 0 ? 1 : 0), "W");
    // 縁をなぞる指
    const fxp = gx + Math.cos(a) * 4.5, fyp = 23 + Math.sin(a) * 1.3;
    part(() => C(fxp + 16, fyp - 13, fxp + 9, fyp - 8, 4.8, 4.4, "MNO"));
    part(() => {
      C(fxp + 10, fyp - 10, fxp + 1, fyp - 2, 3.8, 2.3, "lkvvw");
      E(fxp + 9, fyp - 7, 2.6, 2.6, "lkvw");
    });
    put(fxp, fyp - 3, "W"); put(fxp - 1, fyp - 2, "W");
    // 澄んだ響き
    for (let k = 0; k < 2; k++) {
      const v = ((f + k * 12) % 24) / 24, r = 6 + v * 9;
      for (let an = -2.9; an <= -1.8; an += 0.07) fx(gx + Math.cos(an) * r, 23 + Math.sin(an) * r, v < 0.5 ? "H" : "I");
    }
    spark(10, 14 + Math.round(sn(2) * 2), f % 16 < 8 ? 3 : 2, "I");
    spark(56, 27 - 10 + Math.round(sn(2, 2)), f % 12 < 6 ? 2 : 1, "o", "p");
    spark(gx - 6, 24, f % 12 < 6 ? 2 : 1, "J");
  };

  function flush() {
    const data = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S, o = i * 4;
      let c = main[i];
      if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || main[i - S] || main[i + S])) c = "K";
      const v = c ? rgb[c] : null;
      data[o] = v ? v[0] : 0; data[o + 1] = v ? v[1] : 0; data[o + 2] = v ? v[2] : 0; data[o + 3] = v ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, v = rgb[q[2]];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill("");
    grid = main;
    post.length = 0;
    scene(F);
    flush();
    return canvas;
  };
})();
return glass_harp_16bit;
},
function(){
const whoopee_cushion_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#fffdf8",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265",
    A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
    F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa",
    L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
    P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4",
    T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
    l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc",
    y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc",
    1: "#1f7a80", 2: "#35b5ac", 3: "#9ae8d8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const main = new Array(S * S), layer = new Array(S * S);
  let grid = main, post = [], F = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 塗りつぶし矩形
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱（ramp は 影・地・明・光 の4文字）
  function B(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && w > 4 && h > 4) continue;
      let c = ramp[1];
      if (j <= 1 || i === 0) c = ramp[2];
      if (j >= h - 2 || i >= w - 2) c = ramp[0];
      if (j === 1 && i >= 1 && i <= Math.max(1, w / 3)) c = ramp[3];
      put(x + i, y + j, c);
    }
  }
  // 球状陰影の楕円
  function E(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 円柱陰影の太線
  function C(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 多角形（左上ほど明るい段階塗り）
  function P(pts, ramp) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.01;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[b][0], yj = pts[b][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, tone(ramp, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1)));
      }
    }
  }
  // 1ドット線
  function L(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品ごとに濃い輪郭をつけて重ねる
  function part(fn) {
    const base = grid;
    layer.fill("");
    grid = layer;
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      const x = i % S;
      if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) {
        if (base[i]) base[i] = "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭をつけない光・粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = function(f) {
    const t = (f + 30) % N;
    let k;
    if (t < 24) k = 0.35 + 0.65 * Math.sin(t / 24 * Math.PI / 2);
    else if (t < 29) k = 1 + (t % 2) * 0.03;
    else if (t < 34) k = 1 - (t - 29) / 5;
    else k = Math.max(0, (t - 44) / 4) * 0.35;
    const ry = 8 + k * 12, rx = 19 - k * 2, cy = 54 - ry;
    const air = t >= 29 && t < 42;
    const wob = air ? (t % 2) * 2 - 1 : 0;
    // 縁の耳
    part(() => E(25, cy + 1, rx + 2, ry * 0.45 + 1, "abbc"));
    // 袋
    part(() => E(25, cy, rx, ry, "abccdde"));
    E(24 - rx * 0.4, cy - ry * 0.45, rx * 0.2, ry * 0.16, "e");
    put(24 - rx * 0.55, cy - ry * 0.3, "S"); put(24 - rx * 0.45, cy - ry * 0.5, "S"); put(24 - rx * 0.35, cy - ry * 0.55, "S");
    for (let a = 0.35; a < 2.8; a += 0.05) put(24 + Math.cos(a) * rx * 0.72, cy + Math.sin(a) * ry * 0.66, "b");
    if (k < 0.45) { L(14, cy - 1, 23, cy + 2, "a"); L(30, cy - 3, 37, cy, "a"); L(22, cy + 4, 34, cy + 3, "a"); }
    // 吹き口
    part(() => {
      const ny = cy + 3;
      P([[23 + rx, ny - 3], [46, ny - 3 + wob], [46, ny + 4 + wob], [23 + rx, ny + 4]], "abcd");
      C(46, ny - 3 + wob, 46, ny + 4 + wob, 1.6, 1.6, "bcde");
    });
    // 空気の渦
    if (air) {
      const u = (t - 29) / 13;
      for (let j = 0; j < 3; j++) {
        const x = 52 + u * 3 + (j === 1 ? 3 : 0), y = cy + 3 + (j - 1) * (6 + u * 7);
        const r = 5 - u * 2.2 - (j !== 1 ? 1 : 0);
        part(() => {
          for (let a = 0; a < 5.4; a += 0.12) {
            const rr = r * (1 - a / 8);
            R(Math.min(60, x + Math.cos(a + u * 9 + j) * rr), y + Math.sin(a + u * 9 + j) * rr, 2, 2, a < 2.5 ? "W" : "J");
          }
        });
      }
      for (let j = 0; j < 5; j++) L(48 + u * 6, cy + 3 + (j - 2) * 3, 51 + u * 8, cy + 3 + (j - 2) * (4 + u * 2), "I");
    } else if (t < 24) {
      for (let j = 0; j < 3; j++) { const x = 60 - ((t + j * 4) % 12); for (let i = 0; i < 4; i++) fx(x + i, cy - 2 + j * 5, "V"); }
    }
    if (t >= 24 && t < 29) { spark(12, cy - ry - 3, 2, "o"); spark(42, cy - ry - 2, 3, "o", "p"); }
  };

  function flush() {
    const data = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S, o = i * 4;
      let c = main[i];
      if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || main[i - S] || main[i + S])) c = "K";
      const v = c ? rgb[c] : null;
      data[o] = v ? v[0] : 0; data[o + 1] = v ? v[1] : 0; data[o + 2] = v ? v[2] : 0; data[o + 3] = v ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, v = rgb[q[2]];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill("");
    grid = main;
    post.length = 0;
    scene(F);
    flush();
    return canvas;
  };
})();
return whoopee_cushion_16bit;
},
function(){
const portable_power_station_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728", W: "#fffdf8",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#9a3a16", g: "#d45a1c", h: "#f58426", i: "#ffab3e", j: "#ffd27a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#3f2118", r: "#673522", s: "#925030", t: "#bd7444", u: "#e2a265",
    A: "#123f32", B: "#1d6b3a", C: "#34994a", D: "#66c64c", E: "#b0ea72",
    F: "#1b2a63", G: "#27489c", H: "#3472d0", I: "#52a8ee", J: "#a9e2fa",
    L: "#2c1646", M: "#4d2672", N: "#7a3fa6", O: "#b06cd0",
    P: "#b03a6a", Q: "#e4648c", R: "#ff9ab0", S: "#ffcbd4",
    T: "#3a3f58", U: "#5d6580", V: "#8a93ad", X: "#bcc5d8", Y: "#e6ecf5",
    l: "#b56a4a", k: "#e39a6c", v: "#ffc595", w: "#ffe0bc",
    y: "#c9a98f", z: "#ecd6b4", x: "#fff2dc",
    1: "#1f7a80", 2: "#35b5ac", 3: "#9ae8d8"
  };
  const rgb = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const main = new Array(S * S), layer = new Array(S * S);
  let grid = main, post = [], F = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const n = ramp.length, k = Math.floor(v * n);
    return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 塗りつぶし矩形
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 面取りつきの箱（ramp は 影・地・明・光 の4文字）
  function B(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && w > 4 && h > 4) continue;
      let c = ramp[1];
      if (j <= 1 || i === 0) c = ramp[2];
      if (j >= h - 2 || i >= w - 2) c = ramp[0];
      if (j === 1 && i >= 1 && i <= Math.max(1, w / 3)) c = ramp[3];
      put(x + i, y + j, c);
    }
  }
  // 球状陰影の楕円
  function E(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 円柱陰影の太線
  function C(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - t * dx) / r, ny = (y - y0 - t * dy) / r;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, tone(ramp, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.18));
      }
    }
  }
  // 多角形（左上ほど明るい段階塗り）
  function P(pts, ramp) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.01;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[b][0], yj = pts[b][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, tone(ramp, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1)));
      }
    }
  }
  // 1ドット線
  function L(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 部品ごとに濃い輪郭をつけて重ねる
  function part(fn) {
    const base = grid;
    layer.fill("");
    grid = layer;
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) continue;
      const x = i % S;
      if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S]) {
        if (base[i]) base[i] = "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭をつけない光・粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || "W";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  const scene = function(f) {
    const level = Math.min(5, Math.floor(((f + 24) % N) / 8) + 1);
    // 持ち手
    part(() => { C(18, 16, 20, 8, 2.8, 2.8, "TUV"); C(20, 8, 46, 8, 2.8, 2.8, "TUVX"); C(46, 8, 48, 16, 2.8, 2.8, "TUV"); });
    // 本体
    part(() => B(7, 16, 54, 42, "fghj"));
    part(() => B(6, 18, 7, 38, "KTUV"));
    part(() => B(55, 18, 7, 38, "KTUV"));
    part(() => B(11, 58, 9, 4, "KTUV"));
    part(() => B(48, 58, 9, 4, "KTUV"));
    part(() => B(15, 20, 38, 35, "TTUV"));
    // 表示画面
    part(() => B(17, 22, 34, 16, "KFFG"));
    for (let k = 0; k < 5; k++) {
      const x = 19 + k * 4;
      const on = k < level;
      R(x, 26, 3, 9, on ? (level === 1 ? "d" : "D") : "G");
      if (on) { R(x, 26, 3, 2, level === 1 ? "e" : "E"); R(x, 33, 3, 2, level === 1 ? "c" : "C"); }
    }
    const bright = f % 8 < 4;
    part(() => P([[47, 23], [41, 31], [44, 31], [41, 37], [49, 28], [45, 28], [49, 23]], bright ? "oppp" : "noop"));
    // 差込口
    for (const x of [18, 29]) {
      part(() => B(x, 41, 9, 11, "VXYW"));
      R(x + 2, 44, 1, 4, "K"); R(x + 6, 44, 1, 4, "K"); R(x + 4, 49, 1, 2, "K");
    }
    for (let k = 0; k < 2; k++) {
      part(() => B(41, 41 + k * 6, 10, 4, "KTUV"));
      R(43, 42 + k * 6, 6, 1, k ? "I" : "o");
    }
    put(10, 22, "X"); put(58, 22, "X"); put(10, 52, "X"); put(58, 52, "X");
    put(14, 21, level === 5 ? "D" : f % 12 < 6 ? "E" : "C");
    if (level >= 4) {
      spark(56, 9, f % 8 < 4 ? 3 : 2, "o", "p");
      spark(9, 10, f % 8 < 4 ? 1 : 2, "o", "p");
    } else {
      fx(57, 10, "o"); fx(56, 11, "o"); fx(58, 9, "p"); fx(9, 11, "o"); fx(10, 12, "o");
    }
  };

  function flush() {
    const data = img.data;
    for (let i = 0; i < S * S; i++) {
      const x = i % S, o = i * 4;
      let c = main[i];
      if (!c && ((x > 0 && main[i - 1]) || (x < S - 1 && main[i + 1]) || main[i - S] || main[i + S])) c = "K";
      const v = c ? rgb[c] : null;
      data[o] = v ? v[0] : 0; data[o + 1] = v ? v[1] : 0; data[o + 2] = v ? v[2] : 0; data[o + 3] = v ? 255 : 0;
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, v = rgb[q[2]];
      data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2]; data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill("");
    grid = main;
    post.length = 0;
    scene(F);
    flush();
    return canvas;
  };
})();
return portable_power_station_16bit;
}
]);
