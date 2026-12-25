window.pixelBatch("4591-mono",[
function(){
const puppy_ears_mono = (() => {
  // しょんぼり垂れ犬耳（1bit 12fps 48コマ）
  const S = 156, SRC = 72, PAD = 2, N = 48, K = S / SRC;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  // 8x8 組織的ディザ
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const xb = (i >> b) & 1, yb = (i >> (b + 3)) & 1;
      v = v * 4 + (((xb ^ yb) << 1) | yb);
    }
    THR[i] = (v + 0.5) / 64;
  }
  // 0:透明 1:黒 2:白
  let g = new Uint8Array(NN), box = [S, S, -1, -1], depth = 0;
  const pool = [];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, m) => ((a % m) + m) % m;
  function rnd(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < box[0]) box[0] = x0;
    if (y0 < box[1]) box[1] = y0;
    if (x1 > box[2]) box[2] = x1;
    if (y1 > box[3]) box[3] = y1;
  }
  function set(x, y, v) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = v === W ? 2 : v === B ? 1 : v > THR[((y & 7) << 3) | (x & 7)] ? 2 : 1;
    grow(x, y, x, y);
  }
  // fn(lx, ly, x, y) -> 明度 0..1 | W | B | null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? x1 : x0) - RX, dy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + dx * CA - dy * SA, Y = RY + TY + dx * SA + dy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(3, Math.floor((a + 0.5 + PAD) * K - 0.5)), xb = Math.min(S - 4, Math.ceil((e + 0.5 + PAD) * K - 0.5));
    const ya = Math.max(3, Math.floor((b + 0.5 + PAD) * K - 0.5)), yb = Math.min(S - 4, Math.ceil((f + 0.5 + PAD) * K - 0.5));
    const flat = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5) / K - 0.5 - PAD - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5) / K - 0.5 - PAD - RX - TX;
        const lx = RX + X * CA + Y * SA, ly = RY - X * SA + Y * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, x, y);
        if (v === null || v === undefined) continue;
        set(x, y, v);
      }
    }
  }
  // 楕円。[暗, 明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, nx, ny, x, y);
      if (typeof c === "number") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.15);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線。c(lx, ly, 進み 0..1, 左右 -1..1)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t, (py * ddx - px * ddy) / L / r, x, y) : c;
    });
  }
  // 画面上の太さ w ピクセルの線
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  // 下の絵との境目に黒い輪郭を付けて重ねる
  function part(fn, ow = 2) {
    const base = g, bb = box;
    const top = pool[depth] || (pool[depth] = new Uint8Array(NN));
    depth++;
    g = top; box = [S, S, -1, -1];
    fn();
    const b = box;
    g = base; box = bb;
    depth--;
    if (b[2] < 0) return;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!top[i] || !ow || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
        for (let dy = -ow; dy <= ow; dy++) {
          for (let dx = -ow; dx <= ow; dx++) {
            if (dx * dx + dy * dy > ow * ow + 1 - (ow > 1 ? 0 : 1)) continue;
            const j = i + dy * S + dx;
            if (base[j] && !top[j]) base[j] = 1;
          }
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    grow(b[0], b[1], b[2], b[3]);
  }
  // 十字のきらめき（r は設計単位の腕の長さ）
  function spark(cx, cy, r) {
    if (r <= 0) return;
    const X = Math.round((cx + 0.5 + PAD) * K - 0.5), Y = Math.round((cy + 0.5 + PAD) * K - 0.5), L = Math.round(r * K);
    part(() => {
      for (let i = -L; i <= L; i++) { set(X + i, Y, W); set(X, Y + i, W); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, W);
    });
  }
  const OUT = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  function flush() {
    out.fill(0);
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      if (!v) continue;
      out[i] = v === 2 ? WHITE : BLACK;
      if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) {
        for (let k = 0; k < OUT.length; k++) { const j = i + OUT[k]; if (!g[j]) out[j] = BLACK; }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    let u;
    if (t < 16) u = 0.12 - 0.12 * Math.sin(t / 16 * Math.PI);
    else if (t < 22) u = 0.12 + (t - 16) / 6 * 1.03;
    else if (t < 32) u = 1 + 0.15 * Math.cos((t - 22) * 1.3) * (1 - (t - 22) / 10);
    else u = 1 - (t - 32) / 16 * 0.88;
    const fur = (x, y, nx, ny) => {
      const v = clamp(0.6 - nx * 0.22 - ny * 0.22);
      const s = rnd(x * 2.2 + Math.floor(y * 0.8) * 7, y * 0.8);
      return s > 0.86 ? v + 0.3 : s < 0.1 ? v - 0.3 : v;
    };
    const rise = u * 2 - (t < 16 ? -1 : 0);
    // カチューシャ
    part(() => {
      for (let a = 0; a <= 60; a++) {
        const an = Math.PI + a * Math.PI / 60;
        ell(34 + Math.cos(an) * 19, 34 + Math.sin(an) * 19, 2.8, 2.8, 0.3);
      }
      for (let a = 8; a <= 52; a += 4) {
        const an = Math.PI + a * Math.PI / 60;
        ell(34 + Math.cos(an) * 19.8, 34 + Math.sin(an) * 19.8, 0.9, 0.9, W);
      }
    });
    const ear = s => {
      const ang = 0.02 + u * 0.25;
      const px = 34 + s * 11, py = 23 - rise;
      xf(-s * ang, px, py, 0, 0);
      const drop = (1 - u) * 3;
      part(() => {
        ell(px + s, py + 6, 8, 9, fur);
        ell(px + s * 2, py + 17 + drop, 8, 13.5, fur);
        for (let k = 0; k < 6; k++) ell(px + s * 2 + (k - 2.5) * 2.6, py + 28 + drop - Math.abs(k - 2.5) * 1.4, 2.4, 3.4, k < 3 ? 0.45 : 0.25);
        for (let k = 0; k < 4; k++) ell(px + s * 9, py + 10 + k * 5 + drop, 2.2, 3, s < 0 ? 0.62 : 0.4);
      });
      part(() => {
        ell(px + s, py + 18 + drop, 4, 9.5, (x, y, nx, ny) => (rnd(x * 2.4, y * 2.4) > 0.92 ? 0.55 : clamp(1.02 - ny * 0.18)));
      }, 1);
      for (let k = 0; k < 4; k++) {
        line(px + s * 5, py + 8 + k * 5, px + s * 7, py + 12 + k * 6, W, 1.6);
        line(px - s * 3, py + 12 + k * 5, px - s * 4, py + 15 + k * 5, B, 1.6);
      }
      curve([[px - 3, py + 2], [px, py], [px + 2.5, py + 0.4]], 0.5, 0.4, W);
      xf(0);
      part(() => { ell(px, py + 1, 4, 3.2, [0.15, 0.9]); });
    };
    ear(-1); ear(1);
    // 気持ちのマーク
    if (t >= 20 && t < 32) {
      const k = Math.floor((t - 20) / 3);
      spark(30, 36 - k, 2.2);
      spark(39, 40 - k, 1.2);
      part(() => {
        line(34, 24 - k, 34, 29 - k, W, 3); line(28.5, 25 - k, 31, 29 - k, W, 3); line(39.5, 25 - k, 37, 29 - k, W, 3);
      });
    }
  }

  return function(frame = 0) {
    g.fill(0);
    box = [S, S, -1, -1];
    xf(0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return puppy_ears_mono;
},
function(){
const hedge_maze_mono = (() => {
  // 生け垣の巨大迷路（1bit 12fps 48コマ）
  const S = 156, SRC = 68, PAD = 0, N = 48, K = S / SRC;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  // 8x8 組織的ディザ
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const xb = (i >> b) & 1, yb = (i >> (b + 3)) & 1;
      v = v * 4 + (((xb ^ yb) << 1) | yb);
    }
    THR[i] = (v + 0.5) / 64;
  }
  // 0:透明 1:黒 2:白
  let g = new Uint8Array(NN), box = [S, S, -1, -1], depth = 0;
  const pool = [];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, m) => ((a % m) + m) % m;
  function rnd(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < box[0]) box[0] = x0;
    if (y0 < box[1]) box[1] = y0;
    if (x1 > box[2]) box[2] = x1;
    if (y1 > box[3]) box[3] = y1;
  }
  function set(x, y, v) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = v === W ? 2 : v === B ? 1 : v > THR[((y & 7) << 3) | (x & 7)] ? 2 : 1;
    grow(x, y, x, y);
  }
  // fn(lx, ly, x, y) -> 明度 0..1 | W | B | null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? x1 : x0) - RX, dy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + dx * CA - dy * SA, Y = RY + TY + dx * SA + dy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(3, Math.floor((a + 0.5 + PAD) * K - 0.5)), xb = Math.min(S - 4, Math.ceil((e + 0.5 + PAD) * K - 0.5));
    const ya = Math.max(3, Math.floor((b + 0.5 + PAD) * K - 0.5)), yb = Math.min(S - 4, Math.ceil((f + 0.5 + PAD) * K - 0.5));
    const flat = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5) / K - 0.5 - PAD - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5) / K - 0.5 - PAD - RX - TX;
        const lx = RX + X * CA + Y * SA, ly = RY - X * SA + Y * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, x, y);
        if (v === null || v === undefined) continue;
        set(x, y, v);
      }
    }
  }
  // 楕円。[暗, 明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, nx, ny, x, y);
      if (typeof c === "number") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.15);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線。c(lx, ly, 進み 0..1, 左右 -1..1)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t, (py * ddx - px * ddy) / L / r, x, y) : c;
    });
  }
  // 画面上の太さ w ピクセルの線
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  // 下の絵との境目に黒い輪郭を付けて重ねる
  function part(fn, ow = 2) {
    const base = g, bb = box;
    const top = pool[depth] || (pool[depth] = new Uint8Array(NN));
    depth++;
    g = top; box = [S, S, -1, -1];
    fn();
    const b = box;
    g = base; box = bb;
    depth--;
    if (b[2] < 0) return;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!top[i] || !ow || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
        for (let dy = -ow; dy <= ow; dy++) {
          for (let dx = -ow; dx <= ow; dx++) {
            if (dx * dx + dy * dy > ow * ow + 1 - (ow > 1 ? 0 : 1)) continue;
            const j = i + dy * S + dx;
            if (base[j] && !top[j]) base[j] = 1;
          }
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    grow(b[0], b[1], b[2], b[3]);
  }
  // 十字のきらめき（r は設計単位の腕の長さ）
  function spark(cx, cy, r) {
    if (r <= 0) return;
    const X = Math.round((cx + 0.5 + PAD) * K - 0.5), Y = Math.round((cy + 0.5 + PAD) * K - 0.5), L = Math.round(r * K);
    part(() => {
      for (let i = -L; i <= L; i++) { set(X + i, Y, W); set(X, Y + i, W); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, W);
    });
  }
  const OUT = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  function flush() {
    out.fill(0);
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      if (!v) continue;
      out[i] = v === 2 ? WHITE : BLACK;
      if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) {
        for (let k = 0; k < OUT.length; k++) { const j = i + OUT[k]; if (!g[j]) out[j] = BLACK; }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const MAP = [
    "#############",
    "#.....#.....#",
    "#.###.#.###.#",
    "#.#.......#.#",
    "#.#.##.##.#.#",
    "#...#...#...#",
    "###.#...#.###",
    "#...#...#...#",
    "#.#.#####.#.#",
    "#.#.......#.#",
    "#.####.####.#",
    "#...........#",
    "######.######"
  ];
  const wall = (i, j) => j >= 0 && j < 13 && i >= 0 && i < 13 && MAP[j][i] === "#";
  const GX = i => 8 + i * 4, GY = j => 9 + j * 4;
  // 入口から中央の旗までの道順
  const route = [];
  {
    const start = [6, 12], goal = [6, 6];
    const prev = {}, q = [start];
    prev[start] = null;
    while (q.length) {
      const c = q.shift();
      for (const d of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
        const n = [c[0] + d[0], c[1] + d[1]];
        if (n[0] < 0 || n[0] > 12 || n[1] < 0 || n[1] > 12 || wall(n[0], n[1]) || n in prev) continue;
        prev[n] = c; q.push(n);
      }
    }
    for (let c = goal; c; c = prev[c]) route.unshift([GX(c[0]) + 1.5, GY(c[1]) + 0.5]);
  }
  function scene(t, p) {
    // 芝の土台
    part(() => {
      rect(6, 7, 56, 56, (x, y) => (rnd(x * 2, y * 2) > 0.95 ? 0.4 : 0.93));
      rect(6, 63, 56, 2, 0.35);
    });
    // 生け垣
    part(() => {
      for (let j = 0; j < 13; j++) for (let i = 0; i < 13; i++) {
        if (!wall(i, j)) continue;
        const x = GX(i), y = GY(j) - 3;
        rect(x, y, 4, 4, (lx, ly) => {
          const n = rnd(lx * 2.3, ly * 2.3);
          if (ly < y && !wall(i, j - 1)) return 1;
          return n > 0.8 ? 0.8 : n < 0.2 ? 0.1 : 0.42;
        });
        if (!wall(i, j + 1)) rect(x, y + 4, 4, 3, (lx, ly) => (ly < y + 4.3 ? B : rnd(lx * 2.3, ly * 2.3) > 0.82 ? 0.55 : 0.04));
      }
    });
    const at = s => {
      const i = Math.min(route.length - 2, Math.floor(s)), f = Math.min(1, s - i);
      return [route[i][0] + (route[i + 1][0] - route[i][0]) * f, route[i][1] + (route[i + 1][1] - route[i][1]) * f];
    };
    const s = Math.min(1, t / 40) * (route.length - 1);
    // たどった足あと
    for (let k = 10; k >= 1; k--) {
      const b = s - k * 0.45;
      if (b < 0) continue;
      const c = at(b);
      ell(c[0], c[1], k > 5 ? 0.8 : 1.1, k > 5 ? 0.8 : 1.1, B);
    }
    // 中央の旗
    const fy = GY(6);
    part(() => {
      rect(33, fy - 16, 2, 18, (x) => (x < 33.5 ? 1 : 0.6));
      shape(34.5, fy - 18, 47, fy - 3, (x, y) => {
        const i = x - 35;
        if (i < -0.5 || i > 11.5) return null;
        const w = Math.sin(p * 3 - i * 0.6);
        const d = y - (fy - 16 + i / 4 + w * i / 8);
        if (d < -0.5 || d > 7.5 - i / 2) return null;
        return w > 0 ? 0.34 : 0.1;
      });
      part(() => { ell(34, fy - 17, 2, 2, [0.5, 1.1]); });
    });
    // 光の点
    const c = at(s);
    part(() => {
      poly([[c[0], c[1] - 3], [c[0] + 1.1, c[1] - 1.1], [c[0] + 3, c[1]], [c[0] + 1.1, c[1] + 1.1], [c[0], c[1] + 3], [c[0] - 1.1, c[1] + 1.1], [c[0] - 3, c[1]], [c[0] - 1.1, c[1] - 1.1]], W);
    }, 3);
    if (t >= 40) spark(c[0], c[1], 2 + (t % 4 < 2 ? 3 : 1));
  }

  return function(frame = 0) {
    g.fill(0);
    box = [S, S, -1, -1];
    xf(0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hedge_maze_mono;
},
function(){
const pressure_washer_mono = (() => {
  // 高圧洗浄機（1bit 12fps 48コマ）
  const S = 156, SRC = 72, PAD = 2, N = 48, K = S / SRC;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  // 8x8 組織的ディザ
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const xb = (i >> b) & 1, yb = (i >> (b + 3)) & 1;
      v = v * 4 + (((xb ^ yb) << 1) | yb);
    }
    THR[i] = (v + 0.5) / 64;
  }
  // 0:透明 1:黒 2:白
  let g = new Uint8Array(NN), box = [S, S, -1, -1], depth = 0;
  const pool = [];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, m) => ((a % m) + m) % m;
  function rnd(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < box[0]) box[0] = x0;
    if (y0 < box[1]) box[1] = y0;
    if (x1 > box[2]) box[2] = x1;
    if (y1 > box[3]) box[3] = y1;
  }
  function set(x, y, v) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = v === W ? 2 : v === B ? 1 : v > THR[((y & 7) << 3) | (x & 7)] ? 2 : 1;
    grow(x, y, x, y);
  }
  // fn(lx, ly, x, y) -> 明度 0..1 | W | B | null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? x1 : x0) - RX, dy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + dx * CA - dy * SA, Y = RY + TY + dx * SA + dy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(3, Math.floor((a + 0.5 + PAD) * K - 0.5)), xb = Math.min(S - 4, Math.ceil((e + 0.5 + PAD) * K - 0.5));
    const ya = Math.max(3, Math.floor((b + 0.5 + PAD) * K - 0.5)), yb = Math.min(S - 4, Math.ceil((f + 0.5 + PAD) * K - 0.5));
    const flat = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5) / K - 0.5 - PAD - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5) / K - 0.5 - PAD - RX - TX;
        const lx = RX + X * CA + Y * SA, ly = RY - X * SA + Y * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, x, y);
        if (v === null || v === undefined) continue;
        set(x, y, v);
      }
    }
  }
  // 楕円。[暗, 明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, nx, ny, x, y);
      if (typeof c === "number") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.15);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線。c(lx, ly, 進み 0..1, 左右 -1..1)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t, (py * ddx - px * ddy) / L / r, x, y) : c;
    });
  }
  // 画面上の太さ w ピクセルの線
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  // 下の絵との境目に黒い輪郭を付けて重ねる
  function part(fn, ow = 2) {
    const base = g, bb = box;
    const top = pool[depth] || (pool[depth] = new Uint8Array(NN));
    depth++;
    g = top; box = [S, S, -1, -1];
    fn();
    const b = box;
    g = base; box = bb;
    depth--;
    if (b[2] < 0) return;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!top[i] || !ow || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
        for (let dy = -ow; dy <= ow; dy++) {
          for (let dx = -ow; dx <= ow; dx++) {
            if (dx * dx + dy * dy > ow * ow + 1 - (ow > 1 ? 0 : 1)) continue;
            const j = i + dy * S + dx;
            if (base[j] && !top[j]) base[j] = 1;
          }
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    grow(b[0], b[1], b[2], b[3]);
  }
  // 十字のきらめき（r は設計単位の腕の長さ）
  function spark(cx, cy, r) {
    if (r <= 0) return;
    const X = Math.round((cx + 0.5 + PAD) * K - 0.5), Y = Math.round((cy + 0.5 + PAD) * K - 0.5), L = Math.round(r * K);
    part(() => {
      for (let i = -L; i <= L; i++) { set(X + i, Y, W); set(X, Y + i, W); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, W);
    });
  }
  const OUT = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  function flush() {
    out.fill(0);
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      if (!v) continue;
      out[i] = v === 2 ? WHITE : BLACK;
      if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) {
        for (let k = 0; k < OUT.length; k++) { const j = i + OUT[k]; if (!g[j]) out[j] = BLACK; }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const jit = t % 4 < 2 ? 0 : 1;
    // 床タイル（左は汚れ、右はぴかぴか）
    part(() => {
      rect(30, 55, 34, 8, (x, y) => (mod(x - 38, 8) < 0.8 ? 0.2 : y < 57 ? 1 : 0.8));
      [[32, 57, 3.4], [37, 59, 2.2], [34, 61, 4], [42, 57, 2.2], [41, 61, 2.2]].forEach(d => {
        ell(d[0], d[1], d[2], d[2] * 0.6, (x, y) => (rnd(x * 2, y * 2) > 0.6 ? 0.45 : 0.12));
      });
      line(50, 56.5, 54, 60.5, W, 2); line(59, 56.5, 62, 59.5, W, 2);
    });
    // 持ち手
    part(() => {
      seg(8, 34, 8, 17 + jit, 1.7, 1.7, 0.4); seg(22, 34, 22, 17 + jit, 1.7, 1.7, 0.25);
      seg(8, 17 + jit, 22, 17 + jit, 2.1, 2.1, 0.45);
      line(10, 16 + jit, 20, 16 + jit, W, 2);
    });
    // 本体
    part(() => {
      poly([[8, 29 + jit], [22, 29 + jit], [27, 37 + jit], [27, 55], [4, 55], [4, 35 + jit]], (x, y) => (x < 8 ? 1 : x > 22 ? 0.58 : y < 33 ? 0.97 : 0.82));
      line(5.5, 36 + jit, 5.5, 52, W, 2);
    });
    part(() => {
      rect(8, 39 + jit, 15, 12, 0.1);
      for (let k = 0; k < 4; k++) line(10, 44 + k * 2 + jit, 20, 44 + k * 2 + jit, 0.8, 1.6);
      part(() => { rect(10, 40 + jit, 3, 2.4, t % 12 < 6 ? W : 0.35); }, 1);
    });
    part(() => { ell(15.5, 34 + jit, 4, 3, [0.05, 0.7]); });
    // 車輪
    [8, 24].forEach(x => part(() => {
      ell(x, 57, 6, 6, [0.0, 0.28]);
      part(() => { ell(x, 57, 2.6, 2.6, [0.55, 1.1]); }, 1);
      line(x - 4, 54.5, x - 2, 52.6, W, 1.5);
    }));
    // ホース
    const hose = [[26, 45], [32, 46], [34, 40], [30, 32], [28, 23], [31, 17], [36, 17]];
    part(() => {
      curve(hose, 1.8, 1.8, 0.22);
      curve(hose.map(q => [q[0], q[1] - 0.7]), 0.4, 0.4, W);
    });
    // 噴射銃
    const gx = jit;
    part(() => {
      seg(38 + gx, 18, 36 + gx, 26, 2.8, 2.4, 0.16);
      seg(42 + gx, 19, 41 + gx, 23, 0.9, 0.9, 0.6);
      part(() => { poly([[33 + gx, 13], [46 + gx, 14], [47 + gx, 20], [35 + gx, 19]], (x, y) => (y < 16 ? 0.95 : 0.6)); });
      line(34 + gx, 14.5, 44 + gx, 15.3, W, 2);
    });
    part(() => {
      seg(46 + gx, 17, 55 + gx, 27, 1.6, 1.6, (x, y, u, v) => (v < 0 ? 1 : 0.55));
      seg(54 + gx, 26, 57 + gx, 29, 2.7, 2.7, 0.15);
    });
    // 扇の水流
    const nx = 57 + gx, ny = 31;
    part(() => {
      for (let i = 0; i < 6; i++) {
        const ex = 39 + i * 4.8, ey = 55;
        const len = Math.hypot(ex - nx, ey - ny);
        for (let k = -12; k < len; k += 9) {
          const a = Math.max(0, k + mod(t * 2 - i * 5, 9)), b = Math.min(len, a + 5.5);
          if (b <= a) continue;
          seg(nx + (ex - nx) * a / len, ny + (ey - ny) * a / len, nx + (ex - nx) * b / len, ny + (ey - ny) * b / len,
            0.35 + a / len * 0.6, 0.35 + b / len * 0.6, i % 2 ? 0.8 : W);
        }
      }
    }, 1);
    // 着水のしぶき
    for (let i = 0; i < 12; i++) {
      const k = ((t + i * 5) % 12) / 12;
      const dir = i % 2 ? 1 : -1;
      const x = 52 + dir * (4 + k * 8) + (i % 3) * 2 - 4, y = 55 - Math.sin(k * Math.PI) * (4 + i % 4);
      part(() => { ell(x, y, i % 3 ? 0.8 : 1.2, i % 3 ? 0.8 : 1.2, W); }, 1);
    }
    if (t % 24 < 10) spark(58, 50, t % 24 < 5 ? 3 : 2);
    if ((t + 12) % 24 < 10) spark(61, 44, 2);
  }

  return function(frame = 0) {
    g.fill(0);
    box = [S, S, -1, -1];
    xf(0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return pressure_washer_mono;
},
function(){
const mix_juice_mono = (() => {
  // 喫茶店のミックスジュース（1bit 12fps 48コマ）
  const S = 156, SRC = 68, PAD = 0, N = 48, K = S / SRC;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  // 8x8 組織的ディザ
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const xb = (i >> b) & 1, yb = (i >> (b + 3)) & 1;
      v = v * 4 + (((xb ^ yb) << 1) | yb);
    }
    THR[i] = (v + 0.5) / 64;
  }
  // 0:透明 1:黒 2:白
  let g = new Uint8Array(NN), box = [S, S, -1, -1], depth = 0;
  const pool = [];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, m) => ((a % m) + m) % m;
  function rnd(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < box[0]) box[0] = x0;
    if (y0 < box[1]) box[1] = y0;
    if (x1 > box[2]) box[2] = x1;
    if (y1 > box[3]) box[3] = y1;
  }
  function set(x, y, v) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = v === W ? 2 : v === B ? 1 : v > THR[((y & 7) << 3) | (x & 7)] ? 2 : 1;
    grow(x, y, x, y);
  }
  // fn(lx, ly, x, y) -> 明度 0..1 | W | B | null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? x1 : x0) - RX, dy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + dx * CA - dy * SA, Y = RY + TY + dx * SA + dy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(3, Math.floor((a + 0.5 + PAD) * K - 0.5)), xb = Math.min(S - 4, Math.ceil((e + 0.5 + PAD) * K - 0.5));
    const ya = Math.max(3, Math.floor((b + 0.5 + PAD) * K - 0.5)), yb = Math.min(S - 4, Math.ceil((f + 0.5 + PAD) * K - 0.5));
    const flat = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5) / K - 0.5 - PAD - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5) / K - 0.5 - PAD - RX - TX;
        const lx = RX + X * CA + Y * SA, ly = RY - X * SA + Y * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, x, y);
        if (v === null || v === undefined) continue;
        set(x, y, v);
      }
    }
  }
  // 楕円。[暗, 明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, nx, ny, x, y);
      if (typeof c === "number") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.15);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線。c(lx, ly, 進み 0..1, 左右 -1..1)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t, (py * ddx - px * ddy) / L / r, x, y) : c;
    });
  }
  // 画面上の太さ w ピクセルの線
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  // 下の絵との境目に黒い輪郭を付けて重ねる
  function part(fn, ow = 2) {
    const base = g, bb = box;
    const top = pool[depth] || (pool[depth] = new Uint8Array(NN));
    depth++;
    g = top; box = [S, S, -1, -1];
    fn();
    const b = box;
    g = base; box = bb;
    depth--;
    if (b[2] < 0) return;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!top[i] || !ow || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
        for (let dy = -ow; dy <= ow; dy++) {
          for (let dx = -ow; dx <= ow; dx++) {
            if (dx * dx + dy * dy > ow * ow + 1 - (ow > 1 ? 0 : 1)) continue;
            const j = i + dy * S + dx;
            if (base[j] && !top[j]) base[j] = 1;
          }
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    grow(b[0], b[1], b[2], b[3]);
  }
  // 十字のきらめき（r は設計単位の腕の長さ）
  function spark(cx, cy, r) {
    if (r <= 0) return;
    const X = Math.round((cx + 0.5 + PAD) * K - 0.5), Y = Math.round((cy + 0.5 + PAD) * K - 0.5), L = Math.round(r * K);
    part(() => {
      for (let i = -L; i <= L; i++) { set(X + i, Y, W); set(X, Y + i, W); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, W);
    });
  }
  const OUT = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  function flush() {
    out.fill(0);
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      if (!v) continue;
      out[i] = v === 2 ? WHITE : BLACK;
      if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) {
        for (let k = 0; k < OUT.length; k++) { const j = i + OUT[k]; if (!g[j]) out[j] = BLACK; }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const sw = Math.sin(p) * 2;
    // コースター
    part(() => {
      ell(34, 58, 22, 5.5, 0.22);
      part(() => {
        ell(34, 56.5, 22, 5, (x, y, nx, ny) => (nx * nx + ny * ny > 0.66 ? 0.5 : mod(x, 4) < 1 ? 0.45 : 0.72));
      }, 1);
    });
    // 脚と底
    part(() => {
      ell(34, 55, 11, 3, [0.6, 1.15]);
      part(() => { rect(31, 48, 7, 7, (x) => (x < 33 ? 1 : x < 36 ? 0.85 : 0.45)); }, 1);
    });
    // 曲がるストロー
    part(() => {
      const stripe = (x, y) => (mod(x * 0.9 - y * 0.7, 4.6) < 2 ? 0.1 : 1);
      seg(36, 34, 45 + sw * 0.5, 14, 1.8, 1.8, stripe);
      seg(45 + sw * 0.5, 14, 55 + sw, 9, 1.8, 1.8, stripe);
      line(44 + sw * 0.5, 12.6, 46.6 + sw * 0.5, 15, B, 1.6);
    });
    // グラスと果汁
    part(() => {
      poly([[15, 22], [53, 22], [52, 34], [47, 43], [40, 49], [28, 49], [21, 43], [16, 34]], (x, y) => {
        const wave = Math.sin(x * 0.35 + p * 2) * 0.8;
        if (y < 25 + wave) return 0.97;
        if (x < 19) return 0.96;
        if (x > 47) return 0.45;
        if (y > 43) return 0.55;
        return clamp(0.86 - (x - 19) * 0.008 - (y - 25) * 0.008);
      });
      line(17.5, 27, 19.5, 38, W, 3); line(22, 41, 24, 43, W, 2.4); line(50, 27, 49, 34, W, 1.6);
      for (let i = 0; i < 9; i++) {
        const y = 46 - mod(i * 7 + t * 0.5, 18), x = 23 + (i * 11) % 23;
        ell(x, y, 1, 1, (lx, ly, nx, ny) => (nx * nx + ny * ny > 0.3 ? W : 0.4));
      }
    });
    // 泡
    part(() => {
      for (let i = 0; i < 7; i++) {
        const r = 4 + Math.max(0, Math.sin(p * 2 + i * 1.7)) * 1.3 + (i % 2) * 0.6;
        part(() => { ell(19 + i * 5, 23 - (i % 2), r, r * 0.85, [0.72, 1.15]); }, 1);
      }
      rect(17, 23, 35, 4, (x, y) => (y > 25.6 ? 0.82 : 0.97));
      [[23, 25], [31, 24], [40, 25.6], [46, 24]].forEach(d => ell(d[0], d[1], 0.8, 0.8, 0.2));
    });
    // 手前のストロー
    part(() => { seg(38, 23, 40, 18, 1.8, 1.8, (x, y) => (mod(x * 0.9 - y * 0.7, 4.6) < 2 ? 0.1 : 1)); }, 1);
    // ふくらんではじける泡
    [[25, 17, 0], [33, 15, 16], [29, 19, 32]].forEach(b => {
      const k = (t + b[2]) % 24;
      const r = 1 + k / 8;
      if (k < 19) part(() => { ell(b[0], b[1] - k / 6, r + 0.4, r + 0.4, [0.7, 1.15]); }, 1);
      else spark(b[0], b[1] - 3, 2);
    });
    // 果物の切れ端（オレンジとバナナ）
    part(() => {
      ell(15, 20, 9, 9, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 0.8) return 0.34;
        if (d > 0.66) return W;
        const a = Math.atan2(ny, nx);
        return d < 0.14 || Math.abs(mod(a * 4 / Math.PI, 1) - 0.5) > 0.4 ? W : 0.64;
      });
    });
    part(() => {
      ell(53, 24, 6, 5.5, [0.65, 1.1]);
      [[51.5, 23], [54.8, 24.6], [52.4, 26.2]].forEach(d => ell(d[0], d[1], 0.8, 0.8, B));
    });
    // 水滴
    part(() => {
      ell(20, 31 + (t % 24) / 3, 0.8, 1.2, W);
      ell(47, 29 + ((t + 12) % 24) / 3, 0.8, 1.2, W);
    }, 1);
  }

  return function(frame = 0) {
    g.fill(0);
    box = [S, S, -1, -1];
    xf(0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return mix_juice_mono;
},
function(){
const balloon_arch_mono = (() => {
  // バルーンアーチ（1bit 12fps 48コマ）
  const S = 156, SRC = 72, PAD = 2, N = 48, K = S / SRC;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  // 8x8 組織的ディザ
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const xb = (i >> b) & 1, yb = (i >> (b + 3)) & 1;
      v = v * 4 + (((xb ^ yb) << 1) | yb);
    }
    THR[i] = (v + 0.5) / 64;
  }
  // 0:透明 1:黒 2:白
  let g = new Uint8Array(NN), box = [S, S, -1, -1], depth = 0;
  const pool = [];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, m) => ((a % m) + m) % m;
  function rnd(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < box[0]) box[0] = x0;
    if (y0 < box[1]) box[1] = y0;
    if (x1 > box[2]) box[2] = x1;
    if (y1 > box[3]) box[3] = y1;
  }
  function set(x, y, v) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = v === W ? 2 : v === B ? 1 : v > THR[((y & 7) << 3) | (x & 7)] ? 2 : 1;
    grow(x, y, x, y);
  }
  // fn(lx, ly, x, y) -> 明度 0..1 | W | B | null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? x1 : x0) - RX, dy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + dx * CA - dy * SA, Y = RY + TY + dx * SA + dy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(3, Math.floor((a + 0.5 + PAD) * K - 0.5)), xb = Math.min(S - 4, Math.ceil((e + 0.5 + PAD) * K - 0.5));
    const ya = Math.max(3, Math.floor((b + 0.5 + PAD) * K - 0.5)), yb = Math.min(S - 4, Math.ceil((f + 0.5 + PAD) * K - 0.5));
    const flat = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5) / K - 0.5 - PAD - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5) / K - 0.5 - PAD - RX - TX;
        const lx = RX + X * CA + Y * SA, ly = RY - X * SA + Y * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, x, y);
        if (v === null || v === undefined) continue;
        set(x, y, v);
      }
    }
  }
  // 楕円。[暗, 明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, nx, ny, x, y);
      if (typeof c === "number") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.15);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線。c(lx, ly, 進み 0..1, 左右 -1..1)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t, (py * ddx - px * ddy) / L / r, x, y) : c;
    });
  }
  // 画面上の太さ w ピクセルの線
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  // 下の絵との境目に黒い輪郭を付けて重ねる
  function part(fn, ow = 2) {
    const base = g, bb = box;
    const top = pool[depth] || (pool[depth] = new Uint8Array(NN));
    depth++;
    g = top; box = [S, S, -1, -1];
    fn();
    const b = box;
    g = base; box = bb;
    depth--;
    if (b[2] < 0) return;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!top[i] || !ow || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
        for (let dy = -ow; dy <= ow; dy++) {
          for (let dx = -ow; dx <= ow; dx++) {
            if (dx * dx + dy * dy > ow * ow + 1 - (ow > 1 ? 0 : 1)) continue;
            const j = i + dy * S + dx;
            if (base[j] && !top[j]) base[j] = 1;
          }
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    grow(b[0], b[1], b[2], b[3]);
  }
  // 十字のきらめき（r は設計単位の腕の長さ）
  function spark(cx, cy, r) {
    if (r <= 0) return;
    const X = Math.round((cx + 0.5 + PAD) * K - 0.5), Y = Math.round((cy + 0.5 + PAD) * K - 0.5), L = Math.round(r * K);
    part(() => {
      for (let i = -L; i <= L; i++) { set(X + i, Y, W); set(X, Y + i, W); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, W);
    });
  }
  const OUT = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  function flush() {
    out.fill(0);
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      if (!v) continue;
      out[i] = v === 2 ? WHITE : BLACK;
      if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) {
        for (let k = 0; k < OUT.length; k++) { const j = i + OUT[k]; if (!g[j]) out[j] = BLACK; }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    // 色違いは明度と模様で区別（桃=淡い網点 / 水色=濃い網点 / 金=白に斜め縞）
    const balloon = (x, y, r, c) => {
      part(() => {
        ell(x, y, r, r * 1.07, (lx, ly, nx, ny) => {
          const v = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.35) / 1.15);
          if (c === 0) return 0.45 + v * 0.45;
          if (c === 1) return 0.06 + v * 0.42;
          return mod(nx + ny * 0.6, 0.55) < 0.14 && v < 0.85 ? 0.2 : 0.82 + v * 0.35;
        });
        ell(x - r * 0.4, y - r * 0.48, r * 0.2, r * 0.25, W);
      });
    };
    // 土台
    [11, 57].forEach(x => part(() => {
      poly([[x - 6, 58], [x + 6, 58], [x + 5, 63], [x - 5, 63]], (xx) => (xx < x - 1 ? 0.95 : xx < x + 2 ? 0.7 : 0.4));
      part(() => { rect(x - 6, 57, 13, 2, W); }, 1);
    }));
    // 弓形の風船
    [0, 14, 1, 13, 2, 12, 3, 11, 4, 10, 5, 9, 6, 8, 7].forEach(i => {
      const a = Math.PI + i * Math.PI / 14;
      const bx = 34 + Math.cos(a) * 23, by = 36 + Math.sin(a) * 25;
      const o = Math.sin(p * 2 + i * 0.9);
      const yy = i === 0 || i === 14 ? 49 : by;
      balloon(bx + Math.cos(a) * (i % 2 ? 2 : -1), yy + o + (i % 2 ? -1 : 1), 6.2, i % 3);
    });
    // 脚の風船
    [[11, 53, 1, 1], [57, 53, 0, 4], [13, 43, 2, 2], [55, 43, 1, 3]].forEach(b => balloon(b[0], b[1] + Math.sin(p * 2 + b[3]), 5, b[2]));
    // 小さな風船
    [[18, 26, 2, 0], [50, 26, 0, 2], [28, 16, 0, 4], [41, 15, 1, 5], [11, 35, 0, 1], [57, 35, 2, 3]].forEach(b => balloon(b[0] + (b[0] < 34 ? 2 : -2), b[1] + 2 + Math.sin(p * 2 + b[3] * 1.3), 3, b[2]));
    // 紙吹雪
    for (let i = 0; i < 22; i++) {
      const y = 6 + ((i * 29) % 52 + t * 52 / N) % 52;
      const x = 6 + (i * 37) % 56 + Math.sin(p * 2 + i) * 2;
      const flip = (Math.floor(t / 4) + i) % 3;
      const dx = flip === 1 ? 0 : 1.1, dy = flip === 0 ? 0 : 1.1;
      part(() => { line(x, y, x + dx, y + dy, i % 4 === 3 ? 0.5 : W, 3); }, 1);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    box = [S, S, -1, -1];
    xf(0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return balloon_arch_mono;
},
function(){
const luge_sled_mono = (() => {
  // リュージュ（1bit 12fps 48コマ）
  const S = 156, SRC = 72, PAD = 2, N = 48, K = S / SRC;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  // 8x8 組織的ディザ
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const xb = (i >> b) & 1, yb = (i >> (b + 3)) & 1;
      v = v * 4 + (((xb ^ yb) << 1) | yb);
    }
    THR[i] = (v + 0.5) / 64;
  }
  // 0:透明 1:黒 2:白
  let g = new Uint8Array(NN), box = [S, S, -1, -1], depth = 0;
  const pool = [];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, m) => ((a % m) + m) % m;
  function rnd(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < box[0]) box[0] = x0;
    if (y0 < box[1]) box[1] = y0;
    if (x1 > box[2]) box[2] = x1;
    if (y1 > box[3]) box[3] = y1;
  }
  function set(x, y, v) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = v === W ? 2 : v === B ? 1 : v > THR[((y & 7) << 3) | (x & 7)] ? 2 : 1;
    grow(x, y, x, y);
  }
  // fn(lx, ly, x, y) -> 明度 0..1 | W | B | null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? x1 : x0) - RX, dy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + dx * CA - dy * SA, Y = RY + TY + dx * SA + dy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(3, Math.floor((a + 0.5 + PAD) * K - 0.5)), xb = Math.min(S - 4, Math.ceil((e + 0.5 + PAD) * K - 0.5));
    const ya = Math.max(3, Math.floor((b + 0.5 + PAD) * K - 0.5)), yb = Math.min(S - 4, Math.ceil((f + 0.5 + PAD) * K - 0.5));
    const flat = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5) / K - 0.5 - PAD - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5) / K - 0.5 - PAD - RX - TX;
        const lx = RX + X * CA + Y * SA, ly = RY - X * SA + Y * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, x, y);
        if (v === null || v === undefined) continue;
        set(x, y, v);
      }
    }
  }
  // 楕円。[暗, 明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, nx, ny, x, y);
      if (typeof c === "number") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.15);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線。c(lx, ly, 進み 0..1, 左右 -1..1)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t, (py * ddx - px * ddy) / L / r, x, y) : c;
    });
  }
  // 画面上の太さ w ピクセルの線
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  // 下の絵との境目に黒い輪郭を付けて重ねる
  function part(fn, ow = 2) {
    const base = g, bb = box;
    const top = pool[depth] || (pool[depth] = new Uint8Array(NN));
    depth++;
    g = top; box = [S, S, -1, -1];
    fn();
    const b = box;
    g = base; box = bb;
    depth--;
    if (b[2] < 0) return;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!top[i] || !ow || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
        for (let dy = -ow; dy <= ow; dy++) {
          for (let dx = -ow; dx <= ow; dx++) {
            if (dx * dx + dy * dy > ow * ow + 1 - (ow > 1 ? 0 : 1)) continue;
            const j = i + dy * S + dx;
            if (base[j] && !top[j]) base[j] = 1;
          }
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    grow(b[0], b[1], b[2], b[3]);
  }
  // 十字のきらめき（r は設計単位の腕の長さ）
  function spark(cx, cy, r) {
    if (r <= 0) return;
    const X = Math.round((cx + 0.5 + PAD) * K - 0.5), Y = Math.round((cy + 0.5 + PAD) * K - 0.5), L = Math.round(r * K);
    part(() => {
      for (let i = -L; i <= L; i++) { set(X + i, Y, W); set(X, Y + i, W); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, W);
    });
  }
  const OUT = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  function flush() {
    out.fill(0);
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      if (!v) continue;
      out[i] = v === 2 ? WHITE : BLACK;
      if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) {
        for (let k = 0; k < OUT.length; k++) { const j = i + OUT[k]; if (!g[j]) out[j] = BLACK; }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const lean = Math.sin(p) * 0.09;
    const bob = t % 6 < 3 ? 0 : 1;
    const flow = t * 4;
    // 氷の溝
    part(() => {
      poly([[5, 38], [18, 45], [34, 48], [50, 47], [63, 41], [63, 58], [52, 63], [16, 63], [5, 56]], (x, y) => {
        const d = y - (48 - Math.pow((x - 36) / 31, 2) * 11);
        if (d < 2) return 1;
        const s = mod(x - flow + y * 2, 16);
        if (d < 8) return s < 5 && mod(y, 3) < 1 ? 1 : d < 5 ? 0.82 : 0.68;
        if (d < 12) return s < 3 && mod(y, 2) < 1 ? 0.8 : 0.45;
        return 0.24;
      });
    });
    // そりと選手
    xf(lean, 36, 46, 0, bob);
    part(() => {
      seg(16, 49, 54, 49, 1.4, 1.4, W);
      seg(16, 49, 10, 44, 1.4, 0.9, W);
      rect(22, 45, 3, 4, 0.3); rect(44, 45, 3, 4, 0.3);
    });
    part(() => {
      poly([[15, 41], [52, 41], [55, 44], [52, 46], [18, 46]], (x, y) => (y < 43 ? 0.42 : 0.12));
      line(17, 41.4, 51, 41.4, W, 2);
    });
    // 脚
    part(() => {
      seg(34, 37, 23, 37, 4.4, 3.4, (x, y, u, v) => 0.3 - v * 0.18);
      seg(23, 37, 13, 36, 3.4, 2.6, (x, y, u, v) => 0.3 - v * 0.18);
      line(32, 34, 15, 34, W, 1.8);
    });
    part(() => { poly([[9, 30], [14, 32], [15, 39], [10, 39]], W); rect(9, 35, 5, 2, 0.25); });
    // 胴
    part(() => {
      seg(33, 37, 46, 33, 5, 5.6, (x, y, u, v) => 0.34 - v * 0.2);
      line(32, 33.2, 45, 29.2, W, 1.8); line(33, 36.6, 45, 33.6, W, 3);
    });
    // 腕
    part(() => {
      seg(45, 34, 39, 41, 2.8, 2.2, 0.55);
      part(() => { ell(38, 41.5, 2.4, 2, [0.05, 0.7]); }, 1);
    });
    // ヘルメット
    part(() => {
      ell(52, 27, 9, 8.5, [0.4, 1.1]);
      line(46, 21.5, 58, 23.5, B, 4); line(45, 23.8, 56, 25.4, W, 1.6);
    });
    part(() => {
      poly([[43, 25], [50, 24], [52, 29], [44, 31]], 0.06);
      line(44.5, 26.4, 49, 25.4, W, 2.4); line(45, 28.6, 46.5, 28.4, W, 1.6);
    });
    part(() => { ell(46, 33, 3, 2, 0.95); line(45, 33.4, 47, 33, B, 1.4); });
    xf(0);
    // 手前の氷の縁
    part(() => {
      poly([[5, 53], [20, 57], [48, 57], [63, 52], [63, 58], [52, 63], [16, 63], [5, 58]], (x, y) => (y > 60 ? 0.55 : mod(x - flow, 12) < 2 ? 1 : 0.86));
    });
    // 氷片と速度線
    for (let i = 0; i < 12; i++) {
      const k = ((t + i * 2) % 12) / 12;
      const x = 51 + k * 11 + (i % 3), y = 50 - Math.sin(k * 2.6) * (3 + (i % 5) * 2);
      const r = i % 2 ? 1.4 : 0.9;
      part(() => { poly([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], W); }, 1);
    }
    [[58, 20, 0], [56, 14, 5], [46, 10, 9], [61, 32, 3], [30, 20, 7]].forEach(l => {
      const o = (t * 2 + l[2]) % 12;
      part(() => { seg(l[0] - 7 + o / 2, l[1], l[0] + o / 2, l[1], 0.35, 0.7, W); }, 1);
    });
  }

  return function(frame = 0) {
    g.fill(0);
    box = [S, S, -1, -1];
    xf(0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return luge_sled_mono;
},
function(){
const ittan_momen_mono = (() => {
  // 一反木綿（1bit 12fps 48コマ）
  const S = 156, SRC = 68, PAD = 0, N = 48, K = S / SRC;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  // 8x8 組織的ディザ
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const xb = (i >> b) & 1, yb = (i >> (b + 3)) & 1;
      v = v * 4 + (((xb ^ yb) << 1) | yb);
    }
    THR[i] = (v + 0.5) / 64;
  }
  // 0:透明 1:黒 2:白
  let g = new Uint8Array(NN), box = [S, S, -1, -1], depth = 0;
  const pool = [];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, m) => ((a % m) + m) % m;
  function rnd(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < box[0]) box[0] = x0;
    if (y0 < box[1]) box[1] = y0;
    if (x1 > box[2]) box[2] = x1;
    if (y1 > box[3]) box[3] = y1;
  }
  function set(x, y, v) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = v === W ? 2 : v === B ? 1 : v > THR[((y & 7) << 3) | (x & 7)] ? 2 : 1;
    grow(x, y, x, y);
  }
  // fn(lx, ly, x, y) -> 明度 0..1 | W | B | null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? x1 : x0) - RX, dy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + dx * CA - dy * SA, Y = RY + TY + dx * SA + dy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(3, Math.floor((a + 0.5 + PAD) * K - 0.5)), xb = Math.min(S - 4, Math.ceil((e + 0.5 + PAD) * K - 0.5));
    const ya = Math.max(3, Math.floor((b + 0.5 + PAD) * K - 0.5)), yb = Math.min(S - 4, Math.ceil((f + 0.5 + PAD) * K - 0.5));
    const flat = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5) / K - 0.5 - PAD - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5) / K - 0.5 - PAD - RX - TX;
        const lx = RX + X * CA + Y * SA, ly = RY - X * SA + Y * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, x, y);
        if (v === null || v === undefined) continue;
        set(x, y, v);
      }
    }
  }
  // 楕円。[暗, 明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, nx, ny, x, y);
      if (typeof c === "number") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.15);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線。c(lx, ly, 進み 0..1, 左右 -1..1)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t, (py * ddx - px * ddy) / L / r, x, y) : c;
    });
  }
  // 画面上の太さ w ピクセルの線
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  // 下の絵との境目に黒い輪郭を付けて重ねる
  function part(fn, ow = 2) {
    const base = g, bb = box;
    const top = pool[depth] || (pool[depth] = new Uint8Array(NN));
    depth++;
    g = top; box = [S, S, -1, -1];
    fn();
    const b = box;
    g = base; box = bb;
    depth--;
    if (b[2] < 0) return;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!top[i] || !ow || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
        for (let dy = -ow; dy <= ow; dy++) {
          for (let dx = -ow; dx <= ow; dx++) {
            if (dx * dx + dy * dy > ow * ow + 1 - (ow > 1 ? 0 : 1)) continue;
            const j = i + dy * S + dx;
            if (base[j] && !top[j]) base[j] = 1;
          }
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    grow(b[0], b[1], b[2], b[3]);
  }
  // 十字のきらめき（r は設計単位の腕の長さ）
  function spark(cx, cy, r) {
    if (r <= 0) return;
    const X = Math.round((cx + 0.5 + PAD) * K - 0.5), Y = Math.round((cy + 0.5 + PAD) * K - 0.5), L = Math.round(r * K);
    part(() => {
      for (let i = -L; i <= L; i++) { set(X + i, Y, W); set(X, Y + i, W); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, W);
    });
  }
  const OUT = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  function flush() {
    out.fill(0);
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      if (!v) continue;
      out[i] = v === 2 ? WHITE : BLACK;
      if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) {
        for (let k = 0; k < OUT.length; k++) { const j = i + OUT[k]; if (!g[j]) out[j] = BLACK; }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const mid = x => 32 + Math.sin(x * 0.17 - p * 2) * (2 + Math.max(0, x - 14) * 0.13);
    const slope = x => Math.cos(x * 0.17 - p * 2);
    const half = x => (x < 26 ? 10 : 10 - (x - 26) * 0.14);
    const hb = Math.sin(p * 2) * 1.5;
    // 尾の丸まり
    const tx = 55, ty = mid(55);
    part(() => {
      const spin = Math.sin(p * 2) * 0.5;
      for (let k = 0; k <= 40; k++) {
        const u = k / 40;
        const a = Math.PI / 2 - u * (Math.PI * 1.55 + spin);
        const r = 8 - u * 4.6;
        ell(tx + Math.cos(a) * r, ty - 4 + Math.sin(a) * r, 3.4 - u * 1.6, 3.4 - u * 1.6, u < 0.35 ? 0.96 : u < 0.7 ? 0.7 : 1);
      }
    });
    // 奥の手
    part(() => {
      seg(24, mid(24) - 6, 29, mid(24) - 14 + hb, 2.6, 1.8, 0.72);
      ell(30, mid(24) - 15 + hb, 2.8, 2.8, 0.75);
    });
    // 布の本体
    part(() => {
      shape(5.5, 14, 56.5, 52, (x, y) => {
        const h = half(x) * (x < 14 ? Math.sqrt(Math.max(0.1, 1 - Math.pow((14 - x) / 8.6, 2))) : 1);
        const v = (y - mid(x)) / h;
        if (v < -1 || v > 1) return null;
        const s = x < 20 ? 0.6 : slope(x);
        if (v > 0.6) return s > -0.35 ? 0.72 : 0.42;
        if (v < -0.7) return 1;
        return clamp(0.86 + s * 0.3, 0.6, 1.05);
      });
      for (let k = 0; k < 2; k++) {
        const pts = [];
        for (let x = 24 + k * 6; x <= 50; x += 4) pts.push([x, mid(x) + (k ? -3 : 3)]);
        curve(pts, 0.55, 0.3, 0.3);
      }
    });
    // 目
    const ey = mid(16) - 3;
    const blink = t > 30 && t < 34;
    [13, 23].forEach(x => {
      if (blink) { line(x - 2.4, ey, x + 2.4, ey, B, 3); return; }
      ell(x, ey, 3, 3.8, B);
      ell(x - 0.6, ey - 1.4, 1.1, 1.2, W); ell(x + 1.1, ey + 1.8, 0.55, 0.55, W);
    });
    for (let k = 0; k < 3; k++) {
      line(8.6 + k * 1.5, ey + 7.2, 9.6 + k * 1.5, ey + 5.4, B, 1.3);
      line(24.4 + k * 1.5, ey + 7.2, 25.4 + k * 1.5, ey + 5.4, B, 1.3);
    }
    curve([[16, ey + 5], [18, ey + 6.4], [20, ey + 5]], 0.55, 0.55, B);
    // 手前の手
    part(() => {
      seg(27, mid(27) + 3, 34, mid(27) + 13 - hb, 2.8, 2, 0.96);
      ell(35, mid(27) + 14 - hb, 3.2, 3, [0.65, 1.15]);
      line(36.8, mid(27) + 15 - hb, 37.6, mid(27) + 17 - hb, B, 1.3);
      line(34, mid(27) + 15.6 - hb, 34.2, mid(27) + 17.4 - hb, B, 1.3);
    });
    // 風
    [[6, 13, 0], [30, 9, 11], [10, 54, 19], [38, 56, 5]].forEach(w => {
      const o = (t + w[2]) % 24;
      if (o > 18) return;
      const pts = [];
      for (let k = 0; k <= 7; k++) pts.push([w[0] + o + k, w[1] + Math.sin((k + o) * 0.6)]);
      part(() => { curve(pts, 0.35, 0.65, W); }, 1);
    });
  }

  return function(frame = 0) {
    g.fill(0);
    box = [S, S, -1, -1];
    xf(0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ittan_momen_mono;
},
function(){
const sombrero_mono = (() => {
  // ソンブレロ（1bit 12fps 48コマ）
  const S = 156, SRC = 72, PAD = 2, N = 48, K = S / SRC;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  // 8x8 組織的ディザ
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const xb = (i >> b) & 1, yb = (i >> (b + 3)) & 1;
      v = v * 4 + (((xb ^ yb) << 1) | yb);
    }
    THR[i] = (v + 0.5) / 64;
  }
  // 0:透明 1:黒 2:白
  let g = new Uint8Array(NN), box = [S, S, -1, -1], depth = 0;
  const pool = [];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, m) => ((a % m) + m) % m;
  function rnd(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < box[0]) box[0] = x0;
    if (y0 < box[1]) box[1] = y0;
    if (x1 > box[2]) box[2] = x1;
    if (y1 > box[3]) box[3] = y1;
  }
  function set(x, y, v) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = v === W ? 2 : v === B ? 1 : v > THR[((y & 7) << 3) | (x & 7)] ? 2 : 1;
    grow(x, y, x, y);
  }
  // fn(lx, ly, x, y) -> 明度 0..1 | W | B | null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? x1 : x0) - RX, dy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + dx * CA - dy * SA, Y = RY + TY + dx * SA + dy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(3, Math.floor((a + 0.5 + PAD) * K - 0.5)), xb = Math.min(S - 4, Math.ceil((e + 0.5 + PAD) * K - 0.5));
    const ya = Math.max(3, Math.floor((b + 0.5 + PAD) * K - 0.5)), yb = Math.min(S - 4, Math.ceil((f + 0.5 + PAD) * K - 0.5));
    const flat = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5) / K - 0.5 - PAD - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5) / K - 0.5 - PAD - RX - TX;
        const lx = RX + X * CA + Y * SA, ly = RY - X * SA + Y * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, x, y);
        if (v === null || v === undefined) continue;
        set(x, y, v);
      }
    }
  }
  // 楕円。[暗, 明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, nx, ny, x, y);
      if (typeof c === "number") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.15);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線。c(lx, ly, 進み 0..1, 左右 -1..1)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t, (py * ddx - px * ddy) / L / r, x, y) : c;
    });
  }
  // 画面上の太さ w ピクセルの線
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  // 下の絵との境目に黒い輪郭を付けて重ねる
  function part(fn, ow = 2) {
    const base = g, bb = box;
    const top = pool[depth] || (pool[depth] = new Uint8Array(NN));
    depth++;
    g = top; box = [S, S, -1, -1];
    fn();
    const b = box;
    g = base; box = bb;
    depth--;
    if (b[2] < 0) return;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!top[i] || !ow || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
        for (let dy = -ow; dy <= ow; dy++) {
          for (let dx = -ow; dx <= ow; dx++) {
            if (dx * dx + dy * dy > ow * ow + 1 - (ow > 1 ? 0 : 1)) continue;
            const j = i + dy * S + dx;
            if (base[j] && !top[j]) base[j] = 1;
          }
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    grow(b[0], b[1], b[2], b[3]);
  }
  // 十字のきらめき（r は設計単位の腕の長さ）
  function spark(cx, cy, r) {
    if (r <= 0) return;
    const X = Math.round((cx + 0.5 + PAD) * K - 0.5), Y = Math.round((cy + 0.5 + PAD) * K - 0.5), L = Math.round(r * K);
    part(() => {
      for (let i = -L; i <= L; i++) { set(X + i, Y, W); set(X, Y + i, W); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, W);
    });
  }
  const OUT = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  function flush() {
    out.fill(0);
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      if (!v) continue;
      out[i] = v === 2 ? WHITE : BLACK;
      if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) {
        for (let k = 0; k < OUT.length; k++) { const j = i + OUT[k]; if (!g[j]) out[j] = BLACK; }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const step = Math.PI * 2 / 8;
    const spin = t / N * step * 2;
    const bob = Math.sin(p * 2);
    const cy = 40 + bob;
    const tassel = (a) => {
      const x = 34 + Math.cos(a) * 25, y = cy + 2 + Math.sin(a) * 11;
      const s = Math.sin(p * 4 + a * 2) * 2 + Math.cos(a) * 1.5;
      const col = Math.floor(((a - spin) / step) + 0.5 + 80) % 2;
      part(() => {
        line(x, y, x + s, y + 4, W, 2);
        part(() => { ell(x + s, y + 5, 2.4, 2.4, col ? [0.0, 0.4] : [0.65, 1.15]); }, 1);
        line(x + s - 1, y + 7, x + s - 1.3, y + 9.4, col ? 0.35 : W, 2);
        line(x + s + 1, y + 7, x + s + 1.3, y + 8.6, col ? 0.35 : W, 2);
      }, 1);
    };
    for (let i = 0; i < 8; i++) {
      const a = (i * step + spin) % (Math.PI * 2);
      if (Math.sin(a) < 0) tassel(a);
    }
    // つば
    part(() => {
      ell(34, cy + 1.4, 29, 13, 0.25);
      part(() => {
        ell(34, cy - 1, 29, 13, (x, y, nx, ny) => {
          const d = Math.sqrt(nx * nx + ny * ny), a = Math.atan2(ny, nx);
          if (d > 0.91) return ny < 0 ? 1 : 0.94;
          if (d > 0.87) return B;
          if (d > 0.68) {
            const u = mod((a - spin) / step * 2, 1);
            const zig = 0.78 + (Math.abs(u - 0.5) - 0.25) * 0.28;
            if (Math.abs(d - zig) < 0.042) return B;
            return d < zig ? 0.7 : 0.96;
          }
          if (d > 0.63) return B;
          const weave = mod(d * 14, 1) < 0.22 || mod(a * 9 + d * 4, 1) < 0.14;
          return weave ? 0.3 : clamp(0.72 - nx * 0.18);
        });
      }, 1);
    });
    // 山
    part(() => {
      poly([[22, cy - 2], [25, 17 + bob], [28, 10 + bob], [34, 7 + bob], [40, 10 + bob], [43, 17 + bob], [46, cy - 2]], (x, y) => {
        const u = (x - 34) / 12;
        const weave = mod(y - bob + Math.sin(x * 2) * 0.3, 2.6) < 0.6 ? -0.35 : 0;
        return clamp(0.9 - u * 0.38 + weave);
      });
      ell(34, cy - 2, 12, 4, (x) => clamp(0.82 - (x - 34) / 28));
      line(29, 11.5 + bob, 26.6, 20 + bob, W, 2.4);
    });
    // 刺繍の帯
    part(() => {
      shape(22.5, cy - 11, 45.5, cy + 1, (x, y) => {
        const a = Math.asin(clamp((x - 34) / 12.5, -1, 1));
        const u = mod((a - spin) / step, 1);
        const d = y - (cy - 7 + Math.cos(a) * 2);
        if (d < -3.4 || d > 5) return null;
        if (d < -2.2 || d > 3.8) return W;
        const z = Math.abs(u - 0.5) * 6;
        if (d >= z - 1.2 && d < z + 0.6) return W;
        return 0.07;
      });
    }, 1);
    for (let i = 0; i < 8; i++) {
      const a = (i * step + spin) % (Math.PI * 2);
      if (Math.sin(a) >= 0) tassel(a);
    }
    if (t % 24 < 8) spark(27, 14 + bob, t % 24 < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    g.fill(0);
    box = [S, S, -1, -1];
    xf(0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sombrero_mono;
},
function(){
const warthog_mono = (() => {
  // イボイノシシ（1bit 12fps 48コマ）
  const S = 156, SRC = 72, PAD = 2, N = 48, K = S / SRC;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  // 8x8 組織的ディザ
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const xb = (i >> b) & 1, yb = (i >> (b + 3)) & 1;
      v = v * 4 + (((xb ^ yb) << 1) | yb);
    }
    THR[i] = (v + 0.5) / 64;
  }
  // 0:透明 1:黒 2:白
  let g = new Uint8Array(NN), box = [S, S, -1, -1], depth = 0;
  const pool = [];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, m) => ((a % m) + m) % m;
  function rnd(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < box[0]) box[0] = x0;
    if (y0 < box[1]) box[1] = y0;
    if (x1 > box[2]) box[2] = x1;
    if (y1 > box[3]) box[3] = y1;
  }
  function set(x, y, v) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = v === W ? 2 : v === B ? 1 : v > THR[((y & 7) << 3) | (x & 7)] ? 2 : 1;
    grow(x, y, x, y);
  }
  // fn(lx, ly, x, y) -> 明度 0..1 | W | B | null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? x1 : x0) - RX, dy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + dx * CA - dy * SA, Y = RY + TY + dx * SA + dy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(3, Math.floor((a + 0.5 + PAD) * K - 0.5)), xb = Math.min(S - 4, Math.ceil((e + 0.5 + PAD) * K - 0.5));
    const ya = Math.max(3, Math.floor((b + 0.5 + PAD) * K - 0.5)), yb = Math.min(S - 4, Math.ceil((f + 0.5 + PAD) * K - 0.5));
    const flat = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5) / K - 0.5 - PAD - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5) / K - 0.5 - PAD - RX - TX;
        const lx = RX + X * CA + Y * SA, ly = RY - X * SA + Y * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, x, y);
        if (v === null || v === undefined) continue;
        set(x, y, v);
      }
    }
  }
  // 楕円。[暗, 明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, nx, ny, x, y);
      if (typeof c === "number") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.15);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線。c(lx, ly, 進み 0..1, 左右 -1..1)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t, (py * ddx - px * ddy) / L / r, x, y) : c;
    });
  }
  // 画面上の太さ w ピクセルの線
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  // 下の絵との境目に黒い輪郭を付けて重ねる
  function part(fn, ow = 2) {
    const base = g, bb = box;
    const top = pool[depth] || (pool[depth] = new Uint8Array(NN));
    depth++;
    g = top; box = [S, S, -1, -1];
    fn();
    const b = box;
    g = base; box = bb;
    depth--;
    if (b[2] < 0) return;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!top[i] || !ow || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
        for (let dy = -ow; dy <= ow; dy++) {
          for (let dx = -ow; dx <= ow; dx++) {
            if (dx * dx + dy * dy > ow * ow + 1 - (ow > 1 ? 0 : 1)) continue;
            const j = i + dy * S + dx;
            if (base[j] && !top[j]) base[j] = 1;
          }
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    grow(b[0], b[1], b[2], b[3]);
  }
  // 十字のきらめき（r は設計単位の腕の長さ）
  function spark(cx, cy, r) {
    if (r <= 0) return;
    const X = Math.round((cx + 0.5 + PAD) * K - 0.5), Y = Math.round((cy + 0.5 + PAD) * K - 0.5), L = Math.round(r * K);
    part(() => {
      for (let i = -L; i <= L; i++) { set(X + i, Y, W); set(X, Y + i, W); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, W);
    });
  }
  const OUT = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  function flush() {
    out.fill(0);
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      if (!v) continue;
      out[i] = v === 2 ? WHITE : BLACK;
      if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) {
        for (let k = 0; k < OUT.length; k++) { const j = i + OUT[k]; if (!g[j]) out[j] = BLACK; }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    const skin = (x, y, nx, ny) => {
      const v = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.35) / 1.15);
      return 0.22 + v * 0.55 - (rnd(x * 1.6, y * 1.6) > 0.94 ? 0.25 : 0);
    };
    const bob = Math.abs(Math.sin(p * 4)) * 2 - 1;
    const sw = Math.sin(p * 4);
    const leg = (x, ph, tone, hi) => {
      const s = Math.sin(p * 4 + ph), lift = Math.max(0, Math.cos(p * 4 + ph)) * 4;
      part(() => {
        const fx = x + s * 4, fy = 58 - lift;
        seg(x, 45 + bob, fx, fy, 3.6, 2.3, tone);
        line(x - 1.2, 46 + bob, fx - 1, fy - 2, hi, 2);
        part(() => { rect(fx - 3, fy, 6, 3, (lx, ly) => (ly < fy + 0.2 ? W : 0.04)); }, 1);
      });
    };
    // 奥の脚
    leg(30, Math.PI, 0.18, 0.4);
    leg(52, 0, 0.18, 0.4);
    // しっぽ
    const tx = 59 + sw * 1.5;
    part(() => {
      seg(55, 35 + bob, 60, 29 + bob, 1.5, 1.3, 0.5);
      seg(60, 29 + bob, tx, 17 + bob, 1.3, 1.1, 0.5);
    });
    part(() => { ell(tx, 14 + bob, 3, 4.5, [0.0, 0.3]); line(tx - 1.2, 11.5 + bob, tx - 1.4, 15 + bob, W, 1.4); });
    // 胴
    part(() => {
      ell(43, 39 + bob, 16, 12, skin);
      for (let k = 0; k < 12; k++) line(36 + (k * 7) % 20, 36 + (k * 5) % 11 + bob, 37.6 + (k * 7) % 20, 35.4 + (k * 5) % 11 + bob, B, 1.3);
    });
    // 手前の脚
    leg(36, 0, 0.55, 0.95);
    leg(49, Math.PI, 0.55, 0.95);
    // たてがみ
    part(() => {
      for (let i = 0; i < 11; i++) {
        const x = 22 + i * 2.9, y = 21 + Math.max(0, i - 3) * 1.1 + bob;
        const o = Math.sin(p * 4 - i * 0.6) * 1.2;
        part(() => {
          poly([[x - 3, y + 8], [x + 3 + o, y - 5 + (i > 7 ? 2 : 0)], [x + 4, y + 8]], 0.03);
          line(x - 0.6, y + 4, x + 2 + o * 0.7, y - 1.6, 0.7, 1.4);
        }, 1);
      }
    });
    // 耳（奥）
    part(() => { poly([[29, 26 + bob], [35, 13 + bob], [36, 27 + bob]], 0.3); });
    // 頭
    part(() => {
      ell(24, 35 + bob, 13, 13, skin);
      poly([[14, 31 + bob], [27, 30 + bob], [20, 52 + bob], [7, 50 + bob]], (x) => (x < 11 ? 0.9 : x < 18 ? 0.72 : 0.52));
      ell(14, 37 + bob, 6, 9, skin);
    });
    // 鼻先
    part(() => {
      ell(12, 49 + bob, 7, 5.5, [0.4, 0.92]);
      curve([[7, 45.5 + bob], [11, 44 + bob], [16, 45 + bob]], 0.45, 0.45, W);
      ell(9.2, 49.6 + bob, 1.3, 1.9, B); ell(14.2, 50.4 + bob, 1.3, 1.9, B);
    });
    // 耳（手前）
    part(() => {
      poly([[26, 26 + bob], [23, 13 + bob + sw], [34, 24 + bob]], 0.55);
      poly([[27, 24 + bob], [25, 17 + bob + sw], [31, 23 + bob]], 0.9);
    });
    // こぶ
    part(() => { ell(26, 41 + bob, 3.6, 3, [0.35, 1.1]); });
    part(() => { ell(14, 35 + bob, 2.4, 2.2, [0.35, 1.1]); });
    // 目
    line(17, 27.6 + bob, 23.5, 29.6 + bob, B, 3);
    part(() => { ell(20.5, 32.4 + bob, 2.4, 2.4, B); ell(19.9, 31.6 + bob, 0.85, 0.85, W); }, 2);
    curve([[18, 35.6 + bob], [21, 36.2 + bob], [23.4, 34.8 + bob]], 0.5, 0.35, W);
    // 牙
    part(() => {
      curve([[18, 47 + bob], [23, 48 + bob], [26.5, 44.5 + bob], [26.5, 40 + bob]], 1.7, 0.35, W);
      line(19, 48.4 + bob, 23, 48.8 + bob, 0.55, 1.2);
    });
    part(() => { curve([[7, 46 + bob], [4, 42 + bob], [7, 38 + bob]], 1.7, 0.5, W); });
    // 土ぼこり
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 4) % 12) / 12;
      const x = 54 + k * 7, y = 59 - k * 4, r = k < 0.6 ? 1.8 : 1;
      part(() => { ell(x, y, r * 1.2, r, [0.55, 1.1]); }, 1);
    }
    line(20 + (48 - t) % 12, 63, 23 + (48 - t) % 12, 63, 0.7, 3);
    line(40 + (48 - t) % 12, 63, 43 + (48 - t) % 12, 63, 0.7, 3);
  }

  return function(frame = 0) {
    g.fill(0);
    box = [S, S, -1, -1];
    xf(0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return warthog_mono;
},
function(){
const kushikatsu_mono = (() => {
  // 串カツの盛り合わせ（1bit 12fps 48コマ）
  const S = 156, SRC = 70, PAD = 1, N = 48, K = S / SRC;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  // 8x8 組織的ディザ
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const xb = (i >> b) & 1, yb = (i >> (b + 3)) & 1;
      v = v * 4 + (((xb ^ yb) << 1) | yb);
    }
    THR[i] = (v + 0.5) / 64;
  }
  // 0:透明 1:黒 2:白
  let g = new Uint8Array(NN), box = [S, S, -1, -1], depth = 0;
  const pool = [];
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mod = (a, m) => ((a % m) + m) % m;
  function rnd(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < box[0]) box[0] = x0;
    if (y0 < box[1]) box[1] = y0;
    if (x1 > box[2]) box[2] = x1;
    if (y1 > box[3]) box[3] = y1;
  }
  function set(x, y, v) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = v === W ? 2 : v === B ? 1 : v > THR[((y & 7) << 3) | (x & 7)] ? 2 : 1;
    grow(x, y, x, y);
  }
  // fn(lx, ly, x, y) -> 明度 0..1 | W | B | null
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? x1 : x0) - RX, dy = (k & 2 ? y1 : y0) - RY;
      const X = RX + TX + dx * CA - dy * SA, Y = RY + TY + dx * SA + dy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(3, Math.floor((a + 0.5 + PAD) * K - 0.5)), xb = Math.min(S - 4, Math.ceil((e + 0.5 + PAD) * K - 0.5));
    const ya = Math.max(3, Math.floor((b + 0.5 + PAD) * K - 0.5)), yb = Math.min(S - 4, Math.ceil((f + 0.5 + PAD) * K - 0.5));
    const flat = typeof fn !== "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5) / K - 0.5 - PAD - RY - TY;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5) / K - 0.5 - PAD - RX - TX;
        const lx = RX + X * CA + Y * SA, ly = RY - X * SA + Y * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, x, y);
        if (v === null || v === undefined) continue;
        set(x, y, v);
      }
    }
  }
  // 楕円。[暗, 明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "function") return c(lx, ly, nx, ny, x, y);
      if (typeof c === "number") return c;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.15);
    });
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 太さの変わる線。c(lx, ly, 進み 0..1, 左右 -1..1)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2);
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof c === "function" ? c(lx, ly, t, (py * ddx - px * ddy) / L / r, x, y) : c;
    });
  }
  // 画面上の太さ w ピクセルの線
  function line(x0, y0, x1, y1, c, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  }
  function curve(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  // 下の絵との境目に黒い輪郭を付けて重ねる
  function part(fn, ow = 2) {
    const base = g, bb = box;
    const top = pool[depth] || (pool[depth] = new Uint8Array(NN));
    depth++;
    g = top; box = [S, S, -1, -1];
    fn();
    const b = box;
    g = base; box = bb;
    depth--;
    if (b[2] < 0) return;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (!top[i] || !ow || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
        for (let dy = -ow; dy <= ow; dy++) {
          for (let dx = -ow; dx <= ow; dx++) {
            if (dx * dx + dy * dy > ow * ow + 1 - (ow > 1 ? 0 : 1)) continue;
            const j = i + dy * S + dx;
            if (base[j] && !top[j]) base[j] = 1;
          }
        }
      }
    }
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    grow(b[0], b[1], b[2], b[3]);
  }
  // 十字のきらめき（r は設計単位の腕の長さ）
  function spark(cx, cy, r) {
    if (r <= 0) return;
    const X = Math.round((cx + 0.5 + PAD) * K - 0.5), Y = Math.round((cy + 0.5 + PAD) * K - 0.5), L = Math.round(r * K);
    part(() => {
      for (let i = -L; i <= L; i++) { set(X + i, Y, W); set(X, Y + i, W); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, W);
    });
  }
  const OUT = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];
  function flush() {
    out.fill(0);
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      if (!v) continue;
      out[i] = v === 2 ? WHITE : BLACK;
      if (!g[i - 1] || !g[i + 1] || !g[i - S] || !g[i + S]) {
        for (let k = 0; k < OUT.length; k++) { const j = i + OUT[k]; if (!g[j]) out[j] = BLACK; }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t, p) {
    // 衣のパン粉（明暗の粒で表現）
    const crumb = (x, y, base) => {
      const n = rnd(x * 1.25, y * 1.25);
      return n > 0.8 ? 1 : n < 0.11 ? 0.2 : base;
    };
    const stick = (x0, y0, x1, y1) => {
      part(() => { seg(x0, y0, x1, y1, 1.1, 1.1, (x, y, u, v) => (v < 0 ? 1 : 0.7)); });
    };
    const katsu = (x0, y0, x1, y1, r) => {
      part(() => {
        const n = 5;
        for (let i = 0; i <= n; i++) {
          const u = i / n, rr = r + (i % 2) * 0.7;
          ell(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, rr, rr, (x, y, nx, ny) => crumb(x, y, clamp(0.76 - nx * 0.2 - ny * 0.15)));
        }
      });
    };
    // 銀の角皿
    part(() => {
      poly([[11, 34], [52, 34], [46, 60], [4, 60]], 0.9);
      part(() => {
        poly([[13, 36], [49, 36], [44, 57], [7, 57]], (x, y) => {
          const s = mod(x + y - t * 2, 48);
          return s < 4 ? 1 : y < 39 ? 0.16 : 0.36;
        });
      }, 1);
      poly([[4, 60], [46, 60], [46, 63], [5, 63]], 0.6);
      poly([[46, 60], [52, 34], [52, 37], [46, 63]], 0.3);
      line(11, 34.4, 52, 34.4, W, 2);
    });
    // 皿の串
    [0, 1, 2].forEach(i => {
      const x = 13 + i * 9;
      stick(x - 4, 59 - i, x + 1, 52);
      stick(x + 14, 33, x + 19, 27);
      katsu(x + 1, 52 - i, x + 13, 36, 3.8);
    });
    // ソース壺
    part(() => {
      ell(52, 50, 11, 12, [0.0, 0.45]);
      part(() => { rect(43, 40, 19, 4, 0.14); }, 1);
      line(43.5, 47, 44.5, 55, W, 2);
    });
    part(() => {
      ell(52, 40, 11, 4, (x, y, nx, ny) => (ny > 0.3 ? 0.9 : 0.65));
      part(() => { ell(52, 40, 8.5, 2.8, (x, y, nx, ny) => (ny > 0.25 && Math.abs(nx) < 0.5 && mod(x, 3) < 1 ? W : 0.03)); }, 1);
    });
    part(() => {
      rect(46, 48, 12, 8, 0.96);
      line(48, 50, 56, 50, B, 2); line(48, 53.6, 56, 53.6, B, 2);
      ell(52, 51.8, 1, 1, B);
    });
    // 浸して持ち上げる串
    const lift = (0.5 - 0.5 * Math.cos(p)) * 15;
    const bx = 52, by = 40 - lift;
    stick(bx + 3, by - 16, bx + 7, Math.max(4, by - 24));
    part(() => {
      for (let i = 0; i <= 5; i++) {
        const u = i / 5, r = 4 + (i % 2) * 0.6;
        ell(bx + 3 - u * 3, by - 14 + u * 15, r, r, (x, y) => {
          if (y > by - 7 + Math.sin(x * 1.3) * 1.5) return x < bx - 1 ? 0.3 : 0.05;
          return crumb(x, y - by, clamp(0.76 - (x - bx) * 0.07));
        });
      }
      line(bx - 1.6, by - 4, bx - 1, by, W, 2);
    });
    // 手前の壺の縁
    if (lift < 5) {
      part(() => {
        ell(52, 40, 11, 4, (x, y) => (y >= 41.2 ? (y >= 43 ? 0.14 : 0.9) : null));
        rect(43, 43, 19, 3, 0.14);
      }, 1);
    }
    // 滴るソース
    if (lift > 4) {
      const d = (t % 8) / 8;
      const y = by + 4 + d * d * (33 - by);
      if (y < 39) part(() => { seg(bx, y - 1.4, bx, y + 0.6, 0.5, 1.3, B); ell(bx - 0.4, y + 0.3, 0.4, 0.4, W); }, 2);
    } else {
      part(() => {
        line(44 - (t % 6) / 2, 37 - (t % 6) / 3, 43 - (t % 6) / 2, 36 - (t % 6) / 3, W, 2.4);
        line(61 + (t % 6) / 4, 37 - (t % 6) / 3, 62 + (t % 6) / 4, 36 - (t % 6) / 3, W, 2.4);
      }, 1);
    }
    if (t % 24 < 8) spark(22, 40, t % 24 < 4 ? 2.4 : 1.2);
    if ((t + 12) % 24 < 8) spark(38, 39, 1.4);
  }

  return function(frame = 0) {
    g.fill(0);
    box = [S, S, -1, -1];
    xf(0);
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kushikatsu_mono;
}
]);
