window.pixelBatch("4901-16bit",[
function(){
const leafcutter_ant_16bit = (() => {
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
    const ant = (ox, oy, s, ph) => {
      const X = v => ox + v * s, Y = v => oy + v * s;
      const bob = Math.round(sn(8, ph) * 0.6);
      const legs = (far) => {
        for (let k = 0; k < 3; k++) {
          const sw = Math.round(sn(6, ph + k * 2.1 + (far ? Math.PI : 0)) * 2 * s);
          const hx = X(14 + k * 4), tx = X(7 + k * 10) + sw + (far ? 2 : 0);
          const kx = (hx + tx) / 2 + (k - 1) * 2 * s;
          C(hx, Y(19) + bob, kx, Y(20), 1.1, 1, far ? "qr" : "rst");
          C(kx, Y(20), tx, Y(far ? 25 : 27), 1, 0.9, far ? "qr" : "rst");
        }
      };
      legs(true);
      part(() => E(X(7), Y(17) + bob, 8 * s, 6.5 * s, "qrstu"));
      part(() => C(X(14), Y(18) + bob, X(21), Y(17) + bob, 3.2 * s, 3.6 * s, "rstu"));
      legs(false);
      part(() => {
        E(X(27), Y(14) + bob, 7.5 * s, 7 * s, "rsstu");
        C(X(30), Y(19) + bob, X(33), Y(17) + bob, 1.3, 1, "qr");
      });
      E(X(28.5), Y(14) + bob, 2.4 * s, 2.8 * s, "K");
      put(X(27.8), Y(13) + bob, "W");
      L(X(24), Y(9) + bob, X(20) + bob, Y(3), "r");
      L(X(20) + bob, Y(3), X(17) + bob, Y(4), "s");
    };
    const leaf = (cx, cy, s, ph) => {
      const sw = sn(2, ph) * 3 * s;
      const pt = (x, y) => [cx + x * s - y * sw / 30, cy + y * s + x * sw / 30];
      part(() => {
        P([pt(-17, 2), pt(-13, -8), pt(-3, -13), pt(9, -13), pt(18, -9), pt(13, -5), pt(17, 1), pt(9, 9), pt(-3, 11), pt(-12, 9)], "BCCDD");
        const a = pt(-14, 3), b = pt(15, -8);
        L(a[0], a[1], b[0], b[1], "E");
        for (const k of [0.25, 0.48, 0.7]) {
          const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
          L(x, y, x + 1 * s, y - 6 * s, "E");
          L(x, y, x + 6 * s, y + 4 * s, "D");
        }
      });
    };
    // 後ろの小さい蟻
    ant(5, 43, 0.6, 2);
    C(18, 51, 15, 41, 0.9, 0.9, "BC");
    leaf(13, 37, 0.45, 2);
    // 先頭の大きい蟻
    ant(21, 30, 1.15, 0);
    C(57, 49, 46, 30, 1.4, 1.2, "BCD");
    leaf(40, 21, 1.15, 0);
    C(55, 48, 59, 46, 1.2, 1, "rst");
    R(8, 61, 5, 1, "y"); R(30, 62, 4, 1, "y");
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
return leafcutter_ant_16bit;
},
function(){
const wanyudo_16bit = (() => {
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
    const cx = 34, cy = 37, rot = f * Math.PI / 2 / N;
    const flame = (a, len, ph) => {
      const w = sn(4, ph) * 0.12, l = len + sn(3, ph * 2) * 2;
      const at = (r, da) => [cx + Math.cos(a + da) * r, cy + Math.sin(a + da) * r];
      P([at(16, -0.3), at(21 + l * 0.5, -0.14), at(20 + l, 0.24 + w), at(21, 0.14), at(16, 0.32)], "cdg");
      P([at(16, -0.2), at(21 + l * 0.3, -0.02), at(19 + l * 0.7, 0.18 + w), at(16, 0.22)], "hio");
    };
    part(() => {
      for (let k = 0; k < 11; k++) {
        const a = k * Math.PI * 2 / 11 + 0.2;
        const up = Math.max(0, -Math.sin(a)) * 3 + Math.max(0, -Math.cos(a)) * 3;
        flame(a, 5 + up, k * 1.7);
      }
    });
    part(() => {
      for (let y = -23; y <= 23; y++) for (let x = -23; x <= 23; x++) {
        const d = Math.hypot(x, y);
        if (d > 20.4 || d < 13.5) continue;
        const lit = (-x - y * 1.2) / (d * 1.6);
        let c = d > 18.6 ? (lit > 0.3 ? "V" : "T") : lit > 0.5 ? "u" : lit > 0 ? "t" : lit > -0.5 ? "s" : "r";
        if (d > 15.5 && d < 16.5) c = "r";
        put(cx + x, cy + y, c);
      }
    });
    for (let k = 0; k < 8; k++) {
      const a = rot + k * Math.PI / 4;
      part(() => C(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, 2, 1.7, "rstu"));
      put(cx + Math.cos(a + 0.39) * 18, cy + Math.sin(a + 0.39) * 18, "Y");
    }
    part(() => E(cx, cy, 12.6, 13.2, "lkkvw"));
    // 剃り跡と眉と目
    E(cx - 4, cy - 9, 2.5, 1.6, "w");
    C(cx - 10, cy - 6, cx - 2, cy - 2, 1.2, 1.6, "K");
    C(cx + 10, cy - 6, cx + 2, cy - 2, 1.2, 1.6, "K");
    const glare = sn(2) > 0.6;
    for (const s of [-1, 1]) {
      R(cx + s * 5 - 2, cy - 1, 5, 3, "W");
      R(cx + s * 4 - 1, cy - 1, 2, 3, glare ? "c" : "K");
      L(cx + s * 7 - 1, cy + 3, cx + s * 3, cy + 3, "l");
    }
    L(cx, cy - 1, cx - 1, cy + 4, "l"); R(cx - 1, cy + 4, 3, 1, "l");
    R(cx - 6, cy + 7, 13, 3, "K");
    R(cx - 5, cy + 7, 11, 1, "W");
    put(cx - 7, cy + 9, "K"); put(cx + 7, cy + 9, "K");
    put(cx - 4, cy + 8, "W"); put(cx + 4, cy + 8, "W");
    L(cx - 2, cy + 12, cx + 2, cy + 12, "l");
    L(cx - 11, cy + 2, cx - 9, cy + 5, "l"); L(cx + 11, cy + 2, cx + 9, cy + 5, "l");
    for (let k = 0; k < 9; k++) {
      const t = ((f + k * 11) % 24) / 24;
      const x = 18 - t * 13 + (k % 3) * 5, y = 16 - t * 11 + (k % 4) * 3 + (k % 2) * 30 * (k > 4 ? 1 : 0);
      fx(x, y, t < 0.4 ? "p" : t < 0.7 ? "i" : "d");
      if (t < 0.5) fx(x + 1, y, "h");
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
return wanyudo_16bit;
},
function(){
const andean_weaver_16bit = (() => {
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
    const beat = sn(4);
    // 支柱と経糸
    C(60, 34, 60, 61, 1.6, 1.6, "rstu");
    part(() => P([[29, 46], [59, 36], [59, 50], [30, 55]], "yzx"));
    for (let k = 0; k < 6; k++) L(30, 47 + k * 1.6, 59, 37 + k * 2.6, k % 2 ? "c" : "H");
    // 織り上がった布（模様が送られる）
    const len = 20;
    for (let i = 0; i <= len; i++) {
      const u = i / 29, top = 46 - 10 * u, bot = 55 - 5 * u;
      const m = (i + Math.floor(f / 4)) % 12;
      for (let y = Math.round(top); y <= Math.round(bot); y++) {
        const v = (y - top) / (bot - top);
        let c = v < 0.18 || v > 0.82 ? "c" : "o";
        if (v >= 0.18 && v <= 0.82) {
          const d = Math.abs((m % 6) - 3) / 6 + Math.abs(v - 0.5);
          c = d < 0.2 ? "W" : d < 0.42 ? (m < 6 ? "H" : "C") : "d";
        }
        put(30 + i, y, c);
      }
    }
    // 杼と綜絖棒
    const sh = Math.round(sn(3) * 5);
    part(() => C(46, 37 + sh * 0.2, 48, 54, 1.2, 1.2, "stu"));
    part(() => C(49 - sh * 0.4, 43 + sh, 55 - sh * 0.4, 41 + sh, 2, 2, "rtuj"));
    // スカートと足
    part(() => { E(18, 54, 15, 7.5, "LMNO"); L(6, 57, 30, 57, "Q"); L(8, 59, 28, 59, "o"); });
    part(() => E(31, 60, 4.5, 2.4, "qrst"));
    // おさげ
    part(() => C(10, 25, 7, 41, 2.6, 1.6, "KLT"));
    part(() => C(27, 25, 29, 38, 2.4, 1.5, "KLT"));
    R(6, 40, 3, 2, "d"); R(28, 37, 3, 2, "d");
    // 肩掛け
    part(() => {
      const cols = ["d", "d", "o", "H", "W", "C", "C", "Q"];
      const dark = { d: "b", o: "n", H: "G", W: "X", C: "B", Q: "P" };
      for (let y = 29; y <= 49; y++) {
        const w = Math.min(13, 6 + (y - 29) * 0.75);
        for (let x = Math.round(18 - w); x <= Math.round(18 + w); x++) {
          const c = cols[(y - 29 + (Math.abs(x - 18) >> 2)) % 8];
          put(x, y, x > 18 + w * 0.5 ? dark[c] : c);
        }
      }
    });
    // 顔
    part(() => E(19, 22, 8.5, 8.2, "lkvvw"));
    R(10, 17, 3, 8, "K"); R(12, 17, 14, 2, "K"); R(26, 17, 2, 6, "K");
    const blink = f % 24 > 21;
    for (const x of [16, 23]) {
      if (blink) R(x - 1, 23, 3, 1, "K"); else { R(x, 21, 2, 3, "K"); put(x, 21, "W"); }
      R(x - 1, 25, 3, 1, "R");
    }
    R(19, 27, 3, 1, "b");
    // 山高帽
    part(() => E(19, 11, 8, 7.5, "qrrst"));
    R(11, 13, 17, 2, "K"); R(11, 13, 17, 1, "c");
    part(() => C(8, 17, 30, 17, 1.7, 1.7, "qrst"));
    // 織る手
    const hy = Math.round(beat * 1.5);
    part(() => { C(24, 37, 29, 44 + hy, 2.4, 1.7, "yzxW"); E(32, 46 + hy, 2.4, 2.2, "lkvw"); });
    part(() => { C(10, 39, 21, 50 - hy, 2.3, 1.7, "yzxW"); E(25, 51 - hy, 2.4, 2.2, "lkvw"); });
    spark(52, 30 + sh, beat > 0.5 ? 2 : 1, "o");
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
return andean_weaver_16bit;
},
function(){
const dashiki_16bit = (() => {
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
    const sw = Math.round(sn(2) * 2), sw2 = Math.round(sn(2, -1) * 1.5);
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      const lift = s * sw;
      part(() => {
        P([[X(11), 12], [X(20), 14], [X(29), 33 + lift], [X(27), 39 + lift], [X(16), 38 + lift], [X(10), 28]], s < 0 ? "ghhi" : "fghh");
        P([[X(16), 33 + lift], [X(29), 30 + lift], [X(28), 39 + lift], [X(16), 38 + lift]], "FG");
        for (let k = 0; k < 3; k++) {
          const x = X(19 + k * 3.5), y = 34.5 + lift - k * 0.4;
          const c = "opJW"[(Math.floor(f / 4) + k) % 4];
          put(x, y, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y + 2, c);
        }
      });
    }
    part(() => {
      P([[22, 10], [46, 10], [49, 26], [50 + sw2, 60], [18 + sw2, 60], [19, 26]], "ghhiij");
      for (let y = 30; y < 50; y++) { put(24 + Math.round(sw2 * (y - 30) / 30), y, "g"); put(44 + Math.round(sw2 * (y - 30) / 30), y, "f"); }
      // 裾の帯
      for (let x = 17; x <= 52; x++) for (let y = 49; y <= 57; y++) {
        const xx = x - sw2;
        if (xx < 19 || xx > 49) continue;
        const m = (xx + 3) % 8, d = Math.abs(m - 4) + Math.abs(y - 53);
        let c = y === 49 || y === 57 ? "o" : d < 2 ? "opJ"[(Math.floor(f / 6) + ((xx + 3) >> 3)) % 3] : d < 4 ? "W" : "G";
        put(x, y, c);
      }
    });
    // 襟の刺繍
    part(() => {
      P([[24, 10], [44, 10], [45, 22], [40, 30], [34, 42], [28, 30], [23, 22]], "GG");
      const cyc = Math.floor(f / 4) % 4, cols = ["o", "W", "J", "R"];
      const trace = (pts, k) => {
        for (let i = 0; i + 1 < pts.length; i++) L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], cols[(cyc + k) % 4]);
      };
      trace([[25, 12], [25, 21], [29, 29], [34, 39], [39, 29], [43, 21], [43, 12]], 0);
      trace([[28, 14], [28, 21], [34, 33], [40, 21], [40, 14]], 1);
      for (const [x, y, k] of [[34, 27, 2], [34, 36, 3], [30, 24, 3], [38, 24, 3]]) {
        const c = cols[(cyc + k) % 4];
        put(x, y, c); put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c);
      }
    });
    part(() => { E(34, 12, 6.5, 6, "FFG"); E(34, 11, 4.8, 4.2, "qqr"); });
    R(28, 5, 13, 3, "");
    L(28, 9, 31, 7, "o"); L(37, 7, 40, 9, "o");
    if (f % 16 < 8) spark(52, 14, f % 8 < 4 ? 2 : 1, "o");
    else spark(14, 48, f % 8 < 4 ? 2 : 1, "j");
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
return dashiki_16bit;
},
function(){
const paper_chromatography_16bit = (() => {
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
    const t = ((f + 32) % N) / N;
    const run = Math.min(1, t * 1.25);
    // 支え棒
    part(() => C(11, 9, 57, 9, 2, 2, "rstu"));
    // 容器（奥）
    part(() => { P([[14, 34], [54, 34], [52, 61], [16, 61]], "JJJY"); E(34, 34, 20, 3.5, "XY"); });
    for (let y = 47; y <= 59; y++) for (let x = 17; x <= 51; x++) put(x, y, y === 47 ? "J" : y > 55 ? "H" : "I");
    // ろ紙
    part(() => {
      R(24, 9, 21, 47, "W");
      R(24, 9, 2, 47, "x"); R(43, 9, 2, 47, "Y");
      const front = 46 - run * 30;
      for (let y = Math.round(front); y <= 46; y++) R(26, y, 17, 1, y < front + 1.5 ? "X" : "Y");
      for (let y = 47; y <= 55; y++) R(26, y, 17, 1, "J");
      L(27, 44, 41, 44, "X");
      const band = (speed, ramp, wd) => {
        const y = 43 - run * speed, h = 1.4 + run * 2.4;
        E(34, y, wd, h, ramp);
      };
      if (run > 0.22) {
        band(24, "noop", 6.5);
        band(16, "PQQR", 6);
        band(7, "GHHI", 5.5);
      }
      if (run < 0.6) E(34, 43 - run * 16, 4 - run * 3, 3.5 - run * 2.5, "KKLT");
    });
    part(() => B(29, 6, 11, 7, "TUVX"));
    // ガラスの反射と縁
    L(16, 37, 18, 57, "W"); L(17, 37, 19, 52, "W"); L(51, 38, 50, 55, "Y");
    for (let x = 14; x <= 54; x++) if (x < 23 || x > 45) put(x, 34 + Math.round(3.5 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 20) ** 2))), "V");
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % N) / N;
      fx(20 + k * 13 + (k === 1 ? 14 : 0), 58 - u * 9, "W");
    }
    if (run > 0.7) spark(54, 20, f % 8 < 4 ? 2 : 1, "o");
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
return paper_chromatography_16bit;
},
function(){
const titanium_joint_16bit = (() => {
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
    const a = sn(1) * 0.22, ox = 38, oy = 22;
    const rot = (x, y) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
    // 金属の外殻と白い受け皿
    part(() => {
      E(41, 20, 16, 13.5, "TUVXY");
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if ((x - 41) * -0.55 + (y - 20) * 0.83 > 3) put(x, y, "");
    });
    for (const [x, y] of [[32, 10], [41, 8], [49, 11], [53, 18]]) { R(x, y, 2, 2, "T"); put(x, y, "Y"); }
    part(() => E(38.5, 22.5, 13.5, 11.5, "yzxxW"));
    // ステム
    part(() => {
      const p = [[25, 31], [33, 37], [29, 46], [22, 57], [18, 58], [17, 54], [18, 45], [19, 36]].map(q => rot(q[0], q[1]));
      P(p, "UVVXY");
      const h0 = rot(21, 38), h1 = rot(19, 52);
      L(h0[0], h0[1], h1[0], h1[1], "Y");
      const g0 = rot(29, 37), g1 = rot(22, 53);
      L(g0[0], g0[1], g1[0], g1[1], "U");
      for (const [x, y] of [[22, 41], [25, 39], [24, 44], [22, 48], [27, 42], [20, 45]]) { const q = rot(x, y); put(q[0], q[1], "T"); }
    });
    part(() => { const p = rot(25, 34), q = rot(34, 26); C(p[0], p[1], q[0], q[1], 3.6, 3, "TUVXY"); });
    part(() => { const p = rot(24, 35), q = rot(27, 32.5); C(p[0], p[1], q[0], q[1], 5, 4.6, "UVXY"); });
    // 球
    part(() => E(ox, oy, 8.6, 8.6, "TUVXYW"));
    const u = sn(1) * 3;
    E(ox - 3 + u, oy - 3, 2.2, 2.2, "W");
    L(ox - 6 + u * 0.6, oy + 4, ox + 4 + u * 0.6, oy + 5, "X");
    if (f % 24 < 10) spark(14, 16, f % 24 < 5 ? 3 : 2, "J");
    else spark(52, 45, f % 24 < 17 ? 3 : 2, "J");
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
return titanium_joint_16bit;
},
function(){
const vocal_cords_16bit = (() => {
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
    const open = (sn(6) + 1) / 2;
    part(() => E(34, 35, 20, 23, "PQQRRS"));
    part(() => { E(34, 35, 15, 18, "PPQ"); });
    E(34, 36, 13, 16, "LLa");
    // 声帯ひだ
    const gap = 1 + open * 9;
    for (const s of [-1, 1]) {
      part(() => {
        P([[34 + s * 0.5, 20], [34 + s * 9, 25], [34 + s * 13, 37], [34 + s * 11, 47], [34 + s * gap, 49], [34 + s * (gap * 0.45), 34]], s < 0 ? "XYWW" : "XYYW");
        L(34 + s * 2, 23, 34 + s * (gap + 2), 47, "X");
        L(34 + s * 6, 26, 34 + s * 10, 43, "S");
      });
      part(() => E(34 + s * (gap + 3), 50, 3.6, 3.2, "PQRS"));
    }
    part(() => E(34, 17, 9, 5, "PQRRS"));
    E(21, 24, 2, 4, "S");
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 8) % 16) / 16, r = 22 + u * 6;
      for (let a = -0.5; a <= 0.5; a += 0.04) {
        for (const s of [-1, 1]) fx(34 + s * Math.cos(a) * r, 32 + Math.sin(a) * r, u < 0.5 ? "I" : "J");
      }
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
return vocal_cords_16bit;
},
function(){
const musical_chairs_16bit = (() => {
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
    const cols = [["b", "c", "d", "e"], ["G", "H", "I", "J"], ["n", "o", "o", "p"], ["B", "C", "D", "E"], ["M", "N", "O", "S"], ["f", "g", "h", "j"]];
    const chairs = [];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 - Math.PI / 2;
      chairs.push({ k, x: Math.round(34 + Math.cos(a) * 22), y: Math.round(39 + Math.sin(a) * 18), c: Math.cos(a), s: Math.sin(a) });
    }
    const chair = (ch) => {
      const { x, y, c, s, k } = ch, p = cols[k], ramp = p.join("");
      const side = c > 0.3 ? -1 : c < -0.3 ? 1 : 0;
      const legs = () => { R(x - 5, y + 3, 2, 6, p[0]); R(x + 4, y + 3, 2, 6, p[0]); };
      const seat = () => B(x - 6, y, 13, 5, ramp);
      if (side) {
        const bx = x + side * 5;
        part(() => { legs(); B(bx - 1, y - 11, 4, 13, ramp); });
        part(seat);
      } else if (s < 0) {
        // 奥の椅子は背もたれが手前側
        part(() => { legs(); seat(); });
        part(() => { B(x - 6, y - 7, 13, 9, ramp); R(x - 3, y - 5, 7, 3, p[0]); });
      } else {
        part(() => B(x - 6, y - 11, 13, 11, ramp));
        R(x - 3, y - 8, 7, 5, p[0]);
        part(() => { legs(); seat(); });
      }
    };
    const gone = f >= 22 && f < 42;
    const list = chairs.slice().sort((a, b) => a.y - b.y);
    for (const ch of list) {
      if (ch.y > 39) continue;
      if (!(gone && ch.k === 1)) chair(ch);
    }
    // 中央の音の箱
    part(() => B(26, 32, 17, 14, "rstu"));
    part(() => E(34, 40, 4.5, 4.5, "KTU"));
    E(34, 40, 1.6 + (sn(8) > 0 ? 0.6 : 0), 1.6, "V");
    R(28, 34, 13, 2, "o"); R(29, 34, 3, 1, "p");
    for (const ch of list) {
      if (ch.y <= 39) continue;
      if (!(gone && ch.k === 1)) chair(ch);
    }
    if (f >= 22 && f < 30) {
      const ch = chairs[1], u = f - 22;
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + 0.4;
        part(() => E(ch.x + Math.cos(a) * u * 0.9, ch.y - 2 + Math.sin(a) * u * 0.9, 4 - u * 0.4, 4 - u * 0.4, "XYW"));
      }
      spark(ch.x, ch.y - 2, 3, "o", "p");
    }
    if (f >= 38 && f < 42) spark(chairs[1].x, chairs[1].y - 2, 42 - f, "J");
    for (let k = 0; k < 3; k++) {
      const a = f * Math.PI * 2 / N + k * Math.PI * 2 / 3;
      const x = Math.round(34 + Math.cos(a) * 11), y = Math.round(23 + Math.sin(a) * 4);
      const c = ["N", "d", "H"][k];
      part(() => { E(x - 1, y + 3, 2, 1.6, c); R(x, y - 3, 1, 6, c); R(x + 1, y - 3, 2, 2, c); });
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
return musical_chairs_16bit;
},
function(){
const fish_roaster_16bit = (() => {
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
    const glow = (sn(4) + 1) / 2;
    // 本体
    part(() => B(7, 11, 54, 41, "UVXY"));
    part(() => B(10, 52, 6, 5, "KTUV"));
    part(() => B(52, 52, 6, 5, "KTUV"));
    R(9, 17, 50, 1, "V");
    part(() => B(12, 13, 20, 3, "KTUV"));
    R(36, 14, 2, 2, glow > 0.5 ? "d" : "b"); R(40, 14, 2, 2, "D");
    part(() => E(52, 14.5, 3, 3, "TUVXY"));
    // のぞき口と熱線
    part(() => B(10, 20, 48, 26, "TTUV"));
    R(12, 22, 44, 22, "q");
    R(12, 22, 44, 5, glow > 0.55 ? "f" : "a");
    for (let x = 13; x <= 54; x++) {
      const y = 24 + ((x >> 2) % 2);
      put(x, y, glow > 0.55 ? "i" : "g"); put(x, y + 1, glow > 0.3 ? "d" : "c");
      if (glow > 0.7 && x % 5 === 0) put(x, y, "p");
    }
    // 網
    for (let x = 14; x <= 54; x += 5) L(x, 38, x - 2, 43, "V");
    R(12, 39, 44, 1, "X"); R(12, 43, 44, 1, "U");
    // 魚
    part(() => {
      P([[43, 34], [53, 28], [51, 35], [53, 41], [43, 37]], "UVXY");
      E(30, 35, 16, 6.8, "TUVXYW");
      P([[25, 30], [31, 26], [38, 30]], "TUV");
    });
    for (let x = 18; x <= 42; x++) put(x, 33 - Math.round(2.5 * Math.sin((x - 16) / 30 * Math.PI)), "G");
    for (const x of [28, 33, 38]) { L(x + 2, 31, x - 1, 38, "s"); L(x + 3, 32, x + 1, 36, "t"); }
    L(22, 31, 23, 39, "U");
    E(18.5, 34, 2, 2, "W"); put(18, 34, "K"); put(19, 34, "K");
    put(14, 37, "K"); put(15, 37, "K");
    for (let k = 0; k < 7; k++) {
      const u = ((f + k * 5) % 12) / 12;
      const x = 19 + k * 5, y = 40 - u * 5 - (k % 2);
      if (u < 0.7) { fx(x, y, u < 0.3 ? "W" : "p"); if (u < 0.3) { fx(x - 1, y + 1, "i"); fx(x + 1, y + 1, "i"); } }
    }
    L(52, 22, 56, 27, "Y"); L(49, 22, 56, 31, "V");
    // 引き出しの取っ手
    part(() => B(21, 47, 26, 4, "TUXW"));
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
return fish_roaster_16bit;
},
function(){
const garden_swing_bench_16bit = (() => {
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
    const a = sn(2), dx = Math.round(a * 3.5), dy = -Math.round(Math.abs(a));
    // 支柱
    part(() => { C(13, 16, 8, 61, 1.8, 1.8, "rstu"); C(13, 16, 17, 58, 1.5, 1.5, "qrs"); });
    part(() => { C(55, 16, 60, 61, 1.8, 1.8, "rstu"); C(55, 16, 51, 58, 1.5, 1.5, "qrs"); });
    part(() => C(11, 17, 57, 17, 1.6, 1.6, "rstu"));
    for (const x of [20, 48]) {
      for (let k = 0; k <= 26; k++) {
        const u = k / 26;
        put(x + dx * u, 18 + k + dy * u, k % 3 === 0 ? "K" : "X");
        put(x + 1 + dx * u, 18 + k + dy * u, k % 3 === 0 ? "K" : "U");
      }
    }
    // 椅子
    const X = v => v + dx, Y = v => v + dy;
    part(() => {
      B(X(17), Y(31), 34, 4, "XYWW");
      for (let k = 0; k < 8; k++) B(X(18 + k * 4), Y(35), 3, 9, "XYWW");
    });
    part(() => { B(X(19), Y(40), 14, 5, "HIJW"); B(X(35), Y(40), 14, 5, "PQRS"); });
    part(() => B(X(15), Y(45), 38, 6, "VXYW"));
    for (const x of [14, 51]) {
      part(() => { B(X(x), Y(39), 4, 3, "XYWW"); R(X(x + 1), Y(42), 2, 3, "X"); });
    }
    part(() => B(X(16), Y(51), 36, 3, "VXYY"));
    // 日よけ屋根
    part(() => {
      P([[14, 5], [54, 5], [63, 16], [5, 16]], "ddee");
      for (let y = 5; y <= 16; y++) for (let x = 5; x <= 63; x++) {
        const half = 20 + (y - 5) * 9 / 11, u = (x - 34) / half;
        if (Math.abs(u) <= 1 && Math.floor((u + 1) * 3.5) % 2 === 1) put(x, y, y < 8 ? "W" : "x");
      }
      for (let k = 0; k < 8; k++) {
        const c = k % 2 ? "x" : "c", x = 5 + k * 7.4;
        for (let i = 0; i < 7; i++) {
          const h = [2, 3, 4, 4, 4, 3, 2][i];
          R(x + i, 17, 1, h, c);
        }
      }
    });
    for (let k = 0; k < 8; k++) {
      const x = Math.round(8 + k * 7.4), s = Math.round(sn(2, k * 0.5 - 1) * 1.4);
      put(x, 21, "o"); put(x + s, 22, "o"); put(x + s, 23, "n");
    }
    for (let x = 6; x <= 62; x += 9) { put(x, 61, "C"); put(x + 1, 62, "B"); put(x - 1, 62, "D"); }
    if (f % 24 < 8) spark(60, 27, 2, "o");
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
return garden_swing_bench_16bit;
}
]);
