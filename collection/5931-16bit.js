window.pixelBatch("5931-16bit",[
function(){
const ship_chest_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    const open = t < 0.35 ? 0 : t < 0.55 ? ease((t - 0.35) / 0.2) : t < 0.82 ? 1 : 1 - ease((t - 0.82) / 0.16);
    const spin = ease(t / 0.33) * Math.PI;
    part(() => { B(9, 55, 11, 7, "6k789", 1); B(48, 55, 11, 7, "6k789", 1); });
    part(() => {
      B(6, 10, 56, 47, "fghij", 2);
      for (let y = 16; y < 54; y += 6) { L(10, y, 24 + (y % 12), y, "g"); L(38, y + 2, 56, y + 2, "g"); }
      R(8, 24, 52, 2, "f"); R(8, 26, 52, 1, "j");
      R(33, 27, 2, 28, "f");
    });
    // 鉄金具
    const iron = (x, y, w, h) => part(() => {
      B(x, y, w, h, "67789", 1);
      for (let j = y + 2; j < y + h - 1; j += 3) for (let i = x + 2; i < x + w - 1; i += 3) D(i, j, "0");
    });
    iron(6, 10, 13, 8); iron(49, 10, 13, 8);
    iron(6, 49, 13, 8); iron(49, 49, 13, 8);
    iron(24, 10, 20, 5);
    iron(6, 23, 8, 6); iron(54, 23, 8, 6);
    // 引き出しの取っ手
    for (const x of [19, 49]) part(() => { R(x - 6, 17, 13, 3, "8"); E(x, 20, 3, 2, "6789"); });
    // 丸い錠前
    part(() => {
      E(20, 40, 11, 11, "67890");
      E(20, 40, 8, 8, "6778");
      for (let k = 0; k < 4; k++) {
        const a = spin + k * Math.PI / 4;
        L(20 - Math.cos(a) * 7, 40 - Math.sin(a) * 7, 20 + Math.cos(a) * 7, 40 + Math.sin(a) * 7, k % 4 === 0 ? "p" : "9");
      }
      E(20, 40, 3.5, 3.5, "mnopq");
      R(20, 39, 1, 3, "K");
    });
    // 小扉の中
    part(() => {
      R(38, 30, 18, 22, "k");
      if (open > 0) {
        R(40, 32, 14, 18, "m");
        E(47, 47, 7, 4, "mnopq"); E(44, 43, 3, 3, "mnopq"); E(50, 42, 3.5, 3.5, "mnopq");
        R(40, 38, 14, 1, "f");
        E(46, 35, 3, 2.5, "nopq");
      }
    });
    const dw = Math.round(18 - open * 13);
    part(() => {
      const x1 = 55, x0 = x1 - dw + 1;
      const skew = Math.round(open * 3);
      P([[x0 - 0.4, 30 - skew], [x1 + 0.4, 29.6], [x1 + 0.4, 51.4], [x0 - 0.4, 51 + skew]], x => x < x0 + 1.5 ? "j" : x > x1 - 2 ? "g" : "h");
      R(x0, 33, dw, 3, "7"); R(x0, 46, dw, 3, "7");
      E(x0 + 3, 41, 2, 2.6, "789");
      for (let i = x0 + 2; i < x1; i += 4) { D(i, 34, "0"); D(i, 47, "0"); }
    });
    if (open > 0.6) {
      const k = f % 8 < 4 ? 2 : 3;
      spark(42, 33, k, "p", "5");
      if (f % 12 < 6) spark(46, 41, 1, "q", "5");
    }
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return ship_chest_16bit;
},
function(){
const jelly_pouch_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    const sq = ease(Math.sin(ph) * 1.4);
    const lip = Math.round(sq * 3);
    const half = (y) => {
      const u = (y - 22) / 39;
      let w = u < 0.12 ? 9 + u / 0.12 * 7 : 16 - (u > 0.9 ? 1 : 0);
      w -= sq * 6 * Math.max(0, 1 - Math.abs(u - 0.5) / 0.3);
      return w;
    };
    part(() => {
      const left = [], right = [];
      for (let y = 22; y <= 61; y += 1) { left.push([34 - half(y), y]); right.unshift([34 + half(y), y]); }
      P(left.concat(right), (x, y) => {
        const u = (x - 34) / half(y);
        const green = y > 33 && y < 54;
        const ramp = green ? "BCCDE" : "12345";
        if (u < -0.72) return ramp[2];
        if (u < -0.45) return ramp[4];
        if (u < 0.3) return ramp[green ? 2 : 3];
        if (u < 0.7) return ramp[1];
        return ramp[0];
      });
      R(21, 58, 27, 1, "1");
      for (let x = 22; x < 47; x += 3) D(x, 59, "2");
    });
    // 果実のマーク
    part(() => {
      E(34, 44, 7 - sq * 2, 7, "wXYZ");
      E(37, 36, 4, 2, "ABCE");
      D(32 + Math.round(sq), 41, "5"); D(33, 41, "q");
    });
    if (sq > 0.3) {
      L(23 + sq * 5, 40, 27 + sq * 2, 44, "1");
      L(45 - sq * 5, 40, 41 - sq * 2, 44, "1");
      L(24 + sq * 5, 48, 28 + sq * 2, 46, "1");
      for (const s of [-1, 1]) for (const dy of [-6, 0, 6]) {
        const x = 34 + s * (20 + (1 - sq) * 2);
        for (let k = 0; k < 5; k++) G(x + s * k, 44 + dy + Math.round(dy / 6) * Math.round(k / 2), "H");
      }
    }
    // 白いねじ口
    part(() => {
      C(28, 14, 12, 9, "12345");
      R(26, 20, 16, 3, x => x < 36 ? "4" : "2");
      for (const y of [15, 17]) R(28, y, 12, 1, "2");
    });
    part(() => E(34, 13, 6, 2.2, "1233"));
    if (lip > 0) {
      part(() => {
        E(34, 12 - lip, 3 + lip * 0.5, 1.5 + lip, "wXYZq");
        D(32, 11 - lip, "5");
      });
    }
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return jelly_pouch_16bit;
},
function(){
const sand_mill_toy_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    // 木の支柱と台
    part(() => { C(8, 14, 5, 42, "fghij"); C(55, 14, 5, 42, "fghij"); E(10, 13, 3.5, 3.5, "ghij"); E(57, 13, 3.5, 3.5, "ghij"); });
    part(() => { R(12, 15, 44, 3, (x, y) => y < 16 ? "j" : "h"); });
    // 漏斗
    part(() => {
      P([[18, 8], [48, 8], [36, 21], [30, 21]], (x) => x < 25 ? "e" : x < 34 ? "d" : x < 41 ? "c" : "b");
      R(30, 20, 7, 4, x => x < 33 ? "d" : "b");
    });
    part(() => { E(33, 8, 15, 3, "abcde"); E(33, 8, 12, 2, "nopp"); });
    // 水車
    const cx = 37, cy = 40;
    part(() => S(cx, cy, 55, cy, 2, 2, "h"));
    part(() => {
      for (let k = 0; k < 6; k++) {
        const a = t * TAU + k * TAU / 6;
        const x = cx + Math.cos(a) * 9, y = cy + Math.sin(a) * 9;
        S(cx, cy, x, y, 1.6, 1.6, "G");
        const nx = -Math.sin(a), ny = Math.cos(a);
        part(() => P([[x, y], [x + Math.cos(a) * 3, y + Math.sin(a) * 3], [x + Math.cos(a) * 3 + nx * 6, y + Math.sin(a) * 3 + ny * 6], [x + nx * 4, y + ny * 4]], k % 2 ? "I" : "H"));
      }
      E(cx, cy, 5, 5, "FGHIJ");
      E(cx, cy, 1.8, 1.8, "nopq");
    });
    // 落ちる砂
    part(() => R(31, 24, 3, 9, (x, y) => (Math.floor(y) + 48 - f) % 4 < 2 ? (x < 32 ? "q" : "p") : (x < 33 ? "o" : "n")));
    for (const s of [-1, 1]) G(32 + s * (3 + f % 4), 31 + f % 4, "p");
    for (let k = 0; k < 7; k++) {
      const u = ((f * 2 + k * 7) % 24) / 24;
      G(27 - u * 5 + (k % 3), 34 + u * u * 20, k % 2 ? "o" : "p");
      G(26 - u * 3 + (k % 2), 36 + u * u * 17, "n");
    }
    // 受け皿と砂の山
    part(() => P([[13, 56], [21, 52], [27, 47], [33, 51], [44, 54], [52, 56]], (x, y) => {
      if ((Math.round(x) * 7 + Math.round(y) * 3) % 13 === 0) return "q";
      return x < 26 ? "p" : x < 34 ? "o" : "n";
    }));
    part(() => {
      P([[6, 55], [62, 55], [57, 62], [11, 62]], (x, y) => y < 57 ? "j" : x < 34 ? "i" : "h");
    });
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return sand_mill_toy_16bit;
},
function(){
const drone_race_gate_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    const blink = Math.floor(f / 6) % 2;
    const glow = blink ? ["J", "I", "H"] : ["q", "p", "n"];
    const dx = Math.round(34 - 14 * Math.cos(ph));
    const front = Math.sin(ph) >= 0;
    const drone = (s) => {
      const y = Math.round(34 - Math.sin(ph) * 3 + Math.sin(ph * 2) * 2);
      const tilt = front ? 0.28 : -0.22;
      rot(tilt, dx, y, () => {
        part(() => {
          S(dx - 9 * s, y - 3 * s, dx + 9 * s, y - 3 * s, 1.2, 1.2, "8");
          for (const side of [-1, 1]) R(dx + side * 9 * s - 1, y - 6 * s, 3, Math.round(4 * s) + 1, "0");
        });
        part(() => {
          E(dx, y, 8 * s, 4.6 * s, "abcde");
          E(dx + 2 * s, y - 2 * s, 3.5 * s, 2.6 * s, "GHIJ5");
          S(dx - 5 * s, y + 4 * s, dx - 6 * s, y + 6 * s, 0.8, 0.8, "9");
          S(dx + 5 * s, y + 4 * s, dx + 6 * s, y + 6 * s, 0.8, 0.8, "9");
        });
        for (const side of [-1, 1]) {
          const w = (f % 2 ? 5 : 3) * s;
          part(() => S(dx + side * 9 * s - w, y - 7 * s, dx + side * 9 * s + w, y - 7 * s, 0.8, 0.8, "3"));
        }
      });
    };
    const trail = () => {
      for (let k = 2; k <= 11; k++) {
        const a = ph - k * 0.12;
        if (Math.sin(a) >= 0 !== front) continue;
        const x = 34 - 14 * Math.cos(a), y = 34 - Math.sin(a) * 3 + Math.sin(a * 2) * 2;
        const c = k < 5 ? "5" : k < 8 ? "J" : "I";
        G(x, y, c); G(x, y + 1, c);
        if (k < 7) { G(x, y - 3, "o"); G(x, y + 4, "o"); }
      }
    };
    if (!front) { trail(); drone(0.68); }
    // 光る四角い門
    part(() => {
      for (const s of [[10, 9, 10, 55], [10, 9, 58, 9], [58, 9, 58, 55]]) S(s[0], s[1], s[2], s[3], 3, 3, "7");
    });
    L(10, 10, 10, 55, glow[1]); L(58, 10, 58, 55, glow[2]); L(10, 9, 58, 9, glow[1]);
    L(9, 10, 9, 55, glow[0]); L(57, 10, 57, 55, glow[1]); L(10, 8, 58, 8, glow[0]);
    for (const c of [[10, 9], [58, 9]]) part(() => { E(c[0], c[1], 4, 4, "6789"); E(c[0], c[1], 2, 2, blink ? "IJ5" : "opq"); });
    part(() => { B(6, 54, 10, 8, "67890", 2); B(52, 54, 10, 8, "67890", 2); });
    R(8, 57, 5, 2, blink ? "o" : "I"); R(55, 57, 5, 2, blink ? "I" : "o");
    if (front) { trail(); drone(1); }
    for (let x = 16; x <= 52; x += 6) G(x + (blink ? 3 : 0), 60, glow[1]);
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return drone_race_gate_16bit;
},
function(){
const black_forest_cake_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    part(() => { E(34, 53, 29, 9, "12345"); E(34, 52, 25, 7, "3445"); });
    // 本体の層
    const curve = (x) => Math.round(6 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 23, 2))));
    part(() => {
      const pts = [[11, 29]];
      for (let x = 11; x <= 57; x += 2) pts.push([x, 47 + curve(x)]);
      pts.push([57, 29]);
      P(pts, (x, y) => {
        const d = y - curve(x);
        const shade = x < 18 ? 1 : x > 49 ? -1 : 0;
        const cream = (d > 33 && d < 37) || (d > 40 && d < 43.5);
        if (cream) return shade < 0 ? "3" : shade > 0 ? "5" : "4";
        if ((Math.round(x) * 5 + Math.round(y) * 11) % 17 === 0) return "f";
        return shade < 0 ? "f" : shade > 0 ? "h" : "g";
      });
      for (const x of [17, 28, 40, 51]) E(x, 38.5 + curve(x), 1.8, 1.6, "abcd");
    });
    // 上のクリーム
    part(() => {
      E(34, 29, 23.5, 8, "23455");
    });
    for (let x = 14; x <= 54; x += 5) {
      E(x, 32 + curve(x) * 0.8, 2.4, 2.6, "345");
    }
    // しぼりクリームとさくらんぼ
    const cherry = (x, y) => {
      part(() => { E(x, y + 3, 5, 3.4, "23455"); E(x, y + 1, 3, 2.4, "345"); });
      part(() => E(x, y - 3, 3.8, 3.8, "abcde"));
      L(x, y - 7, x + 2, y - 10, "B"); D(x + 3, y - 10, "C");
      D(x - 2, y - 5, "5"); D(x - 1, y - 5, "z");
    };
    cherry(24, 23); cherry(44, 23); cherry(16, 29); cherry(52, 29);
    // 削りチョコ
    part(() => {
      const flakes = [[29, 27], [33, 29], [37, 26], [34, 24], [40, 29], [29, 31], [36, 32], [24, 30], [45, 31]];
      flakes.forEach((q, k) => S(q[0], q[1], q[0] + (k % 2 ? 3 : -2), q[1] - 1 - (k % 3 === 0 ? 1 : 0), 1, 0.7, k % 3 ? "g" : "h"));
    });
    cherry(34, 31);
    for (let k = 0; k < 6; k++) {
      const u = (t + k / 6) % 1;
      const x = 12 + (k * 23) % 44 + Math.sin(u * TAU * 2 + k) * 3;
      const y = 6 + u * 22;
      const flat = Math.floor(f / 4 + k) % 2;
      G(x, y, "g"); G(x + 1, y + (flat ? 0 : 1), "h"); G(x - 1, y - (flat ? 0 : 1), "f"); G(x + 2, y + (flat ? 0 : 1), "g");
    }
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return black_forest_cake_16bit;
},
function(){
const bacteriophage_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    const down = t < 0.4 ? ease(t / 0.4) : t < 0.75 ? 1 : 1 - ease((t - 0.75) / 0.25);
    const squeeze = t > 0.45 && t < 0.72 ? ease((t - 0.45) / 0.1) * (1 - ease((t - 0.62) / 0.1)) : 0;
    const oy = Math.round((down - 1) * 3);
    const sink = Math.round(squeeze * 4);
    // 細菌
    part(() => {
      S(16, 55, 52, 55, 7, 7, (x, y) => y < 50 ? "E" : y < 54 ? "D" : y < 59 ? "C" : "B");
      for (const q of [[18, 54], [27, 58], [42, 57], [50, 53]]) E(q[0], q[1], 2.2, 1.8, "ABC");
      L(14, 51, 22, 50, "5");
    });
    for (let k = 0; k < 12; k++) {
      G(7 + (k % 2), 52 + (k % 4), "B");
      const x = 14 + k * 3.4;
      if (k % 2 === 0) G(x + Math.round(Math.sin(ph * 2 + k)), 62, "C");
    }
    // クモ状の脚
    const spread = 14 + down * 10;
    const base = 44 + oy + sink;
    for (const s of [-1, 1]) {
      part(() => {
        S(34 + s * 4, base, 34 + s * (spread - 2), base - 10 + down * 5, 1.5, 1.2, "N");
        S(34 + s * (spread - 2), base - 10 + down * 5, 34 + s * (spread + 3), 47 + (down - 1) * 4, 1.3, 1, "O");
        E(34 + s * (spread - 2), base - 10 + down * 5, 2, 2, "MNOP");
      });
      part(() => {
        S(34 + s * 3, base + 1, 34 + s * (spread - 10), base - 2 + down * 2, 1.4, 1.1, "M");
        S(34 + s * (spread - 10), base - 2 + down * 2, 34 + s * (spread - 8), 50 + (down - 1) * 5, 1.2, 1, "N");
      });
    }
    // 尾の筒
    const top = 28 + oy + sink * 2;
    part(() => {
      R(33, base, 3, 9, "p");
      C(29 - sink / 2, top, 11 + sink, base - top, "GHIJ5");
      for (let y = top + 2; y < base; y += Math.max(2, 4 - sink / 2)) R(29 - sink / 2, Math.round(y), 11 + sink, 1, "G");
    });
    part(() => P([[25, base - 1], [43, base - 1], [39, base + 4], [29, base + 4]], x => x < 34 ? "O" : "N"));
    part(() => { R(28, top - 2, 13, 3, x => x < 35 ? "p" : "n"); });
    // 多面体の頭
    const hy = top - 11;
    part(() => {
      P([[34, hy - 9], [46, hy - 5], [46, hy + 4], [34, hy + 9], [22, hy + 4], [22, hy - 5]], "N");
      P([[34, hy - 9], [46, hy - 5], [34, hy - 3]], "O");
      P([[34, hy - 9], [22, hy - 5], [34, hy - 3]], "P");
      P([[22, hy - 5], [34, hy - 3], [28, hy + 7], [22, hy + 4]], "O");
      P([[46, hy - 5], [46, hy + 4], [40, hy + 7], [34, hy - 3]], "M");
      L(34, hy - 3, 34, hy - 8, "4");
      L(34, hy - 3, 23, hy - 5, "P");
      L(34, hy - 3, 28, hy + 6, "M");
      L(34, hy - 3, 40, hy + 6, "M");
    });
    for (const s of [-1, 1]) {
      R(34 + s * 5 - 1, hy - 1, 3, 4, "K");
      D(34 + s * 5 - 1, hy - 1, "5");
    }
    R(33, hy + 4, 3, 1, "K");
    D(27, hy + 2, "y"); D(28, hy + 2, "y"); D(40, hy + 2, "y"); D(41, hy + 2, "y");
    if (t > 0.4 && t < 0.52) {
      for (const s of [-1, 1]) { spark(34 + s * 27, 46, 2, "q", "5"); }
    }
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return bacteriophage_16bit;
},
function(){
const pith_helmet_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    const tilt = 0.17 * Math.sin(ph);
    const shade = (x, y) => {
      const u = ((x + y * 0.6 - t * 40) % 40 + 40) % 40;
      const v = y - x * 0.35;
      const leaf = (cu, cv, a, b) => Math.pow((u - cu) / a, 2) + Math.pow((v - cv - (u - cu) * 0.4) / b, 2) < 1;
      return leaf(8, 14, 7, 3) || leaf(17, 24, 5, 2.6) || leaf(28, 12, 6, 2.4) || leaf(31, 30, 7, 3);
    };
    const cream = (ramp) => (x, y) => shade(x, y) ? ramp[0] : ramp[1];
    rot(tilt, 34, 38, () => {
      // つば
      part(() => {
        E(34, 43, 28, 10, "m");
        P([[6, 43], [10, 37], [20, 34], [48, 34], [58, 37], [62, 43], [56, 48], [46, 50], [22, 50], [12, 48]], (x, y) => {
          const s = shade(x, y);
          if (y > 47) return s ? "h" : "i";
          if (x < 24) return s ? "j" : "q";
          if (x < 46) return s ? "i" : "Z";
          return s ? "h" : "j";
        });
      });
      // 丸い帽体
      part(() => {
        const pts = [];
        for (let k = 0; k <= 24; k++) {
          const a = Math.PI + k / 24 * Math.PI;
          pts.push([34 + Math.cos(a) * 19, 40 + Math.sin(a) * 25]);
        }
        pts.push([46, 43], [34, 45], [22, 43]);
        P(pts, (x, y) => {
          const nx = (x - 34) / 19, ny = (y - 40) / 25;
          const l = -0.5 * nx - 0.6 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          let k = l > 0.78 ? 3 : l > 0.45 ? 2 : l > 0.1 ? 1 : 0;
          if (shade(x, y)) k = Math.max(0, k - 1);
          return ["h", "j", "Z", "q"][k];
        });
        for (let y = 18; y < 33; y++) {
          const u = (40 - y) / 25, w = Math.sqrt(1 - u * u);
          D(34, y, "i"); D(34 - w * 10, y, "i"); D(34 + w * 10, y, "j");
        }
      });
      // 革の帯
      part(() => {
        P([[15, 34], [24, 36], [34, 37], [44, 36], [53, 34], [53, 40], [44, 43], [34, 44], [24, 43], [15, 40]], (x, y) => {
          if (shade(x, y)) return "f";
          return x < 24 ? "h" : x < 44 ? "g" : "f";
        });
        L(17, 36, 34, 39, "i");
      });
      part(() => { B(20, 35, 7, 8, "mnopq", 1); R(22, 37, 3, 4, "g"); });
      // 通気飾り
      part(() => { E(34, 15, 6, 3, "ghij"); E(34, 12, 3, 2.6, "mnopq"); });
      for (const x of [42, 46]) { D(x, 27 + (x - 42) / 2, "f"); D(x + 1, 27 + (x - 42) / 2, "f"); D(x, 26 + (x - 42) / 2, "q"); }
    });
    // ひらりと舞う葉
    const lx = 54 + Math.round(Math.sin(ph) * 4), ly = 14 + Math.round(Math.sin(ph * 2) * 2);
    rot(Math.sin(ph) * 0.6, lx, ly, () => {
      part(() => { P([[lx - 6, ly + 2], [lx - 1, ly - 3], [lx + 6, ly - 3], [lx + 1, ly + 3]], (x, y) => y < ly ? "D" : "C"); L(lx - 5, ly + 2, lx + 4, ly - 2, "B"); });
    });
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return pith_helmet_16bit;
},
function(){
const phototherapy_crib_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    const k1 = Math.round(Math.sin(ph * 2) * 2.4), k2 = Math.round(Math.sin(ph * 2 + 2) * 2.4);
    // 支柱
    part(() => { C(56, 9, 5, 50, "12345"); });
    // 脚と車輪
    part(() => { S(14, 52, 12, 59, 1.6, 1.6, "2"); S(50, 52, 52, 59, 1.6, 1.6, "2"); R(12, 55, 41, 2, "1"); });
    for (const x of [12, 52, 59]) part(() => { E(x, 60, 2.4, 2.4, "6789"); });
    // ベッドの奥
    part(() => { R(7, 34, 49, 15, (x, y) => y < 36 ? "J" : "I"); R(9, 36, 45, 13, (x, y) => y < 38 ? "H" : "J"); });
    part(() => B(9, 45, 45, 6, "23455", 2));
    part(() => E(17, 44, 8, 3, "3455"));
    // 赤ちゃん
    part(() => { S(30, 40, 35 + k1, 30 + Math.abs(k1), 2.6, 2.3, "t"); E(35 + k1, 30 + Math.abs(k1), 2.8, 2.8, "stuv"); });
    part(() => { S(40, 43, 47, 36 + k2, 3.2, 2.6, "s"); S(47, 36 + k2, 51, 40 + k2, 2.6, 2.4, "t"); });
    part(() => { E(33, 43, 9, 5.5, "rstuv"); E(39, 43, 5.5, 5.5, "23455"); R(36, 40, 2, 7, "I"); });
    part(() => { S(39, 44, 45 - k1, 39 - k2 / 2, 3.2, 2.6, "t"); S(45 - k1, 39 - k2 / 2, 49 - k1, 44, 2.6, 2.6, "u"); });
    part(() => { S(31, 45, 29 + k2, 37, 2.4, 2.2, "u"); E(29 + k2, 36, 2.6, 2.6, "stuv"); });
    part(() => {
      E(18, 38, 8.5, 8, "rstuv");
      D(20, 30, "g"); D(19, 29, "g"); D(18, 29, "g"); D(18, 28, "g");
      P([[11, 35], [26, 36], [26, 39], [11, 39]], (x, y) => y < 37 ? "0" : "8");
      E(16, 37, 2.6, 2, "6789"); E(22, 37.5, 2.6, 2, "6789");
      D(15, 42, "y"); D(16, 42, "y"); D(23, 42, "y");
      const m = f % 24 < 6;
      R(19, 42, 2, m ? 2 : 1, "a");
    });
    // 透明な側板（縁と反射）
    part(() => { R(5, 49, 53, 4, (x, y) => y < 51 ? "J" : "I"); });
    part(() => { R(5, 33, 3, 17, x => x < 7 ? "J" : "I"); R(54, 33, 3, 17, x => x < 56 ? "J" : "I"); });
    for (let k = 0; k < 7; k++) { G(46 + k, 48 - k, "5"); G(49 + k, 48 - k, "J"); }
    // 青い光
    const wob = Math.round(Math.sin(ph * 3));
    for (let i = 0; i < 6; i++) {
      const x0 = 14 + i * 7;
      for (let y = 17; y < 29; y++) {
        const x = x0 + Math.round((i - 2.5) * (y - 17) * 0.12) + (i % 2 ? wob : -wob) * (y > 22 ? 1 : 0);
        if ((y + i * 2 - Math.floor(f / 2) + 48) % 5 < 2) G(x, y, (i + Math.floor(f / 6)) % 2 ? "I" : "H");
      }
    }
    // 天板
    part(() => { B(8, 6, 52, 8, "23455", 3); });
    part(() => { R(12, 13, 41, 3, x => (Math.floor((x - f) / 6) % 2) ? "I" : "J"); });
    D(14, 9, "H"); D(15, 9, "H"); R(48, 9, 5, 2, f % 16 < 8 ? "D" : "B");
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return phototherapy_crib_16bit;
},
function(){
const honey_dipper_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    const lift = Math.round(Math.sin(ph) * 3);
    const hx = 30, hy = 22 + lift;
    // 壺
    part(() => {
      E(30, 49, 21, 13, "mnooi".replace("i", "p"));
      R(14, 57, 33, 5, x => x < 22 ? "o" : x < 38 ? "n" : "m");
    });
    part(() => { E(30, 38, 17, 5, "ghij"); E(30, 38, 13, 3, "mnop"); });
    part(() => {
      E(30, 50, 12, 8, "3455");
      E(30, 50, 4.5, 4.5, "nopq");
      for (const s of [[-7, -2], [7, 1]]) { E(30 + s[0], 50 + s[1], 2.5, 2, "o"); D(30 + s[0], 50 + s[1] - 1, "K"); D(30 + s[0], 50 + s[1] + 1, "K"); E(30 + s[0], 47 + s[1], 1.6, 1.4, "5"); }
    });
    L(12, 46, 16, 41, "q"); L(12, 48, 12, 47, "q");
    // 蜜の糸
    const sway = Math.round(Math.sin(ph * 2));
    part(() => {
      S(hx - 1, hy + 9, hx - 1 + sway, 37, 2.2, 1.2, (x) => x < hx - 1 ? "p" : "o");
      E(hx - 1 + sway, 37, 5 - Math.abs(lift) * 0.3, 1.8, "nopq");
    });
    // 柄
    part(() => {
      S(hx + 4, hy - 3, 56, 9, 2.6, 2.6, (x, y) => y + x * 0.62 < hy + hx * 0.62 - 0.5 ? "j" : "h");
      S(54, 10.3, 57, 8.3, 3.2, 3.2, "i");
    });
    // 溝つきの頭
    const ax = 0.82, ay = -0.57;
    part(() => {
      for (let k = -2; k <= 2; k++) {
        const r = [6.2, 9, 9.5, 8.6, 6.2][k + 2];
        const cx = hx + ax * k * 4, cy = hy + ay * k * 4;
        part(() => S(cx - 0.57 * (r - 2), cy - 0.82 * (r - 2), cx + 0.57 * (r - 2), cy + 0.82 * (r - 2), 2.3, 2.3, (x, y) => {
          const v = (x - cx) * 0.57 + (y - cy) * 0.82;
          const spin = ((v + f * 0.75) % 6 + 6) % 6;
          if (spin < 1.3) return "p";
          return v < -r * 0.45 ? "j" : v < r * 0.2 ? "i" : "h";
        }));
      }
    });
    // 頭を覆う蜜
    part(() => {
      E(hx - 3, hy + 6, 5, 4, "mnopq");
      S(hx - 6, hy + 3, hx - 7, hy + 9, 1.8, 1.4, "o");
    });
    D(hx - 5, hy + 4, "5"); D(hx - 4, hy + 4, "q");
    const drip = (f % 16) / 16;
    part(() => E(hx - 8, hy + 11 + drip * drip * (26 - hy), 1.4, 1.8, "nopq"));
    spark(9, 30, f % 24 < 12 ? 2 : 1, "p", "5");
    spark(52, 32, f % 24 < 12 ? 1 : 2, "p", "5");
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return honey_dipper_16bit;
},
function(){
const atlas_moth_16bit = (() => {
  const W = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const PAL = {
    K: "#251728", k: "#120b18",
    1: "#6d7290", 2: "#9aa3bd", 3: "#c8d0e0", 4: "#e8eef7", 5: "#ffffff",
    6: "#1c1c2c", 7: "#34354a", 8: "#4e536e", 9: "#6f7796", 0: "#98a2bf",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff7a62",
    f: "#4a2418", g: "#74391f", h: "#a35a2c", i: "#cd8446", j: "#efb470",
    m: "#8a5412", n: "#cf8d1e", o: "#ffc234", p: "#ffe06a", q: "#fff6b8",
    r: "#a85a48", s: "#d68a68", t: "#f2b48c", u: "#ffd3ac", v: "#ffe9d0",
    A: "#14492f", B: "#1f7a45", C: "#3aa855", D: "#74d06a", E: "#c2f29a",
    F: "#1b2a6b", G: "#2450a8", H: "#2f83d8", I: "#5cc0f2", J: "#bdefff",
    L: "#3a1d52", M: "#632f80", N: "#944cad", O: "#c27ad0", P: "#edbaf0",
    Q: "#23504f", R: "#3c7a73", S: "#64a89a", T: "#9ad2bd", U: "#d9f5e4",
    V: "#8c2f10", w: "#c9501a", X: "#f47a24", Y: "#ff9f3a", Z: "#ffd07a",
    x: "#c8506e", y: "#f27c8e", z: "#ffb4bc"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const pool = [0, 1, 2, 3].map(() => new Array(W * W).fill(""));
  let depth = 0, g = pool[0];
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function rot(a, ox, oy, fn, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    CA = 1; SA = 0; OX = 0; OY = 0; TX = 0; TY = 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(0, Math.floor(a) - 1), xb = Math.min(W - 1, Math.ceil(c) + 1);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(W - 1, Math.ceil(d) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * W + x] = col;
      }
    }
  }
  function pick(c, x, y) { return typeof c === "string" ? c : c(x, y); }
  // 1px の点
  function D(x, y, c) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(OX + TX + dx * CA - dy * SA), Y = Math.round(OY + TY + dx * SA + dy * CA);
    if (X >= 0 && Y >= 0 && X < W && Y < W) g[Y * W + X] = c;
  }
  function R(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly) => pick(c, lx, ly));
  }
  // 球面陰影の楕円（ramp は暗→明）
  function E(cx, cy, rx, ry, ramp) {
    const n = ramp.length;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (n === 1) return ramp;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const k = Math.floor((v * 0.85 + 0.12) * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 面取りつきの箱（ramp は5段）
  function B(x, y, w, h, ramp, rad) {
    const r = rad === undefined ? 2 : rad, x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.8) return null;
      if (ly < y + 1.5) return ramp[4];
      if (lx < x + 1.5) return ramp[3];
      if (ly > y1 - 2.5) return ramp[1];
      if (lx > x1 - 2.5) return ramp[1];
      if (ly < y + 4 && lx < x + w * 0.6) return ramp[3];
      return ramp[2];
    });
  }
  // 縦向き円筒
  function C(x, y, w, h, ramp) {
    const n = ramp.length;
    shape(x, y, x + w - 1, y + h - 1, (lx) => {
      const u = (lx - x + 0.5) / w;
      let v = 1 - Math.abs(u - 0.32) * 1.55;
      if (u > 0.9) v += 0.15;
      const k = Math.floor(v * n);
      return ramp[k < 0 ? 0 : k >= n ? n - 1 : k];
    });
  }
  // 太さが変わる線分
  function S(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * ux - lx, py = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return px * px + py * py > r * r ? null : pick(c, lx, ly);
    });
  }
  function P(pts, c) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, lx, ly) : null;
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) D(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なり部分にも濃い輪郭が入るレイヤー
  function part(fn) {
    const under = g;
    g = pool[++depth];
    g.fill("");
    fn();
    const top = g;
    g = under;
    depth--;
    for (let i = 0; i < W * W; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - W] || top[i + W])) g[i] = "K";
    }
  }
  // 輪郭を付けない光の点
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    G(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : c2 || c;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function put(i, c) {
    const d = img.data, o = i * 4, p = RGB[c];
    d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
  }
  function flush() {
    img.data.fill(0);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (g[i]) put(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < W - 1 && g[i + 1]) || (y > 0 && g[i - W]) || (y < W - 1 && g[i + W])) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < W - 1 && q[1] < W - 1) put(q[1] * W + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };

  const N = 48;
  function scene(f, t, ph) {
    const s = 0.8 + 0.2 * Math.cos(ph);
    const lift = Math.round((1 - s) * 14);
    for (const m of [-1, 1]) {
      const X = (v) => 34 + m * v * s;
      const Q = (pts) => pts.map(p => [X(p[0]), p[1] - lift * (p[0] / 29)]);
      // 後翅
      part(() => {
        P(Q([[1, 34], [14, 36], [23, 43], [23, 52], [17, 59], [10, 60], [3, 52]]), "g");
        P(Q([[2, 36], [13, 39], [19, 45], [19, 52], [14, 56], [9, 56], [4, 49]]), "h");
        P(Q([[8, 42], [16, 45], [11, 50]]), "3");
        P(Q([[9, 43], [14, 45], [11, 48]]), "J");
        for (const p of [[21, 50], [18, 55], [13, 57], [8, 55]]) E(X(p[0]), p[1] - lift * p[0] / 29, 1.6, 1.6, "Z");
      });
      // 前翅
      part(() => {
        P(Q([[1, 27], [8, 14], [18, 8], [25, 8], [29, 11], [29, 16], [25, 20], [28, 28], [26, 36], [16, 38], [2, 34]]), "g");
        P(Q([[3, 28], [10, 17], [18, 12], [21, 14], [21, 22], [24, 28], [23, 33], [15, 35], [4, 32]]), "w");
        P(Q([[4, 30], [11, 21], [17, 18], [15, 30]]), "h");
        for (let v = 6; v <= 22; v += 1) { D(X(v), 33 - Math.round(Math.sin(v * 1.3)) - lift * v / 29, "Z"); }
        // 透明窓
        P(Q([[9, 22], [19, 25], [11, 31]]), "K");
        P(Q([[10, 23], [17, 25], [11, 29]]), "J");
        L(X(11), 25 - lift * 0.35, X(13), 25 - lift * 0.45, "5");
        // 蛇の頭模様
        P(Q([[18, 9], [24, 8], [29, 11], [29, 16], [24, 19], [20, 16]]), "o");
        P(Q([[22, 13], [29, 14], [28, 17], [24, 19], [21, 16]]), "Z");
        E(X(24), 11.5 - lift * 0.8, 1.6, 1.6, "k");
        D(X(23), 11 - lift * 0.8, "5");
        L(X(21), 15 - lift * 0.7, X(28), 15 - lift, "a");
        D(X(27), 12 - lift, "k");
      });
      L(X(2), 29, X(19), 10 - lift * 0.6, "i");
    }
    // 胴体
    part(() => { E(34, 43, 4, 11, "fghij"); for (let y = 39; y < 53; y += 3) R(31, y, 7, 1, "Z"); });
    part(() => { E(34, 30, 4.8, 6, "Vwwi"); });
    part(() => { E(34, 23, 4.2, 4, "ghij"); });
    R(31, 22, 2, 2, "k"); R(35, 22, 2, 2, "k"); D(31, 22, "5"); D(35, 22, "5");
    const an = Math.round(Math.sin(ph * 2));
    for (const m of [-1, 1]) {
      part(() => {
        S(34 + m * 2, 19, 34 + m * (7 + an), 8, 0.8, 0.8, "i");
        for (let k = 1; k < 5; k++) {
          const x = 34 + m * (2 + (5 + an) * k / 5), y = 19 - 11 * k / 5;
          L(x, y, x + m * 2.5, y + 0.5, "j");
        }
      });
    }
  }

  return function(frame = 0) {
    depth = 0;
    g = pool[0];
    g.fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return atlas_moth_16bit;
}
]);
