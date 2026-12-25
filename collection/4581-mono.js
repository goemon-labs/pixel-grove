window.pixelBatch("4581-mono",[
function(){
const hammered_dulcimer_mono = (() => {
  // ハンマーダルシマー（1bit 12fps 48コマ）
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
    // 胴の側面
    part(() => {
      poly([[5, 50], [63, 50], [61, 58], [7, 58]], (x, y) => (y < 52.2 ? 0.66 : mod(y + Math.sin(x * 0.2), 2) < 0.5 ? 0.08 : x < 34 ? 0.34 : 0.2));
      rect(9, 58, 6, 3, 0.3); rect(53, 58, 6, 3, 0.18);
    });
    // 天板
    part(() => {
      poly([[17, 24], [51, 24], [63, 51], [5, 51]], (x, y) => {
        const v = Math.sin(y * 2.1 + Math.sin(x * 0.16) * 2.2);
        if (v > 0.93) return 0.5;
        return clamp(0.96 - (x - 17) * 0.004 - (v < -0.7 ? 0.08 : 0));
      });
      line(17.5, 25.5, 7, 50, B, 2); line(50.5, 25.5, 61, 50, B, 2);
      line(6, 50, 62, 50, W, 3);
    });
    // サウンドホール
    [[24, 38], [45, 38]].forEach(h => {
      part(() => {
        ell(h[0], h[1], 4.6, 3.6, (x, y, nx, ny) => {
          const d = nx * nx + ny * ny;
          if (d > 0.55) return mod(Math.atan2(ny, nx) * 8 / Math.PI, 1) < 0.5 ? B : W;
          return Math.abs(nx) < 0.14 || Math.abs(ny) < 0.16 ? W : B;
        });
      });
    });
    // 弦とピン
    for (let i = 0; i < 6; i++) {
      const y = 28 + i * 4;
      const l = 20 - (y - 24) * 12 / 27, r = 48 + (y - 24) * 12 / 27;
      line(l, y, r, y, B, 1.6);
      part(() => { ell(l - 1, y, 0.9, 0.9, W); ell(r + 1, y, 0.9, 0.9, W); }, 1);
      const gx = l + ((t * 2 + i * 11) % N) * (r - l) / N;
      part(() => { line(gx, y, gx + 2.2, y, W, 2.4); }, 1);
    }
    // 駒
    [[31, 33], [41, 46]].forEach((b) => {
      for (let i = 0; i < 6; i++) {
        const y = 28 + i * 4, x = b[0] + (b[1] - b[0]) * i / 5;
        part(() => { rect(x - 1, y - 1, 3, 3, (lx, ly) => (ly < y - 0.3 ? W : B)); }, 1);
      }
    });
    // 撥
    const mallet = (s, phase) => {
      const lift = (0.5 - 0.5 * Math.cos(p * 4 + phase)) * 11;
      const hx = 34 + s * 7, hy = 37 - lift;
      part(() => {
        seg(34 + s * 27, 10 - lift * 0.3, hx, hy - 1, 1.3, 1, (x, y, u, v) => (v * s > 0.1 ? 0.6 : 1));
        part(() => { ell(34 + s * 27, 10 - lift * 0.3, 2.8, 2.8, [0.04, 0.75]); }, 1);
        seg(hx, hy - 1, hx - s * 4, hy + 1, 1.7, 1.3, W);
      });
      if (lift < 1.6) {
        spark(hx - s * 4, 33, 2.6);
        line(hx - s * 8, 35.5, hx - s * 10, 34, W, 2);
        line(hx + s * 1, 33.5, hx + s * 2.4, 31.5, W, 2);
      }
    };
    mallet(-1, 0);
    mallet(1, Math.PI);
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
return hammered_dulcimer_mono;
},
function(){
const toy_train_track_mono = (() => {
  // ぐるぐるレール汽車（1bit 12fps 60コマ）
  const S = 156, SRC = 72, PAD = 2, N = 60, K = S / SRC;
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
    const cx = 34, cy = 38, rx = 23, ry = 16;
    const lift = a => { const d = Math.cos(a - Math.PI / 2); return d > 0.7 ? Math.sin((d - 0.7) / 0.3 * Math.PI / 2) * 6 : 0; };
    const pos = a => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry - lift(a)];
    // 中の芝
    part(() => {
      ell(34, 39, 14, 8, (x, y, nx, ny) => (rnd(x * 1.8, y * 1.8) > 0.86 ? 0.1 : clamp(0.66 - nx * 0.2 - ny * 0.2)));
    });
    // 橋の脚とアーチ
    part(() => {
      shape(18, 40, 50, 59.5, (x, y) => {
        const a = Math.acos(clamp((x - cx) / rx, -1, 1));
        if (lift(a) <= 1.2 || y < pos(a)[1] + 3) return null;
        const arch = Math.abs(x - 34) < 8 ? 59 - Math.sqrt(64 - (x - 34) * (x - 34)) * 0.9 : 99;
        if (y >= arch) return mod(y * 2 + Math.sin(x), 3) < 1 ? W : 0.2;
        const row = Math.floor(y / 2.5);
        if (mod(y, 2.5) < 0.6 || mod(x + row * 2, 5) < 0.7) return B;
        return x < 27 ? 0.95 : x > 42 ? 0.45 : 0.75;
      });
    });
    // レール
    part(() => {
      const ringAt = (off, r, ryy, c) => {
        for (let i = 0; i < 90; i++) {
          const q = pos(i * Math.PI * 2 / 90);
          ell(q[0], q[1] + off, r, ryy, c);
        }
      };
      ringAt(2, 3.6, 3.1, 0.3);
      ringAt(0.8, 3.4, 2.7, 0.88);
      // 枕木の継ぎ目と溝
      for (let i = 0; i < 40; i++) {
        const q = pos(i * Math.PI * 2 / 40);
        line(q[0] - 1.6 * Math.cos(i * Math.PI / 20), q[1] + 1 - 1.6 * Math.sin(i * Math.PI / 20),
          q[0] + 1.6 * Math.cos(i * Math.PI / 20), q[1] + 1 + 1.6 * Math.sin(i * Math.PI / 20), 0.45, 1.4);
      }
      for (let i = 0; i < 60; i++) {
        for (const s of [1.6, -1.6]) {
          const a = i * Math.PI * 2 / 60, b = (i + 1) * Math.PI * 2 / 60;
          line(cx + Math.cos(a) * (rx + s), cy + Math.sin(a) * (ry + s) - lift(a) + 1,
            cx + Math.cos(b) * (rx + s), cy + Math.sin(b) * (ry + s) - lift(b) + 1, B, 1.5);
        }
      }
    });
    // 木
    [[29, 34], [41, 37]].forEach(q => part(() => {
      rect(q[0] - 1, q[1] + 3, 2, 4, 0.3);
      part(() => { poly([[q[0] - 5, q[1] + 4], [q[0], q[1] - 6], [q[0] + 5, q[1] + 4]], x => (x < q[0] ? 0.55 : 0.16)); });
      line(q[0] - 2.6, q[1] + 1, q[0] - 0.5, q[1] - 3, W, 2);
    }));
    // 車両
    const cars = [0, 1, 2].map(i => ({ i, a: p - i * 0.56 })).sort((m, n) => pos(m.a)[1] - pos(n.a)[1]);
    cars.forEach(c => {
      const q = pos(c.a);
      const d = -Math.sin(c.a) >= 0 ? 1 : -1;
      const x = Math.round(q[0]), y = Math.round(q[1]) - 1;
      part(() => {
        if (c.i === 0) {
          rect(x - 6, y - 3, 13, 3, 0.05);
          const cab = d > 0 ? x - 6 : x + 1;
          part(() => { rect(cab, y - 12, 6, 10, (lx) => (lx < cab + 3 ? 0.42 : 0.22)); });
          part(() => { rect(d > 0 ? x - 7 : x, y - 13, 8, 2, 0.95); }, 1);
          part(() => { rect(d > 0 ? x - 4 : x + 3, y - 10, 3, 3, W); }, 1);
          part(() => { ell(x + d * 3, y - 5, 4.5, 3.6, [0.06, 0.8]); });
          part(() => { rect(x + d * 4 - 1, y - 12, 3, 4, 0.1); rect(x + d * 4 - 2, y - 13, 5, 2, 0.75); }, 1);
          part(() => { ell(x + d * 7, y - 5, 1.3, 1.5, W); }, 1);
        } else {
          const hi = c.i === 1 ? 0.55 : 0.82;
          part(() => { rect(x - 6, y - 9, 12, 7, (lx, ly) => (ly > y - 3.6 ? hi * 0.4 : hi)); });
          part(() => { rect(x - 7, y - 11, 14, 2, 0.98); rect(x - 5, y - 12, 10, 1, 0.98); }, 1);
          part(() => { rect(x - 4, y - 8, 3, 3, W); rect(x + 1, y - 8, 3, 3, W); }, 1);
          rect(x - 6, y - 2, 12, 1, B);
        }
        [-4, 3].forEach(w => {
          part(() => {
            ell(x + w + 0.5, y, 2.4, 2.4, B);
            ell(x + w + 0.5 + (t % 4 < 2 ? -0.5 : 0.5), y, 0.9, 0.9, W);
          });
        });
      });
      if (c.i === 0) {
        for (let k = 0; k < 3; k++) {
          const u = ((t + k * 5) % 15) / 15;
          const r = 1 + u * 1.6;
          part(() => { ell(x + d * 4 - d * u * 9, y - 16 - u * 6, r, r, (lx, ly, nx, ny) => (ny > 0.35 ? 0.7 : 1)); }, 1);
        }
      }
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
return toy_train_track_mono;
},
function(){
const monster_truck_mono = (() => {
  // モンスタートラック（1bit 12fps 48コマ）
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
    let h = 0, sq = 0;
    if (t < 24) h = Math.sin(t / 24 * Math.PI) * 11;
    else if (t < 30) sq = [2, 3, 2, 1, 0, -1][t - 24];
    else sq = t % 4 < 2 ? 0 : 1;
    const by = -h + sq, wy = -h + (h > 2 ? 2 : 0);
    const spin = t * Math.PI / 6;
    // 奥のタイヤ
    part(() => { ell(25, 46 + wy, 8, 9, 0.12); ell(55, 45 + wy, 7, 9, 0.12); });
    // サスペンション
    part(() => {
      seg(18, 48 + wy, 30, 39 + by, 1.5, 1.5, W); seg(49, 48 + wy, 38, 39 + by, 1.5, 1.5, 0.72);
      seg(18, 48 + wy, 49, 48 + wy, 1.3, 1.3, 0.45);
      for (let k = 0; k < 4; k++) {
        line(20 + k * 3, 46 + wy - k * 2, 23 + k * 3, 47 + wy - k * 2, B, 2);
        line(47 - k * 3, 46 + wy - k * 2, 44 - k * 3, 47 + wy - k * 2, B, 2);
      }
    });
    // 車体
    part(() => {
      poly([[8, 31 + by], [12, 26 + by], [23, 24 + by], [27, 15 + by], [45, 15 + by], [49, 25 + by], [60, 26 + by], [60, 36 + by], [8, 38 + by]], (x, y) => {
        if (y > 35 + by) return 0.08;
        if (y < 27 + by) return 0.56;
        return 0.3;
      });
      line(27, 16 + by, 45, 16 + by, W, 2); line(12, 27 + by, 23, 25 + by, W, 2); line(50, 26.6 + by, 59, 27.4 + by, W, 2);
      // 炎
      part(() => {
        poly([[8, 29.5 + by], [17, 27 + by], [15.5, 30 + by], [29, 28.5 + by], [24, 31.5 + by], [39, 31 + by], [30, 33.5 + by], [41, 36.5 + by], [8, 37 + by]], W);
        poly([[8, 32 + by], [15, 31 + by], [13, 33 + by], [23, 33 + by], [19, 35 + by], [27, 36 + by], [8, 36 + by]], 0.62);
      }, 1);
      // 窓ガラス
      part(() => {
        poly([[28, 17 + by], [35, 17 + by], [35, 24 + by], [25, 24 + by]], (x, y) => (Math.abs(x + y - by - 50) < 1.1 ? W : 0.14));
        poly([[37, 17 + by], [44, 17 + by], [47, 24 + by], [37, 24 + by]], (x, y) => (Math.abs(x + y - by - 61) < 0.8 ? W : 0.06));
      });
      part(() => { rect(39, 27 + by, 5, 1.4, W); rect(57, 29 + by, 3, 3, W); rect(8, 33 + by, 2, 3, W); }, 1);
    });
    // 屋根の灯りと煙突
    part(() => {
      rect(29, 12 + by, 14, 2, 0.1);
      for (let k = 0; k < 4; k++) {
        const x = 30 + k * 3 + (k > 1 ? 1 : 0);
        part(() => { rect(x, 10.5 + by, 2, 2.5, (t + k * 3) % 12 < 6 ? W : 0.35); }, 1);
      }
      part(() => { rect(50, 18 + by, 3, 8, (x) => (x < 51 ? 1 : 0.55)); rect(49, 17 + by, 5, 2, 0.95); });
    });
    // タイヤ
    [[17, 48], [50, 48]].forEach(w => {
      const x = w[0], y = w[1] + wy;
      part(() => {
        for (let k = 0; k < 10; k++) {
          const a = spin + k * Math.PI / 5;
          ell(x + Math.cos(a) * 11, y + Math.sin(a) * 11, 2.4, 2.4, 0.1);
        }
        ell(x, y, 11.2, 11.2, [0.0, 0.3]);
        for (let k = 0; k < 10; k++) {
          const a = spin + k * Math.PI / 5;
          line(x + Math.cos(a) * 9.4, y + Math.sin(a) * 9.4, x + Math.cos(a + 0.22) * 11.6, y + Math.sin(a + 0.22) * 11.6, W, 1.6);
        }
        part(() => { ell(x, y, 6.2, 6.2, [0.5, 1]); });
        for (let k = 0; k < 5; k++) {
          const a = spin + k * Math.PI * 2 / 5;
          ell(x + Math.cos(a) * 3.9, y + Math.sin(a) * 3.9, 1.1, 1.1, B);
        }
        part(() => { ell(x, y, 2, 2, 0.3); }, 1);
      });
    });
    // 土煙
    if (t >= 24 && t < 36) {
      const u = (t - 24) / 12;
      [[-1, 9], [1, 59], [-1, 27], [1, 42]].forEach((d, i) => {
        const x = d[1] + d[0] * u * (i < 2 ? 3 : 6), y = 58 - u * (i < 2 ? 5 : 3);
        const r = (i < 2 ? 5 : 4) * (1 - u * 0.6);
        part(() => { ell(x, y, r, r * 0.8, [0.45, 1.05]); ell(x + r * 0.7 * d[0], y - r * 0.4, r * 0.6, r * 0.5, [0.55, 1.05]); });
      });
    }
    if (h > 6) { [12, 34, 55].forEach(x => { line(x, 61.5, x + 3, 60.5, W, 2); }); }
    else if (t < 24 || t >= 36) { for (let x = 8; x < 60; x += 9) line(x + (t % 3), 61, x + (t % 3) + 2, 61, 0.7, 3); }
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
return monster_truck_mono;
},
function(){
const dagashiya_mono = (() => {
  // 駄菓子屋（1bit 12fps 48コマ）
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
    // 店の壁と奥
    part(() => {
      rect(10, 22, 48, 40, (x, y) => (mod(x, 4) < 0.6 ? 0.1 : x < 13 ? 0.8 : x > 54 ? 0.3 : 0.55));
      part(() => {
        rect(14, 29, 40, 29, 0.08);
        rect(15, 37, 38, 2, 0.8); rect(15, 45, 38, 2, 0.8);
        for (let i = 0; i < 12; i++) {
          part(() => { rect(16 + i * 3, 41 + (i % 2), 2, 4 - (i % 2), (lx, ly) => (ly < 41.6 + (i % 2) ? W : [0.9, 0.45, 0.65][i % 3])); }, 1);
        }
      });
      rect(10, 58, 48, 4, (x, y) => (y < 58.6 ? 1 : mod(x, 8) < 0.7 ? 0.1 : 0.55));
    });
    // 台
    part(() => {
      rect(13, 53, 42, 7, (x, y) => (y < 54.6 ? 0.98 : mod(x - 18, 8) < 0.7 ? B : 0.6));
      line(13, 54.8, 54, 54.8, B, 2);
    });
    // 菓子瓶
    [20, 34, 48].forEach((x, n) => {
      part(() => {
        ell(x, 49, 6, 5.5, (lx, ly, nx, ny) => (nx * nx + ny * ny > 0.72 ? 0.82 : 1));
        for (let k = 0; k < 9; k++) {
          const ox = (k % 3) * 3 - 3 + (k > 5 ? 1 : 0), oy = Math.floor(k / 3) * 2 - 1;
          part(() => { ell(x + ox - 0.3, 49.4 + oy, 1.2, 1.1, [0.12, 0.6, 0.95][(k + n) % 3]); }, 1);
        }
        line(x - 4.2, 46.5, x - 4.2, 50, W, 2);
        part(() => { rect(x - 3, 42, 7, 3, (lx, ly) => (ly < 42.6 ? 0.9 : mod(lx, 2) < 0.7 ? 0.1 : 0.4)); });
      });
    });
    // のれん
    part(() => {
      for (let i = 0; i < 4; i++) {
        const x = 15 + i * 10;
        part(() => {
          shape(x - 3, 30.5, x + 11, 39.5, (lx, ly) => {
            const v = ly - 31;
            const d = lx - x - Math.sin(p * 2 - i * 1.1 - v * 0.25) * v / 6;
            if (d < -0.5 || d > 7.6) return null;
            if (Math.hypot(d - 3.5, v - 4) < 2.1) return Math.hypot(d - 3.5, v - 4) < 0.8 ? B : W;
            return v < 1.6 ? 0.5 : d > 5.8 ? 0.02 : 0.14;
          });
        }, 1);
      }
    });
    // 日除け
    part(() => {
      shape(6.5, 23.5, 60.5, 32, (x, y) => {
        const u = x - 6.5, s = mod(Math.floor(u / 6), 3);
        const bottom = 28.6 + Math.sin(mod(u, 6) / 6 * Math.PI) * 2.4;
        if (y > bottom) return null;
        if (mod(u, 6) < 0.55) return B;
        const base = [0.3, 1, 0.62][s];
        return y > 28.4 ? base * 0.72 : base;
      });
      line(7, 28.6, 60, 28.6, B, 2);
    });
    // 瓦屋根
    part(() => {
      poly([[12, 8], [56, 8], [63, 23], [5, 23]], (x, y) => {
        const u = mod(x + (x - 34) * (16 - y) / 30, 6);
        if (mod(y, 5) < 0.8) return B;
        return u < 0.9 ? 0.05 : u < 2.6 ? 0.7 : 0.34;
      });
      part(() => { rect(11, 6, 46, 3, (x, y) => (y < 6.7 ? 1 : mod(x, 3) < 0.7 ? 0.1 : 0.55)); });
      for (let x = 7; x < 62; x += 6) part(() => { ell(x, 22, 2.1, 2.1, (lx, ly, nx, ny) => (nx * nx + ny * ny < 0.16 ? B : 0.78)); }, 1);
      part(() => { rect(8, 4, 5, 5, 0.6); rect(55, 4, 5, 5, 0.3); });
    });
    // 吊り風船
    const sw = Math.sin(p) * 1.5;
    part(() => { line(12, 24, 11 + sw, 34, W, 1.4); line(12, 24, 8 + sw, 42, W, 1.4); }, 1);
    part(() => { ell(11 + sw, 36, 4.2, 5, [0.35, 1]); ell(9.6 + sw, 34, 1, 1.4, W); });
    part(() => { ell(8 + sw, 45, 4.2, 5, [0.03, 0.55]); ell(6.6 + sw, 43, 1, 1.4, W); });
    // 風車
    part(() => { rect(58, 39, 2, 22, (x) => (x < 58.6 ? 1 : 0.5)); });
    part(() => {
      for (let k = 0; k < 4; k++) {
        const a = p * 2 + k * Math.PI / 2;
        part(() => { poly([[58, 38], [58 + Math.cos(a) * 7.4, 38 + Math.sin(a) * 7.4], [58 + Math.cos(a + 1.1) * 5.4, 38 + Math.sin(a + 1.1) * 5.4]], k % 2 ? 0.3 : 0.95); }, 1);
      }
      part(() => { ell(58, 38, 1.6, 1.6, W); });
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
return dagashiya_mono;
},
function(){
const halo_sundog_mono = (() => {
  // 幻日と光の輪（1bit 12fps 48コマ）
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
    const pulse = 0.5 + 0.5 * Math.sin(p * 2);
    // 淡い空
    ell(34, 34, 29, 29, (x, y) => clamp(0.02 + (y - 6) * 0.008));
    // 幻日環の淡い帯
    for (let x = 6; x <= 60; x += 4) {
      const u = x + mod(t / 3, 4);
      if (Math.abs(u - 34) > 5 && u < 62) line(u, 34, u + 2, 34, W, 2);
    }
    // 光の輪（虹の層を明暗で表現）
    ell(34, 34, 24, 24, (x, y) => {
      const d = Math.hypot(x - 34, y - 34) - 17, w = pulse * 0.6;
      if (d < -1.1 - w || d > 5.6 + w) return null;
      if (d < -0.3) return B;
      if (d < 0.8) return 0.42;
      if (d < 1.9) return 0.72;
      if (d < 3.1) return W;
      if (d < 4.0) return 0.68;
      if (d < 4.9) return 0.42;
      return 0.22;
    });
    // 太陽
    const sr = 7 + pulse;
    part(() => {
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + p / 8;
        const len = (k % 2 ? 11.5 : 13.5) + pulse * 2;
        seg(34 + Math.cos(a) * sr, 34 + Math.sin(a) * sr, 34 + Math.cos(a) * len, 34 + Math.sin(a) * len, 1.4, 0.4, W);
      }
    });
    part(() => {
      ell(34, 34, sr + 1.5, sr + 1.5, 0.82);
      part(() => { ell(34, 34, sr, sr, (x, y, nx, ny) => 1.15 - Math.max(0, nx * 0.5 + ny * 0.7) * 0.4); }, 1);
    });
    // 偽の太陽
    [-1, 1].forEach(s => {
      const x = 34 + s * 20;
      const q = 0.5 + 0.5 * Math.sin(p * 2 + s * 1.3);
      part(() => { seg(x, 34, x + s * (8 + q * 2), 34, 2, 0.4, W); }, 1);
      part(() => { ell(x, 34, 4 + q * 0.8, 4.4 + q, [0.45, 1.15]); });
      spark(x, 34, q > 0.6 ? 6 : 4);
    });
    // 氷の粒
    [[20, 14], [46, 11], [55, 24], [14, 26], [23, 54], [48, 52], [34, 59], [12, 43], [56, 45], [34, 9], [42, 24], [26, 45]].forEach((c, i) => {
      const k = (t + i * 7) % 24;
      if (k < 10) spark(c[0], c[1], k < 3 || k > 6 ? 1 : 2);
      else ell(c[0], c[1], 0.6, 0.6, W);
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
return halo_sundog_mono;
},
function(){
const dugong_mono = (() => {
  // ジュゴン（1bit 12fps 48コマ）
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
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return 0.32 + clamp((v + 0.35) / 1.15) * 0.6 - (rnd(x * 1.5, y * 1.5) > 0.95 ? 0.3 : 0);
    };
    const tail = Math.sin(p) * 4;
    const bob = Math.sin(p);
    const chew = Math.floor(t / 4) % 2;
    // 海草の根元の砂
    part(() => { ell(14, 59, 11, 3.5, (x, y, nx, ny) => (rnd(x * 2, y * 2) > 0.85 ? 0.3 : clamp(0.95 - ny * 0.25))); });
    // 尾びれ
    part(() => {
      seg(45, 32 + bob, 55, 30 + bob + tail * 0.5, 7, 3, (x, y, u, v) => 0.62 - v * 0.3);
    });
    part(() => {
      const y = 30 + bob + tail;
      poly([[53, y - 2], [57, y - 6], [63, y - 13], [61, y - 5], [59, y], [61, y + 5], [63, y + 12], [57, y + 6], [53, y + 2]], (x, yy) => (yy < y - 2 ? 0.75 : yy > y + 3 ? 0.3 : 0.52));
      line(56.5, y - 5, 61.5, y - 11, W, 2); line(55, y, 58.5, y, B, 1.5);
    });
    // 体
    part(() => {
      ell(33, 31 + bob, 19, 14, (x, y, nx, ny) => (ny > 0.55 && nx < 0.5 ? (ny > 0.8 ? 0.7 : 0.93) : skin(x, y, nx, ny)));
      line(30, 21 + bob, 37, 19.4 + bob, W, 2);
    });
    // 頭
    part(() => { ell(19, 31 + bob, 12, 11.5, skin); });
    // 下向きの口
    part(() => {
      ell(12, 39 + bob, 8.5, 6.5, [0.62, 1.1]);
      [[8, 40], [11, 41], [14, 40], [9, 37.5], [13, 37.5], [7, 38]].forEach(d => ell(d[0], d[1] + bob, 0.55, 0.55, B));
      ell(8.5, 35 + bob, 0.9, 0.7, B); ell(12.5, 34 + bob, 0.9, 0.7, B);
      rect(8, 43 + bob, 6, 1.2 + chew, 0.05);
    });
    // 目とほっぺ
    if (t > 40 && t < 44) line(17.5, 28 + bob, 22, 28 + bob, B, 2.5);
    else part(() => { ell(19.5, 28 + bob, 2.4, 2.6, B); ell(19, 27 + bob, 0.9, 0.9, W); }, 1);
    for (let k = 0; k < 3; k++) line(21 + k * 1.8, 34.6 + bob, 22 + k * 1.8, 32.6 + bob, B, 1.4);
    // 前ひれ
    const fl = Math.sin(p * 2) * 2;
    part(() => {
      seg(27, 39 + bob, 31 + fl, 49 + bob, 3.6, 2.8, (x, y, u, v) => 0.5 + v * 0.3);
      line(27, 38 + bob, 32.6 + fl, 46.5 + bob, W, 1.6);
    });
    // 海草
    [[6, 14, 0], [10, 20, 1.4], [15, 13, 2.6], [20, 17, 3.9], [24, 10, 5]].forEach((s, i) => {
      part(() => {
        const n = s[1];
        const pts = [];
        for (let k = 0; k <= 6; k++) {
          const u = k / 6;
          pts.push([s[0] + Math.sin(p * 2 + s[2] - u * 3) * u * 2.4, 58.5 - n * u]);
        }
        curve(pts, 1.8, 0.9, i % 2 ? 0.14 : 0.42);
        curve(pts, 0.4, 0.3, W);
      });
    });
    // くわえた海草
    part(() => {
      seg(8, 45 + bob, 5 + chew, 50 + bob, 1.3, 0.8, 0.45);
      seg(12, 45 + bob, 14 - chew, 49 + bob, 1.3, 0.6, 0.2);
    });
    // 泡
    [[8, 30, 0], [13, 22, 17], [44, 18, 31], [52, 50, 9], [38, 54, 25]].forEach((b, i) => {
      const k = (t + b[2]) % N;
      const y = b[1] - k * 16 / N, x = b[0] + Math.sin(k * Math.PI * 4 / N);
      if (y < 5) return;
      const r = i % 2 ? 1.5 : 2.3;
      part(() => {
        ell(x, y, r, r, (lx, ly, nx, ny) => (nx * nx + ny * ny > 0.3 || (nx < -0.1 && ny < -0.1) ? W : B));
      }, 1);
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
return dugong_mono;
},
function(){
const mango_sticky_rice_mono = (() => {
  // マンゴーともち米の甘味（1bit 12fps 48コマ）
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
    // 皿
    part(() => {
      ell(34, 51, 30, 12, (x, y, nx, ny) => clamp(0.38 - nx * 0.25 - ny * 0.1));
      part(() => {
        ell(34, 49, 27, 10, (x, y, nx, ny) => (nx * nx + ny * ny > 0.72 ? (ny < 0 ? 0.62 : 1) : ny < -0.2 ? 0.86 : 0.97));
      }, 1);
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8 + 0.2;
        ell(34 + Math.cos(a) * 28.6, 50 + Math.sin(a) * 11, 0.9, 0.6, W);
      }
    });
    // バナナの葉
    part(() => {
      poly([[9, 50], [20, 38], [40, 43], [46, 53], [24, 57]], (x, y) => (mod(x + y * 1.5, 5) < 0.8 ? 0.04 : y < 47 ? 0.45 : 0.24));
      line(10, 50, 44, 52, W, 1.6);
    });
    // もち米
    part(() => {
      ell(46, 44, 14, 11, [0.72, 1.1]);
      for (let i = 0; i < 46; i++) {
        const x = 34 + (i * 17) % 25, y = 36 + (i * 11) % 16;
        const nx = (x - 46) / 12, ny = (y - 44) / 9;
        if (nx * nx + ny * ny < 1) {
          line(x, y + 1.3, x + 1.8, y + 0.6, B, 1.2);
          line(x, y, x + 1.6, y - 0.6, W, 1.8);
        }
      }
    });
    // かかったソース
    const flow = (t % 24) / 24;
    part(() => {
      ell(45, 36, 9, 4, W);
      seg(39, 36, 38, 42 + flow * 3, 2, 1.6, W);
      seg(48, 37, 49, 45 + Math.sin(p) * 2, 1.9, 1.4, W);
      seg(53, 38, 56, 43, 1.9, 1.1, W);
    });
    // マンゴーの切り身
    [[13, 43], [19, 45], [25, 46], [31, 47]].forEach((m) => {
      part(() => {
        const x = m[0], y = m[1];
        poly([[x - 4, y - 7], [x + 1, y - 10], [x + 6, y - 6], [x + 8, y + 3], [x + 5, y + 9], [x + 1, y + 8], [x - 3, y]], (xx, yy) => {
          const d = (xx - x) - (yy - y) * 0.35;
          return d < -1.5 ? 1 : d < 0.5 ? 0.88 : d < 3 ? 0.72 : d < 5 ? 0.55 : 0.36;
        });
        line(x - 1.4, y - 6, x + 1.4, y + 4, W, 2.4);
      });
    });
    // 黒ゴマ
    [[42, 36], [50, 35], [46, 38], [53, 40], [44, 33.5]].forEach(c => { ell(c[0], c[1], 0.8, 0.6, B); });
    // 葉
    const sw = Math.sin(p) * 2;
    part(() => {
      seg(54, 37, 56 + sw, 27, 0.8, 0.8, 0.2);
      part(() => { ell(52 + sw, 27, 5.2, 2.9, [0.12, 0.8]); line(48 + sw, 28, 55.5 + sw, 26, W, 1.6); });
      part(() => { ell(60 + sw, 30, 4, 2.5, [0.05, 0.6]); line(57.5 + sw, 29.4, 62 + sw, 30.6, W, 1.4); });
    });
    // ソースの器
    const tilt = -0.55 + Math.sin(p) * 0.06;
    part(() => {
      xf(tilt, 34, 14, 0, 0);
      seg(39, 11, 45, 13, 1.7, 1.7, 0.6);
      poly([[23, 9], [39, 9], [36, 20], [28, 20]], (x, y) => (x < 28 ? 1 : x < 34 ? 0.82 : 0.5));
      part(() => { rect(27, 13, 10, 2.4, (x) => (mod(x, 2.4) < 1.2 ? 0.08 : 0.35)); }, 1);
      part(() => { ell(31, 9, 8, 2.4, W); poly([[24, 8], [20, 11], [25, 13]], 0.9); });
      xf(0);
    });
    // 注がれる筋
    part(() => {
      shape(24, 17, 42, 35, (x, y) => {
        const w = mod(y + 48 - t * 2, 8) < 2 ? 0.7 : 0;
        const d = x - (27 + Math.sin(y * 0.3 - p * 2) * 0.8 + (y - 17) * 0.55);
        return d >= -0.3 && d <= 2 + w ? W : null;
      });
    }, 1);
    if (t % 12 < 6) part(() => { ell(33, 33, 0.8, 0.8, W); ell(48, 31, 0.8, 0.8, W); }, 1);
    spark(17, 36, t % 24 < 6 ? 2.2 : 0);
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
return mango_sticky_rice_mono;
},
function(){
const rakugo_teller_mono = (() => {
  // 落語家（1bit 12fps 48コマ）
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
    const c = t % 24;
    const up = c < 8 ? c / 8 : c < 18 ? 1 : (24 - c) / 6;
    const slurp = c >= 8 && c < 18;
    const lean = up * 2;
    const skin = (x, y, nx, ny) => clamp(1.04 - Math.max(0, nx * 0.35 + ny * 0.45));
    // 座布団
    part(() => {
      poly([[10, 49], [58, 49], [64, 59], [4, 59]], (x, y) => (mod(x + y, 5) < 1 && mod(x - y, 5) < 1 ? W : y < 52 ? 0.6 : 0.45));
      part(() => { poly([[4, 59], [64, 59], [62, 63], [6, 63]], 0.2); }, 1);
      line(10, 49.5, 58, 49.5, W, 2);
      part(() => { rect(32, 59, 4, 2.4, W); }, 1);
    });
    part(() => { ell(6, 61, 2, 2.4, 0.85); }); part(() => { ell(62, 61, 2, 2.4, 0.65); });
    // 正座の脚
    part(() => {
      ell(34, 51, 23, 8, [0.02, 0.4]);
      line(34, 46, 34, 58, W, 1.6);
      curve([[15, 52], [22, 49], [29, 53]], 0.45, 0.45, 0.75);
      curve([[53, 52], [46, 49], [39, 53]], 0.45, 0.45, 0.6);
    });
    // 胴
    part(() => {
      poly([[24, 28], [44, 28], [50, 49], [18, 49]], (x, y) => (x < 27 ? 0.34 : x < 40 ? 0.18 : 0.07));
      part(() => {
        poly([[28, 28], [40, 28], [34, 40]], W);
        poly([[31, 28], [37, 28], [34, 34]], 0.85);
      });
      line(27, 28, 34, 41.5, W, 1.5); line(41, 28, 34, 41.5, W, 1.5);
      part(() => { rect(21, 43, 27, 4, (x, y) => (y < 43.6 ? 1 : mod(x + y, 3) < 1 ? 0.25 : 0.8)); }, 1);
    });
    // 頭
    part(() => {
      part(() => { ell(21.5, 19 + lean, 2.5, 3, 0.9); ell(46.5, 19 + lean, 2.5, 3, 0.7); });
      part(() => { ell(34, 17 + lean, 13, 12.5, skin); });
    });
    part(() => {
      ell(34, 11 + lean, 13.5, 8.5, (x, y) => (y > 12 + lean && Math.abs(x - 34) < 10 ? null : 0.04));
      rect(21, 12 + lean, 3, 6, 0.04); rect(44, 12 + lean, 3, 6, 0.04);
      curve([[25, 10 + lean], [28, 6.6 + lean], [34, 5 + lean]], 0.4, 0.5, W);
      line(31, 6.5 + lean, 28.5, 11 + lean, 0.6, 1.6);
    });
    // 顔
    const ey = 17 + lean;
    line(26, ey - 2.8, 30.5, ey - 3.2, B, 2.4); line(37.5, ey - 3.2, 42, ey - 2.8, B, 2.4);
    if (slurp) {
      curve([[26, ey + 1], [28, ey - 0.4], [30, ey + 1]], 0.55, 0.55, B);
      curve([[38, ey + 1], [40, ey - 0.4], [42, ey + 1]], 0.55, 0.55, B);
    } else {
      ell(28, ey, 1.6, 1.9, B); ell(40, ey, 1.6, 1.9, B);
      ell(27.5, ey - 0.7, 0.65, 0.65, W); ell(39.5, ey - 0.7, 0.65, 0.65, W);
    }
    for (let k = 0; k < 3; k++) {
      line(23.5 + k * 1.6, ey + 5.6, 24.5 + k * 1.6, ey + 4, B, 1.2);
      line(41 + k * 1.6, ey + 5.6, 42 + k * 1.6, ey + 4, B, 1.2);
    }
    line(33.8, ey + 2.4, 34.6, ey + 3.4, B, 1.5);
    if (slurp) { part(() => { ell(34, ey + 7, 2.3, 2.3, B); ell(34, ey + 8.2, 1.2, 0.8, 0.6); }, 1); }
    else curve([[30.5, ey + 5.4], [32, ey + 6.6], [36, ey + 6.6], [37.5, ey + 5.4]], 0.55, 0.55, B);
    // 手ぬぐいを持つ左手
    part(() => {
      seg(23, 32, 14, 41, 4.5, 4.5, 0.3);
      seg(14, 41, 22, 43, 4, 3.5, 0.14);
      line(21, 29, 11.5, 39, W, 1.6);
    });
    part(() => {
      poly([[17, 36], [30, 36], [29, 44], [18, 44]], (x, y) => (y < 38 ? 1 : x > 26 ? 0.75 : 0.96));
      for (let x = 19.5; x < 29; x += 2.6) line(x, 39.5, x, 42, 0.1, 2);
      line(19, 39, 28, 39, B, 1.5);
    });
    part(() => { ell(23, 44, 4, 2.8, skin); line(22, 42.5, 22, 45, B, 1.2); line(24.5, 42.5, 24.5, 45, B, 1.2); });
    // 扇子を持つ右手
    const hx = 42 - up * 2, hy = 39 - up * 8;
    part(() => {
      seg(45, 32, 53, 42, 4.5, 4.5, 0.12);
      seg(53, 42, hx + 3, hy + 2, 3.8, 3, 0.26);
      line(47, 29.5, 56, 41, W, 1.6);
    });
    const tx = 27 + up * 7, ty = 36 - up * 12 + (up > 0.9 ? lean : 0);
    part(() => {
      seg(hx + 1, hy, tx, ty, 1.7, 1.3, (x, y, u, v) => (v < -0.1 ? 1 : 0.7));
      ell(tx, ty, 1, 1, 0.3);
    });
    part(() => { ell(hx, hy + 1, 3.4, 3, skin); line(hx - 2, hy + 1, hx + 0.5, hy + 0.2, B, 1.2); });
    // すする麺の気配
    if (slurp) {
      const o = c % 4 < 2 ? 0 : 1;
      part(() => {
        line(52, 17 + o, 56, 13.5 + o, W, 2.4); line(53, 23 + o, 58, 23 + o, W, 2.4); line(52, 28 - o, 56.5, 30.5 - o, W, 2.4);
      }, 1);
      for (let y = 0; y < 6; y++) part(() => { ell(30 + Math.sin((y + c) * 1.4), ty + 2 + y, 0.6, 0.7, W); }, 1);
    } else {
      for (let k = 0; k < 3; k++) {
        const u = (t + k * 8) % 24;
        const x = 11 + k * 4, y = 33 - u / 2;
        part(() => { curve([[x + Math.sin(u / 3), y + 1.5], [x + Math.sin((u + 2) / 3), y], [x + Math.sin((u + 4) / 3), y - 1.5]], 0.6, 0.45, W); }, 1);
      }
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
return rakugo_teller_mono;
},
function(){
const daphnia_mono = (() => {
  // ミジンコ（1bit 12fps 48コマ）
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
    const c = t % 24;
    const hop = c < 6 ? -c : -6 + (c - 6) / 3;
    const dy = hop + 3;
    const beat = c < 6 ? c / 6 : 1 - (c - 6) / 18;
    // 尾の棘
    part(() => { seg(43, 46 + dy, 56, 57 + dy, 2.3, 0.6, (x, y, u, v) => (v < 0 ? 1 : 0.6)); });
    const antenna = (ox, oy, ang, tone) => {
      part(() => {
        const ex = ox + Math.cos(ang) * 13, ey = oy + Math.sin(ang) * 13;
        seg(ox, oy, ex, ey, 2.6, 1.8, tone);
        [-0.55, 0.05, 0.6].forEach(d => {
          const bx = ex + Math.cos(ang + d) * 10, by = ey + Math.sin(ang + d) * 10;
          seg(ex, ey, bx, by, 1.2, 0.6, tone);
          seg((ex + bx) / 2, (ey + by) / 2, (ex + bx) / 2 + Math.cos(ang + d + 0.8) * 5, (ey + by) / 2 + Math.sin(ang + d + 0.8) * 5, 0.7, 0.5, tone);
        });
        line(ox, oy, ex, ey, B, 1.2);
      });
    };
    antenna(34, 25 + dy, -1.9 + beat * 2.0, 0.66);
    // 透ける体
    const glass = (x, y, nx, ny) => {
      const d = nx * nx + ny * ny;
      if (d > 0.74) return 0.72 - nx * 0.15 - ny * 0.15;
      if (d > 0.62 && nx + ny < -0.2) return W;
      return mod(x + y, 6) < 0.7 && nx > 0.1 ? 0.55 : 0.97;
    };
    part(() => { ell(36, 34 + dy, 16, 18, glass); });
    // 頭と口先
    part(() => {
      ell(24, 25 + dy, 11, 10, (x, y, nx, ny) => (nx * nx + ny * ny > 0.72 ? 0.75 : 0.97));
      poly([[14, 26 + dy], [22, 30 + dy], [13, 39 + dy], [17, 32 + dy]], 0.78);
    });
    // 腸
    const pts = [[25, 31], [31, 28], [38, 29], [43, 34], [44, 41], [40, 46], [36, 45]].map(q => [q[0], q[1] + dy]);
    part(() => { curve(pts, 2.8, 2.8, 0.18); });
    for (let i = 0; i < pts.length - 1; i++) {
      const u = (t / 8) % 1;
      ell(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u - 0.4, 1, 1, W);
    }
    // 心臓と卵
    const hb = t % 6 < 3 ? 3.1 : 2.2;
    part(() => { ell(41, 23.5 + dy, hb, hb, 0.36); ell(40.2, 22.7 + dy, 0.8, 0.8, W); }, 1);
    [[30, 39], [34, 41], [31, 44]].forEach(e => { part(() => { ell(e[0], e[1] + dy, 2.3, 2.3, [0.3, 1]); }, 1); });
    // 脚
    for (let i = 0; i < 4; i++) {
      const o = Math.sin(p * 6 + i * 1.3) * 2;
      line(23 + i * 2, 36 + i * 3 + dy, 26 + i * 2 + o, 40 + i * 3 + dy, B, 2);
    }
    // 一つ目
    part(() => {
      ell(20, 22 + dy, 5.5, 5.5, [0, 0.2]);
      ell(18.2, 20 + dy, 1.5, 1.5, W); ell(22, 24 + dy, 0.8, 0.8, W);
    });
    // 体のつや
    curve([[45.5, 25 + dy], [48.5, 30 + dy], [48.5, 35 + dy]], 0.5, 0.35, W);
    // 手前の触角
    antenna(30, 28 + dy, -0.75 + beat * 1.5, 0.95);
    // 水の粒
    [[8, 50], [56, 14], [11, 10], [58, 40], [24, 60]].forEach((b, i) => {
      const y = b[1] - ((t + i * 11) % 24) / 4;
      part(() => { ell(b[0] + 0.5, y + 0.5, 1.2, 1.2, W); }, 1);
    });
    if (c > 1 && c < 8) for (let k = 0; k < 3; k++) part(() => { line(30 + k * 7, 57 - k, 30 + k * 7, 60.5 - k, W, 2); }, 1);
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
return daphnia_mono;
},
function(){
const height_meter_mono = (() => {
  // 身長計（1bit 12fps 48コマ）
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
    const top = 10, low = 31;
    let y;
    if (t < 6) y = top;
    else if (t < 20) { const u = (t - 6) / 14; y = top + (low - top) * u * u; }
    else if (t < 24) y = low - [2, 1, 0, 0][t - 20];
    else if (t < 32) y = low;
    else { const u = (t - 32) / 16; y = low - (low - top) * (0.5 - 0.5 * Math.cos(u * Math.PI)); }
    y = Math.round(y);
    // 台
    part(() => {
      poly([[10, 52], [54, 52], [60, 58], [5, 58]], (x, yy) => (yy < 54 ? 1 : 0.86));
      part(() => { poly([[5, 58], [60, 58], [59, 63], [6, 63]], (x, yy) => (yy < 60 ? 0.6 : 0.3)); }, 1);
    });
    // 足形マット
    part(() => {
      ell(28, 55, 13, 2.6, 0.48);
      ell(23, 55, 4, 1.4, 0.06); ell(33, 55, 4, 1.4, 0.06);
    }, 1);
    // 支柱
    part(() => {
      rect(41, 7, 12, 47, (x) => (x < 43 ? 1 : x < 49 ? 0.95 : 0.6));
      for (let k = 11; k < 52; k += 3) {
        const long = (k - 11) % 9 === 0;
        line(41, k, long ? 48 : 44.5, k, B, long ? 2.4 : 1.6);
        if (long) rect(49.5, k - 1, 2, 2.4, 0.2);
      }
    });
    part(() => { rect(40, 3, 14, 5, (x, yy) => (yy < 4.6 ? 0.9 : mod(x, 3) < 0.8 ? 0.15 : 0.45)); });
    part(() => { rect(39, 50, 16, 5, (x, yy) => (yy < 51 ? 0.9 : x > 50 ? 0.15 : 0.45)); });
    // 頭当て板
    part(() => {
      rect(13, y + 2, 28, 5, (x, yy) => (yy < y + 3.4 ? 0.9 : yy < y + 5.4 ? 0.45 : 0.15));
      rect(10, y + 3, 4, 3, 0.3);
      line(14, y + 2.6, 37, y + 2.6, W, 2);
    });
    part(() => {
      rect(38, y - 1, 17, 11, (x) => (x < 40 ? 1 : x < 49 ? 0.82 : 0.55));
      part(() => {
        rect(40, y + 1.5, 9, 6, B);
        line(41, y + 3, 47, y + 3, W, 2); line(41, y + 5.4, 44, y + 5.4, W, 2);
      });
      part(() => { ell(52, y + 4, 2, 2, [0.05, 0.8]); }, 1);
    });
    // こつん
    if (t >= 20 && t < 28) {
      const r = (t - 20) >> 1;
      const yy = low + 9;
      [[14 - r, yy + r], [22, yy + 2 + r], [31 + r, yy + r]].forEach(q => { spark(q[0], q[1], t < 24 ? 2.4 : 1.2); });
      part(() => { line(9 - r, low + 2 - r, 6 - r, low - 1 - r, W, 2.4); line(9 - r, low + 6, 5 - r, low + 6, W, 2.4); }, 1);
    }
    if (t >= 6 && t < 20) {
      part(() => { for (const q of [[16, 3], [26, 5], [36, 3]]) line(q[0], y - q[1] - 3, q[0], y - q[1], W, 2); }, 1);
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
return height_meter_mono;
}
]);
