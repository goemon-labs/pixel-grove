window.pixelBatch("4921-16bit",[
function(){
const rubber_latex_16bit = (() => {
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
    // 幹
    part(() => {
      for (let y = 6; y <= 60; y++) {
        const flare = y > 52 ? (y - 52) * 0.8 : 0;
        const x0 = Math.round(14 - flare), x1 = Math.round(40 + flare);
        for (let x = x0; x <= x1; x++) {
          const u = (x - x0) / (x1 - x0);
          let c = u < 0.14 ? "s" : u < 0.45 ? "t" : u < 0.7 ? "s" : u < 0.88 ? "r" : "q";
          if ((x * 5 + Math.floor(y / 5) * 7) % 11 === 0 && y % 5 > 1) c = u < 0.5 ? "s" : "q";
          if (u > 0.14 && u < 0.4 && (x + y * 3) % 17 === 0) c = "u";
          put(x, y, c);
        }
      }
    });
    part(() => { E(27, 6.5, 13.5, 3, "tuuj"); });
    E(27, 6.5, 7, 1.4, "t");
    // 斜めの切り込みと乳液
    for (const y of [14, 23, 32]) {
      for (let x = 17; x <= 34; x++) {
        const yy = y + Math.round((x - 17) * 0.45);
        put(x, yy - 2, "q"); put(x, yy - 1, "z"); put(x, yy, "W"); put(x, yy + 1, "W"); put(x, yy + 2, "r");
      }
    }
    part(() => C(34, 23, 34, 46, 1.3, 1.6, "XWWW"));
    for (let k = 0; k < 3; k++) {
      const y = 22 + ((f + k * 8) % 24);
      put(34, y, "X"); put(34, y + 1, "Y");
    }
    // 受け口
    part(() => P([[31, 43], [43, 46], [42, 49], [33, 47]], "UVXY"));
    const u = (f % 24) / 24;
    const dripY = 49 + Math.round(Math.max(0, u - 0.3) * 8);
    part(() => E(43, u < 0.3 ? 49 : dripY, 1.8, u < 0.3 ? 1.2 + u * 5 : 2.4, "XWWW"));
    // 吊った器
    L(33, 40, 36, 52, "V"); L(33, 40, 56, 52, "X");
    part(() => { E(33, 40, 1.5, 1.5, "TUV"); });
    part(() => {
      P([[35, 53], [58, 53], [54, 62], [39, 62]], "rstu");
      R(36, 55, 21, 1, "u");
    });
    part(() => E(46.5, 53, 11.8, 3.6, "stuj"));
    E(46.5, 53.2, 9.5, 2.3, "YWW");
    if (u > 0.75 || u < 0.2) {
      const v = u > 0.75 ? u - 0.75 : u + 0.25;
      const r = 2 + v * 15;
      for (let an = 0; an < 6.3; an += 0.15) {
        const x = 45 + Math.cos(an) * r, y = 53.2 + Math.sin(an) * r * 0.25;
        if (Math.abs(x - 46.5) < 9) put(x, y, "X");
      }
      if (v < 0.12) { put(40, 49, "W"); put(50, 50, "W"); }
    }
    // 葉
    const s = Math.round(sn(1) * 1.5);
    part(() => { P([[40, 14], [48 + s, 7], [59 + s, 9], [52 + s, 16]], "BCDE"); L(41, 14, 56 + s, 10, "B"); });
    part(() => { P([[40, 18], [50 - s, 17], [58 - s, 24], [47 - s, 24]], "ABCD"); L(41, 18, 55 - s, 23, "A"); });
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
return rubber_latex_16bit;
},
function(){
const hand_warmer_kairo_16bit = (() => {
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
    const dx = Math.round(Math.sin(f * Math.PI / 4) * 2), dy = Math.round(Math.sin(f * Math.PI / 2) * 1);
    // 熱の波
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24;
      const r = 20 + u * 9;
      const col = u < 0.35 ? "d" : u < 0.7 ? "h" : "i";
      for (let a = -2.75; a <= -0.39; a += 0.025) {
        const w = Math.sin(a * 14 + k) * 1.2;
        const x = 34 + Math.cos(a) * (r + w), y = 34 + Math.sin(a) * (r + w) * 0.95;
        fx(x, y, col); if (u < 0.6) fx(x, y + 1, col);
      }
    }
    const X = v => v + dx, Y = v => v + dy;
    // 後ろの指
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) part(() => C(X(34 + s * 21), Y(45 - k * 6), X(34 + s * 17), Y(39 - k * 6), 3, 2.6, "lkkv"));
    }
    // 不織布の袋
    part(() => {
      B(X(17), Y(20), 35, 37, "XYWW");
      for (let y = 23; y <= 53; y += 3) for (let x = 20; x <= 48; x += 3) put(X(x + ((y >> 1) % 2)), Y(y), "X");
      for (let x = 19; x <= 49; x += 2) { put(X(x), Y(22), "V"); put(X(x), Y(54), "V"); }
    });
    E(X(34), Y(38), 10, 10, "ijjpx");
    E(X(34), Y(38), 6 + sn(4), 6 + sn(4), "hiij");
    // 熱の印
    for (let k = -1; k <= 1; k++) {
      for (let y = -5; y <= 5; y++) {
        const x = 34 + k * 5 + Math.round(Math.sin((y + f * 0.5 * Math.PI / 2) * 0.9) * 1.3);
        put(X(x), Y(38 + y), "d"); put(X(x + 1), Y(38 + y), "c");
      }
    }
    // 両手
    for (const s of [-1, 1]) {
      part(() => {
        C(34 + s * 24, 61, X(34 + s * 20), Y(50), 4.5, 5.5, "lkvvw");
        E(X(34 + s * 18), Y(50), 6.5, 6.5, "lkvvw");
      });
      part(() => C(X(34 + s * 17), Y(48), X(34 + s * 9), Y(52), 3.2, 2.7, "lkvvw"));
      part(() => C(34 + s * 21, 60, 34 + s * 25, 60, 3.6, 3.6, s < 0 ? "GHI" : "GHI"));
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
return hand_warmer_kairo_16bit;
},
function(){
const ink_splash_16bit = (() => {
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
    const t = (f + 12) % N;
    const grow = t < 16 ? Math.sin(t / 16 * Math.PI / 2) : 1;
    const fade = t < 28 ? 1 : Math.max(0, 1 - (t - 28) / 18);
    const k = (0.2 + 0.8 * grow) * (0.15 + 0.85 * fade);
    const ramp = "KLLMMNO";
    if (fade > 0.05) {
      part(() => {
        // 王冠形の飛沫
        const spikes = [[-3.0, 24], [-2.55, 20], [-2.1, 29], [-1.6, 22], [-1.1, 29], [-0.6, 21], [-0.15, 24]];
        for (const [a, len] of spikes) {
          const l = len * k;
          const x = 34 + Math.cos(a) * l, y = 44 + Math.sin(a) * l;
          C(34 + Math.cos(a) * 7, 46 + Math.sin(a) * 4, x, y, 3.8 * fade + 0.5, 1, "LMMN");
          E(x, y, 3.4 * fade + 0.3, 3.4 * fade + 0.3, "LMNO");
        }
        E(34, 48, 5 + 17 * k, 2 + 7 * k, "LLMN");
        E(34, 46, 3 + 9 * k, 2 + 4 * k, "LMMN");
        for (const [x, r] of [[-20, 4], [-9, 5], [6, 4.5], [18, 4]]) E(34 + x * k, 51 + 2 * k, r * k + 0.5, r * k * 0.7 + 0.5, "KLMM");
      });
      E(34 - 8 * k, 46, 5 * k, 1.8 * k, "O");
      put(34 - 11 * k, 46, "S"); put(34 - 10 * k, 45, "S"); put(34 - 9 * k, 45, "W");
    }
    // 飛び散る丸い滴
    const drops = [[-2.85, 30, 2.8], [-2.35, 31, 2.2], [-1.85, 33, 3], [-1.35, 34, 2], [-0.85, 32, 3], [-0.3, 30, 2.4], [2.75, 27, 2], [0.35, 28, 2.6]];
    drops.forEach(([a, len, r], i) => {
      const u = Math.min(1, t / 26);
      const d = 8 + (len - 10) * 0.9 * Math.sin(u * Math.PI / 2);
      const x = 34 + Math.cos(a) * d * 0.98, y = 42 + Math.sin(a) * d * 0.78 + u * u * 8;
      const s = r * (t < 30 ? 1 : Math.max(0, 1 - (t - 30) / 14)) * (i % 2 ? 1 : 1.1);
      if (s > 0.6) {
        part(() => E(x, Math.min(y, 61 - s), s, s, "LMNO"));
        if (s > 1.8) put(x - 1, Math.min(y, 61 - s) - 1, "S");
      }
    });
    if (fade <= 0.05) {
      part(() => E(34, 47, 9, 3.5, "LMMN"));
      put(30, 46, "O");
    }
    if (t >= 3 && t < 12) { spark(12, 14, 2, "O"); spark(56, 12, 3, "O"); }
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
return ink_splash_16bit;
},
function(){
const recumbent_bike_16bit = (() => {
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
    const wheel = (x, y, r, rot) => {
      part(() => {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
          const d = Math.hypot(i, j);
          if (d <= r + 0.3 && d > r - 2.6) put(x + i, y + j, d > r - 1.2 ? "T" : -i - j > r * 0.6 ? "W" : "X");
        }
      });
      for (let k = 0; k < 4; k++) {
        const b = rot + k * Math.PI / 4;
        L(x - Math.cos(b) * (r - 3), y - Math.sin(b) * (r - 3), x + Math.cos(b) * (r - 3), y + Math.sin(b) * (r - 3), "V");
      }
      E(x, y, 2.2, 2.2, "TUXY");
    };
    // 旗
    C(9, 46, 6, 7, 0.9, 0.9, "UVX");
    part(() => {
      for (let i = 0; i <= 17; i++) {
        const w = Math.round(sn(4, -i * 0.45) * 1.8 * i / 17);
        const h = 12 - Math.floor(i * 0.55);
        for (let j = 0; j < h; j++) put(7 + i, 7 + j + Math.floor(i * 0.27) + w, j < 2 ? "e" : j > h - 3 ? "b" : "d");
      }
    });
    const bx = 45, by = 43;
    const pedal = (ph) => [bx + 8 + Math.cos(a + ph) * 4.5, by - 3 + Math.sin(a + ph) * 4.5];
    const leg = (ph, far) => {
      const p = pedal(ph), hip = [27, 41];
      const kx = (hip[0] + p[0]) / 2 - 1 + Math.cos(a + ph) * 1.5;
      const ky = Math.min(hip[1], p[1]) - 8 + Math.sin(a + ph) * 2.5;
      part(() => {
        C(hip[0], hip[1], kx, ky, 3.4, 2.8, far ? "FFG" : "FGHI");
        C(kx, ky, p[0], p[1], 2.6, 2, far ? "lkk" : "lkvw");
        C(p[0], p[1] + 1, p[0] + 2, p[1] - 1, 2.2, 2.2, far ? "abb" : "bcde");
      });
    };
    leg(Math.PI, true);
    wheel(16, 49, 12, f * Math.PI / 12);
    wheel(52, 53, 8, f * Math.PI / 8);
    // フレーム
    part(() => {
      C(16, 49, 26, 48, 1.8, 1.8, "mnop");
      C(26, 48, 44, 46, 2, 2, "mnop");
      C(44, 46, 53, 40, 2, 1.8, "mnop");
      C(44, 46, 52, 53, 1.6, 1.6, "mnop");
      C(16, 49, 16, 37, 1.5, 1.5, "mnop");
    });
    // 座椅子
    part(() => { C(18, 29, 23, 44, 2.8, 3, "KTUV"); C(23, 45, 31, 45, 2.6, 2.6, "KTUV"); });
    // 乗り手
    part(() => C(22, 29, 27, 40, 4.8, 4.5, "BCDE"));
    part(() => E(22, 19, 6.6, 6.6, "lkvvw"));
    part(() => {
      E(21.5, 16, 7.5, 5.5, "GHIIJ");
      R(14, 19, 16, 1, "");
      L(27, 18, 31, 18, "G");
    });
    R(25, 20, 2, 2, "K"); R(26, 23, 2, 1, "b"); put(23, 23, "R"); put(22, 23, "R");
    // ハンドル
    part(() => C(36, 47, 38, 36, 1.4, 1.4, "TUVX"));
    part(() => { C(24, 31, 31, 37, 2.4, 2, "BCD"); C(31, 37, 37, 36, 1.9, 1.7, "lkvw"); });
    part(() => C(37, 35, 41, 34, 1.5, 1.5, "KTU"));
    part(() => E(bx + 8, by - 3, 2.4, 2.4, "TUXY"));
    leg(0, false);
    for (let k = 0; k < 3; k++) { const x = 30 - ((f * 2 + k * 9) % 24); if (x > 5) L(x, 59 + k, x + 4, 59 + k, "V"); }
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
return recumbent_bike_16bit;
},
function(){
const button_mash_gauge_16bit = (() => {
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
    const hit = f % 6 < 3;
    const t = (f + 30) % N;
    const fill = Math.min(1, t / 36);
    const full = fill >= 1;
    const cx = 34, cy = 37, a0 = Math.PI * 0.75, span = Math.PI * 1.5;
    part(() => {
      for (let y = -27; y <= 27; y++) for (let x = -27; x <= 27; x++) {
        const d = Math.hypot(x, y);
        if (d > 26.5 || d < 18) continue;
        let a = Math.atan2(y, x) - a0;
        while (a < 0) a += Math.PI * 2;
        if (a > span + 0.04) continue;
        const u = a / span;
        let c = d > 24.8 || d < 19.6 ? "U" : "T";
        if (d <= 24.8 && d >= 19.6 && u <= fill) {
          const set = u < 0.25 ? ["n", "o", "p"] : u < 0.5 ? ["n", "i", "j"] : u < 0.75 ? ["g", "h", "i"] : ["b", "d", "e"];
          c = d > 23.2 ? set[2] : d < 21 ? set[0] : set[1];
          if (full && f % 4 < 2) c = d > 23.2 ? "W" : set[2];
        }
        if (Math.abs((u * 8) % 1) < 0.07 && u > 0.05 && u < 0.95) c = "K";
        put(cx + x, cy + y, c);
      }
    });
    // 土台とボタン
    part(() => E(cx, cy + 3, 14.5, 13.5, "TUVXY"));
    const push = hit ? 3 : 0;
    part(() => { E(cx, cy + 2, 11.5, 10.5, "aab"); R(cx - 11, cy - 2 + push, 23, 5 - push, "b"); });
    part(() => E(cx, cy - 2 + push, 11.5, hit ? 9 : 10, "bccdde"));
    E(cx - 4, cy - 6 + push, 3.5, 2.2, "e"); put(cx - 5, cy - 7 + push, "S"); put(cx - 4, cy - 7 + push, "S");
    // 衝撃と火花
    if (hit) {
      for (const [x, y, dx, dy] of [[-14, -5, -2, -1], [14, -5, 2, -1], [-15, 4, -2, 0], [15, 4, 2, 0]]) L(cx + x, cy + y, cx + x + dx, cy + y + dy, "W");
    }
    const a = a0 + span * fill, x = Math.round(cx + Math.cos(a) * 22), y = Math.round(cy + Math.sin(a) * 22);
    spark(x, y, hit ? 4 : 2, "o", "p");
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 3) % 8) / 8, an = a - 1.2 + k * 0.8;
      const px = x + Math.cos(an) * (3 + u * 6), py = y + Math.sin(an) * (3 + u * 6);
      fx(px, py, u < 0.5 ? "p" : "h"); fx(px - Math.cos(an), py - Math.sin(an), "i");
    }
    if (full) { spark(9, 11, f % 8 < 4 ? 3 : 1, "o", "p"); spark(59, 11, f % 8 < 4 ? 1 : 3, "o", "p"); }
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
return button_mash_gauge_16bit;
},
function(){
const parliament_hall_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const ST = WH;
  // 基壇の階段
  box(5, 61, 62, 4, ST); box(9, 58, 54, 4, ST);
  // 左右の翼棟
  for (const x of [7, 46]) {
    part(() => {
      box(x, 39, 19, 19, ST);
      rect(x + 2, 43, 15, 13, ST[0]);
      for (let k = 0; k < 4; k++) cyl(x + 2 + k * 4, 43, 3, 14, ST);
      box(x - 1, 35, 21, 5, ST);
      for (let k = 0; k < 5; k++) rect(x + 2 + k * 4, 36, 2, 2, (Math.floor(f / 4) + k) % 5 === 0 ? GD[4] : BL[2]);
    });
  }
  // 中央の塔
  part(() => {
    box(27, 24, 18, 12, ST);
    box(25, 23, 22, 3, ST);
    for (let k = 0; k < 3; k++) box(30 + k * 5, 28, 3, 6, (Math.floor(f / 6) + k) % 3 === 0 ? GD : BL);
  });
  part(() => {
    box(30, 16, 12, 8, ST);
    box(29, 15, 14, 2, ST);
    rect(34, 18, 4, 4, f % 16 < 8 ? GD[4] : GD[3]);
  });
  part(() => {
    poly([[31, 15], [36, 9], [41, 15]], (x) => x < 36 ? TE[3] : TE[1]);
  });
  // 旗
  rect(36, 5, 1, 5, GD[3]);
  part(() => {
    for (let i = 0; i < 12; i++) {
      const dy = Math.round(Math.sin(ph * 4 - i * 0.6) * Math.min(1.2, i * 0.3));
      rect(38 + i, 5 + dy, 1, 6, i % 6 < 3 ? RD[3] : RD[2]);
    }
  });
  // 正面の列柱と破風
  part(() => {
    box(22, 41, 28, 17, ST);
    rect(24, 43, 24, 15, ST[1]);
    box(33, 47, 7, 11, BR, 3);
    rect(36, 49, 1, 9, BR[0]);
    for (const x of [24, 29, 41, 46]) cyl(x, 42, 3, 16, ST);
    box(21, 38, 30, 4, ST);
    poly([[20, 38], [36, 30], [52, 38]], ST[3]);
    poly([[25, 36.5], [36, 32], [47, 36.5]], ST[1]);
    ell(36, 35, 2, 2, GD);
  });
  spark(12 + (f < 24 ? 0 : 47), 36, f % 24 < 6 ? 2 : 0, GD[4], GD[4]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return parliament_hall_16bit;
},
function(){
const frost_flower_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  // 氷の面
  ell(36, 59, 30, 8, BL.slice(1));
  ell(36, 57, 28, 6, IC.slice(0, 4));
  line(16, 57, 26, 54, IC[4]); line(44, 60, 56, 58, IC[4]); line(24, 61, 31, 62, IC[4]);
  const grow = 0.92 + 0.08 * Math.sin(ph);
  const tips = [[-27, -13], [27, -13], [-21, -32], [21, -32], [0, -44], [-11, -20], [12, -22]];
  tips.forEach((t, n) => {
    const bx = 36, by = 53;
    const ex = bx + t[0] * grow, ey = by + t[1] * grow;
    const mx = bx + t[0] * 0.45, my = by + t[1] * 0.62;
    const pt = u => [(1 - u) * (1 - u) * bx + 2 * u * (1 - u) * mx + u * u * ex, (1 - u) * (1 - u) * by + 2 * u * (1 - u) * my + u * u * ey];
    part(() => {
      for (let k = 2; k <= 7; k++) {
        const u = k / 8, a = pt(u), b = pt(u + 0.05);
        const dir = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const len = (1 - u) * 8 + 2;
        for (const s of [-1, 1]) {
          const q = dir + s * 0.95;
          tube(a[0], a[1], a[0] + Math.cos(q) * len, a[1] + Math.sin(q) * len, 1.2, 0.4, n < 5 ? IC.slice(1) : IC.slice(2));
        }
      }
      for (let k = 0; k < 8; k++) {
        const a = pt(k / 8), b = pt((k + 1) / 8);
        tube(a[0], a[1], b[0], b[1], 2.2 - k * 0.17, 2 - k * 0.17, IC.slice(1));
      }
      line(mx * 0.6 + bx * 0.4, my * 0.6 + by * 0.4, ex, ey, IC[4]);
    });
  });
  part(() => {
    ell(36, 52, 7, 5, IC);
    ell(36, 50, 3, 3, PK.slice(2));
  });
  const hue = ["#ff8fb0", "#ffd545", "#8ef0c0", "#7fd0ff", "#d3a8f5"];
  tips.slice(0, 5).forEach((t, n) => {
    const s = (f + n * 9) % 24;
    if (s < 12) spark(36 + t[0] * grow, 53 + t[1] * grow, s > 3 && s < 9 ? 2 : 1, hue[(n + Math.floor(f / 12)) % 5]);
  });
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return frost_flower_16bit;
},
function(){
const bola_weapon_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const spin = f * Math.PI / 8;
  const balls = [0, 1, 2].map(k => {
    const a = spin + k * Math.PI * 2 / 3;
    return { a, x: 36 + Math.cos(a) * 22, y: 36 + Math.sin(a) * 20 };
  });
  for (const b of balls) {
    const p = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8, a = b.a - Math.sin(u * Math.PI) * 0.45;
      p.push([36 + Math.cos(a) * 22 * u, 36 + Math.sin(a) * 20 * u]);
    }
    part(() => {
      path(p, 1.3, 1.3, TN.slice(1));
      for (let i = 1; i < 8; i += 2) dot(p[i][0], p[i][1], BR[1]);
    });
  }
  part(() => {
    ell(36, 36, 5, 5, BR);
    line(33, 34, 39, 38, TN[3]); line(33, 38, 39, 34, TN[2]);
  });
  for (const b of balls) {
    part(() => {
      ell(b.x, b.y, 8, 8, BR);
      const c = Math.cos(b.a), s = Math.sin(b.a);
      for (let i = -6; i <= 6; i++) {
        const w = Math.cos(i / 8) * 3 - 3;
        dot(b.x - s * i + c * w, b.y + c * i + s * w, i % 2 ? TN[4] : BR[0]);
      }
      ell(b.x - c * 7, b.y - s * 7, 2.6, 2.6, TN);
      dot(b.x - 3, b.y - 4, TN[4]); dot(b.x - 4, b.y - 3, TN[4]); dot(b.x - 3, b.y - 3, "#ffffff");
    });
    for (let i = 0; i < 12; i++) {
      const a = b.a - 0.45 - i * 0.055;
      glint(36 + Math.cos(a) * 28, 36 + Math.sin(a) * 26, i < 6 ? IC[1] : IC[2]);
      if (i < 7) glint(36 + Math.cos(a) * 24, 36 + Math.sin(a) * 22, IC[2]);
    }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bola_weapon_16bit;
},
function(){
const shoe_shine_kit_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  // 足置き台
  part(() => {
    box(8, 49, 38, 17, BR, 2);
    box(6, 47, 42, 5, TN, 1);
    box(13, 55, 28, 7, BR, 1);
    line(15, 58, 38, 58, BR[1]); line(19, 60, 33, 60, BR[1]);
    ell(27, 58, 2, 2, GD);
  });
  part(() => { poly([[16, 47], [20, 40], [36, 40], [40, 47]], BR[2]); rect(20, 40, 17, 2, TN[2]); });
  // 革靴
  const LE = ["#24090f", "#48131a", "#701f22", "#a03a2c", "#e08058"];
  part(() => {
    const p = [[11, 39], [10, 28], [12, 21], [23, 21], [25, 25], [32, 29], [42, 31], [50, 32], [54, 35], [55, 39]];
    poly(p, (x, y) => {
      if (y > 36) return LE[1];
      if (x < 14) return LE[1];
      if (x > 41 && y < 35) return x > 43 && x < 50 && y < 34 ? LE[4] : LE[3];
      return y < 30 ? LE[3] : LE[2];
    });
    ell(17.5, 22, 6, 2.2, DK.slice(0, 2));
    line(25, 26, 34, 37, LE[0]); line(41, 32, 43, 38, LE[0]);
    for (let k = 0; k < 3; k++) line(23 + k * 4, 29 + k, 27 + k * 4, 26 + k, TN[4]);
    line(13, 25, 13, 35, LE[3]);
    box(10, 39, 46, 3, DK, 1);
    box(10, 41, 10, 3, DK);
    line(12, 39, 53, 39, TN[3]);
    dot(47, 33, "#ffffff"); dot(48, 33, "#ffffff");
  });
  // 靴墨の缶
  part(() => {
    cyl(49, 55, 17, 10, RD);
    ell(57, 65, 8, 2, RD.slice(0, 3));
    ell(57, 55, 8.6, 3.2, GY);
    ell(57, 55, 6.4, 2, DK.slice(0, 3));
    ell(57, 61, 3, 2.4, GD);
  });
  // ブラシ
  part(() => {
    box(48, 43, 17, 6, TN, 2);
    for (let x = 49; x < 64; x++) rect(x, 49, 1, x % 2 ? 4 : 3, x % 2 ? DK[3] : DK[1]);
  });
  // 往復する磨き布
  const m = Math.round(Math.sin(ph * 4) * 4);
  part(() => {
    poly([[43 + m, 28], [50 + m, 29], [57 + m * 0.4, 35], [60 + m * 0.3, 43], [53 + m * 0.3, 43], [51 + m, 36], [44 + m, 33]], (x, y) => x > 55 ? IC[1] : y < 31 ? IC[4] : IC[3]);
    line(46 + m, 29, 54 + m * 0.5, 36, BL[2]);
    line(54 + m * 0.3, 40, 59 + m * 0.3, 40, BL[2]);
    poly([[43 + m, 28], [37 + m, 31], [38 + m, 35], [44 + m, 33]], IC[2]);
  });
  const s = f % 24;
  if (s >= 12 && s < 22) spark(52, 30, s < 15 || s > 19 ? 2 : 4, GD[4]);
  if (s < 8) spark(15, 27, 1, GD[4]);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return shoe_shine_kit_16bit;
},
function(){
const pomodoro_timer_ui_16bit = (() => {
  const S = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(S * S).fill("");
  const post = [];
  const K = "#251728";
  const ramp = s => s.split(" ").map(c => "#" + c);
  const WH = ramp("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = ramp("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = ramp("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = ramp("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = ramp("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = ramp("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = ramp("173f2c 236b37 36983f 62c24a aee86a");
  const DG = ramp("0f2b2a 17463a 236148 337f58 58a872");
  const LM = ramp("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = ramp("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = ramp("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = ramp("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = ramp("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = ramp("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = ramp("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const IV = ramp("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PU = ramp("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = ramp("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const rgb = {};
  function parse(c) {
    let p = rgb[c];
    if (!p) {
      const n = parseInt(c.slice(1), 16);
      p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return p;
  }
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, SX = 1;

  // 回転・平行移動・横伸縮の変換
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + TX + dx * CA - dy * SA, OY + TY + dx * SA + dy * CA];
  }
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]);
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + (dx * CA + dy * SA) / SX, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const i = y * S + x;
        if (over && (!g[i] || over.indexOf(g[i]) < 0)) continue;
        const c = fn(lx, ly);
        if (c) g[i] = c;
      }
    }
  }
  const pick = (r, v) => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  // 球状の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.08 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d));
    }, over);
  }
  // 角丸の面取りボックス（左上が明るい）
  function box(x, y, w, h, c, r, over) {
    r = r || 0;
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.6) return null;
      if (typeof c === "string") return c;
      if (ly - y < 1.5 || lx - x < 1.5) return c[4];
      if (y1 - ly < 2.5 || x1 - lx < 2.5) return c[1];
      return (lx - x) / w + (ly - y) / h < 0.8 ? c[3] : c[2];
    }, over);
  }
  // 縦向き円柱
  function cyl(x, y, w, h, c, over) {
    const R = [c[1], c[3], c[4], c[3], c[3], c[2], c[2], c[1], c[0]];
    shape(x, y, x + w - 1, y + h - 1, lx => pick(R, (lx - x + 0.5) / w), over);
  }
  function poly(p, c, over) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly) : c) : null;
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      if (typeof c === "string") return c;
      return pick(c, 0.55 - (px * 0.6 + py * 0.8) / (r + 0.01) * 0.45);
    }, over);
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
  }
  function dot(x, y, c) {
    const q = fwd(x, y), X = Math.round(q[0]), Y = Math.round(q[1]);
    if (X >= 1 && Y >= 1 && X < S - 1 && Y < S - 1) g[Y * S + X] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c, over) {
    shape(x, y, x + w - 1, y + h - 1, () => c, over);
  }
  // 別レイヤーに描いて、下の絵との境目に輪郭線を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) continue;
      if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭処理の後に載せる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, core) {
    glint(x, y, core || "#ffffff");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function arc(x, y, r, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * r) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      glint(x + Math.cos(a) * r, y + Math.sin(a) * r, c);
    }
  }
  // 立ちのぼる湯気
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.6 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, IC.slice(2));
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, IC.slice(2));
    });
  }

  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, o = i * 4;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 &&
          (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) {
          const p = parse(c);
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const o = (q[1] * S + q[0]) * 4, p = parse(q[2]);
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const done = f >= 36;
  const hop = done ? -Math.round(Math.abs(Math.sin((f - 36) * Math.PI / 6)) * 4) : 0;
  const body = done ? GR : RD;
  xf(0, 0, 0, 0, hop);
  part(() => {
    ell(28, 41, 24, 24, body);
    ell(44, 41, 24, 24, body);
    ell(36, 41, 25, 25, body);
  });
  part(() => {
    for (const q of [[-14, 4], [-9, 11], [1, 13], [12, 9], [15, 2], [0, -3]]) {
      tube(36, 17, 36 + q[0], 17 + q[1], 3.2, 0.5, DG.slice(1));
    }
    tube(36, 17, 39, 9, 2.4, 1.8, DG.slice(1));
  });
  part(() => {
    ell(36, 43, 19.5, 19.5, WH.slice(1));
  });
  const left = done ? 1 : 1 - f / 36;
  const col = done ? GR : OR;
  shape(19, 26, 53, 60, (x, y) => {
    const dx = x - 36, dy = y - 43, d = Math.sqrt(dx * dx + dy * dy);
    if (d > 16.5 || d < 11) return null;
    const a = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2);
    if (a < Math.PI * 2 * (1 - left)) return WH[1];
    return d > 15 ? col[2] : d > 12.5 ? col[3] : col[4];
  });
  for (let k = 0; k < 12; k++) dot(36 + Math.sin(k * Math.PI / 6) * 18, 43 - Math.cos(k * Math.PI / 6) * 18, GY[1]);
  part(() => {
    poly([[32, 36], [43.5, 43], [32, 50]], col[2]);
    poly([[33, 38.5], [38, 42], [33, 42]], col[3]);
  });
  line(16, 32, 20, 25, body[4]); line(17, 33, 19, 29, body[4]); dot(15, 36, "#ffffff");
  still();
  if (done) {
    const r = (f % 6) < 3 ? 3 : 1;
    spark(9, 16, r, GD[3]); spark(62, 20, 4 - r, GD[3]); spark(61, 8, r - 1, LM[3]);
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return pomodoro_timer_ui_16bit;
}
]);
