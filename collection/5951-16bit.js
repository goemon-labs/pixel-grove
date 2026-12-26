window.pixelBatch("5951-16bit",[
function(){
const canal_city_16bit = (() => {
  // 水の都の運河
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  clip(4, 6, 63, 61);
  rect(4, 6, 60, 34, (x, y) => y < 13 ? "D" : y < 15 ? ((x + y) & 1 ? "D" : "E") : "E");
  ell(36, 13, 6, 2.5, "W"); ell(31, 14, 4, 2, "W");
  function house(x, y, w, wall, shade, lite, roof) {
    rect(x, y, w, 40 - y, wall);
    rect(x, y, 2, 40 - y, lite);
    rect(x + w - 2, y, 2, 40 - y, shade);
    poly([[x - 1, y + 1], [x + 2, y - 4], [x + w - 2, y - 4], [x + w + 1, y + 1]], (px, py) => (px + py * 2) % 4 === 0 ? "b" : py < y - 1 ? "d" : "c");
    rect(x - 1, y + 1, w + 2, 1, "f");
    for (let wy = y + 4; wy < 30; wy += 8) {
      for (let wx = x + 3; wx + 3 < x + w - 1; wx += 7) {
        rect(wx - 1, wy - 1, 5, 7, "x");
        rect(wx, wy, 3, 5, "A");
        dot(wx, wy, "D"); dot(wx + 1, wy, "C"); dot(wx, wy + 1, "C");
        rect(wx - 1, wy + 5, 5, 1, "f");
        dot(wx, wy + 4, "c"); dot(wx + 2, wy + 4, "s");
      }
    }
  }
  house(21, 19, 12, "o", "n", "p", 0);
  house(33, 22, 12, "R", "Q", "S", 0);
  part(() => house(5, 14, 16, "i", "h", "j", 0));
  part(() => house(46, 12, 17, "Y", "X", "Z", 0));
  // 石の小橋
  part(() => {
    shape(12, 26, 55, 39, (x, y) => {
      const u = (x - 33.5) / 21.5;
      const top = 27 + Math.round(u * u * 6);
      const a = (x - 33.5) / 13, b = (y - 40) / 8;
      if (y < top || y > 39) return null;
      // アーチの奥は影と遠くの水路
      if (a * a + b * b < 1) return a * a + b * b > 0.8 ? "1" : y >= 37 ? (x % 5 < 2 ? "D" : "C") : (x > 26 && x < 32 && y > 34) ? "n" : (x > 35 && x < 41 && y > 35) ? "Y" : "E";
      if (y === top) return "x";
      if (y === top + 1) return "w";
      if (a * a + b * b < 1.45) return (x % 3 === 0) ? "2" : "4";
      return ((y % 3 === 0) || ((x + (Math.floor(y / 3) & 1) * 3) % 6 === 0)) ? "2" : "3";
    });
  });
  for (let x = 16; x <= 52; x += 4) {
    const u = (x - 33.5) / 21.5, top = 27 + Math.round(u * u * 6);
    rect(x, top - 3, 1, 3, "1");
  }
  for (let x = 16; x <= 51; x++) {
    const u = (x - 33.5) / 21.5;
    dot(x, 24 + Math.round(u * u * 6), "1");
  }
  // 水面と映り込み
  const dim = { D: "C", E: "D", W: "E", o: "n", n: "m", p: "o", R: "Q", Q: "P", S: "R", i: "h", h: "g", j: "i", Y: "X", X: "G", Z: "Y",
    c: "b", d: "c", b: "a", x: "v", w: "v", 4: "3", 3: "2", 2: "1", A: "A", C: "B", f: "A", K: "A", 1: "A", s: "r" };
  for (let y = 40; y <= 61; y++) {
    const wob = Math.round(Math.sin(y * 1.1 - ph * 2) * (1 + (y - 40) / 14));
    for (let x = 4; x <= 63; x++) {
      const src = get(Math.max(4, Math.min(63, x + wob)), 79 - y);
      let c = src ? dim[src] || "B" : "B";
      if (y > 54) c = (y % 3 === 0) ? "C" : "B";
      else if (y > 42 && y % 3 === 0) c = (x + wob * 3) % 9 < 6 ? "B" : c;
      if (((x + Math.round(Math.sin(y * 2.3) * 5) + f / 3 | 0) % 13 < 3) && y % 4 === 1) c = y > 50 ? "D" : "E";
      dot(x, y, c);
    }
  }
  rect(4, 40, 60, 1, "A");
  // 舟の舳先が右から左へ横切る
  const bx = Math.round(70 - f * 112 / N);
  part(() => {
    poly([[bx, 45], [bx + 3, 49], [bx + 8, 52], [bx + 38, 52], [bx + 38, 58], [bx + 14, 59], [bx + 6, 56], [bx + 1, 50]], (x, y) => y === 53 ? "o" : y < 56 ? "1" : "K");
    seg(bx + 1, 46, bx - 1, 41, 1.4, 1, "4");
    rect(bx - 3, 42, 3, 1, "4"); rect(bx - 3, 44, 3, 1, "3"); rect(bx - 2, 46, 3, 1, "3");
    rect(bx + 14, 50, 12, 2, "c"); rect(bx + 15, 49, 10, 1, "d");
  });
  for (let k = 0; k < 7; k++) dot(bx + 4 + k * 6 + (f % 3), 60 - (k & 1), "E");
  // 鳩
  for (let k = 0; k < 3; k++) {
    const x = Math.round(8 + ((f * 56 / N + k * 19) % 56));
    const y = Math.round(10 + k * 3 + 2 * Math.sin(ph * 2 + k * 2));
    const up = ((f >> 1) + k) & 1;
    part(() => {
      rect(x - 1, y, 4, 2, "W"); dot(x + 3, y, "W"); dot(x - 2, y + 1, "3");
      if (up) { line(x, y - 1, x - 2, y - 3, "4"); line(x + 1, y - 1, x, y - 3, "W"); }
      else { line(x, y + 2, x - 2, y + 3, "4"); line(x + 1, y + 2, x, y + 3, "3"); }
      dot(x + 3, y, "1"); dot(x + 4, y, "n");
    }, "1");
  }
  clip();
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return canal_city_16bit;
},
function(){
const gravity_panel_16bit = (() => {
  // 重力反転の床板
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(frame) {
  const f = (frame + 22) % 48;
  const ph = f * Math.PI * 2 / N;
  // 床板
  poly([[13, 40], [55, 40], [65, 54], [3, 54]], (x, y) => y < 42 ? "I" : "H");
  rect(3, 54, 63, 8, (x, y) => y === 54 ? "J" : y < 57 ? "H" : y < 60 ? "G" : "F");
  poly([[15, 42], [53, 42], [60, 52], [8, 52]], (x, y) => y < 44 ? "F" : "G");
  const run = (f % 24) / 24;
  function arrow(cx, cy, dir, idx) {
    const glow = (run * 4 | 0) === idx;
    for (let k = 0; k < 4; k++) {
      const y = cy + dir * (k - 2);
      rect(cx - k - 1, y, 2, 1, glow ? "p" : "J");
      rect(cx + k, y, 2, 1, glow ? "o" : "I");
      rect(cx - k - 1, y + 2 * dir, 2, 1, glow ? "o" : "H");
      rect(cx + k, y + 2 * dir, 2, 1, glow ? "n" : "H");
    }
  }
  arrow(19, 46, 1, 0); arrow(30, 46, -1, 1); arrow(40, 46, 1, 2); arrow(50, 46, -1, 3);
  // 走る光
  const sx = 3 + run * 76;
  tint((x, y, c) => {
    const d = x + (y - 40) - sx;
    if (d > -5 && d < 0 && y >= 40) return { F: "G", G: "H", H: "I", I: "J", J: "W" }[c];
  });
  for (const x of [7, 19, 31, 43, 55]) {
    const on = ((x / 12 | 0) + (f / 6 | 0)) % 2 === 0;
    rect(x, 56, 6, 3, on ? "E" : "B"); rect(x + 1, 56, 3, 1, on ? "W" : "C");
  }
  for (const [x, y] of [[13, 41], [54, 41], [6, 52], [61, 52]]) { rect(x, y, 2, 2, "4"); dot(x, y, "W"); }
  // 浮かぶ小石
  const stones = [[13, 4.5, 46, 16, 0], [25, 3.5, 44, 7, 6], [36, 5.5, 47, 14, 2], [47, 3, 45, 6, 9], [56, 4, 48, 20, 4], [30, 2.5, 49, 28, 12]];
  for (const [x, r, base, top, lag] of stones) {
    const u = ((f - lag + N) % N) / N;
    let h;
    if (u < 0.45) { const v = u / 0.45; h = v * v * (3 - 2 * v); }
    else if (u < 0.65) h = 1;
    else if (u < 0.85) { const v = (u - 0.65) / 0.2; h = 1 - v * v; }
    else h = Math.sin((u - 0.85) / 0.15 * Math.PI) * 0.12;
    const y = base - (base - top) * h + (u >= 0.45 && u < 0.65 ? Math.sin(ph * 4 + x) : 0);
    const spin = (f >> 2) & 1;
    part(() => {
      ell(x, y, r + 0.5, r - 0.2, "12344");
      dot(x + (spin ? 1 : -1), y + 1, "1"); dot(x - 1, y - (spin ? 2 : 1), "W");
    });
    if (u < 0.45 && h > 0.1) {
      for (let k = 2; k < 9; k += 3) gl(x, y + r + k, k < 5 ? "I" : "J");
    }
    if (u > 0.65 && u < 0.85) { gl(x - 1, y - r - 3, "I"); gl(x - 1, y - r - 4, "J"); gl(x + 2, y - r - 2, "I"); }
  }
  for (let k = 0; k < 7; k++) {
    const y = 38 - ((f * 36 / N + k * 11) % 36);
    const x = 8 + k * 8.5 + Math.sin(ph + k) * 2;
    if (!get(Math.round(x), Math.round(y))) { gl(x, y, "H"); gl(x, y - 1, "J"); }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gravity_panel_16bit;
},
function(){
const ice_swan_16bit = (() => {
  // 氷彫刻の白鳥
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  // 台座の氷
  poly([[14, 55], [20, 51], [52, 51], [58, 55], [55, 62], [17, 62]], (x, y) => y < 55 ? "E" : x < 26 ? "D" : x < 46 ? "C" : "B");
  line(18, 55, 54, 55, "W"); line(26, 56, 27, 61, "E"); line(46, 56, 45, 61, "C");
  // 奥の翼
  part(() => {
    poly([[27, 40], [20, 30], [9, 22], [4, 9], [13, 14], [17, 11], [21, 19], [27, 18], [30, 28], [37, 38]], (x, y) => y < 20 ? "D" : "C");
    line(6, 12, 24, 34, "E"); line(14, 15, 28, 33, "E"); line(21, 20, 31, 34, "D");
  });
  // 尾
  part(() => poly([[46, 41], [61, 34], [57, 40], [63, 42], [56, 45], [60, 49], [46, 50]], (x, y) => y < 42 ? "E" : "D"));
  // 胴
  part(() => ell(35, 44, 17, 9.5, "BCDEEU"));
  // 手前の翼
  part(() => {
    poly([[30, 42], [33, 28], [40, 16], [50, 7], [63, 4], [59, 11], [64, 13], [57, 18], [62, 22], [55, 26], [59, 31], [50, 33], [53, 39], [43, 45]],
      (x, y) => (x - 30) + (45 - y) > 42 ? "E" : "D");
    ell(40, 37, 9, 7, "CDEEUW");
    for (const [x1, y1] of [[60, 6], [61, 13], [58, 21], [55, 29], [49, 36]]) {
      line(38, 36, x1 - 3, y1 + 1, "C"); line(38, 35, x1 - 3, y1, "U");
    }
    line(33, 31, 41, 17, "W"); line(41, 17, 52, 8, "W"); line(52, 8, 61, 5, "W");
  });
  // 首と頭
  part(() => {
    const pts = [[25, 46], [18, 41], [16, 34], [20, 27], [23, 22], [22, 17], [18, 15]];
    for (let k = 0; k < pts.length - 1; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 4.6 - k * 0.35, 4.6 - (k + 1) * 0.35, "D");
    }
    for (let k = 0; k < pts.length - 1; k++) {
      seg(pts[k][0] - 1, pts[k][1] - 1, pts[k + 1][0] - 1, pts[k + 1][1] - 1, 1.3, 1.1, "E");
      line(pts[k][0] - 2, pts[k][1] - 1, pts[k + 1][0] - 2, pts[k + 1][1] - 1, "U");
    }
    ell(17, 15, 6, 4.8, "CDEEUW");
  });
  part(() => poly([[13, 14], [3, 19], [4, 21], [14, 19]], (x, y) => y < 18 ? "D" : "C"));
  dot(15, 14, "A"); dot(16, 14, "A"); dot(16, 13, "W"); line(11, 16, 14, 14, "B");
  // 表面を滑る光
  const s = -10 + f * 3;
  const up = { B: "C", C: "D", D: "U", E: "W", U: "W" };
  tint((x, y, c) => {
    const d = x + y * 0.6 - s;
    if (d >= 0 && d < 5) return up[c];
    if (d >= 8 && d < 10) return up[c];
  });
  // しずく
  const u = f % 24;
  if (u < 8) {
    rect(61, 14, 2, 1 + (u >> 2), "D"); gl(61, 15 + (u >> 2), u > 3 ? "E" : "D");
  } else if (u < 21) {
    const y = 17 + Math.round((u - 8) * (u - 8) * 0.3);
    if (y < 61) { gl(61, y - 1, "D"); gl(61, y, "E"); gl(62, y, "C"); gl(61, y + 1, "C"); gl(62, y + 1, "C"); gl(60, y, "K"); gl(63, y, "K"); gl(61, y + 2, "K"); gl(62, y + 2, "K"); gl(61, y - 2, "K"); }
  } else {
    gl(58, 59, "D"); gl(65, 59, "D"); gl(61, 58, "E"); gl(59, 57, "C"); gl(64, 57, "C");
  }
  if (f % 16 < 6) spark(51, 9, f % 16 < 3 ? 2 : 3, "D", "W");
  if ((f + 8) % 16 < 6) spark(9, 34, 2, "D", "W");
  if ((f + 4) % 24 < 8) spark(58, 49, 2, "D", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ice_swan_16bit;
},
function(){
const teponaztli_16bit = (() => {
  // アステカの木鼓テポナストリ
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  // 支え台
  for (const x of [17, 51]) {
    part(() => {
      poly([[x - 7, 52], [x + 7, 52], [x + 9, 62], [x - 9, 62]], (px, py) => py < 55 ? "i" : (px + py) % 4 < 2 ? "h" : "g");
      rect(x - 9, 60, 19, 2, "f");
    });
  }
  // 丸太の胴
  part(() => {
    shape(8, 30, 59, 54, (x, y) => {
      if (x < 10 && (y < 33 || y > 51)) return null;
      if (x > 57 && (y < 33 || y > 51)) return null;
      return y < 33 ? "j" : y < 39 ? "i" : y < 46 ? "h" : y < 50 ? "g" : "f";
    });
  });
  // 端の帯
  for (const x of [11, 54]) {
    rect(x, 31, 4, 23, (px, py) => py < 39 ? "d" : py < 47 ? "c" : "a");
    rect(x - 1, 31, 1, 23, "f"); rect(x + 4, 31, 1, 23, "f");
    for (let y = 34; y < 52; y += 5) { dot(x + 1, y, "o"); dot(x + 2, y + 1, "o"); }
  }
  // 上面の切れ込み（舌2枚）
  poly([[18, 32], [50, 32], [52, 38], [16, 38]], "j", "ij");
  const hit = f % 12 < 3;
  const left = (f / 12 | 0) === 0;
  rect(21, 34, 26, 1, "f");
  rect(33, 34, 2, 4, "f");
  rect(21, 37, 13, 1, "f"); rect(34, 37, 13, 1, "f");
  rect(22, 35, 11, 2, hit && left ? "p" : "i"); rect(35, 35, 11, 2, hit && !left ? "p" : "i");
  // 正面の彫刻
  rect(17, 40, 34, 1, "f"); rect(17, 50, 34, 1, "f");
  for (let x = 18; x < 27; x++) {
    const u = (x - 18) % 9;
    for (let v = 0; v < 7; v++) {
      const on = [ "111111111", "100000001", "101111101", "101000101", "101011101", "101010001", "111011111" ][v][u] === "1";
      if (on) { dot(x, 42 + v, "f"); dot(x + 23, 42 + v, "f"); }
    }
  }
  ell(34, 45, 6.5, 5, "f");
  ell(34, 45, 5.5, 4, "ijj");
  rect(31, 43, 2, 2, "K"); rect(36, 43, 2, 2, "K"); dot(31, 43, "W"); dot(36, 43, "W");
  rect(31, 47, 7, 1, "f"); dot(32, 48, "x"); dot(34, 48, "x"); dot(36, 48, "x"); dot(34, 45, "g"); dot(34, 41, "R"); dot(34, 42, "Q");
  // 撥
  function mallet(side, phase) {
    const u = phase % 24;
    let lift;
    if (u < 3) lift = 0;
    else if (u < 14) lift = (u - 3) / 11;
    else if (u < 21) lift = 1;
    else lift = 1 - (u - 20) / 4;
    const tx = 34 + side * (8 + lift * 4), ty = 31 - lift * 14;
    const hx = 34 + side * (27 + lift * 2), hy = 18 - lift * 10;
    part(() => seg(hx, hy, tx, ty, 1.6, 1.6, (x, y) => (x + y) & 4 ? "j" : "i"));
    part(() => {
      ell(tx, ty, 4.6, 4.2, "K11233");
      line(tx - 3, ty + 1, tx + 3, ty - 2, "1"); line(tx - 2, ty + 3, tx + 3, ty, "F");
      dot(tx - 2, ty - 2, "4");
    });
    if (u < 4) {
      const cx = 34 + side * 8;
      spark(cx - side * 7, 28 - u, u < 2 ? 2 : 1, "o", "W");
      for (let k = 0; k < 3; k++) { gl(cx - side * (6 + u + k), 23 - u - k, "n"); gl(cx + side * (5 + u), 23 - u - k * 2 + 2, "n"); }
    }
  }
  mallet(-1, f);
  mallet(1, f + 12);
  // 音符
  for (let k = 0; k < 2; k++) {
    const u = (f + k * 12) % 24;
    const x = 31 + k * 6 + Math.round(Math.sin(u * 0.5)), y = Math.round(27 - u * 0.8);
    if (u < 18) {
      const c = k ? "Q" : "d";
      rect(x, y, 3, 2, c); rect(x + 2, y - 5, 1, 5, c); dot(x + 3, y - 4, c); dot(x + 4, y - 3, c);
    }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return teponaztli_16bit;
},
function(){
const pool_cleaner_robot_16bit = (() => {
  // プール掃除ロボット
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  // 水底のタイル
  poly([[5, 55], [63, 55], [65, 63], [3, 63]], (x, y) => y === 55 ? "E" : (((x + (f >> 1)) % 12 === 0) || y === 59) ? "C" : "D");
  for (let k = 0; k < 6; k++) {
    const x = Math.round(8 + ((k * 11 + Math.sin(ph + k) * 3 + 60) % 54));
    dot(x, 57 + (k % 3) * 2, "E"); dot(x + 1, 57 + (k % 3) * 2, "E");
  }
  const bob = Math.round(Math.sin(ph * 4) * 0.7);
  // 取っ手
  part(() => {
    seg(31, 24 + bob, 35, 17 + bob, 1.6, 1.6, "3"); seg(35, 17 + bob, 46, 17 + bob, 1.6, 1.6, "4"); seg(46, 17 + bob, 50, 25 + bob, 1.6, 1.6, "3");
  });
  // 本体
  part(() => {
    ell(39, 37 + bob, 20, 14, "ABCCDE");
    rect(19, 39 + bob, 41, 9, (x, y) => y < 41 + bob ? "C" : y < 45 + bob ? "B" : "A");
  });
  rect(20, 40 + bob, 39, 2, "4"); rect(20, 40 + bob, 16, 1, "W");
  part(() => ell(30, 32 + bob, 9, 6, "AA11"));
  const blink = f % 24 > 21;
  for (const x of [25, 33]) {
    rect(x, 30 + bob + (blink ? 2 : 0), 3, blink ? 1 : 4, "S");
    if (!blink) dot(x, 30 + bob, "W");
  }
  ell(47, 29 + bob, 6, 3, "BCDE");
  for (let k = 0; k < 3; k++) line(44 + k * 3, 34 + bob, 48 + k * 3, 37 + bob, "A");
  dot(52, 31 + bob, (f >> 2) & 1 ? "p" : "n"); dot(53, 31 + bob, (f >> 2) & 1 ? "o" : "n");
  // 吸い込み口と車輪
  rect(27, 47 + bob, 22, 5, "1"); rect(28, 48 + bob, 20, 2, "K");
  for (const x of [32, 45]) {
    part(() => ell(x, 50, 4.5, 4.5, "K112"));
    const a = -f * Math.PI / 6;
    line(x, 50, x + Math.cos(a) * 3, 50 + Math.sin(a) * 3, "4"); dot(x, 50, "W");
  }
  // 回転ブラシ2本
  for (const cx of [20, 57]) {
    part(() => {
      ell(cx, 49, 7, 6.5, (f + (cx > 30 ? 1 : 0)) % 2 ? "ooop" : "noop");
      for (let k = 0; k < 8; k++) {
        const a = -f * Math.PI / 12 + k * Math.PI / 4;
        line(cx + Math.cos(a) * 2, 49 + Math.sin(a) * 2, cx + Math.cos(a) * 6, 49 + Math.sin(a) * 6, "n");
      }
      ell(cx, 49, 2.3, 2.3, "34W");
    });
  }
  // 吸い込まれる落ち葉
  for (let k = 0; k < 2; k++) {
    const u = ((f + k * 24) % 48) / 48;
    const x = 7 + u * 22, y = (u < 0.45 ? 53 : 53 - Math.sin((u - 0.45) * 2.4) * 3) + Math.sin(u * 20) * 0.8;
    if (u < 0.9) {
      const s = u > 0.65 ? 0.6 : 1, a = u > 0.45 ? u * 14 : 0.3;
      const cs = Math.cos(a) * s, sn = Math.sin(a) * s;
      part(() => {
        poly([[x - 5 * cs, y - 5 * sn], [x - 3 * sn, y + 3 * cs], [x + 5 * cs, y + 5 * sn], [x + 3 * sn, y - 3 * cs]], k ? "h" : "s");
        line(x - 4 * cs, y - 4 * sn, x + 4 * cs, y + 4 * sn, k ? "j" : "u");
      });
    }
  }
  // 泡の列
  for (let k = 0; k < 6; k++) {
    const u = ((f + k * 8) % 48) / 48;
    const x = 58 + Math.sin(u * 12 + k) * 2 + u * 3, y = 40 - u * 35;
    const r = 1.4 + u * 1.8;
    part(() => { ell(x, y, r, r, "DEEW"); dot(x - r * 0.4, y - r * 0.4, "W"); }, "B");
  }
  // 水のゆらめき
  for (const [x, y, k] of [[10, 14, 0], [20, 8, 2], [8, 30, 4]]) {
    const o = Math.round(Math.sin(ph * 2 + k) * 2);
    for (let i = 0; i < 6; i++) gl(x + i + o, y + (i > 1 && i < 4 ? -1 : 0), i > 1 && i < 4 ? "E" : "D");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pool_cleaner_robot_16bit;
},
function(){
const screentone_sheet_16bit = (() => {
  // 網点のスクリーントーン
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  function tone(x, y, v) {
    const cx = ((x % 4) + 4) % 4, cy = ((y % 4) + 4) % 4;
    if (v < 0.34) return cx === 1 && cy === 1;
    if (v < 0.67) return cx >= 1 && cx <= 2 && cy >= 1 && cy <= 2;
    return (cx >= 1 && cx <= 2) || (cy >= 1 && cy <= 2);
  }
  // 透明な貼り紙
  poly([[9, 10], [52, 5], [58, 56], [14, 62]], (x, y) => {
    if (tone(x, y, (x - 9) / 58 + (y - 5) / 90)) return "1";
    const d = x + y - ((f * 3) % 150);
    return d > 0 && d < 6 ? "W" : "U";
  });
  line(10, 11, 51, 6, "W"); line(10, 11, 15, 60, "W");
  line(52, 6, 57, 55, "3"); line(15, 61, 57, 55, "3");
  // 切り抜いた跡
  poly([[22, 19], [42, 17], [44, 37], [24, 39]], (x, y) => y < 22 || x < 25 ? "v" : "w");
  for (let x = 23; x < 43; x += 3) { dot(x, 18 + Math.round((42 - x) / 10), "K"); dot(x + 2, 38 - Math.round((x - 23) / 10), "K"); }
  for (let y = 22; y < 38; y += 3) { dot(23 + Math.round((y - 20) / 10), y, "K"); dot(43 + Math.round((y - 20) / 10), y, "K"); }
  // 持ち上げた切り抜き
  const lift = Math.round(3 + 3 * Math.sin(ph));
  const ox = 8 + lift, oy = -lift;
  const piece = [[22 + ox, 16 + oy], [43 + ox, 13 + oy], [45 + ox, 33 + oy], [40 + ox, 36 + oy], [25 + ox, 36 + oy]];
  part(() => {
    poly(piece, (x, y) => {
      const lx = x - ox, ly = y - oy;
      const v = 0.5 + 0.45 * Math.sin((lx + ly) * 0.19 - ph * 2);
      return tone(lx + (f >> 3), ly, v) ? "A" : "E";
    });
    line(23 + ox, 17 + oy, 42 + ox, 14 + oy, "W"); line(23 + ox, 17 + oy, 26 + ox, 35 + oy, "W");
    poly([[45 + ox, 33 + oy], [40 + ox, 36 + oy], [40 + ox, 31 + oy]], "W");
  }, "B");
  // デザインナイフ
  part(() => {
    seg(38, 56, 60, 43, 3.2, 3.2, (x, y, t) => t < 0.16 ? "3" : t > 0.9 ? "c" : "2");
    seg(39, 55, 59, 43, 0.8, 0.8, "4");
    for (let k = 0; k < 4; k++) line(42 + k * 3, 51 - k * 2, 45 + k * 3, 56 - k * 2, "1", "234");
  });
  part(() => {
    poly([[39, 53], [42, 58], [27, 60]], (x, y) => y < 57 ? "4" : "3");
    line(39, 54, 29, 59, "W");
  });
  if (f % 24 < 6) spark(29, 59, f % 24 < 3 ? 2 : 3, "o", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return screentone_sheet_16bit;
},
function(){
const baggage_carousel_16bit = (() => {
  // 手荷物の回転受取台
  const S = 76;
  const N = 96;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const th = f * Math.PI * 2 / N;
  // 台座と帯
  part(() => {
    ell(34, 48, 31, 16, "1");
    rect(3, 42, 63, 7, "1");
    shape(3, 49, 65, 64, (x, y) => {
      const u = (x - 34) / 31, v = (y - 48) / 16;
      return u * u + v * v <= 1 ? (y > 60 ? "2" : (x % 7 === 0 ? "2" : "3")) : null;
    });
  });
  part(() => ell(34, 42, 31, 17, "1"));
  shape(4, 26, 64, 58, (x, y) => {
    const u = (x - 34) / 29, v = (y - 42) / 15.5, r = u * u + v * v;
    if (r > 1) return null;
    const a = Math.atan2(v, u) - th;
    const k = ((a / (Math.PI / 12)) % 1 + 1) % 1;
    return k < 0.16 ? "K" : r > 0.82 ? "2" : "1";
  });
  part(() => {
    ell(34, 42, 17, 8, "2");
    ell(34, 40.5, 16, 7, "33344W");
    for (let k = -2; k <= 2; k++) line(34 + k * 6 - 2, 43, 34 + k * 6 + 2, 38, "3");
  });
  // 旅行鞄
  const bags = [
    { c: ["b", "c", "d", "e"], o: 0 }, { c: ["A", "B", "C", "D"], o: 1 },
    { c: ["m", "n", "o", "p"], o: 2 }, { c: ["q", "r", "s", "t"], o: 3 },
    { c: ["G", "H", "I", "J"], o: 4 }
  ];
  const list = bags.map(b => {
    const a = th + b.o * Math.PI * 2 / 5;
    return { b, x: 34 + Math.cos(a) * 23, y: 42 + Math.sin(a) * 12 };
  }).sort((p, q) => p.y - q.y);
  function bag(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    const w = k % 2 ? 13 : 15, h = k % 2 ? 14 : 11, l = x - (w >> 1), t = y - h + 3;
    part(() => {
      rect(x - 3, t - 3, 7, 1, "3"); rect(x - 3, t - 2, 1, 2, "3"); rect(x + 3, t - 2, 1, 2, "3");
    });
    part(() => {
      rect(l + 1, t, w - 2, h, c[2]); rect(l, t + 1, w, h - 2, c[2]);
      rect(l + 1, t, w - 2, 2, c[3]);
      rect(l + w - 3, t + 1, 3, h - 2, c[1]);
      rect(l + 1, t + h - 2, w - 2, 2, c[0]);
      rect(l + 3, t + 1, 2, h - 1, c[0]); rect(l + w - 6, t + 1, 2, h - 1, c[0]);
      dot(l + 1, t + 2, "W"); dot(l + 1, t + 3, "W");
      if (k === 2) { rect(x - 2, t + 4, 5, 4, "W"); dot(x, t + 6, "c"); }
    });
  }
  for (const p of list) if (p.y < 42) bag(p.x, p.y, p.b.c, p.b.o);
  // 垂れ幕の出口
  part(() => {
    rect(20, 7, 29, 9, (x, y) => y < 9 ? "4" : y < 14 ? "3" : "2");
    rect(20, 16, 3, 19, "2"); rect(46, 16, 3, 19, "1");
  });
  rect(24, 9, 21, 4, "A");
  for (let k = 0; k < 5; k++) dot(26 + k * 4, 11, ((f >> 2) + k) % 5 === 0 ? "p" : "C");
  let near = 0;
  for (const p of list) if (p.y < 36 && Math.abs(p.x - 34) < 16) near = p.x;
  for (let k = 0; k < 7; k++) {
    const x = 23 + k * 3.4;
    const push = near && Math.abs(near - x - 1) < 8 ? 3 : 0;
    const sw = Math.round(Math.sin(th * 8 + k) * 0.7) + (push ? (near > x ? -1 : 1) : 0);
    part(() => poly([[x, 16], [x + 3.4, 16], [x + 3.4 + sw, 31 - push], [x + sw, 31 - push]], (px, py) => py < 18 ? "K" : k % 2 ? "1" : "2"));
    line(x + 1, 18, x + 1 + sw, 29 - push, "3", "12");
  }
  for (const p of list) if (p.y >= 42) bag(p.x, p.y, p.b.c, p.b.o);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return baggage_carousel_16bit;
},
function(){
const tarasque_16bit = (() => {
  // 甲羅の怪竜タラスク
  const S = 76;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const bob = Math.round(Math.sin(ph * 2) * 0.8);
  function leg(x, y, p, far) {
    const st = Math.round(Math.sin(p) * 3), up = Math.max(0, Math.round(Math.cos(p) * 3));
    part(() => {
      seg(x, y, x + st, 58 - up, 4, 3.2, far ? "q" : "r");
      ell(x + st - 1, 59 - up, 4.6, 2.8, far ? "q" : "rs");
      for (let k = 0; k < 3; k++) dot(x + st - 5 + k * 3, 61 - up, far ? "v" : "x");
    });
  }
  leg(26, 46, ph + Math.PI, true); leg(40, 47, ph + Math.PI / 3, true); leg(54, 45, ph + Math.PI * 5 / 3, true);
  // 尾
  const tw = Math.sin(ph) * 3;
  part(() => {
    seg(54, 43, 62, 45, 5, 3.5, "r"); seg(62, 45, 64, 37 + tw, 3.5, 2, "r");
    line(55, 40, 62, 43, "s");
    poly([[60, 38 + tw], [63, 30 + tw], [66, 37 + tw]], "w");
  });
  // 棘
  const spikes = [[26, 25, -6, -9], [35, 18, -2, -10], [45, 18, 3, -10], [54, 25, 8, -8], [59, 35, 8, -4], [39, 27, -1, -7]];
  for (const [x, y, dx, dy] of spikes.slice(0, 5)) {
    part(() => {
      poly([[x - 4, y + 3 + bob], [x + dx, y + dy + bob], [x + 4, y + 2 + bob]], "w");
      line(x - 1, y + bob, x + dx, y + dy + 1 + bob, "x");
    });
  }
  // 甲羅
  part(() => {
    shape(18, 16, 62, 48, (x, y) => {
      const u = (x - 40) / 22, v = (y - 44 - bob) / 26;
      if (u * u + v * v > 1 || y > 46 + bob) return null;
      const l = -0.45 * u - 0.55 * v + 0.6 * Math.sqrt(1 - u * u - v * v);
      const row = Math.floor((y - bob) / 9), hx = (x + (row & 1) * 5) % 11, hy = (y - bob) % 9;
      if (hx === 0 || hy === 0) return "q";
      if (hx === 1 || hy === 1) return l > 0.55 ? "t" : "s";
      return l > 0.75 ? "t" : l > 0.45 ? "s" : "r";
    });
    rect(19, 44 + bob, 43, 4, (x, y) => y === 44 + bob ? "x" : (x % 7 === 0 ? "v" : "w"));
  });
  for (const [x, y] of [[36, 28], [48, 31], [44, 39], [55, 40]]) {
    part(() => { poly([[x - 3, y + 2 + bob], [x + 1, y - 5 + bob], [x + 3, y + 2 + bob]], "x"); dot(x + 1, y + bob, "v"); dot(x + 2, y + 1 + bob, "v"); });
  }
  // 手前の脚
  leg(30, 49, ph, false); leg(44, 50, ph + Math.PI * 4 / 3, false); leg(56, 47, ph + Math.PI * 2 / 3, false);
  // 獅子のたてがみと顔
  const hb = Math.round(Math.sin(ph * 2 + 1));
  const cx = 18, cy = 36 + hb;
  part(() => {
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6 + 0.2;
      const c = Math.cos(a), s = Math.sin(a);
      poly([[cx + c * 9 - s * 5, cy + s * 9 + c * 5], [cx + c * 17, cy + s * 17], [cx + c * 9 + s * 5, cy + s * 9 - c * 5]], k % 2 ? "h" : "i");
    }
    ell(cx, cy, 13.5, 13.5, "ghhiij");
  });
  for (const x of [cx - 8, cx + 7]) part(() => { ell(x, cy - 9, 3.4, 3.4, "nnoo"); dot(x, cy - 9, "Y"); });
  part(() => ell(cx - 1, cy + 1, 10, 10, "noop"));
  // 目
  for (const x of [cx - 7, cx + 1]) {
    rect(x, cy - 3, 4, 4, "W"); rect(x, cy - 2, 2, 3, "a"); dot(x, cy - 2, "K"); dot(x + 1, cy - 1, "K");
  }
  line(cx - 8, cy - 6, cx - 3, cy - 4, "K"); line(cx + 5, cy - 6, cx, cy - 4, "K");
  ell(cx - 2, cy + 6, 6.5, 4.5, "wxx");
  rect(cx - 4, cy + 2, 5, 3, "g"); dot(cx - 3, cy + 2, "j");
  rect(cx - 6, cy + 8, 9, 2, "a"); dot(cx - 5, cy + 8, "W"); dot(cx - 5, cy + 9, "W"); dot(cx + 1, cy + 8, "W"); dot(cx + 1, cy + 9, "W");
  // 鼻の煙
  for (let k = 0; k < 3; k++) {
    const u = ((f + k * 8) % 24) / 24;
    const x = 8 - u * 3, y = cy + 5 - u * 29, r = 1.5 + u * 2.4;
    part(() => ell(x, y, r, r, "344W"), "2");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tarasque_16bit;
},
function(){
const film_director_16bit = (() => {
  // メガホンの映画監督
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  const ph = f * Math.PI * 2 / N;
  const shout = f % 36 < 20;
  const lean = shout ? Math.round(2 * Math.min(1, (f % 36) / 4)) : Math.round(2 * Math.max(0, 1 - (f % 36 - 20) / 4));
  const hx = 36 - lean, hy = 23 + lean;
  // 脚と椅子代わりの台
  part(() => { seg(32, 46, 27, 59, 3.5, 3, "1"); seg(40, 46, 43, 59, 3.5, 3, "A"); });
  part(() => { ell(24, 60, 6, 3, "fgh"); ell(44, 60, 6, 3, "fgh"); });
  // 胴
  part(() => {
    poly([[hx - 7, hy + 7], [hx + 7, hy + 7], [45, 49], [28, 49]], (x, y) => x < hx - 1 ? "s" : x < 42 ? "r" : "q");
    line(hx - 1, hy + 14, 35, 47, "q");
    for (let y = hy + 16; y < 47; y += 4) dot(36, y, "o");
    rect(28, 46, 18, 3, "g"); rect(35, 46, 3, 3, "o");
  });
  // 頭
  part(() => {
    ell(hx + 6, hy + 1, 6, 8, "fgh");
    ell(hx, hy, 11, 10.5, "MNNOO");
  });
  part(() => { ell(hx + 6, hy + 2, 2.8, 3.2, "MNN"); dot(hx + 6, hy + 2, "L"); });
  // 目と眉
  for (const x of [hx - 7, hx]) {
    rect(x, hy - 1, 3, shout ? 4 : 3, "K"); dot(x, hy - 1, "W");
  }
  line(hx - 8, hy - 4, hx - 4, hy - 3, "f"); line(hx + 4, hy - 4, hx, hy - 3, "f");
  rect(hx + 1, hy + 4, 3, 2, "Y");
  // ベレー帽
  part(() => {
    ell(hx + 2, hy - 9, 13, 5.5, "abbccd");
    seg(hx + 3, hy - 14, hx + 4, hy - 17, 1.2, 1, "b");
  });
  line(hx - 9, hy - 5, hx + 11, hy - 6, "a");
  // 首巻き
  part(() => {
    rect(hx - 6, hy + 9, 14, 4, "o");
    poly([[hx + 4, hy + 11], [hx + 14, hy + 13 + Math.round(Math.sin(ph * 3))], [hx + 9, hy + 18], [hx + 3, hy + 13]], "n");
    rect(hx - 4, hy + 9, 8, 1, "p");
  });
  // メガホン
  const mx = hx - 6, my = hy + 6;
  part(() => {
    poly([[mx, my - 2], [mx - 19, my - 11], [mx - 19, my + 10], [mx, my + 3]], (x, y) => y < my - 4 ? "e" : y < my + 2 ? "d" : "c");
    poly([[mx - 14, my - 9], [mx - 11, my - 7], [mx - 11, my + 7], [mx - 14, my + 8]], "W");
  });
  part(() => { ell(mx - 19, my - 0.5, 3.5, 11, "4W"); ell(mx - 19, my - 0.5, 1.8, 8, "a"); });
  part(() => rect(mx, my - 2, 3, 6, "2"));
  // 手
  part(() => seg(hx + 2, hy + 14, mx - 3, my + 6, 3, 2.6, "s"));
  part(() => ell(mx - 5, my + 6, 3.4, 3.4, "MNO"));
  if (shout && f % 6 < 4) {
    const d = f % 6 < 2 ? 0 : 1;
    line(5 - d, 13, 9, 17, "n"); line(16, 9 - d, 17, 14, "n"); line(5 - d, 47, 9, 43, "n");
  }
  // 拍子板
  const t = f % 36;
  const open = t < 16 ? 0 : t < 24 ? (t - 16) / 8 : t < 30 ? 1 : t < 33 ? 1 - (t - 29) / 3 : 0;
  const ang = -open * 0.6;
  const bx = 42, by = 47;
  part(() => {
    rect(bx, by, 22, 15, "1"); rect(bx, by, 22, 4, (x, y) => ((x + y) % 8) < 4 ? "W" : "K");
    rect(bx + 2, by + 7, 18, 1, "3"); rect(bx + 2, by + 11, 18, 1, "3"); rect(bx + 10, by + 7, 1, 7, "3");
  });
  part(() => {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [bx + u * c - v * s, by - 1 + u * s + v * c];
    poly([P(0, -4), P(22, -4), P(22, 0), P(0, 0)], (x, y) => {
      const u = (x - bx) * c + (y - by + 1) * s, v = -(x - bx) * s + (y - by + 1) * c;
      return (((Math.floor(u - v)) % 8) + 8) % 8 < 4 ? "W" : "1";
    });
  });
  part(() => ell(bx, by, 2.4, 2.4, "34"));
  part(() => ell(bx + 2, by + 9, 3.2, 3.2, "MNO"));
  if (t >= 33 || t < 2) { spark(62, 41, 2, "o", "W"); gl(58, 38, "n"); gl(57, 37, "n"); gl(65, 37, "n"); }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return film_director_16bit;
},
function(){
const side_eye_16bit = (() => {
  // じとっと横目
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  // 描画は 68x68 の論理座標、出力時に中央へ配置する
  const G = 68, PAD = (S - G) / 2;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  let g = new Array(G * G).fill("");
  const tmp = new Array(G * G).fill("");
  const post = [];
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    V: "#6f7a1c", y: "#aebf2c", z: "#e2ec62", T: "#dcf8ee", U: "#eefaff"
  };
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let CL = [0, 0, G - 1, G - 1];
  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [0, 0, G - 1, G - 1] : [x0, y0, x1, y1]; }
  function put(x, y, c, over) {
    if (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3]) return;
    const i = y * G + x;
    if (over && (!g[i] || over.indexOf(g[i]) < 0)) return;
    g[i] = c;
  }
  function dot(x, y, c, over) { put(Math.round(x), Math.round(y), c, over); }
  function get(x, y) { return x < 0 || y < 0 || x >= G || y >= G ? "" : g[y * G + x]; }
  function shape(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(G - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(G - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) put(x, y, c, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    x = Math.round(x); y = Math.round(y);
    shape(x, y, x + w - 1, y + h - 1, typeof c === "function" ? c : () => c, over);
  }
  // 球状の陰影つき楕円（ramp は暗→明。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp, over) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const k = Math.floor((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    }, over);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ax - x, py = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(x, y, t) : c;
    }, over);
  }
  function line(x0, y0, x1, y1, c, over) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c, over);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      const ly = y + 0.013, lx = x + 0.007;
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    }, over);
  }
  // 重なる部品に濃い輪郭を付けて描く
  function part(fn, ol) {
    const main = g;
    tmp.fill("");
    g = tmp;
    fn();
    g = main;
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (tmp[i]) g[i] = tmp[i];
        else if (x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3] &&
          ((x > 0 && tmp[i - 1]) || (x < G - 1 && tmp[i + 1]) || (y > 0 && tmp[i - G]) || (y < G - 1 && tmp[i + G]))) g[i] = ol || "K";
      }
    }
  }
  function tint(fn) {
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        const i = y * G + x;
        if (g[i]) g[i] = fn(x, y, g[i]) || g[i];
      }
    }
  }
  // 輪郭の外側に載せる光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    gl(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      gl(x - k, y, col); gl(x + k, y, col); gl(x, y - k, col); gl(x, y + k, col);
    }
  }
  function at(x, y) { return get(x - PAD, y - PAD); }
  function flush() {
    const d = img.data;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const o = (y * S + x) * 4;
        let c = at(x, y);
        if (!c && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + PAD, y = q[1] + PAD;
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      const o = (y * S + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
  let k;
  if (f < 8) k = -1;
  else if (f < 24) { const v = (f - 8) / 16; k = -1 + 2 * v * v * (3 - 2 * v); }
  else if (f < 36) k = 1;
  else { const v = (f - 36) / 12; k = 1 - 2 * v * v * (3 - 2 * v); }
  const blink = f >= 29 && f < 32;
  // 下りる縦線の影
  const lens = [15, 21, 12, 24, 17, 22, 13];
  lens.forEach((len, i) => {
    const x = 10 + i * 8;
    const u = ((f + i * 5) % 24) / 24;
    const h = Math.round(len * Math.min(1, u * 1.8));
    const y0 = 4 + Math.round(Math.max(0, u - 0.7) * 18);
    part(() => {
      rect(x, y0, 2, Math.max(3, h), (px, py) => py < y0 + h * 0.45 ? "F" : py < y0 + h * 0.75 ? "G" : "H");
    }, "F");
  });
  for (const [cx, dir] of [[18, -1], [50, 1]]) {
    const cy = 43;
    // まぶた周り
    part(() => ell(cx, cy, 15.5, 13.5, "MMNNNO"));
    // 白目
    part(() => {
      ell(cx, cy + 1, 12.5, 9, "W");
      shape(cx - 13, cy - 9, cx + 13, cy + 2, () => "");
    });
    shape(cx - 12, cy + 1, cx + 12, cy + 10, (x, y) => get(x, y) === "W" && y < cy + 3 ? "3" : null);
    // 黒目
    const ix = cx + k * 6;
    ell(ix, cy + 3.5, 5.2, 5.6, "K", "W34");
    ell(ix, cy + 4, 4, 4.4, "B", "K");
    ell(ix, cy + 5, 3, 3, "C", "B");
    ell(ix, cy + 3, 2.2, 2.6, "K", "BC");
    if (!blink) { rect(Math.round(ix) - 3, cy + 1, 2, 2, "W"); dot(ix + 2, cy + 6, "E"); }
    // 上まぶた
    const lid = blink ? cy + 5 : cy;
    part(() => {
      shape(cx - 14, cy - 11, cx + 14, lid, (x, y) => {
        const u = (x - cx) / 14, v = (y - cy - 1) / 12;
        return u * u + v * v <= 1 ? (y < cy - 6 ? "O" : y < lid - 2 ? "N" : "M") : null;
      });
    });
    rect(cx - 13, lid, 27, 2, "K");
    for (let j = 0; j < 3; j++) line(cx + dir * (11 + j), lid + j, cx + dir * (14 + j), lid + 1 + j * 2, "K");
    line(cx - 10, lid - 4, cx + 10, lid - 4, "L");
    line(cx - 8, cy + 13, cx + 8, cy + 13, "L");
    // 眉
    part(() => seg(cx - 12, cy - 14 - dir, cx + 12, cy - 14 + dir, 1.6, 1.6, "f"));
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return side_eye_16bit;
}
]);
