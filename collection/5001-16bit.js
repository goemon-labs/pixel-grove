window.pixelBatch("5001-16bit",[
function(){
const suzaku_bird_16bit = (() => {
  // 南天の守護鳥・朱雀
  const S = 74, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const ph = f / N * TAU;
    const flap = Math.sin(ph * 2);
    const bob = Math.round(Math.sin(ph * 2 + 1.2));
    // 三条の尾羽
    const tails = [[11, 57, -1], [34, 60, 0], [57, 57, 1]];
    const lit = Math.floor(f / 8) % 3;
    tails.forEach(([tx, ty, s], k) => {
      const sw = Math.sin(ph * 2 - k * 1.4) * 2.2;
      part(() => {
        curve(34 + s * 2, 37 + bob, 34 + s * 4 - sw, 52, tx + sw, ty - 3, 2.6, 1.6, k === 1 ? "d" : "c");
        curve(34 + s * 2, 38 + bob, 34 + s * 4 - sw, 52, tx + sw, ty - 3, 0.7, 0.5, "h");
      });
      part(() => {
        ell(tx + sw, ty, 4.8, 5, "bcde");
        ell(tx + sw, ty, 3.2, 3.4, lit === k ? "ojj" : "mno");
        ell(tx + sw, ty + 0.3, 1.5, 1.7, lit === k ? "H" : "F");
      });
      if (lit === k) spark(Math.round(tx + sw) + 4, Math.round(ty) - 5, 2, "o", "j");
    });
    // 翼
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      const up = flap * 4;
      part(() => {
        poly([[X(3), 25 + bob], [X(13), 13 - up * 0.5], [X(30), 7 - up], [X(27), 14 - up], [X(31), 16 - up],
          [X(25), 21 - up * 0.7], [X(28), 25 - up * 0.7], [X(20), 28 - up * 0.4], [X(21), 33 - up * 0.4], [X(12), 34], [X(4), 36 + bob]],
          lin("abcde", X(20), 36, X(16), 6));
      });
      part(() => {
        poly([[X(3), 25 + bob], [X(13), 14 - up * 0.5], [X(24), 11 - up], [X(19), 19 - up * 0.6], [X(21), 22 - up * 0.5], [X(13), 25], [X(14), 29], [X(4), 33 + bob]],
          lin("fghi", X(10), 34, X(18), 10));
      });
      part(() => poly([[X(3), 24 + bob], [X(10), 18 - up * 0.3], [X(17), 16 - up * 0.6], [X(11), 23], [X(4), 29 + bob]], "o"));
    }
    // 胴・首・頭
    part(() => ell(34, 32 + bob, 7, 10, "abcde"));
    part(() => ell(34, 34 + bob, 3.6, 6, "ghij"));
    dot(33, 33 + bob, "g"); dot(35, 33 + bob, "g"); dot(34, 36 + bob, "g");
    part(() => {
      curve(32, 11 + bob, 25, 3 + bob, 19, 6 + bob, 1.6, 0.6, "h");
      curve(34, 11 + bob, 31, 3 + bob, 25, 3 + bob, 1.6, 0.6, "o");
      curve(36, 11 + bob, 37, 5 + bob, 33, 3 + bob, 1.4, 0.6, "g");
    });
    part(() => {
      seg(34, 27 + bob, 34, 17 + bob, 4, 3.4, lin("bcde", 39, 20, 30, 18));
      ell(34.5, 16 + bob, 6, 5.5, "bcde");
    });
    part(() => poly([[39, 15 + bob], [47, 18 + bob], [42, 19 + bob], [44, 21 + bob], [38, 19 + bob]], lin("noj", 43, 21, 40, 15)));
    rect(36, 14 + bob, 3, 3, "K");
    dot(36, 14 + bob, "W");
    dot(35, 13 + bob, "j"); dot(38, 13 + bob, "j"); dot(37, 12 + bob, "o");
    // 火の粉
    for (let k = 0; k < 9; k++) {
      const t = (f + k * 11) % 24;
      const x = 6 + (k * 23) % 56 + Math.round(Math.sin(t / 4 + k) * 2);
      const y = 52 - t * 1.6 - (k % 3) * 3;
      fx(x, y, t < 8 ? "j" : t < 16 ? "h" : "d");
      if (t < 12) fx(x, y + 1, "g");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return suzaku_bird_16bit;
},
function(){
const mothman_16bit = (() => {
  // 赤い眼の蛾人モスマン
  const S = 74, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const open = 0.5 - 0.5 * Math.cos(f / N * TAU);
    const w = 0.68 + 0.32 * open;
    const lift = Math.round((open - 0.5) * 4);
    for (const s of [-1, 1]) {
      const X = v => 33.5 + s * v * w;
      part(() => {
        poly([[X(3), 34], [X(16), 34], [X(27), 41], [X(26), 49], [X(21), 47], [X(19), 56], [X(13), 53], [X(9), 58], [X(3), 45]],
          lin("ABBC", X(8), 58, X(22), 36));
      });
      part(() => {
        poly([[X(3), 27], [X(12), 14 - lift], [X(22), 7 - lift], [X(31), 8 - lift], [X(29), 16 - lift], [X(31), 24 - lift], [X(26), 26], [X(27), 34], [X(20), 33], [X(17), 39], [X(10), 36], [X(3), 37]],
          lin("ABCD", X(6), 42, X(27), 6));
      });
      seg(X(5), 29, X(27), 11 - lift, 0.6, 0.6, "B");
      seg(X(6), 31, X(27), 23 - lift, 0.6, 0.6, "B");
      seg(X(6), 34, X(18), 34, 0.6, 0.6, "B");
      seg(X(5), 39, X(20), 49, 0.6, 0.6, "A");
      ell(X(21), 17 - lift, 3 * w, 3.5, "A");
      ell(X(21), 17 - lift, 1.5 * w, 1.8, "D");
      ell(X(16), 46, 2.3 * w, 2.5, "A");
    }
    part(() => {
      seg(30, 45, 28, 60, 2.8, 1.7, lin("90X", 32, 55, 26, 48));
      seg(37, 45, 39, 60, 2.8, 1.7, lin("90X", 42, 55, 35, 48));
      seg(28, 61, 25, 62, 1.3, 1, "0");
      seg(39, 61, 42, 62, 1.3, 1, "0");
    });
    part(() => {
      poly([[23, 27], [29, 23], [38, 23], [44, 27], [41, 36], [39, 47], [28, 47], [26, 36]], lin("90XY", 40, 46, 27, 24));
    });
    part(() => {
      seg(24, 28, 21, 42, 2.4, 1.3, "0");
      seg(43, 28, 46, 42, 2.4, 1.3, "0");
    });
    seg(30, 31, 33, 34, 0.5, 0.5, "Y"); seg(37, 31, 34, 34, 0.5, 0.5, "Y");
    seg(31, 38, 36, 38, 0.5, 0.5, "X");
    part(() => {
      ell(33.5, 19, 9, 8, "90XY");
      poly([[27, 15], [23, 6], [31, 12]], "0");
      poly([[40, 15], [44, 6], [36, 12]], "0");
    });
    const glow = open > 0.72;
    for (const ex of [29, 38]) {
      ell(ex, 20, 3.4, 3.4, "a");
      ell(ex, 20, 2.6, 2.6, glow ? "e" : "c");
      ell(ex, 20, 1.2, 1.2, glow ? "i" : "d");
      dot(ex - 1, 19, glow ? "W" : "4");
      if (glow) {
        fx(ex - 5, 20, "c"); fx(ex + 5, 20, "c"); fx(ex, 15, "c"); fx(ex, 25, "c");
        fx(ex - 6, 20, "b"); fx(ex + 6, 20, "b");
      }
    }
    if (open > 0.9) { spark(29, 20, 2, "e", "W"); spark(38, 20, 2, "e", "W"); }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mothman_16bit;
},
function(){
const tofu_kozou_16bit = (() => {
  // 豆腐小僧
  const S = 70, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const duck = f >= 26 && f < 40;
    const d = duck ? (f < 29 || f >= 37 ? 1 : 3) : 0;
    const amp = f >= 20 && f < 40 ? 2 : 1;
    const wob = Math.round(Math.sin(f / N * TAU * 6) * amp);
    const step = Math.floor(f / 6) % 2;
    part(() => {
      seg(27, 55, 26, 60 - step, 2.4, 2.4, "s");
      seg(40, 55, 41, 59 + step, 2.4, 2.4, "s");
      rect(22, 61 - step, 9, 2, "T");
      rect(37, 60 + step, 9, 2, "T");
    });
    part(() => {
      poly([[25, 34], [42, 34], [49, 56], [18, 56]], lin("FGHI", 50, 56, 22, 32));
    });
    for (let y = 40; y < 56; y += 6) for (let x = 22 + (y % 4); x < 48; x += 7) {
      dot(x, y, "J"); dot(x + 1, y + 1, "J");
    }
    part(() => poly([[29, 34], [38, 34], [34, 42], [33, 42]], "7"));
    // 顔
    part(() => ell(33.5, 27 + d, 11.5, 10, "rsttu"));
    for (const ex of [28, 37]) {
      if (duck) {
        seg(ex - 1, 26 + d, ex + 2, 28 + d, 0.6, 0.6, "K");
        if (ex === 28) seg(ex - 1, 30 + d, ex + 2, 28 + d, 0.6, 0.6, "K");
        else { seg(ex - 1, 28 + d, ex + 2, 26 + d, 0.6, 0.6, "K"); seg(ex - 1, 28 + d, ex + 2, 30 + d, 0.6, 0.6, "K"); }
      } else {
        rect(ex, 26 + d, 3, 4, "K");
        dot(ex, 26 + d, "W");
      }
    }
    rect(24, 30 + d, 3, 2, "3"); rect(41, 30 + d, 3, 2, "3");
    if (duck) ell(33.5, 33 + d, 1.8, 1.6, "a");
    else { rect(32, 32 + d, 4, 1, "K"); rect(33, 33 + d, 2, 1, "d"); }
    // 大きな笠
    part(() => {
      poly([[33, 4 + d], [35, 4 + d], [52, 15 + d], [61, 23 + d], [6, 23 + d], [15, 15 + d]], lin("mTUVi", 55, 26, 22, 6));
    });
    for (const x of [9, 17, 25, 33, 41, 49, 57]) seg(34, 5 + d, x, 22 + d, 0.5, 0.5, "T");
    part(() => curve(6, 23 + d, 33, 27 + d, 61, 23 + d, 1.3, 1.3, "U"));
    rect(32, 3 + d, 4, 2, "R");
    // 盆と豆腐
    part(() => {
      ell(33.5, 52, 20, 5.5, lin("990X", 40, 59, 25, 46));
      ell(33.5, 51, 16, 3.2, "b");
    });
    part(() => {
      poly([[27, 45], [39, 45], [39, 52], [27, 52]], lin("567", 41, 52, 28, 45));
      poly([[27 + wob, 44], [39 + wob, 44], [39, 48], [27, 48]], "7");
      poly([[30 + wob, 41], [43 + wob, 41], [39 + wob, 45], [27 + wob, 45]], "8");
      poly([[39 + wob, 45], [43 + wob, 41], [43, 49], [39, 52]], "5");
    });
    part(() => { ell(16, 52, 3.6, 3.2, "rsttu"); ell(51, 52, 3.6, 3.2, "rsttu"); });
    if (duck) {
      spark(10, 31, 2, "I", "W"); spark(57, 30, 2, "I", "W");
      fx(12, 36, "H"); fx(12, 37, "I"); fx(55, 36, "H"); fx(55, 37, "I");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tofu_kozou_16bit;
},
function(){
const suture_holder_16bit = (() => {
  // 持針器と縫合糸
  const S = 72, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const ph = f / N * TAU;
    const turn = Math.sin(ph * 2);
    const pull = 0.5 - 0.5 * Math.cos(ph * 2);
    // 持ち手の輪
    part(() => {
      for (const [cx, cy] of [[12, 45], [23, 56]]) {
        area(cx - 9, cy - 9, cx + 9, cy + 9, (x, y) => {
          const r = Math.hypot(x - cx, y - cy);
          return r <= 8 && r >= 4.3 ? lin("BCDEW", cx + 6, cy + 7, cx - 6, cy - 7)(x, y) : null;
        });
      }
    });
    part(() => {
      seg(18, 40, 33, 33, 2.4, 2.6, lin("BCDE", 28, 42, 22, 30));
      seg(33, 33, 45, 25, 2.6, 1.6, lin("BCDE", 42, 33, 36, 23));
    });
    part(() => {
      seg(27, 50, 34, 34, 2.4, 2.6, lin("ABCD", 36, 46, 26, 40));
      seg(34, 34, 43, 21, 2.6, 1.6, lin("ABCD", 44, 30, 34, 22));
    });
    part(() => ell(33.5, 34, 4, 4, "BCDEW"));
    dot(33, 34, "A"); dot(34, 34, "A"); dot(33, 33, "A");
    seg(38, 29, 43, 24, 0.5, 0.5, "A");
    dot(20, 40, "W"); dot(24, 38, "W"); dot(28, 36, "W");
    // 弧を描く針
    const cx = 53, cy = 20, R = 10.5, a0 = 2.6 + turn * 0.22;
    const at = a => [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
    part(() => {
      for (let i = 0; i < 20; i++) {
        const p = at(a0 + i * 0.175), q = at(a0 + (i + 1) * 0.175);
        seg(p[0], p[1], q[0], q[1], 0.7 + i * 0.045, 0.75 + i * 0.045, i % 7 < 5 ? "C" : "D");
      }
    });
    const tip = at(a0), tail = at(a0 + 3.5);
    seg(39, 29, 45, 23, 1.6, 1, "B");
    // 青い糸の輪
    const r = 10 - pull * 5;
    const lx = 49, ly = 46;
    part(() => {
      curve(tail[0], tail[1], 68, 30, lx + r * 0.4, ly - r, 0.9, 0.9, "H");
      for (let i = 0; i < 18; i++) {
        const u = -1.2 - i * TAU / 18, v = -1.2 - (i + 1) * TAU / 18;
        seg(lx + Math.cos(u) * r * 1.1, ly + Math.sin(u) * r * 0.85, lx + Math.cos(v) * r * 1.1, ly + Math.sin(v) * r * 0.85, 0.9, 0.9, i < 9 ? "I" : "H");
      }
      curve(lx + r * 0.4, ly - r, 66, 56, 52, 60, 0.9, 0.9, "H");
      curve(52, 60, 44 + pull * 4, 57, 36, 63, 0.9, 0.9, "G");
    });
    if (pull > 0.85) { spark(lx, ly, 3, "I", "W"); spark(12, 27, 2, "I", "W"); }
    else spark(Math.round(tip[0]) - 3, Math.round(tip[1]) - 3, turn > 0 ? 2 : 1, "J", "W");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return suture_holder_16bit;
},
function(){
const eeg_cap_16bit = (() => {
  // 脳波測定の電極キャップ
  const S = 68, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const nodes = [[33, 7, "c"], [22, 11, "o"], [45, 11, "H"], [14, 19, "N"], [28, 18, "x"], [40, 18, "g"], [53, 19, "c"], [20, 27, "H"], [33, 29, "o"], [47, 27, "N"], [13, 32, "g"], [54, 32, "x"]];
    part(() => {
      area(9, 3, 58, 38, (x, y) => {
        const nx = (x - 33.5) / 24.5, ny = (y - 34) / 31, d = nx * nx + ny * ny;
        if (d > 1 || y > 36 - nx * nx * -2) return null;
        return pick("5567778", -0.4 * nx - 0.45 * ny + 0.62 * Math.sqrt(1 - d));
      });
    });
    // 網目
    for (let k = -3; k <= 3; k++) {
      curve(33.5 + k * 2, 4, 33.5 + k * 11, 16, 33.5 + k * 7, 35, 0.4, 0.4, "5");
    }
    curve(12, 24, 33, 12, 55, 24, 0.4, 0.4, "5");
    curve(10, 34, 33, 22, 57, 34, 0.4, 0.4, "5");
    curve(17, 14, 33, 4, 50, 14, 0.4, 0.4, "5");
    part(() => curve(9, 35, 33, 41, 58, 35, 1.8, 1.8, "I"));
    part(() => {
      curve(11, 36, 12, 43, 22, 45, 1, 1, "D");
    });
    // 束ねた細線
    const wires = ["c", "o", "H", "N"];
    wires.forEach((c, k) => curve(nodes[k * 3][0], nodes[k * 3][1] + 2, 48 + k * 2, 16 + k * 4, 54 + k, 40, 0.4, 0.4, c));
    part(() => {
      wires.forEach((c, k) => curve(54 + k * 2, 36, 58 + k * 1.5, 46, 52 + k * 2, 52, 0.7, 0.7, c));
    });
    part(() => rect(54, 42, 9, 3, "0"));
    const on = Math.floor(f / 4) % nodes.length;
    nodes.forEach(([x, y, c], k) => {
      part(() => {
        ell(x, y, 2.8, 2.8, c);
        dot(x, y, k === on ? "W" : "0");
        dot(x - 1, y - 1, "8");
      });
      if (k === on) {
        spark(x, y, 1, "j", "W");
        fx(x - 4, y, "o"); fx(x + 4, y, "o"); fx(x, y - 4, "o"); fx(x, y + 4, "o");
      }
    });
    // 波形モニター
    part(() => rect(6, 47, 52, 16, "B"));
    part(() => rect(8, 49, 48, 12, "9"));
    for (let x = 12; x < 56; x += 8) for (let y = 51; y < 61; y += 4) dot(x, y, "L");
    let py = 0;
    for (let x = 9; x < 55; x++) {
      const u = (x + f * 1) % 24;
      let y = 55 + Math.sin((x + f) * TAU / 8) * 1.6;
      if (u === 10) y = 51; else if (u === 11) y = 59; else if (u === 12) y = 53;
      y = Math.round(y);
      if (x > 9) seg(x - 1, py, x, y, 0.5, 0.5, x > 48 ? "P" : "O");
      py = y;
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return eeg_cap_16bit;
},
function(){
const acupuncture_set_16bit = (() => {
  // 鍼灸の鍼と鍼管
  const S = 74, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    // 布
    part(() => {
      poly([[12, 32], [61, 32], [66, 60], [6, 60]], lin("FFGH", 66, 62, 10, 28));
    });
    part(() => rect(6, 60, 61, 4, "F"));
    for (let x = 10; x < 64; x += 4) { dot(x, 57, "J"); dot(x + 1, 57, "J"); }
    for (let x = 16; x < 60; x += 4) { dot(x, 35, "I"); dot(x + 1, 35, "I"); }
    // 寝かせた鍼
    for (let k = 0; k < 4; k++) {
      const y = 39 + k * 5, x = 12 - k;
      part(() => {
        seg(x, y, x + 7, y, 1.6, 1.6, (px, py) => (px % 2 ? "n" : py < y ? "j" : "o"));
        seg(x + 8, y, x + 29, y, 0.6, 0.5, "E");
      });
      if (Math.floor(f / 3) % 16 === k * 3) spark(x + 16 + k * 2, y, 2, "J", "W");
    }
    // 立つ鍼と鍼管
    const rise = f < 12 ? f / 12 : f < 40 ? 1 : 1 - (f - 40) / 8;
    const up = Math.round(rise * 8);
    const hit = (f >= 18 && f < 21) || (f >= 28 && f < 31);
    const tap = hit ? 1 : 0;
    part(() => ell(50, 53, 7, 2.5, "F"));
    part(() => {
      seg(50, 53, 50, 16 - up + tap * 3, 0.6, 0.6, "E");
      rect(48, 14 - up + tap * 3, 5, 9, (x, y) => (y % 2 ? "n" : x < 50 ? "j" : "o"));
    });
    part(() => {
      rect(46, 27 + (8 - up) * 2, 9, 27 - (8 - up) * 2, cyl("ABCDEW", 46, 54));
      ell(50, 27 + (8 - up) * 2, 4.5, 2, "D");
      ell(50, 27 + (8 - up) * 2, 2.5, 1, "A");
    });
    // 指先
    const fy = f >= 12 && f < 40 ? (hit ? 9 - up + 8 : 5) : 3;
    part(() => {
      seg(34, fy - 1, 47, fy + 2, 3.6, 2.9, lin("rstu", 40, fy + 7, 40, fy - 4));
    });
    part(() => rect(27, fy - 5, 8, 9, lin("FGH", 30, fy + 5, 28, fy - 5)));
    dot(48, fy, "4"); dot(47, fy, "4");
    // 光の輪
    for (const start of [19, 29]) {
      const t = f - start;
      if (t < 0 || t > 9) continue;
      const rx = 5 + t * 1.4, ry = 2 + t * 0.55;
      for (let a = 0; a < TAU; a += 0.14) fx(50 + Math.cos(a) * rx, 53 + Math.sin(a) * ry, t < 4 ? "W" : t < 7 ? "j" : "o");
      if (t < 4) spark(50, 14, 3, "o", "j");
    }
    if (f < 19 || f >= 39) spark(56, 24, f % 8 < 4 ? 1 : 2, "J", "W");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return acupuncture_set_16bit;
},
function(){
const cupping_glass_16bit = (() => {
  // 吸い玉カッピング
  const S = 72, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    // 肌
    part(() => {
      poly([[9, 39], [20, 36], [34, 37], [48, 36], [58, 39], [63, 46], [63, 59], [58, 63], [9, 63], [4, 59], [4, 46]], lin("rsstttu", 40, 66, 26, 32));
    });
    curve(6, 56, 33, 50, 61, 56, 0.5, 0.5, "r");
    curve(33, 56, 34, 59, 33, 62, 0.5, 0.5, "r");
    [13, 33.5, 54].forEach((cx, k) => {
      const t = (f - 12 - k * 8 + N) % N;
      const lift = t < 16 ? [2, 5, 8, 10, 11, 11, 12, 12, 11, 11, 10, 8, 6, 4, 2, 0][t] : 0;
      const swell = lift ? Math.max(0, 3 - t) : 3 + Math.round(Math.sin(f / N * TAU * 3 + k * 2));
      const by = 41 - lift - (k === 1 ? 1 : 0);
      if (lift) {
        ell(cx, 41, 7, 2.5, "2");
      }
      part(() => {
        ell(cx, by - 10, 9.6, 10, "HIIJJE");
        rect(cx - 7, by - 5, 15, 5, lin("IJE", cx + 9, by, cx - 6, by - 6));
      });
      if (!lift) {
        ell(cx, by - 1, 6.5, 3 + swell, "123344");
        rect(cx - 6, by, 13, 2, "2");
      }
      part(() => {
        area(cx - 10, by - 1, cx + 10, by + 3, (x, y) => {
          const nx = (x - cx) / 9, ny = (y - by) / 2.6;
          return nx * nx + ny * ny <= 1 && y >= by ? pick("HIJE", 1 - (x - cx + 10) / 20) : null;
        });
      });
      part(() => ell(cx, by - 21, 2.4, 2.4, "HIJEW"));
      curve(cx - 7, by - 9, cx - 7, by - 17, cx - 1, by - 18, 0.8, 0.8, "W");
      dot(cx - 6, by - 6, "W"); dot(cx + 4, by - 15, "W");
      curve(cx + 7, by - 11, cx + 7, by - 7, cx + 6, by - 3, 0.5, 0.5, "H");
      if (lift && t < 6) {
        fx(cx - 9, 36 - t, "W"); fx(cx + 9, 36 - t, "W"); fx(cx - 7, 33 - t, "3"); fx(cx + 7, 33 - t, "3");
      }
    });
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cupping_glass_16bit;
},
function(){
const spleen_organ_16bit = (() => {
  // 脾臓
  const S = 68, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const ph = f / N * TAU;
    const p = 0.5 - 0.5 * Math.cos(ph * 2);
    const s = 1 + p * 0.07;
    const P = (x, y) => [30 + (x - 30) * s, 33 + (y - 33) * s];
    part(() => {
      const pts = [[31, 6], [40, 9], [44, 17], [41, 24], [37, 30], [39, 37], [43, 43], [40, 53], [31, 60], [20, 59], [11, 50], [8, 38], [10, 25], [18, 12]];
      poly(pts.map(q => P(q[0], q[1])), (x, y) => {
        const nx = (x - 26) / 22, ny = (y - 33) / 30, d = Math.min(1, nx * nx + ny * ny);
        return pick("vvaawxby", -0.42 * nx - 0.45 * ny + 0.66 * Math.sqrt(1 - d * 0.8));
      });
    });
    const hl = P(17, 27);
    curve(hl[0], hl[1] + 6, hl[0] - 1, hl[1] - 8, hl[0] + 11, hl[1] - 15, 1.4, 0.7, "z");
    dot(hl[0], hl[1] + 10, "z"); dot(hl[0] + 1, hl[1] + 13, "y");
    curve(27, 56, 34, 55, 37, 49, 0.8, 0.8, "v");
    curve(23, 40, 28, 44, 27, 50, 0.5, 0.5, "w");
    // 血管
    part(() => {
      curve(62, 24, 48, 20, 36, 29, 3.4, 2.6, lin("abcde", 52, 30, 48, 18));
      curve(46, 23, 39, 19, 36, 14, 1.8, 1.2, "c");
      curve(38, 28, 31, 30, 27, 26, 1.6, 0.9, "d");
      curve(38, 30, 32, 34, 29, 40, 1.6, 0.9, "c");
    });
    part(() => {
      curve(62, 45, 50, 44, 37, 36, 3.4, 2.6, lin("FGHI", 48, 49, 52, 38));
      curve(45, 42, 40, 46, 35, 50, 1.8, 1.1, "G");
      curve(38, 37, 31, 37, 25, 34, 1.5, 0.9, "H");
    });
    part(() => { ell(62, 24, 2.6, 3.8, "abc"); ell(62, 45, 2.6, 3.8, "FGH"); });
    ell(62, 24, 1.2, 2, "a"); ell(62, 45, 1.2, 2, "F");
    // 流れ込む赤い血の粒
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 6) % 24) / 24, q = 1 - t;
      const x = q * q * 62 + 2 * q * t * 48 + t * t * 36, y = q * q * 24 + 2 * q * t * 20 + t * t * 29;
      ell(x, y, 1.6, 1.6, "e");
      dot(x - 1, y - 1, "4");
      fx(57 - ((f + k * 6) % 24) * 0.5, 13 + k % 2 * 3 + t * 4, "d");
    }
    if (p > 0.8) spark(12, 13, 2, "3", "W");
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return spleen_organ_16bit;
},
function(){
const chonmage_16bit = (() => {
  // 凛々しいちょんまげ
  const S = 76, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const t = f % 24;
    const hop = [0, 0, 0, 0, 0, 0, 0, 0, 1, -2, -4, -5, -4, -2, 0, 1, 0, -1, 0, 0, 0, 0, 0, 0][t];
    // 首と着物
    part(() => seg(34, 46, 36, 56, 8, 9, lin("rstt", 46, 56, 28, 46)));
    part(() => {
      poly([[20, 56], [31, 52], [38, 60], [45, 51], [55, 55], [61, 64], [13, 64]], lin("FFGH", 62, 66, 18, 52));
    });
    part(() => { seg(30, 53, 39, 63, 1.6, 1.6, "7"); seg(46, 52, 38, 63, 1.6, 1.6, "7"); });
    // 頭（左向き）
    part(() => {
      ell(34, 33, 18, 19, "qrsttu");
      poly([[18, 30], [14, 38], [11, 42], [16, 43], [17, 49], [22, 54], [32, 54], [34, 40]], lin("rstt", 30, 56, 14, 34));
    });
    // 青く剃った月代
    part(() => {
      area(16, 13, 52, 34, (x, y) => {
        const nx = (x - 34) / 18, ny = (y - 33) / 19, d = nx * nx + ny * ny;
        if (d > 1 || y > 24 + (x > 40 ? (x - 40) * 0.6 : 0)) return null;
        return (x + y * 2) % 5 === 0 ? "B" : pick("BCCDD", -0.3 * nx - 0.5 * ny + 0.5);
      });
    });
    // 鬢と後ろ髪
    part(() => {
      poly([[34, 22], [44, 22], [52, 28], [55, 36], [53, 45], [47, 51], [42, 48], [44, 40], [38, 34], [36, 40], [33, 40], [32, 28]], lin("990X", 54, 50, 36, 22));
    });
    curve(36, 24, 48, 27, 52, 40, 0.5, 0.5, "Y");
    curve(35, 28, 44, 30, 48, 46, 0.5, 0.5, "X");
    part(() => { ell(38, 38, 4.2, 5.5, "rstu"); });
    curve(39, 35, 35, 37, 38, 41, 0.6, 0.6, "q");
    // 凛々しい眉と目
    seg(17, 29, 27, 27, 1.2, 1.8, "9");
    seg(19, 34, 25, 33, 0.7, 0.7, "9");
    rect(20, 34, 4, 3, "8"); rect(21, 34, 2, 3, "K"); dot(21, 34, "W");
    dot(13, 41, "r"); dot(14, 41, "r");
    seg(17, 47, 23, 46, 0.6, 0.6, "a");
    rect(27, 40, 4, 2, "3");
    // 髷
    const y0 = hop;
    part(() => seg(49, 24, 48, 13 + y0 * 0.5, 3.6, 2.8, lin("990X", 53, 22, 45, 14)));
    part(() => {
      curve(47, 11 + y0 * 0.6, 37, 5 + y0, 25, 10 + y0, 2.8, 3.4, lin("990XY", 36, 16 + y0, 32, 3 + y0));
      ell(23, 11 + y0, 3.4, 3.6, "90X");
    });
    curve(44, 8 + y0, 36, 6 + y0, 26, 9 + y0, 0.5, 0.5, "Y");
    dot(22, 11 + y0, "0"); dot(23, 12 + y0, "0");
    const gl = (f * 1.5) % 40;
    for (let k = 0; k < 4; k++) {
      const u = (gl + k) / 40;
      if (u < 1) {
        const q = 1 - u;
        fx(q * q * 26 + 2 * q * u * 36 + u * u * 46, q * q * (9 + y0) + 2 * q * u * (6 + y0) + u * u * (10 + y0), k === 1 || k === 2 ? "W" : "D");
      }
    }
    // 元結
    part(() => seg(45, 9 + y0 * 0.6, 51, 16 + y0 * 0.5, 2, 2, lin("567", 46, 16, 50, 10)));
    dot(48, 12 + y0 * 0.5, "c"); dot(49, 13 + y0 * 0.5, "c");
    if (hop <= -4) { spark(12, 10, 3, "o", "W"); spark(58, 9, 2, "o", "W"); }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chonmage_16bit;
},
function(){
const finger_gun_16bit = (() => {
  // 指鉄砲のポーズ
  const S = 76, OFF = (S - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const layer = new Array(S * S).fill("");
  const post = [];
  let target = base;
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    f: "#b8431c", g: "#f47a24", h: "#ff9c32", i: "#ffcf6a", j: "#fff3a6",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d",
    q: "#9c5a4a", r: "#d08a6c", s: "#eeb08a", t: "#ffd0a8", u: "#ffe6cc",
    A: "#3b3a55", B: "#62657f", C: "#9298b0", D: "#c4cbdc", E: "#eef3fb", W: "#ffffff",
    F: "#1e3a7a", G: "#2a63c0", H: "#3f95e8", I: "#7cc4ff", J: "#c8ecff",
    L: "#12402f", M: "#1f6b43", N: "#35a257", O: "#6fd36a", P: "#c4f59a",
    Q: "#4a2418", R: "#7a3f22", T: "#a8602c", U: "#d08c45", V: "#ecbb72",
    v: "#3a1648", w: "#652562", x: "#943a74", y: "#c25a80", z: "#ec90a0",
    1: "#a83a62", 2: "#e0608a", 3: "#ff96b0", 4: "#ffc6d4",
    5: "#b8b0c4", 6: "#ddd6e4", 7: "#f6f1f0", 8: "#fffefd",
    9: "#141020", 0: "#2e2440", X: "#4a3a62", Y: "#6c5a8a"
  };
  const rgb = {};
  for (const k in PAL) {
    const v = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    const X = x + OFF, Y = y + OFF;
    if (c && X >= 2 && Y >= 2 && X <= S - 3 && Y <= S - 3) target[Y * S + X] = c;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
    }
  }
  function pick(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof ramp === "function") return ramp(x, y);
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function rect(x, y, w, h, c) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => (typeof c === "function" ? c(px0, py0) : c));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, k) : c;
    });
  }
  // 2次ベジェ曲線
  function curve(x0, y0, mx, my, x1, y1, r0, r1, c) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 14; i++) {
      const k = i / 14, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * k, c);
      lx = x; ly = y;
    }
  }
  // 方向つきグラデーション（始点が暗く終点が明るい）
  function lin(ramp, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => pick(ramp, ((x - x0) * ax + (y - y0) * ay) / L2);
  }
  // 縦向き円柱の陰影
  function cyl(ramp, xl, xr) {
    return x => pick(ramp, 1 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.45);
  }
  // 重ねた部品の境目に輪郭線を入れる
  function part(draw) {
    layer.fill("");
    target = layer;
    draw();
    target = base;
    for (let i = 0; i < S * S; i++) {
      if (!layer[i]) continue;
      for (const k of [i - 1, i + 1, i - S, i + S]) if (!layer[k] && base[k]) base[k] = "K";
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) base[i] = layer[i];
  }
  // 輪郭を付けない光や煙の粒
  function fx(x, y, c) { post.push([Math.round(x) + OFF, Math.round(y) + OFF, c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }

  function scene(f) {
    const t = f % 24;
    const kick = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -4, -7, -8, -6, -4, -3, -1, 0, 1, 0, 0, 0][t];
    const k2 = Math.round(kick * 0.4);
    const skin = (x0, y0, x1, y1) => lin("qrsttu", x0, y0, x1, y1);
    // 袖
    part(() => seg(53, 51, 56, 55, 9, 8, lin("FGHI", 60, 66, 54, 42)));
    part(() => seg(49, 53 + k2, 55, 45 + k2, 3.4, 3.4, lin("567", 56, 52, 48, 46)));
    // 親指
    part(() => {
      curve(42, 36 + k2, 46, 20 + k2, 40, 7 + k2, 6, 3.8, skin(52, 30, 36, 12));
    });
    part(() => ell(40, 9 + k2, 2.4, 3.2, "34u"));
    // 手の甲
    part(() => {
      ell(41, 40 + k2, 14, 12.5, "qrrsstttu");
      seg(44, 44 + k2, 52, 50 + k2, 8, 7, "s");
    });
    // 曲げた指
    for (let i = 2; i >= 0; i--) {
      const x = 30 + i * 4, y = 44 + i * 6 + k2;
      part(() => seg(x, y, x + 12, y + 1, 3.6 - i * 0.2, 3.4, skin(x + 8, y + 8, x - 2, y - 5)));
      dot(x - 1, y - 1, "u"); dot(x, y - 2, "u");
    }
    // 人差し指（手前に向ける）
    part(() => {
      curve(38, 35 + k2, 26, 33 + k2, 14, 40 + kick, 5, 6, skin(30, 48 + kick, 18, 30 + kick));
    });
    part(() => ell(13, 40 + kick, 6.4, 6.4, "rsttuu"));
    part(() => ell(11.5, 38.5 + kick, 3.6, 3, "344u"));
    dot(10, 37 + kick, "W"); dot(11, 37 + kick, "W");
    curve(23, 32 + kick * 0.5, 22, 37 + kick * 0.5, 24, 42 + kick * 0.5, 0.4, 0.4, "r");
    curve(35, 31 + k2, 33, 35 + k2, 35, 39 + k2, 0.4, 0.4, "r");
    if (t >= 13 && t < 21) {
      const r = t < 15 ? 5 : t < 18 ? 4 : 2;
      spark(11, 17 - (t - 13), r, "o", "j");
      if (t < 18) {
        for (const [dx, dy] of [[-7, -6], [8, -5], [-8, 6], [9, 5]]) {
          const m = 1 + (t - 13) * 0.2;
          spark(Math.round(11 + dx * m), Math.round(18 + dy * m), 1, "h", "j");
        }
      }
    } else {
      fx(6, 29, "o"); fx(7, 30, "o"); fx(13, 26, "o"); fx(13, 27, "o"); fx(5, 36, t % 8 < 4 ? "o" : "h");
    }
  }

  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = rgb[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (base[i]) set(i, base[i]);
        else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] <= S - 2 && q[1] <= S - 2) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill("");
    post.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return finger_gun_16bit;
}
]);
