window.pixelBatch("5941-16bit",[
function(){
const rhythm_lane_16bit = (() => {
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
    // 盤面
    part(() => { B(7, 6, 54, 56, "6k778", 3); });
    const lanes = [18, 34, 50];
    const col = [["abcde", "d", "e"], ["mnopq", "o", "q"], ["FGHIJ", "I", "J"]];
    for (let i = 0; i < 3; i++) {
      R(lanes[i] - 7, 8, 14, 51, (x, y) => ((Math.floor(y) - f * 2 + 960) % 12 < 1) ? "8" : "6");
      L(lanes[i] - 8, 8, lanes[i] - 8, 58, "9");
      L(lanes[i] + 7, 8, lanes[i] + 7, 58, "9");
    }
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1;
      const x = lanes[i];
      const hit = u >= 0.7;
      const k = (u - 0.7) / 0.3;
      // 判定の輪
      for (let a = 0; a < 40; a++) {
        const an = a / 40 * TAU;
        D(x + Math.cos(an) * 6.5, 50 + Math.sin(an) * 6.5, hit && k < 0.5 ? "5" : col[i][1]);
      }
      if (hit && k < 0.6) E(x, 50, 4.5, 4.5, col[i][0]);
      // 降る音符
      if (!hit) {
        const y = 13 + u / 0.7 * 37;
        for (let j = 1; j < 4; j++) if (y - 5 - j * 3 > 8) R(x - 4 + j, y - 4 - j * 3, 9 - j * 2, 1, col[i][0][1]);
        part(() => { E(x, y, 5.6, 5.2, col[i][0]); D(x - 2, y - 3, "5"); D(x - 3, y - 2, "5"); });
      } else {
        // 光の花
        const r = 4 + k * 7;
        if (k < 0.8) {
          for (let p = 0; p < 6; p++) {
            const an = p / 6 * TAU + k;
            const px = x + Math.cos(an) * r, py = 50 + Math.sin(an) * r;
            if (k < 0.45) spark(px, py, 2, col[i][2], "5");
            else spark(px, py, 1, col[i][1], col[i][2]);
          }
        }
        if (k < 0.3) spark(x, 50, 5, col[i][2], "5");
      }
    }
    R(10, 59, 48, 1, "I");
    for (let i = 0; i < 3; i++) R(lanes[i] - 4, 3, 9, 3, col[i][1]);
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
return rhythm_lane_16bit;
},
function(){
const meteor_hammer_16bit = (() => {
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
    const an = ph + 0.6;
    const bx = 34 + Math.cos(an) * 23, by = 36 + Math.sin(an) * 17;
    const front = Math.sin(an) >= 0;
    const hx = 34 + Math.round(Math.cos(an) * 5), hy = 29 + Math.round(Math.sin(an) * 2);
    const weapon = () => {
      for (let k = 3; k <= 26; k++) {
        const a = an - k * 0.085;
        const x = 34 + Math.cos(a) * 23, y = 36 + Math.sin(a) * 17;
        const c = k < 9 ? "5" : k < 16 ? "J" : k < 22 ? "I" : "H";
        G(x, y, c);
        if (k < 14) { G(x, y + 1, c); }
        if (k < 8) { G(x, y - 1, c); }
      }
      part(() => {
        const mx = (hx + bx) / 2 + Math.sin(an) * 4, my = (hy + by) / 2 - Math.cos(an) * 3;
        S(hx, hy, mx, my, 1.1, 1.1, "c");
        S(mx, my, bx, by, 1.1, 1.1, "d");
      });
      part(() => {
        E(bx, by, 5.6, 5.6, "78905");
        D(bx - 2, by - 3, "5"); D(bx - 3, by - 2, "5"); D(bx + 2, by + 3, "3");
      });
    };
    if (!front) weapon();
    // 使い手
    part(() => {
      S(31, 44, 26, 55, 3.4, 3, "7"); S(37, 44, 42, 55, 3.4, 3, "8");
      E(25, 58, 4.6, 2.6, "6678"); E(43, 58, 4.6, 2.6, "6789");
    });
    part(() => {
      P([[27, 30], [41, 30], [42, 46], [26, 46]], x => x < 31 ? "D" : x < 37 ? "C" : "B");
      L(30, 31, 36, 40, "p"); L(31, 31, 37, 40, "p");
      R(26, 41, 17, 3, "o"); R(26, 44, 17, 1, "n");
    });
    part(() => { S(37, 33, hx, hy, 2.8, 2.2, "C"); E(hx, hy, 2.6, 2.6, "stuv"); });
    part(() => { S(29, 33, 22, 39, 2.8, 2.4, "D"); E(21, 40, 2.6, 2.6, "stuv"); });
    part(() => {
      E(34, 20, 10, 9.5, "rstuv");
      E(34, 14, 10.5, 5.5, "6789");
      E(25, 18, 2.8, 6, "678"); E(43, 18, 2.8, 6, "678");
      R(25, 15, 19, 2, "c"); R(26, 15, 8, 2, "d");
      const look = Math.round(Math.cos(an));
      R(29 + look, 21, 2, 3, "K"); R(37 + look, 21, 2, 3, "K");
      D(29 + look, 21, "5"); D(37 + look, 21, "5");
      L(28 + look, 19, 31 + look, 20, "6"); L(36 + look, 20, 39 + look, 19, "6");
      D(27, 25, "y"); D(28, 25, "y"); D(40, 25, "y"); D(41, 25, "y");
      R(33 + look, 26, 3, 1, "a");
    });
    part(() => E(34, 8, 4, 3.4, "6789"));
    if (front) weapon();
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
return meteor_hammer_16bit;
},
function(){
const boot_jack_16bit = (() => {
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
    const tug = t < 0.3 ? Math.round(Math.sin(t / 0.3 * Math.PI * 3)) : 0;
    const pull = t < 0.3 ? 0 : t < 0.48 ? ease((t - 0.3) / 0.18) : t < 0.8 ? 1 : 1 - ease((t - 0.8) / 0.2);
    const fall = t < 0.42 ? 0 : t < 0.6 ? Math.pow((t - 0.42) / 0.18, 2) : t < 0.66 ? 1 - Math.sin((t - 0.6) / 0.06 * Math.PI) * 0.08 : t < 0.8 ? 1 : 1 - ease((t - 0.8) / 0.14);
    // 脱ぎ台の板
    part(() => {
      P([[61, 55], [40, 50], [28, 50], [38, 54], [26, 57], [33, 59], [59, 60]], (x, y) => y < 55 ? "j" : "i");
      P([[59, 60], [33, 59], [26, 57], [26, 59], [33, 62], [59, 62]], "g");
      L(40, 53, 56, 56, "h"); L(36, 57, 54, 58, "h");
    });
    part(() => { B(52, 59, 8, 4, "fghij", 1); });
    // 長靴
    rot(fall * 1.35, 34, 57, () => {
      part(() => {
        P([[18, 30], [34, 30], [34, 45], [33, 56], [9, 56], [7, 53], [10, 48], [18, 45]], (x, y) => {
          if (x > 31) return "B";
          if (x > 27) return "C";
          if (x > 23) return "D";
          return "C";
        });
        R(8, 55, 26, 3, "A");
        R(28, 55, 6, 4, "A");
        L(18, 47, 23, 50, "A");
        L(11, 51, 14, 49, "E");
      });
      part(() => { E(26, 30, 8.5, 3, "ABCDE"); E(26, 30, 6, 1.8, "A"); });
      part(() => R(18, 34, 17, 3, x => x < 26 ? "p" : "o"));
    });
    // 足
    const fx = Math.round(-pull * 5) + tug, fy = Math.round(-pull * 15) - (tug > 0 ? 1 : 0);
    part(() => {
      if (pull > 0.05) {
        S(26 + fx, 26 + fy, 26 + fx, 35 + fy, 4.4, 4, (x, y) => (Math.floor(y - fy) % 4 < 2 ? "4" : "d"));
        S(26 + fx, 36 + fy, 19 + fx, 38 + fy, 4, 3.6, (x) => x < 21 + fx ? "c" : "4");
      }
    });
    const top = 5 + Math.round(fy * 0.07);
    part(() => P([[19 + fx, top], [33 + fx, top], [32 + fx, 29 + fy], [21 + fx, 29 + fy]], (x) => x < 23 + fx ? "I" : x < 29 + fx ? "H" : "G"));
    part(() => R(20 + fx, 26 + fy, 13, 3, x => x < 25 + fx ? "I" : "G"));
    L(27 + fx, top + 3, 26 + fx, 23 + fy, "G");
    if (pull > 0.15 && pull < 0.95 && t < 0.6) {
      for (let k = 0; k < 5; k++) {
        G(9, 24 + k, "o"); G(40, 16 + k, "o"); G(43, 20 + k, "o");
      }
    }
    if (t > 0.6 && t < 0.72) { spark(58, 27, 2, "p", "5"); spark(48, 22, 1, "p", "5"); }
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
return boot_jack_16bit;
},
function(){
const pixel_dissolve_16bit = (() => {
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
    const amt = t < 0.15 ? 0 : t < 0.55 ? (t - 0.15) / 0.4 : t < 0.63 ? 1 : t < 0.95 ? 1 - (t - 0.63) / 0.32 : 0;
    // 元になる立方体を描いてから小片に分ける
    const before = g;
    g = pool[2];
    g.fill("");
    P([[34, 19], [52, 29], [34, 39], [16, 29]], "J");
    P([[16, 29], [34, 39], [34, 59], [16, 49]], "I");
    P([[34, 39], [52, 29], [52, 49], [34, 59]], "H");
    P([[34, 23], [45, 29], [34, 35], [23, 29]], "I");
    P([[34, 25], [42, 29], [34, 33], [26, 29]], "J");
    P([[20, 35], [30, 41], [30, 52], [20, 46]], "H");
    P([[38, 41], [48, 35], [48, 46], [38, 52]], "G");
    L(16, 29, 34, 39, "5"); L(34, 39, 52, 29, "5"); L(34, 39, 34, 59, "5");
    L(34, 19, 16, 29, "5"); L(34, 19, 52, 29, "5");
    L(21, 37, 21, 43, "5"); D(34, 29, "5"); D(33, 29, "5"); D(35, 29, "5"); D(34, 28, "5"); D(34, 30, "5");
    const src = g.slice();
    g = before;
    const cell = 5;
    const pieces = [];
    for (let j = 0; j < 9; j++) {
      for (let i = 0; i < 8; i++) {
        const x0 = 14 + i * cell, y0 = 18 + j * cell;
        const noise = ((i * 37 + j * 91 + i * j * 13) % 17) / 17;
        const order = clamp((8 - i + j) / 18 + noise * 0.3 - 0.05);
        const m = ease((amt - order * 0.55) / 0.45);
        pieces.push({ x0, y0, noise, m, i, j });
      }
    }
    for (const q of pieces) {
      const dx = Math.round(q.m * (Math.sin(q.noise * 19 + q.m * 4) * 8 + (q.i - 3.5) * 1.6));
      const dy = Math.round(-q.m * (8 + q.noise * 14) * Math.min(1, (q.y0 - 6) / 26));
      const moving = q.m > 0.04;
      const size = q.m > 0.6 ? 3 : moving ? 4 : cell;
      const draw = () => {
        for (let b = 0; b < size; b++) {
          for (let a = 0; a < size; a++) {
            const c = src[(q.y0 + b) * W + q.x0 + a];
            if (c) D(q.x0 + a + dx, q.y0 + b + dy, moving && a === 0 && b === 0 ? "5" : c);
          }
        }
      };
      if (moving) part(draw); else draw();
    }
    // 台座の光
    for (let x = 18; x <= 50; x += 2) G(x + (f % 2), 63, x % 4 ? "H" : "I");
    for (let k = 0; k < 7; k++) {
      const u = (t * 2 + k / 7) % 1;
      spark(8 + (k * 29) % 52, 52 - u * 40, u < 0.5 ? 1 : 0, "I", "J");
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
return pixel_dissolve_16bit;
},
function(){
const burr_seeds_16bit = (() => {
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
    const burr = (x, y, r, spin) => {
      part(() => {
        for (let k = 0; k < 11; k++) {
          const a = spin + k / 11 * TAU;
          const ex = x + Math.cos(a) * (r + 3), ey = y + Math.sin(a) * (r + 3);
          L(x + Math.cos(a) * r, y + Math.sin(a) * r, ex, ey, k % 2 ? "h" : "i");
          D(ex - Math.sin(a), ey + Math.cos(a), "i");
        }
        E(x, y, r, r * 1.08, "ABCDE");
        for (const p of [[-2, -1], [1, 1], [2, -2], [-1, 3]]) if (r > 3) { D(x + p[0], y + p[1], "h"); D(x + p[0], y + p[1] - 1, "E"); }
      });
    };
    const sway = Math.round(Math.sin(ph * 2));
    const hit = t > 0.36 ? Math.sin((t - 0.36) * 40) * Math.max(0, 1 - (t - 0.36) * 3.5) : 0;
    const cx = Math.round(hit * 2);
    // 茎と葉
    part(() => {
      S(14, 61, 17, 40, 1.8, 1.5, "h");
      S(17, 40, 14 + sway, 24, 1.5, 1.1, "h");
      S(17, 40, 28 + sway, 29, 1.3, 1, "g");
      S(16, 48, 25 + sway, 45, 1.2, 1, "g");
    });
    part(() => { P([[15, 54], [6, 47], [5, 41], [13, 45]], "C"); L(7, 44, 15, 53, "D"); });
    part(() => { P([[15, 58], [23, 53], [32, 54], [26, 60]], "B"); L(16, 58, 29, 55, "C"); });
    burr(15 + sway, 21, 6, 0.2);
    burr(16, 37, 5.5, 0.7);
    burr(27 + sway, 46, 5.5, 0.4);
    // 布切れ
    part(() => {
      P([[39 + cx, 27], [60, 29], [60 - cx, 58], [56, 56], [51 - cx, 60], [45, 57], [38 - cx, 59]], (x, y) => {
        const a = Math.floor(x), b = Math.floor(y);
        const fold = Math.sin((x + cx * (y - 27) / 16) * 0.4);
        if ((a + b) % 4 === 0) return fold > 0 ? "I" : "H";
        return fold > 0.3 ? "H" : fold > -0.6 ? "G" : "F";
      });
      for (let x = 42; x < 59; x += 3) { D(x + cx / 2, 31, "4"); D(x + 1 + cx / 2, 31, "4"); }
    });
    // 跳ぶ一粒
    const home = [28 + sway, 24];
    if (t < 0.18) {
      burr(home[0] + (f % 2), home[1], 5.5, 0);
    } else if (t < 0.36) {
      const u = (t - 0.18) / 0.18;
      burr(28 + u * 21, 24 + u * 18 - Math.sin(u * Math.PI) * 14, 5.5, u * 7);
      for (let k = 1; k < 4; k++) {
        const v = u - k * 0.1;
        if (v > 0) G(28 + v * 21, 24 + v * 18 - Math.sin(v * Math.PI) * 14, "5");
      }
    } else if (t < 0.78) {
      burr(49 + cx, 42, 5.5, 7);
      if (t < 0.46) { spark(40, 36, 2, "p", "5"); spark(58, 37, 2, "p", "5"); }
    } else if (t < 0.9) {
      const u = (t - 0.78) / 0.12;
      burr(49, 42 + u * u * 15, 5.5 - u * 2.5, 7 + u * 3);
    }
    if (t >= 0.8) burr(home[0], home[1], 1.5 + ease((t - 0.8) / 0.2) * 4, 0);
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
return burr_seeds_16bit;
},
function(){
const cinnabar_16bit = (() => {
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
    // 白い母岩
    part(() => {
      P([[5, 54], [9, 45], [18, 42], [27, 46], [40, 43], [52, 42], [61, 49], [63, 57], [54, 62], [14, 62]], "3");
      P([[9, 45], [18, 42], [27, 46], [20, 51], [10, 52]], "5");
      P([[40, 43], [52, 42], [61, 49], [50, 50]], "4");
      P([[5, 54], [20, 51], [30, 62], [14, 62]], "2");
      P([[50, 50], [61, 49], [63, 57], [54, 62], [44, 62]], "1");
      P([[20, 51], [36, 48], [50, 50], [40, 56], [28, 56]], "4");
      L(20, 51, 28, 60, "1"); L(40, 56, 46, 61, "2");
    });
    const active = Math.floor(f / 8) % 6;
    const crystal = (id, bx, by, tx, ty, w) => {
      const dx = tx - bx, dy = ty - by, len = Math.sqrt(dx * dx + dy * dy);
      const nx = -dy / len, ny = dx / len;
      const at = (u, v) => [bx + dx * u + nx * v * w, by + dy * u + ny * v * w];
      const on = active === id;
      part(() => {
        P([at(0, -1), at(0.74, -1), at(1, 0), at(0.74, 1), at(0, 1)], "b");
        P([at(0, -1), at(0.74, -1), at(0.82, -0.28), at(0, -0.28)], on ? "e" : "c");
        P([at(0, 0.38), at(0.82, 0.38), at(0.74, 1), at(0, 1)], "a");
        P([at(0.74, -1), at(1, 0), at(0.82, -0.28)], on ? "z" : "e");
        P([at(1, 0), at(0.82, -0.28), at(0.82, 0.38)], on ? "y" : "d");
        P([at(1, 0), at(0.74, 1), at(0.82, 0.38)], "c");
        const p = at(0.82, -0.28), q = at(0.05, -0.28);
        L(p[0], p[1], q[0], q[1], on ? "5" : "d");
      });
      if (on) {
        const s = at(0.78, -0.4);
        spark(s[0], s[1], f % 8 < 2 || f % 8 > 5 ? 1 : 3, "z", "5");
      }
    };
    crystal(0, 24, 44, 11, 22, 5);
    crystal(1, 42, 44, 56, 21, 5.5);
    crystal(2, 33, 46, 32, 7, 8);
    crystal(3, 26, 49, 17, 33, 5);
    crystal(4, 42, 49, 50, 33, 5);
    crystal(5, 34, 52, 36, 33, 5.5);
    part(() => { E(15, 51, 3, 2.6, "abcde"); E(53, 53, 2.6, 2.2, "abcde"); });
    // 朱の粉
    for (let k = 0; k < 9; k++) {
      const u = (t * 2 + k * 0.37) % 1;
      const left = k % 2;
      const x = (left ? 8 : 59) + (left ? 1 : -1) * (k % 4) + Math.round(Math.sin(u * 7 + k));
      const y = 24 + u * 26 + (k % 3) * 2;
      G(x, y, k % 3 ? "d" : "c");
      if (u < 0.5) G(x, y - 1, "e");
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
return cinnabar_16bit;
},
function(){
const donation_bus_16bit = (() => {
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
    const hop = Math.round(Math.max(0, Math.sin(ph * 2)) * 3);
    const door = ease(Math.sin(ph) * 1.6);
    const bounce = f % 8 < 4 ? 0 : 1;
    part(() => {
      B(5, 17, 58, 36, "23455", 6);
      R(6, 44, 56, 4, x => x < 24 ? "d" : "c");
      R(6, 48, 56, 1, "b");
    });
    part(() => { B(22, 13, 24, 5, "12345", 2); });
    // 運転席と窓
    part(() => { P([[52, 22], [59, 22], [61, 25], [61, 35], [52, 35]], (x, y) => x + y < 82 ? "J" : "I"); });
    part(() => { B(8, 22, 9, 11, "GHIJ5", 2); });
    // 扉
    part(() => {
      R(39, 27, 12, 23, "7");
      if (door > 0) { R(40, 29, 10, 20, "Z"); R(40, 29, 10, 3, "o"); E(45, 37, 3, 3, "stuv"); E(45, 35, 3.4, 2, "fgh"); P([[41, 49], [42, 41], [48, 41], [49, 49]], "5"); D(44, 37, "K"); D(47, 37, "K"); R(44, 43, 3, 1, "c"); R(45, 42, 1, 3, "c"); }
    });
    const w = Math.round(12 - door * 9);
    part(() => {
      R(39, 27, w, 23, x => x < 40.5 ? "5" : "3");
      if (w > 5) { R(41, 30, w - 4, 9, "I"); D(42, 31, "5"); }
      D(39 + w - 2, 41, "7");
    });
    // 張り出し日よけ
    part(() => {
      P([[35, 22], [55, 22], [58, 27], [33, 27]], x => Math.floor((x - 33) / 5) % 2 ? "4" : "d");
      for (let x = 35; x <= 56; x += 1) if (Math.floor((x - 33) / 5) % 2 === 0) { D(x, 28, "c"); } else D(x, 28, "3");
    });
    // 雫とハート
    const y = 34 - hop;
    part(() => {
      E(25, y + 3, 5.6, 5.6, "abcde");
      P([[25, y - 9], [20, y + 1], [30, y + 1]], (x) => x < 25 ? "d" : "c");
      D(22, y + 1, "5"); D(22, y + 2, "5"); D(23, y, "z");
    });
    part(() => {
      E(11.5, 38 - bounce, 3.2, 3, "bcde"); E(17, 38 - bounce, 3.2, 3, "bcde");
      P([[8, 39 - bounce], [21, 39 - bounce], [14.5, 45 - bounce]], "c");
      D(10, 37 - bounce, "5");
    });
    for (let k = 0; k < 3; k++) { if (hop > 1) { G(34, 33 - k * 2 - hop, "e"); G(17 - k, 26 - k, "e"); } }
    // 灯火
    part(() => { R(59, 45, 3, 4, f % 12 < 6 ? "p" : "o"); });
    R(5, 40, 2, 4, "d");
    // 車輪
    for (const x of [17, 52]) {
      part(() => {
        E(x, 53, 7, 7, "6778");
        E(x, 53, 3.4, 3.4, "12345");
        const a = t * TAU * 2;
        D(x + Math.cos(a) * 2, 53 + Math.sin(a) * 2, "7");
        D(x - Math.cos(a) * 2, 53 - Math.sin(a) * 2, "7");
      });
    }
    R(26, 52, 17, 2, "8");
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
return donation_bus_16bit;
},
function(){
const spherical_gas_tank_16bit = (() => {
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
    const cx = 34, cy = 29, r = 22;
    // 地面
    part(() => R(5, 58, 59, 3, (x, y) => y < 59 ? "0" : "8"));
    // 奥の脚
    part(() => { for (const x of [23, 45]) C(x - 1, 42, 4, 16, "6789"); });
    // 球体
    part(() => {
      E(cx, cy, r, r, "QRSTTU");
      // 回る反射
      for (const off of [0, 0.5]) {
        const u = (t + off) % 1;
        const a = u * Math.PI - Math.PI / 2;
        for (let y = -17; y <= 17; y++) {
          const w = Math.sqrt(r * r - y * y);
          const x = cx + Math.sin(a) * w;
          const thick = Math.abs(y + 6) < 8 ? 3 : 1;
          for (let k = 0; k < thick; k++) {
            if (Math.abs(x + k - cx) < w - 1) D(x + k, cy + y, k === 1 || thick === 1 ? "U" : "T");
          }
        }
      }
      for (let x = -21; x <= 21; x++) {
        const y = cy + 2 + Math.round(5 * Math.sqrt(1 - x * x / 484));
        D(cx + x, y, "R"); D(cx + x, y + 1, "U");
      }
      E(24, 19, 4, 3, "U"); D(22, 18, "5"); D(23, 17, "5"); D(23, 18, "5");
    });
    // 手前の脚と筋交い
    L(13, 44, 25, 57, "8"); L(25, 44, 13, 57, "8"); L(43, 44, 55, 57, "8"); L(55, 44, 43, 57, "8");
    part(() => { for (const x of [13, 27, 40, 53]) { C(x - 1, x === 13 || x === 53 ? 38 : 47, 4, x === 13 || x === 53 ? 20 : 11, "12345"); R(x - 2, 57, 6, 2, "7"); } });
    // 巻き階段
    const stairs = [];
    for (let k = 0; k <= 60; k++) {
      const u = k / 60;
      const y = 50 - u * 42;
      const w = Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy)));
      stairs.push([cx - Math.cos(u * Math.PI * 0.92) * (w + 1), y]);
    }
    part(() => { for (const p of stairs) R(p[0] - 1, p[1], 3, 2, "o"); });
    stairs.forEach((p, k) => {
      if (k % 4 === 0) { D(p[0], p[1] + 1, "m"); L(p[0], p[1] - 4, p[0], p[1] - 1, "9"); }
    });
    for (let k = 1; k < stairs.length; k++) L(stairs[k - 1][0], stairs[k - 1][1] - 4, stairs[k][0], stairs[k][1] - 4, "0");
    // 頂部の手すりと灯
    part(() => { R(27, 6, 15, 2, "9"); R(32, 4, 5, 3, "7"); });
    const on = f % 16 < 8;
    part(() => E(34, 3.5, 2.4, 2, on ? "cdez" : "aabb"));
    if (on) { for (const s of [-1, 1]) { G(34 + s * 5, 3, "d"); G(34 + s * 6, 3, "e"); G(34 + s * 5, 2, "e"); } }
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
return spherical_gas_tank_16bit;
},
function(){
const vanishing_message_16bit = (() => {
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
    const gone = t < 0.2 ? 0 : t < 0.62 ? (t - 0.2) / 0.42 : t < 0.72 ? 1 : t < 0.94 ? 1 - (t - 0.72) / 0.22 : 0;
    const edge = 55 - gone * 56;
    const before = g;
    g = pool[2];
    g.fill("");
    B(6, 9, 48, 34, "GHHIJ", 9);
    P([[13, 40], [25, 40], [11, 53]], "H");
    L(12, 49, 18, 42, "I");
    const dots = f % 24;
    for (let k = 0; k < 3; k++) {
      const up = Math.floor(dots / 4) === k ? 1 : 0;
      E(19 + k * 11, 19 - up, 3, 3, "3455");
    }
    R(13, 28, 34, 3, "5"); R(13, 34, 24, 3, "J");
    const src = g.slice();
    g = before;
    part(() => {
      for (let y = 0; y < W; y++) {
        for (let x = 0; x < W; x++) {
          const c = src[y * W + x];
          if (c && x + ((y * 7) % 5) - 2 < edge) D(x, y, c);
        }
      }
    });
    // 粒になった部分
    if (gone > 0) {
      for (let y = 10; y < 52; y += 4) {
        for (let x = 8; x < 54; x += 4) {
          if (!src[y * W + x] || x < edge) continue;
          const d = (x - edge) / 18;
          if (d >= 1) continue;
          const px = x + d * 9 + Math.sin(y + d * 5) * 2, py = y - d * 8 + Math.cos(x) * d * 3;
          const c = (x + y) % 8 ? "I" : "H";
          G(px, py, c);
          if (d < 0.55) { G(px + 1, py, c); G(px, py + 1, "G"); G(px + 1, py + 1, "G"); }
        }
      }
    }
    // 時計の輪
    const left = 1 - (t < 0.62 ? t / 0.62 : t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28);
    part(() => {
      E(50, 50, 10.5, 10.5, "5");
      E(50, 50, 9, 9, "3");
      for (let y = 40; y <= 60; y++) {
        for (let x = 41; x <= 61; x++) {
          const dx = x - 50, dy = y - 50, d = Math.sqrt(dx * dx + dy * dy);
          if (d > 9 || d < 5.5) continue;
          const a = (Math.atan2(dx, -dy) + TAU) % TAU;
          if (a >= (1 - left) * TAU) D(x, y, left < 0.3 ? "d" : "X");
        }
      }
      E(50, 50, 5.2, 5.2, "455");
      const h = (1 - left) * TAU;
      L(50, 50, 50 + Math.sin(h) * 4, 50 - Math.cos(h) * 4, "7");
      L(50, 50, 50, 47, "F"); R(49, 49, 2, 2, "7");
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
return vanishing_message_16bit;
},
function(){
const ups_battery_16bit = (() => {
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
    const power = t < 0.2 ? 0 : t < 0.85 ? 1 : 0;
    const bars = !power ? 1 : Math.min(5, 1 + Math.floor((t - 0.2) / 0.1));
    // ケーブル
    part(() => { S(12, 40, 8, 46, 1.6, 1.6, "7"); S(8, 46, 8, 58, 1.6, 1.6, "7"); S(8, 58, 14, 60, 1.6, 1.6, "7"); });
    // 本体
    part(() => {
      P([[10, 34], [18, 26], [62, 26], [55, 34]], (x, y) => y < 28 ? "0" : x < 34 ? "9" : "8");
      P([[55, 34], [62, 26], [62, 50], [55, 58]], "6");
      B(10, 34, 46, 25, "67789", 2);
    });
    part(() => { B(12, 59, 8, 3, "66789", 0); B(46, 59, 8, 3, "66789", 0); });
    // 上面の差込口
    for (const x of [21, 33, 45]) {
      part(() => P([[x, 32], [x + 4, 28], [x + 11, 28], [x + 7, 32]], "3"));
      D(x + 4, 30, "K"); D(x + 4, 31, "K"); D(x + 7, 29, "K"); D(x + 7, 30, "K");
    }
    // 電池の目盛り
    part(() => {
      B(14, 39, 27, 13, "kk667", 1);
      R(41, 43, 2, 5, "0");
    });
    for (let k = 0; k < 5; k++) {
      const lit = k < bars;
      R(16 + k * 5, 41, 4, 9, lit ? (power ? "D" : "o") : "7");
      if (lit) { R(16 + k * 5, 41, 4, 2, power ? "E" : "p"); R(16 + k * 5, 48, 4, 2, power ? "C" : "n"); }
    }
    // 灯と通気口
    const blink = f % 10 < 5;
    part(() => E(49, 42, 3.2, 3.2, blink ? "XYZq" : "VVw"));
    if (blink) { G(49, 37, "Y"); G(54, 42, "Y"); G(53, 38, "Y"); }
    part(() => E(49, 51, 2.6, 2.6, power ? "BCDE" : "6789"));
    for (let y = 54; y < 58; y += 2) R(16, y, 24, 1, "6");
    L(58, 34, 58, 48, "8"); L(60, 32, 60, 46, "8");
    // 稲妻の印
    if (power && !(t < 0.3 && f % 2)) {
      const big = t < 0.32 ? 1 : 0;
      part(() => {
        P([[36, 6 - big], [23 - big, 17], [31, 17], [27, 27], [44 + big, 11], [35, 11], [42, 6 - big]], (x, y) => x + y < 46 ? "q" : x + y < 54 ? "p" : "o");
      });
      spark(17, 12, f % 8 < 4 ? 3 : 1, "p", "5");
      spark(50, 18, f % 8 < 4 ? 1 : 3, "p", "5");
    } else if (!power) {
      for (const p of [[36, 6], [29, 11], [23, 17], [31, 17], [27, 24], [36, 18], [44, 11], [35, 11], [42, 6]]) G(p[0], p[1], "9");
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
return ups_battery_16bit;
}
]);
