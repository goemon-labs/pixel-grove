window.pixelBatch("5621-mono",[
function(){
const morris_board_mono = (() => {
  // 三つ並べのモリス盤 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const K = 150 / 68, OX = 3 + 0.5 * K, OY = 3 + 0.5 * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Int8Array(S * S);
  const spare = [];
  const cache = new Map();
  const post = [];
  let tgt = g;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
  function hash(x, y) {
    let h = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (u, v) => OX + (RX + TX + (u - RX) * CA - (v - RY) * SA) * K;
  const devY = (u, v) => OY + (RY + TY + (u - RX) * SA + (v - RY) * CA) * K;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  // 設計座標の範囲を1画素ずつ塗る。fn は明るさ 0(黒)〜1(白) か null を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = k & 1 ? x1 : x0, v = k & 2 ? y1 : y0;
      const X = devX(u, v), Y = devY(u, v);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    if (xb < xa || yb < ya) return;
    grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - OX) / K - RX - TX, dy = (Y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        tgt[Y * S + X] = v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 1 : 0;
      }
    }
  }
  const paint = c => (typeof c === "function" ? c : () => c);
  // 楕円。c が [影, 光] なら左上からの球面陰影
  function ell(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = ball ? null : paint(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return fn(lx, ly, X, Y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return mix(c[0], c[1], (v + 0.45) / 1.3);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = paint(c);
    if (w > 0 && h > 0) shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  // 太さが変わる線分。c が [影, 光] なら円柱陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    const tube = Array.isArray(c), fn = tube ? null : paint(c);
    const flip = dx - dy < 0 ? -1 : 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (!tube) return fn(lx, ly, X, Y, t);
      const side = flip * (px * dy - py * dx) / L / r;
      return mix(c[0], c[1], 1 - Math.abs(side - 0.35) * 0.9);
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, X, Y) : null;
    });
  }
  // 画素単位の太さ w の線。c は 0(黒) か 1(白)
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = devX(x0, y0), ay = devY(x0, y0), zx = devX(x1, y1), zy = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(zx - ax), Math.abs(zy - ay))));
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (zx - ax) * k / n - w / 2), Y = Math.round(ay + (zy - ay) * k / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = X + i, y = Y + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { tgt[y * S + x] = c; grow(x, y, x, y); }
        }
      }
    }
  }
  function dot(x, y, c, w) { line(x, y, x, y, c, w); }
  function path(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  const cyl = (x0, x1, lo, hi) => lx => mix(lo, hi, 1 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  const vg = (y0, y1, a, b) => (lx, ly) => mix(a, b, (ly - y0) / (y1 - y0 || 1));
  // 部品を別紙に描き、内側 th 画素を輪郭線にして取り込む（入れ子にできる）
  function bake(fn, th) {
    const prev = tgt, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const buf = spare.pop() || new Int8Array(S * S).fill(-1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    tgt = buf; fn(); tgt = prev;
    const idx = [], val = [], halo = [];
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (buf[i] >= 0) {
          let edge = false;
          for (let k = 1; k <= th && !edge; k++) {
            edge = buf[i - k] < 0 || buf[i + k] < 0 || buf[i - k * S] < 0 || buf[i + k * S] < 0;
          }
          idx.push(i); val.push(edge ? 0 : buf[i]);
        } else if (th && (buf[i - 1] >= 0 || buf[i + 1] >= 0 || buf[i - S] >= 0 || buf[i + S] >= 0)) {
          halo.push(i);
        }
      }
    }
    for (const i of idx) buf[i] = -1;
    spare.push(buf);
    const L = { idx, val, halo, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    return L;
  }
  function stamp(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * S + dx;
    for (let k = 0; k < L.halo.length; k++) { const j = L.halo[k] + o; if (tgt[j] >= 0) tgt[j] = 0; }
    for (let k = 0; k < L.idx.length; k++) tgt[L.idx[k] + o] = L.val[k];
    grow(L.x0 + dx, L.y0 + dy, L.x1 + dx, L.y1 + dy);
  }
  function part(fn, th) { stamp(bake(fn, th === undefined ? 2 : th)); }
  // 一度描いた部品を key で使い回す。dx,dy は画素単位の移動
  function keep(key, fn, th, dx, dy) {
    let L = cache.get(key);
    if (!L) { L = bake(fn, th === undefined ? 2 : th); cache.set(key, L); }
    stamp(L, dx, dy);
  }
  // すでに描いた所だけに網をかける。test(lx,ly) が真の画素を level の割合で色 c にする
  function tint(x0, y0, x1, y1, test, level, c) {
    shape(x0, y0, x1, y1, (lx, ly, X, Y) => {
      if (tgt[Y * S + X] >= 0 && test(lx, ly) && BM[(Y & 3) * 4 + (X & 3)] < level * 16) tgt[Y * S + X] = c;
      return null;
    });
  }
  // 以下は輪郭の上に重ねる小物
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  // 黒ふちの白い粒。r は画素半径
  function bead(x, y, r) { post.push([0, Math.round(devX(x, y)), Math.round(devY(x, y)), r]); }
  // 黒い粒。w は画素の太さ
  function speck(x, y, w) { post.push([1, Math.round(devX(x, y)), Math.round(devY(x, y)), w || 2]); }
  function sparkle(x, y, r) { if (r >= 1) post.push([2, Math.round(devX(x, y)), Math.round(devY(x, y)), Math.round(r)]); }
  function drawPost() {
    for (const q of post) {
      if (q[0] !== 0) continue;
      const r = q[3], R = r + 1.6;
      for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) if (i * i + j * j <= R * R) mark(q[1] + i, q[2] + j, BLACK);
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) mark(X + i, Y + j, WHITE);
      } else if (q[0] === 1) {
        for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) mark(X + i, Y + j, BLACK);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        if (r > 3) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
      }
    }
  }
  function flush(fade) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        let c = 0;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (v >= 0) c = v ? WHITE : BLACK;
          else if (g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0) c = BLACK;
          if (fade && BM[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] < fade * 16) c = 0;
        }
        out[i] = c;
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
  const X = [13, 20, 27, 34, 41, 48, 55], Y = [13, 19, 25, 32, 39, 45, 51];
  keep('board', () => {
    part(() => {
      rect(6, 6, 56.5, 52.5, 0.55);
      rect(9, 9, 50, 46, (x, y) => (Math.sin(y * 1.1 + Math.sin(x * 0.12) * 3) > 0.88 ? 0.55 : 0.92));
      line(6.5, 6.5, 61.5, 6.5, 1, 2); line(6.5, 6.5, 6.5, 57, 1, 2);
      line(9, 9, 58.5, 9, 0, 1); line(9, 9, 9, 54.5, 0, 1); line(9, 55, 59, 55, 1, 1); line(59, 9, 59, 55, 1, 1);
    });
    part(() => { rect(6, 58, 56.5, 5.5, vg(58, 63, 0.45, 0.1)); });
    for (let i = 0; i < 3; i++) {
      const x0 = X[i], x1 = X[6 - i], y0 = Y[i], y1 = Y[6 - i];
      line(x0, y0, x1, y0, 0, 2); line(x0, y1, x1, y1, 0, 2); line(x0, y0, x0, y1, 0, 2); line(x1, y0, x1, y1, 0, 2);
    }
    line(34, 13, 34, 25, 0, 2); line(34, 39, 34, 51, 0, 2); line(13, 32, 27, 32, 0, 2); line(41, 32, 55, 32, 0, 2);
    for (let i = 0; i < 3; i++) {
      for (const q of [[i, i], [3, i], [6 - i, i], [i, 3], [6 - i, 3], [i, 6 - i], [3, 6 - i], [6 - i, 6 - i]]) ell(X[q[0]], Y[q[1]], 1.6, 1.6, 0);
    }
  }, 0);
  const stone = (x, y, white, glow) => {
    const id = 'stone' + white + glow;
    keep(id, () => {
      part(() => {
        ell(34, 33, 4.3, 3.9, white ? 0.35 : 0);
        ell(34, 32, 4.3, 3.7, white ? (glow ? 1 : [0.65, 1]) : (glow ? [0.35, 0.8] : [0, 0.3]));
      });
      if (white) { line(32, 31, 33, 30, 1, 2); if (glow) ell(34, 32, 1.6, 1.4, 0); }
      else { dot(32.2, 30.5, 1, 3); dot(33.8, 29.8, 1, 1); }
    }, 0, (x - 34) * K, (y - 32) * K);
  };
  const slide = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : 1;
  const back = f >= 42 ? (f - 42) / 6 : 0;
  const mill = f >= 14 && f < 34;
  const glow = mill && Math.floor(f / 3) % 2 === 0;
  if (mill) {
    for (const q of [[X[0] + 4, X[3] - 4], [X[3] + 4, X[6] - 4]]) {
      part(() => rect(q[0], Y[0] - 1, q[1] - q[0], 2.5, 1), 1);
    }
  }
  stone(X[0], Y[0], true, glow);
  stone(X[6], Y[0], true, glow);
  stone(X[3], Math.round(Y[1] + (Y[0] - Y[1]) * (slide - back)), true, glow);
  stone(X[1], Y[5], true, false);
  stone(X[5], Y[3], true, false);
  stone(X[1], Y[3], false, false);
  stone(X[3], Y[6], false, false);
  stone(X[4], Y[4], false, false);
  stone(X[6], Y[6], false, false);
  if (f < 24) stone(X[2], Y[2], false, false);
  else if (f < 32) {
    const k = (f - 24) / 8;
    stone(Math.round(X[2] - k * 8), Math.round(Y[2] + k * 6 - Math.sin(k * Math.PI) * 14), false, false);
  } else if (f >= 42) {
    const k = (f - 42) / 6;
    stone(X[2], Math.round(Y[2] - (1 - k) * 6), false, false);
  }
  if (mill) {
    const r = Math.floor(f / 2) % 2 + 1;
    sparkle(X[0] - 3, Y[0] - 5, r * 3);
    sparkle(X[3] + 3, Y[0] - 6, (3 - r) * 3);
    sparkle(X[6] + 3, Y[0] - 4, r * 3);
  }
  if (f >= 24 && f < 30) sparkle(X[2], Y[2], 6 + (f % 2) * 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    post.length = 0;
    xf();
    flush(scene(f, f * TAU / N) || 0);
    return canvas;
  };
})();
return morris_board_mono;
},
function(){
const director_chair_mono = (() => {
  // 監督の折りたたみ椅子 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const K = 150 / 68, OX = 3 + 0.5 * K, OY = 3 + 0.5 * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Int8Array(S * S);
  const spare = [];
  const cache = new Map();
  const post = [];
  let tgt = g;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
  function hash(x, y) {
    let h = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (u, v) => OX + (RX + TX + (u - RX) * CA - (v - RY) * SA) * K;
  const devY = (u, v) => OY + (RY + TY + (u - RX) * SA + (v - RY) * CA) * K;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  // 設計座標の範囲を1画素ずつ塗る。fn は明るさ 0(黒)〜1(白) か null を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = k & 1 ? x1 : x0, v = k & 2 ? y1 : y0;
      const X = devX(u, v), Y = devY(u, v);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    if (xb < xa || yb < ya) return;
    grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - OX) / K - RX - TX, dy = (Y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        tgt[Y * S + X] = v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 1 : 0;
      }
    }
  }
  const paint = c => (typeof c === "function" ? c : () => c);
  // 楕円。c が [影, 光] なら左上からの球面陰影
  function ell(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = ball ? null : paint(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return fn(lx, ly, X, Y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return mix(c[0], c[1], (v + 0.45) / 1.3);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = paint(c);
    if (w > 0 && h > 0) shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  // 太さが変わる線分。c が [影, 光] なら円柱陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    const tube = Array.isArray(c), fn = tube ? null : paint(c);
    const flip = dx - dy < 0 ? -1 : 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (!tube) return fn(lx, ly, X, Y, t);
      const side = flip * (px * dy - py * dx) / L / r;
      return mix(c[0], c[1], 1 - Math.abs(side - 0.35) * 0.9);
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, X, Y) : null;
    });
  }
  // 画素単位の太さ w の線。c は 0(黒) か 1(白)
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = devX(x0, y0), ay = devY(x0, y0), zx = devX(x1, y1), zy = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(zx - ax), Math.abs(zy - ay))));
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (zx - ax) * k / n - w / 2), Y = Math.round(ay + (zy - ay) * k / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = X + i, y = Y + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { tgt[y * S + x] = c; grow(x, y, x, y); }
        }
      }
    }
  }
  function dot(x, y, c, w) { line(x, y, x, y, c, w); }
  function path(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  const cyl = (x0, x1, lo, hi) => lx => mix(lo, hi, 1 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  const vg = (y0, y1, a, b) => (lx, ly) => mix(a, b, (ly - y0) / (y1 - y0 || 1));
  // 部品を別紙に描き、内側 th 画素を輪郭線にして取り込む（入れ子にできる）
  function bake(fn, th) {
    const prev = tgt, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const buf = spare.pop() || new Int8Array(S * S).fill(-1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    tgt = buf; fn(); tgt = prev;
    const idx = [], val = [], halo = [];
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (buf[i] >= 0) {
          let edge = false;
          for (let k = 1; k <= th && !edge; k++) {
            edge = buf[i - k] < 0 || buf[i + k] < 0 || buf[i - k * S] < 0 || buf[i + k * S] < 0;
          }
          idx.push(i); val.push(edge ? 0 : buf[i]);
        } else if (th && (buf[i - 1] >= 0 || buf[i + 1] >= 0 || buf[i - S] >= 0 || buf[i + S] >= 0)) {
          halo.push(i);
        }
      }
    }
    for (const i of idx) buf[i] = -1;
    spare.push(buf);
    const L = { idx, val, halo, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    return L;
  }
  function stamp(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * S + dx;
    for (let k = 0; k < L.halo.length; k++) { const j = L.halo[k] + o; if (tgt[j] >= 0) tgt[j] = 0; }
    for (let k = 0; k < L.idx.length; k++) tgt[L.idx[k] + o] = L.val[k];
    grow(L.x0 + dx, L.y0 + dy, L.x1 + dx, L.y1 + dy);
  }
  function part(fn, th) { stamp(bake(fn, th === undefined ? 2 : th)); }
  // 一度描いた部品を key で使い回す。dx,dy は画素単位の移動
  function keep(key, fn, th, dx, dy) {
    let L = cache.get(key);
    if (!L) { L = bake(fn, th === undefined ? 2 : th); cache.set(key, L); }
    stamp(L, dx, dy);
  }
  // すでに描いた所だけに網をかける。test(lx,ly) が真の画素を level の割合で色 c にする
  function tint(x0, y0, x1, y1, test, level, c) {
    shape(x0, y0, x1, y1, (lx, ly, X, Y) => {
      if (tgt[Y * S + X] >= 0 && test(lx, ly) && BM[(Y & 3) * 4 + (X & 3)] < level * 16) tgt[Y * S + X] = c;
      return null;
    });
  }
  // 以下は輪郭の上に重ねる小物
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  // 黒ふちの白い粒。r は画素半径
  function bead(x, y, r) { post.push([0, Math.round(devX(x, y)), Math.round(devY(x, y)), r]); }
  // 黒い粒。w は画素の太さ
  function speck(x, y, w) { post.push([1, Math.round(devX(x, y)), Math.round(devY(x, y)), w || 2]); }
  function sparkle(x, y, r) { if (r >= 1) post.push([2, Math.round(devX(x, y)), Math.round(devY(x, y)), Math.round(r)]); }
  function drawPost() {
    for (const q of post) {
      if (q[0] !== 0) continue;
      const r = q[3], R = r + 1.6;
      for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) if (i * i + j * j <= R * R) mark(q[1] + i, q[2] + j, BLACK);
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) mark(X + i, Y + j, WHITE);
      } else if (q[0] === 1) {
        for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) mark(X + i, Y + j, BLACK);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        if (r > 3) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
      }
    }
  }
  function flush(fade) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        let c = 0;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (v >= 0) c = v ? WHITE : BLACK;
          else if (g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0) c = BLACK;
          if (fade && BM[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] < fade * 16) c = 0;
        }
        out[i] = c;
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
  const sway = Math.sin(t);
  const clap = f >= 20 && f < 28;
  keep('posts', () => {
    part(() => rect(11, 8, 4.4, 34, cyl(11, 15.4, 0.35, 1)));
    part(() => rect(42, 8, 4.4, 34, cyl(42, 46.4, 0.3, 0.9)));
    part(() => ell(13.2, 7, 2.9, 2.6, [0.4, 1]));
    part(() => ell(44.2, 7, 2.9, 2.6, [0.35, 0.95]));
  }, 0);
  keep('back' + f, () => {
    part(() => {
      const pts = [[14, 11], [22, 11 + sway], [30, 11 + sway * 1.5], [42.5, 11], [42.5, 24], [30, 24 + sway * 2], [20, 24 + sway], [14, 24]];
      poly(pts, vg(11, 25, 0.22, 0.02));
      path([[15, 13], [22, 13 + sway], [30, 13 + sway * 1.5], [41, 13]], 1, 1);
      path([[15, 22], [20, 22 + sway], [30, 22 + sway * 2], [41, 22]], 1, 1);
      line(21 + Math.round(sway), 14, 23 + Math.round(sway * 2), 21, 1, 2);
    });
  }, 0);
  keep('legs', () => {
    part(() => seg(13, 39, 43, 61, 2.3, 2.3, [0.25, 0.85]));
    part(() => seg(43, 39, 13, 61, 2.3, 2.3, [0.4, 1]));
    part(() => ell(28, 50, 2.5, 2.5, [0.5, 1]), 1);
    dot(28, 50, 0, 2);
    part(() => rect(9, 60, 8.5, 3.5, 0.2));
    part(() => rect(39, 60, 8.5, 3.5, 0.2));
  }, 0);
  const sag = Math.round(sway);
  keep('seat' + sag, () => {
    part(() => {
      poly([[12, 36], [44, 36], [45.5, 42.5], [28, 43.5 + sag], [10.5, 42.5]], vg(36, 44, 0.3, 0.02));
      line(13, 37.5, 43, 37.5, 1, 1);
      path([[13, 41], [28, 41.5 + sag], [43, 41]], 1, 1);
    });
    part(() => rect(7, 29, 14.5, 3.5, vg(29, 32, 1, 0.45)));
    part(() => rect(35, 29, 15.5, 3.5, vg(29, 32, 1, 0.45)));
    part(() => rect(8, 32, 3.4, 9, cyl(8, 11.4, 0.2, 0.75)));
    part(() => rect(46, 32, 3.4, 9, cyl(46, 49.4, 0.2, 0.75)));
  }, 0);
  const lift = f < 12 ? 0 : f < 20 ? Math.min(1, (f - 12) / 5) : f < 22 ? (22 - f) / 3 : 0;
  const open = f >= 12 && f < 20 ? lift : f >= 20 && f < 22 ? (21 - f > 0 ? 0.35 : 0) : f >= 36 && f < 44 ? 0.18 * Math.sin((f - 36) * Math.PI / 8) : 0;
  keep('slate', () => {
    part(() => {
      rect(41, 49, 22, 14, 0.04);
      line(42, 50, 61, 50, 1, 1);
      line(43, 54, 61, 54, 1, 1); line(43, 58, 61, 58, 1, 1); line(51, 54, 51, 61, 1, 1);
      line(44, 56, 49, 56, 1, 2); line(54, 60, 60, 60, 1, 2);
    });
    part(() => rect(41, 45, 22, 4.5, (x, y) => (Math.floor((x + y * 0.7) / 3.6) % 2 ? 1 : 0)));
  }, 0);
  xf(-open * 0.85, 42, 44);
  part(() => rect(41, 40, 22, 4.5, (x, y) => (Math.floor((x - y * 0.7) / 3.6) % 2 ? 1 : 0)));
  xf();
  part(() => ell(42.5, 44.8, 2.2, 2.2, [0.45, 1]), 1);
  if (clap) {
    const k = f - 20;
    sparkle(59, 38, k < 4 ? 7 : 3);
    for (let j = 0; j < 3; j++) line(50 + j * 4, 36.5 - k * 0.5 - (j === 1 ? 2 : 0), 50 + j * 4 + (j - 1), 34 - k * 0.5 - (j === 1 ? 2 : 0), 0, 2);
  }
  for (let i = 0; i < 2; i++) {
    const x = 47 + ((f + i * 24) % 48) * 0.3;
    path([[x, 14 + i * 9], [x + 2, 14.5 + i * 9], [x + 4, 14 + i * 9], [x + 5, 13 + i * 9]], 0, 2);
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    post.length = 0;
    xf();
    flush(scene(f, f * TAU / N) || 0);
    return canvas;
  };
})();
return director_chair_mono;
},
function(){
const sikhye_mono = (() => {
  // 米粒浮かぶシッケ 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const K = 150 / 72, OX = 3 + 2.5 * K, OY = 3 + 2.5 * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Int8Array(S * S);
  const spare = [];
  const cache = new Map();
  const post = [];
  let tgt = g;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
  function hash(x, y) {
    let h = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (u, v) => OX + (RX + TX + (u - RX) * CA - (v - RY) * SA) * K;
  const devY = (u, v) => OY + (RY + TY + (u - RX) * SA + (v - RY) * CA) * K;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  // 設計座標の範囲を1画素ずつ塗る。fn は明るさ 0(黒)〜1(白) か null を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = k & 1 ? x1 : x0, v = k & 2 ? y1 : y0;
      const X = devX(u, v), Y = devY(u, v);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    if (xb < xa || yb < ya) return;
    grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - OX) / K - RX - TX, dy = (Y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        tgt[Y * S + X] = v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 1 : 0;
      }
    }
  }
  const paint = c => (typeof c === "function" ? c : () => c);
  // 楕円。c が [影, 光] なら左上からの球面陰影
  function ell(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = ball ? null : paint(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return fn(lx, ly, X, Y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return mix(c[0], c[1], (v + 0.45) / 1.3);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = paint(c);
    if (w > 0 && h > 0) shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  // 太さが変わる線分。c が [影, 光] なら円柱陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    const tube = Array.isArray(c), fn = tube ? null : paint(c);
    const flip = dx - dy < 0 ? -1 : 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (!tube) return fn(lx, ly, X, Y, t);
      const side = flip * (px * dy - py * dx) / L / r;
      return mix(c[0], c[1], 1 - Math.abs(side - 0.35) * 0.9);
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, X, Y) : null;
    });
  }
  // 画素単位の太さ w の線。c は 0(黒) か 1(白)
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = devX(x0, y0), ay = devY(x0, y0), zx = devX(x1, y1), zy = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(zx - ax), Math.abs(zy - ay))));
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (zx - ax) * k / n - w / 2), Y = Math.round(ay + (zy - ay) * k / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = X + i, y = Y + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { tgt[y * S + x] = c; grow(x, y, x, y); }
        }
      }
    }
  }
  function dot(x, y, c, w) { line(x, y, x, y, c, w); }
  function path(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  const cyl = (x0, x1, lo, hi) => lx => mix(lo, hi, 1 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  const vg = (y0, y1, a, b) => (lx, ly) => mix(a, b, (ly - y0) / (y1 - y0 || 1));
  // 部品を別紙に描き、内側 th 画素を輪郭線にして取り込む（入れ子にできる）
  function bake(fn, th) {
    const prev = tgt, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const buf = spare.pop() || new Int8Array(S * S).fill(-1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    tgt = buf; fn(); tgt = prev;
    const idx = [], val = [], halo = [];
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (buf[i] >= 0) {
          let edge = false;
          for (let k = 1; k <= th && !edge; k++) {
            edge = buf[i - k] < 0 || buf[i + k] < 0 || buf[i - k * S] < 0 || buf[i + k * S] < 0;
          }
          idx.push(i); val.push(edge ? 0 : buf[i]);
        } else if (th && (buf[i - 1] >= 0 || buf[i + 1] >= 0 || buf[i - S] >= 0 || buf[i + S] >= 0)) {
          halo.push(i);
        }
      }
    }
    for (const i of idx) buf[i] = -1;
    spare.push(buf);
    const L = { idx, val, halo, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    return L;
  }
  function stamp(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * S + dx;
    for (let k = 0; k < L.halo.length; k++) { const j = L.halo[k] + o; if (tgt[j] >= 0) tgt[j] = 0; }
    for (let k = 0; k < L.idx.length; k++) tgt[L.idx[k] + o] = L.val[k];
    grow(L.x0 + dx, L.y0 + dy, L.x1 + dx, L.y1 + dy);
  }
  function part(fn, th) { stamp(bake(fn, th === undefined ? 2 : th)); }
  // 一度描いた部品を key で使い回す。dx,dy は画素単位の移動
  function keep(key, fn, th, dx, dy) {
    let L = cache.get(key);
    if (!L) { L = bake(fn, th === undefined ? 2 : th); cache.set(key, L); }
    stamp(L, dx, dy);
  }
  // すでに描いた所だけに網をかける。test(lx,ly) が真の画素を level の割合で色 c にする
  function tint(x0, y0, x1, y1, test, level, c) {
    shape(x0, y0, x1, y1, (lx, ly, X, Y) => {
      if (tgt[Y * S + X] >= 0 && test(lx, ly) && BM[(Y & 3) * 4 + (X & 3)] < level * 16) tgt[Y * S + X] = c;
      return null;
    });
  }
  // 以下は輪郭の上に重ねる小物
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  // 黒ふちの白い粒。r は画素半径
  function bead(x, y, r) { post.push([0, Math.round(devX(x, y)), Math.round(devY(x, y)), r]); }
  // 黒い粒。w は画素の太さ
  function speck(x, y, w) { post.push([1, Math.round(devX(x, y)), Math.round(devY(x, y)), w || 2]); }
  function sparkle(x, y, r) { if (r >= 1) post.push([2, Math.round(devX(x, y)), Math.round(devY(x, y)), Math.round(r)]); }
  function drawPost() {
    for (const q of post) {
      if (q[0] !== 0) continue;
      const r = q[3], R = r + 1.6;
      for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) if (i * i + j * j <= R * R) mark(q[1] + i, q[2] + j, BLACK);
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) mark(X + i, Y + j, WHITE);
      } else if (q[0] === 1) {
        for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) mark(X + i, Y + j, BLACK);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        if (r > 3) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
      }
    }
  }
  function flush(fade) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        let c = 0;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (v >= 0) c = v ? WHITE : BLACK;
          else if (g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0) c = BLACK;
          if (fade && BM[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] < fade * 16) c = 0;
        }
        out[i] = c;
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
  keep('bowl', () => {
    part(() => { ell(34, 58, 28.5, 6.3, (x, y) => (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? 0.2 : 0.55); ell(34, 57, 22, 3.5, 0.75); });
    part(() => rect(23, 55.5, 23, 5.5, cyl(23, 46, 0.55, 1)));
    part(() => {
      poly([[6.5, 33], [61.5, 33], [59.5, 42], [53, 51.5], [44, 57.5], [24, 57.5], [15, 51.5], [8.5, 42]], cyl(2, 66, 0.55, 1));
      path([[14, 47], [19, 52.5]], 1, 2); path([[11, 40], [13, 45]], 1, 2);
    });
    for (let x = 14; x <= 54; x += 8) {
      const y = 45.5 + Math.round(3 * (1 - Math.pow((x - 34) / 22, 2)));
      ell(x, y, 1.9, 1.9, 0);
      dot(x, y, 1, 1);
      for (const q of [[-3.4, -1], [3.4, -1], [0, 3.3], [0, -3.3]]) dot(x + q[0], y + q[1], 0, 2);
    }
    part(() => ell(34, 33, 28.4, 10.3, [0.8, 1]));
    part(() => {
      ell(34, 33.8, 24.6, 7.9, 0.55);
      ell(34, 34.3, 23, 7, 0.78);
      ell(34, 35, 19, 5.4, 0.9);
    }, 1);
  }, 0);
  const r = (f % 16) / 16;
  for (let k = 0; k < 36; k++) {
    if (k % 3 === 0) continue;
    const a = k * TAU / 36;
    dot(27 + Math.cos(a) * (3 + r * 8), 33.5 + Math.sin(a) * (1 + r * 2.4), 0, 1);
  }
  for (let i = 0; i < 12; i++) {
    const a = t + i * TAU / 12, rr = 0.55 + (i % 3) * 0.17;
    const x = 34 + Math.cos(a) * 21 * rr, y = 34.5 + Math.sin(a) * 5.5 * rr;
    line(x, y + 0.8, x + (i % 2 ? 1.2 : 0.5), y + 0.8, 0, 2);
    line(x, y, x + (i % 2 ? 1.2 : 0.5), y, 1, 2);
  }
  for (let i = 0; i < 4; i++) {
    const a = -t + i * TAU / 4 + 0.5;
    const x = 34 + Math.cos(a) * 14, y = 34 + Math.sin(a) * 4;
    part(() => ell(x, y, 2.3, 1.5, 0.4), 1);
    dot(x - 0.8, y - 0.6, 1, 1);
  }
  const bob = Math.round(Math.sin(t * 2));
  keep('ice', () => {
    part(() => {
      poly([[41, 29], [48, 26.5], [52.5, 31], [50, 36.5], [43, 36.5]], 0.7);
      poly([[41, 29], [48, 26.5], [52.5, 31], [45, 32]], 1);
      line(45, 32, 45, 35.5, 0, 1); line(50, 33, 49, 35.5, 0, 1); path([[41, 29], [45, 32], [52, 31]], 0, 1);
    });
  }, 0, 0, bob * 2);
  part(() => {
    for (let y = 17; y < 33; y += 1) {
      const x = 26 + (y - 17) * 0.12 + Math.sin(y * 0.7 - f * TAU / 8) * 0.6;
      rect(x - 1.3, y, 3.2, 1.2, (lx, ly) => ((ly - f) % 5 + 5) % 5 < 1.4 ? 0.35 : 1);
    }
  }, 1);
  bead(22.5, 31 - (f % 4), 1); bead(31.5, 30 - ((f + 2) % 4), 1);
  keep('ladle', () => {
    part(() => seg(16, 13, 6, 6, 2, 2, [0.25, 0.85]));
    part(() => {
      ell(21, 15, 8.3, 5.7, [0.15, 0.75]);
      ell(22, 13.5, 6.4, 2.7, 0.9);
    });
    line(20, 13.3, 22, 13.3, 1, 2);
  }, 0);
  sparkle(55, 18, f % 24 < 12 ? 5 : 3);
  sparkle(45, 10, f % 24 < 12 ? 3 : 5);
  sparkle(16, 46, f % 16 < 4 ? 4 : 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    post.length = 0;
    xf();
    flush(scene(f, f * TAU / N) || 0);
    return canvas;
  };
})();
return sikhye_mono;
},
function(){
const chattering_teeth_mono = (() => {
  // かたかた歯の玩具 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const K = 150 / 78, OX = 3 + 6.5 * K, OY = 3 + 7.5 * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Int8Array(S * S);
  const spare = [];
  const cache = new Map();
  const post = [];
  let tgt = g;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
  function hash(x, y) {
    let h = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (u, v) => OX + (RX + TX + (u - RX) * CA - (v - RY) * SA) * K;
  const devY = (u, v) => OY + (RY + TY + (u - RX) * SA + (v - RY) * CA) * K;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  // 設計座標の範囲を1画素ずつ塗る。fn は明るさ 0(黒)〜1(白) か null を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = k & 1 ? x1 : x0, v = k & 2 ? y1 : y0;
      const X = devX(u, v), Y = devY(u, v);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    if (xb < xa || yb < ya) return;
    grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - OX) / K - RX - TX, dy = (Y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        tgt[Y * S + X] = v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 1 : 0;
      }
    }
  }
  const paint = c => (typeof c === "function" ? c : () => c);
  // 楕円。c が [影, 光] なら左上からの球面陰影
  function ell(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = ball ? null : paint(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return fn(lx, ly, X, Y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return mix(c[0], c[1], (v + 0.45) / 1.3);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = paint(c);
    if (w > 0 && h > 0) shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  // 太さが変わる線分。c が [影, 光] なら円柱陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    const tube = Array.isArray(c), fn = tube ? null : paint(c);
    const flip = dx - dy < 0 ? -1 : 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (!tube) return fn(lx, ly, X, Y, t);
      const side = flip * (px * dy - py * dx) / L / r;
      return mix(c[0], c[1], 1 - Math.abs(side - 0.35) * 0.9);
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, X, Y) : null;
    });
  }
  // 画素単位の太さ w の線。c は 0(黒) か 1(白)
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = devX(x0, y0), ay = devY(x0, y0), zx = devX(x1, y1), zy = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(zx - ax), Math.abs(zy - ay))));
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (zx - ax) * k / n - w / 2), Y = Math.round(ay + (zy - ay) * k / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = X + i, y = Y + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { tgt[y * S + x] = c; grow(x, y, x, y); }
        }
      }
    }
  }
  function dot(x, y, c, w) { line(x, y, x, y, c, w); }
  function path(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  const cyl = (x0, x1, lo, hi) => lx => mix(lo, hi, 1 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  const vg = (y0, y1, a, b) => (lx, ly) => mix(a, b, (ly - y0) / (y1 - y0 || 1));
  // 部品を別紙に描き、内側 th 画素を輪郭線にして取り込む（入れ子にできる）
  function bake(fn, th) {
    const prev = tgt, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const buf = spare.pop() || new Int8Array(S * S).fill(-1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    tgt = buf; fn(); tgt = prev;
    const idx = [], val = [], halo = [];
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (buf[i] >= 0) {
          let edge = false;
          for (let k = 1; k <= th && !edge; k++) {
            edge = buf[i - k] < 0 || buf[i + k] < 0 || buf[i - k * S] < 0 || buf[i + k * S] < 0;
          }
          idx.push(i); val.push(edge ? 0 : buf[i]);
        } else if (th && (buf[i - 1] >= 0 || buf[i + 1] >= 0 || buf[i - S] >= 0 || buf[i + S] >= 0)) {
          halo.push(i);
        }
      }
    }
    for (const i of idx) buf[i] = -1;
    spare.push(buf);
    const L = { idx, val, halo, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    return L;
  }
  function stamp(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * S + dx;
    for (let k = 0; k < L.halo.length; k++) { const j = L.halo[k] + o; if (tgt[j] >= 0) tgt[j] = 0; }
    for (let k = 0; k < L.idx.length; k++) tgt[L.idx[k] + o] = L.val[k];
    grow(L.x0 + dx, L.y0 + dy, L.x1 + dx, L.y1 + dy);
  }
  function part(fn, th) { stamp(bake(fn, th === undefined ? 2 : th)); }
  // 一度描いた部品を key で使い回す。dx,dy は画素単位の移動
  function keep(key, fn, th, dx, dy) {
    let L = cache.get(key);
    if (!L) { L = bake(fn, th === undefined ? 2 : th); cache.set(key, L); }
    stamp(L, dx, dy);
  }
  // すでに描いた所だけに網をかける。test(lx,ly) が真の画素を level の割合で色 c にする
  function tint(x0, y0, x1, y1, test, level, c) {
    shape(x0, y0, x1, y1, (lx, ly, X, Y) => {
      if (tgt[Y * S + X] >= 0 && test(lx, ly) && BM[(Y & 3) * 4 + (X & 3)] < level * 16) tgt[Y * S + X] = c;
      return null;
    });
  }
  // 以下は輪郭の上に重ねる小物
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  // 黒ふちの白い粒。r は画素半径
  function bead(x, y, r) { post.push([0, Math.round(devX(x, y)), Math.round(devY(x, y)), r]); }
  // 黒い粒。w は画素の太さ
  function speck(x, y, w) { post.push([1, Math.round(devX(x, y)), Math.round(devY(x, y)), w || 2]); }
  function sparkle(x, y, r) { if (r >= 1) post.push([2, Math.round(devX(x, y)), Math.round(devY(x, y)), Math.round(r)]); }
  function drawPost() {
    for (const q of post) {
      if (q[0] !== 0) continue;
      const r = q[3], R = r + 1.6;
      for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) if (i * i + j * j <= R * R) mark(q[1] + i, q[2] + j, BLACK);
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) mark(X + i, Y + j, WHITE);
      } else if (q[0] === 1) {
        for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) mark(X + i, Y + j, BLACK);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        if (r > 3) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
      }
    }
  }
  function flush(fade) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        let c = 0;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (v >= 0) c = v ? WHITE : BLACK;
          else if (g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0) c = BLACK;
          if (fade && BM[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] < fade * 16) c = 0;
        }
        out[i] = c;
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
  const k = f % 8;
  const open = [2, 6, 10, 12, 10, 6, 2, 0][k];
  const y = [0, -2, -4, -5, -4, -2, 0, 0][k];
  const x = Math.round(Math.sin(t) * 5);
  part(() => ell(34 + x, 61.5, 20 + y, 2.2, 0.55), 0);
  const turn = Math.abs(Math.cos(f * TAU / 12));
  part(() => {
    seg(16 + x, 40 + y, 9 + x, 40 + y, 1.8, 1.8, 0.75);
    ell(8 + x, 34 + y + (1 - turn) * 3, 3.2, 2 + turn * 4, [0.4, 1]);
    ell(8 + x, 46 + y - (1 - turn) * 3, 3.2, 2 + turn * 4, [0.35, 0.95]);
  });
  const step = Math.floor(f / 4) % 2;
  [[22, step ? -3 : 0], [42, step ? 0 : -3]].forEach(q => {
    part(() => seg(q[0] + 3 + x, 49 + y, q[0] + 3 + x, 55 + q[1], 2.6, 2.6, [0.5, 1]));
    part(() => {
      ell(q[0] + 6 + x, 57 + q[1], 8.2, 4.1, [0.05, 0.55]);
      rect(q[0] - 1 + x, 58 + q[1], 15.4, 2.4, 0.1);
      line(q[0] + 4 + x, 55 + q[1], q[0] + 9 + x, 55 + q[1], 1, 2);
    });
  });
  if (open > 1) part(() => { rect(17 + x, 38 + y - open, 36, open + 3, 0.04); ell(32 + x, 41 + y, 12, Math.min(3, open / 3), 0.4); }, 0);
  keep('lower', () => {
    part(() => {
      poly([[13.5, 41], [55.5, 41], [56.5, 45], [50, 52.5], [22, 52.5], [13.5, 46]], vg(41, 52, 0.62, 0.2));
      path([[17, 48], [23, 50.5], [34, 51]], 1, 1);
    });
    const tooth = (tx, h) => part(() => rect(tx, 39, 6, h, cyl(tx, tx + 6, 0.7, 1)), 1);
    for (let i = 0; i < 6; i++) tooth(17.6 + i * 6, i === 0 || i === 5 ? 5.5 : 6.5);
  }, 0, x * K, y * K);
  keep('upper', () => {
    part(() => {
      poly([[13.5, 37], [15, 28], [23, 20.5], [46, 20.5], [55, 29], [56.5, 37]], vg(21, 37, 0.7, 0.28));
      path([[21, 26], [25, 23.5], [31, 23]], 1, 3);
      for (let i = 1; i < 6; i++) line(17.6 + i * 6, 28.5, 17.6 + i * 6, 32, 0, 2);
    });
    for (let i = 0; i < 6; i++) part(() => rect(17.6 + i * 6, 32.5, 6, i === 0 || i === 5 ? 5.5 : 6.5, cyl(17.6 + i * 6, 23.6 + i * 6, 0.7, 1)), 1);
  }, 0, x * K, (y - open) * K);
  part(() => ell(15 + x, 40 + y - open / 2, 3.4, 3.4, [0.45, 1]));
  dot(15 + x, 40 + y - open / 2, 0, 3);
  if (k >= 7 || k === 0) {
    line(59 + x, 33.5 + y, 62.5 + x, 30.5 + y, 0, 2);
    line(60 + x, 39 + y, 64 + x, 39 + y, 0, 2);
    line(59 + x, 44.5 + y, 62.5 + x, 47.5 + y, 0, 2);
  }
  if (x < 4) {
    line(5 + x, 54, 9 + x, 54, 0, 2);
    if (k < 4) line(4 + x, 58, 8 + x, 58, 0, 2);
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    post.length = 0;
    xf();
    flush(scene(f, f * TAU / N) || 0);
    return canvas;
  };
})();
return chattering_teeth_mono;
},
function(){
const bmx_jump_mono = (() => {
  // BMXの宙返り技 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const K = 150 / 72, OX = 3 + 2.5 * K, OY = 3 + 4.5 * K;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Int8Array(S * S);
  const spare = [];
  const cache = new Map();
  const post = [];
  let tgt = g;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
  function hash(x, y) {
    let h = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); RX = ox || 0; RY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const devX = (u, v) => OX + (RX + TX + (u - RX) * CA - (v - RY) * SA) * K;
  const devY = (u, v) => OY + (RY + TY + (u - RX) * SA + (v - RY) * CA) * K;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  // 設計座標の範囲を1画素ずつ塗る。fn は明るさ 0(黒)〜1(白) か null を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = k & 1 ? x1 : x0, v = k & 2 ? y1 : y0;
      const X = devX(u, v), Y = devY(u, v);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    if (xb < xa || yb < ya) return;
    grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - OX) / K - RX - TX, dy = (Y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, X, Y);
        if (v === null) continue;
        tgt[Y * S + X] = v * 16 > BM[(Y & 3) * 4 + (X & 3)] + 0.5 ? 1 : 0;
      }
    }
  }
  const paint = c => (typeof c === "function" ? c : () => c);
  // 楕円。c が [影, 光] なら左上からの球面陰影
  function ell(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c), fn = ball ? null : paint(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return fn(lx, ly, X, Y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return mix(c[0], c[1], (v + 0.45) / 1.3);
    });
  }
  function rect(x, y, w, h, c) {
    const fn = paint(c);
    if (w > 0 && h > 0) shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  // 太さが変わる線分。c が [影, 光] なら円柱陰影
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    const tube = Array.isArray(c), fn = tube ? null : paint(c);
    const flip = dx - dy < 0 ? -1 : 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (!tube) return fn(lx, ly, X, Y, t);
      const side = flip * (px * dy - py * dx) / L / r;
      return mix(c[0], c[1], 1 - Math.abs(side - 0.35) * 0.9);
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = paint(c);
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, X, Y) : null;
    });
  }
  // 画素単位の太さ w の線。c は 0(黒) か 1(白)
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = devX(x0, y0), ay = devY(x0, y0), zx = devX(x1, y1), zy = devY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(zx - ax), Math.abs(zy - ay))));
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (zx - ax) * k / n - w / 2), Y = Math.round(ay + (zy - ay) * k / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = X + i, y = Y + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { tgt[y * S + x] = c; grow(x, y, x, y); }
        }
      }
    }
  }
  function dot(x, y, c, w) { line(x, y, x, y, c, w); }
  function path(p, c, w) { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  const cyl = (x0, x1, lo, hi) => lx => mix(lo, hi, 1 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.45);
  const vg = (y0, y1, a, b) => (lx, ly) => mix(a, b, (ly - y0) / (y1 - y0 || 1));
  // 部品を別紙に描き、内側 th 画素を輪郭線にして取り込む（入れ子にできる）
  function bake(fn, th) {
    const prev = tgt, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const buf = spare.pop() || new Int8Array(S * S).fill(-1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    tgt = buf; fn(); tgt = prev;
    const idx = [], val = [], halo = [];
    const xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1), ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (buf[i] >= 0) {
          let edge = false;
          for (let k = 1; k <= th && !edge; k++) {
            edge = buf[i - k] < 0 || buf[i + k] < 0 || buf[i - k * S] < 0 || buf[i + k * S] < 0;
          }
          idx.push(i); val.push(edge ? 0 : buf[i]);
        } else if (th && (buf[i - 1] >= 0 || buf[i + 1] >= 0 || buf[i - S] >= 0 || buf[i + S] >= 0)) {
          halo.push(i);
        }
      }
    }
    for (const i of idx) buf[i] = -1;
    spare.push(buf);
    const L = { idx, val, halo, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    return L;
  }
  function stamp(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * S + dx;
    for (let k = 0; k < L.halo.length; k++) { const j = L.halo[k] + o; if (tgt[j] >= 0) tgt[j] = 0; }
    for (let k = 0; k < L.idx.length; k++) tgt[L.idx[k] + o] = L.val[k];
    grow(L.x0 + dx, L.y0 + dy, L.x1 + dx, L.y1 + dy);
  }
  function part(fn, th) { stamp(bake(fn, th === undefined ? 2 : th)); }
  // 一度描いた部品を key で使い回す。dx,dy は画素単位の移動
  function keep(key, fn, th, dx, dy) {
    let L = cache.get(key);
    if (!L) { L = bake(fn, th === undefined ? 2 : th); cache.set(key, L); }
    stamp(L, dx, dy);
  }
  // すでに描いた所だけに網をかける。test(lx,ly) が真の画素を level の割合で色 c にする
  function tint(x0, y0, x1, y1, test, level, c) {
    shape(x0, y0, x1, y1, (lx, ly, X, Y) => {
      if (tgt[Y * S + X] >= 0 && test(lx, ly) && BM[(Y & 3) * 4 + (X & 3)] < level * 16) tgt[Y * S + X] = c;
      return null;
    });
  }
  // 以下は輪郭の上に重ねる小物
  function mark(X, Y, c) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c;
  }
  // 黒ふちの白い粒。r は画素半径
  function bead(x, y, r) { post.push([0, Math.round(devX(x, y)), Math.round(devY(x, y)), r]); }
  // 黒い粒。w は画素の太さ
  function speck(x, y, w) { post.push([1, Math.round(devX(x, y)), Math.round(devY(x, y)), w || 2]); }
  function sparkle(x, y, r) { if (r >= 1) post.push([2, Math.round(devX(x, y)), Math.round(devY(x, y)), Math.round(r)]); }
  function drawPost() {
    for (const q of post) {
      if (q[0] !== 0) continue;
      const r = q[3], R = r + 1.6;
      for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) if (i * i + j * j <= R * R) mark(q[1] + i, q[2] + j, BLACK);
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) mark(X + i, Y + j, WHITE);
      } else if (q[0] === 1) {
        for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) mark(X + i, Y + j, BLACK);
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        if (r > 3) { mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE); }
      }
    }
  }
  function flush(fade) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = g[i];
        let c = 0;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (v >= 0) c = v ? WHITE : BLACK;
          else if (g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0) c = BLACK;
          if (fade && BM[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] < fade * 16) c = 0;
        }
        out[i] = c;
      }
    }
    drawPost();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
  const air = Math.sin(t / 2);
  const y = Math.round(3 - air * 8);
  const x = Math.round(-Math.cos(t / 2) * 2 * air);
  const twist = Math.sin(t) * air;
  const sq = 1 - Math.abs(twist) * 0.3;
  const ang = -0.12 - 0.22 * Math.sin(t);
  keep('ramp', () => {
    const soil = (lx, ly) => (hash(lx * 1.5, ly * 1.5) > 0.78 ? 0.85 : 0.28);
    part(() => {
      rect(5, 60.5, 58.5, 3, soil);
      poly([[5, 63.5], [5, 60], [14, 58], [21, 52], [24.5, 63.5]], soil);
      poly([[40, 63.5], [47, 59], [63.5, 56], [63.5, 63.5]], soil);
    });
    path([[6, 60], [14, 58], [21, 52]], 1, 1); path([[47, 59], [62, 56]], 1, 1);
  }, 0);
  keep('rider' + f, () => {
    const X = v => 34 + x + (v - 34) * sq;
    xf(ang, 34 + x, 38 + y);
    const wheel = wx => {
      part(() => {
        for (let k = 0; k < 44; k++) {
          const a = k * TAU / 44;
          ell(wx + Math.cos(a) * 9 * sq, 45 + y + Math.sin(a) * 9, 1.8, 1.8, 0.05);
        }
      }, 0);
      for (let k = 0; k < 4; k++) {
        const a = f * TAU / 16 + k * Math.PI / 4;
        line(wx - Math.cos(a) * 7.5 * sq, 45 + y - Math.sin(a) * 7.5, wx + Math.cos(a) * 7.5 * sq, 45 + y + Math.sin(a) * 7.5, 0, 1);
      }
      for (let k = 0; k < 5; k++) {
        const a = f * TAU / 16 + k * 0.18;
        dot(wx + Math.cos(a) * 9 * sq, 45 + y + Math.sin(a) * 9, 1, 2);
      }
      part(() => ell(wx, 45 + y, 2.4, 2.4, 0.9), 1);
    };
    wheel(X(19));
    wheel(X(50));
    part(() => {
      const s = (x0, y0, x1, y1) => seg(X(x0), y0 + y, X(x1), y1 + y, 1.8, 1.8, 0.45);
      s(19, 45, 33, 46); s(19, 45, 28, 36); s(28, 36, 33, 46);
      s(28, 36, 43, 34); s(33, 46, 43, 35); s(43, 33, 50, 45);
      s(43, 34, 41, 27); s(41, 27, 46, 26);
      s(28, 36, 27, 32);
    }, 1);
    part(() => seg(X(23), 31.5 + y, X(30), 31.5 + y, 1.7, 1.5, 0.05), 0);
    part(() => seg(X(45), 26 + y, X(48), 26 + y, 1.6, 1.6, 0.05), 0);
    part(() => ell(X(33), 46 + y, 3.2, 3.2, [0.4, 1]), 1);
    part(() => {
      seg(X(28), 30 + y, X(40), 34 + y, 3.8, 3.2, [0.1, 0.55]);
      seg(X(40), 34 + y, X(34), 44 + y, 3.2, 2.6, [0.05, 0.45]);
    });
    part(() => ell(X(35), 46 + y, 4.2, 2.6, 1), 1);
    part(() => {
      seg(X(28), 28 + y, X(37), 18 + y, 4.8, 5, cyl(X(22), X(44), 0.65, 1));
      line(X(28), 27 + y, X(35), 19 + y, 0, 2);
    });
    part(() => {
      seg(X(37), 19 + y, X(43), 24 + y, 2.8, 2.4, 0.75);
      seg(X(43), 24 + y, X(45), 25 + y, 2.2, 2.2, 0.95);
    });
    part(() => ell(X(45), 14 + y, 3.2, 3, [0.7, 1]), 1);
    part(() => {
      ell(X(41), 12 + y, 6.7, 6.2, [0, 0.55]);
      path([[X(36), 10 + y], [X(38), 8 + y], [X(42), 6.8 + y]], 1, 2);
    });
    part(() => rect(X(43), 11 + y, 6, 3.2, 0.05), 1);
    line(X(44), 11.8 + y, X(47), 11.8 + y, 1, 2);
    part(() => rect(X(43), 17 + y, 5.5, 2.2, 0.3), 1);
    xf();
  }, 0);
  for (let i = 0; i < 12; i++) {
    const age = (f + i * 4) % 24;
    const px = 20 - age * (0.35 + (i % 3) * 0.2) + (i % 4) * 2;
    const py = 54 - age * (0.7 - (i % 4) * 0.1) + age * age * 0.035 - (i % 2) * 2;
    if (px < 3 || py > 58) continue;
    speck(px, py, age < 12 && i % 2 === 0 ? 3 : 2);
  }
  if (air > 0.5) {
    for (let k = 0; k < 2; k++) {
      const sx = 4 + k * 3 + ((f + k) % 3);
      line(sx, 22 + k * 9 + y, sx + 5 - k, 22 + k * 9 + y, 0, 2);
    }
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    post.length = 0;
    xf();
    flush(scene(f, f * TAU / N) || 0);
    return canvas;
  };
})();
return bmx_jump_mono;
},
function(){
const door_stopper_mono = (() => {
  // 三角のドアストッパー　1bit 12fps 48コマ
  const W16 = 76, OX = 3, OY = 4;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  const slide = t < 12 ? 6 * Math.pow(1 - t / 12, 2) : t > 38 ? 6 * Math.pow((t - 38) / 10, 2) : 0;
  const push = t < 13 ? 0 : t < 20 ? (t - 13) * 4 / 6 : t < 36 ? 4 : t < 44 ? (44 - t) / 2 : 0;
  const hit = t >= 20 && t < 34;
  const wob = hit ? 2.4 * Math.sin((t - 20) * 1.9) * (1 - (t - 20) / 14) : 0;
  const grain = (b) => (x, y) => Math.sin((x - push) * 1.7 + Math.sin(y * 0.22) * 1.6) > 0.86 ? 0 : b;
  part(() => {
    rect(4, 58, 60, 6, bv(0.72));
    for (let x = 14; x < 62; x += 15) rect(x, 59, 0.6, 4, 0);
  });
  part(() => {
    rect(6 + push, 5, 29, 47, grain(0.3));
    rect(6 + push, 5, 1, 47, 1);
  });
  for (const py of [9, 31]) {
    part(() => {
      rect(10 + push, py, 21, 17, 0.12);
      rect(13 + push, py + 3, 15, 11, grain(0.46));
      rect(13 + push, py + 13, 15, 1, 1);
      rect(27 + push, py + 3, 1, 11, 1);
    });
  }
  part(() => ell(31 + push, 29, 2.6, 2.6, sph(31 + push, 29, 2.6, 2.6, 0.35, 1.3)));
  const tip = 23 + slide, end = 57 + slide, up = Math.abs(wob);
  part(() => {
    poly([[tip, 58], [tip, 57], [end + wob, 43 - up], [end + 3 + wob, 45], [end + 2, 58]], bv(0.88));
    poly([[tip + 14, 56], [end - 5 + wob, 49 - up], [end - 4, 56]], 0.6);
    for (let k = 0; k < 4; k++) seg(end - 2 - k * 4, 54, end - k * 4, 57, 0.9, 0);
    seg(tip + 4, 55, end + wob - 2, 44 - up, 0.8, 1);
  });
  if (hit && t < 30) {
    for (const [dx, dy, ex, ey] of [[2, -3, 6, -7], [4, 1, 10, -1], [0, -5, 1, -10]]) seg(39 + dx, 46 + dy, 39 + ex, 46 + ey, 1.3, 0);
  }
  if (t < 12 && slide > 0.5) for (let y = 48; y <= 56; y += 4) seg(61, y, 65, y, 1.1, 0);
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return door_stopper_mono;
},
function(){
const giant_wave_mono = (() => {
  // 巨大化の膨張波　1bit 12fps 48コマ
  const W16 = 72, OX = 0, OY = 0;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  const c = 36;
  for (let k = 2; k >= 0; k--) {
    const p = ((t + k * 8) % 24) / 24;
    const r = 9 + p * 17;
    const th = 4.6 - p * 2.6;
    part(() => {
      ring(c, c, r, r, th, p < 0.55 ? 0.5 : 0.28);
      ring(c, c, r - 1, r - 1, Math.max(0.9, th - 2.2), 1);
    });
  }
  const push = 2.5 - 2.5 * Math.cos((t % 24) / 24 * TAU);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8;
    const big = i % 2 === 0;
    const tip = (big ? 26 : 23) + Math.min(4, push);
    const bs = tip - (big ? 8 : 6);
    const half = big ? 5 : 3.6;
    const ux = Math.cos(a), uy = Math.sin(a);
    part(() => {
      poly([
        [c + ux * tip, c + uy * tip],
        [c + ux * bs - uy * half, c + uy * bs + ux * half],
        [c + ux * (bs + 2), c + uy * (bs + 2)],
        [c + ux * bs + uy * half, c + uy * bs - ux * half]
      ], 1);
      poly([
        [c + ux * tip, c + uy * tip],
        [c + ux * (bs + 2), c + uy * (bs + 2)],
        [c + ux * bs + uy * half, c + uy * bs - ux * half]
      ], 0.42);
    });
  }
  const s = (t % 24) / 24;
  const core = 5 + 7 * (s < 0.75 ? Math.pow(s / 0.75, 2) : 1 - (s - 0.75) / 0.25);
  part(() => {
    ell(c, c, core, core, 0.3);
    ell(c, c, core * 0.8, core * 0.8, 0.65);
    ell(c - 0.5, c - 0.5, core * 0.6, core * 0.6, 1);
  });
  if (s > 0.55 && s < 0.85) spark(c, c, core + 2);
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return giant_wave_mono;
},
function(){
const indian_pipe_mono = (() => {
  // 透き通るギンリョウソウ　1bit 12fps 48コマ
  const W16 = 72, OX = 2, OY = 2;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  const sway = Math.sin(t / 48 * TAU) * 1.2;
  const pulse = (Math.sin(t / 24 * TAU) + 1) / 2;
  function stem(bx, by, top, dir, sw, sc) {
    part(() => {
      const p = [[bx, by], [bx - dir, (by + top) / 2 + 4], [bx + sw, top + 4], [bx + sw + dir * 2, top], [bx + sw + dir * 5, top], [bx + sw + dir * 7, top + 3]];
      trail(p, 4.6, 1);
      trail(p.map((q) => [q[0] + 1.2, q[1] + 0.3]), 1.3, 0.62);
    });
    for (let y = by - 5; y > top + 11; y -= 7) {
      const side = (y & 1) ? 1 : -1;
      part(() => {
        poly([[bx - 1, y + 3], [bx + side * 6, y - 3], [bx + 1, y - 2]], 1);
        seg(bx, y + 1, bx + side * 4, y - 2, 0.6, 0.5);
      });
    }
    const hx = bx + sw + dir * 7, hy = top + 4;
    const w = 5.5 * sc, h = 10 * sc;
    part(() => {
      poly([[hx - 2, hy - 2], [hx + 3, hy - 2], [hx + w, hy + h * 0.55], [hx + w + 1, hy + h], [hx + w * 0.4, hy + h - 2], [hx, hy + h + 1], [hx - w * 0.5, hy + h - 2], [hx - w - 1, hy + h], [hx - w + 1, hy + h * 0.45]], grad(hx - 2, hy, hx + w, hy + h, 1.25, 0.65));
      seg(hx - 1, hy + 2, hx - w * 0.45, hy + h - 3, 0.6, 0);
      seg(hx + 2, hy + 2, hx + w * 0.45, hy + h - 3, 0.6, 0);
    });
    part(() => ell(hx, hy + h + 1, 1.8, 1.6, pulse > 0.5 ? 1 : 0.45));
  }
  stem(20, 56, 22, -1, sway, 0.95);
  stem(48, 57, 27, 1, -sway, 0.9);
  stem(33, 58, 9, 1, sway, 1.15);
  const leaf = (x, y, a, len, tone) => {
    part(() => {
      const ux = Math.cos(a), uy = Math.sin(a) * 0.5;
      poly([[x - ux * len, y - uy * len], [x - uy * len * 0.6, y - 3.5], [x + ux * len, y + uy * len], [x + uy * len * 0.6, y + 3.5]], tone);
      seg(x - ux * len * 0.8, y - uy * len * 0.8, x + ux * len * 0.8, y + uy * len * 0.8, 0.7, tone > 0.5 ? 0 : 1);
    });
  };
  leaf(13, 57, 0.3, 9, 0.5);
  leaf(55, 57, -0.4, 9, 0.2);
  leaf(24, 59, -0.3, 11, 0.7);
  leaf(44, 59, 0.35, 11, 0.3);
  leaf(34, 61, 0.05, 10, 0.55);
  leaf(12, 61, -0.1, 7, 0.25);
  leaf(55, 61, 0.2, 7, 0.65);
  [[9, 24], [12, 40], [26, 14], [56, 18], [60, 36], [29, 40], [50, 8], [8, 12], [58, 50], [41, 46]].forEach(([x, y], i) => {
    const v = Math.sin(t / 24 * TAU + i * 1.7);
    const yy = y - 2 * Math.sin(t / 48 * TAU + i);
    if (v > 0.6) spark(x, yy, 2);
    else if (v > -0.2) spark(x, yy, 1);
    else ell(x, yy, 0.5, 0.5, 0);
  });
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return indian_pipe_mono;
},
function(){
const pozole_mono = (() => {
  // 大粒コーンの煮込みポソレ　1bit 12fps 48コマ
  const W16 = 74, OX = 3, OY = 3;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  const bob = (i) => Math.sin(t / 24 * TAU + i * 2.1) * 0.6;
  part(() => ell(34, 57, 13, 5, sph(34, 57, 13, 5, 0.1, 0.8)));
  part(() => {
    poly([[5, 36], [63, 36], [59, 47], [51, 55], [42, 59], [26, 59], [17, 55], [9, 47]], grad(8, 40, 60, 52, 1.1, 0.35));
    seg(9, 45, 59, 45, 1, 0);
    seg(13, 51, 55, 51, 1, 0);
    for (let x = 13; x < 57; x += 6) poly([[x - 1.8, 48], [x, 46.2], [x + 1.8, 48], [x, 49.8]], 0);
  });
  part(() => {
    ell(34, 35, 30, 13, 1);
    ell(34, 35.5, 27.5, 11, 0);
    ell(34, 36, 26.5, 10, 0.25);
  });
  [[17, 34], [24, 30], [29, 39], [40, 41], [47, 33], [53, 37], [21, 40], [35, 29], [44, 27], [13, 37], [37, 36], [49, 41]].forEach(([x, y], i) => {
    part(() => {
      ell(x, y + bob(i), 3.4, 2.8, sph(x, y + bob(i), 3.4, 2.8, 0.7, 1.5));
      ell(x + 1, y + 1 + bob(i), 0.6, 0.6, 0);
    });
  });
  for (const [x, y, i] of [[30, 33, 1], [46, 37, 3], [20, 35, 5]]) {
    part(() => {
      poly([[x - 4, y - 2 + bob(i)], [x + 2, y - 3 + bob(i)], [x + 5, y + 1 + bob(i)], [x + 1, y + 4 + bob(i)], [x - 4, y + 2 + bob(i)]], bv(0.45));
      seg(x - 2, y + bob(i), x + 2, y + 1 + bob(i), 0.8, 1);
    });
  }
  for (const [x, y, i] of [[39, 31, 2], [33, 41, 4]]) {
    part(() => {
      ell(x, y + bob(i), 5.4, 3.6, 0);
      ell(x, y + bob(i), 4.2, 2.6, 1);
      seg(x - 2, y + bob(i), x + 2, y + bob(i), 0.6, 0);
      seg(x, y - 1.4 + bob(i), x, y + 1.4 + bob(i), 0.6, 0);
    });
  }
  for (const [x, y, a, i] of [[25, 35, -0.6, 0], [41, 37, 0.5, 2], [27, 27, 0.2, 4], [52, 31, -0.3, 1]]) {
    const ux = Math.cos(a) * 4.5, uy = Math.sin(a) * 4.5;
    part(() => {
      poly([[x - ux, y - uy + bob(i)], [x - uy * 0.6, y + ux * 0.5 + bob(i) - 0.5], [x + ux, y + uy + bob(i)], [x + uy * 0.6, y - ux * 0.5 + bob(i)]], 0.5);
      seg(x - ux * 0.7, y - uy * 0.7 + bob(i), x + ux * 0.7, y + uy * 0.7 + bob(i), 0.6, 0);
    });
  }
  part(() => {
    poly([[50, 22], [62, 27], [60, 33], [54, 35], [49, 31]], 0.3);
    poly([[50.5, 24], [59.5, 28], [56, 32.5], [51, 30]], 1);
    seg(51, 25, 55, 31, 0.6, 0);
    seg(51, 27, 58, 29, 0.6, 0);
  });
  for (let k = 0; k < 3; k++) {
    const bx = 17 + k * 14 + (k === 2 ? -1 : 0);
    const pts = [];
    const ph = (t / 2 + k * 5) % 8;
    for (let j = 0; j < 17; j++) pts.push([bx + 2.6 * Math.sin(j / 3.2 - t / 48 * TAU * 2 + k * 2), 23 - j]);
    const a = Math.floor(ph), b = a + 9;
    part(() => trail(pts.slice(a, b), 1.4, 1));
  }
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pozole_mono;
},
function(){
const bowerbird_mono = (() => {
  // 青を集めるニワシドリ　1bit 12fps 48コマ
  const W16 = 72, OX = 2, OY = 2;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  const nod = Math.sin(t / 24 * TAU) * 1.5;
  const turn = Math.sin(t / 12 * TAU) * (t >= 24 ? 1.6 : 0);
  part(() => {
    for (let i = 0; i < 9; i++) {
      const x = 6 + i * 1.6;
      trail([[x, 56], [x - 2 + i * 0.5, 34], [x + 2 + i * 0.9, 18 - (i % 3) * 3]], 0.9, i % 3 === 1 ? 0.7 : 0);
    }
  });
  part(() => {
    for (let i = 0; i < 6; i++) {
      const x = 61 - i * 1.5;
      trail([[x, 55], [x + 1, 30], [x - 5 - i, 14 + (i % 3) * 3]], 1, i % 2 ? 0.7 : 0);
    }
  });
  part(() => {
    rect(4, 56, 60, 7, bv(0.78));
    for (let x = 6; x < 62; x += 4) seg(x, 58 + (x % 3), x + 3, 57 + (x % 5), 0.6, 0);
  });
  part(() => {
    poly([[24, 40], [30, 45], [15, 55], [11, 52]], 0.12);
    seg(24, 43, 14, 52, 0.7, 1);
  });
  part(() => {
    for (const x of [31, 39]) {
      seg(x, 49, x, 56, 1.8, 1);
      seg(x - 2, 56, x + 3, 56, 1.3, 1);
    }
  });
  part(() => ell(34, 41, 13, 10.5, sph(34, 41, 13, 10.5, -0.1, 0.72)));
  part(() => {
    poly([[24, 36], [35, 37], [40, 43], [30, 49], [20, 50]], 0.1);
    seg(27, 40, 34, 43, 0.8, 1);
    seg(25, 44, 30, 46, 0.8, 1);
    seg(23, 47, 27, 48, 0.8, 1);
  });
  const hx = 43 + turn, hy = 27 + nod;
  part(() => {
    seg(39, 37, hx, hy + 2, 10, 0.16);
    ell(hx, hy, 8.5, 8, sph(hx, hy, 8.5, 8, -0.1, 0.7));
  });
  trail([[hx - 6, hy - 3], [hx - 3, hy - 5.5], [hx, hy - 6]], 1, 1);
  part(() => {
    poly([[hx + 6, hy - 2], [hx + 15, hy + 2], [hx + 6, hy + 4]], 1);
    seg(hx + 7, hy + 1, hx + 13, hy + 2, 0.6, 0);
  });
  part(() => {
    ell(hx + 2, hy - 1, 2.6, 2.6, 1);
    ell(hx + 2.6, hy - 0.8, 1.4, 1.6, 0);
    ell(hx + 2.2, hy - 1.6, 0.3, 0.3, 1);
  });
  const blue = (x, y, r) => sph(x, y, r, r, 0.35, 1.1);
  part(() => {
    ell(hx + 14, hy + 5, 3.4, 3.4, blue(hx + 14, hy + 5, 3.4));
    ell(hx + 14, hy + 5, 1.4, 1.4, 0);
  });
  part(() => ell(10, 57, 3.2, 3, blue(10, 57, 3.2)));
  part(() => { poly([[16, 60], [22, 54], [26, 54], [23, 58]], 0.55); seg(16, 60, 24, 55, 0.8, 1); });
  part(() => rect(29, 58, 7, 4, bv(0.5)));
  part(() => { ell(43, 59, 3.8, 2.6, 0.7); ell(43, 59, 1.6, 1, 0); });
  part(() => seg(49, 60, 55, 56, 2.4, 0.6));
  part(() => ell(59, 59, 2.8, 2.8, blue(59, 59, 2.8)));
  if (t % 24 < 8) spark(9, 53, 1.6);
  if ((t + 12) % 24 < 8) spark(58, 55, 1.6);
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bowerbird_mono;
}
]);
