window.pixelBatch("5971-16bit",[
function(){
const crab_pot_16bit = (() => {
  // 沈めて捕るカニかご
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
  const sway = Math.sin(ph);
  // 綱と浮き玉
  const fx = 52 + Math.round(sway * 3), fy = 10 + Math.round(Math.sin(ph * 2));
  const rope = [[30, 26], [31 + sway * 2, 18], [40 + sway * 3, 15], [fx - 4, fy + 4]];
  for (let k = 0; k < 3; k++) {
    seg(rope[k][0], rope[k][1], rope[k + 1][0], rope[k + 1][1], 1.2, 1.2, (x, y) => (x + y) % 3 ? "j" : "h");
  }
  // かごの内側
  part(() => {
    ell(33, 53, 29, 9, "A");
    rect(8, 34, 51, 19, "A");
    poly([[4, 53], [8, 32], [59, 32], [63, 53]], "A");
    rect(8, 32, 51, 3, "A");
    ell(33, 32, 25, 6, "B");
  });
  ell(33, 53, 25, 7, "B");
  // 奥の網
  for (let k = -6; k <= 6; k++) line(33 + k * 5, 28, 33 + k * 5 - 12, 50, "2", "AB");
  // カニ
  const cy = 49 + (((f >> 2) & 1) ? 1 : 0), cx = 35;
  for (const d of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      part(() => {
        const s = ((f >> 1) + k) & 1;
        seg(cx + d * 7, cy + 1 + k * 2, cx + d * (13 + k), cy + k * 3 - s, 1.4, 1.2, "c");
        seg(cx + d * (13 + k), cy + k * 3 - s, cx + d * (15 + k), cy + 4 + k * 2, 1.2, 0.7, "b");
      });
    }
    const snip = Math.abs(Math.sin(ph * 2 + (d > 0 ? 1.4 : 0)));
    const hx = cx + d * 15, hy = cy - 9 - Math.round(Math.sin(ph + d) * 2);
    part(() => seg(cx + d * 7, cy - 2, hx - d, hy + 2, 2.2, 2, "c"));
    part(() => {
      ell(hx, hy, 4.8, 4.4, "bccde");
      poly([[hx - 1, hy - 1], [hx + d * (2 + snip * 3), hy - 9], [hx + d * 4, hy - 1]], "d");
      poly([[hx - d * 3, hy - 2], [hx - d * (2 + snip * 4), hy - 9], [hx + 1, hy - 3]], "c");
    });
  }
  part(() => ell(cx, cy + 1, 10.5, 7, "abccde"));
  for (const d of [-1, 1]) {
    part(() => { rect(cx + d * 3 - 1, cy - 8, 2, 4, "c"); ell(cx + d * 3 - 0.5, cy - 8, 2, 2, "W"); });
    dot(cx + d * 3, cy - 8, "K");
    dot(cx + d * 6, cy + 2, "Y");
  }
  line(cx - 2, cy + 3, cx, cy + 4, "a"); line(cx, cy + 4, cx + 2, cy + 3, "a");
  dot(cx - 4, cy - 2, "e"); dot(cx - 3, cy - 3, "e");
  // 手前の網
  for (let k = -5; k <= 6; k++) {
    const x = 33 + k * 9;
    for (let y = 36; y < 61; y++) {
      for (const xx of [x - Math.round((y - 36) * 0.6), x - 14 + Math.round((y - 36) * 0.6)]) {
        const half = 26 + (y - 36) * 0.25;
        if (Math.abs(xx - 33) < half && (y + xx) % 2 === 0 && "AB2".indexOf(get(xx, y)) >= 0 && get(xx, y)) dot(xx, y, "v");
      }
    }
  }
  // 入口の漏斗
  part(() => { ell(13, 48, 7, 8, "vwx"); ell(13.5, 48, 5, 6, "h"); ell(14, 48.5, 3.2, 4.2, "K"); });
  line(9, 43, 12, 45, "j"); line(9, 53, 12, 51, "j"); line(17, 43, 15, 45, "j"); line(17, 53, 15, 51, "j");
  // 鉄の枠
  const ring = (cx0, cy0, rx, ry, front, c1, c2) => {
    for (let a = 0; a < 360; a += 1) {
      const t = a * Math.PI / 180, s = Math.sin(t);
      if (front !== undefined && (s >= 0) !== front) continue;
      const x = cx0 + Math.cos(t) * rx, y = cy0 + s * ry;
      rect(x, y, 2, 2, c1); dot(x, y, c2);
    }
  };
  part(() => ring(33, 31, 25, 6, undefined, "2", "4"));
  part(() => {
    ring(33, 53, 29, 9, true, "2", "3");
    for (const [a, b] of [[8, 4], [58, 62]]) seg(a, 32, b, 53, 1.2, 1.2, "2");
  });
  line(8, 32, 4, 52, "4"); line(22, 57, 21, 61, "3"); line(49, 57, 50, 61, "3");
  // 浮き玉
  part(() => {
    ell(fx, fy, 8, 7.5, "bccde");
    shape(fx - 8, fy, fx + 8, fy + 8, (x, y) => get(x, y) && ((x - fx) / 8) ** 2 + ((y - fy) / 7.5) ** 2 <= 1 ? (x < fx - 2 ? "W" : x < fx + 3 ? "4" : "3") : null);
    rect(fx - 1, fy - 10, 2, 3, "2");
  });
  dot(fx - 4, fy - 4, "W"); dot(fx - 3, fy - 5, "W");
  // 泡
  for (let k = 0; k < 3; k++) {
    const u = ((f + k * 8) % 24) / 24;
    const x = 8 + k * 4 + Math.sin(u * 7) * 1.5, y = 30 - u * 22;
    part(() => { ell(x, y, 1.6 + k * 0.3, 1.6 + k * 0.3, "DEW"); }, "B");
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
return crab_pot_16bit;
},
function(){
const timing_ring_16bit = (() => {
  // 縮む輪のタイミング合わせ
  const S = 76;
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
  const cx = 34, cy = 34;
  const hit = f >= 22;
  const h = f - 22;
  // 目標の輪
  for (let k = 0; k < 24; k++) {
    if (k % 2) continue;
    for (let j = -3; j <= 3; j++) {
      const a = (k + f / 9 + j / 7) * Math.PI / 12;
      for (const r of [17, 18]) dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, hit && h < 8 ? "o" : "2");
    }
  }
  // 中央ボタン
  const press = hit && h < 3 ? 2 : 0;
  part(() => { ell(cx, cy + 2, 14, 14, "A"); });
  part(() => {
    ell(cx, cy + press, 13.5, 13.5, hit && h < 8 ? "mnnoop" : "ABBCCD");
    ell(cx, cy + press, 9.5, 9.5, hit && h < 8 ? "nooppW" : "BCCDDE");
  });
  const star = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 3.6 : 8;
    star.push([cx + Math.cos(a) * r, cy + press + Math.sin(a) * r]);
  }
  part(() => poly(star, (x, y) => y < cy + press - 1 ? "W" : hit && h < 8 ? "p" : "4"), hit && h < 8 ? "m" : "A");
  ell(cx - 6, cy - 6 + press, 2.6, 1.8, "W");
  // 縮んでくる輪
  if (f <= 23) {
    const u = Math.min(1, f / 22);
    const r = 29.5 - 12 * u;
    part(() => {
      shape(cx - 32, cy - 32, cx + 32, cy + 32, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 1.6 || d < r - 1.8) return null;
        const l = (-(x - cx) - (y - cy)) / (d * 1.414 || 1);
        if (f >= 22) return "p";
        return d > r + 0.3 ? "X" : l > 0.5 ? "Z" : "Y";
      });
    });
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4;
      const c = Math.cos(a), s = Math.sin(a);
      const R = r + 3;
      if (r < 26) {
        const x = cx + c * (R + 3), y = cy + s * (R + 3);
        line(x, y, x + c * 3, y + s * 3, "Y");
      }
    }
  }
  if (hit) {
    // 金の閃光
    if (h < 7) {
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6 + 0.13;
        const c = Math.cos(a), s = Math.sin(a);
        const r0 = 17 + h * 1.6, r1 = Math.min(30, r0 + (k % 2 ? 5 : 9) - h * 0.6);
        part(() => seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, 1.8, 0.6, k % 2 ? "o" : "p"), "n");
      }
    }
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 - Math.PI / 2 + h * 0.04;
      const r = 14 + Math.min(14, h * 2.2);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      const sz = h < 8 ? 5 : Math.max(2, 5 - (h - 8) * 0.6);
      const pts = [];
      for (let j = 0; j < 10; j++) {
        const b = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? sz * 0.45 : sz;
        pts.push([x + Math.cos(b) * q, y + Math.sin(b) * q]);
      }
      part(() => { poly(pts, (px, py) => py < y ? "p" : "o"); dot(x, y, "W"); }, "m");
    }
  } else if (f % 8 < 4) {
    spark(10, 12, 1, "p", "W"); spark(58, 56, 1, "p", "W");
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
return timing_ring_16bit;
},
function(){
const manriki_chain_16bit = (() => {
  // 両端に分銅の万力鎖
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
  const smooth = v => v * v * (3 - 2 * v);
  function key(list, t) {
    for (let i = 1; i < list.length; i++) {
      if (t <= list[i][0]) {
        const a = list[i - 1], b = list[i];
        return a[1] + (b[1] - a[1]) * smooth((t - a[0]) / (b[0] - a[0]));
      }
    }
    return list[list.length - 1][1];
  }
  // 角度は外向きが正
  const L = key([[0, 0.34], [8, 0.52], [16, 0.12], [24, 0.28], [32, 0.42], [38, 0.04], [42, 0.2], [48, 0.34]], f);
  const R = key([[0, 0.2], [8, 0.12], [16, 0.34], [24, 0.52], [32, 0.42], [38, 0.04], [42, 0.2], [48, 0.2]], f);
  function chain(x0, y0, x1, y1, sag) {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 4.6));
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag;
      const dx = x1 - x0, dy = y1 - y0 + Math.cos(u * Math.PI) * Math.PI * sag;
      const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
      if (k % 2 === 0) {
        part(() => {
          seg(x - ux * 1.6, y - uy * 1.6, x + ux * 1.6, y + uy * 1.6, 2.6, 2.6, "3");
          dot(x - 1, y - 1, "W");
        });
        seg(x - ux * 1.4, y - uy * 1.4, x + ux * 1.4, y + uy * 1.4, 0.7, 0.7, "K");
      } else {
        part(() => seg(x - ux * 2.6, y - uy * 2.6, x + ux * 2.6, y + uy * 2.6, 1.2, 1.2, "2"));
      }
    }
  }
  const ax = 28, bx = 40, ay = 14, len = 33;
  const lx = ax - Math.sin(L) * len, ly = ay + Math.cos(L) * len;
  const rx = bx + Math.sin(R) * len, ry = ay + Math.cos(R) * len;
  chain(ax, ay, bx, ay, -7);
  chain(ax, ay, lx + Math.sin(L) * 8, ly - Math.cos(L) * 8, 0);
  chain(bx, ay, rx - Math.sin(R) * 8, ry - Math.cos(R) * 8, 0);
  // 持ち手の輪
  for (const x of [ax, bx]) part(() => { ell(x, ay, 3.6, 3.6, "1234"); ell(x, ay, 1.2, 1.2, "K"); });
  function weight(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + (u * c - v * s) * 0.9, y + u * s + v * c];
    part(() => {
      poly([P(-4, -8), P(4, -8), P(8, -3), P(8, 6), P(4, 10), P(-4, 10), P(-8, 6), P(-8, -3)], (px, py) => {
        const u = (px - x) * c + (py - y) * s;
        return u < -4 ? "3" : u < -2 ? "4" : u < 3 ? "2" : "1";
      });
    });
    part(() => poly([P(-8, -1), P(8, -1), P(8, 4), P(-8, 4)], (px, py) => {
      const u = (px - x) * c + (py - y) * s;
      return u < -4 ? "o" : u < -2 ? "p" : u < 3 ? "n" : "m";
    }));
    const q = P(0, 1.5); ell(q[0], q[1], 1.8, 1.8, "abcd");
    part(() => { const p = P(0, -9); ell(p[0], p[1], 3, 2.4, "234"); });
    const w = P(-5, -4); dot(w[0], w[1], "W"); dot(w[0], w[1] + 1, "W");
  }
  weight(lx, ly, L);
  weight(rx, ry, -R);
  if (f >= 37 && f < 45) {
    const u = f - 37;
    spark(34, 47, u < 3 ? 4 - (u === 0 ? 1 : 0) : 2, "o", "W");
    for (const [dx, dy] of [[-1, -1.4], [1, -1.4], [-0.5, 1.7], [0.6, 1.7], [0, -2]]) {
      gl(34 + dx * (4 + u * 1.6), 47 + dy * (4 + u * 1.6), "n");
      gl(34 + dx * (3 + u * 1.6), 47 + dy * (3 + u * 1.6), "o");
    }
  }
  // 振れの軌跡
  for (const [a0, d, t0, t1] of [[L, -1, 2, 14], [R, 1, 18, 28]]) {
    if (f >= t0 && f < t1) {
      const ox = d < 0 ? ax : bx;
      for (let k = 2; k < 8; k++) {
        const a = a0 - (f < (t0 + t1) / 2 ? 1 : -1) * k * 0.05 - 0.1 * (f < (t0 + t1) / 2 ? 1 : -1);
        gl(ox + d * Math.sin(Math.min(a, 0.62)) * 43, ay + Math.cos(Math.min(a, 0.62)) * 43, "3");
      }
    }
  }
  if ((f + 10) % 24 < 6) spark(34, 9 + Math.round(Math.sin(ph) * 1), 2, "D", "W");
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
return manriki_chain_16bit;
},
function(){
const shaving_brush_16bit = (() => {
  // 泡立つひげ剃りブラシ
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
  const sx = Math.cos(ph) * 7, sy = Math.sin(ph) * 2;
  const grow = 1 + 0.12 * Math.sin(ph - 1);
  // 陶器の泡鉢
  part(() => ell(34, 61, 17, 3.6, "vwxW"));
  part(() => {
    shape(5, 45, 63, 62, (x, y) => {
      const u = (x - 34) / 29, v = (y - 45) / 17;
      if (u * u + v * v > 1 || v < 0) return null;
      const l = -0.6 * u - 0.3 * v + 0.45 * Math.sqrt(1 - u * u - v * v);
      return l > 0.6 ? "W" : l > 0.2 ? "x" : l > -0.2 ? "w" : "v";
    });
    for (let x = 8; x < 61; x++) {
      const u = (x - 34) / 29;
      const y = 51 + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 4);
      rect(x, y, 1, 2, x % 6 < 3 ? "C" : "B");
    }
  });
  part(() => ell(34, 45, 30, 7.5, "wxxW"));
  ell(34, 45, 26, 5.5, "v");
  // 奥の泡
  const foam = (x, y, r) => part(() => { ell(x, y, r, r * 0.85, "344WWW"); }, "2");
  for (const [x, y, r] of [[15, 43, 7], [53, 43, 7], [22, 39, 7], [46, 38, 8], [34, 38, 9]]) foam(x, y - (grow - 1) * 8, r * grow);
  // ブラシ
  const bx = 34 + sx, by = 31 + sy, tilt = sx * 0.6;
  part(() => {
    poly([[bx - 6, by - 2], [bx + 6, by - 2], [bx + 12 - sx * 0.3, by + 9], [bx + 6 - sx * 0.3, by + 13], [bx - 8 - sx * 0.3, by + 12], [bx - 12 - sx * 0.3, by + 8]], (x, y) => {
      const k = Math.floor((x - bx + (y - by) * (x < bx ? 0.35 : -0.35) + 60) / 2) % 3;
      if (y > by + 7) return k === 0 ? "4" : "x";
      return k === 0 ? "h" : k === 1 ? "j" : "w";
    });
  });
  part(() => {
    rect(bx - 7, by - 7, 15, 6, (x, y) => x < bx - 3 ? "o" : x < bx - 1 ? "p" : x < bx + 4 ? "n" : "m");
    rect(bx - 7, by - 4, 15, 1, "m");
  });
  part(() => {
    seg(bx + tilt * 0.4, by - 11, bx + tilt, by - 19, 4, 6, (x) => "b");
    ell(bx + tilt, by - 20, 8, 8, "aabbcd");
    ell(bx, by - 9, 7.5, 3.5, "abcc");
  });
  ell(bx + tilt - 3, by - 23, 2, 2.6, "e"); rect(bx + tilt - 4, by - 25, 2, 2, "W"); line(bx - 4, by - 10, bx - 2, by - 14, "e");
  // 手前の泡
  const front = [[11, 46, 5.5], [19, 46, 6.5], [29, 45, 6], [40, 46, 6.5], [50, 45, 6.5], [58, 46, 4.5]];
  front.forEach(([x, y, r], i) => {
    const w = Math.sin(ph * 2 + i * 1.7);
    foam(x + (i - 2.5) * (grow - 1) * 4, y - w - (grow - 1) * 6, r * grow);
  });
  for (const [x, y] of [[18, 43], [31, 43], [43, 46], [51, 41], [24, 47]]) { ell(x, y, 1.6, 1.6, "E"); dot(x - 1, y - 1, "W"); }
  // 舞う泡
  for (let k = 0; k < 4; k++) {
    const u = ((f + k * 6) % 24) / 24;
    const x = k % 2 ? 51 + u * 9 + k : 17 - u * 9 - k, y = 36 - u * 26 + k * 2;
    const r = 1.4 + (k % 3) * 0.7;
    part(() => { ell(x, y, r, r, "DEW"); dot(x - 1, y - 1, "W"); }, "C");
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
return shaving_brush_16bit;
},
function(){
const stink_cloud_16bit = (() => {
  // もわもわ悪臭の雲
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
  // 立ちのぼる波線
  [[18, 0, 16], [34, 2.1, 6], [50, 4.2, 14]].forEach(([x0, off, top], i) => {
    for (let y = top - 4; y <= 21; y++) {
      if ((y + Math.floor(f / 2)) % 11 < 2) continue;
      const x = x0 + Math.round(Math.sin(y * 0.55 + ph * 3 + off) * 2.6);
      gl(x - 1, y, "V"); gl(x, y, i === 1 ? "y" : "s"); gl(x + 1, y, "V");
    }
  });
  const puff = (x, y, r, k, ramp) => {
    const s = 1 + 0.09 * Math.sin(ph * 2 + k);
    part(() => ell(x + Math.sin(ph + k) * 1.2, y + Math.cos(ph * 2 + k) * 0.8, r * s, r * s, ramp), "V");
  };
  // 雲
  puff(14, 47, 10, 0, "Vyyzz");
  puff(54, 47, 10, 2, "Vyyzz");
  puff(23, 37, 11, 1, "Vyyzzp");
  puff(45, 36, 12, 3, "Vyyzzp");
  puff(34, 45, 17, 4, "VVyyzzp");
  puff(21, 53, 9, 5, "Vyyz");
  puff(46, 53, 9.5, 1.5, "Vyyz");
  puff(34, 56, 8, 3.5, "VVyz");
  // 渋い顔
  const sq = f % 24 < 12 ? 0 : 1;
  for (const d of [-1, 1]) {
    const x = 34 + d * 7;
    line(x - d * 3, 43 + sq, x + d * 1, 45, "K"); line(x + d * 1, 45, x - d * 3, 47 - sq, "K");
    line(x - d * 2, 43 + sq, x + d * 2, 45, "K"); line(x + d * 2, 45, x - d * 2, 47 - sq, "K");
    ell(34 + d * 11, 50, 2.4, 1.3, "s");
  }
  line(29, 53, 31, 51, "K"); line(31, 51, 34, 53, "K"); line(34, 53, 37, 51, "K"); line(37, 51, 39, 53, "K");
  for (const [x, y] of [[22, 33], [46, 31], [52, 45], [13, 45], [41, 56]]) { ell(x, y, 1.6, 1.6, "V"); dot(x - 1, y - 1, "z"); }
  // 虫：周回してふらりと落ちる
  function fly(x, y, dead) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      if (dead) { ell(x - 3, y + 2, 2.6, 1.6, "4W"); ell(x + 3, y + 2, 2.6, 1.6, "4W"); }
      else {
        const up = f & 1;
        ell(x - 3, y - (up ? 3 : 1), 2.8, 2, "4W"); ell(x + 3, y - (up ? 3 : 1), 2.8, 2, "4W");
      }
      ell(x, y, 3, 2.8, "K112");
    });
    if (dead) { dot(x - 1, y - 1, "W"); dot(x + 1, y + 1, "W"); dot(x + 1, y - 1, "W"); dot(x - 1, y + 1, "W"); }
    else { dot(x - 1, y, "d"); dot(x + 1, y, "d"); }
  }
  const orbit = a => [34 + Math.cos(a) * 27, 26 + Math.sin(a) * 13];
  if (f < 30) {
    const a = -2.9 + f / 30 * Math.PI * 2.1;
    const p = orbit(a);
    for (let k = 2; k < 8; k += 2) { const q = orbit(a - k * 0.11); if (!get(Math.round(q[0]), Math.round(q[1]))) gl(q[0], q[1], "1"); }
    fly(p[0], p[1], false);
  } else if (f < 42) {
    const u = (f - 30) / 12;
    const p = orbit(-2.9 + Math.PI * 2.1);
    fly(p[0] + Math.sin(u * 10) * 3 + u * 2, p[1] + u * u * 36, u > 0.25);
  } else {
    const u = (f - 42) / 6;
    const p = orbit(-2.9);
    fly(p[0], p[1] + (1 - u) * 8, false);
  }
  const p2 = orbit(ph * 2 + 1.2);
  const s = [Math.round(p2[0]), Math.round(34 + (p2[1] - 26) * 0.6 - 16)];
  part(() => { ell(s[0], s[1], 1.8, 1.6, "1"); ell(s[0] + ((f & 1) ? 2 : -2), s[1] - 2, 1.6, 1.2, "W"); });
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
return stink_cloud_16bit;
},
function(){
const rainbow_eucalyptus_16bit = (() => {
  // 虹色の樹皮のユーカリ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 72, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    rainbow_eucalyptus(f, ph) {
    const sway = Math.round(Math.sin(ph));
    const stripes = [["H", "I", "J"], ["T", "U", "V"], ["f", "h", "i"], ["B", "C", "D"], ["Q", "R", "X"], ["b", "d", "e"], ["I", "J", "L"]];
    // 根と幹
    seg(26, 55, 15, 61, 3.5, 1.5, "rst");
    seg(42, 55, 53, 61, 3.5, 1.5, "rst");
    seg(30, 24, 19, 14, 3, 2, "UVJ");
    seg(40, 24, 50, 13, 3, 2, "fhi");
    const trunk = (x, y) => {
      const u = x + Math.sin(y * 0.19) * 1.8 + (y - 40) * 0.07;
      const k = ((Math.floor((u - 20) / 4.2) % 7) + 7) % 7;
      const edge = (x - 34) / 13;
      let t = edge < -0.45 ? 2 : edge > 0.4 ? 0 : 1;
      if ((y + k * 7) % 17 < 3) t = Math.min(2, t + 1);
      return stripes[k][t];
    };
    poly([[26, 20], [42, 20], [44, 44], [47, 62], [38, 60], [34, 62], [29, 60], [21, 62], [24, 44]], trunk);
    // めくれた下の鮮やかな面
    poly([[36, 34], [40, 36], [39, 47], [36, 45]], "p");
    line(36, 34, 36, 45, "i");
    // 葉
    const leaves = [[14, 16, 9, 6], [54, 15, 9, 6], [23, 11, 10, 7], [45, 10, 10, 7], [34, 14, 11, 8]];
    leaves.forEach((q, n) => {
      const s = n % 2 ? sway : -sway;
      part(() => {
        ell(q[0] + s, q[1], q[2], q[3], "GHIJ");
        for (let k = 0; k < 6; k++) {
          const x = q[0] + s + ((k * 7 + n * 3) % (q[2] * 2 - 4)) - q[2] + 2;
          const y = q[1] + ((k * 5 + n) % (q[3] * 2 - 4)) - q[3] + 2;
          line(x, y, x + 2, y + 1, k % 2 ? "L" : "H");
        }
      }, "G");
    });
    // はがれて舞う樹皮
    const fall = (f % 48) / 48;
    const px = 45 + fall * 11 + Math.sin(ph * 2) * 3, py = 30 + fall * 27;
    part(() => {
      const c = Math.cos(ph * 2);
      seg(px - 3 * c, py - 3, px + 3 * c, py + 3, 1.6, 1.1, "tuv");
    });
    const q = (f + 24) % 48 / 48;
    part(() => seg(20 - q * 8, 34 + q * 22, 20 - q * 8 + Math.sin(ph * 2) * 3, 38 + q * 22, 1.3, 1, "bde"));
    if (f % 24 < 8) sparkle(38, 39, 2, "q");
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.rainbow_eucalyptus(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rainbow_eucalyptus_16bit;
},
function(){
const rhodochrosite_16bit = (() => {
  // 縞の菱マンガン鉱
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 68, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    rhodochrosite(f, ph) {
    const rad = a => 26 + 1.6 * Math.sin(3 * a + 1) + 1.1 * Math.sin(5 * a);
    // 厚み
    shape(3, 6, 65, 65, (x, y) => {
      const dx = x - 34, dy = (y - 36) / 0.9, a = Math.atan2(dy, dx);
      if (Math.hypot(dx, dy) > rad(a)) return null;
      return x < 24 ? "7" : x < 44 ? "6" : "a";
    });
    const sweep = -30 + f * 2.6;
    part(() => {
      shape(3, 3, 65, 62, (x, y) => {
        const dx = x - 34, dy = (y - 31) / 0.9, a = Math.atan2(dy, dx);
        const R = rad(a), d = Math.hypot(dx, dy);
        if (d > R) return null;
        const wx = x - 29, wy = y - 34;
        const wa = Math.atan2(wy, wx);
        const w = Math.hypot(wx, wy) + 1.7 * Math.sin(wa * 6 + 0.6) + 0.8 * Math.sin(wa * 11);
        const bands = "99877x988766x977899x87766x9887766";
        let col = bands[Math.max(0, Math.floor(w * 0.82)) % bands.length];
        if (d > R - 2.2) col = "6";
        else if (d > R - 3.4) col = "9";
        const lit = Math.abs((x + y * 0.7) - sweep - 8);
        if (lit < 4) col = { "6": "7", "7": "8", "8": "9", "9": "x", x: "W" }[col] || col;
        else if (dx + dy > 24) col = { "7": "6", "8": "7", "9": "8", x: "9" }[col] || col;
        return col;
      });
    }, "6");
    line(17, 19, 22, 14, "W");
    line(15, 23, 16, 21, "W");
    const spots = [[18, 17], [46, 22], [40, 45], [23, 42]];
    spots.forEach((s, i) => {
      const t = (f + i * 12) % 48;
      if (t < 10) sparkle(s[0], s[1], t < 3 || t > 7 ? 1 : 3, "9");
    });
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.rhodochrosite(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rhodochrosite_16bit;
},
function(){
const broadcast_van_16bit = (() => {
  // 放送の中継車
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 72, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    broadcast_van(f, ph) {
    const rise = Math.round(3 + 3 * Math.sin(ph));
    const top = 17 - rise;
    // 支柱と皿
    cyl(24, top + 3, 4, 28 - top - 3, MET);
    cyl(22, 25, 8, 4, MET);
    const face = Math.cos(ph * 2);
    part(() => {
      const w = 3 + Math.abs(face) * 7;
      ell(26, top, w, 6, face > 0 ? "345W" : "1234");
      if (face > 0) ell(26, top, w * 0.55, 3, "432");
    });
    line(26, top, 26 + Math.round(face * 6), top - 3, "z");
    ell(26 + Math.round(face * 6), top - 3, 1.3, 1.3, "d");
    // 電波
    for (let k = 0; k < 3; k++) {
      const r = 8 + ((f + k * 8) % 24) * 0.55;
      for (let a = -0.6; a <= 0.6; a += 0.08) {
        glint(30 + Math.cos(a - 0.35) * r, top + Math.sin(a - 0.35) * r, r < 14 ? "C" : "D");
      }
    }
    const bob = f % 12 < 6 ? 0 : 1;
    part(() => {
      poly([[5, 28], [45, 28], [45, 35], [53, 35], [61, 45], [62, 54], [5, 54]], (x, y) => {
        if (y === 28 || y === 29) return "W";
        if (y > 48) return y > 51 ? "2" : "3";
        return x < 9 ? "W" : y > 45 ? "4" : "5";
      });
    });
    rect(5, 41 + bob * 0, 57, 4, "C");
    rect(5, 44, 57, 1, "B");
    rect(5, 41, 57, 1, "D");
    // 運転席の窓
    poly([[47, 36], [52, 36], [58, 43], [47, 43]], "B");
    line(48, 37, 52, 37, "E");
    line(49, 42, 53, 38, "D");
    line(45, 30, 45, 52, "2");
    // 側面の機材扉
    box(10, 31, 14, 9, "1234");
    for (let i = 0; i < 3; i++) rect(12 + i * 4, 33, 2, 5, "A");
    const lamps = ["d", "p", "J"];
    lamps.forEach((c, i) => {
      const on = Math.floor(f / 4) % 3 === i;
      rect(28 + i * 5, 33, 3, 3, on ? c : "2");
      if (on) glint(28 + i * 5, 33, "W");
    });
    rect(60, 47, 3, 3, "p");
    rect(5, 47, 2, 3, "d");
    for (const wx of [16, 50]) {
      part(() => {
        ell(wx, 55, 7, 7, "Kz12");
        ell(wx, 55, 3.5, 3.5, "2345");
      });
      line(wx, 55, wx + Math.round(Math.cos(ph * 4) * 2), 55 + Math.round(Math.sin(ph * 4) * 2), "1");
    }
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.broadcast_van(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return broadcast_van_16bit;
},
function(){
const geothermal_plant_16bit = (() => {
  // 地熱の蒸気発電所
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 72, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    geothermal_plant(f, ph) {
    // 山
    poly([[4, 50], [18, 23], [26, 34], [30, 30], [42, 50]], (x, y) => y < 29 && x < 24 ? "J" : x < 18 ? "I" : "H");
    poly([[30, 50], [52, 22], [64, 44], [64, 50]], (x, y) => x < 52 ? "H" : "G");
    // 冷却塔
    part(() => {
      for (let y = 29; y <= 55; y++) {
        const t = (y - 39) / 17;
        const half = Math.round(8 + t * t * 5);
        for (let i = -half; i <= half; i++) put(46 + i, y, tone("2345W", 0.72 - i / half * 0.45 - (i < -half * 0.75 ? 0.2 : 0)));
      }
    });
    rect(37, 35, 19, 2, "d");
    ell(46, 29, 8, 2, "1");
    // 蒸気
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 48) / 48;
      const x = 46 - t * 13 + Math.sin(t * 7 + k) * 2, y = 27 - t * 18;
      const r = 3.5 + Math.sin(t * Math.PI) * 3.8 - (t > 0.8 ? (t - 0.8) * 14 : 0);
      part(() => ell(x, y, r, r * 0.8, "455WW"), "3");
    }
    // 地面
    part(() => box(4, 54, 61, 8, BRN));
    // 建屋
    part(() => {
      box(7, 43, 17, 12, CRM.concat("W"));
      poly([[5, 43], [15, 36], [26, 43]], (x, y) => x < 15 ? "d" : "b");
    });
    for (let i = 0; i < 2; i++) rect(10 + i * 7, 46, 4, 4, f % 24 < 12 === (i === 0) ? "p" : "i");
    // 太い銀の配管
    const pipe = (x0, y0, x1, y1) => part(() => seg(x0, y0, x1, y1, 2.6, 2.6, "12345W"));
    pipe(27, 46, 27, 55);
    pipe(27, 46, 37, 46);
    pipe(37, 46, 37, 56);
    pipe(8, 57, 61, 57);
    for (const x of [16, 27, 46, 56]) {
      rect(x - 1, 54, 2, 7, "2");
      rect(x - 1, 54, 1, 7, "4");
    }
    const flow = (f % 12);
    for (let x = 10 + flow; x < 60; x += 12) glint(x, 56, "W");
    // 送電塔の灯
    line(60, 53, 60, 34, "z");
    line(58, 53, 60, 38, "2");
    line(62, 53, 60, 38, "2");
    line(57, 37, 63, 37, "z");
    const on = f % 16 < 9;
    ell(60, 32, 2, 2, on ? "p" : "n");
    if (on) sparkle(60, 32, 3, "p");
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.geothermal_plant(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return geothermal_plant_16bit;
},
function(){
const banknote_counter_16bit = (() => {
  // 紙幣を数える機械
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  const W = 68, O = (W - S) >> 1;
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const full = new Array(W * W);
  let g = new Array(S * S).fill("");
  const post = [];
  const PAL = {
    K: "#251728", z: "#3c2c44", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64",
    f: "#8a3a12", g: "#c85a18", h: "#f0862a", i: "#ffb24a",
    m: "#7a4a12", n: "#b87a18", o: "#eeb02c", p: "#ffd84a", q: "#fff3a0",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c",
    T: "#125a60", U: "#1f9490", V: "#5cd0bc",
    A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff",
    P: "#33205a", Q: "#563a8c", R: "#8860bc", X: "#bc96e4",
    6: "#9c2e5c", 7: "#d85484", 8: "#f48aac", 9: "#ffc2d4",
    r: "#4a2418", s: "#7a4224", t: "#a86a36", u: "#d09a58",
    v: "#d8b072", w: "#f2dcaa", x: "#fff6dc",
    1: "#3a3a52", 2: "#5e6480", 3: "#8c94ac", 4: "#bcc4d6", 5: "#e8eef8",
    j: "#b06a4a", k: "#e0986c", l: "#f8c49a", M: "#ffe0bc"
  };
  const RED = "abcde", ORG = "fghi", GLD = "mnopq", GRN = "GHIJL", TEA = "TUV", BLU = "ABCDE",
    PUR = "PQRX", PNK = "6789", BRN = "rstu", CRM = "vwx", MET = "12345", SKN = "jklM", WHT = "345W";
  const rgb = {};
  for (const key in PAL) {
    const v = parseInt(PAL[key].slice(1), 16);
    rgb[key] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : ""; }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return ramp.length === 1 ? ramp : tone(ramp, -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function ring(cx, cy, rx, ry, th, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const p = (x - cx) / Math.max(0.5, rx - th), q = (y - cy) / Math.max(0.5, ry - th);
      return a * a + b * b <= 1 && p * p + q * q > 1 ? c : null;
    });
  }
  function poly(pts, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(L2);
    let ux = -dy / len, uy = dx / len;
    if (ux * 0.6 + uy * 0.8 > 0) { ux = -ux; uy = -uy; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.2) return null;
      return c.length === 1 ? c : tone(c, 0.52 + 0.5 * (px * ux + py * uy) / (r || 1));
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function box(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    const n = ramp.length;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = n - 3;
        if (i === 0 || j === 0) k = n - 2;
        if (i >= w - 2 || j >= h - 2) k = n - 4;
        if (j === 1 && i > 1 && i < w * 0.4) k = n - 1;
        put(x + i, y + j, ramp[Math.max(0, k)]);
      }
    }
  }
  function cyl(x, y, w, h, ramp) {
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      rect(x + i, y, 1, h, tone(ramp, 1 - Math.abs(u - 0.32) * 1.35));
    }
  }
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) continue;
        if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || (y > 0 && top[i - S]) || (y < S - 1 && top[i + S]))) g[i] = ol || "K";
      }
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c : "W";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    full.fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) full[(y + O) * W + x + O] = g[y * S + x];
    }
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        let c = full[i];
        if (!c && ((x > 0 && full[i - 1]) || (x < W - 1 && full[i + 1]) || (y > 0 && full[i - W]) || (y < W - 1 && full[i + W]))) c = "K";
        if (c) {
          const p = rgb[c];
          d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
        } else {
          d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0] + O, y = q[1] + O;
      if (x < 1 || y < 1 || x > W - 2 || y > W - 2) continue;
      const o = (y * W + x) * 4, p = rgb[q[2]];
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const art = {
    banknote_counter(f, ph) {
    const cyc = f % 24;
    // 受け口の札束
    const remain = 9 - Math.floor(cyc / 4);
    part(() => box(14, 14, 36, 22, "1234"));
    part(() => {
      for (let k = remain - 1; k >= 0; k--) {
        const x = 18 + k, y = 17 - k * 1;
        poly([[x, y + 1], [x + 24, y - 2], [x + 27, y + 11], [x + 3, y + 14]], k % 2 ? "J" : "L");
      }
      ell(31.5, 22.5, 4.5, 4, "HIJ");
      line(20, 20, 25, 19, "H");
      line(37, 27, 43, 26, "H");
    }, "H");
    // 本体
    part(() => {
      poly([[8, 33], [13, 28], [55, 28], [60, 33]], "4");
      box(8, 33, 53, 27, "2345");
    });
    rect(15, 29, 38, 2, "1");
    // 送り中の紙幣
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 2) % 6) / 6;
      const y = 27 + t * 17;
      if (y < 33) {
        part(() => poly([[20 + t * 3, y], [46 + t * 3, y - 2], [47 + t * 3, y + 1], [21 + t * 3, y + 3]], "L"), "H");
      }
    }
    // 下の受け皿
    box(14, 40, 34, 17, "Kz12");
    const n = 2 + Math.floor(cyc / 3);
    for (let k = 0; k < n; k++) {
      const y = 53 - k;
      rect(18, y, 26, 2, k % 2 ? "J" : "I");
      put(30, y, "L");
      put(31, y, "L");
    }
    part(() => {
      const t = (f % 4) / 4;
      poly([[19, 41 + t * 8], [43, 40 + t * 8], [44, 43 + t * 8], [20, 45 + t * 8]], (x, y) => x > 28 && x < 34 ? "H" : "L");
    }, "H");
    rect(12, 55, 38, 3, "4");
    rect(12, 55, 38, 1, "5");
    // 表示部と灯
    box(50, 37, 9, 7, "TUVV");
    for (let i = 0; i < 3; i++) rect(52 + i * 2, 42 - ((Math.floor(f / 3) + i) % 4), 1, 1 + ((Math.floor(f / 3) + i) % 4), "L");
    const on = f % 12 < 8;
    ell(54, 49, 2.3, 2.3, on ? "IJLL" : "GHI");
    if (on) sparkle(54, 48, 2, "L");
    rect(52, 54, 5, 2, "d");
    rect(11, 60, 7, 2, "1");
    rect(51, 60, 7, 2, "1");
  }
  };

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art.banknote_counter(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return banknote_counter_16bit;
}
]);
