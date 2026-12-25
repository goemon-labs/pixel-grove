window.pixelBatch("4391-mono",[
function(){
const conch_horagai_mono = (() => {
  // 法螺貝　1bit 12fps 48コマ
  const K = 2.05, CX = 35, CY = 39;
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
    const cx = 32, cy = 32, a = 0.3;
    const at = (u, v) => [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
    // 音の輪
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 2 + k / 3);
      const r = 3 + p * 11;
      part(() => {
        for (let an = -0.5; an < 1.69; an += 0.22) {
          ln(50 + Math.cos(an) * r, 49 + Math.sin(an) * r, 50 + Math.cos(an + 0.22) * r, 49 + Math.sin(an + 0.22) * r, p < 0.4 ? 0.9 : p < 0.75 ? 0.65 : 0.45, 0);
        }
      }, 1, 1);
    }
    // 白地に斑の貝肌
    const skin = (s, u, v, seed) => {
      const n = hash(Math.floor((u + v * 0.5) / 3.4) + seed, Math.floor(v / 3.4));
      const edge = wrap(v / 3.4);
      if (n < 0.27 && edge > 0.15 && edge < 0.85 - Math.abs(wrap((u + v * 0.5) / 3.4) - 0.5) * 0.6) return s < -0.45 ? 0.4 : s < 0.4 ? 0.2 : 0.05;
      return s < -0.72 ? 0.85 : s < 0.2 ? 1 : s < 0.62 ? 0.8 : 0.5;
    };
    const whorl = (u0, u1, h0, h1, seed) => {
      part(() => {
        rot(cx, cy, a, 26, (u, v) => {
          if (u < u0 || u > u1) return null;
          const h = h0 + (h1 - h0) * Math.sin((u - u0) / (u1 - u0) * Math.PI / 2);
          if (Math.abs(v) > h) return null;
          if (u > u1 - 1.4 && u < u1 - 0.8) return 0.3;
          return skin(v / h, u, v, seed);
        });
      });
    };
    whorl(-22, -16, 2.5, 5, 1);
    whorl(-17, -9, 3.5, 8, 2);
    whorl(-10, 0, 5.5, 11.5, 3);
    part(() => {
      rot(cx, cy, a, 31, (u, v) => {
        if (u < -2 || u > 27) return null;
        const q = (u + 2) / 29;
        const top = q < 0.35 ? 9 + 6.5 * Math.sin(q / 0.35 * Math.PI / 2) : 15.5 - 12 * Math.pow((q - 0.35) / 0.65, 1.6);
        const bot = q < 0.35 ? 9 + 6 * Math.sin(q / 0.35 * Math.PI / 2) : 15 - 10 * Math.pow((q - 0.35) / 0.65, 2);
        if (v < -top || v > bot) return null;
        return skin(v < 0 ? v / top : v / bot, u, v, 9);
      });
    });
    for (const [u, v] of [[-13, -7], [-5, -10.5], [3, -14], [10, -15]]) {
      const [x, y] = at(u, v);
      part(() => { ell(x, y, 2.5, 2.1, [0.4, 1.2]); });
    }
    // 開口と縁
    rot(cx, cy, a, 27, (u, v) => {
      const d = ((u - 12) / 13) ** 2 + ((v - 8.5) / 8) ** 2;
      if (d > 0.82) return null;
      if (d > 0.62) return 0;
      const e = ((u - 13) / 9) ** 2 + ((v - 9.5) / 4) ** 2;
      return e < 0.35 ? 0 : e < 1 ? 0.3 : 0.65;
    });
    // 金の吹き口
    const [mx, my] = at(-22, 0), [ex, ey] = at(-28, -0.5);
    part(() => {
      ln(mx, my, ex, ey, 2.3, 0.6);
      hair(mx, my - 1, ex, ey - 1, 1, 2);
      ell(ex, ey, 2.7, 3.5, [0.1, 1]);
    });
    // 朱の網紐
    rot(cx, cy, a, 18, (u, v, x, y, px, py) => {
      if (u < -9.4 || u > 1.4 || !base[py * S + px] || Math.abs(v) > 12.5) return null;
      if (u < -7.8 || u > -0.2) return u < -8.6 || u > 0.6 ? 0 : 0.25;
      return wrap((u + v) / 6) < 0.16 || wrap((u - v) / 6) < 0.16 ? 0 : null;
    });
    // 房
    const [hx, hy] = at(-6, 11);
    const tx = hx - 5 + Math.round(2.6 * sw);
    part(() => { ln(hx, hy - 1, tx, hy + 9, 0.7, 0.2); }, 2, 1);
    part(() => {
      for (let i = -3; i <= 3; i++) ln(tx + i * 0.6, hy + 12, tx + i * 1.4 + sw * 1.5, hy + 20 - Math.abs(i) % 2, 0.55, i % 2 ? 0 : 0.35);
    }, 1, 1);
    part(() => { ell(tx, hy + 11, 3, 2.8, [0, 0.75]); rect(tx - 2.5, hy + 12.5, 5.5, 1.3, 1); });
    if (wrap(t * 2) < 0.3) star(34, 22, 2);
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
return conch_horagai_mono;
},
function(){
const oud_lute_mono = (() => {
  // ウード　1bit 12fps 48コマ
  const K = 2.02, CX = 37, CY = 36.5;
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
    const ang = -Math.PI / 4;
    const bx = 27, by = 46;
    // 後ろに折れた糸倉と糸巻き
    part(() => { poly([[49, 19], [54, 24], [66, 26], [67, 21], [56, 17]], (x, y) => y < 20.5 ? 0.8 : y < 22.5 ? 0.45 : 0.2); });
    for (let i = 0; i < 3; i++) {
      const x = 55 + i * 4, y = 19 + i;
      part(() => { ln(x, y, x + 1, y - 5, 0.8, 0.5); ell(x + 1, y - 6, 1.9, 1.9, [0.4, 1.2]); });
      part(() => { ln(x - 2, y + 4, x - 3, y + 8, 0.8, 0.3); ell(x - 3, y + 9, 1.9, 1.9, [0.4, 1.2]); });
    }
    // 棹
    part(() => {
      rot(bx, by, ang, 40, (u, v) => u >= 12 && u <= 36 && Math.abs(v) <= 4 ? (v < -2.6 ? 0.85 : v > 2.6 ? 0.35 : Math.floor(u) % 6 === 0 ? 0.7 : 0) : null);
    });
    part(() => { rot(bx, by, ang, 40, (u, v) => u > 36 && u <= 38 && Math.abs(v) <= 4.5 ? 1 : null); });
    // 縞木の胴
    const half = (u) => {
      if (u < -19 || u > 19) return 0;
      if (u < -2) return 18.5 * Math.sqrt(1 - ((u + 2) / 17) * ((u + 2) / 17));
      return 18.5 * Math.pow(Math.cos((u + 2) / 22 * Math.PI / 2), 0.8);
    };
    part(() => {
      rot(bx, by, ang, 27, (u, v) => {
        const h = half(u);
        if (!h || Math.abs(v) > h) return null;
        const q = v / h;
        const stripe = Math.floor((q + 1) * 9) % 2;
        return stripe ? (q < -0.6 ? 1 : q < 0.4 ? 0.75 : 0.5) : 0.08;
      });
    });
    // 表板
    part(() => {
      rot(bx, by, ang, 25, (u, v) => {
        const h = half(u) - 3;
        if (h <= 0 || Math.abs(v) > h) return null;
        if (wrap((v + 40) / 4.6) < 0.11) return 0.55;
        return v / h > 0.6 ? 0.8 : 0.97;
      });
    }, 2, 2);
    // 透かし彫りの響き穴
    const at = (u, v) => [bx + (u + v) * Math.SQRT1_2, by + (v - u) * Math.SQRT1_2];
    const rosette = (cu, cv, r) => {
      const [ox, oy] = at(cu, cv);
      rot(ox, oy, ang, r + 1.2, (u, v) => {
        const d = Math.hypot(u, v);
        if (d > r + 1.1) return null;
        if (d > r) return 0;
        if (d > r - 0.9) return 1;
        if (d > r - 1.5) return 0;
        return wrap((u + v) / 2.8) < 0.3 || wrap((u - v) / 2.8) < 0.3 ? 1 : 0;
      });
    };
    rosette(4, 0, 5.5);
    rosette(-4, -8, 2.8);
    rosette(-4, 8, 2.8);
    part(() => { rot(bx, by, ang, 17, (u, v) => u >= -13 && u <= -10 && Math.abs(v) <= 6.5 ? (u < -12 ? 0 : 0.2) : null); });
    // 震える弦
    for (let k = -1; k <= 1; k++) {
      const amp = 1.1 * Math.sin(TAU * t * 8 + k * 2) * (0.6 + 0.4 * Math.sin(TAU * t * 2 + k));
      const w = (u) => k * 2.3 + amp * Math.sin((u + 11) / 48 * Math.PI);
      for (let u = -11; u < 37; u += 4) {
        const [x0, y0] = at(u, w(u)), [x1, y1] = at(u + 4, w(u + 4));
        hair(x0, y0, x1, y1, u >= 11 ? 1 : 2);
      }
    }
    // 浮かぶ音符
    for (const [x0, y0, ph] of [[9, 30, 0], [23, 21, 0.45], [58, 57, 0.7]]) {
      const p = wrap(t + ph);
      if (p <= 0.04 || p >= 0.92) continue;
      const x = x0 + Math.round(2.5 * Math.sin(p * TAU * 1.5)), y = Math.round(y0 - p * 13) + 2;
      part(() => {
        ell(x, y, 2.5, 2, 0); rect(x + 1, y - 8, 1.8, 8, 0);
        poly([[x + 2.4, y - 8.4], [x + 7, y - 5], [x + 6, y - 2], [x + 5.2, y - 4.4], [x + 2.4, y - 5.6]], 0);
        ell(x - 0.8, y - 0.6, 0.7, 0.5, 1);
      }, 1, 2);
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
return oud_lute_mono;
},
function(){
const vacuum_tube_amp_mono = (() => {
  // 真空管アンプ　1bit 12fps 48コマ
  const K = 2.02, CX = 36, CY = 39;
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
    // 黒い変圧器
    for (const [x, w, h] of [[8, 16, 22], [47, 18, 18]]) {
      part(() => {
        rect(x, 44 - h, w, h, (u) => u < x + 2 ? 0.45 : 0);
        rect(x, 44 - h, w, 1, 1);
        rect(x + 1, 41 - h, w - 2, 3.4, (u) => cylT((u - x) / w));
        for (let y = 48 - h; y < 40; y += 3) rect(x + 3, y, w - 6, 1, 0.55);
        ell(x + 2.5, 45.6 - h, 0.9, 0.9, 1); ell(x + w - 3.5, 45.6 - h, 0.9, 0.9, 1);
      });
    }
    // 銀の台
    part(() => {
      poly([[9, 42], [63, 42], [69, 50], [3, 50]], (x, y) => y < 44 ? 0.6 : 0.88);
      rect(4, 50, 65, 15, (x, y) => y < 51 ? 1 : y > 62.5 ? 0.3 : Math.sin(y * 4.2 + hash(Math.floor(y * 2)) * 6) > 0.8 && hash(Math.floor(x / 4), Math.floor(y)) < 0.6 ? 0.45 : 0.82);
    });
    part(() => { rect(8, 65, 7, 3, 0); rect(58, 65, 7, 3, 0); });
    // 真空管
    const tube = (x, base0, h, ph, w) => {
      const gl = 0.5 + 0.5 * Math.sin(TAU * t * 2 + ph);
      part(() => {
        ell(x, base0, w + 1.2, 2.6, 0.7);
        rect(x - w, base0 - 2, w * 2 + 1, 3, 0);
        rect(x - w, base0 - 2, w * 2 + 1, 1, 1);
      });
      part(() => {
        const top = base0 - h;
        // 中の灯がじんわり脈打つ(網点の濃さで表す)
        const glass = (X, Y) => {
          const d = Math.hypot((X - x) / w, (Y - (base0 - h * 0.45)) / (h * 0.45));
          if (X < x - w * 0.55 && X > x - w * 0.8) return 1;
          return 0.42 + 0.58 * clamp((0.3 + gl * 0.8 - d) * 1.6);
        };
        ell(x, top + w, w + 0.3, w, glass);
        rect(x - w, top + w, w * 2 + 1, h - w - 2, glass);
        ell(x, top + 0.4, 1.2, 1.8, 1);
        rect(x - 2.4, top + 6, 5.6, 2, 0);
        for (const d of [-1.6, 1.6]) {
          hair(x + d, base0 - 2.5, x + d, top + 8, 2, 2);
          hair(x + d + (d < 0 ? 1 : -0.5), base0 - 5, x + d + (d < 0 ? 1 : -0.5), top + 9, gl > 0.3 ? 2 : 1);
        }
        hair(x - 1.6, top + 9, x + 2, top + 9, 1, 2);
      }, 2, 2);
      if (gl > 0.65) {
        part(() => {
          for (const s of [-1, 1]) {
            ln(x + s * (w + 2), base0 - h * 0.45, x + s * (w + 3.4), base0 - h * 0.45, 0.5, 0);
            ln(x + s * (w + 2), base0 - h * 0.45 - 4, x + s * (w + 3.2), base0 - h * 0.45 - 5, 0.5, 0);
          }
        }, 1, 1);
      }
    };
    tube(29, 43, 30, 0, 5);
    tube(42, 43, 30, 1.3, 5);
    tube(16, 47, 17, 2.6, 4);
    tube(55, 47, 17, 3.9, 4);
    // 前面のつまみとメーター
    for (const [x, ph] of [[14, 0], [28, 1]]) {
      part(() => {
        ell(x, 57.5, 5, 5, (u, v) => Math.hypot(u - x, v - 57.5) > 3.8 && Math.sin(Math.atan2(v - 57.5, u - x) * 14) > 0 ? 0.6 : 0);
        ell(x, 57.2, 3, 3, [0.45, 1.2]);
      });
      const an = -2.2 + 0.25 * Math.sin(TAU * t + ph) + ph;
      hair(x, 57.2, x + Math.cos(an) * 3, 57.2 + Math.sin(an) * 3, 2, 2);
    }
    part(() => {
      rect(37, 53, 17, 9, 1);
      for (let i = 0; i < 5; i++) hair(39 + i * 3, 54.6 + Math.abs(i - 2) / 2, 39 + i * 3, 55.4 + Math.abs(i - 2) / 2, 2, i === 4 ? 2 : 1);
      const n = Math.sin(TAU * t * 2) * 4 + Math.sin(TAU * t * 5);
      hair(45, 60.8, 45 + n, 55.4, 2, 2);
      ell(45, 61, 1.3, 1, 0);
    });
    part(() => { ell(62, 57, 2.7, 2.7, f % 24 < 18 ? [0.55, 1.2] : [0, 0.6]); ell(61, 56, 0.8, 0.8, 1); });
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
return vacuum_tube_amp_mono;
},
function(){
const punch_time_recorder_mono = (() => {
  // タイムレコーダー　1bit 12fps 48コマ
  const K = 2.05, CX = 36, CY = 35.5;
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
    const press = f < 8 ? 0 : f < 16 ? ease((f - 8) / 8) : f < 30 ? 1 : f < 40 ? 1 - ease((f - 30) / 10) : 0;
    const hit = f >= 18 && f < 24;
    const jy = hit && f % 2 === 0 ? 1 : 0;
    // 壁掛けの箱
    part(() => {
      rect(13, 19 + jy, 46, 47, (x, y) => x < 15 ? 1 : x > 56 ? 0.22 : y > 62 + jy ? 0.3 : 0.55);
      rect(13, 19 + jy, 46, 2, 1);
    });
    part(() => { rect(11, 62 + jy, 50, 5, (x, y) => y < 63 + jy ? 1 : 0.28); });
    // 時計
    part(() => {
      ell(36, 37 + jy, 13.2, 13.2, [0.3, 1.2]);
      ell(36, 37 + jy, 11.3, 11.3, 0);
      ell(36, 37 + jy, 10.6, 10.6, 1);
      for (let i = 0; i < 12; i++) {
        const s = Math.sin(i * TAU / 12), c = -Math.cos(i * TAU / 12), r = i % 3 ? 8.8 : 7.4;
        hair(36 + r * s, 37 + jy + r * c, 36 + 9.6 * s, 37 + jy + 9.6 * c, 2, i % 3 ? 1 : 2);
      }
      const an = TAU * t;
      ln(36, 37 + jy, 36 + 8 * Math.sin(an), 37 + jy - 8 * Math.cos(an), 0.55, 0);
      ln(36, 37 + jy, 41, 40 + jy, 0.95, 0);
      ell(36, 37 + jy, 1.4, 1.4, 0);
    });
    // 差込口と打刻ランプ
    part(() => {
      rect(24, 53 + jy, 24, 7, (x, y) => y < 54 + jy ? 1 : 0.85);
      rect(27, 55 + jy, 18, 2, 0);
    });
    part(() => { ell(18, 56 + jy, 2.3, 2.3, f >= 18 && f < 34 ? 1 : 0.1); });
    rect(51, 54 + jy, 4, 2, 0); rect(51, 57 + jy, 4, 2, 0);
    // 紙の札
    part(() => { rect(21, 15 + jy, 30, 6, 0.12); rect(26, 16 + jy, 20, 2, 0); hair(21, 15.4 + jy, 50, 15.4 + jy, 1); });
    const cy = Math.round(4 + press * 9);
    CL = [0, 0, 71, 16.5 + jy];
    part(() => {
      rect(28, cy, 16, 24, (x) => x > 42 ? 0.7 : 1);
      rect(30, cy + 2.5, 11, 2.6, 0.15);
      for (let y = cy + 7; y < cy + 22; y += 3) hair(30, y, 41, y, 2);
      hair(35.5, cy + 6, 35.5, cy + 20, 2);
      if (f >= 20) { rect(31, cy + 8.2, 3, 1.6, 0); rect(37, cy + 8.2, 2.4, 1.6, 0); }
    });
    CL = null;
    hair(29, 17.2 + jy, 43, 17.2 + jy, 2, 2);
    if (hit) {
      star(17, 12, 3); star(56, 14, 2);
      part(() => { ln(52, 9, 56, 6, 0.6, 0); ln(20, 8, 17, 5, 0.6, 0); ln(55, 19, 60, 19, 0.6, 0); ln(17, 18, 12, 17, 0.6, 0); }, 1, 1);
    }
    // 予備の札立て
    part(() => {
      for (let i = 0; i < 2; i++) {
        rect(4, 33 + i * 9, 7.5, 9, 1);
        rect(5, 35 + i * 9, 5.5, 1.6, i ? 0.45 : 0);
        hair(5, 38 + i * 9, 10, 38 + i * 9, 2);
      }
      rect(3.5, 33 + 9 - 0.6, 8.5, 0.9, 0);
      rect(3.5, 49, 9.5, 6, (x, y) => y < 50 ? 1 : 0.15);
    });
    part(() => { rect(61, 34, 6, 10, 0.15); rect(63, 36, 2, 3, f % 16 < 8 ? 1 : 0.45); hair(62, 41.5, 65, 41.5, 1); });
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
return punch_time_recorder_mono;
},
function(){
const steel_h_beam_mono = (() => {
  // H形鋼　1bit 12fps 48コマ
  const K = 2.15, CX = 35, CY = 36;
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
    const DX = 29, DY = -15;
    const gx = -10 + t * 140;
    // 面の濃さに、端まで走る斜めの光沢を足す
    const steel = (v) => (x, y) => {
      const d = x + y * 0.6 - gx;
      if (d >= 0 && d <= 9 && !(d > 5 && d < 7)) return Math.min(1, v + 0.55);
      return hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) < 0.04 ? v * 0.3 : v;
    };
    const beam = (x, y) => {
      const side = (x0, y0, w, h) => {
        part(() => {
          poly([[x0, y0], [x0 + DX, y0 + DY], [x0 + w + DX, y0 + DY], [x0 + w, y0]], steel(0.55));
          poly([[x0 + w, y0], [x0 + w + DX, y0 + DY], [x0 + w + DX, y0 + h + DY], [x0 + w, y0 + h]], steel(0.22));
          hair(x0, y0, x0 + DX, y0 + DY, 1, 2);
          hair(x0 + w, y0, x0 + w + DX, y0 + DY, 1);
        });
      };
      side(x, y, 7, 21);
      side(x + 7, y + 8, 12, 5);
      side(x + 19, y, 7, 21);
      // H形の切り口
      part(() => {
        poly([[x, y], [x + 7, y], [x + 7, y + 8], [x + 19, y + 8], [x + 19, y], [x + 26, y], [x + 26, y + 21], [x + 19, y + 21], [x + 19, y + 13], [x + 7, y + 13], [x + 7, y + 21], [x, y + 21]], steel(0.8));
        for (const fx of [x, x + 19]) {
          hair(fx + 0.3, y + 0.3, fx + 6.5, y + 0.3, 1, 2);
          hair(fx + 0.3, y + 1, fx + 0.3, y + 20, 1, 2);
        }
        hair(x + 7, y + 8.4, x + 19, y + 8.4, 1, 2);
        hair(x + 7, y + 12.4, x + 19, y + 12.4, 2, 2);
      });
      // 側面のボルト穴
      for (let i = 0; i < 4; i++) {
        const k = 0.14 + i * 0.23;
        const sx = x + 26 + DX * k, sy = y + 10 + DY * k;
        ell(sx + 0.5, sy + 0.4, 1.7, 2.2, 1); ell(sx, sy, 1.5, 2, 0);
        const hx = x + 22 + DX * k, hy = y - 1 + DY * k;
        ell(hx + 1, hy + 0.3, 2, 1.1, 1); ell(hx + 1, hy, 1.7, 0.85, 0);
      }
    };
    beam(7, 44);
    beam(7, 22);
    const p = wrap(t * 2);
    if (p < 0.3) star(8, 22, p < 0.15 ? 3 : 2);
    if (wrap(t * 2 + 0.5) < 0.3) star(61, 8, 2);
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
return steel_h_beam_mono;
},
function(){
const rush_grass_bundle_mono = (() => {
  // い草の束　1bit 12fps 48コマ
  const K = 2.02, CX = 36.5, CY = 36.5;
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
    // 青い香りの線
    for (const [x0, ph] of [[42, 0], [52, 0.35], [61, 0.68]]) {
      const p = wrap(t + ph);
      part(() => {
        for (let k = 0; k < 13; k++) {
          const y = 38 - p * 24 + k;
          if (y > 38 || y < 8) continue;
          const xa = x0 + 2.3 * Math.sin(y * 0.45 + ph * 9), xb = x0 + 2.3 * Math.sin((y + 1) * 0.45 + ph * 9);
          ln(xa, y, xb, y + 1, k < 4 ? 0.45 : 0.75, 0);
        }
      }, 1, 1);
    }
    // 細くまっすぐな茎
    const stem = (i, n, v, r) => {
      const u = i / (n - 1) - 0.5;
      const bx = 20 + u * 18, wx = 20 + u * 10;
      const tx = 20 + u * 26 + sw * (1.6 + hash(i, 2)), ty = 5 + hash(i, 1) * 8 + Math.abs(u) * 6;
      const mx = (wx + tx) / 2 - sw * 0.5, my = (44 + ty) / 2;
      ln(bx, 65 - hash(i, 3) * 3, wx, 44, r, v);
      ln(wx, 44, mx, my, r, v);
      ln(mx, my, tx, ty, r * 0.85, v);
    };
    part(() => { for (let i = 0; i < 9; i++) stem(i, 9, i % 2 ? 0.2 : 0.45, 0.9); });
    for (let i = 0; i < 7; i++) part(() => { stem(i, 7, i % 3 === 1 ? 0.62 : 1, 0.85); }, 2, 1);
    // 紅白の紐
    part(() => {
      for (let x = 12; x <= 29; x++) {
        const red = Math.floor(x / 3) % 2;
        const d = Math.sin((x - 12) / 17 * Math.PI) * 2;
        rect(x, 39 + d, 1, 5, red ? 0.12 : 1);
      }
      hair(12, 41.5, 20, 43.4, 2); hair(20, 43.4, 29, 41.5, 2);
    });
    part(() => {
      ln(27, 42, 33 + sw, 48, 0.9, 0.15); ln(26, 43, 28 + sw, 51, 0.9, 1);
    }, 2, 1);
    part(() => { ell(30, 40, 3, 2.3, [0, 0.6]); ell(26, 39, 2.5, 2, 1); ell(28, 42, 1.8, 1.8, 0.1); });
    // 編みかけの畳表
    part(() => {
      for (let x = 37; x <= 66; x += 4) ln(x, 40, x - 2, 50, 0.45, 0);
    }, 1, 1);
    part(() => {
      poly([[34, 49], [65, 49], [68.5, 64], [31, 64]], (x, y) => {
        const sk = x + (y - 49) * 0.15;
        if (wrap(sk / 8) < 0.11) return 0;
        const up = (Math.floor((y - 49) / 2) + Math.floor(sk / 4)) % 2;
        const half = wrap((y - 49) / 2);
        if (half < 0.24) return 0;
        return up ? (half > 0.7 ? 0.75 : 1) : 0.5;
      });
      rect(31, 64, 38, 3, (x, y) => y < 64.6 ? 0.8 : wrap(x / 1.8) < 0.4 ? 0.6 : 0.05);
    });
    // 織っている一本
    const wx = 34 + 30 * ease(t < 0.5 ? t * 2 : 2 - t * 2);
    part(() => { ln(34, 47, wx, 47, 0.9, 1); });
    part(() => { rect(wx - 2, 45, 5, 5, wood(0.45, 2.6)); rect(wx - 2, 45, 5, 1.2, 1); });
    part(() => { for (let x = 33; x < 68; x += 6) ln(x, 66.5, x - 1.4, 68.5, 0.5, 0); }, 1, 1);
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
return rush_grass_bundle_mono;
},
function(){
const gift_bundle_claim_mono = (() => {
  // 一括受け取りボタン　1bit 12fps 48コマ
  const K = 2.05, CX = 36, CY = 36.5;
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
    const hitP = wrap(t * 3);
    const squash = hitP < 0.18 ? 2 : 0;
    // 角丸ボタン
    const button = (y, h, v) => {
      rect(12, y, 48, h, v); rect(9, y + 2, 54, h - 4, v); rect(10, y + 1, 52, h - 2, v);
    };
    part(() => {
      button(52, 15, 0.12);
      button(50 + squash, 14 - squash, (x, y) => y > 60 ? 0.42 : 0.62);
      rect(13, 51 + squash, 46, 1.6, 1);
      hair(11, 53.5 + squash, 11, 57 + squash, 1, 2);
      rect(11, 63, 50, 1, 0);
    });
    part(() => { ell(36, 53 + squash, 13, 3, 1); ell(36, 53.5 + squash, 10.5, 2.1, 0); }, 2, 1);
    part(() => { ell(36, 60 + squash * 0.5, 3.7, 3.1, [0.5, 1.2]); hair(36, 58.5 + squash * 0.5, 36, 61.5 + squash * 0.5, 2); });
    for (const x of [18, 54]) star(x, 59 + squash, 2);
    // 下向き矢印
    const bob = Math.round(2 * Math.sin(TAU * t * 2));
    part(() => {
      const v = (x) => x < 34.5 ? 1 : x > 38.5 ? 0.55 : 0.85;
      rect(33, 25 + bob, 7, 9, v);
      poly([[27, 34 + bob], [46, 34 + bob], [36.5, 43.5 + bob]], v);
    });
    // 吸い込まれる贈り物箱(柄で色違いを表す)
    const gift = (x, y, s, kind) => {
      const w = Math.max(4, Math.round(16 * s)), h = Math.max(3, Math.round(12 * s));
      const l = Math.round(x - w / 2), tp = Math.round(y - h / 2), m = Math.round(x - 1);
      const lid = Math.max(2, Math.round(4 * s));
      const paper = [
        (u, v) => wrap((u + v) / 3.2) < 0.4 ? 0.1 : 0.55,
        () => 1,
        (u, v) => wrap(u / 3) < 0.38 && wrap(v / 3) < 0.38 ? 1 : 0.15
      ][kind];
      const rib = kind === 1 ? 0 : 1;
      part(() => {
        rect(l + 1, tp + 2, w - 2, h - 2, paper);
        rect(l, tp, w, lid, paper);
        hair(l + 0.5, tp + lid - 0.3, l + w - 1.5, tp + lid - 0.3, 2);
        rect(m, tp, 2, h, rib);
        ell(x - 3 * s - 1, tp - 1, 3 * s, 2 * s, rib);
        ell(x + 3 * s, tp - 1, 3 * s, 2 * s, rib);
        rect(m, tp - 2, 2, 2, 0.5);
      });
    };
    [[14, 20, 0], [36, 12, 1 / 3], [58, 20, 2 / 3]].forEach(([x0, y0, ph], k) => {
      const p = wrap(t - ph + 0.45);
      if (p < 0.12) {
        const s = ease(p / 0.12);
        gift(x0, y0, 0.35 + 0.65 * s, k);
        if (p < 0.08) star(x0 + 7, y0 - 7, 2);
      } else if (p < 0.6) {
        gift(x0, y0 + Math.round(Math.sin(TAU * t * 3 + ph * 9)), 1, k);
      } else if (p < 0.95) {
        const q = (p - 0.6) / 0.35, e = q * q;
        const x = x0 + (36 - x0) * e, y = y0 + (50 - y0) * e - Math.sin(q * Math.PI) * 5;
        part(() => {
          ln(x + (x0 - 36) * 0.22, y - 8, x + (x0 - 36) * 0.35, y - 12, 0.5, 0);
          ln(x, y - 9, x, y - 12, 0.5, 0);
        }, 1, 1);
        gift(x, y, 1 - 0.65 * e, k);
      }
    });
    // 弾ける金の星
    if (hitP < 0.55) {
      for (let i = 0; i < 6; i++) {
        const an = Math.PI + 0.12 + i * (Math.PI - 0.24) / 5;
        const r = 10 + hitP * 36;
        const x = 36 + Math.cos(an) * r * 0.95, y = 52 + Math.sin(an) * r * 0.55;
        if (hitP < 0.3) part(() => { poly([[x, y - 4.4], [x + 1.3, y - 1.4], [x + 4.4, y - 1], [x + 2, y + 1.1], [x + 2.8, y + 3.9], [x, y + 2.1], [x - 2.8, y + 3.9], [x - 2, y + 1.1], [x - 4.4, y - 1], [x - 1.3, y - 1.4]], 1); });
        else star(x, y, 1.2);
      }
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
return gift_bundle_claim_mono;
},
function(){
const coin_shower_effect_mono = (() => {
  // コインの雨　1bit 12fps 48コマ
  const K = 2.02, CX = 36.5, CY = 36.5;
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
    const coin = (x, y, r, ph) => {
      const c = Math.cos(ph), w = Math.max(1.2, Math.abs(c) * r);
      const front = c >= 0;
      part(() => {
        ell(x + (1 - Math.abs(c)) * 2, y, w, r, 0.2);
        ell(x, y, w, r, front ? [0.55, 1.15] : [0.2, 0.8]);
        if (w > 3) {
          ell(x, y, w * 0.72, r * 0.72, 0);
          ell(x + 0.2, y + 0.2, w * 0.72 - 0.6, r * 0.72 - 0.6, front ? [0.7, 1.15] : [0.3, 0.75]);
          if (front) rect(x - 0.8, y - r * 0.36, Math.max(1, w * 0.26), r * 0.8, 0);
          else { rect(x - w * 0.34, y, w * 0.72, 1.2, 0); rect(x - 0.4, y - r * 0.38, 1.2, r * 0.82, 0); }
          ell(x - w * 0.52, y - r * 0.52, 0.8, 0.8, 1);
        }
      });
    };
    // 降り注ぐ筋
    part(() => {
      for (let i = 0; i < 9; i++) {
        const x = 8 + i * 7, y = 5 + wrap(t * 3 + hash(i, 9)) * 40;
        ln(x, y, x, y + 4, 0.45, 0);
      }
    }, 1, 1);
    // たまった硬貨
    const pile = [[10, 62], [19, 60], [28, 63], [37, 59], [46, 63], [55, 60], [63, 62], [14, 65], [23, 65], [33, 65], [42, 65], [51, 65], [59, 65]];
    for (const [x, y] of pile) {
      part(() => {
        ell(x, y + 1.2, 6, 2.4, 0.25);
        ell(x, y, 6, 2.4, 0.8);
        ell(x - 0.5, y - 0.1, 4, 1.4, 0);
        ell(x - 0.5, y - 0.3, 3.2, 0.9, 1);
      });
    }
    // 落ちて弾む硬貨
    const list = [[13, 0.0, 7], [28, 0.55, 8], [45, 0.25, 7.5], [59, 0.72, 7], [21, 0.34, 6.5], [52, 0.9, 6.5], [36, 0.82, 7], [36, 0.3, 6], [11, 0.55, 5.5], [62, 0.2, 5.5]];
    list.forEach(([x, ph, r], i) => {
      const p = wrap(t + ph);
      let y, dx = 0;
      if (p < 0.6) { const q = p / 0.6; y = 11 + 44 * q * q; }
      else if (p < 0.86) { const q = (p - 0.6) / 0.26; y = 55 - Math.sin(q * Math.PI) * 13; dx = q * (i % 2 ? 4 : -4); }
      else { const q = (p - 0.86) / 0.14; y = 55 + 7 * q; dx = (i % 2 ? 4 : -4) * (1 + q * 0.3); }
      const rr = p < 0.08 ? r * (0.5 + p * 6) : p > 0.9 ? r * (1 - (p - 0.9) * 5) : r;
      coin(clamp(x + dx, 11, 61), y, rr, TAU * (t * 3 + i * 0.17));
    });
    for (let i = 0; i < 9; i++) {
      const p = wrap(t * 2 + hash(i, 3));
      if (p > 0.45) continue;
      star(8 + hash(i, 4) * 56, 9 + hash(i, 5) * 47, p < 0.12 ? 1 : p < 0.3 ? 3 : 2);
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
return coin_shower_effect_mono;
},
function(){
const sai_weapon_mono = (() => {
  // 琉球の釵　1bit 12fps 48コマ
  const K = 2.1, CX = 36, CY = 36.5;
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
    const spin = t < 0.5 ? 1 : Math.cos(TAU * ease((t - 0.5) * 2));
    const wv = Math.max(0.12, Math.abs(spin));
    const glint = t < 0.5 ? -10 + t * 2 * 48 : -99;
    const sai = (cx, cy, a, lag) => {
      const sv = Math.sign(spin) || 1;
      // 左右の鉤
      part(() => {
        rot(cx, cy, a, 17, (u, v) => {
          const av = Math.abs(v) / wv;
          if (u < -9 || u > 11) return null;
          let center = 0, th = 0;
          if (u < -3) {
            center = 8 * Math.sqrt((u + 9) / 6); th = 2.6;
            if (av <= center + th * 0.4) return v * sv < 0 ? 0.85 : 0.4;
          } else { center = 8 + (u > 6 ? (u - 6) * 0.5 : 0); th = u > 7 ? 1.6 - (u - 7) * 0.14 : 1.7; }
          if (Math.abs(av - center) <= th) return v * sv < 0 ? (av < center ? 1 : 0.75) : (av < center ? 0.75 : 0.3);
          return null;
        });
      });
      // 中央の刃
      part(() => {
        rot(cx, cy, a, 32, (u, v) => {
          if (u < -7 || u > 31) return null;
          const h = u > 22 ? 2.8 * (31 - u) / 9 + 0.4 : 2.8;
          if (Math.abs(v) > h) return null;
          const d = Math.abs(u - glint + lag);
          if (d < 2.4) return 1;
          if (d < 3.6) return 0;
          return v < -0.9 ? 1 : v < 0.5 ? 0.65 : 0.25;
        });
      });
      // 紺の巻き柄
      part(() => {
        rot(cx, cy, a, 26, (u, v) => {
          if (u < -25 || u > -8 || Math.abs(v) > 3.2) return null;
          if (wrap((u + v * 0.9 * sv) / 3.6) < 0.22) return v < 0 ? 1 : 0.6;
          return v < -1.4 ? 0.35 : 0.06;
        });
      });
      part(() => { rot(cx, cy, a, 12, (u, v) => u > -10 && u <= -6 && Math.abs(v) <= 4 ? (v < -1 ? 1 : v < 1.5 ? 0.7 : 0.3) : null); });
      const ex = cx - Math.cos(a) * 27, ey = cy - Math.sin(a) * 27;
      part(() => { ell(ex, ey, 3.5, 3.5, [0.15, 1.1]); });
    };
    sai(47, 38, -Math.PI / 2 - 0.7, 4);
    sai(25, 38, -Math.PI / 2 + 0.7, 0);
    if (t > 0.5 && Math.abs(spin) < 0.75) {
      part(() => {
        for (let an = 0; an < 1.05; an += 0.15) {
          for (const s of [-1, 1]) {
            ln(36 + s * Math.cos(an - 0.5) * 30, 40 + Math.sin(an - 0.5) * 12, 36 + s * Math.cos(an - 0.35) * 30, 40 + Math.sin(an - 0.35) * 12, 0.45, 0);
          }
        }
      }, 1, 1);
    }
    if (t > 0.38 && t < 0.58) {
      const r = t < 0.43 ? 2 : t < 0.52 ? 4 : 2;
      star(52, 13, r); star(20, 13, r - 1);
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
return sai_weapon_mono;
},
function(){
const katsuobushi_shaver_mono = (() => {
  // 鰹節削り器　1bit 12fps 48コマ
  const K = 1.98, CX = 34, CY = 43;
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
    const slide = Math.sin(TAU * t * 2);
    const bx = Math.round(33 + 9 * slide);
    // 箱の本体
    part(() => {
      poly([[10, 36], [56, 36], [62, 43], [5, 43]], wood(0.92, 2.6));
      rect(5, 43, 58, 22, wood(0.55, 1.4));
      rect(5, 43, 58, 1.2, 1);
      rect(60, 44, 3, 21, 0.2);
    });
    part(() => { rect(5, 65, 8, 3, 0.2); rect(55, 65, 8, 3, 0.2); });
    // 刃
    part(() => {
      poly([[24, 37.6], [46, 37.6], [48.5, 41.4], [21.5, 41.4]], 0.1);
      rect(24, 39, 23, 2.4, 1);
      hair(24, 40.8, 46.5, 40.8, 2);
    });
    // 引き出しと削り節
    part(() => { rect(10, 48, 38, 7, 0.08); });
    const flake = (x, y, v) => {
      part(() => {
        if (v % 3 === 0) { ell(x, y, 3.3, 1.7, 0.93); hair(x - 2, y + 0.3, x + 1.5, y - 0.5, 2); }
        else if (v % 3 === 1) { ln(x - 3, y + 1, x, y - 1, 0.9, 0.82); ln(x, y - 1, x + 3, y, 0.9, 1); }
        else { ell(x, y, 2.3, 2.3, 1); ell(x + 0.4, y + 0.4, 1.1, 1.1, 0.4); hair(x - 0.2, y + 0.2, x + 0.8, y, 2); }
      }, 2, 1);
    };
    for (let i = 0; i < 17; i++) {
      const row = i < 9 ? 0 : i < 14 ? 1 : 2;
      const x = row === 0 ? 13 + i * 4 : row === 1 ? 18 + (i - 9) * 6 : 24 + (i - 14) * 7;
      flake(x, 53 - row * 2.6 + (i % 2), i);
    }
    part(() => {
      rect(8, 55, 43, 9, wood(0.72, 2.3));
      rect(8, 55, 43, 1.2, 1);
      rect(8, 63, 43, 1, 0.15);
    });
    part(() => { ell(29.5, 60, 3.5, 2.7, [0, 0.9]); ell(28.4, 59, 0.8, 0.6, 1); });
    // 鰹節の塊
    part(() => {
      rot(bx, 28, -0.16, 21, (u, v) => {
        const h = 8.5 * Math.sqrt(Math.max(0, 1 - (u * u) / 400)) + (u > 0 ? 0.8 : 0);
        if (Math.abs(u) > 19 || v < -h || v > Math.min(h, 7)) return null;
        if (v > 5) return v < 5.6 ? 0 : u < -6 ? 0.9 : 0.6;
        const q = v / h;
        const n = hash(Math.floor(u * 1.4), Math.floor(v * 1.4));
        if (q < -0.35 && n < 0.25) return 1;
        if (n > 0.9) return 0;
        return q < -0.55 ? 0.65 : q < 0 ? 0.4 : q < 0.45 ? 0.2 : 0.05;
      });
    });
    hair(bx - 12, 26, bx - 5, 23, 1, 2); hair(bx - 2, 22, bx + 7, 20, 1);
    if (Math.cos(TAU * t * 2) > 0.5) part(() => { ln(bx - 25, 26, bx - 21.5, 25.4, 0.55, 0); ln(bx - 24, 31, bx - 21.5, 30.4, 0.55, 0); }, 1, 1);
    if (Math.cos(TAU * t * 2) < -0.5) part(() => { ln(bx + 22, 22, bx + 26, 21, 0.55, 0); ln(bx + 22, 28, bx + 25, 27, 0.55, 0); }, 1, 1);
    // 舞う削り節
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 2 + k / 3);
      flake(47 + p * 15 + 2 * Math.sin(p * TAU * 2 + k), 40 + p * p * 22 - Math.sin(p * Math.PI) * 5, k);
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
return katsuobushi_shaver_mono;
}
]);
