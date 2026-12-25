window.pixelBatch("4571-mono",[
function(){
const gold_leaf_mono = (() => {
  // 金箔の束 1bit 12fps 48コマ
  // 1bit描画：座標は16bit版と同じ設計単位（1単位=2px）。濃度は0=黒〜1=白の規則ディザ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk(), mk()];
  const posts = [], edgeList = new Int32Array(S * S);
  let depth = 0, cur = pool[0], dox = 0, doy = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DX = x => Math.round(x * 2 + 10.5);
  function grow(x0, y0, x1, y1) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (y0 < cur.y0) cur.y0 = y0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y1 > cur.y1) cur.y1 = y1;
  }
  const ink = (v, X, Y) => (v >= 1 ? 2 : v <= 0 ? 1 : v > BAYER[((Y - doy) & 3) * 4 + ((X - dox) & 3)] ? 2 : 1);
  // 端末ピクセル直接
  function dot(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    cur.p[Y * S + X] = ink(v, X, Y);
    grow(X, Y, X, Y);
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.ceil(x0 * 2 + 10.5)), xb = Math.min(S - 2, Math.floor(x1 * 2 + 10.5));
    const ya = Math.max(1, Math.ceil(y0 * 2 + 10.5)), yb = Math.min(S - 2, Math.floor(y1 * 2 + 10.5));
    if (xb < xa || yb < ya) return;
    const p = cur.p;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn((X - 10.5) / 2, (Y - 10.5) / 2, X, Y);
        if (v !== null) p[Y * S + X] = ink(v, X, Y);
      }
    }
    grow(xa, ya, xb, yb);
  }
  function rect(x, y, w, h, t) {
    const fn = typeof t === "function";
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn ? t : () => t);
  }
  const px = (x, y, t) => rect(x, y, 1, 1, t);
  function ell(cx, cy, rx, ry, t, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), fn = typeof t === "function";
    shape(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return fn ? t(x, y, u, v, d, X, Y) : t;
    });
  }
  // 球面の濃度（左上光源）
  const sph = (lo, hi) => (x, y, u, v, d) => lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.5, 0, 1);
  // 円筒の濃度（sは断面方向 -1..1、+が光側）
  const cyl = (lo, hi) => (x, y, k, s) => lo + (hi - lo) * clamp((s + 0.75) / 1.45, 0, 1);
  const lin = (lo, hi, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => lo + (hi - lo) * clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
  };
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    const fn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x - x0 - k * ax, dy = y - y0 - k * ay, r = r0 + (r1 - r0) * k + 0.3;
      if (dx * dx + dy * dy > r * r) return null;
      return fn ? t(x, y, k, (dx * nx + dy * ny) / r, X, Y) : t;
    });
  }
  // w は設計単位の線幅
  const line = (x0, y0, x1, y1, t, w) => { const r = (w || 1) / 2 - 0.3; seg(x0, y0, x1, y1, r, r, t); };
  function path(pts, r, t) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  // 1px の細線
  function hair(x0, y0, x1, y1, v) {
    const ax = x0 * 2 + 10.5, ay = y0 * 2 + 10.5, bx = x1 * 2 + 10.5, by = y1 * 2 + 10.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) dot(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), v);
  }
  function poly(q, t) {
    let y0 = 1e9, y1 = -1e9;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    const ya = Math.max(1, Math.ceil(y0 * 2 + 10.5)), yb = Math.min(S - 2, Math.floor(y1 * 2 + 10.5));
    const fn = typeof t === "function", p = cur.p, xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - 10.5) / 2, ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * 2 + 10.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * 2 + 10.5));
        for (let X = xa; X <= xb; X++) {
          const v = fn ? t((X - 10.5) / 2, y, X, Y) : t;
          if (v !== null) p[Y * S + X] = ink(v, X, Y);
        }
        if (xb >= xa) grow(xa, Y, xb, Y);
      }
    }
  }
  function stamp(x, y, rows, t) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, t);
    });
  }
  const DISC = [1, 2, 3].map(w => {
    const o = [];
    for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) if ((i || j) && i * i + j * j <= w * w + 1) o.push([i, j]);
    return o;
  });
  // src の縁の周りに線を置く（all=false なら既に絵がある所だけ）
  function edge(src, dst, w, col, all) {
    if (src.x1 < 0) return;
    const s = src.p, d = dst.p, o = DISC[w - 1];
    let n = 0;
    for (let y = src.y0; y <= src.y1; y++) {
      for (let x = src.x0; x <= src.x1; x++) {
        const i = y * S + x;
        if (s[i] && (!s[i - 1] || !s[i + 1] || !s[i - S] || !s[i + S])) edgeList[n++] = i;
      }
    }
    const same = src === dst;
    for (let m = 0; m < n; m++) {
      const i = edgeList[m], x = i % S, y = (i / S) | 0;
      for (let k = 0; k < o.length; k++) {
        const X = x + o[k][0], Y = y + o[k][1];
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
        const j = Y * S + X;
        if (same ? !d[j] : !s[j] && (all || d[j])) d[j] = col;
      }
    }
    if (all) {
      if (src.x0 - w < dst.x0) dst.x0 = Math.max(1, src.x0 - w);
      if (src.y0 - w < dst.y0) dst.y0 = Math.max(1, src.y0 - w);
      if (src.x1 + w > dst.x1) dst.x1 = Math.min(S - 2, src.x1 + w);
      if (src.y1 + w > dst.y1) dst.y1 = Math.min(S - 2, src.y1 + w);
    }
  }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 別レイヤーに描き、境目に輪郭線を引いて重ねる
  function layer(fn, w, col, all) {
    const base = cur, top = pool[++depth];
    cur = top;
    fn();
    cur = base;
    depth--;
    if (w !== 0) edge(top, base, w || 2, col || 1, all);
    if (top.x1 >= 0) {
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) { const i = y * S + x; if (top.p[i]) base.p[i] = top.p[i]; }
      }
      grow(top.x0, top.y0, top.x1, top.y1);
    }
    wipe(top);
  }
  // 背景の上にも輪郭を付けて浮かせる（col=2 は白ふち）
  const over = (fn, w, col) => layer(fn, w || 2, col || 1, true);
  const post = fn => posts.push(fn);
  // きらめき（r は設計単位の半径）
  function sparkle(x, y, r) {
    if (r <= 0) return;
    post(() => over(() => {
      const X = DX(x), Y = DX(y), L = Math.round(r * 2);
      for (let j = -L; j <= L; j++) {
        for (let i = -L; i <= L; i++) {
          const a = Math.abs(i), b = Math.abs(j);
          if (a + b <= L && Math.min(a, b) <= (Math.max(a, b) < L * 0.5 ? 1 : 0)) dot(X + i, Y + j, 1);
        }
      }
    }, 2));
  }
  function render(frame) {
    const f = ((frame % N) + N) % N;
    wipe(pool[0]);
    cur = pool[0]; depth = 0; dox = 0; doy = 0;
    posts.length = 0;
    scene(f, f * TAU / N);
    edge(cur, cur, 3, 1, true);
    if (cur.x1 >= 0) grow(Math.max(1, cur.x0 - 3), Math.max(1, cur.y0 - 3), Math.min(S - 2, cur.x1 + 3), Math.min(S - 2, cur.y1 + 3));
    dox = 0; doy = 0;
    for (const fn of posts) fn();
    const p = cur.p;
    for (let i = 0; i < out.length; i++) out[i] = p[i] === 2 ? WHITE : p[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function sheetQuad(oy, inset, t) {
    poly([[6 + inset, oy + 8], [30, oy - 3 + inset * 0.5], [58 - inset, oy + 5], [34, oy + 18 - inset * 0.5]], t);
  }
  function scene(f, ph) {
    // 束ねた薄紙
    layer(() => {
      poly([[6, 46], [34, 56], [58, 43], [58, 49.6], [34, 62.6], [6, 52.6]], (x) => (x < 34 ? 0.95 : 0.7));
      for (const d of [1.6, 3.4, 5.2]) { hair(6.4, 46 + d, 34, 56 + d, 0); hair(34, 56 + d, 57.6, 43 + d, 0); }
    });
    layer(() => sheetQuad(38, 0, lin(1.15, 0.8, 20, 34, 46, 56)));
    layer(() => {
      sheetQuad(38, 4, (x, y, X, Y) => {
        const g = Math.sin((x * 0.5 - y) * 0.32);
        return g > 0.65 ? 1 : g > -0.2 ? 0.62 : 0.4;
      });
      line(15, 45.4, 30, 39.4, 1, 0.8); line(34, 50, 46, 44, 0, 0.8);
    });
    // 浮き上がる一枚
    const rise = 0.5 - 0.5 * Math.cos(ph);
    const lift = 9 + rise * 9;
    const C = [[11, 45], [31, 36], [54, 43], [34, 53]];
    const n = 8;
    const at = (u, v) => {
      const x = (C[0][0] * (1 - u) + C[1][0] * u) * (1 - v) + (C[3][0] * (1 - u) + C[2][0] * u) * v;
      const y = (C[0][1] * (1 - u) + C[1][1] * u) * (1 - v) + (C[3][1] * (1 - u) + C[2][1] * u) * v;
      return [x, y - lift - Math.sin(u * 4 + v * 2 - ph * 3) * 3];
    };
    over(() => {
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          const u = i / n, v = j / n, e = 1.06 / n;
          const sl = Math.cos((u + e / 2) * 4 + (v + e / 2) * 2 - ph * 3);
          const c = sl > 0.8 ? 1 : sl > 0.2 ? 0.82 : sl > -0.5 ? 0.6 : 0.36;
          poly([at(u, v), at(Math.min(1, u + e), v), at(Math.min(1, u + e), Math.min(1, v + e)), at(u, Math.min(1, v + e))],
            (x, y, X, Y) => (hash(X, Y) > 0.96 ? 1 : c));
        }
      }
    }, 2);
    // 竹箸
    const tip = at(0.92, 0.5);
    const bamboo = (x, y, k, s) => (((k * 3) % 1) < 0.08 && k > 0.2 ? 0 : clamp(0.66 + s * 0.45, 0.2, 1));
    over(() => {
      layer(() => seg(tip[0] + 1, tip[1] - 1, 62, tip[1] - 17, 0.9, 1.9, bamboo), 2);
      layer(() => seg(tip[0], tip[1] + 2, 63, tip[1] - 9, 0.9, 1.9, bamboo), 2);
      layer(() => { line(58, tip[1] - 13, 59.4, tip[1] - 6, 0, 1.4); }, 1);
    }, 2);
    // 金粉
    for (let i = 0; i < 14; i++) {
      const t = ((f + i * 11) % 48) / 48;
      const x = 8 + (i * 13) % 50 + Math.sin(t * TAU + i) * 3, y = 40 - t * 34 + (i % 3) * 3;
      if (t < 0.85) post(() => over(() => {
        if (i % 3 === 0) poly([[x - 1.6, y], [x, y - 1.6], [x + 1.6, y], [x, y + 1.6]], 1);
        else ell(x, y, 0.7, 0.7, 1);
      }, 1));
    }
    [[13, 14], [45, 8], [27, 23]].forEach(([x, y], i) => {
      const k = (f + i * 8) % 24;
      if (k < 10) sparkle(x, y, [2, 3, 4.5, 4.5, 3.5, 3, 2, 2, 1, 1][k]);
    });
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return gold_leaf_mono;
},
function(){
const folding_umbrella_mono = (() => {
  // 折りたたみ傘 1bit 12fps 48コマ
  // 1bit描画：座標は16bit版と同じ設計単位（1単位=2px）。濃度は0=黒〜1=白の規則ディザ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk(), mk()];
  const posts = [], edgeList = new Int32Array(S * S);
  let depth = 0, cur = pool[0], dox = 0, doy = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DX = x => Math.round(x * 2 + 10.5);
  function grow(x0, y0, x1, y1) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (y0 < cur.y0) cur.y0 = y0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y1 > cur.y1) cur.y1 = y1;
  }
  const ink = (v, X, Y) => (v >= 1 ? 2 : v <= 0 ? 1 : v > BAYER[((Y - doy) & 3) * 4 + ((X - dox) & 3)] ? 2 : 1);
  // 端末ピクセル直接
  function dot(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    cur.p[Y * S + X] = ink(v, X, Y);
    grow(X, Y, X, Y);
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.ceil(x0 * 2 + 10.5)), xb = Math.min(S - 2, Math.floor(x1 * 2 + 10.5));
    const ya = Math.max(1, Math.ceil(y0 * 2 + 10.5)), yb = Math.min(S - 2, Math.floor(y1 * 2 + 10.5));
    if (xb < xa || yb < ya) return;
    const p = cur.p;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn((X - 10.5) / 2, (Y - 10.5) / 2, X, Y);
        if (v !== null) p[Y * S + X] = ink(v, X, Y);
      }
    }
    grow(xa, ya, xb, yb);
  }
  function rect(x, y, w, h, t) {
    const fn = typeof t === "function";
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn ? t : () => t);
  }
  const px = (x, y, t) => rect(x, y, 1, 1, t);
  function ell(cx, cy, rx, ry, t, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), fn = typeof t === "function";
    shape(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return fn ? t(x, y, u, v, d, X, Y) : t;
    });
  }
  // 球面の濃度（左上光源）
  const sph = (lo, hi) => (x, y, u, v, d) => lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.5, 0, 1);
  // 円筒の濃度（sは断面方向 -1..1、+が光側）
  const cyl = (lo, hi) => (x, y, k, s) => lo + (hi - lo) * clamp((s + 0.75) / 1.45, 0, 1);
  const lin = (lo, hi, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => lo + (hi - lo) * clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
  };
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    const fn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x - x0 - k * ax, dy = y - y0 - k * ay, r = r0 + (r1 - r0) * k + 0.3;
      if (dx * dx + dy * dy > r * r) return null;
      return fn ? t(x, y, k, (dx * nx + dy * ny) / r, X, Y) : t;
    });
  }
  // w は設計単位の線幅
  const line = (x0, y0, x1, y1, t, w) => { const r = (w || 1) / 2 - 0.3; seg(x0, y0, x1, y1, r, r, t); };
  function path(pts, r, t) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  // 1px の細線
  function hair(x0, y0, x1, y1, v) {
    const ax = x0 * 2 + 10.5, ay = y0 * 2 + 10.5, bx = x1 * 2 + 10.5, by = y1 * 2 + 10.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) dot(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), v);
  }
  function poly(q, t) {
    let y0 = 1e9, y1 = -1e9;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    const ya = Math.max(1, Math.ceil(y0 * 2 + 10.5)), yb = Math.min(S - 2, Math.floor(y1 * 2 + 10.5));
    const fn = typeof t === "function", p = cur.p, xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - 10.5) / 2, ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * 2 + 10.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * 2 + 10.5));
        for (let X = xa; X <= xb; X++) {
          const v = fn ? t((X - 10.5) / 2, y, X, Y) : t;
          if (v !== null) p[Y * S + X] = ink(v, X, Y);
        }
        if (xb >= xa) grow(xa, Y, xb, Y);
      }
    }
  }
  function stamp(x, y, rows, t) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, t);
    });
  }
  const DISC = [1, 2, 3].map(w => {
    const o = [];
    for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) if ((i || j) && i * i + j * j <= w * w + 1) o.push([i, j]);
    return o;
  });
  // src の縁の周りに線を置く（all=false なら既に絵がある所だけ）
  function edge(src, dst, w, col, all) {
    if (src.x1 < 0) return;
    const s = src.p, d = dst.p, o = DISC[w - 1];
    let n = 0;
    for (let y = src.y0; y <= src.y1; y++) {
      for (let x = src.x0; x <= src.x1; x++) {
        const i = y * S + x;
        if (s[i] && (!s[i - 1] || !s[i + 1] || !s[i - S] || !s[i + S])) edgeList[n++] = i;
      }
    }
    const same = src === dst;
    for (let m = 0; m < n; m++) {
      const i = edgeList[m], x = i % S, y = (i / S) | 0;
      for (let k = 0; k < o.length; k++) {
        const X = x + o[k][0], Y = y + o[k][1];
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
        const j = Y * S + X;
        if (same ? !d[j] : !s[j] && (all || d[j])) d[j] = col;
      }
    }
    if (all) {
      if (src.x0 - w < dst.x0) dst.x0 = Math.max(1, src.x0 - w);
      if (src.y0 - w < dst.y0) dst.y0 = Math.max(1, src.y0 - w);
      if (src.x1 + w > dst.x1) dst.x1 = Math.min(S - 2, src.x1 + w);
      if (src.y1 + w > dst.y1) dst.y1 = Math.min(S - 2, src.y1 + w);
    }
  }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 別レイヤーに描き、境目に輪郭線を引いて重ねる
  function layer(fn, w, col, all) {
    const base = cur, top = pool[++depth];
    cur = top;
    fn();
    cur = base;
    depth--;
    if (w !== 0) edge(top, base, w || 2, col || 1, all);
    if (top.x1 >= 0) {
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) { const i = y * S + x; if (top.p[i]) base.p[i] = top.p[i]; }
      }
      grow(top.x0, top.y0, top.x1, top.y1);
    }
    wipe(top);
  }
  // 背景の上にも輪郭を付けて浮かせる（col=2 は白ふち）
  const over = (fn, w, col) => layer(fn, w || 2, col || 1, true);
  const post = fn => posts.push(fn);
  // きらめき（r は設計単位の半径）
  function sparkle(x, y, r) {
    if (r <= 0) return;
    post(() => over(() => {
      const X = DX(x), Y = DX(y), L = Math.round(r * 2);
      for (let j = -L; j <= L; j++) {
        for (let i = -L; i <= L; i++) {
          const a = Math.abs(i), b = Math.abs(j);
          if (a + b <= L && Math.min(a, b) <= (Math.max(a, b) < L * 0.5 ? 1 : 0)) dot(X + i, Y + j, 1);
        }
      }
    }, 2));
  }
  function render(frame) {
    const f = ((frame % N) + N) % N;
    wipe(pool[0]);
    cur = pool[0]; depth = 0; dox = 0; doy = 0;
    posts.length = 0;
    scene(f, f * TAU / N);
    edge(cur, cur, 3, 1, true);
    if (cur.x1 >= 0) grow(Math.max(1, cur.x0 - 3), Math.max(1, cur.y0 - 3), Math.min(S - 2, cur.x1 + 3), Math.min(S - 2, cur.y1 + 3));
    dox = 0; doy = 0;
    for (const fn of posts) fn();
    const p = cur.p;
    for (let i = 0; i < out.length; i++) out[i] = p[i] === 2 ? WHITE : p[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    let open = 1, ext = 1;
    if (f >= 28 && f < 33) open = 1 - (f - 27) / 5;
    else if (f >= 33 && f < 38) { open = 0; ext = 1 - (f - 32) / 5; }
    else if (f >= 38 && f < 43) { open = 0; ext = (f - 37) / 5; }
    else if (f >= 43) open = [0.3, 0.65, 0.95, 1.12, 1.04][f - 43];
    const top = Math.round(34 - 22 * ext - (1 - ext) * 2);
    // 三段の軸
    layer(() => {
      const mid1 = top + (50 - top) * 0.34, mid2 = top + (50 - top) * 0.67;
      seg(34, top, 34, mid1, 0.5, 0.5, 1);
      seg(34, mid1, 34, mid2, 1, 1, cyl(0.6, 1.1));
      seg(34, mid2, 34, 52, 1.6, 1.6, cyl(0.4, 1.1));
      for (const y of [mid1, mid2]) line(32.6, y, 35.4, y, 0, 1);
    });
    layer(() => {
      rect(31, 51, 7, 9, (x, y) => (x < 32.6 ? 0.7 : x < 34.6 ? 1 : x < 36 ? 0.55 : 0.25));
      ell(34, 60, 3.6, 3, sph(0.2, 0.9));
      rect(31, 53, 7, 1, 0);
    });
    over(() => path([[37, 60], [41, 62], [43, 58], [40, 55]], 0.6, 0), 1, 2);
    if (open > 0.02) {
      const hw = 8 + 22 * open, apex = top - 1, rim = apex + 30 - 10 * Math.min(1, open);
      const rot = f < 28 ? f / 28 * 2 : 0;
      layer(() => {
        const pts = [];
        for (let i = 0; i <= 24; i++) { const a = Math.PI + i / 24 * Math.PI; pts.push([34 + Math.cos(a) * hw, rim + Math.sin(a) * (rim - apex)]); }
        for (let i = 11; i >= 0; i--) pts.push([34 - hw + 2 * hw * i / 12, rim + (i % 3 === 0 ? 0 : -3)]);
        poly(pts, (x, y) => {
          const h = (rim - y) / (rim - apex);
          const half = hw * Math.sqrt(Math.max(0.04, 1 - Math.max(0, h) ** 2));
          const lon = Math.asin(Math.max(-1, Math.min(1, (x - 34) / half))) / Math.PI + 0.5;
          const g6 = lon * 4 + rot;
          const panel = Math.floor(g6), fr = g6 - panel;
          const seamW = 1.1 / Math.max(2, half * 0.7);
          if (fr < seamW) return lon < 0.62 ? 1 : 0.55;
          const du = (((g6 * 2) % 1) - 0.5) * half / 4, dv = (((y - apex + (Math.floor(g6 * 2) % 2) * 4) % 8) + 8) % 8 - 4;
          if (du * du * 1.4 + dv * dv < 3.6) return 1;
          return lon < 0.2 ? 0.42 : lon < 0.42 ? (panel % 2 ? 0.16 : 0.3) : lon < 0.72 ? 0.1 : 0;
        });
        for (let i = 0; i <= 4; i++) ell(34 - hw + hw * i / 2, rim + 0.8, 0.9, 0.9, 1);
      });
      layer(() => { rect(33, apex - 3, 3, 4, 1); line(35, apex - 3, 35, apex, 0.3, 0.8); }, 1);
    } else {
      // すぼんだ布
      layer(() => {
        poly([[33, top], [36, top], [40, top + 8], [38, 48], [34, 51], [30, 48], [28, top + 8]], (x) => (x < 30.5 ? 0.45 : x < 33 ? 0.3 : x < 36 ? 0.14 : 0.02));
        line(32, top + 3, 31, 47, 1, 0.8); line(36, top + 3, 37, 47, 0.5, 0.8);
        for (let y = top + 6; y < 46; y += 7) { ell(34, y, 1.1, 1.1, 1); ell(30, y + 3.4, 1, 1, 1); ell(38, y + 3.4, 0.9, 0.9, 1); }
      });
    }
    // 雨粒と跳ね返り
    for (let i = 0; i < 9; i++) {
      const x = 5 + i * 7 + (i % 2), t = ((f * 2 + i * 7) % 24) / 24;
      const hw = 8 + 22 * open, dx = (x - 34) / hw;
      const hit = open > 0.6 && Math.abs(dx) < 0.95 ? top - 1 + 20 * (1 - Math.sqrt(1 - dx * dx)) - 1 : 60;
      const y = 2 + t * 40;
      if (y < hit - 2) post(() => over(() => line(x, y, x, y + 2.6, 0, 1), 1, 2));
      else if (hit < 60 && y < hit + 8) {
        const k = (y - hit + 2) / 2;
        post(() => over(() => {
          ell(x - 1.4 - k, hit - 1.4 - (k < 2 ? k : 2), 0.7, 0.7, 0);
          ell(x + 1.4 + k, hit - 1.4 - (k < 2 ? k : 2), 0.7, 0.7, 0);
        }, 1, 2));
      }
    }
    if (f >= 46 || f < 2) { sparkle(8, 36, 3.5); sparkle(59, 36, 3.5); }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return folding_umbrella_mono;
},
function(){
const affection_meter_mono = (() => {
  // 好感度ハート目盛り 1bit 12fps 48コマ
  // 1bit描画：座標は16bit版と同じ設計単位（1単位=2px）。濃度は0=黒〜1=白の規則ディザ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk(), mk()];
  const posts = [], edgeList = new Int32Array(S * S);
  let depth = 0, cur = pool[0], dox = 0, doy = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DX = x => Math.round(x * 2 + 10.5);
  function grow(x0, y0, x1, y1) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (y0 < cur.y0) cur.y0 = y0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y1 > cur.y1) cur.y1 = y1;
  }
  const ink = (v, X, Y) => (v >= 1 ? 2 : v <= 0 ? 1 : v > BAYER[((Y - doy) & 3) * 4 + ((X - dox) & 3)] ? 2 : 1);
  // 端末ピクセル直接
  function dot(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    cur.p[Y * S + X] = ink(v, X, Y);
    grow(X, Y, X, Y);
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.ceil(x0 * 2 + 10.5)), xb = Math.min(S - 2, Math.floor(x1 * 2 + 10.5));
    const ya = Math.max(1, Math.ceil(y0 * 2 + 10.5)), yb = Math.min(S - 2, Math.floor(y1 * 2 + 10.5));
    if (xb < xa || yb < ya) return;
    const p = cur.p;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn((X - 10.5) / 2, (Y - 10.5) / 2, X, Y);
        if (v !== null) p[Y * S + X] = ink(v, X, Y);
      }
    }
    grow(xa, ya, xb, yb);
  }
  function rect(x, y, w, h, t) {
    const fn = typeof t === "function";
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn ? t : () => t);
  }
  const px = (x, y, t) => rect(x, y, 1, 1, t);
  function ell(cx, cy, rx, ry, t, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), fn = typeof t === "function";
    shape(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return fn ? t(x, y, u, v, d, X, Y) : t;
    });
  }
  // 球面の濃度（左上光源）
  const sph = (lo, hi) => (x, y, u, v, d) => lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.5, 0, 1);
  // 円筒の濃度（sは断面方向 -1..1、+が光側）
  const cyl = (lo, hi) => (x, y, k, s) => lo + (hi - lo) * clamp((s + 0.75) / 1.45, 0, 1);
  const lin = (lo, hi, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => lo + (hi - lo) * clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
  };
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    const fn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x - x0 - k * ax, dy = y - y0 - k * ay, r = r0 + (r1 - r0) * k + 0.3;
      if (dx * dx + dy * dy > r * r) return null;
      return fn ? t(x, y, k, (dx * nx + dy * ny) / r, X, Y) : t;
    });
  }
  // w は設計単位の線幅
  const line = (x0, y0, x1, y1, t, w) => { const r = (w || 1) / 2 - 0.3; seg(x0, y0, x1, y1, r, r, t); };
  function path(pts, r, t) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  // 1px の細線
  function hair(x0, y0, x1, y1, v) {
    const ax = x0 * 2 + 10.5, ay = y0 * 2 + 10.5, bx = x1 * 2 + 10.5, by = y1 * 2 + 10.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) dot(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), v);
  }
  function poly(q, t) {
    let y0 = 1e9, y1 = -1e9;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    const ya = Math.max(1, Math.ceil(y0 * 2 + 10.5)), yb = Math.min(S - 2, Math.floor(y1 * 2 + 10.5));
    const fn = typeof t === "function", p = cur.p, xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - 10.5) / 2, ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * 2 + 10.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * 2 + 10.5));
        for (let X = xa; X <= xb; X++) {
          const v = fn ? t((X - 10.5) / 2, y, X, Y) : t;
          if (v !== null) p[Y * S + X] = ink(v, X, Y);
        }
        if (xb >= xa) grow(xa, Y, xb, Y);
      }
    }
  }
  function stamp(x, y, rows, t) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, t);
    });
  }
  const DISC = [1, 2, 3].map(w => {
    const o = [];
    for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) if ((i || j) && i * i + j * j <= w * w + 1) o.push([i, j]);
    return o;
  });
  // src の縁の周りに線を置く（all=false なら既に絵がある所だけ）
  function edge(src, dst, w, col, all) {
    if (src.x1 < 0) return;
    const s = src.p, d = dst.p, o = DISC[w - 1];
    let n = 0;
    for (let y = src.y0; y <= src.y1; y++) {
      for (let x = src.x0; x <= src.x1; x++) {
        const i = y * S + x;
        if (s[i] && (!s[i - 1] || !s[i + 1] || !s[i - S] || !s[i + S])) edgeList[n++] = i;
      }
    }
    const same = src === dst;
    for (let m = 0; m < n; m++) {
      const i = edgeList[m], x = i % S, y = (i / S) | 0;
      for (let k = 0; k < o.length; k++) {
        const X = x + o[k][0], Y = y + o[k][1];
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
        const j = Y * S + X;
        if (same ? !d[j] : !s[j] && (all || d[j])) d[j] = col;
      }
    }
    if (all) {
      if (src.x0 - w < dst.x0) dst.x0 = Math.max(1, src.x0 - w);
      if (src.y0 - w < dst.y0) dst.y0 = Math.max(1, src.y0 - w);
      if (src.x1 + w > dst.x1) dst.x1 = Math.min(S - 2, src.x1 + w);
      if (src.y1 + w > dst.y1) dst.y1 = Math.min(S - 2, src.y1 + w);
    }
  }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 別レイヤーに描き、境目に輪郭線を引いて重ねる
  function layer(fn, w, col, all) {
    const base = cur, top = pool[++depth];
    cur = top;
    fn();
    cur = base;
    depth--;
    if (w !== 0) edge(top, base, w || 2, col || 1, all);
    if (top.x1 >= 0) {
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) { const i = y * S + x; if (top.p[i]) base.p[i] = top.p[i]; }
      }
      grow(top.x0, top.y0, top.x1, top.y1);
    }
    wipe(top);
  }
  // 背景の上にも輪郭を付けて浮かせる（col=2 は白ふち）
  const over = (fn, w, col) => layer(fn, w || 2, col || 1, true);
  const post = fn => posts.push(fn);
  // きらめき（r は設計単位の半径）
  function sparkle(x, y, r) {
    if (r <= 0) return;
    post(() => over(() => {
      const X = DX(x), Y = DX(y), L = Math.round(r * 2);
      for (let j = -L; j <= L; j++) {
        for (let i = -L; i <= L; i++) {
          const a = Math.abs(i), b = Math.abs(j);
          if (a + b <= L && Math.min(a, b) <= (Math.max(a, b) < L * 0.5 ? 1 : 0)) dot(X + i, Y + j, 1);
        }
      }
    }, 2));
  }
  function render(frame) {
    const f = ((frame % N) + N) % N;
    wipe(pool[0]);
    cur = pool[0]; depth = 0; dox = 0; doy = 0;
    posts.length = 0;
    scene(f, f * TAU / N);
    edge(cur, cur, 3, 1, true);
    if (cur.x1 >= 0) grow(Math.max(1, cur.x0 - 3), Math.max(1, cur.y0 - 3), Math.min(S - 2, cur.x1 + 3), Math.min(S - 2, cur.y1 + 3));
    dox = 0; doy = 0;
    for (const fn of posts) fn();
    const p = cur.p;
    for (let i = 0; i < out.length; i++) out[i] = p[i] === 2 ? WHITE : p[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function heart(x, y, r, fill) {
    shape(x - r * 1.3, y - r * 1.3, x + r * 1.3, y + r * 1.3, (i, j, X, Y) => {
      const u = (i - x) / r, v = -(j - y) / r + 0.15;
      return (u * u + v * v - 1) ** 3 - u * u * v * v * v <= 0 ? (typeof fill === "function" ? fill(i, j, X, Y) : fill) : null;
    });
  }
  function scene(f, ph) {
    const t = (f + 20) % 48;
    const filled = t / 6;
    const full = t >= 30;
    // 台座パネル
    layer(() => {
      rect(5, 33, 58, 22, lin(0.95, 0.4, 20, 33, 30, 56));
      rect(3, 35, 62, 18, lin(0.95, 0.4, 20, 33, 30, 56));
    });
    line(6, 34, 61, 34, 1, 1);
    layer(() => rect(6, 37, 56, 14, (x, y, X, Y) => (X % 4 === 0 && Y % 4 === 0 ? 1 : 0)), 1);
    for (const x of [8, 59]) ell(x + 0.2, 55, 1.2, 1.2, 0);
    // 目盛りの下帯
    layer(() => {
      rect(12, 57, 44, 6, 0);
      const w = Math.round(Math.min(1, t / 30) * 40);
      rect(14, 59, w, 3, (x, y) => (y < 59.4 ? 1 : ((x + y) % 4 < 1 ? 0.35 : 0.85)));
      for (let k = 1; k < 5; k++) line(14 + k * 8 - 0.5, 58.6, 14 + k * 8 - 0.5, 61.4, 0, 0.8);
    });
    for (let k = 0; k < 5; k++) {
      const x = 12 + k * 11, lv = Math.max(0, Math.min(1, filled - k));
      let r = 4.1, y = 43;
      if (full) { const b = Math.max(0, Math.sin((t - 30 - k * 1.5) * 0.7)); if (t - 30 > k * 1.5 && t < 45) { r += b * 1.1; y -= Math.round(b * 4); } }
      else if (lv > 0 && lv < 1) r += 0.5;
      layer(() => {
        heart(x, y, r + 1.1, 1);
        heart(x, y, r - 0.1, (i, j) => {
          if (j < y + r - lv * r * 2.1) return j < y - 1 ? 0.22 : 0.08;
          const u = (i - x) / r + (j - y) / r;
          return u < -0.5 ? 1 : u < 0.55 ? 0.82 : 0.52;
        });
        if (lv >= 0.8) { line(x - 3, y - 2, x - 1.4, y - 2, 1, 1.2); ell(x - 3, y - 0.6, 0.6, 0.6, 1); }
      }, 2);
    }
    // 上の大きなハート
    const beat = full ? Math.max(0, Math.sin((t - 30) * 0.8)) * 2 : (t % 6 < 2 ? 0.7 : 0);
    const big = 8 + Math.min(1, t / 30) * 2 + beat;
    layer(() => {
      heart(34, 19, big + 1.8, lin(1.2, 0.5, 26, 11, 44, 30));
      heart(34, 19, big - 0.1, 0);
      heart(34, 19, big - 1.1, (i, j) => { const u = (i - 34) / big + (j - 19) / big; return u < -0.6 ? 1 : u < 0.2 ? 0.75 : u < 0.8 ? 0.55 : 0.35; });
      ell(29, 15, 2.8, 1.8, 1, -0.6); ell(27.6, 18.4, 0.8, 0.8, 1);
    });
    if (full) {
      for (let i = 0; i < 8; i++) {
        const u = (t - 30) / 18, a = -Math.PI + (i + 0.5) * Math.PI / 8;
        const x = 34 + Math.cos(a) * (13 + u * 17), y = 24 + Math.sin(a) * (10 + u * 9) - u * 3;
        if (y > 4) post(() => over(() => heart(x, y, 2.4, i % 2 ? 1 : 0.55), 2));
      }
      sparkle(9, 26, t % 4 < 2 ? 4.5 : 3); sparkle(59, 26, t % 4 < 2 ? 3 : 4.5);
    } else {
      sparkle(13, 16, t % 12 < 6 ? 3.5 : 2); sparkle(55, 12, t % 12 < 6 ? 2 : 3.5);
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return affection_meter_mono;
},
function(){
const golden_monkey_mono = (() => {
  // キンシコウ 1bit 12fps 48コマ
  // 1bit描画：座標は16bit版と同じ設計単位（1単位=2px）。濃度は0=黒〜1=白の規則ディザ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk(), mk()];
  const posts = [], edgeList = new Int32Array(S * S);
  let depth = 0, cur = pool[0], dox = 0, doy = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DX = x => Math.round(x * 2 + 10.5);
  function grow(x0, y0, x1, y1) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (y0 < cur.y0) cur.y0 = y0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y1 > cur.y1) cur.y1 = y1;
  }
  const ink = (v, X, Y) => (v >= 1 ? 2 : v <= 0 ? 1 : v > BAYER[((Y - doy) & 3) * 4 + ((X - dox) & 3)] ? 2 : 1);
  // 端末ピクセル直接
  function dot(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    cur.p[Y * S + X] = ink(v, X, Y);
    grow(X, Y, X, Y);
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.ceil(x0 * 2 + 10.5)), xb = Math.min(S - 2, Math.floor(x1 * 2 + 10.5));
    const ya = Math.max(1, Math.ceil(y0 * 2 + 10.5)), yb = Math.min(S - 2, Math.floor(y1 * 2 + 10.5));
    if (xb < xa || yb < ya) return;
    const p = cur.p;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn((X - 10.5) / 2, (Y - 10.5) / 2, X, Y);
        if (v !== null) p[Y * S + X] = ink(v, X, Y);
      }
    }
    grow(xa, ya, xb, yb);
  }
  function rect(x, y, w, h, t) {
    const fn = typeof t === "function";
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn ? t : () => t);
  }
  const px = (x, y, t) => rect(x, y, 1, 1, t);
  function ell(cx, cy, rx, ry, t, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), fn = typeof t === "function";
    shape(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return fn ? t(x, y, u, v, d, X, Y) : t;
    });
  }
  // 球面の濃度（左上光源）
  const sph = (lo, hi) => (x, y, u, v, d) => lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.5, 0, 1);
  // 円筒の濃度（sは断面方向 -1..1、+が光側）
  const cyl = (lo, hi) => (x, y, k, s) => lo + (hi - lo) * clamp((s + 0.75) / 1.45, 0, 1);
  const lin = (lo, hi, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => lo + (hi - lo) * clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
  };
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    const fn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x - x0 - k * ax, dy = y - y0 - k * ay, r = r0 + (r1 - r0) * k + 0.3;
      if (dx * dx + dy * dy > r * r) return null;
      return fn ? t(x, y, k, (dx * nx + dy * ny) / r, X, Y) : t;
    });
  }
  // w は設計単位の線幅
  const line = (x0, y0, x1, y1, t, w) => { const r = (w || 1) / 2 - 0.3; seg(x0, y0, x1, y1, r, r, t); };
  function path(pts, r, t) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  // 1px の細線
  function hair(x0, y0, x1, y1, v) {
    const ax = x0 * 2 + 10.5, ay = y0 * 2 + 10.5, bx = x1 * 2 + 10.5, by = y1 * 2 + 10.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) dot(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), v);
  }
  function poly(q, t) {
    let y0 = 1e9, y1 = -1e9;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    const ya = Math.max(1, Math.ceil(y0 * 2 + 10.5)), yb = Math.min(S - 2, Math.floor(y1 * 2 + 10.5));
    const fn = typeof t === "function", p = cur.p, xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - 10.5) / 2, ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * 2 + 10.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * 2 + 10.5));
        for (let X = xa; X <= xb; X++) {
          const v = fn ? t((X - 10.5) / 2, y, X, Y) : t;
          if (v !== null) p[Y * S + X] = ink(v, X, Y);
        }
        if (xb >= xa) grow(xa, Y, xb, Y);
      }
    }
  }
  function stamp(x, y, rows, t) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, t);
    });
  }
  const DISC = [1, 2, 3].map(w => {
    const o = [];
    for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) if ((i || j) && i * i + j * j <= w * w + 1) o.push([i, j]);
    return o;
  });
  // src の縁の周りに線を置く（all=false なら既に絵がある所だけ）
  function edge(src, dst, w, col, all) {
    if (src.x1 < 0) return;
    const s = src.p, d = dst.p, o = DISC[w - 1];
    let n = 0;
    for (let y = src.y0; y <= src.y1; y++) {
      for (let x = src.x0; x <= src.x1; x++) {
        const i = y * S + x;
        if (s[i] && (!s[i - 1] || !s[i + 1] || !s[i - S] || !s[i + S])) edgeList[n++] = i;
      }
    }
    const same = src === dst;
    for (let m = 0; m < n; m++) {
      const i = edgeList[m], x = i % S, y = (i / S) | 0;
      for (let k = 0; k < o.length; k++) {
        const X = x + o[k][0], Y = y + o[k][1];
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
        const j = Y * S + X;
        if (same ? !d[j] : !s[j] && (all || d[j])) d[j] = col;
      }
    }
    if (all) {
      if (src.x0 - w < dst.x0) dst.x0 = Math.max(1, src.x0 - w);
      if (src.y0 - w < dst.y0) dst.y0 = Math.max(1, src.y0 - w);
      if (src.x1 + w > dst.x1) dst.x1 = Math.min(S - 2, src.x1 + w);
      if (src.y1 + w > dst.y1) dst.y1 = Math.min(S - 2, src.y1 + w);
    }
  }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 別レイヤーに描き、境目に輪郭線を引いて重ねる
  function layer(fn, w, col, all) {
    const base = cur, top = pool[++depth];
    cur = top;
    fn();
    cur = base;
    depth--;
    if (w !== 0) edge(top, base, w || 2, col || 1, all);
    if (top.x1 >= 0) {
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) { const i = y * S + x; if (top.p[i]) base.p[i] = top.p[i]; }
      }
      grow(top.x0, top.y0, top.x1, top.y1);
    }
    wipe(top);
  }
  // 背景の上にも輪郭を付けて浮かせる（col=2 は白ふち）
  const over = (fn, w, col) => layer(fn, w || 2, col || 1, true);
  const post = fn => posts.push(fn);
  // きらめき（r は設計単位の半径）
  function sparkle(x, y, r) {
    if (r <= 0) return;
    post(() => over(() => {
      const X = DX(x), Y = DX(y), L = Math.round(r * 2);
      for (let j = -L; j <= L; j++) {
        for (let i = -L; i <= L; i++) {
          const a = Math.abs(i), b = Math.abs(j);
          if (a + b <= L && Math.min(a, b) <= (Math.max(a, b) < L * 0.5 ? 1 : 0)) dot(X + i, Y + j, 1);
        }
      }
    }, 2));
  }
  function render(frame) {
    const f = ((frame % N) + N) % N;
    wipe(pool[0]);
    cur = pool[0]; depth = 0; dox = 0; doy = 0;
    posts.length = 0;
    scene(f, f * TAU / N);
    edge(cur, cur, 3, 1, true);
    if (cur.x1 >= 0) grow(Math.max(1, cur.x0 - 3), Math.max(1, cur.y0 - 3), Math.min(S - 2, cur.x1 + 3), Math.min(S - 2, cur.y1 + 3));
    dox = 0; doy = 0;
    for (const fn of posts) fn();
    const p = cur.p;
    for (let i = 0; i < out.length; i++) out[i] = p[i] === 2 ? WHITE : p[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // 長毛：明るい地に毛流れの筋
  const fur = (base, lean, dy) => (x, y, u, v, d, X, Y) => {
    const t = clamp(base - u * 0.28 - v * 0.24, 0.14, 1);
    const col = X + Math.round((Y - dy) * lean + Math.sin((Y - dy) * 0.35) * 1.2);
    const lane = ((col % 5) + 5) % 5;
    return lane === 0 && hash((col / 5) | 0, ((Y - dy) + ((col / 5) | 0) * 3) / 7 | 0) > 0.35 ? (t > 0.5 ? 0 : 0.95) : t;
  };
  function scene(f, ph) {
    const w = Math.sin(ph), w2 = Math.sin(ph * 2 - 1);
    const br = Math.round(Math.sin(ph * 2) * 0.7);
    // 尾
    const tail = [[44, 54], [56, 55], [60, 47], [57 + w * 2, 39], [60 + w * 4, 31]];
    layer(() => {
      for (let i = 1; i < 5; i++) seg(tail[i - 1][0], tail[i - 1][1], tail[i][0], tail[i][1], 4.2 - i * 0.2, 4 - i * 0.2, (x, y, k, s, X, Y) => (((X + Y * 2) % 7 === 0) ? 0.1 : clamp(0.6 + s * 0.42, 0.2, 0.96)));
    });
    // 枝
    layer(() => {
      seg(5, 61, 63, 60, 3, 3, (x, y, k, s) => (Math.sin(x * 1.3 + Math.sin(y * 2) * 2) > 0.7 ? 0 : clamp(0.3 + s * 0.3, 0.06, 0.62)));
      line(10, 59, 30, 59, 1, 0.8);
    });
    // 胴の長毛
    layer(() => {
      ell(32, 42, 17, 17, fur(0.62, 0.3, 0));
      for (let i = 0; i < 7; i++) {
        const y = 30 + i * 4, s = Math.round(w2 * (i % 3 === 0 ? 2 : 1));
        poly([[19, y], [9 + (i > 4 ? 3 : 0) + s, y + 7], [20, y + 6]], i % 2 ? 0.75 : 0.95);
        poly([[45, y], [55 - (i > 4 ? 3 : 0) + s, y + 7], [44, y + 6]], i % 2 ? 0.3 : 0.55);
        hair(18, y + 2, 11 + (i > 4 ? 3 : 0) + s, y + 6.4, 0);
        hair(46, y + 2, 53 - (i > 4 ? 3 : 0) + s, y + 6.4, 1);
      }
      for (const [x, y] of [[20, 36], [23, 44], [42, 33], [46, 42], [18, 48], [41, 50]]) line(x, y, x - 1 + Math.round(w2), y + 6, 1, 0.8);
    });
    // 足
    for (const s of [-1, 1]) {
      layer(() => ell(32 + s * 12, 53, 8, 6, fur(0.66, 0.5 * s, 0)));
      layer(() => {
        ell(32 + s * 11, 59, 5.2, 2.7, sph(0.3, 0.9));
        for (const k of [-2, 0.4, 2.8]) hair(32 + s * 11 + k, 59.4, 32 + s * 11 + k, 61, 0);
      }, 2);
    }
    // 頭
    layer(() => {
      ell(31, 21 + br, 16, 14, fur(0.72, -0.2, br * 2));
      for (const s of [-1, 1]) {
        const fl = Math.round(w2);
        poly([[31 + s * 11, 17 + br], [31 + s * 22, 24 + br + fl], [31 + s * 14, 25 + br], [31 + s * 19, 31 + br + fl], [31 + s * 7, 32 + br]], s < 0 ? 0.95 : 0.5);
        hair(31 + s * 13, 21 + br, 31 + s * 20, 23.6 + br + fl, s < 0 ? 0 : 1);
        hair(31 + s * 12, 27 + br, 31 + s * 17, 29.6 + br + fl, s < 0 ? 0 : 1);
      }
      poly([[26, 9 + br], [30 + w * 2, 3 + br], [32, 8 + br], [37 + w * 2, 5 + br], [36, 11 + br]], 0.6);
      for (let x = 24; x <= 38; x += 3) line(x, 10 + br, x + (x - 31) / 4, 14 + br, 1, 0.8);
    });
    // 青白い顔
    layer(() => {
      ell(26.5, 21 + br, 6, 6.5, 1); ell(35.5, 21 + br, 6, 6.5, 1); ell(31, 26 + br, 7.5, 6, (x, y, u, v) => (v > 0.45 || u > 0.7 ? 0.8 : 1));
    }, 2);
    const blink = f % 48 >= 30 && f % 48 < 33;
    for (const x of [26.6, 35.6]) {
      if (blink) line(x - 1.6, 21.4 + br, x + 1.8, 21.4 + br, 0, 1);
      else { ell(x, 20.8 + br, 1.6, 2.2, 0); dot(DX(x - 0.6), DX(19.8 + br), 1); dot(DX(x - 0.6) + 1, DX(19.8 + br), 1); }
      path([[x - 2.2, 17.6 + br], [x, 16.6 + br], [x + 2.4, 17.4 + br]], 0.3, 0.4);
    }
    // 上向きの小鼻と口
    ell(29.6, 24 + br, 0.8, 0.8, 0); ell(32.6, 24 + br, 0.8, 0.8, 0);
    path([[29.4, 22.8 + br], [31.1, 22.2 + br], [32.8, 22.8 + br]], 0.3, 0);
    ell(31, 29 + br, 4.6, 2.5, 0.72);
    path([[28.4, 28.6 + br], [31, 29.6 + br], [33.6, 28.6 + br]], 0.3, 0);
    // 子猿
    layer(() => {
      ell(30, 47, 7, 8, fur(0.8, 0.15, 0));
      ell(30, 39 + br, 8, 7, fur(0.86, -0.3, br * 2));
      line(28, 33 + br, 30 + Math.round(w), 30 + br, 1, 1.2);
    });
    layer(() => ell(30, 40 + br, 5.1, 4.7, 1), 2);
    for (const x of [27.8, 32.4]) { ell(x, 39.8 + br, 1.2, 1.4, 0); dot(DX(x - 0.4), DX(39.2 + br), 1); }
    ell(30.1, 42 + br, 0.7, 0.5, 0); line(29, 43.8 + br, 31.4, 43.8 + br, 0, 0.8);
    // 抱く腕
    const arm = (lo, hi) => (x, y, k, s, X, Y) => (((X + (Y >> 1)) % 6 === 0 && Y % 8 < 5) ? (s > 0 ? 0.1 : 0.9) : clamp(lo + (hi - lo) * (s + 0.8) / 1.5, lo, hi));
    layer(() => { seg(18, 37, 18, 49, 5, 4.5, arm(0.4, 1)); seg(18, 49, 30, 52, 4.5, 3.5, arm(0.4, 1)); });
    layer(() => { seg(46, 37, 44, 46, 5, 4.5, arm(0.18, 0.8)); seg(44, 46, 34, 49, 4.5, 3.5, arm(0.18, 0.8)); });
    layer(() => { ell(31, 52, 3.4, 2.8, sph(0.35, 1)); ell(34, 49, 3.2, 2.8, sph(0.35, 1)); hair(31.4, 51.4, 33, 52.4, 0); }, 2);
    // 風
    for (let k = 0; k < 3; k++) {
      const x = 3 + ((f * 62 / 48) + k * 21) % 56, y = [8, 14, 50][k];
      post(() => over(() => {
        const pts = [];
        for (let i = 0; i < 7; i++) pts.push([x + i - 1, y + Math.sin(i * 0.8)]);
        path(pts, 0.3, 0);
      }, 1, 2));
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return golden_monkey_mono;
},
function(){
const shiromuku_mono = (() => {
  // 白無垢の花嫁衣装 1bit 12fps 48コマ
  // 1bit描画：座標は16bit版と同じ設計単位（1単位=2px）。濃度は0=黒〜1=白の規則ディザ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk(), mk()];
  const posts = [], edgeList = new Int32Array(S * S);
  let depth = 0, cur = pool[0], dox = 0, doy = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DX = x => Math.round(x * 2 + 10.5);
  function grow(x0, y0, x1, y1) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (y0 < cur.y0) cur.y0 = y0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y1 > cur.y1) cur.y1 = y1;
  }
  const ink = (v, X, Y) => (v >= 1 ? 2 : v <= 0 ? 1 : v > BAYER[((Y - doy) & 3) * 4 + ((X - dox) & 3)] ? 2 : 1);
  // 端末ピクセル直接
  function dot(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    cur.p[Y * S + X] = ink(v, X, Y);
    grow(X, Y, X, Y);
  }
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.ceil(x0 * 2 + 10.5)), xb = Math.min(S - 2, Math.floor(x1 * 2 + 10.5));
    const ya = Math.max(1, Math.ceil(y0 * 2 + 10.5)), yb = Math.min(S - 2, Math.floor(y1 * 2 + 10.5));
    if (xb < xa || yb < ya) return;
    const p = cur.p;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn((X - 10.5) / 2, (Y - 10.5) / 2, X, Y);
        if (v !== null) p[Y * S + X] = ink(v, X, Y);
      }
    }
    grow(xa, ya, xb, yb);
  }
  function rect(x, y, w, h, t) {
    const fn = typeof t === "function";
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn ? t : () => t);
  }
  const px = (x, y, t) => rect(x, y, 1, 1, t);
  function ell(cx, cy, rx, ry, t, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), fn = typeof t === "function";
    shape(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return fn ? t(x, y, u, v, d, X, Y) : t;
    });
  }
  // 球面の濃度（左上光源）
  const sph = (lo, hi) => (x, y, u, v, d) => lo + (hi - lo) * clamp((-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d) + 0.55) / 1.5, 0, 1);
  // 円筒の濃度（sは断面方向 -1..1、+が光側）
  const cyl = (lo, hi) => (x, y, k, s) => lo + (hi - lo) * clamp((s + 0.75) / 1.45, 0, 1);
  const lin = (lo, hi, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    return (x, y) => lo + (hi - lo) * clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
  };
  function seg(x0, y0, x1, y1, r0, r1, t) {
    const R = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, L = Math.sqrt(L2);
    let nx = -ay / L, ny = ax / L;
    if (nx * -0.5 + ny * -0.85 < 0) { nx = -nx; ny = -ny; }
    const fn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x - x0 - k * ax, dy = y - y0 - k * ay, r = r0 + (r1 - r0) * k + 0.3;
      if (dx * dx + dy * dy > r * r) return null;
      return fn ? t(x, y, k, (dx * nx + dy * ny) / r, X, Y) : t;
    });
  }
  // w は設計単位の線幅
  const line = (x0, y0, x1, y1, t, w) => { const r = (w || 1) / 2 - 0.3; seg(x0, y0, x1, y1, r, r, t); };
  function path(pts, r, t) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  // 1px の細線
  function hair(x0, y0, x1, y1, v) {
    const ax = x0 * 2 + 10.5, ay = y0 * 2 + 10.5, bx = x1 * 2 + 10.5, by = y1 * 2 + 10.5;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) dot(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), v);
  }
  function poly(q, t) {
    let y0 = 1e9, y1 = -1e9;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    const ya = Math.max(1, Math.ceil(y0 * 2 + 10.5)), yb = Math.min(S - 2, Math.floor(y1 * 2 + 10.5));
    const fn = typeof t === "function", p = cur.p, xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - 10.5) / 2, ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * 2 + 10.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * 2 + 10.5));
        for (let X = xa; X <= xb; X++) {
          const v = fn ? t((X - 10.5) / 2, y, X, Y) : t;
          if (v !== null) p[Y * S + X] = ink(v, X, Y);
        }
        if (xb >= xa) grow(xa, Y, xb, Y);
      }
    }
  }
  function stamp(x, y, rows, t) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, t);
    });
  }
  const DISC = [1, 2, 3].map(w => {
    const o = [];
    for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) if ((i || j) && i * i + j * j <= w * w + 1) o.push([i, j]);
    return o;
  });
  // src の縁の周りに線を置く（all=false なら既に絵がある所だけ）
  function edge(src, dst, w, col, all) {
    if (src.x1 < 0) return;
    const s = src.p, d = dst.p, o = DISC[w - 1];
    let n = 0;
    for (let y = src.y0; y <= src.y1; y++) {
      for (let x = src.x0; x <= src.x1; x++) {
        const i = y * S + x;
        if (s[i] && (!s[i - 1] || !s[i + 1] || !s[i - S] || !s[i + S])) edgeList[n++] = i;
      }
    }
    const same = src === dst;
    for (let m = 0; m < n; m++) {
      const i = edgeList[m], x = i % S, y = (i / S) | 0;
      for (let k = 0; k < o.length; k++) {
        const X = x + o[k][0], Y = y + o[k][1];
        if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
        const j = Y * S + X;
        if (same ? !d[j] : !s[j] && (all || d[j])) d[j] = col;
      }
    }
    if (all) {
      if (src.x0 - w < dst.x0) dst.x0 = Math.max(1, src.x0 - w);
      if (src.y0 - w < dst.y0) dst.y0 = Math.max(1, src.y0 - w);
      if (src.x1 + w > dst.x1) dst.x1 = Math.min(S - 2, src.x1 + w);
      if (src.y1 + w > dst.y1) dst.y1 = Math.min(S - 2, src.y1 + w);
    }
  }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // 別レイヤーに描き、境目に輪郭線を引いて重ねる
  function layer(fn, w, col, all) {
    const base = cur, top = pool[++depth];
    cur = top;
    fn();
    cur = base;
    depth--;
    if (w !== 0) edge(top, base, w || 2, col || 1, all);
    if (top.x1 >= 0) {
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) { const i = y * S + x; if (top.p[i]) base.p[i] = top.p[i]; }
      }
      grow(top.x0, top.y0, top.x1, top.y1);
    }
    wipe(top);
  }
  // 背景の上にも輪郭を付けて浮かせる（col=2 は白ふち）
  const over = (fn, w, col) => layer(fn, w || 2, col || 1, true);
  const post = fn => posts.push(fn);
  // きらめき（r は設計単位の半径）
  function sparkle(x, y, r) {
    if (r <= 0) return;
    post(() => over(() => {
      const X = DX(x), Y = DX(y), L = Math.round(r * 2);
      for (let j = -L; j <= L; j++) {
        for (let i = -L; i <= L; i++) {
          const a = Math.abs(i), b = Math.abs(j);
          if (a + b <= L && Math.min(a, b) <= (Math.max(a, b) < L * 0.5 ? 1 : 0)) dot(X + i, Y + j, 1);
        }
      }
    }, 2));
  }
  function render(frame) {
    const f = ((frame % N) + N) % N;
    wipe(pool[0]);
    cur = pool[0]; depth = 0; dox = 0; doy = 0;
    posts.length = 0;
    scene(f, f * TAU / N);
    edge(cur, cur, 3, 1, true);
    if (cur.x1 >= 0) grow(Math.max(1, cur.x0 - 3), Math.max(1, cur.y0 - 3), Math.min(S - 2, cur.x1 + 3), Math.min(S - 2, cur.y1 + 3));
    dox = 0; doy = 0;
    for (const fn of posts) fn();
    const p = cur.p;
    for (let i = 0; i < out.length; i++) out[i] = p[i] === 2 ? WHITE : p[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    // 飾り台
    layer(() => { rect(5, 60, 58, 4, (x, y) => (y < 60.8 ? 1 : (x + y) % 4 < 1.4 ? 0.1 : 0.45)); });
    // 打掛の裾と身頃
    const silk = (x, y) => clamp(1.22 - Math.max(0, x - 30) * 0.012 - Math.max(0, y - 42) * 0.006, 0.82, 1);
    layer(() => {
      poly([[24, 27], [44, 27], [47, 40], [52, 52], [61, 58], [56, 61], [12, 61], [7, 58], [16, 52], [21, 40]], silk);
      path([[24, 42], [21, 50], [17, 58]], 0.3, 0); path([[44, 42], [47, 50], [51, 58]], 0.3, 0);
      hair(28, 48, 24, 60, 0.3); hair(41, 48, 45, 60, 0.3);
    });
    // 袖
    for (const s of [-1, 1]) {
      layer(() => {
        poly([[34 + s * 9, 27], [34 + s * 16, 31], [34 + s * 23, 47], [34 + s * 23, 52], [34 + s * 20, 54], [34 + s * 11, 52], [34 + s * 10, 38]],
          s < 0 ? lin(1.15, 0.9, 12, 34, 24, 52) : lin(0.97, 0.74, 44, 34, 58, 52));
        path([[34 + s * 13, 32], [34 + s * 16, 40], [34 + s * 18, 49]], 0.3, 0);
        path([[34 + s * 11, 51.6], [34 + s * 20, 53.4], [34 + s * 23, 51.4]], 0.7, 0.15);
      });
    }
    // 裾の赤い差し色
    layer(() => poly([[7, 58], [12, 57], [22, 60], [46, 60], [56, 57], [61, 58], [58, 61], [10, 61]], lin(0.34, 0.06, 7, 58, 61, 60)), 2);
    // 襟と帯
    layer(() => poly([[27, 27], [34, 40], [41, 27], [38, 27], [34, 34], [30, 27]], 0.14), 2);
    line(28.6, 27.4, 34, 37, 1, 0.8); path([[31, 27], [34, 32], [37, 27]], 0.4, 0);
    line(34, 41, 29, 60, 0, 0.8); line(34, 41, 39, 60, 0, 0.8);
    layer(() => rect(33.4, 43, 2.4, 17, 0.18), 1);
    layer(() => {
      rect(25, 40, 19, 5, (x, y, X, Y) => ((X + Y) % 6 === 0 || (X - Y + 600) % 6 === 0 ? 0.35 : 1));
      line(25, 42.2, 43.6, 42.2, 0, 1);
    }, 2);
    // 筥迫
    layer(() => { rect(36, 33, 5, 6, 0.2); line(36, 34.4, 40, 34.4, 1, 1); ell(38, 36.6, 1, 1, 1); }, 2);
    // 末広
    layer(() => { poly([[31, 46], [37, 46], [36, 53.4], [32, 53.4]], lin(1.1, 0.55, 31, 46, 37, 52)); line(34, 46, 34, 53, 0, 0.8); }, 2);
    // 綿帽子
    const cap = (x, y) => clamp(1.2 - Math.max(0, x - 36) * 0.028 - Math.max(0, y - 18) * 0.012, 0.66, 1);
    layer(() => {
      ell(34, 17, 17, 13, cap);
      poly([[18, 17], [50, 17], [48, 27], [42, 30], [26, 30], [20, 27]], cap);
    });
    layer(() => { ell(34, 21.5, 11.2, 8.7, 0.4); ell(34, 22, 9.6, 8, 0.12); }, 2);
    layer(() => {
      ell(27.8, 21.4, 2.6, 6, 0); ell(40.2, 21.4, 2.6, 6, 0);
      ell(34, 22.5, 6.6, 7.1, 1);
      poly([[30, 27], [38, 27], [37, 31], [31, 31]], 1);
    }, 1);
    // おちょぼ口と伏し目
    ell(34, 26.2, 1.3, 0.8, 0);
    path([[30, 22.6], [31.4, 23.2], [32.6, 22.6]], 0.3, 0); path([[35.4, 22.6], [36.6, 23.2], [38, 22.6]], 0.3, 0);
    // 髪飾り
    for (const [x, y] of [[25.4, 22], [42.6, 22]]) {
      over(() => { for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - TAU / 4; ell(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, 1.1, 1.1, 1); } }, 2);
      dot(DX(x), DX(y), 0); dot(DX(x) + 1, DX(y), 0);
    }
    for (const x of [25.4, 42.6]) { const d = Math.round(Math.sin(ph * 2 + x)); over(() => { line(x, 24.4, x + d, 26.8, 1, 1); ell(x + d, 27.4, 0.9, 0.9, 1); }, 1); }
    layer(() => poly([[20, 17], [23, 12], [34, 9], [45, 12], [48, 17], [44, 22], [39, 20], [34, 19], [29, 20], [24, 22]], (x, y) => clamp(1.25 - Math.max(0, x - 38) * 0.03 - Math.max(0, y - 16) * 0.02, 0.8, 1)), 2);
    path([[21, 24], [23, 26.4], [25.4, 28.4]], 0.3, 0); path([[47, 24], [45, 26.4], [42.6, 28.4]], 0.3, 0);
    // 織り柄（順に光る）
    const motifs = [[14, 47], [50, 47], [20, 55], [46, 55], [28, 54], [40, 50], [56, 57], [13, 55]];
    const order = [0, 4, 2, 6, 1, 5, 3, 7];
    motifs.forEach(([x, y], i) => {
      const on = Math.floor(f / 6) === order[i];
      for (const r of [2.4, 0.9]) {
        const q = [[x - r, y], [x, y - r], [x + r, y], [x, y + r], [x - r, y]];
        for (let k = 0; k < 4; k++) hair(q[k][0], q[k][1], q[k + 1][0], q[k + 1][1], on ? 0 : 0.45);
      }
      if (on) sparkle(x, y, f % 6 < 3 ? 3 : 4.5);
    });
    const fl = f % 24;
    if (fl < 8) sparkle(55, 10, fl < 4 ? 3.5 : 2);
    // 舞う紅い花びら
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 48) / 48;
      const x = [8, 60, 11, 57][k] + Math.round(2 * Math.sin(ph * 2 + k)), y = 5 + t * 34 + k * 3;
      post(() => over(() => ell(x, y, 1.6, 1, 0.12, 0.6 + k), 1, 2));
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return shiromuku_mono;
},
function(){
const lobster_roll_mono = (() => {
  // ロブスターロール（1bit 12fps 48コマ）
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
    const bun = (x, y, nx, ny) => clamp(0.82 - nx * 0.18 - ny * 0.3) - (rnd(x * 1.7, y * 1.7) > 0.93 ? 0.3 : 0);
    // 奥のパン
    part(() => {
      ell(12, 34, 8, 9, bun);
      ell(56, 30, 8, 9, bun);
      poly([[11, 26], [56, 21], [58, 38], [10, 44]], (x, y) => (y < 30 - (x - 13) * 0.11 ? 0.94 : 0.62));
      line(14, 27, 54, 22, W, 3);
    });
    // 海老の身
    const meat = [[16, 33, 7, 6], [28, 27, 8, 7], [41, 25, 8, 7], [53, 28, 7, 6], [21, 37, 7, 6], [34, 33, 8, 7], [47, 33, 8, 7], [56, 34, 5, 5], [34, 21, 6, 5]];
    meat.forEach((m, i) => {
      const b = Math.max(0, Math.sin(p * 2 - i * 0.9)) * 2;
      part(() => {
        const cx = m[0], cy = m[1] - b;
        ell(cx, cy, m[2], m[3], (x, y, nx, ny) => {
          const s = i % 2 ? nx - ny * 0.6 : -ny - nx * 0.5;
          const stripe = mod(s * 2.3 + 0.35, 1.25);
          if (s > -0.15 && stripe < 0.5) return nx + ny > 0.55 ? 0.08 : 0.24;
          return nx + ny > 0.7 ? 0.7 : 1;
        });
        line(cx - 3.6, cy - 2.6, cx - 1.6, cy - 4, W, 2);
      });
    });
    // 手前のパン
    part(() => {
      ell(11, 46, 7, 10, bun);
      ell(57, 42, 7, 10, bun);
      poly([[10, 37], [20, 40], [34, 38], [48, 35], [58, 33], [60, 51], [54, 53], [12, 57]], (x, y) => {
        const top = 38 - (x - 34) * 0.1, d = y - top;
        if (d < 3) return 0.97;
        if (y > 53 - (x - 12) * 0.1) return 0.45;
        return 0.82;
      });
      // 焼き目の面
      part(() => {
        poly([[13, 44], [55, 39], [57, 47], [53, 49], [14, 53], [11, 49]], (x, y) => {
          const v = Math.sin(x * 0.55) + Math.sin(x * 0.23 + y * 0.8);
          return v > 0.9 ? 0.14 : v > -0.2 ? 0.36 : 0.62;
        });
      }, 1);
    });
    // 刻み葉
    [[18, 29], [26, 22], [31, 28], [39, 19], [44, 27], [50, 23], [57, 30], [23, 34], [41, 33], [34, 17], [52, 34], [15, 36]].forEach((c, i) => {
      const b = Math.max(0, Math.sin(p * 2 - (i % 9) * 0.9)) * 2;
      const x = c[0], y = c[1] - b, d = i % 2 ? 1 : -1;
      part(() => {
        seg(x - 1.3, y + d * 0.8, x + 1.5, y - d * 0.8, 1.15, 0.6, 0.06);
        line(x - 1, y + d * 0.55, x + 1, y - d * 0.55, W, 1.4);
      }, 1);
    });
    // バターの照り
    const gx = 14 + t * 46 / N;
    line(gx, 41.4 - (gx - 14) * 0.1, gx + 3.4, 40.4 - (gx - 14) * 0.1, W, 4);
    if (t % 24 < 8) spark(29, 22, t % 24 < 4 ? 2.6 : 1.4);
    if ((t + 12) % 24 < 8) spark(51, 27, 1.6);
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
return lobster_roll_mono;
},
function(){
const peacock_chair_mono = (() => {
  // 籐のピーコックチェア（1bit 12fps 48コマ）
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
    const sweep = t * 110 / N - 10;
    const lit = (x, y) => Math.abs(x + y * 0.6 - sweep) < 5;
    // 孔雀の尾の背もたれ
    part(() => {
      for (let i = 0; i < 17; i++) {
        const a = Math.PI * (0.83 + i * 1.34 / 16);
        const cx = 34 + Math.cos(a) * 25, cy = 28 + Math.sin(a) * 22;
        part(() => {
          ell(cx, cy, 4.2, 4.2, (x, y, nx, ny) => {
            const d = Math.sqrt(nx * nx + ny * ny);
            if (d > 0.66) return lit(x, y) ? 1 : clamp(0.85 - (nx + ny) * 0.25);
            return d < 0.3 ? (lit(x, y) ? 1 : 0.75) : 0.04;
          });
        }, 1);
      }
      ell(34, 28, 25, 22, (x, y) => {
        const dx = x - 34, dy = y - 46;
        const ang = Math.atan2(dy, dx), r = Math.sqrt(dx * dx + dy * dy);
        const u = mod(ang * 13 / Math.PI, 1), ring = mod(r / 7, 1);
        const on = lit(x, y);
        if (u < 0.22) return on ? 1 : 0.86;
        if (ring < 0.16) return on ? 1 : 0.8;
        const weave = mod(x + y, 3.2) < 0.8 || mod(x - y, 3.2) < 0.8;
        if (weave) return on ? 1 : 0.55;
        return on ? 0.3 : 0.02;
      });
    });
    // 中央の飾り枠
    part(() => {
      ell(34, 30, 13, 15, (x, y, nx, ny) => {
        const d = nx * nx + ny * ny;
        if (d > 0.62) return lit(x, y) ? 1 : nx + ny < 0 ? 0.97 : 0.7;
        if (d > 0.5) return B;
        if (mod(y, 3) < 1) return lit(x, y) ? 1 : 0.9;
        const w = mod(x + Math.floor(y / 3) * 3, 6);
        return w < 0.8 ? B : lit(x, y) ? 0.85 : w < 3.4 ? 0.55 : 0.3;
      });
    });
    // 脚の台座
    part(() => {
      poly([[21, 48], [47, 48], [42, 54], [41, 56], [48, 62], [20, 62], [27, 56], [26, 54]], (x, y) => {
        const c = mod(x + y, 4) < 1 || mod(x - y, 4) < 1;
        const base = lit(x, y) ? 1 : clamp(0.92 - (x - 26) * 0.028);
        return c ? base * 0.35 : base;
      });
      part(() => { rect(24, 54, 21, 2, (x) => (x < 34 ? 1 : 0.65)); }, 1);
      part(() => { rect(20, 61, 29, 2, (x) => (x < 34 ? 0.95 : 0.55)); }, 1);
    });
    // 肘掛け
    part(() => {
      seg(12, 40, 19, 47, 2.4, 2.4, (x, y) => (mod(x + y, 2.6) < 0.8 ? 0.35 : 0.95));
      seg(56, 40, 49, 47, 2.4, 2.4, (x, y) => (mod(x - y, 2.6) < 0.8 ? 0.15 : 0.7));
    });
    // 座面とクッション
    part(() => {
      ell(34, 47, 19, 5, (x, y, nx, ny) => (mod(x, 3) < 0.8 ? 0.2 : clamp(0.85 - nx * 0.2 - ny * 0.25)));
    });
    part(() => {
      ell(34, 44, 14, 4.2, [0.08, 0.55]);
      line(24, 43, 31, 41.6, W, 3);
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
return peacock_chair_mono;
},
function(){
const ad_balloon_mono = (() => {
  // アドバルーン（1bit 12fps 48コマ）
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
    const sw = 3 * Math.sin(p);
    const by = 17 + Math.sin(p * 2);
    // 屋上の台
    part(() => {
      rect(9, 55, 50, 8, (x, y) => (x < 14 ? 0.95 : x > 52 ? 0.3 : y < 56.4 ? 0.4 : 0.68));
      part(() => { rect(7, 52, 54, 3, (x, y) => (y < 53.6 ? 1 : 0.72)); }, 1);
      for (let x = 15; x < 52; x += 9) {
        part(() => { rect(x, 57, 5, 4, (lx, ly) => (ly < 57.6 || Math.abs(lx - ly + 57 - x - 1) < 0.5 ? W : 0.08)); }, 1);
      }
    });
    for (let x = 9; x <= 59; x += 6.25) line(x, 47.5, x, 51.5, W, 2);
    line(9, 48, 59, 48, W, 2);
    part(() => { rect(30, 48, 9, 4, (x, y) => (y < 49 ? 0.9 : 0.4)); });
    // 綱
    part(() => {
      line(34 + sw - 12, by + 8, 25, 49, W, 1.6);
      line(34 + sw + 12, by + 8, 43, 49, W, 1.6);
      line(34 + sw, by + 14, 34, 49, W, 1.6);
    }, 1);
    // 垂れ幕
    part(() => {
      shape(20, by + 16.5, 48, by + 33.5, (x, y) => {
        const v = y - by - 17;
        const c = 34 + sw * (1 - v / 22) + Math.sin(p * 2 - v * 0.45) * (0.6 + v * 0.09);
        const d = x - c;
        if (Math.abs(d) > 6.5) return null;
        const sh = Math.cos(p * 2 - v * 0.45);
        if (Math.abs(d) > 4.2) return sh > 0 ? 0.3 : 0.12;
        if (Math.abs(d) > 3.4) return B;
        return sh > 0.4 ? 1 : sh > -0.4 ? 0.93 : 0.66;
      });
      for (const v of [0, 16]) {
        const c = 34 + sw * (1 - v / 22) + Math.sin(p * 2 - v * 0.45) * (0.6 + v * 0.09);
        part(() => { line(c - 7, by + 17 + v, c + 7, by + 17 + v, 0.75, 4); }, 1);
      }
    });
    // 気球
    part(() => {
      ell(34 + sw, by + 13, 4, 3, [0.1, 0.6]);
      part(() => {
        ell(34 + sw, by, 15, 14, (x, y, nx, ny) => {
          const u = Math.asin(clamp(nx / Math.sqrt(Math.max(0.05, 1 - ny * ny)), -1, 1));
          const k = (u / Math.PI + 0.5) * 5, stripe = Math.floor(k) % 2;
          const v = clamp(-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.3);
          if (mod(k, 1) < 0.08) return B;
          return stripe ? 0.55 + v * 0.55 : v * 0.42;
        });
      });
      seg(25.5 + sw, by - 4, 29.5 + sw, by - 9, 1.2, 2, W);
      ell(24.5 + sw, by - 0.5, 0.9, 0.9, W);
    });
    // 風の筋
    const wx = (t * 2) % 48;
    if (wx < 24) seg(5 + wx / 3, 22, 13 + wx / 3, 21.5, 0.25, 0.7, W);
    if (wx >= 20) seg(48 + (wx - 20) / 3, 37, 55 + (wx - 20) / 3, 36.5, 0.25, 0.7, W);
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
return ad_balloon_mono;
},
function(){
const snowy_onsen_town_mono = (() => {
  // 雪の温泉街の夕べ（1bit 12fps 48コマ）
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
    // 夕空
    rect(5, 5, 58, 58, (x, y) => clamp(0.02 + (y - 8) * 0.024, 0.02, 0.66));
    // 雪山
    poly([[4, 33], [16, 20], [24, 27], [36, 14], [49, 28], [55, 23], [63, 31], [63, 38], [4, 38]], (x, y) => (mod(x + y * 1.4, 4) < 0.7 ? 0.02 : 0.22));
    line(5, 32, 16, 20, W, 2); line(24, 27, 36, 14, W, 2); line(49, 28, 55, 23, W, 2);
    poly([[16, 20], [21, 26], [17, 25], [14, 27], [11, 26]], 0.97);
    poly([[36, 14], [43, 22], [39, 21], [36, 25], [33, 21], [28, 23]], (x) => (x < 37 ? 1 : 0.7));
    // 川
    rect(5, 38, 58, 25, (x, y) => {
      const w = Math.sin(y * 1.9 + Math.sin(x * 0.4) * 1.5 + x * 0.12 - p * 2);
      return w > 0.86 ? 0.75 : y < 46 ? 0.16 : 0.03;
    });
    // 灯りの映り込み
    for (let y = 46; y < 61; y += 2) {
      const o = Math.sin(p * 2 + y * 0.8) * 1.3;
      line(24.5 + o, y, 29 + o, y, W, 2); line(40.5 - o, y, 43.5 - o, y, W, 2);
    }
    // 両岸の宿
    const house = (x, y, w, h, flip) => {
      part(() => {
        rect(x, y, w, h, (lx, ly) => {
          const side = flip ? lx < x + 2.5 : lx > x + w - 3.5;
          if (side) return 0.04;
          return mod(lx, 2.6) < 0.6 ? 0.02 : 0.3;
        });
        for (let k = x + 2; k < x + w - 4; k += 6) {
          const flick = (t + k) % 24 < 3 ? 0.78 : 1;
          const win = (wy) => {
            part(() => { rect(k, wy, 4, 4, (lx, ly) => (Math.abs(lx - k - 1.5) < 0.3 || Math.abs(ly - wy - 1.5) < 0.3 ? B : flick)); }, 1);
          };
          win(y + 3);
          if (h > 14) win(y + 11);
        }
        line(x, y + 8.6, x + w - 1, y + 8.6, 0.7, 3);
      });
      part(() => {
        poly([[x - 3, y + 1.5], [x + 3, y - 6], [x + w - 4, y - 6], [x + w + 2, y + 1.5]], (lx, ly) => (ly > y - 0.6 ? 0.6 : lx > x + w - 5 ? 0.82 : 1));
        line(x - 2, y + 2, x + w + 1, y + 2, B, 3);
      });
    };
    house(5, 30, 16, 18, false);
    house(48, 28, 15, 20, true);
    house(22, 30, 10, 10, false);
    // 雪の岸
    part(() => {
      poly([[4, 48], [14, 47], [23, 50], [18, 55], [12, 63], [4, 63]], (x, y) => clamp(1.06 - (y - 48) * 0.022));
      poly([[63, 47], [52, 47], [45, 50], [50, 55], [56, 63], [63, 63]], (x, y) => clamp(0.95 - (y - 48) * 0.025));
    });
    // 赤い橋
    part(() => {
      const top = x => 42 + Math.pow((x - 34) / 17, 2) * 6;
      shape(15.5, 36, 52.5, 52, (x, y) => {
        const d = y - top(x);
        if (d >= -0.5 && d < 0.6) return 0.95;
        if (d >= 0.6 && d < 2.8) return 0.34;
        if (d >= -5.5 && d < -4.2) return 0.85;
        if (d >= -4.2 && d < -0.5 && mod(x - 16, 6) < 1.1) return 0.55;
        return null;
      });
      for (let x = 22; x <= 46; x += 12) part(() => { ell(x + 0.5, top(x) - 6.5, 1.3, 1.6, W); }, 1);
      part(() => { rect(19, 49, 3, 6, 0.42); rect(47, 49, 3, 6, 0.3); });
    });
    // 街灯
    part(() => { line(10, 51, 10, 58, W, 2); rect(9, 48, 3, 4, W); line(8, 47.5, 12, 47.5, 0.6, 3); });
    // 湯煙
    [[30, 52, 0], [39, 56, 16], [56, 27, 32], [13, 28, 8]].forEach(s => {
      const k = (t + s[2]) % N;
      const y = s[1] - k * 14 / N, x = s[0] + Math.sin(k * Math.PI * 4 / N) * 2;
      const r = 1.4 + k * 2.4 / N, tone = k < N * 0.45 ? 0.96 : 0.66;
      if (k < N * 0.8) part(() => {
        ell(x, y, r + 0.6, r, tone);
        ell(x + 2, y - 2, r * 0.8, r * 0.7, tone);
      }, 1);
    });
    // 降る雪
    for (let i = 0; i < 30; i++) {
      const x = 6 + (i * 23) % 56, y = 6 + ((i * 37) + t * (i % 3 === 0 ? 2 : 1) * 56 / N) % 56;
      const xx = clamp(x + Math.sin(p * 2 + i), 6, 61);
      const r = i % 5 === 0 ? 1.05 : 0.65;
      part(() => { ell(xx, y, r, r, W); }, 1);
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
return snowy_onsen_town_mono;
},
function(){
const antlion_pit_mono = (() => {
  // 蟻地獄のくぼみ（1bit 12fps 48コマ）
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
    // 砂地
    part(() => {
      ell(34, 42, 29, 18, (x, y, nx) => (rnd(x * 1.6, y * 1.6) > 0.8 ? B : 0.3 - nx * 0.12));
      part(() => {
        ell(34, 37, 29, 18, (x, y, nx, ny) => {
          const n = rnd(x * 1.9, y * 1.9);
          if (n > 0.95) return B;
          if (ny > 0.7) return 0.7;
          return 0.9 - nx * 0.08;
        });
      }, 1);
    });
    // すり鉢
    ell(34, 36, 23, 14, (x, y, nx, ny) => {
      const d = Math.sqrt(nx * nx + ny * ny);
      if (d > 0.93) return ny > 0 ? 1 : 0.35;
      let v = (d - 0.18) * 1.05 + nx * 0.18 + ny * 0.34 - (ny < 0 ? 0.08 : 0);
      if (rnd(x * 2.1, y * 2.1) > 0.9) v += 0.22;
      return clamp(v);
    });
    // 流れる砂
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI * 2 / 16 + (i % 3) * 0.17;
      const k = ((t * 2 + i * 13) % N) / N;
      const r0 = 1 - Math.min(0.92, k * 0.8), r1 = 1 - Math.min(0.92, k * 0.8 + 0.12);
      line(34 + Math.cos(a) * 22 * r0, 36 + Math.sin(a) * 13 * r0 + (1 - r0) * 3,
        34 + Math.cos(a) * 22 * r1, 36 + Math.sin(a) * 13 * r1 + (1 - r1) * 3, W, 2);
    }
    // 顎
    const open = 0.5 + 0.5 * Math.sin(p * 2);
    const rise = Math.max(0, Math.sin(p)) * 3;
    const jaw = s => {
      part(() => {
        const bx = 34 + s * 4, by = 40 - rise;
        const mx = 34 + s * (8 + open * 4), my = 32 - rise;
        const tx = 34 + s * (1 + open * 8), ty = 22 - rise + open * 2;
        const col = (x, y, u, v) => (v * s > 0.15 ? 1 : 0.42);
        seg(bx, by, mx, my, 2.9, 2.3, col);
        seg(mx, my, tx, ty, 2.3, 0.6, col);
        seg(mx, my, mx - s * 5, my - 2, 1.2, 0.5, 0.85);
      });
    };
    jaw(-1); jaw(1);
    part(() => {
      ell(34, 41 - rise, 8, 4.5, [0.12, 0.85]);
      for (const x of [31, 37]) {
        part(() => { ell(x, 38.6 - rise, 1.7, 1.7, B); ell(x - 0.5, 38 - rise, 0.6, 0.6, W); }, 1);
      }
      line(34, 41.5 - rise, 34, 45 - rise, B, 2);
    });
    // 手前にかかる砂
    part(() => {
      ell(34, 45, 10, 3.2, (x, y) => (y >= 43.2 + Math.sin(x * 0.9) * 0.6 - (rise > 1 ? 0 : 1) ? (rnd(x * 2, y * 2) > 0.7 ? 0.35 : 0.82) : null));
    }, 1);
    // こぼれた小石
    part(() => { ell(12, 46, 3, 2.2, [0.15, 0.95]); });
    part(() => { ell(55, 30, 2.6, 2, [0.15, 0.95]); });
    part(() => { ell(51, 50, 2.2, 1.7, [0.2, 1]); });
    const k = (t * 2) % N;
    part(() => { ell(18 + k / 6, 24 + k / 5, 0.9, 0.9, W); ell(52 - k / 7, 26 + k / 6, 0.9, 0.9, W); }, 1);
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
return antlion_pit_mono;
}
]);
