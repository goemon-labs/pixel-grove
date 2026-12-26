window.pixelBatch("5601-mono",[
function(){
const mole_poblano_mono = (() => {
  // 濃厚モレソースの鶏 1bit 12fps 48コマ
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
  keep('plate', () => {
    ell(34, 47, 29, 15, [0.7, 1]);
    ell(34, 47, 26.5, 13.2, 0);
    ell(34, 47, 25.6, 12.6, 0.22);
    ell(34, 46.5, 22.8, 11, 0);
    ell(34, 46.5, 22, 10.4, (x, y) => mix(1, 0.78, (y - 48) / 9));
    for (let k = 0; k < 18; k++) {
      const a = k * TAU / 18, x = 34 + Math.cos(a) * 24.3, y = 46.8 + Math.sin(a) * 11.9;
      dot(x, y, 1, k % 2 ? 3 : 2);
    }
  });
  keep('pool', () => {
    ell(31, 47, 19, 8.5, 0.1);
    path([[15, 49], [19, 52], [26, 54]], 1, 2);
  });
  keep('bone', () => {
    seg(19, 43, 11, 37, 2.2, 1.9, [0.55, 1]);
    ell(9.5, 37.5, 2.7, 2.7, [0.6, 1]);
    ell(12, 34.5, 2.7, 2.7, [0.6, 1]);
  });
  keep('meat', () => {
    ell(27, 42, 12, 9, [0, 0.5]);
    ell(39, 44, 10, 7.5, [0, 0.45]);
    seg(19, 42, 14, 39, 4.5, 2.5, [0, 0.35]);
    path([[21, 39], [23, 36.5], [27, 35]], 1, 2);
    path([[36, 40], [39, 38.8], [42, 39.5]], 1, 2);
    path([[30, 47], [34, 49], [38, 49]], 0, 2);
    path([[31, 36], [34, 40], [33, 45]], 0, 2);
    dot(19, 42, 1, 2); dot(33, 38, 1, 2);
  });
  keep('sesame', () => {
    [[23, 39], [28, 42], [33, 37], [31, 45], [39, 43], [44, 45], [25, 46], [41, 40], [18, 45], [46, 49]].forEach((q, i) => {
      part(() => ell(q[0], q[1], i % 3 ? 1.5 : 1.2, 1.1, 1), 1);
    });
  }, 0);
  keep('herb', () => {
    ell(50.5, 46, 4.4, 2.7, [0.3, 0.95]);
    line(47, 47, 53, 45, 0, 1);
  });
  keep('herb2', () => {
    ell(52.5, 49.5, 3.4, 2.2, [0.15, 0.75]);
    line(50, 50.5, 54.5, 48.5, 1, 1);
  });
  keep('chili', () => {
    seg(46, 52, 55, 52.5, 1.9, 0.7, [0.1, 0.65]);
    line(46, 52, 43.5, 51, 0, 3);
    line(48, 51.2, 51, 51.4, 1, 1);
  });
  const bob = Math.round(Math.sin(t));
  keep('spoon', () => {
    seg(46, 20, 58, 9, 1.8, 2.4, [0.35, 1]);
    ell(43, 22, 7.4, 5.1, [0.3, 0.95]);
    ell(42.5, 21.5, 5.2, 3, 0.06);
    line(39.5, 20.5, 41.5, 19.8, 1, 2);
    dot(56, 11, 0, 2);
  }, 2, 0, bob * 2);
  const k = f % 24, len = Math.min(9, k);
  part(() => seg(39, 25 + bob, 39, 25.5 + bob + len * 0.7, 1.6, 1.1, 0), 0);
  line(38.5, 25 + bob, 38.5, 25 + bob + len * 0.5, 1, 1);
  if (k > 8) {
    const y = 31 + (k - 8) * (k - 8) * 0.07;
    if (y < 37) {
      part(() => ell(39, y + 1, 1.8, 2.3, 0), 0);
      dot(38.4, y + 0.4, 1, 2);
    } else {
      speck(35, 36, 3); speck(43, 36, 3); speck(39, 33.5, 2);
    }
  }
  for (let s = 0; s < 2; s++) {
    for (let j = 0; j < 10; j++) {
      if ((j + Math.floor(f / 3) + s * 2) % 6 > 3) continue;
      bead(17 + s * 10 + Math.sin(j * 0.8 - t * 2 + s * 2) * 2, 29.5 - j - s * 3, j > 6 ? 0 : 1);
    }
  }
  sparkle(14, 49, f % 24 < 6 ? 4 : 0);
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
return mole_poblano_mono;
},
function(){
const hot_rollers_mono = (() => {
  // 温めるヘアカーラー台 1bit 12fps 48コマ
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
  const hot = Math.floor(f / 8);
  keep('base', () => {
    part(() => {
      poly([[10, 42], [57, 42], [61.5, 50], [5.5, 50]], vg(42, 50, 1, 0.8));
      rect(6, 50, 56, 10, vg(50, 60, 0.75, 0.45));
      rect(8, 60, 52, 2, 0.15);
      line(6, 50, 61, 50, 0, 2);
      line(7, 51.5, 60, 51.5, 1, 2);
      line(7, 58, 60, 58, 0, 1);
      rect(10, 62, 7, 2.5, 0.05); rect(51, 62, 7, 2.5, 0.05);
    });
    part(() => rect(11, 52, 16, 4, 0.05), 1);
    for (let i = 0; i < 3; i++) line(13 + i * 4, 53, 13 + i * 4, 54.5, 1, 2);
    part(() => rect(29, 52, 19, 4, 0), 1);
  }, 0);
  keep('knob' + (f % 12 < 6), () => {
    ell(53, 54.5, 3.6, 3.6, [0.35, 1]);
    part(() => ell(53, 54.5, 1.7, 1.7, f % 12 < 6 ? 1 : 0.1), 1);
  });
  for (let i = 0; i < 6; i++) {
    if (i <= hot) rect(30 + i * 3, 53, 2, 2, 1);
    else dot(30.5 + i * 3, 53.5, 1, 1);
  }
  const roller = (x, y, h, on, i) => keep('r' + i + on, () => {
    part(() => rect(x - 2.5, y + h - 0.5, 6, 3.5, cyl(x - 2, x + 2, 0.3, 1)));
    part(() => {
      const c = on ? cyl(x - 5, x + 5, 0, 0.35) : cyl(x - 5, x + 5, 0.55, 1);
      rect(x - 5, y, 11, h, c);
      ell(x, y + h - 0.5, 5.4, 1.9, c);
      for (let yy = y + 4; yy < y + h - 1; yy += 3) {
        for (let xx = x - 3; xx <= x + 3; xx += 3) dot(xx, yy + ((xx - x) % 2 ? 1 : 0), on ? 1 : 0, 2);
      }
      line(x - 2.5, y + 3, x - 2.5, y + h - 2, 1, 1);
    });
    part(() => {
      ell(x, y, 5.6, 2.8, on ? 0.45 : 0.9);
      ell(x, y, 3.2, 1.6, 0);
      ell(x, y, 2.4, 1.1, 0.75);
    });
    part(() => {
      rect(x - 1, y - 3, 3, 3.5, cyl(x - 1, x + 2, 0.4, 1));
      ell(x + 0.3, y - 3, 2, 1.5, [0.55, 1]);
    }, 1);
  }, 0);
  const xs = [[14, 24, 17], [27, 21, 18], [41, 21, 18], [54, 24, 17], [20, 34, 15], [34, 33, 16]];
  xs.forEach((q, i) => roller(q[0], q[1], q[2], i === hot, i));
  keep('spare', () => {
    part(() => ell(48, 47.5, 5.2, 2.3, [0.3, 0.9]));
    part(() => {
      rect(46, 34, 4, 13, cyl(46, 50, 0.3, 1));
      for (let y = 37; y < 46; y += 3) line(46, y + 1, 49, y, 0, 1);
      ell(48, 34, 2.2, 1.6, [0.5, 1]);
    });
  }, 0);
  const q = xs[hot], k = f % 8;
  for (let s = -1; s <= 1; s++) {
    for (let j = 0; j < 8; j++) {
      const y = q[1] - 6 - j - (s ? 0 : 2) - Math.floor(k / 3);
      if ((j + k) % 7 >= 5) continue;
      bead(q[0] + s * 4.5 + Math.sin(j * 0.9 - f * 0.8 + s) * 1.3, y, j < 4 ? 1 : 0);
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
return hot_rollers_mono;
},
function(){
const brush_rest_mono = (() => {
  // 陶器の筆置き 1bit 12fps 48コマ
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
  const k = f % 24;
  const flip = k >= 16 ? Math.round(Math.sin((k - 16) * Math.PI / 8) * 5) : 0;
  keep('board', () => {
    rect(8, 55, 52, 4, (x, y) => (Math.sin(y * 2.6 + Math.sin(x * 0.3) * 2) > 0.6 ? 0.2 : 0.65));
    line(8, 55, 59, 55, 1, 2);
    part(() => rect(11, 59, 6, 2.5, 0.05));
    part(() => rect(51, 59, 6, 2.5, 0.05));
  });
  keep('tail' + flip, () => {
    poly([[21, 46], [5, 31.5 - flip], [9, 43 - flip], [5, 52.5 - flip], [21, 52]], vg(32, 52, 1, 0.55));
    line(8, 35 - flip, 19, 47, 0, 1);
    line(10, 43 - flip * 0.8, 18, 49, 0, 1);
    line(8, 50 - flip, 19, 50.5, 0, 1);
  });
  keep('fish', () => {
    part(() => {
      ell(37, 47, 21.5, 9.4, [0.5, 1]);
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 2; j++) {
          const x = 23 + i * 5.6 + j * 2.8, y = 46.5 + j * 4;
          path([[x, y - 2], [x + 1.8, y - 0.8], [x + 2.2, y + 0.6], [x + 1, y + 2], [x, y + 2.2]], 0, 1);
        }
      }
      path([[45, 40], [43, 44], [43, 49], [45.5, 54]], 0, 2);
      line(27, 41, 36, 40.3, 1, 3);
    });
    part(() => {
      poly([[29, 52], [39, 53.5], [33, 59]], 0.7);
      line(32, 53.5, 33, 57, 0, 1);
    });
    part(() => ell(49.5, 49, 3.1, 3.1, 1), 1);
    ell(50, 49.2, 1.7, 1.9, 0);
    dot(49.4, 48.3, 1, 2);
    path([[53.5, 52], [55.5, 51], [57.3, 49.5]], 0, 2);
    ell(34, 39.5, 6.2, 2, 0.25);
  }, 0);
  keep('brush', () => {
    part(() => {
      seg(12, 20, 41, 37, 2.6, 2.6, [0.15, 0.9]);
      line(14, 20.5, 38, 34.5, 1, 1);
      seg(20, 24.6, 21.5, 25.5, 2.8, 2.8, 0.05);
      seg(32, 31.6, 33.5, 32.5, 2.8, 2.8, 0.05);
      seg(10, 19, 12.5, 20.4, 3, 3, [0, 0.4]);
    });
    path([[9.5, 18], [7, 14], [9.5, 10.5], [12.5, 13], [11.5, 18]], 0, 3);
    part(() => {
      seg(40, 36.5, 45, 39.5, 3.4, 3.4, [0.6, 1]);
      line(41, 39.5, 45, 42, 0, 1);
    });
    part(() => {
      seg(46, 40, 50, 42, 3.8, 3.2, 0.04);
      seg(50, 42, 59.5, 45.2, 3.2, 0.5, 0.04);
      line(47, 39, 54, 42.3, 1, 1);
      line(48, 41.5, 56, 44.5, 1, 1);
    });
  }, 0);
  if (k < 15) {
    const r = 0.9 + k * 0.14;
    part(() => ell(58, 46 + r, r, r * 1.2, 0), 0);
    dot(57.3, 45.6 + r, 1, k > 5 ? 2 : 1);
  } else if (k < 20) {
    const y = 49 + (k - 15) * (k - 15) * 0.6;
    part(() => ell(59, Math.min(y, 60), 2, 2.6, 0));
    dot(58.3, Math.min(y, 60) - 0.8, 1, 2);
  } else {
    const w = k - 19;
    part(() => ell(59, 58.5, 2 + w, 1.5, 0), 0);
    speck(56 - w, 55 - w, 3); speck(61.5 + Math.min(w, 2), 55 - w, 3);
  }
  if (k >= 17) { bead(5, 27 - flip, 2); bead(8.5, 24 - flip, 1); bead(3.5, 31 - flip, 1); }
  sparkle(24, 44, f % 48 < 8 ? 5 : 0);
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
return brush_rest_mono;
},
function(){
const kilometer_post_mono = (() => {
  // 街道の距離標 1bit 12fps 48コマ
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
  keep('ground', () => {
    ell(34, 59, 27, 6, [0, 0.45]);
    part(() => {
      ell(34, 57, 26, 4.2, (x, y) => (hash(x * 1.3, y * 1.3) > 0.8 ? 0.1 : 0.7));
    }, 1);
  });
  keep('post', () => {
    part(() => {
      rect(23, 29, 16.5, 28, cyl(16, 46, 0.8, 1));
      rect(39, 29, 7.5, 25, 0.55);
      poly([[38.5, 53.5], [46.5, 53.5], [38.5, 57]], 0.55);
      poly([[22.5, 29], [30, 24.5], [46.5, 24.5], [39, 29.5]], 1);
      poly([[39, 29], [46.5, 24.5], [46.5, 29], [39, 33]], 0.8);
      rect(23, 33, 16, 6, 0.04);
      rect(39, 33, 7.5, 6, 0);
      line(23, 33.6, 38, 33.6, 1, 1);
      line(23, 37.8, 38, 37.8, 1, 1);
      line(23, 29, 39, 29, 0, 2);
      line(39, 29, 39, 56, 0, 2);
      dot(25, 41, 0, 1); dot(36, 56, 0, 1); dot(42, 45, 0, 2); dot(43, 50, 0, 1);
    });
    poly([[25, 45.5], [31, 45.5], [31, 42], [38, 48], [31, 54], [31, 50.5], [25, 50.5]], 0);
    line(26, 46.8, 31, 46.8, 1, 1);
    line(32.5, 44.5, 35.5, 47, 1, 1);
  }, 0);
  const sw = Math.round(Math.sin(t * 2));
  keep('grass' + sw, () => {
    [[13, 57, 8], [18, 60, 6], [21, 57, 5], [45, 58, 7], [51, 56, 10], [56, 59, 6]].forEach((q) => {
      part(() => {
        seg(q[0], q[1], q[0] - 3.4 + sw, q[1] - q[2] + 2, 1.7, 0.6, 0.35);
        seg(q[0], q[1], q[0] + 3.4 + sw, q[1] - q[2] + 3, 1.7, 0.6, 0.2);
        seg(q[0], q[1], q[0] + sw, q[1] - q[2], 1.8, 0.6, 0.9);
      }, 1);
    });
    part(() => {
      for (let i = 0; i < 5; i++) ell(52 + sw + Math.cos(i * TAU / 5) * 2, 46 + Math.sin(i * TAU / 5) * 2, 1.5, 1.5, 1);
    }, 1);
    ell(52 + sw, 46, 1.2, 1.2, 0);
  }, 0);
  const flap = f >= 30 && f < 46;
  const hop = flap ? -Math.round(Math.sin((f - 30) * Math.PI / 16) * 4) : 0;
  const tilt = f >= 8 && f < 22 ? 0.35 : 0;
  line(31, 24 + hop, 31, 27 + hop, 0, 2); line(37, 24 + hop, 37, 27 + hop, 0, 2);
  line(30, 27.2 + hop, 33.5, 27.2 + hop, 0, 2); line(36, 27.2 + hop, 39.5, 27.2 + hop, 0, 2);
  part(() => {
    poly([[27, 18 + hop], [15.5, 12 + hop], [17, 19.5 + hop], [27, 23.5 + hop]], 0.25);
    line(18, 15 + hop, 26, 20 + hop, 1, 1);
  });
  part(() => {
    ell(32, 20 + hop, 9.2, 6.2, [0.15, 0.65]);
    ell(35, 22 + hop, 6, 3.9, [0.75, 1]);
  });
  part(() => {
    poly([[44, 11.5 + hop], [52.5, 15 + hop], [44, 17.5 + hop]], 1);
    line(45, 15 + hop, 50, 15 + hop, 0, 1);
  }, 1);
  xf(tilt, 38, 18 + hop);
  part(() => {
    ell(39, 14 + hop, 6.2, 5.8, [0.15, 0.7]);
    ell(41, 16.5 + hop, 3.8, 2.7, [0.8, 1]);
  });
  ell(41, 13 + hop, 2, 2.2, 1);
  ell(41.3, 13.2 + hop, 1.3, 1.6, 0);
  dot(40.8, 12.4 + hop, 1, 1);
  xf();
  const wy = flap ? (Math.floor(f / 2) % 2 ? -9 : 4) : 2;
  part(() => {
    poly([[35, 17.5 + hop], [24, 18 + hop + wy], [21, 23 + hop + wy * 0.6], [33, 24.5 + hop]], 0.45);
    line(25, 20 + hop + wy, 32, 20 + hop, 1, 1);
    line(25, 22 + hop + Math.round(wy * 0.5), 32, 22 + hop, 0, 1);
  });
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
return kilometer_post_mono;
},
function(){
const nurarihyon_mono = (() => {
  // 妖怪の総大将ぬらりひょん 1bit 12fps 48コマ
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
  const sip = f >= 6 && f < 20;
  const lift = f >= 4 && f < 22 ? Math.min(6, Math.min(f - 3, 22 - f) * 2) : 0;
  const br = Math.sin(t) > 0.3 ? 1 : 0;
  keep('zabuton', () => {
    ell(36, 58, 24.5, 5.4, (x, y) => (y < 57 ? 0.7 : 0.3));
    line(16, 58.5, 56, 58.5, 0, 1);
    part(() => ell(14, 60, 2.2, 2.2, 1), 1);
    part(() => ell(58, 60, 2.2, 2.2, 1), 1);
  });
  keep('body' + br, () => {
    part(() => {
      poly([[29, 33 + br], [46, 33 + br], [56, 44], [59.5, 58], [14.5, 58], [19, 44]], cyl(12, 62, 0.02, 0.35));
      poly([[32, 34], [44, 34], [41, 53], [36, 53]], 0.85);
      poly([[34, 34], [42, 34], [38, 46]], 1);
      path([[33, 34], [36, 45], [37, 57]], 0, 2);
      path([[43, 34], [40, 45], [40, 57]], 0, 2);
      rect(31, 51, 14, 3.5, 0.3);
      line(31, 51.5, 44, 51.5, 1, 1);
      for (const q of [[22, 48], [53, 49], [25, 54]]) { ell(q[0], q[1], 2.5, 2.5, 1); ell(q[0], q[1], 1, 1, 0); }
      path([[27, 40], [24, 46], [22, 56]], 1, 1);
      path([[50, 40], [53, 46], [55, 56]], 1, 1);
    });
  }, 0);
  keep('head', () => {
    part(() => {
      ell(20, 17, 14.2, 9.7, [0.55, 1]);
      seg(22, 17, 37, 22, 9.6, 9, 0.93);
      ell(19, 14, 9, 4.6, 1);
      path([[23, 11.5], [27, 12.5], [31, 15.5]], 0, 1);
      path([[13, 22], [18, 24], [25, 24]], 0, 1);
    });
    part(() => ell(40, 24, 10.2, 10.7, [0.75, 1]));
    part(() => seg(24, 25, 31, 29, 1.7, 1.7, [0.6, 1]), 1);
    part(() => seg(29, 27, 31, 34.5, 2.2, 0.9, [0.5, 1]), 1);
    part(() => ell(31.5, 26, 2.8, 3.6, 0.9));
    path([[32.2, 24.8], [31, 26], [32, 28]], 0, 1);
    part(() => seg(35.5, 19.5, 41, 20, 1.5, 0.9, 1), 1);
    part(() => seg(46, 20, 50.5, 17.8, 0.9, 1.5, 1), 1);
    path([[37, 23.4], [39, 22], [41, 23.4]], 0, 2);
    path([[46, 23.4], [47.5, 22], [49.2, 23.4]], 0, 2);
    path([[36.5, 16], [39, 15], [42, 15.3]], 0, 1);
    line(38.5, 13, 43, 13, 0, 1);
    path([[44, 23.5], [45.5, 26], [43.5, 26.8]], 0, 1);
    path([[37.5, 29], [40, 31.3], [44.5, 30.8], [47.3, 28.2]], 0, 2);
    line(40.5, 30.2, 44, 29.8, 1, 1);
    dot(36.5, 26.8, 0, 1); dot(38, 27.3, 0, 1); dot(48.5, 27, 0, 1);
  }, 0);
  const cy = 46 - lift * 2.4, cx = 45;
  keep('arm' + lift, () => {
    part(() => seg(22, 43, cx - 6, cy + 5, 5.2, 4.2, [0.05, 0.45]));
    part(() => seg(54, 43, cx + 7, cy + 5, 5.2, 4.2, [0, 0.35]));
    part(() => {
      rect(cx - 5, cy, 11, 10, cyl(cx - 5, cx + 6, 0.45, 1));
      ell(cx + 0.3, cy + 9.8, 5.4, 1.4, 0.7);
      ell(cx + 0.3, cy, 5.5, 2, 1);
      ell(cx + 0.3, cy, 3.8, 1.2, 0.15);
      line(cx - 5, cy + 5.5, cx + 5.5, cy + 5.5, 0, 2);
    });
    part(() => { ell(cx - 5.5, cy + 7, 3.2, 2.8, [0.6, 1]); line(cx - 6, cy + 7, cx - 3, cy + 7, 0, 1); });
    part(() => { ell(cx + 6.3, cy + 7, 3.2, 2.8, [0.6, 1]); line(cx + 4, cy + 7, cx + 7, cy + 7, 0, 1); });
  }, 0);
  if (!sip) {
    for (let s = 0; s < 2; s++) {
      for (let j = 0; j < 7; j++) {
        if ((j + Math.floor(f / 3)) % 5 === 4) continue;
        bead(52.5 + s * 4 + Math.sin(j + t * 3 + s * 2) * 1.2, cy - 2 - j, j > 4 ? 0 : 1);
      }
    }
  }
  if (f >= 28) { sparkle(57, 16, f % 8 < 4 ? 5 : 3); sparkle(10, 39, f % 8 < 4 ? 3 : 5); }
  return f >= 30 && f < 46 ? Math.sin((f - 30) * Math.PI / 16) * 0.62 : 0;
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
return nurarihyon_mono;
},
function(){
const engine_driver_mono = (() => {
  // 蒸気機関士 1bit 12fps 48コマ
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
  const pull = f % 24 >= 8 && f % 24 < 19;
  const d = pull ? 3 : 0;
  keep('cab', () => {
    part(() => {
      rect(6, 14, 42, 49, cyl(0, 52, 0.08, 0.4));
      part(() => rect(11, 19, 32, 29, 0.75), 1);
      rect(13, 21, 28, 27, 0);
      for (let x = 9; x <= 45; x += 6) { dot(x, 17, 1, 2); dot(x, 60, 1, 2); }
      for (let y = 22; y <= 58; y += 7) { dot(8.3, y, 1, 2); dot(45.3, y, 1, 2); }
    });
    part(() => {
      rect(4, 10, 46, 5, vg(10, 15, 0.55, 0.15));
      line(5, 11, 48, 11, 1, 1);
    });
    part(() => rect(10, 54.5, 34, 2.5, 0.9), 1);
    part(() => {
      rect(55, 18, 6, 9, cyl(55, 61, 0.3, 1));
      rect(54, 15.5, 8, 3.5, cyl(54, 62, 0.45, 1));
      ell(58, 14.5, 2.2, 2, [0.5, 1]);
      rect(56, 27, 4, 4.5, 0.6);
    });
    part(() => rect(46, 30, 15.5, 3.5, vg(30, 33, 0.9, 0.35)));
  }, 0);
  const lean = Math.round(Math.sin(t));
  keep('man' + lean + pull, () => {
    part(() => {
      poly([[17 + lean, 40], [35 + lean, 39], [42, 50], [39, 53.5], [13, 53.5], [15, 45]], cyl(10, 46, 0.3, 0.85));
      line(22, 44, 22, 52, 0, 1); line(34, 44, 35, 52, 0, 1);
      dot(24, 47, 0, 3); dot(24, 50.5, 0, 3);
    });
    part(() => {
      poly([[19 + lean, 39], [36.5 + lean, 37.5], [31 + lean, 47.5], [27 + lean, 43]], 0.08);
      poly([[20.5 + lean, 38.5], [12 + lean, 43.5], [20 + lean, 45]], 0.08);
      for (const q of [[24, 40.5], [29, 41], [33.5, 40], [29, 44.5], [16, 43]]) dot(q[0] + lean, q[1], 1, 2);
    });
    part(() => {
      ell(29 + lean, 31, 10.2, 9.7, [0.7, 1]);
      ell(20 + lean, 32, 2.7, 3.2, 0.8);
      line(19.5 + lean, 31, 20.5 + lean, 33, 0, 1);
    });
    ell(34 + lean, 30.5, 1.3, 1.9, 0);
    ell(39.3 + lean, 30.5, 0.8, 1.7, 0);
    dot(33.6 + lean, 29.7, 1, 1);
    path([[32 + lean, 27.5], [34 + lean, 26.5], [36 + lean, 27]], 0, 2);
    line(38 + lean, 26.6, 40 + lean, 27.4, 0, 2);
    part(() => ell(38.3 + lean, 33.2, 2.1, 1.9, 0.75), 1);
    seg(31 + lean, 36, 37 + lean, 35, 2, 1.4, 0);
    seg(37 + lean, 35, 41.5 + lean, 36.5, 1.4, 0.9, 0);
    if (pull) ell(36 + lean, 38.3, 1.7, 1.3, 0);
    else line(34.5 + lean, 38.3, 37.5 + lean, 38.3, 0, 1);
    dot(29.5 + lean, 33.5, 0, 1); dot(31 + lean, 33, 0, 1);
    part(() => {
      const stripe = x => (Math.floor((x - lean) / 2.7) % 2 ? 0.08 : 1);
      ell(28 + lean, 20, 11.2, 6.7, stripe);
      rect(19 + lean, 22, 20, 3, stripe);
      rect(19 + lean, 24, 20, 2.2, 0);
      line(20 + lean, 24.3, 37 + lean, 24.3, 1, 1);
    });
    part(() => poly([[35 + lean, 23.5], [45.5 + lean, 25], [45.5 + lean, 27.5], [36 + lean, 27]], 0.05));
    part(() => ell(33 + lean, 21.5, 2.3, 2.3, [0.6, 1]), 1);
  }, 0);
  const hx = 51, hy = 39 + d;
  path([[56, 31], [hx + 2, hy - 2], [hx + 1.5, hy + 7]], 0, 2);
  part(() => rect(hx, hy + 6, 3.5, 4.5, 0.15), 1);
  keep('pull' + lean + d, () => {
    part(() => {
      seg(33 + lean, 43, 42, 49 + d * 0.5, 4, 3.6, [0.3, 0.9]);
      seg(42, 49 + d * 0.5, hx, hy + 2, 3.6, 2.8, [0.3, 0.85]);
    });
    part(() => { ell(hx + 1, hy + 1, 3.4, 3.4, [0.65, 1]); line(hx - 0.5, hy + 1, hx + 3, hy + 1, 0, 1); line(hx - 0.5, hy + 2.8, hx + 2.5, hy + 2.8, 0, 1); });
  }, 0);
  if (pull) {
    const k = f % 24 - 8;
    part(() => {
      ell(57, 11 - k * 0.3, 2.5 + Math.min(k, 4) * 0.5, 2.5 + Math.min(k, 3) * 0.4, [0.8, 1]);
      if (k > 2) ell(51 - k * 0.6, 8 - Math.min(k, 6) * 0.2, 2 + k * 0.25, 2 + k * 0.2, [0.8, 1]);
      if (k > 5) ell(43 - k * 0.8, 6, 3, 2.4, [0.75, 1]);
    }, 1);
    speck(63, 9, 3); speck(64, 13, 3);
  } else {
    const k = (f + 5) % 24;
    if (k < 12) part(() => ell(56 - k * 0.8, 10 - k * 0.3, 2.8 - k * 0.15, 2.4 - k * 0.12, [0.8, 1]), 1);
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
return engine_driver_mono;
},
function(){
const shepherd_crook_mono = (() => {
  // 羊飼いの曲がり杖 1bit 12fps 48コマ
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
  const tilt = 0.09 * Math.sin(t * 2);
  const swing = 0.55 * Math.sin(t * 2 - 1.2) + 0.15 * Math.sin(t * 4);
  const co = Math.cos(tilt), si = Math.sin(tilt);
  const world = (x, y) => [28 + (x - 28) * co - (y - 58) * si, 58 + (x - 28) * si + (y - 58) * co];
  keep('staff' + (f % 24), () => {
    xf(tilt, 28, 58);
    part(() => {
      const pts = [[28, 60], [28, 44], [27, 30], [28, 19], [30, 12], [35, 8], [42, 8], [48, 11], [51, 17], [50, 23], [46, 26], [42, 24], [41, 20], [43, 18]];
      for (let i = 0; i < pts.length - 1; i++) {
        const r = i < 9 ? 3.4 : 3.4 - (i - 8) * 0.35;
        seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, i < 8 ? 3.4 : r - 0.35, [0.08, 0.75]);
      }
      path([[29, 58], [29, 45], [28, 34]], 0, 1);
      path([[27, 56], [27, 46]], 1, 1);
      path([[27, 18], [29.5, 11.5], [35, 7.5], [42, 7.3], [47, 10]], 1, 1);
      ell(28, 49.5, 1.2, 1.8, 0);
      ell(28, 60, 3.8, 2, 0.2);
    });
    part(() => {
      rect(24, 27, 8.5, 10.5, cyl(24, 33, 0.3, 0.9));
      for (let y = 27; y < 36; y += 3) line(24, y + 2.6, 32, y + 0.4, 0, 2);
    });
    part(() => {
      rect(23.7, 19.8, 9, 3.6, cyl(24, 33, 0.02, 0.35));
      line(24.5, 21.3, 31.5, 21.3, 1, 1);
    });
    xf();
  }, 0);
  const a = world(31, 22);
  const bx = a[0] + 12 + Math.sin(swing) * 7, by = a[1] + 6 + Math.cos(swing) * 8;
  part(() => {
    seg(a[0], a[1], a[0] + 6, a[1] + 3, 1.3, 1.3, 0.1);
    seg(a[0] + 6, a[1] + 3, bx, by, 1.1, 1.1, 0.1);
    seg(a[0], a[1] + 1, a[0] + 4 + Math.sin(swing) * 6, a[1] + 14, 1.1, 0.7, 0.1);
  }, 0);
  xf(-swing * 0.7, bx, by);
  part(() => ell(bx - swing * 3, by + 15.5, 2.2, 2.2, [0.1, 0.7]));
  part(() => {
    ell(bx, by + 2, 2.6, 2.4, [0.4, 1]);
    poly([[bx - 3, by + 2.5], [bx + 3, by + 2.5], [bx + 5.4, by + 11], [bx - 5.4, by + 11]], cyl(bx - 5, bx + 6, 0.35, 1));
    rect(bx - 6, by + 10, 13, 3.2, cyl(bx - 6, bx + 7, 0.3, 1));
    line(bx - 3.5, by + 7, bx + 3.5, by + 7, 0, 1);
    line(bx - 5.5, by + 10, bx + 5.5, by + 10, 0, 1);
  });
  xf();
  if (Math.abs(Math.sin(t * 2 - 1.2)) > 0.75) {
    const s = Math.sin(t * 2 - 1.2) > 0 ? 1 : -1;
    for (let r = 9; r <= 12.5; r += 3.5) {
      for (let j = -3; j <= 3; j++) speck(bx + s * (r - Math.abs(j) * 0.5), by + 9 + j, 2);
    }
  }
  sparkle(bx - 2, by + 5, f % 24 < 6 ? 5 : 0);
  part(() => {
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 3.5;
      part(() => seg(x, 63, x + (i % 3 - 1) * 2 + Math.sin(t + i) * 0.8, 57 + (i % 2) * 2 + Math.abs(i - 4) * 0.4, 1.8, 0.6, i % 2 ? 0.4 : 0.9), 1);
    }
  }, 0);
  part(() => rect(13, 62, 31, 2.5, 0.2), 1);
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
return shepherd_crook_mono;
},
function(){
const manakin_mono = (() => {
  // 月面歩行のマイコドリ 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const K = 150 / 76, OX = 3 + 4.5 * K, OY = 3 + 4.5 * K;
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
  const slide = f < 36;
  const x = slide ? Math.round(8 - f * 16 / 35) : Math.round(-8 + (f - 35) * 16 / 13);
  const hop = slide ? 0 : -Math.round(Math.sin((f - 35) * Math.PI / 13) * 7);
  const step = slide ? Math.floor(f / 4) % 2 : 0;
  const snap = (f >= 14 && f < 18) || (f >= 30 && f < 34);
  const bob = slide && step ? 1 : 0;
  keep('branch', () => {
    part(() => {
      seg(16, 56, 11, 62, 2.2, 1.2, 0.3);
      seg(6, 54, 62, 52, 4.2, 3.2, [0.1, 0.85]);
      path([[12, 53.5], [18, 52.8], [24, 53.3]], 0, 1);
      path([[34, 55], [42, 54.2], [50, 53]], 0, 1);
      line(10, 51, 20, 50.8, 1, 1);
      ell(44, 54, 2.2, 1.5, 0);
    });
    part(() => { ell(57.5, 46, 5.2, 3.2, [0.3, 0.95]); line(53, 48, 61.5, 44.5, 0, 1); });
    part(() => { seg(9, 52.5, 9.5, 49, 0.8, 0.8, 0); ell(10, 46.8, 4.2, 2.8, [0.3, 0.9]); line(7, 47.5, 13, 46, 0, 1); });
  }, 0);
  const y = hop;
  const f1 = step ? -3 : 0, f2 = step ? 0 : -3;
  const a1 = 50 + y - (step ? 1 : 0), a2 = 50 + y - (step ? 0 : 1);
  line(30 + x, 43 + y, 28 + x + f1, a1, 0, 3);
  line(38 + x, 43 + y, 37 + x + f2, a2, 0, 3);
  line(25 + x + f1, a1, 32 + x + f1, a1, 0, 3);
  line(34 + x + f2, a2, 41 + x + f2, a2, 0, 3);
  const dx = x * K, dy = hop * K, bdy = bob * 2;
  keep('tail', () => {
    poly([[25, 33.5], [10, 36], [9, 42.5], [26, 42.5]], 0.06);
    line(12, 38.5, 24, 37.5, 1, 1);
    line(12, 40.8, 22, 40.5, 1, 1);
  }, 2, dx, dy);
  if (snap) keep('wingBack', () => {
    poly([[30, 30], [18, 8], [26, 13], [33.5, 16], [37, 31]], 0.12);
    line(21, 12, 32, 28, 1, 1); line(27, 15, 34, 27, 1, 1);
  }, 2, dx, dy);
  keep('body', () => {
    part(() => {
      ell(34, 35, 13.2, 10.7, [0, 0.32]);
      ell(37, 41, 7.2, 3.6, [0.1, 0.45]);
      path([[25, 31], [29, 27.5], [34, 26]], 1, 2);
      path([[30, 42.5], [33, 43.8], [36, 44]], 1, 1);
    });
  }, 0, dx, dy + bdy);
  keep('head', () => {
    part(() => {
      ell(43, 24, 10.2, 9.7, [0.35, 1]);
      ell(45, 29.5, 6.2, 3.8, 0.04);
      poly([[34, 27], [40, 32], [47, 32.5], [36, 35]], 0.04);
      for (const q of [[37, 20], [40, 17.5], [44, 17], [36, 24]]) dot(q[0], q[1], 0, 1);
    });
    part(() => {
      poly([[51, 22.5], [60, 26], [52, 29.5]], 1);
      line(52, 26, 58, 26, 0, 1);
    }, 1);
    part(() => ell(47, 23, 3.4, 3.4, 1), 1);
    ell(47.6, 23.1, 2, 2.2, 0);
    dot(47, 22.2, 1, 2);
  }, 0, dx, dy + bdy);
  if (snap) {
    keep('wingSnap', () => {
      poly([[33, 33], [13, 15.5], [14, 25], [22, 33.5], [34, 40.5]], 0.3);
      line(16, 18, 32, 34, 1, 2); line(16.5, 25, 29, 36, 1, 1);
    }, 2, dx, dy);
    const sx = 25 + x, sy = 6 + y;
    sparkle(sx, sy + 1, f % 2 ? 5 : 7);
    bead(sx + 8, sy + 2, 1); bead(sx - 8, sy + 5, 1); bead(sx + 10, sy + 6, 1);
  } else {
    keep('wing', () => {
      poly([[28, 29.5], [40, 32], [36.5, 40.5], [19, 43]], 0.22);
      path([[29, 31.5], [33, 31.5], [37.5, 33]], 1, 2);
      line(24, 40, 34, 37, 1, 1);
      line(26, 36.5, 35, 34.5, 1, 1);
    }, 2, dx, dy + bdy);
  }
  if (slide) {
    for (let k = 0; k < 3; k++) {
      const len = 3 + (f + k * 3) % 4;
      line(55 + x, 35 + k * 4, 55 + x + len, 35 + k * 4, 0, 2);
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
return manakin_mono;
},
function(){
const punch_card_reader_mono = (() => {
  // 穴あきカード読取機 1bit 12fps 48コマ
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
  const k = f % 16;
  keep('body', () => {
    part(() => {
      poly([[11, 31], [57, 31], [61.5, 37], [6.5, 37]], vg(31, 37, 1, 0.8));
      rect(7, 37, 55, 22, vg(37, 59, 0.75, 0.4));
      line(7, 37, 61, 37, 0, 2);
      line(8, 38.5, 60, 38.5, 1, 1);
      rect(10, 58.5, 7, 4.5, 0.05); rect(52, 58.5, 7, 4.5, 0.05);
    });
    part(() => rect(15, 32, 31, 3.5, 0), 0);
  }, 0);
  const cy = 10 + Math.round(k * 23 / 15);
  part(() => {
    const top = Math.min(cy, 33), bottom = 33;
    poly([[18, top], [38.5, top], [42.5, Math.min(cy + 4, bottom)], [42.5, bottom], [18, bottom]], (x) => (x > 39 ? 0.75 : 1));
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        if ((c * 5 + r * 3 + Math.floor(f / 16)) % 7 < 3 && cy + 3 + r * 3.2 < 31) rect(20.5 + c * 3.4, cy + 3 + r * 3.2, 1.3, 2, 0);
      }
    }
  });
  keep('panel', () => {
    part(() => rect(14, 34.5, 33, 1.5, 0.35), 1);
    part(() => {
      for (let i = 0; i < 4; i++) {
        rect(48, 28 - i * 3, 14.5, 3.4, i % 2 ? 0.7 : 0.95);
        line(48, 30.4 - i * 3, 62, 30.4 - i * 3, 0, 1);
      }
      poly([[47.5, 19], [51, 14.5], [62.5, 14.5], [62.5, 19]], 1);
      rect(52, 16, 2, 2, 0); rect(57, 17, 2, 1.2, 0); rect(55, 16, 1, 1.2, 0);
    });
    part(() => { rect(46, 24, 3, 10, 0.6); rect(60, 24, 3, 10, 0.3); rect(46, 30.5, 17, 3, vg(30, 33, 1, 0.45)); }, 1);
    part(() => rect(11, 41, 33, 10, 0.08), 1);
    for (let i = 0; i < 5; i++) line(12, 53 + i * 1.8, 29, 53 + i * 1.8, 0, 1);
    part(() => ell(52.5, 46, 5.4, 5.4, [0.4, 1]));
  }, 0);
  const lit = Math.floor(f / 4) % 4;
  for (let i = 0; i < 4; i++) {
    const x = 15.5 + i * 8, on = i === lit;
    keep('lamp' + i + on, () => {
      part(() => ell(x, 46, 3, 3, on ? 1 : [0, 0.55]), 1);
      if (on) {
        for (const q of [[-4, 0], [4, 0], [0, -4], [-3, -3], [3, -3]]) dot(x + q[0], 46 + q[1], 1, 2);
      } else dot(x - 1, 45, 1, 2);
    }, 0);
  }
  line(52.5, 46, 52.5 + Math.cos(t) * 3.4, 46 + Math.sin(t) * 3.4, 0, 3);
  keep('btn' + (k < 8), () => {
    part(() => { rect(33, 52, 9, 4.5, k < 8 ? 0.75 : 0.15); line(34, 53, 40, 53, 1, 1); });
  }, 0);
  part(() => { rect(45, 53, 13, 3.5, 0); rect(46, 54, 4 + Math.round(k / 2), 1.5, 1); }, 0);
  if (k > 12) sparkle(30, 30, 4);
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
return punch_card_reader_mono;
},
function(){
const barn_loft_mono = (() => {
  // 干し草の納屋の中 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const K = 150 / 74, OX = 3 + 1.5 * K, OY = 3 + 1.5 * K;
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
  keep('wall', () => {
    part(() => poly([[5, 20], [36, 4.5], [66.5, 20], [66.5, 66], [5, 66]], (x, y) => {
      if (Math.abs((x % 6) - 3) > 2.55) return 0;
      const grain = Math.sin(y * 1.7 + Math.floor(x / 6) * 2.4 + Math.sin(x) * 2) > 0.85;
      return (Math.floor(x / 6) % 2 ? 0.3 : 0.18) - (grain ? 0.15 : 0);
    }));
    part(() => {
      rect(43, 20, 16, 17, 0.75);
      rect(45, 22, 12, 13, vg(22, 35, 0.92, 1));
      line(50.7, 22, 50.7, 34, 0, 3); line(45, 28, 56, 28, 0, 3);
      ell(54, 25, 1.8, 1.8, 0.4);
    });
    tint(12, 36, 57, 62, (x, y) => {
      const u = (y - 36) / 26;
      return x > 45 - u * 33 && x < 57 - u * 19;
    }, 0.32, 1);
    part(() => {
      seg(7, 21, 36, 7, 2.7, 2.7, [0.3, 0.85]); seg(36, 7, 64, 21, 2.7, 2.7, [0.2, 0.7]);
    });
    part(() => { rect(5, 39, 62, 4.5, vg(39, 43, 0.9, 0.45)); line(8, 42, 30, 42, 0, 1); line(38, 41, 60, 41, 0, 1); });
    part(() => rect(9, 19, 5.5, 47, cyl(9, 14.5, 0.25, 0.85)));
    part(() => rect(59.5, 19, 5.5, 47, cyl(59.5, 65, 0.2, 0.75)));
    part(() => {
      rect(34, 9, 4.5, 13, cyl(34, 38.5, 0.3, 0.85));
      seg(36, 21, 28, 13, 1.4, 1.4, 0.6); seg(36, 21, 44, 13, 1.4, 1.4, 0.45);
    });
    dot(11.5, 41, 0, 2); dot(62, 41, 0, 2); dot(36, 11, 0, 2);
    part(() => {
      rect(5, 61, 62, 6, vg(61, 67, 0.65, 0.3));
      for (let x = 12; x < 64; x += 11) line(x, 62, x, 66, 0, 1);
    });
  }, 0);
  keep('hay', () => {
    part(() => {
      ell(24, 56, 15, 11, [0.35, 0.95]);
      ell(42, 58, 17, 10, [0.3, 0.9]);
      ell(33, 52, 10, 8, [0.45, 1]);
      rect(15, 57, 43, 8, 0.6);
      for (let i = 0; i < 46; i++) {
        const x = 13 + (i * 17) % 44, y = 48 + (i * 11) % 16;
        line(x, y, x + (i % 2 ? 3.2 : -3.2), y + (i % 3) - 1, 0, 1);
        line(x + 0.5, y + 1, x + (i % 2 ? 3.5 : -2.5), y + (i % 3), 1, 1);
      }
    });
    for (const q of [[10, 58, -4, -3], [57, 55, 5, -3], [30, 45, -2, -4], [48, 50, 3, -4]]) line(q[0] + 2, q[1] + 1, q[0] + 2 + q[2], q[1] + 1 + q[3], 0, 2);
  }, 0);
  keep('tail' + f, () => {
    part(() => {
      let px = 18, py = 37;
      for (let i = 1; i <= 8; i++) {
        const nx = 18 - Math.min(i, 3) * 1.2 + Math.sin(t - i * 0.35) * i * 0.6;
        const ny = 37 + i * 1.9;
        seg(px, py, nx, ny, 2.4, 2.3, i > 6 ? 1 : i % 2 === 0 ? 0.15 : 0.85);
        px = nx; py = ny;
      }
    });
  }, 0);
  const blink = f > 38 && f < 42;
  keep('cat' + blink, () => {
    part(() => {
      ell(23, 35, 7.8, 4.7, [0.55, 1]);
      line(21, 31, 20, 34.5, 0, 2); line(25, 31, 24, 33.5, 0, 2); line(18, 33, 17, 36, 0, 2);
    });
    part(() => {
      poly([[24, 33], [23.8, 22.5], [31, 28]], 1);
      poly([[29.5, 28], [37, 22.5], [36.5, 33]], 1);
    }, 1);
    line(25.3, 25.5, 26.5, 28, 0, 2); line(35.5, 25.5, 34.3, 28, 0, 2);
    part(() => {
      ell(30.3, 32.3, 5.3, 4.6, [0.75, 1]);
      path([[29, 28.5], [29.5, 30]], 0, 1); path([[31.5, 28.5], [31.3, 30]], 0, 1);
      if (blink) { line(27, 32, 29, 32, 0, 2); line(31.5, 32, 33.5, 32, 0, 2); }
      else { line(28, 31, 28, 32.6, 0, 2); line(32.6, 31, 32.6, 32.6, 0, 2); }
      dot(30.3, 34, 0, 2);
      line(25, 34, 27, 34, 0, 1); line(33.5, 34, 36, 34, 0, 1);
    });
    part(() => ell(27, 39, 2.1, 1.5, 1), 1);
    part(() => ell(31.5, 39, 2.1, 1.5, 1), 1);
  }, 0);
  for (let i = 0; i < 9; i++) {
    const p = ((f + i * 16) % 48) / 48;
    const x = 47 - p * 24 + (i * 7) % 11 - 5 + Math.sin(t * 2 + i) * 2;
    const y = 30 + p * 22 + (i % 3) * 2;
    bead(x, y, i % 3 === 0 ? 2 : 1);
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
return barn_loft_mono;
}
]);
