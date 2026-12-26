window.pixelBatch("5611-mono",[
function(){
const cirque_bowl_mono = (() => {
  // 氷河が削ったすり鉢谷 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const K = 150 / 72, OX = 3 + 0.5 * K, OY = 3 + 0.5 * K;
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
  keep('land', () => {
    part(() => ell(36, 49, 31, 17, (x, y) => (hash(x * 1.4, y * 1.4) > 0.86 ? 0.15 : 0.65)));
    part(() => {
      poly([[7, 46], [10, 24], [16, 28], [22, 12], [28, 24], [36, 6], [43, 22], [50, 13], [56, 27], [62, 21], [66, 46], [52, 40], [36, 37], [20, 40]],
        (x, y) => ((x * 0.9 + y * 0.35) % 5.5 < 1 ? 0.15 : 0.62));
      poly([[36, 6], [43, 22], [40, 38], [37, 24]], 0.25);
      poly([[22, 12], [28, 24], [27, 38], [23, 26]], 0.22);
      poly([[50, 13], [56, 27], [54, 40], [50, 28]], 0.22);
      poly([[36, 6], [41, 17], [38, 15], [36, 21], [34, 15], [31, 17]], 1);
      poly([[22, 12], [26.5, 20.5], [23, 19], [21, 24], [17.5, 21]], 1);
      poly([[50, 13], [55.5, 24.5], [51, 21], [49, 26], [45.5, 20]], 1);
      path([[36, 24], [34, 29], [34, 34]], 0, 2); path([[22, 28], [20, 36]], 0, 1); path([[50, 29], [47, 36]], 0, 2);
      path([[30, 26], [29, 32]], 1, 1); path([[44, 27], [45, 33]], 1, 1);
    });
    part(() => {
      poly([[5, 52], [6, 22], [10, 16], [14, 29], [19, 34], [23, 46], [20, 58], [10, 58]], (x, y) => ((x - y * 0.5 + 60) % 7 < 2 ? 0.45 : 0.88));
      poly([[10, 16], [14, 29], [12, 30], [10, 26], [7, 28]], 1);
      path([[11, 32], [13, 37], [16, 44]], 0, 2); path([[8, 40], [11, 50]], 0, 2); path([[17, 40], [19, 50]], 0, 1);
    });
    part(() => {
      poly([[67, 52], [66, 24], [61, 14], [56, 30], [52, 36], [49, 47], [52, 58], [62, 58]], (x, y) => ((x + y * 0.5) % 6 < 2 ? 0.1 : 0.4));
      poly([[61, 14], [65, 24], [62, 23], [60, 28], [57, 26]], 1);
      path([[58, 34], [54, 46]], 0, 2); path([[64, 34], [60, 50]], 1, 1);
    });
    part(() => { ell(22, 46, 8.2, 3.6, [0.85, 1]); ell(17, 50, 4.2, 2.6, [0.8, 1]); }, 1);
    part(() => { ell(50, 45, 6.2, 2.8, [0.85, 1]); ell(46, 58, 5.2, 2.2, [0.8, 1]); }, 1);
    part(() => {
      ell(35, 52, 15.4, 7.3, 1);
      ell(35, 52, 14, 6.2, 0);
      ell(35, 52.3, 13, 5.4, 0.3);
      ell(35, 53, 8, 3, 0.14);
    });
  }, 0);
  const r = f % 24;
  line(26 + Math.floor(r / 6), 50, 31 + Math.floor(r / 6), 50, 1, 2);
  line(38 - Math.floor(r / 8), 55, 44 - Math.floor(r / 8), 55, 1, 2);
  line(33, 48, 36, 48, 1, 1);
  keep('front', () => {
    part(() => ell(12, 58, 6.2, 4.2, [0.25, 0.95]));
    part(() => ell(59, 59, 7.2, 4.2, [0.2, 0.9]));
    part(() => ell(29, 63, 5.2, 2.7, [0.3, 1]));
    [[19, 60], [23, 62], [39, 63], [51, 62], [17, 55], [55, 54]].forEach(q => {
      line(q[0], q[1], q[0] - 1.5, q[1] - 2.5, 0, 2); line(q[0] + 0.5, q[1], q[0] + 2, q[1] - 3.5, 0, 2); line(q[0], q[1], q[0] + 2.5, q[1] - 0.5, 0, 2);
    });
  }, 0);
  const cx = -14 + f * 100 / 48;
  const shade = (x, y) => [[cx, 34, 12, 8], [cx + 9, 38, 10, 7], [cx - 8, 39, 8, 5]].some(q => ((x - q[0]) / q[2]) ** 2 + ((y - q[1]) / q[3]) ** 2 < 1);
  tint(cx - 17, 25, cx + 20, 46, shade, 0.28, 0);
  const wx = 8 + ((f * 56 / 48) % 56);
  if (wx > 12 && wx < 58) part(() => { ell(wx, 9, 5.2, 2.7, 1); ell(wx + 4, 10, 4.2, 2.2, 0.85); ell(wx - 4, 10, 3.7, 2.2, 0.85); });
  else part(() => ell(wx > 40 ? 58 : 13, 9, 3, 1.8, 0.9));
  sparkle(30, 51, f % 16 < 4 ? 4 : 0);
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
return cirque_bowl_mono;
},
function(){
const hamsa_charm_mono = (() => {
  // 手のひら形の護符ハムサ 1bit 12fps 48コマ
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
  keep('hand', () => {
    part(() => { ell(34, 7.5, 4.8, 4.3, [0.45, 1]); part(() => ell(34, 7.5, 2.2, 1.9, 0), 0); });
    part(() => {
      seg(34, 15, 34, 35, 5, 5, cyl(29, 39, 0.5, 1));
      seg(25, 20, 25.5, 36, 4.6, 4.6, cyl(20.5, 30, 0.5, 1));
      seg(43, 20, 42.5, 36, 4.6, 4.6, cyl(38.5, 48, 0.45, 0.95));
      seg(21, 36, 14, 33, 6.2, 3.7, 0.8);
      seg(14, 33, 11, 27, 3.7, 2.8, 0.85);
      seg(47, 36, 54, 33, 6.2, 3.7, 0.65);
      seg(54, 33, 57, 27, 3.7, 2.8, 0.7);
      poly([[20, 27], [48, 27], [50, 40], [46, 48], [34, 52], [22, 48], [18, 40]], cyl(14, 54, 0.55, 1));
      line(29.5, 17, 29.5, 31, 0, 2); line(38.5, 17, 38.5, 31, 0, 2);
      line(31, 17, 31, 30, 1, 1); line(40, 17, 40, 30, 1, 1);
      line(11, 28, 15, 34, 1, 1); line(56, 28, 53, 33, 1, 1);
      for (let k = 0; k < 11; k++) {
        const a = 0.2 + k * (Math.PI - 0.4) / 10;
        dot(34 + Math.cos(a) * 14, 39 + Math.sin(a) * 10.5, 0, k % 2 ? 2 : 1);
      }
    });
    for (const q of [[25, 21], [34, 17], [43, 21], [25, 27.5], [34, 23.5], [43, 27.5]]) {
      part(() => ell(q[0], q[1], 2.4, 2.8, [0, 0.35]), 1);
      dot(q[0] - 0.8, q[1] - 1, 1, 2);
    }
    part(() => ell(16, 34, 2.2, 2.2, [0, 0.4]), 1);
    part(() => ell(52, 34, 2.2, 2.2, [0, 0.4]), 1);
  }, 0);
  const blink = f >= 36 && f < 40;
  keep('eye' + blink, () => {
    part(() => {
      poly([[21.5, 39], [27, 33.5], [34, 31.5], [41, 33.5], [46.5, 39], [41, 44.5], [34, 46.5], [27, 44.5]], 0.12);
    });
    if (!blink) {
      poly([[24.5, 39], [29, 35.5], [34, 34], [39, 35.5], [43.5, 39], [39, 42.5], [34, 44], [29, 42.5]], 1);
      part(() => ell(34, 39, 4.8, 4.8, 0.45), 1);
      ell(34, 39, 2.4, 2.4, 0);
      dot(32.5, 37.3, 1, 3);
    } else {
      path([[26, 39], [30, 41.3], [34, 42], [38, 41.3], [42, 39]], 1, 3);
      line(30, 43, 29, 45, 1, 1); line(34, 44, 34, 46, 1, 1); line(38, 43, 39, 45, 1, 1);
    }
  }, 0);
  [[24, 48, 9], [34, 52, 7], [44, 48, 9]].forEach((q, i) => {
    const a = 0.22 * Math.sin(t * 2 + i * 1.1);
    const x = q[0] + Math.sin(a) * q[2], y = q[1] + Math.cos(a) * q[2];
    line(q[0], q[1], x, y, 0, 2);
    for (let j = 2.5; j < q[2] - 2; j += 3.2) part(() => ell(q[0] + (x - q[0]) * j / q[2], q[1] + (y - q[1]) * j / q[2], 1.6, 1.6, 0.9), 1);
    part(() => {
      poly([[x - 2.2, y - 1], [x + 2.2, y - 1], [x + 3.8, y + 4.3], [x - 3.8, y + 4.3]], cyl(x - 3, x + 3.5, 0.35, 1));
      line(x - 3, y + 3, x + 3, y + 3, 0, 1);
    });
    dot(x, y + 5.6, 0, 3);
  });
  const k = f % 24;
  if (k < 8) sparkle(38, 36, k < 3 ? 4 : k < 6 ? 8 : 4);
  if (k >= 12 && k < 20) sparkle(13, 16, k < 16 ? 5 : 3);
  if (k >= 6 && k < 14) sparkle(56, 17, k < 10 ? 5 : 3);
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
return hamsa_charm_mono;
},
function(){
const khaen_pipes_mono = (() => {
  // 竹を束ねた笙ケーン 1bit 12fps 48コマ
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
  const xs = [17, 23, 29, 35, 41, 47];
  keep('pipes', () => {
    part(() => {
      xs.forEach((x, i) => {
        const top = 14 + Math.abs(i - 2.5) * 2;
        part(() => {
          rect(x + 2, top, 4.5, 56 - top, cyl(x + 2, x + 6.5, 0.1, 0.6));
          for (let y = top + 8; y < 56; y += 11) line(x + 2, y, x + 6, y, 0, 2);
          line(x + 3, top + 1, x + 5, top + 1, 1, 2);
        }, 1);
      });
    });
    xs.forEach((x, i) => {
      const top = 18 + i * 1.5 + (i % 2);
      part(() => {
        rect(x - 1.5, top, 5.5, 61 - top - (i % 2), cyl(x - 1.5, x + 4, 0.45, 1));
        for (let y = Math.round(top) + 6; y < 58; y += 13) {
          line(x - 1, y + (i % 3), x + 3, y + (i % 3), 0, 2);
          line(x - 1, y + (i % 3) + 1.2, x + 3, y + (i % 3) + 1.2, 1, 1);
        }
        ell(x + 1.2, top + 0.3, 2.4, 1.3, 0.2);
      });
    });
    part(() => {
      seg(50, 42, 57, 40, 4.2, 3.2, [0.1, 0.65]);
      ell(57.5, 40, 2.6, 3.4, [0.35, 0.9]);
      ell(58, 40, 1.1, 1.8, 0);
    });
    part(() => {
      ell(32, 42, 20.5, 6.8, (x, y) => (Math.sin(y * 2.4 + Math.sin(x * 0.35) * 2) > 0.75 ? 0.02 : mix(0.45, 0.15, (y - 36) / 12)));
      ell(32, 40, 18.5, 2.6, 0.6);
      line(16, 43.5, 48, 43.5, 0, 2);
    });
    for (const x of [20, 30, 40]) part(() => { rect(x, 36.5, 2.5, 11.5, 0.92); line(x, 40, x + 2, 39, 0, 1); line(x, 45, x + 2, 44, 0, 1); }, 1);
    xs.forEach((x) => part(() => ell(x + 1, 52, 1.5, 1.5, 0), 0));
  }, 0);
  const lit = Math.floor(f / 4) % 6;
  const hx = xs[lit] + 1;
  part(() => ell(hx, 52, 1.9, 1.9, 1), 1);
  for (const q of [[-3.5, 0], [3.5, 0], [0, -3.8], [-2.8, -2.8], [2.8, -2.8], [0, 3.6]]) bead(hx + q[0], 52 + q[1], 1);
  for (let i = 0; i < 6; i++) {
    const age = (f - i * 4 + 48) % 24;
    if (age > 17) continue;
    const x = xs[i] + 2 + Math.round(Math.sin(age * 0.45 + i) * 2);
    const y = Math.round(18 + i * 1.5 - 4 - age * 0.75);
    if (age < 12) {
      bead(x, y, 3);
      line(x + 1.3, y - 0.5, x + 1.3, y - 4, 0, 2);
      line(x + 1.3, y - 4, x + 3, y - 3, 0, 2);
    } else {
      bead(x, y, 1); bead(x + 1.5, y - 1.5, 1);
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
return khaen_pipes_mono;
},
function(){
const radiation_apron_mono = (() => {
  // 放射線防護エプロン 1bit 12fps 48コマ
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
  const a = 0.055 * Math.sin(t);
  keep('hook', () => {
    part(() => {
      seg(34, 11, 34, 7, 1.4, 1.4, 0.85);
      seg(34, 7, 37, 5, 1.4, 1.4, 0.85);
      seg(37, 5, 40, 7, 1.4, 1.4, 0.65);
      seg(40, 7, 39, 9, 1.4, 1.4, 0.65);
    }, 1);
  }, 0);
  keep('apron' + Math.round(a * 1000), () => {
    xf(a, 34, 11);
    part(() => {
      seg(34, 11, 16, 20, 2, 2, [0.3, 0.9]); seg(34, 11, 52, 20, 2, 2, [0.2, 0.75]);
      seg(16, 20, 52, 20, 1.2, 1.2, 0.8);
    });
    part(() => {
      poly([[16, 17], [25, 16], [27, 24], [34, 28], [41, 24], [43, 16], [52, 17], [50, 29], [55.5, 33], [52.5, 61], [34, 63.5], [15.5, 61], [12.5, 33], [18, 29]],
        cyl(10, 62, 0.28, 0.72));
      const stitch = (x0, y0, x1, y1) => {
        const n = Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 2.6);
        for (let i = 0; i < n; i++) {
          const u = i / n, v = (i + 0.55) / n;
          line(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, x0 + (x1 - x0) * v, y0 + (y1 - y0) * v, 1, 2);
        }
      };
      stitch(17, 34, 19, 58); stitch(51, 34, 49, 58); stitch(19, 58.5, 34, 60.5); stitch(34, 60.5, 49, 58.5);
      stitch(21, 19, 22, 30); stitch(47, 19, 46, 30);
      line(34, 30, 34, 61, 0, 2); line(35.2, 30, 35.2, 61, 1, 1);
    });
    part(() => {
      rect(13.5, 41, 41, 6.5, vg(41, 47, 0.3, 0.05));
      line(15, 42.3, 52, 42.3, 1, 1);
    });
    part(() => { rect(29, 40, 10, 8.5, cyl(29, 39, 0.55, 1)); rect(31.5, 42, 5, 4.5, 0); rect(33.3, 42, 1.6, 4.5, 1); });
    path([[20, 50], [30, 50], [30, 56], [20, 56], [20, 50]], 0, 1);
    line(21, 51.3, 29, 51.3, 1, 1);
    part(() => {
      poly([[23.5, 21.5], [29, 18.5], [34, 24], [39, 18.5], [44.5, 21.5], [42.5, 30], [34, 34.5], [25.5, 30]], cyl(22, 46, 0.55, 0.95));
      path([[27, 24], [34, 29.5], [41, 24]], 0, 2);
      line(34, 30, 34, 33.5, 0, 1);
    });
    xf();
  }, 0);
  xf(a, 34, 11);
  const sweep = 10 + f * 2.2;
  if (sweep > 40 && sweep < 80) {
    for (const x of [18, 50]) {
      const y = (sweep - x) / 0.6;
      if (y > 34 && y < 58) sparkle(x, y, 4);
    }
  }
  if (f % 24 < 8) sparkle(20, 36, f % 24 < 4 ? 5 : 3);
  xf();
  if (Math.abs(Math.sin(t)) > 0.8) {
    const s = Math.sin(t) > 0 ? 1 : -1;
    line(34 + s * 26.5, 40, 34 + s * 26.5, 48, 0, 2);
    line(34 + s * 29.5, 42, 34 + s * 29.5, 46, 0, 2);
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
return radiation_apron_mono;
},
function(){
const parchment_roll_mono = (() => {
  // 生成りの羊皮紙の巻き 1bit 12fps 48コマ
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
  let u = 0;
  if (f >= 8 && f < 20) u = (f - 8) / 12;
  else if (f >= 20 && f < 32) u = 1;
  else if (f >= 32 && f < 44) u = 1 - (f - 32) / 12;
  u = u * u * (3 - 2 * u);
  const top = 16;
  const h = Math.round(u * 20);
  if (h > 0) {
    part(() => {
      const edge = [];
      for (let x = 12; x <= 50; x += 3) edge.push([x, top + 20 + h + Math.round(Math.sin(x * 0.55 + t) * 1.5)]);
      poly([[12, top + 14], [50, top + 14], ...edge.reverse()], (x, y) => {
        if (y < top + 24) return 0.55;
        if (x < 15 || x > 47) return 0.7;
        return hash(x * 1.6, (y - h) * 1.6) > 0.93 ? 0.35 : 0.95;
      });
    });
    part(() => {
      const y = top + 20 + h;
      seg(13, y, 49, y, 3, 3, vg(y - 3, y + 3.5, 1, 0.3));
      ell(50, y, 2.8, 3, 0.75);
      path([[50, y - 1.5], [51.3, y], [50, y + 1.4], [49.2, y]], 0, 1);
    });
  }
  keep('roll', () => {
    part(() => {
      const c = (x, y) => {
        const v = (y - top) / 22;
        const tone = 1 - Math.abs(v - 0.3) * 1.15;
        return hash(x * 1.7, y * 1.7) > 0.95 ? tone - 0.45 : tone;
      };
      rect(12, top, 39.5, 22.5, c);
      ell(12, top + 10.8, 3.6, 11.2, c);
      line(14, top + 18, 46, top + 18, 0, 1);
      line(14, top + 3.5, 46, top + 3.5, 1, 2);
      for (let x = 16; x < 48; x += 7) { dot(x, top + 5 + (x % 3), 0, 1); dot(x + 3, top + 15, 0, 1); }
    });
    part(() => {
      ell(51, top + 10.8, 7.8, 11.4, 0.92);
      let px = 51, py = top + 10.8;
      for (let i = 1; i <= 40; i++) {
        const a = i * 0.36, r = i / 40;
        const x = 51 + Math.cos(a) * r * 5.8, y = top + 10.8 + Math.sin(a) * r * 9;
        line(px, py, x, y, 0, 2);
        px = x; py = y;
      }
    });
    for (let y = top + 2; y < top + 20; y += 4) path([[8.6, y], [10, y + 1.2], [8.8, y + 2.4]], 0, 2);
  }, 0);
  if (u < 0.15) {
    keep('tie', () => {
      part(() => { rect(27, top - 1, 6.5, 24.5, cyl(27, 33, 0.02, 0.4)); line(28.5, top + 1, 28.5, top + 21, 1, 1); });
      part(() => {
        seg(30, top + 10, 23.5, top + 5, 2.2, 1.2, 0.2); seg(30, top + 10, 36.5, top + 6, 2.2, 1.2, 0.12);
        seg(30, top + 11, 26, top + 27, 1.6, 1.2, 0.15); seg(30, top + 11, 35, top + 28.5, 1.6, 1.2, 0.25);
        ell(30, top + 10.5, 3.2, 2.8, [0.15, 0.7]);
      });
    }, 0);
  } else {
    part(() => {
      const drop = Math.round(u * 20);
      seg(29, top - 2, 24 - u * 6, top - 6 + drop * 0.1, 1.7, 1.5, 0.15);
      seg(24 - u * 6, top - 6 + drop * 0.1, 10, top - 4 + drop * 1.6, 1.5, 1, 0.15);
      seg(31, top - 1, 40 + u * 8, top - 6 + drop * 0.2, 1.7, 1.3, 0.15);
      seg(40 + u * 8, top - 6 + drop * 0.2, 59, top - 2 + drop * 1.7, 1.3, 1, 0.15);
    }, 0);
  }
  if (f < 8) sparkle(20, top + 5, f < 4 ? 5 : 3);
  if (f >= 22 && f < 30) sparkle(44, top + 30, f < 26 ? 5 : 3);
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
return parchment_roll_mono;
},
function(){
const ice_resurfacer_mono = (() => {
  // 氷を整える製氷車 1bit 12fps 48コマ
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
  const x = Math.round(Math.sin(t) * 3);
  const bob = f % 12 < 6 ? 0 : 1;
  keep('ice', () => {
    part(() => {
      poly([[8, 48], [60, 48], [65, 62.5], [3, 62.5]], vg(48, 62, 1, 0.85));
      line(10, 59, 24, 59, 0, 1); line(46, 61, 60, 61, 0, 1); line(40, 58, 48, 58, 0, 1);
    });
  }, 0);
  poly([[2, 52], [22 + x, 50], [22 + x, 59], [2, 59]], vg(50, 59, 0.2, 0.55));
  line(2, 52, 16 + x, 51, 0, 2);
  line(2, 59, 22 + x, 59, 0, 2);
  for (let i = 0; i < 4; i++) {
    const px = 3 + ((i * 5 - f * 0.5) % 12 + 12) % 12;
    line(px, 53 + (i % 3) * 2, px + 3, 53 + (i % 3) * 2, 1, 2);
  }
  keep('sled', () => {
    part(() => { rect(14, 46, 8, 9, cyl(14, 22, 0.3, 0.95)); rect(13, 53.5, 10, 3.5, 0.08); });
    line(14, 57, 14, 58.5, 0, 2); line(18, 57, 18, 58.5, 0, 2); line(22, 57, 22, 58.5, 0, 2);
  }, 0, x * K, 0);
  keep('car', () => {
    part(() => {
      poly([[17, 29], [38, 29], [41, 23], [56, 23], [61.5, 32], [61.5, 51], [17, 51]], vg(23, 51, 1, 0.82));
      rect(17, 39, 45, 6, 0.28);
      line(18, 39, 61, 39, 0, 2); line(18, 40.5, 61, 40.5, 1, 1);
      line(18, 45.5, 61, 45.5, 0, 2);
      rect(17, 48, 45, 4, 0.45);
    });
    part(() => { rect(42, 25, 13.5, 12, 0.85); rect(43.5, 26.5, 10.5, 2, 1); line(45, 31, 52, 31, 0, 2); line(45, 34, 52, 34, 0, 2); });
    dot(58, 36, 0, 3); rect(59, 40, 2, 3.5, 0);
    line(20, 33, 34, 33, 0, 1); line(20, 36, 34, 36, 0, 1);
    part(() => rect(46, 20.5, 7.5, 2.5, 0.2), 1);
  }, 0, x * K, bob * 2);
  keep('driver', () => {
    part(() => { rect(22, 20, 9.5, 10, cyl(22, 31.5, 0.05, 0.55)); });
    part(() => {
      ell(27, 16.5, 5.2, 5.2, [0.75, 1]);
    });
    part(() => { ell(26, 13, 5.8, 3.7, [0.05, 0.55]); rect(28, 13, 6.5, 2.4, 0.05); });
    dot(29.3, 16.5, 0, 2); line(29.5, 19, 31, 19, 0, 1);
    part(() => rect(18, 22, 4.2, 8, 0.12), 1);
    part(() => { seg(29, 24, 35, 25, 1.8, 1.6, 0.4); seg(36, 24, 36, 28.5, 1.1, 1.1, 0.15); ell(36, 24, 2.2, 2.2, [0.6, 1]); });
  }, 0, x * K, bob * 2);
  for (const wx of [28, 51]) {
    keep('wheel' + wx, () => {
      part(() => ell(wx, 51, 7.2, 7.2, [0, 0.28]));
      part(() => ell(wx, 51, 3.9, 3.9, [0.6, 1]), 1);
    }, 0, x * K, 0);
    const a = f * TAU / 12;
    dot(wx + x + Math.cos(a) * 2, 51 + Math.sin(a) * 2, 0, 3);
    dot(wx + x - Math.cos(a) * 2, 51 - Math.sin(a) * 2, 0, 3);
  }
  const k = Math.floor(f / 3) % 4;
  part(() => ell(49.5 + x, 19 + bob, 3.2, 3.6, [0.6, 1]));
  rect(47 + x + [0, 2, 4, 2][k], 17.5 + bob, 1.3, 3.5, k === 2 ? 0.3 : 0);
  if (k === 0) line(44 + x, 19 + bob, 39 + x, 17 + bob, 0, 2);
  if (k === 2) line(55 + x, 19 + bob, 60 + x, 17 + bob, 0, 2);
  if (k === 1 || k === 3) {
    line(49.5 + x, 13.5 + bob, 49.5 + x, 11 + bob, 0, 2);
    line(44.5 + x, 15 + bob, 42.5 + x, 13 + bob, 0, 2);
    line(54.5 + x, 15 + bob, 56.5 + x, 13 + bob, 0, 2);
  }
  sparkle(6, 56, f % 16 < 4 ? 4 : 0);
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
return ice_resurfacer_mono;
},
function(){
const hanging_temple_mono = (() => {
  // 断崖に浮かぶ懸空の寺 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const K = 150 / 76, OX = 3 + 2.5 * K, OY = 3 + 2.5 * K;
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
  keep('cliff', () => {
    part(() => {
      poly([[5, 9], [14, 5], [22, 8], [34, 5], [39, 12], [33, 19], [37, 30], [31, 40], [35, 50], [29, 58], [33, 66], [5, 66]],
        (x, y) => {
          if ((x * 1.3 + Math.sin(y * 0.25) * 4 + 40) % 8 < 1.3) return 0.08;
          return hash(x * 1.2, y * 0.7) > 0.88 ? 0.2 : x < 15 ? 0.4 : 0.58;
        });
      path([[12, 8], [10, 30], [13, 46]], 0, 2); path([[22, 12], [19, 24]], 0, 2); path([[24, 46], [20, 64]], 0, 2);
      path([[8, 40], [8, 58]], 0, 2);
      path([[30, 9], [27, 18]], 1, 2); path([[29, 42], [27, 52]], 1, 2); path([[16, 50], [15, 62]], 1, 2);
    });
    part(() => ell(11, 7, 6.2, 3.2, (x, y) => (hash(x * 2, y * 2) > 0.6 ? 0.2 : 0.85)));
    part(() => ell(30, 6, 5.2, 2.7, (x, y) => (hash(x * 2, y * 2) > 0.6 ? 0.25 : 0.9)));
    part(() => ell(34, 39.5, 3.7, 2.7, (x, y) => (hash(x * 2, y * 2) > 0.6 ? 0.2 : 0.85)));
    part(() => {
      for (const x of [38, 48, 58]) part(() => rect(x, 43, 2.5, 20 - (x - 38) * 0.3, cyl(x, x + 2.5, 0.05, 0.45)), 1);
      seg(48, 50, 30, 58, 0.9, 0.9, 0.1); seg(58, 49, 35, 49, 0.9, 0.9, 0.1);
    });
    const floor = (x0, x1, y) => part(() => {
      rect(x0, y, x1 - x0, 9.5, 0.3);
      for (let x = x0 + 2; x < x1 - 3; x += 6) { rect(x, y + 1, 4, 6, 0); rect(x + 0.8, y + 1.8, 2.4, 5, 1); line(x + 1.5, y + 2, x + 1.5, y + 6, 0, 1); }
      rect(x0 - 2, y + 7, x1 - x0 + 4, 1.2, 0.9);
      rect(x0 - 2, y + 9.2, x1 - x0 + 4, 2.3, 0.1);
      for (let x = x0 - 2; x < x1 + 2; x += 3) line(x, y + 7, x, y + 9, 0, 1);
    });
    const roof = (x0, x1, y) => part(() => {
      poly([[x0 - 6, y + 6], [x0 - 4, y + 4], [x0 + 3, y], [x1 - 3, y], [x1 + 4, y + 4], [x1 + 6, y + 6.5], [x1, y + 7.5], [x0, y + 7.5]],
        (x) => (Math.floor(x / 1.6) % 2 ? 0.1 : 0.6));
      line(x0 + 2.5, y + 0.8, x1 - 2.5, y + 0.8, 1, 2);
      line(x0 - 1, y + 6, x1 + 1, y + 6, 1, 2);
      line(x0 - 6, y + 4.5, x0 - 4, y + 3.5, 1, 1); line(x1 + 4, y + 3.5, x1 + 6, y + 4.5, 1, 1);
    });
    floor(30, 62, 35);
    floor(35, 55, 18);
    roof(31, 61, 27);
    roof(37, 53, 11);
    part(() => { rect(44, 7.5, 2.4, 3.5, 0.7); ell(45.2, 6.8, 2.2, 2.2, [0.5, 1]); }, 1);
    part(() => { rect(29, 45, 35.5, 2.4, 0.75); }, 1);
  }, 0);
  [[25, 34], [66, 34], [31, 18], [59, 18]].forEach((q, i) => {
    const s = Math.round(Math.sin(t * 2 + i * 1.6) * 1.6);
    line(q[0], q[1], q[0] + s, q[1] + 3, 0, 2);
    part(() => poly([[q[0] + s - 1.2, q[1] + 2.5], [q[0] + s + 1.2, q[1] + 2.5], [q[0] + s + 2.2, q[1] + 6.2], [q[0] + s - 2.2, q[1] + 6.2]], 0.9), 1);
    if (Math.abs(s) === 2) bead(q[0] + s * 2.3, q[1] + 6, 1);
  });
  const a = (f / 48) * 64;
  for (const q of [[0, 56, 8], [32, 58, 9], [16, 63, 7], [48, 64, 6]]) {
    const x = ((q[0] + a) % 64) + 4;
    const w = q[2] * Math.min(1, Math.min(x - 4, 68 - x) / 11);
    if (w > 1.5) {
      part(() => {
        ell(x, q[1], w, 3.1, [0.75, 1]);
        ell(x + w * 0.5, q[1] - 1.5, w * 0.55, 3.1, [0.85, 1]);
        ell(x - w * 0.6, q[1] + 1, w * 0.6, 2.5, [0.7, 1]);
      });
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
return hanging_temple_mono;
},
function(){
const water_displacement_mono = (() => {
  // 水上置換の気体集め 1bit 12fps 48コマ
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
  keep('tank', () => {
    part(() => {
      rect(12, 32, 49, 28, 0.9);
      rect(14, 36, 45, 22, vg(36, 58, 0.78, 0.55));
      rect(10, 29, 53, 3.5, 1);
      line(10, 32.3, 62, 32.3, 0, 2);
      rect(12, 58, 49, 3, 0.7);
      line(12, 58, 60, 58, 0, 1);
    });
  }, 0);
  for (let x = 14; x < 58; x += 1.4) {
    const y = 36 + Math.sin(x * 0.5 + t * 2) * 0.8;
    line(x, y, x + 1.4, 36 + Math.sin((x + 1.4) * 0.5 + t * 2) * 0.8, 0, 2);
  }
  const u = f < 40 ? f / 40 : 1 - (f - 40) / 8;
  const level = Math.round(14 + u * 26);
  keep('jar' + level, () => {
    part(() => {
      ell(38, 14, 11.2, 7.2, 0.8);
      rect(27, 14, 23.5, 31, 0.8);
      poly([[27, 44.5], [50.5, 44.5], [43.5, 50], [34, 50]], 0.8);
      rect(34, 49, 9.5, 5.5, 0.8);
    });
    const inside = (x, y) => {
      if (y <= level) return x > 45 ? 0.82 : 1;
      return x < 32 ? 0.6 : x > 45 ? 0.22 : 0.42;
    };
    ell(38, 14.5, 9.4, 5.7, inside);
    rect(28.8, 14, 19.6, 31, inside);
    poly([[28.8, 44.5], [48.4, 44.5], [42, 49], [35, 49]], inside);
    rect(36, 48.5, 5.5, 5.5, inside);
    line(31, 16, 31, 40, 1, 3); line(31, 13, 33.5, 11, 1, 2); line(45.5, 18, 45.5, 30, 0, 1);
  }, 0);
  for (let x = 29; x < 47; x += 1.5) {
    const y = level + (Math.sin(x * 0.7 + t * 4) > 0.5 ? 1 : 0);
    line(x, y, x + 1.5, y, 0, 2);
    line(x, y + 1.3, x + 1.5, y + 1.3, 1, 1);
  }
  keep('tube', () => {
    part(() => {
      const pts = [[6, 14], [8, 24], [13, 45], [18, 53], [27, 56], [35, 56], [38, 54], [38, 50]];
      for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2.2, 2.2, 0.35);
      path([[5.4, 15], [7.4, 24], [12.4, 44], [17.6, 52], [27, 55], [35, 55]], 1, 1);
    });
    part(() => { rect(3.5, 8.5, 6.5, 6.5, cyl(3.5, 10, 0.1, 0.65)); });
  }, 0);
  if (f < 42) {
    for (let i = 0; i < 4; i++) {
      const age = (f + i * 3) % 12;
      const y = 49 - age * (49 - level) / 12;
      const x = 38 + Math.round(Math.sin(age * 0.9 + i * 2) * 3.5);
      const r = 1.9 + (i % 2) * 0.6;
      part(() => ell(x, y, r, r, 1), 1);
      dot(x + 0.5, y + 0.5, 0, 1);
    }
  }
  keep('stand', () => {
    line(16, 40, 16, 54, 1, 2); line(18.5, 40, 18.5, 46, 1, 1); line(56, 42, 56, 55, 0, 1);
    part(() => rect(8, 61, 57, 3.5, vg(61, 64, 0.75, 0.2)));
  }, 0);
  if (level > 20) sparkle(42, 16, f % 16 < 4 ? 5 : 0);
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
return water_displacement_mono;
},
function(){
const bingata_dress_mono = (() => {
  // 紅型の琉球衣装 1bit 12fps 48コマ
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
  const s = Math.sin(t) * 2.5;
  const up = Math.round(s);
  keep('robe' + f, () => {
    const cloth = (x, y) => {
      const v = Math.sin((x + s * 0.4) * 0.55);
      return v < -0.8 ? 0.6 : (v > 0.8 ? 1 : 0.9);
    };
    const flower = (x, y) => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - Math.PI / 2;
        part(() => ell(x + Math.cos(a) * 2.5, y + Math.sin(a) * 2.5, 1.9, 1.9, 0.12), 0);
      }
      ell(x, y, 1.6, 1.6, 1);
      dot(x, y, 0, 2);
    };
    const water = (x, y) => {
      path([[x - 4, y], [x - 2, y - 2], [x + 1, y - 2], [x + 3, y], [x + 4.5, y - 0.5]], 0, 2);
      path([[x - 2, y + 0.3], [x, y - 0.5], [x + 1, y + 0.3]], 0, 1);
      line(x - 1, y + 2.3, x + 4, y + 2.3, 0, 1);
    };
    part(() => {
      poly([[24, 26], [44, 26], [48 + s * 0.5, 62], [34 + s * 0.4, 64.5], [20 + s * 0.5, 62]], cloth);
      flower(28, 44); flower(41 + Math.round(s * 0.3), 56); water(39, 40); water(28 + Math.round(s * 0.3), 57);
    });
    part(() => {
      poly([[26, 26], [6, 28 - up], [4.5, 45 - up + Math.round(s * 0.5)], [17, 47.5 - up], [23, 38]], cloth);
      flower(13, 36 - up); water(14, 43.5 - up);
      line(6, 43 - up, 16, 45.5 - up, 0, 2);
    });
    part(() => {
      poly([[42, 26], [62, 28 + up], [63.5, 45 + up - Math.round(s * 0.5)], [51, 47.5 + up], [45, 38]], cloth);
      flower(55, 37 + up); water(53, 30.5 + up);
      line(52, 45.5 + up, 62, 43 + up, 0, 2);
    });
    part(() => {
      poly([[28, 25], [32.5, 25], [38.5, 40], [35, 43.5]], 0.15);
      poly([[36, 25], [40.5, 25], [34, 37.5], [31.8, 32.5]], 0.4);
      line(29.5, 26, 36, 41, 1, 1);
    }, 1);
    part(() => { rect(23, 48, 23.5, 4.5, 0.18); line(24, 50, 45, 50, 1, 2); });
  }, 0);
  const hb = Math.sin(t * 2) > 0.5 ? 1 : 0;
  keep('hat', () => {
    part(() => {
      for (let k = -3; k <= 3; k++) {
        part(() => poly([[34 + k * 4 - 4.3, 19], [34 + k * 6.6, 8.5 + Math.abs(k) * 2.4], [34 + k * 4 + 4.3, 19]], k % 2 ? 0.1 : 0.5), 1);
      }
      ell(34, 18, 17.3, 6.2, [0.05, 0.65]);
    });
    for (let k = -3; k <= 3; k++) dot(34 + k * 5.6, 12 + Math.abs(k) * 2.2, 1, 2);
    part(() => {
      ell(34, 14, 9.2, 6.2, [0.15, 0.7]);
      ell(34, 12, 5.3, 3.8, 1);
    });
    part(() => ell(34, 12, 2, 1.6, 0.4), 1);
    path([[23, 20], [28, 18], [33, 21], [39, 18], [45, 20]], 1, 2);
  }, 0, 0, hb * 2);
  line(27, 22 + hb, 25, 29 + hb, 0, 3); line(41, 22 + hb, 43, 29 + hb, 0, 3);
  for (let i = 0; i < 4; i++) {
    const p = (f + i * 12) % 48;
    const x = [7, 61, 11, 57][i] + Math.sin(p * 0.3 + i) * 3;
    const y = [8, 6, 50, 52][i] + p * 0.25;
    bead(x, y, 2); bead(x + 1.3, y + 1, 1);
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
return bingata_dress_mono;
},
function(){
const achilles_tendon_mono = (() => {
  // アキレス腱 1bit 12fps 48コマ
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
  const u = (1 - Math.cos(t * 2)) / 2;
  const a = u * 0.36;
  const tense = u > 0.6;
  keep('floor', () => {
    part(() => { rect(7, 60, 55, 3.5, vg(60, 63, 0.85, 0.3)); });
  }, 0);
  const R = (x, y) => [49 + (x - 49) * Math.cos(a) - (y - 57) * Math.sin(a), 57 + (x - 49) * Math.sin(a) + (y - 57) * Math.cos(a)];
  const heel = R(20, 50), ankle = R(30, 42);
  keep('leg' + (f % 24), () => {
    part(() => {
      poly([[ankle[0] - 9, 6], [ankle[0] + 12, 6], [ankle[0] + 7, ankle[1] - 12], [ankle[0] + 6, ankle[1]], [ankle[0] - 6, ankle[1] + 2], [ankle[0] - 8, ankle[1] - 8], [ankle[0] - 13, 18]],
        cyl(ankle[0] - 15, ankle[0] + 15, 0.65, 1));
      xf(a, 49, 57);
      ell(24, 49, 9, 8, [0.6, 1]);
      poly([[20, 42], [36, 39], [46, 49], [49, 58], [22, 57]], 0.86);
      seg(26, 52, 47, 54, 5, 4, 0.86);
      xf();
      seg(R(46, 55)[0], R(46, 55)[1], 56, 56.5, 3.6, 2.8, 0.86);
      ell(ankle[0] + 1, ankle[1], 6, 6, [0.75, 1]);
    });
    part(() => ell(57, 56.5, 3.2, 3, [0.7, 1]), 1);
    line(57.5, 54.7, 59.5, 55.5, 0, 1);
    line(52, 54, 53, 59, 0, 1);
    xf(a, 49, 57);
    line(24, 56, 38, 56, 0, 1); path([[30, 53], [35, 52.5], [40, 54]], 0, 1);
    xf();
    path([[ankle[0] + 2, ankle[1] - 2], [ankle[0] + 4, ankle[1]], [ankle[0] + 3, ankle[1] + 2]], 0, 2);
    const cx = ankle[0] - 7, cy = 17 - u * 3;
    part(() => {
      ell(cx, cy, 6.2 + u * 1.5, 11.2 - u * 1.5, [0.05, 0.65]);
      path([[cx - 2, cy - 7 + u], [cx - 2.6, cy], [cx - 1, cy + 7]], 1, 1);
      path([[cx + 1.5, cy - 7 + u], [cx + 2.6, cy - 1], [cx + 1, cy + 6]], 0, 1);
      path([[cx + 3.5, cy - 4], [cx + 4, cy + 1], [cx + 3, cy + 4]], 1, 1);
    });
    const sx = cx + 0.5, sy = cy + 9, ex = heel[0] + 1, ey = heel[1] - 1;
    const bend = (1 - u) * 2.5;
    const mx = (sx + ex) / 2 + bend, my = (sy + ey) / 2;
    part(() => {
      const col = tense ? 1 : 0.94;
      seg(sx, sy - 2, mx, my, 3.8 - u * 0.6, 3 - u * 0.6, col);
      seg(mx, my, ex, ey, 3 - u * 0.6, 3.4, col);
      path([[sx + 1, sy], [mx + 1, my], [ex + 1, ey]], 0, 1);
    });
  }, 0);
  if (tense) {
    const mx = (ankle[0] - 7 + heel[0]) / 2, my = (26 + heel[1]) / 2;
    const k = Math.floor(f / 2) % 2;
    line(mx - 7 - k, my - 5, mx - 10 - k, my - 8, 0, 2);
    line(mx - 8 - k, my, mx - 12 - k, my, 0, 2);
    line(mx - 7 - k, my + 5, mx - 10 - k, my + 8, 0, 2);
  }
  if (u > 0.85) sparkle(heel[0] - 6, heel[1] + 3, 4);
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
return achilles_tendon_mono;
}
]);
