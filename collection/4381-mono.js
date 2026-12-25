window.pixelBatch("4381-mono",[
function(){
const bagatelle_board_mono = (() => {
  // コリントゲーム　1bit 12fps 48コマ
  const K = 2.05, CX = 36, CY = 36.8;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    part(() => {
      poly([[16, 5], [56, 5], [67, 62], [5, 62]], wood(0.4, 2.1));
      hair(16.5, 5.5, 5.8, 61.5, 1, 2);
      rect(5, 62, 63, 5, 0.18);
      rect(6, 62, 61, 1.2, 1);
    });
    // 遊技面
    part(() => {
      ell(36, 19, 19, 11, 0.94);
      poly([[17, 19], [55, 19], [62, 59], [10, 59]], (x, y) => (x + Math.floor(y / 7)) % 9 === 0 ? 0.7 : 0.94);
    });
    ln(48, 24, 54, 59, 0.9, 0);
    hair(46.8, 24, 52.8, 59, 2);
    // 得点穴(縁の模様違い)
    const holes = [[18, 53, 0.45], [28, 53, 0], [38, 53, 0.7], [47, 53, 0.45], [33, 32, 0.2]];
    for (const [x, y, ring] of holes) {
      ell(x, y, 4.8, 3.8, 0);
      ell(x, y, 4, 3, ring === 0 ? 1 : ring);
      ell(x, y, 2.9, 2.2, 0);
      hair(x - 1.6, y + 1.4, x + 1.6, y + 1.4, 1);
    }
    const pins = [[24, 20], [33, 17], [42, 20], [20, 30], [26, 26], [40, 26], [45, 33], [18, 40], [26, 38], [34, 41], [42, 39], [49, 44], [22, 46], [31, 47], [40, 47], [14, 49], [28, 33], [38, 34]];
    for (const [x, y] of pins) {
      ln(x + 0.8, y + 0.6, x + 2.4, y + 1.2, 0.55, 0.35);
      ell(x + 0.3, y, 1.35, 1.35, 0);
      ell(x, y - 0.3, 0.6, 0.6, 1);
    }
    // 玉の道筋
    const path = [[0, 56, 50], [8, 56, 50], [14, 51, 22], [18, 42, 12], [22, 31, 11], [26, 23, 17], [29, 29, 23], [32, 23, 30], [35, 31, 37], [38, 27, 43], [41, 32, 44], [44, 28, 53], [47, 28, 53]];
    let bx = 56, by = 50;
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i], b = path[i + 1];
      if (f >= a[0] && f <= b[0]) {
        const u = (f - a[0]) / (b[0] - a[0]);
        bx = a[1] + (b[1] - a[1]) * u;
        by = a[2] + (b[2] - a[2]) * u - (i > 4 ? Math.sin(u * Math.PI) * 2 : 0);
      }
    }
    // ばね式の打ち出し棒
    const pull = f >= 40 ? 4 * ease((f - 40) / 6) : f < 6 ? 4 : 0;
    const top = 54 + Math.round(pull);
    part(() => {
      for (let y = top; y < 64; y += 2) rect(54 + (y - top) / 6, y, 5, 1, 1);
      rect(54, top - 1, 5, 2, 0.7);
      rect(56, 63, 3, 2 + Math.round(pull / 2), 0.5);
      ell(57.5, 65 + Math.round(pull / 2), 3.2, 2.5, [0, 0.55]);
    });
    if (f >= 46) by = 50 + pull;
    if (f < 6) by = 54;
    if (f >= 6 && f < 8) by = 50;
    // 銀玉
    part(() => { ell(bx, by, 3.3, 3.3, [0, 0.9]); ell(bx - 1.1, by - 1.1, 0.9, 0.9, 1); });
    if (f >= 44) star(28, 53, 1.4);
    if (f > 25 && f < 29) star(26, 17, 2.2);
    if (f > 34 && f < 38) star(32, 38, 2.2);
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bagatelle_board_mono;
},
function(){
const cherry_blossom_river_mono = (() => {
  // 桜並木の川辺　1bit 12fps 48コマ
  const K = 2.05, CX = 36, CY = 36;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    part(() => { rect(5, 7, 62, 58, 0); rect(4, 8, 64, 56, 0); });
    CL = [4.5, 8, 66.5, 63];
    // 空と遠景
    rect(4, 7, 64, 28, (x, y) => clamp(0.55 + (y - 8) / 44));
    ell(20, 34, 22, 10, 0.55);
    ell(52, 35, 24, 11, 0.38);
    ell(36, 34, 30, 4, 0.92);
    for (let i = 0; i < 40; i++) ell(8 + hash(i) * 56, 30 + hash(i, 1) * 5, 0.8, 0.8, i % 2 ? 1 : 0.2);
    hair(4, 34.4, 68, 34.4, 2);
    // 川面: 横縞の反射
    rect(4, 35, 64, 30, (x, y) => {
      const w = Math.sin(y * 2.4 + Math.sin(x * 0.4 + y) * 1.2);
      return w > 0.86 ? 0.85 : y < 40 ? 0.35 : y < 50 ? 0.16 : 0.05;
    });
    for (let i = 0; i < 16; i++) {
      const x = 16 + hash(i, 2) * 40 + Math.round(2 * Math.sin(TAU * t + i)), y = 41 + Math.floor(hash(i, 3) * 22);
      hair(x, y, x + 3, y, 1);
    }
    // 両岸
    const grass = (x, y) => hash(Math.floor(x * 1.3), Math.floor(y * 0.8)) < 0.07 ? 0 : 1;
    part(() => { poly([[3, 33], [27, 34], [19, 45], [13, 55], [11, 66], [3, 66]], grass); });
    part(() => { poly([[69, 33], [45, 34], [53, 45], [59, 55], [61, 66], [69, 66]], (x, y) => grass(x, y) * 0.86); });
    part(() => { ln(27, 34.5, 19, 45, 0.7, 0); ln(19, 45, 13, 55, 0.8, 0); ln(13, 55, 11, 65, 0.9, 0); ln(45, 34.5, 53, 45, 0.7, 0); ln(53, 45, 59, 55, 0.8, 0); ln(59, 55, 61, 65, 0.9, 0); }, 0);
    // 橋と映り込み
    const deck = (x) => 37 - 6 * Math.sin((x - 17) / 38 * Math.PI);
    part(() => {
      for (let x = 17; x <= 54; x++) {
        ln(x, deck(x) + 1, x + 1, deck(x + 1) + 1, 1.5, 0.12);
        ln(x, deck(x) - 4, x + 1, deck(x + 1) - 4, 0.65, 0.12);
      }
      for (let x = 18; x <= 55; x += 6) ln(x, deck(x) - 5, x, deck(x), 0.8, 0.12);
      rect(24, 36, 2, 7, 0); rect(46, 36, 2, 7, 0);
    }, 1, 1);
    for (let x = 17; x < 55; x++) hair(x, deck(x), x + 1, deck(x + 1), 1);
    hair(23, 44, 28, 44, 2, 2); hair(45, 44, 50, 44, 2, 2); hair(24, 46.5, 27, 46.5, 2, 2); hair(46, 46.5, 49, 46.5, 2, 2);
    // 幹と枝
    part(() => { ln(10, 52, 8, 26, 2.2, 0.12); ln(8, 32, 20, 24, 1.2, 0.12); hair(9, 30, 10.5, 50, 1); }, 1, 1);
    part(() => { ln(62, 54, 64, 24, 2.4, 0.05); ln(64, 32, 52, 22, 1.2, 0.05); hair(62.5, 30, 61.5, 50, 1); }, 1, 1);
    // 満開の花房
    const bloom = (x, y, r, s) => {
      part(() => {
        ell(x, y, r, r * 0.8, 0.72);
        for (let i = 0; i < 6; i++) ell(x + Math.cos(i * 1.05 + s) * r * 0.75, y + Math.sin(i * 1.05 + s) * r * 0.55, r * 0.38, r * 0.34, 0.8);
        ell(x - r * 0.2, y - r * 0.2, r * 0.72, r * 0.52, 0.92);
        ell(x - r * 0.35, y - r * 0.3, r * 0.45, r * 0.3, 1);
        for (let i = 0; i < r * 1.6; i++) {
          const u = x + (hash(i, s) - 0.5) * r * 1.5, v = y + (hash(i, s + 1) - 0.5) * r * 1.1;
          hair(u - 0.5, v, u + 0.5, v, 2); hair(u, v - 0.5, u, v + 0.5, 2);
          hair(u, v, u, v, 1);
        }
      }, 2, 2);
    };
    bloom(9, 15, 9, 1); bloom(20, 12, 7, 2); bloom(8, 26, 8, 3); bloom(20, 24, 7, 4); bloom(27, 17, 5, 9);
    bloom(63, 15, 10, 5); bloom(51, 12, 6, 6); bloom(63, 28, 8, 7); bloom(52, 22, 7, 8);
    // 舞う花びら
    for (let i = 0; i < 16; i++) {
      const p = wrap(hash(i, 5) + t);
      const x = 12 + hash(i, 6) * 46 + 4 * Math.sin(TAU * (t + hash(i))), y = 14 + p * 34;
      part(() => { ell(x, y, f % 8 < 4 ? 1.3 : 0.8, f % 8 < 4 ? 0.8 : 1.3, 1); }, 2, 1);
    }
    // 流れる花びら
    for (let i = 0; i < 14; i++) {
      const p = wrap(hash(i, 8) + t);
      const y = 45 + p * 19, x = 36 + (hash(i, 9) - 0.5) * (14 + p * 30) + Math.sin(TAU * t + i) * 1.5;
      part(() => { ell(x + 0.5, y, 1.4, 0.7, 1); }, 2, 1);
    }
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cherry_blossom_river_mono;
},
function(){
const milkyway_mountain_hut_mono = (() => {
  // 天の川と山小屋　1bit 12fps 48コマ
  const K = 2.05, CX = 36, CY = 36;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  // 静止部分は初回だけ描いて使い回す (sky: 枠と夜空, land: 山・木・小屋)
  let sky = null, land = null;
  function drawSky() {
    part(() => { rect(5, 7, 62, 58, 0); rect(4, 8, 64, 56, 0); });
    CL = [4.5, 8, 66.5, 63];
    // 夜空と天の川
    rect(4, 7, 64, 58, (x, y, px, py) => {
      const d = (y - (50 - x * 0.62)) * 0.85 + 2.5 * Math.sin(x * 0.23);
      const n = hash(px, py);
      const band = Math.exp(-d * d / 26);
      const rift = Math.abs(d - 1 - Math.sin(x * 0.5)) < 1.1 ? 0.35 : 1;
      if (n < band * rift * 0.16) return 1;
      return Math.max(y > 34 ? (y - 34) / 90 : 0, band * rift * 0.62);
    });
  }
  function scene(f, t) {
    if (!sky) {
      drawSky(); sky = base.slice();
      base.fill(0); drawLand(); land = base.slice();
    }
    base.set(sky);
    CL = [4.5, 8, 66.5, 63];
    for (let i = 0; i < 46; i++) {
      const x = 6 + Math.floor(hash(i, 1) * 60), y = 9 + Math.floor(hash(i, 2) * 34);
      const tw = wrap(t * 2 + hash(i, 3));
      if (i < 9) { if (tw < 0.5) star(x, y, tw < 0.25 ? 1.8 : 1); else hair(x, y, x, y, 1, 2); }
      else hair(x, y, x, y, 1, tw < 0.7 ? 2 : 1);
    }
    // 流れ星
    if (f >= 14 && f < 28) {
      const p = (f - 14) / 13;
      const x = 14 + p * 40, y = 10 + p * 17;
      const len = 13 * Math.sin(Math.PI * clamp(p * 0.9 + 0.05));
      hair(x - len, y - len * 0.42, x, y, 1);
      hair(x - len * 0.6, y - len * 0.25, x, y, 1, 2);
      star(x, y, 1.3);
    }
    for (let i = 0; i < S * S; i++) if (land[i]) base[i] = land[i];
    dynamic(f, t);
  }
  function drawLand() {
    CL = [4.5, 8, 66.5, 63];
    // 稜線(白い輪郭で夜空と分ける)
    part(() => { poly([[3, 51], [13, 40], [20, 45], [31, 34], [39, 43], [46, 39], [55, 46], [62, 38], [69, 44], [69, 66], [3, 66]], 0); }, 1, 1);
    const snow = (pts) => poly(pts, 0.45);
    snow([[31, 35], [25, 41], [28, 40], [30, 42], [32, 39], [35, 41]]);
    snow([[13, 41], [9, 45], [12, 44], [14, 46], [16, 43]]);
    snow([[62, 39], [58, 43], [61, 43], [63, 45], [65, 42]]);
    part(() => { poly([[3, 56], [22, 51], [42, 55], [69, 50], [69, 66], [3, 66]], (x, y) => hash(Math.floor(x * 2), Math.floor(y * 2)) < 0.06 ? 1 : 0); }, 1, 1);
    // 針葉樹
    for (const [tx, ty, h] of [[9, 63, 14], [15, 64, 10], [62, 62, 13], [56, 64, 9]]) {
      part(() => {
        for (let k = 0; k < 3; k++) {
          const top = ty - h + k * h * 0.24, w = 2 + k * 1.1;
          poly([[tx, top], [tx - w, top + h * 0.42], [tx + w, top + h * 0.42]], 0);
        }
        rect(tx - 0.5, ty - 3, 1.4, 3, 0);
      }, 1, 1);
    }
    // 山小屋
    part(() => {
      rect(25, 49, 22, 13, (x, y) => wrap(y / 3) < 0.28 ? 0 : x < 40 ? 0.7 : 0.4);
      rect(42, 43, 4, 6, 0.55);
      rect(41.5, 42, 5, 1.4, 1);
    }, 1, 1);
    part(() => {
      poly([[21, 50.5], [36, 39.5], [51, 50.5]], (x, y) => Math.sin((y * 2.6) + (x > 36 ? 1 : 0)) > 0.5 ? 0.5 : 0.08);
      hair(21.5, 50, 36, 39.8, 1, 2); hair(36, 39.8, 50.5, 50, 1, 2);
    });
  }
  function dynamic(f, t) {
    const dim = f % 10 < 2;
    part(() => { rect(28, 52, 7, 6, dim ? 0.82 : 1); hair(31.2, 52, 31.2, 57.6, 2); hair(28, 54.8, 34.6, 54.8, 2); });
    part(() => { rect(39, 53, 5, 9, 0.15); rect(40, 54, 3, 3, dim ? 0.82 : 1); hair(42.4, 58, 42.4, 58, 1, 2); });
    // 漏れる灯り
    rect(26, 62.4, 12, 1.6, 0.55); rect(38, 62.4, 8, 1.6, 0.4);
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 2 + k / 3);
      part(() => { ell(44 + p * 6, 40 - p * 9, 1 + p * 1.5, 1 + p * 1.1, p < 0.6 ? 0.85 : 0.5); }, 2, 1);
    }
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return milkyway_mountain_hut_mono;
},
function(){
const autumn_railway_gorge_mono = (() => {
  // 紅葉渓谷の鉄橋　1bit 12fps 48コマ
  const K = 2.05, CX = 36, CY = 36;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    part(() => { rect(5, 7, 62, 58, 0); rect(4, 8, 64, 56, 0); });
    CL = [4.5, 8, 66.5, 63];
    rect(4, 7, 64, 58, (x, y) => clamp(0.62 + (y - 8) / 40));
    ell(46, 14, 8, 3, 1); ell(51, 16, 7, 2.5, 1); ell(40, 16, 6, 2, 1);
    poly([[14, 38], [30, 22], [38, 28], [46, 21], [60, 38], [60, 50], [14, 50]], (x, y) => y < 27 && x > 42 ? 0.8 : 0.45);
    hair(14, 38, 30, 22, 2); hair(30, 22, 38, 28, 2); hair(38, 28, 46, 21, 2); hair(46, 21, 60, 38, 2);
    // 両側の山肌: 葉むらは模様違いの塊で色の違いを表す
    const tones = [0.3, 0.72, 0.9, 0.12, 0.55, 0.42];
    const hill = (pts, seed, x0, x1) => {
      part(() => { poly(pts, 0.35); });
      for (let i = 0; i < 80; i++) {
        const x = x0 + hash(i, seed) * (x1 - x0), y = 16 + (i / 80) * 48 + hash(i, seed + 1) * 3;
        if (!inside(pts, x, y)) continue;
        const v = tones[Math.floor(hash(i, seed + 2) * 6)];
        ell(x, y, 3.3, 2.9, 0);
        ell(x, y - 0.3, 2.7, 2.3, v);
        ell(x - 0.8, y - 1, 1.3, 1, clamp(v + 0.35));
      }
    };
    hill([[3, 17], [12, 20], [22, 33], [27, 46], [30, 66], [3, 66]], 3, 4, 28);
    hill([[69, 19], [60, 23], [51, 34], [46, 48], [42, 66], [69, 66]], 11, 44, 68);
    // 川
    part(() => { poly([[32, 43], [40, 43], [44, 54], [55, 66], [17, 66], [28, 54]], 1); }, 2, 2);
    part(() => { poly([[34, 44], [38, 44], [41, 54], [50, 66], [22, 66], [31, 54]], (x, y) => Math.sin(y * 2.2 + Math.sin(x * 0.9)) > 0.8 ? 0.8 : 0.04); }, 0);
    for (let i = 0; i < 7; i++) {
      const p = wrap(t + i / 7);
      const y = 45 + p * 19, x = 36 + (hash(i, 4) - 0.5) * (3 + p * 14);
      hair(x - 1.2, y, x + 1.2, y, 1, 2);
    }
    // 鉄橋
    part(() => {
      rect(3, 37, 66, 3, 0.12);
      for (let x = 4; x < 68; x += 8) { ln(x, 40, x + 4, 45, 0.55, 0); ln(x + 4, 45, x + 8, 40, 0.55, 0); }
      rect(3, 44.6, 66, 1.4, 0);
      for (const x of [21, 49]) { ln(x, 45, x - 2, 60, 1, 0); ln(x + 2, 45, x + 4, 60, 1, 0); ln(x - 1, 53, x + 3, 53, 0.6, 0); }
    }, 1, 1);
    hair(3, 37.4, 69, 37.4, 1);
    // 二両の列車
    const tx = Math.round(-36 + t * 112);
    for (const ox of [0, 17]) {
      const x = tx + ox;
      part(() => {
        rect(x, 29, 15, 7, 1);
        rect(x, 33.4, 15, 2.6, ox ? 0.5 : 0.15);
        rect(x + 1, 27, 13, 2, 0.3);
        for (let k = 2; k < 13; k += 4) { rect(x + k, 30, 3, 3, 0); hair(x + k, 30, x + k + 0.8, 30, 1); }
        rect(x + 2, 36, 3, 1.4, 0); rect(x + 10, 36, 3, 1.4, 0);
      });
    }
    hair(tx + 15, 33.5, tx + 16.5, 33.5, 2, 2);
    // 散る紅葉
    for (let i = 0; i < 14; i++) {
      const p = wrap(hash(i, 14) + t);
      const x = 9 + hash(i, 15) * 52 + 3 * Math.sin(TAU * (p * 2 + hash(i))), y = 9 + p * 56;
      const flip = (f + i) % 8 < 4;
      part(() => {
        poly([[x - 2, y], [x, y - (flip ? 1.9 : 0.9)], [x + 2, y], [x, y + (flip ? 0.9 : 1.9)]], i % 3 ? 1 : 0);
      }, i % 3 ? 2 : 1, 1);
    }
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return autumn_railway_gorge_mono;
},
function(){
const giant_branch_bridge_mono = (() => {
  // 大樹の枝の橋　1bit 12fps 48コマ
  const K = 2.05, CX = 36.5, CY = 37.5;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    const sw = Math.sin(TAU * t);
    const leaf = (x, y, a, lit = 1) => {
      part(() => {
        rot(x, y, a, 4, (u, v) => (u * u / 11 + v * v / 3.4 <= 1) ? (v < 0 ? lit : lit * 0.55) : null);
        hair(x - Math.cos(a) * 2.4, y - Math.sin(a) * 2.4, x + Math.cos(a) * 2, y + Math.sin(a) * 2, 2);
      }, 2, 1);
    };
    // 左の古い幹
    part(() => {
      poly([[6, 12], [15, 14], [16, 58], [20, 66], [4, 66], [6, 55]], (x, y) => Math.sin(x * 2 + Math.sin(y * 0.3) * 2) > 0.8 ? 0 : x < 9 ? 0.8 : x > 13 ? 0.18 : 0.45);
      ell(11, 54, 2, 3.2, 0); ell(11, 54, 0.8, 1.6, 0.6);
    });
    // 右の岩
    part(() => {
      poly([[57, 38], [67, 37], [66, 66], [54, 66], [58, 52]], (x, y) => x < 60 ? 0.92 : x > 63 ? 0.3 : 0.62);
      hair(60, 46, 64, 54, 2, 2); hair(58, 60, 62, 58, 2, 2); hair(64, 54, 63, 62, 2);
    });
    for (const [x, y, a] of [[18, 16, -0.6], [23, 19, 0.4], [50, 21, -2.4], [55, 18, -1.2], [60, 24, 0.2]]) leaf(x, y + Math.round(sw * (x % 2 ? 0.6 : -0.6)), a, 0.3);
    part(() => { ln(20, 33, 18, 20, 1.2, 0.3); ln(52, 31, 56, 21, 1, 0.3); });
    // 太い枝の橋
    const topY = (x) => 31 + 2 * Math.sin((x - 8) / 58 * Math.PI) + 0.8 * Math.sin(x * 0.45);
    const botY = (x) => 45 + 2.5 * Math.sin((x - 8) / 58 * Math.PI) - (x - 8) / 16 + Math.sin(x * 0.3);
    part(() => {
      shape(8, 29, 66, 49, (x, y) => y >= topY(x) && y <= botY(x), (x, y) => {
        const v = (y - topY(x)) / (botY(x) - topY(x));
        if (Math.sin(y * 1.55 + Math.sin(x * 0.2) * 2.2) > 0.86 && hash(Math.floor(x / 7), Math.floor(y * 1.55 / TAU)) < 0.75) return 0;
        return v < 0.18 ? 1 : v < 0.45 ? 0.75 : v < 0.7 ? 0.48 : v < 0.88 ? 0.22 : 0.05;
      });
      ell(31, 41, 4.2, 3, 0); ell(31, 41, 2.8, 1.8, 0.8); ell(31, 41, 1.2, 0.8, 0);
    });
    part(() => {
      ell(66, 37.5, 2.8, 6, 0.9);
      ell(66, 37.5, 1.8, 4.2, 0); ell(66, 37.5, 1.2, 3.2, 0.9); ell(66, 37.5, 0.6, 1.4, 0);
    });
    // 苔
    part(() => {
      for (const [x, y, r] of [[15, 31, 5], [22, 33, 3.5], [40, 33, 4.5], [46, 34, 3], [59, 32, 3.5]]) {
        const moss = (u, v) => hash(Math.floor(u * 1.8), Math.floor(v * 1.8)) < 0.35 ? 0 : v < y - 0.5 ? 0.85 : 0.35;
        ell(x, y, r, 2.4, moss);
        ell(x - 1, y + 2.4, 1, 1.4, moss); ell(x + 2, y + 1.8, 0.9, 1.2, moss);
      }
    }, 2, 1);
    // 揺れる蔓
    for (const [x, y, len, ph] of [[19, 44, 17, 0], [27, 46, 10, 1.7], [42, 46, 19, 3.1], [51, 45, 12, 4.5]]) {
      const off = (k) => Math.sin(TAU * t + ph) * 3 * (k / len) * (k / len) + Math.sin(k * 0.55) * 0.8;
      part(() => { for (let k = 0; k < len; k++) ln(x + off(k), y + k, x + off(k + 1), y + k + 1, 0.55, 0); }, 1, 1);
      for (let k = 6; k <= len; k += 8) leaf(x + off(k) + (k % 4 ? 3 : -2.4), y + k, k % 4 ? 0.5 : 2.6);
      leaf(x + off(len), y + len + 2, 1.5);
    }
    for (const [x, y, a] of [[18, 20, -2.6], [13, 13, -1.8], [8, 12, 3.0], [10, 19, 2.6], [16, 10, -0.8], [57, 19, -0.3], [53, 26, 2.8], [35, 30, -1.2], [38, 31, -0.3]]) leaf(x + Math.round(sw * (y % 3 - 1) * 0.6), y, a + sw * 0.15, x % 2 ? 1 : 0.75);
    // 落ちる一枚
    const lx = 34 + 6 * Math.sin(TAU * t * 2), ly = 14 + t * 50;
    if (ly < 63) leaf(lx, ly, Math.sin(TAU * t * 2) * 1.2 + 0.4);
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return giant_branch_bridge_mono;
},
function(){
const tombolo_sandbar_mono = (() => {
  // 潮の引いた砂の道　1bit 12fps 48コマ
  const K = 2.05, CX = 36, CY = 35;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    // 平らな海面: 暗い水に白い波形を散らす
    part(() => {
      ell(36, 44, 32, 20, 0.55);
      ell(36, 42, 32, 20, (x, y) => {
        const row = Math.floor(y / 4.5), u = wrap((x + row * 4.3 + Math.sin(TAU * t + row) * 1.2) / 9);
        const v = y - row * 4.5 - 2.6 + Math.sin(clamp(u / 0.55) * Math.PI) * 1.3;
        return u < 0.55 && Math.abs(v) < 0.45 ? 1 : 0.14;
      });
    });
    const sand = (y) => {
      const u = (y - 26) / 36;
      return [36 + 7 * Math.sin(u * 4.2) * (1 - u * 0.4), 2.5 + 8 * u * u + 1.5 * (1 - u)];
    };
    const tide = Math.sin(TAU * t + 0.2);
    shape(14, 26, 58, 61.5, null, (x, y) => {
      const [cx, w] = sand(y);
      const hw = w - tide * 1.2, d = Math.abs(x - cx) - hw;
      if (d > 4) return null;
      if (d > 3) return 0.7;
      if (d > 1.8) return 0.5;
      if (d > 0.7) return 1;
      if (d > -0.3) return 0;
      return x > cx + hw * 0.45 ? 0.82 : 0.97;
    });
    for (let i = 0; i < 26; i++) {
      const y = 30 + Math.floor(hash(i, 1) * 31), [cx, w] = sand(y);
      const x = cx + (hash(i, 2) - 0.5) * w * 1.4;
      hair(x, y, x + (i % 3 ? 0.5 : 0), y, 2);
    }
    // 寄せる小波
    for (let k = 0; k < 2; k++) {
      const p = wrap(t * 2 + k / 2);
      const dist = 13 * (1 - p) + 2;
      for (let y = 28; y <= 58; y++) {
        if (Math.sin(y * 0.7 + k * 2) < -0.35) continue;
        const [cx, w] = sand(y), [nx, nw] = sand(y + 1);
        for (const s of [-1, 1]) {
          const x = cx + s * (w + dist) + Math.sin(y * 0.9) * 0.8;
          const x2 = nx + s * (nw + dist) + Math.sin((y + 1) * 0.9) * 0.8;
          if ((x - 36) * (x - 36) / 900 + (y - 41) * (y - 41) / 361 < 0.9) {
            hair(x, y, x2, y + 1, 1, p > 0.6 ? 2 : 1);
          }
        }
      }
    }
    for (let i = 0; i < 5; i++) {
      const y = 34 + i * 6, [cx] = sand(y);
      const p = wrap(t * 2 + hash(i, 5));
      if (p < 0.35) star(cx + (i % 2 ? 2 : -2), y, p < 0.18 ? 1.8 : 1);
    }
    // 小島
    part(() => { ell(36, 25, 16, 6, (x, y) => y > 27.5 ? 0.6 : 0.95); });
    part(() => {
      const bush = (x, y) => hash(Math.floor(x * 1.7), Math.floor(y * 1.7)) < 0.25 ? 0 : y < 19 ? 0.7 : 0.35;
      ell(36, 21, 13, 7, bush); ell(31, 19, 7, 5, bush); ell(43, 20, 6, 4, bush);
    });
    part(() => { poly([[44, 26.5], [50, 20.5], [54, 27]], (x) => x < 50 ? 0.85 : 0.35); hair(46, 24, 50, 21, 1, 2); });
    const sway = Math.round(Math.sin(TAU * t));
    for (const [x, y, r] of [[30, 13, 5.5], [42, 15, 4.5], [37, 9, 5]]) {
      part(() => { rect(x - 1, y + 3, 2, 6, 0.1); });
      part(() => {
        ell(x + sway, y, r, r * 0.75, [0.15, 0.95]);
        for (let i = 0; i < 6; i++) {
          const u = x + sway + (hash(i, x) - 0.5) * r * 1.4, v = y + (hash(i, y) - 0.5) * r;
          hair(u - 0.6, v + 0.5, u, v, 2); hair(u, v, u + 0.6, v + 0.5, 2);
        }
      });
    }
    // かもめ
    const gx = 10 + Math.round(3 * Math.sin(TAU * t)), wing = f % 12 < 6 ? 2 : 0;
    part(() => { ln(gx - 4, 14 - wing, gx, 14, 0.6, 0); ln(gx, 14, gx + 4, 14 - wing, 0.6, 0); }, 1, 1);
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tombolo_sandbar_mono;
},
function(){
const caldera_lake_mono = (() => {
  // カルデラ湖　1bit 12fps 48コマ
  const K = 2.05, CX = 36, CY = 36;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    // 外輪山の外側: 森の斜面
    part(() => {
      poly([[4, 46], [8, 33], [15, 25], [21, 27], [28, 18], [36, 23], [44, 16], [52, 25], [58, 23], [64, 32], [68, 46], [63, 58], [50, 64], [22, 64], [9, 58]], (x, y) => {
        const r = Math.sin(x * 0.55 + y * 0.12) + Math.sin(x * 0.21 - y * 0.3);
        if (hash(Math.floor(x * 1.5), Math.floor(y * 1.5)) < 0.16) return 0;
        return r > 0.7 ? 0.75 : r < -0.8 ? 0.2 : 0.45;
      });
    });
    // 内壁の岩肌
    part(() => {
      poly([[9, 40], [13, 31], [20, 32], [28, 23], [35, 28], [44, 21], [51, 30], [59, 28], [63, 40], [56, 48], [36, 52], [16, 48]], (x, y) => {
        const s = Math.sin(x * 1.25 + Math.sin(y * 0.4) * 2);
        return s > 0.45 ? 0.95 : s < -0.75 ? 0 : s < -0.3 ? 0.35 : 0.65;
      });
      hair(28, 23, 30, 36, 2, 2); hair(44, 21, 42, 35, 2, 2); hair(13, 31, 17, 39, 2, 2); hair(59, 28, 56, 40, 2, 2);
    });
    for (const [a, b, c, d] of [[8, 33, 15, 25], [21, 27, 28, 18], [36, 23, 44, 16], [52, 25, 58, 23]]) hair(a, b + 0.8, c, d + 0.8, 1, 2);
    // 湖と雲の影
    part(() => { ell(36, 43, 25, 11.5, 0); }, 1, 2);
    const sx = -4 + t * 80;
    ell(36, 44, 23.5, 10.2, (x, y) => {
      let shadow = false;
      for (const o of [0, -80]) {
        if (Math.min(Math.hypot((x - sx - o) / 9, (y - 42) / 4), Math.hypot((x - sx - 8 - o) / 7, (y - 45) / 4)) < 1) shadow = true;
      }
      if (shadow) return 0;
      if (Math.sin(y * 2.5 + Math.sin(x * 0.5)) > 0.9) return 0.7;
      return Math.hypot((x - 31) / 11, (y - 39.5) / 3) < 1 ? 0.5 : 0.22;
    });
    for (let i = 0; i < 7; i++) {
      const x = 17 + hash(i, 1) * 36, y = 38 + hash(i, 2) * 12;
      if (wrap(t * 2 + hash(i, 3)) < 0.5) hair(x, y, x + 3, y, 1);
    }
    // 中の小島
    part(() => {
      ell(43, 45, 7, 2.6, 0.95);
      poly([[38, 45], [43, 37.5], [49, 45]], (x, y) => hash(Math.floor(x * 2), Math.floor(y * 2)) < 0.2 ? 0 : x < 43 ? 0.8 : 0.3);
    }, 1, 1);
    hair(38, 48.4, 48, 48.4, 1);
    // 手前の縁の木
    for (let i = 0; i < 13; i++) {
      const x = 12 + i * 4, y = 57 + Math.round(Math.sin(i * 1.9) * 2 - Math.abs(i - 6) * 0.7);
      part(() => { poly([[x - 3.2, y + 4.5], [x, y - 3.5], [x + 3.2, y + 4.5]], (a) => a < x ? 0.55 : 0.08); }, 1, 1);
    }
    // 湯気
    for (let k = 0; k < 4; k++) {
      const p = wrap(t + k / 4);
      const r = 3.2 * Math.sin(Math.PI * clamp(p * 0.85 + 0.1));
      const x = 17 + 4 * Math.sin(p * 4) + p * 3, y = 37 - p * 27;
      part(() => { ell(x, y, r, r * 0.8, (u, v) => (u - x) + (v - y) > r * 0.5 ? 0.65 : 1); });
    }
    const cx = 56 + Math.round(3 * Math.sin(TAU * t));
    part(() => {
      const puff = (x, y) => y > 12.5 ? 0.7 : 1;
      ell(cx, 11, 7, 3.5, puff); ell(cx - 4, 12, 5, 2.5, puff); ell(cx + 2, 9, 4, 3, puff);
    });
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return caldera_lake_mono;
},
function(){
const lead_pencil_extender_mono = (() => {
  // 鉛筆の補助軸　1bit 12fps 48コマ
  const K = 2.35, CX = 36, CY = 36;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    const a = -Math.PI / 4 + 0.05 * Math.sin(TAU * t);
    const roll = wrap(t * 2);
    const metal = (v, h) => cylT((v + h) / (2 * h));
    // 銀の筒
    part(() => {
      rot(36, 36, a, 36, (u, v) => {
        if (u >= -35 && u < -31 && Math.abs(v) <= 3.5) return metal(v, 3.5);
        if (u >= -31 && u <= 8 && Math.abs(v) <= 5.5) {
          if (u > 3) return wrap(u / 1.8) < 0.3 ? 0 : metal(v, 5.5);
          return metal(v, 5.5);
        }
        return null;
      });
    });
    // 黒い握り(回る滑り止め)
    part(() => {
      rot(36, 36, a, 25, (u, v) => {
        if (u < -22 || u > -3 || Math.abs(v) > 6.8) return null;
        const ang = Math.asin(clamp(v / 6.8, -1, 1)) / Math.PI;
        if (wrap(ang * 2.5 + roll + u * 0.11) < 0.18) return v < 0 ? 0.9 : 0.4;
        return v < -5 ? 0.3 : v > -3.6 && v < -2.2 ? 0.45 : 0;
      });
    });
    part(() => { rot(36, 36, a, 27, (u, v) => ((u >= -25 && u < -22) || (u > -3 && u <= 0)) && Math.abs(v) <= 6.5 ? metal(v, 6.5) : null); });
    // 短くなった黄色い鉛筆
    part(() => {
      rot(36, 36, a, 25, (u, v) => {
        if (u < 8.6 || u > 23 || Math.abs(v) > 4.6) return null;
        const face = wrap((v + 4.6) / 9.2 + roll);
        if (wrap(face * 3) < 0.1) return 0;
        return face < 0.34 ? 0.97 : face < 0.67 ? 0.75 : 0.5;
      });
    });
    part(() => {
      rot(36, 36, a, 38, (u, v) => {
        const edge = 23 + Math.abs(Math.sin((v / 4.6 + roll * 2) * Math.PI * 1.5)) * 1.8;
        if (u < 22.5 || u > 36 || Math.abs(v) > 4.6 * (36 - u) / 13) return null;
        if (u < edge) return 0.6;
        if (u < edge + 0.6) return 0;
        if (u > 31) return v < -0.6 ? 0.45 : 0;
        return v < -1.5 ? 1 : v < 1.2 ? 0.88 : 0.66;
      });
    });
    // クリップ
    part(() => { rot(36, 36, a, 33, (u, v) => (u >= -30 && u <= -8 && v >= -9.4 && v <= -7) || (u >= -30 && u < -27 && v >= -9.4 && v < -5) ? (v < -8.2 ? 1 : 0.5) : null); });
    const gx = 36 + Math.cos(a) * 36, gy = 36 + Math.sin(a) * 36;
    const p = wrap(t * 2);
    if (p < 0.5) star(gx - 1, gy + 1, p < 0.12 ? 1 : p < 0.3 ? 3.6 : 2);
    if (wrap(t * 2 + 0.5) < 0.3) star(23, 43, 2);
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lead_pencil_extender_mono;
},
function(){
const ink_blotter_mono = (() => {
  // インク吸取器　1bit 12fps 48コマ
  const K = 1.98, CX = 36, CY = 43;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    const ang = 0.17 * Math.sin(TAU * t);
    const cx = 36 + 27 * ang, cy = 33;
    // 紙とインクの跡
    part(() => { poly([[10, 62], [62, 62], [65, 68.5], [7, 68.5]], (x, y) => y > 67 ? 0.6 : 1); });
    for (let i = 0; i < 6; i++) {
      const x = 13 + i * 9;
      const near = Math.abs(cx - x) < 7;
      const r = near ? 1.4 : 2.7;
      ell(x, 65, r + (i % 2), near ? 0.9 : 1.6, near ? 0.45 : 0);
      if (!near) { hair(x - 1, 64.2, x, 64.2, 1); ell(x + 4, 66, 0.6, 0.6, 0); }
    }
    // 吸取紙を張った揺り台
    part(() => {
      rot(cx, cy, ang, 32, (u, v) => {
        const d = Math.hypot(u, v);
        if (v < 13 || d > 30.5) return null;
        if (d > 27) {
          const ink = (hash(Math.floor(u / 3), 3) < 0.45 && d > 28.3) || (Math.abs(u + 9) < 3 && d > 28) || Math.abs(u - 11) < 2;
          return ink ? 0.1 : 0.96;
        }
        if (v < 15) return 1;
        if (d > 26) return 0;
        if (Math.sin(v * 1.7 + Math.sin(u * 0.17) * 2.5) > 0.82) return 0;
        return u < -10 ? 0.75 : u > 14 ? 0.3 : 0.5;
      });
    });
    part(() => { rot(cx, cy, ang, 30, (u, v) => v >= 9 && v <= 13 && Math.abs(u) <= 26 ? (v < 10 ? 1 : u > 18 ? 0.2 : v > 12 ? 0.35 : 0.65) : null); });
    part(() => { rot(cx, cy, ang, 26, (u, v) => v >= 8 && v < 9.8 && Math.abs(u) > 17 && Math.abs(u) < 22 ? 1 : null); });
    // 丸いつまみ
    part(() => {
      rot(cx, cy, ang, 11, (u, v) => {
        if (v >= 6 && v < 9 && Math.abs(u) <= 8) return u < -3 ? 1 : u > 3 ? 0.35 : 0.7;
        if (v >= -1 && v < 6 && Math.abs(u) <= 3.6 + Math.max(0, v - 3)) return u < -1 ? 0.65 : u > 1.5 ? 0.1 : 0.35;
        return null;
      });
    });
    const kx = cx + Math.sin(ang) * 7, ky = cy - Math.cos(ang) * 7;
    part(() => {
      ell(kx, ky, 8, 7.5, [0, 0.85]);
      ell(kx - 3, ky - 3, 2, 1.5, 1);
      hair(kx - 1, ky - 5, kx + 1.5, ky - 5, 1);
    });
    if (Math.cos(TAU * t) > 0.55) part(() => { ln(cx - 29, 43, cx - 27, 38, 0.55, 0); ln(cx - 28, 50, cx - 27, 47, 0.55, 0); }, 1, 1);
    if (Math.cos(TAU * t) < -0.55) part(() => { ln(cx + 29, 43, cx + 27, 38, 0.55, 0); ln(cx + 28, 50, cx + 27, 47, 0.55, 0); }, 1, 1);
    if (wrap(t * 2) < 0.3) star(cx - 14, 50, 2);
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ink_blotter_mono;
},
function(){
const rainstick_mono = (() => {
  // レインスティック　1bit 12fps 48コマ
  const K = 2.1, CX = 36, CY = 37;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    const s = Math.sin(TAU * t);
    const a = -0.12 + 0.62 * s;
    const down = Math.cos(TAU * t - 0.5) > 0 ? 1 : -1;
    const shade = (v) => v < -4 ? 0.7 : v < -1.5 ? 1 : v < 2 ? 0.65 : v < 4.5 ? 0.35 : 0.12;
    part(() => {
      rot(36, 36, a, 33, (u, v) => {
        if (Math.abs(u) > 31 || Math.abs(v) > 6.5) return null;
        if (Math.abs(u) > 28) return shade(v) * 0.4;
        if (Math.sin(v * 2.2 + Math.sin(u * 0.2) * 2) > 0.9) return 0;
        return shade(v) * 0.9;
      });
    });
    for (const n of [-25, 17]) part(() => { rot(36, 36, a, 33, (u, v) => Math.abs(u - n) <= 1 && Math.abs(v) <= 7.4 ? shade(v) * 0.5 : null); });
    // 色糸の巻き飾り
    for (const n of [-20, 22]) {
      part(() => {
        rot(36, 36, a, 33, (u, v) => {
          if (Math.abs(u - n) > 3.6 || Math.abs(v) > 7.3) return null;
          const k = Math.floor((u - n + 3.6) / 1.45);
          if (wrap((v + u * 1.4) / 2.6) < 0.28) return 0;
          return [0.2, 1, 0.5, 1, 0.2][clamp(k, 0, 4)];
        });
      });
    }
    // 透明な部分
    part(() => {
      rot(36, 36, a, 18, (u, v) => {
        if (u < -15 || u > 13 || Math.abs(v) > 5) return null;
        return v > 3.6 ? 0.7 : 1;
      });
    }, 2, 2);
    // 中の粒(下側へ流れる)
    const pile = -1 + 9 * Math.tanh(2.6 * Math.sin(TAU * t - 0.45));
    const grain = (u, v, k) => {
      const x = 36 + u * Math.cos(a) - v * Math.sin(a), y = 36 + u * Math.sin(a) + v * Math.cos(a);
      ell(x, y, 0.95, 0.95, k % 3 === 0 ? 0.4 : 0);
    };
    for (let i = 0; i < 46; i++) {
      const du = (hash(i, 1) - 0.5) * 13;
      const u = clamp(pile + du, -13.5, 11.5);
      grain(u, 3.6 - hash(i, 2) * (5.2 - Math.abs(du) * 0.55), i);
    }
    for (let i = 0; i < 12; i++) {
      const p = wrap(t * 6 + hash(i, 3));
      grain(down > 0 ? -14 + p * 25 : 11 - p * 25, -2 + hash(i, 4) * 5, i);
    }
    rot(36, 36, a, 18, (u, v) => (u > -13 && u < -5 && Math.abs(v + 3.4) < 0.5) ? 1 : null);
    // さらさら音
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 3 + k / 3);
      const x = 36 + down * (8 + k * 7) * Math.cos(a), y = 36 + down * (8 + k * 7) * Math.sin(a) + 11 + p * 6;
      if (p < 0.7) part(() => { ln(x, y, x, y + 1.2, 0.6, 0); ell(x + 3, y + 3, 0.7, 0.7, 0); }, 1, 1);
    }
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rainstick_mono;
}
]);
