window.pixelBatch("4551-mono",[
function(){
const zither_mono = (() => {
  // ツィター 1bit 12fps 48コマ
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

  function note(x, y, double) {
    post(() => over(() => {
      if (double) {
        ell(x + 0.6, y + 4, 1.6, 1.2, 0, -0.4); ell(x + 5.6, y + 3.4, 1.6, 1.2, 0, -0.4);
        line(x + 1.8, y + 4, x + 1.8, y - 2, 0, 1); line(x + 6.8, y + 3.4, x + 6.8, y - 2.6, 0, 1);
        line(x + 1.8, y - 2, x + 6.8, y - 2.6, 0, 1.8);
      } else {
        ell(x + 0.8, y + 4, 1.9, 1.4, 0, -0.4);
        line(x + 2.2, y + 4, x + 2.2, y - 2.4, 0, 1);
        path([[x + 2.2, y - 2.4], [x + 4.6, y - 0.4], [x + 4, y + 1.4]], 0.3, 0);
      }
    }, 2, 2));
  }
  function scene(f, ph) {
    const body = [[4, 27], [30, 24], [40, 25], [47, 29], [56, 32], [63, 34], [63, 61], [4, 61]];
    // 側板
    poly(body.map(p => [p[0], p[1] + 4]), (x, y, X, Y) => (y > 63 ? 0.12 : (X + (Y >> 1)) % 9 === 0 ? 0.5 : 0.2));
    layer(() => {
      poly(body, (x, y) => {
        const gloss = x + (y - 24) * 0.9;
        if (y > 57) return 0.62;
        return gloss > 40 && gloss < 47 ? 1 : 0.9 - (x - 4) * 0.0022;
      });
      for (const [x, y, l] of [[13, 29.6, 14], [34, 28.4, 10], [44, 30.6, 12], [33, 58.6, 16], [12, 59, 9], [38, 33.6, 14], [40, 51.6, 12]]) hair(x, y, x + l, y + 0.6, 0);
      line(5, 28.2, 30, 25.4, 1, 1.2); line(30, 25.4, 40, 26.4, 1, 1.2);
    });
    // 響き穴
    layer(() => {
      ell(24, 43, 10.5, 10.5, 0);
      ell(24, 43, 9.4, 9.4, sph(0.6, 1));
      for (let k = 0; k < 16; k++) ell(24 + 8 * Math.cos(k * TAU / 16), 43 + 8 * Math.sin(k * TAU / 16), 0.8, 0.8, 0);
      ell(24, 43, 6.8, 6.8, 0);
      ell(24, 43, 5.8, 5.8, (x, y, u, v) => (v > 0.45 && u > 0 ? 0.18 : 0));
    }, 0);
    // 左の駒と右の曲がり駒
    layer(() => { rect(8, 30, 3, 28, 0.1); line(8.2, 31, 8.2, 56, 1, 0.8); });
    layer(() => { seg(52, 33, 55, 58, 1.4, 1.4, cyl(0, 0.75)); });
    // 弦
    const hit = Math.floor(f / 4) % 9;
    for (let k = 0; k < 9; k++) {
      const y = 32 + k * 3;
      if (k !== hit) {
        const Y = DX(y);
        for (let X = DX(10); X <= DX(60); X++) { dot(X, Y, 0); dot(X, Y - 1, k % 3 === 2 ? 0 : 1); }
      } else {
        layer(() => {
          let prev = [10, y];
          for (let x = 12; x <= 60; x += 2) {
            const amp = Math.sin((x - 10) / 50 * Math.PI) * (f % 2 ? -1.8 : 1.8) * (f % 4 < 2 ? 1 : 0.65);
            const q = [x, y + amp];
            line(prev[0], prev[1], q[0], q[1], 1, 1.4);
            prev = q;
          }
        }, 1);
        for (let x = 16; x <= 54; x += 4) {
          const amp = Math.sin((x - 10) / 50 * Math.PI) * (f % 2 ? 1.6 : -1.6);
          dot(DX(x), DX(y + amp), 0); dot(DX(x) + 1, DX(y + amp), 0);
        }
      }
      for (const x of [9.5, 59.5]) { layer(() => ell(x, y, 1, 1, 1), 1); dot(DX(x), DX(y), 0); }
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      note([17, 33, 49][k] + Math.round(3 * Math.sin(t * TAU)), Math.round(21 - t * 15), k === 1);
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return zither_mono;
},
function(){
const popup_book_mono = (() => {
  // 飛び出す絵本 1bit 12fps 48コマ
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
    let s = 1, turn = -1;
    if (f >= 26 && f < 32) s = 1 - (f - 25) / 6 * 0.92;
    else if (f >= 32 && f < 38) { s = 0.08; turn = (f - 32) / 5; }
    else if (f >= 38 && f < 46) s = [0.2, 0.4, 0.62, 0.84, 1.01, 1.04, 1.03, 1.01][f - 38];
    const bob = f < 26 ? Math.sin(f / 26 * TAU * 2) : 0;
    // 表紙と頁
    poly([[9, 46], [58, 46], [65.5, 62.5], [1.5, 62.5]], (x, y, X, Y) => (y > 60.8 ? 0 : (X + Y) % 6 === 0 ? 0.6 : 0.18));
    layer(() => poly([[10, 45], [33, 47], [33, 59], [4, 58]], lin(1.05, 0.68, 14, 45, 31, 62)), 2);
    layer(() => poly([[34, 47], [57, 45], [63, 58], [34, 59]], lin(0.68, 1.05, 34, 55, 56, 50)), 2);
    hair(4.5, 59.5, 32.5, 60.5, 1); hair(34.5, 60.5, 62.5, 59.5, 1);
    for (let i = 0; i < 3; i++) {
      hair(9 + i, 50 + i * 3, 28, 51 + i * 3, 0.3);
      hair(39, 51 + i * 3, 57 - i, 50 + i * 3, 0.3);
    }
    const B = 51, Y = v => B - v * s;
    // 城
    layer(() => {
      const brick = (x, y, X, Yp) => {
        const row = Math.floor((B - y) / 3);
        if ((B - y) % 3 < 0.5 || (x + (row & 1) * 2.5) % 5 < 0.5) return 0.45;
        return x > 40 ? 0.75 : 0.95;
      };
      rect(23, Y(22), 22, B - Y(22) + 1, brick);
      for (let x = 23; x < 45; x += 5) rect(x, Y(25), 3, Y(22) - Y(25), 1);
    });
    for (const [tx, h] of [[17, 27], [44, 27], [29, 34]]) {
      const w = tx === 29 ? 10 : 7;
      layer(() => {
        rect(tx, Y(h), w, B - Y(h) + 1, (x, y) => {
          const u = (x - tx + 0.5) / w;
          if (u > 0.68) return 0.55;
          return (B - y) % 6 < 0.5 ? 0.55 : u < 0.2 ? 1 : 0.9;
        });
      });
      layer(() => {
        poly([[tx - 2, Y(h)], [tx + w / 2, Y(h + 11 + bob)], [tx + w + 1, Y(h)]], (x, y, X, Yp) => {
          const left = x < tx + w / 2 - 1;
          return (Yp + (left ? X : -X)) % 6 < 2 ? (left ? 0.8 : 0.35) : (left ? 0.25 : 0);
        });
      });
      if (s > 0.6) {
        rect(tx + w / 2 - 1, Y(h - 4), 2, 4 * s, 0);
        ell(tx + w / 2 - 0.5, Y(h - 4), 1, 1, 0);
      }
      const wav = Math.round(Math.sin(ph * 4 + tx));
      over(() => line(tx + w / 2, Y(h + 11), tx + w / 2, Y(h + 16), 0, 1), 1, 2);
      over(() => poly([[tx + w / 2 + 0.5, Y(h + 16.5)], [tx + w / 2 + 7, Y(h + 14) + wav], [tx + w / 2 + 0.5, Y(h + 11.5)]], 0.35), 2);
    }
    if (s > 0.4) {
      layer(() => {
        ell(34, Y(6), 4.4, 4.4 * s, 0.3); rect(30, Y(6), 9, B - Y(6), 0.3);
        line(32, Y(9), 32, B, 0, 0.8); line(34, Y(10), 34, B, 0, 0.8); line(36, Y(9), 36, B, 0, 0.8);
        ell(37, Y(4), 0.9, 0.9, 1);
      });
    }
    // 木
    layer(() => rect(10, Y(12), 3, B - Y(12) + 4, (x) => (x < 10.6 ? 0.7 : 0.25)));
    for (const [cx, cy, r] of [[11, Y(14), 8.4], [11, Y(21 + bob), 6.2]]) {
      layer(() => {
        ell(cx, cy, r, r * 0.88 * s + 0.5, (x, y, u, v, d, X, Yp) => {
          const leaf = ((X + (Yp >> 1) * 3) % 7 < 2) && Yp % 4 < 2;
          return clamp(0.55 - u * 0.25 - v * 0.3 + (leaf ? 0.38 : -0.05), 0, 1);
        });
      });
    }
    // 竜
    layer(() => seg(55, Y(3) + 3, 63, Y(8) + 2, 3, 0.8, cyl(0.2, 0.8)));
    layer(() => {
      poly([[56, Y(13)], [65, Y(25 + bob * 2)], [63.5, Y(17)], [60, Y(16)], [59, Y(10)]], 0.95);
      hair(57, Y(13), 65, Y(25 + bob * 2), 0); hair(58, Y(12), 63.5, Y(17), 0); hair(58, Y(12), 60, Y(16), 0);
    });
    const scale = (x, y, u, v, d, X, Yp) => {
      if ((Yp % 4 === 0 && (X + (Yp & 4 ? 2 : 0)) % 4 !== 0)) return 0.12;
      return clamp(0.66 - u * 0.3 - v * 0.3, 0.15, 0.95);
    };
    layer(() => ell(54, Y(9) + 2, 6.2, 8 * s + 0.5, scale));
    layer(() => ell(51.6, Y(8) + 2, 2.6, 6 * s + 0.3, (x, y, u, v, d, X, Yp) => (Yp % 4 === 0 ? 0 : 1)), 1);
    layer(() => seg(53, Y(14), 51, Y(21), 2.8, 2.8, cyl(0.3, 0.9)), 1);
    layer(() => {
      ell(50, Y(22 + bob) + 1, 6.4, 4.2 * s + 0.5, sph(0.3, 1));
      if (s > 0.6) {
        poly([[52, Y(25)], [57.5, Y(30.5)], [55, Y(23)]], 1);
        ell(49, Y(23.2 + bob), 1.2, 1.4, 0);
        dot(DX(48.6), DX(Y(23.8 + bob)), 1);
        ell(45.2, Y(21 + bob), 0.7, 0.7, 0);
        line(45, Y(19.4 + bob), 49, Y(19 + bob), 0, 0.8);
      }
    });
    if (turn >= 0) {
      const a = turn * Math.PI, x = 33.5 + 27 * Math.cos(a), lift = 22 * Math.sin(a);
      over(() => {
        poly([[33, 46], [x, 45 - lift], [x + 3 * Math.cos(a), 57 - lift], [33, 59]], lin(0.7, 1.05, 33, 46, x, 46 - lift));
        for (let k = 1; k < 4; k++) hair(33 + (x - 33) * 0.2, 46 + k * 3 - lift * 0.2, 33 + (x - 33) * 0.8, 45.4 + k * 3 - lift * 0.8, 0.35);
      }, 2);
    }
    if (f < 26) {
      sparkle(5, 14, (f % 12 < 6) ? 3 : 2);
      sparkle(60, 11, (f % 12 < 6) ? 2 : 3);
    }
    if (f >= 42) sparkle(34, 5, 3);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return popup_book_mono;
},
function(){
const biplane_mono = (() => {
  // 赤い複葉機 1bit 12fps 48コマ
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
    const dy = Math.round(2 * Math.sin(ph));
    // 飛行雲
    for (let k = 0; k < 4; k++) {
      const t = ((f * 2 + k * 12) % 48) / 48;
      const x = 17 - t * 12, y = 37 + dy + Math.sin(k * 2 + t * 5);
      over(() => ell(x, y, 3.4 - t * 1.8, 3 - t * 1.6, sph(0.65, 1.2)), 2);
    }
    doy = dy * 2;
    // 尾翼
    layer(() => {
      poly([[17, 35 + dy], [14, 19 + dy], [21, 19 + dy], [29, 32 + dy]], lin(0.75, 0.3, 14, 19, 28, 35));
      hair(19, 21 + dy, 26, 32 + dy, 0);
    });
    layer(() => { ell(20, 24 + dy, 2.8, 2.8, 1); ell(20, 24 + dy, 1.2, 1.2, 0); }, 1);
    // 支柱
    for (const x of [33, 47]) over(() => seg(x, 22 + dy, x - 2, 49 + dy, 0.8, 0.8, cyl(0.1, 0.9)), 2);
    over(() => hair(33, 24 + dy, 45, 48 + dy, 0), 1, 2);
    // 胴体
    layer(() => {
      poly([[15, 35 + dy], [30, 30 + dy], [50, 29 + dy], [56, 31 + dy], [56, 45 + dy], [46, 47 + dy], [30, 44 + dy], [15, 38 + dy]], lin(0.82, 0.12, 30, 30 + dy, 33, 47 + dy));
      line(24, 36 + dy, 50, 36 + dy, 1, 1.6); line(25, 38 + dy, 50, 38.2 + dy, 0, 1);
      line(31, 31.4 + dy, 48, 30.6 + dy, 1, 0.8);
      for (let x = 27; x < 48; x += 4) dot(DX(x), DX(41.5 + dy), 0);
    });
    // 操縦士
    layer(() => {
      const flap = Math.round(2 * Math.sin(ph * 4));
      seg(35, 29 + dy, 26, 27 + dy + flap, 1.6, 0.9, cyl(0.6, 1));
      ell(38, 25 + dy, 4.6, 4.6, sph(0.6, 1.1));
      ell(37.5, 22.6 + dy, 5.2, 3.4, sph(0, 0.55));
      ell(40.8, 24.2 + dy, 2.4, 2, 0); ell(40.8, 24.2 + dy, 1.5, 1.2, 1); dot(DX(41.2), DX(24.4 + dy), 0);
      line(40, 28.2 + dy, 42, 28 + dy, 0, 0.8);
      rect(33, 29 + dy, 10, 2, 0.2);
    });
    // 丸い鼻
    layer(() => {
      ell(54, 38 + dy, 6.2, 8.6, sph(0, 1.05));
      line(51.6, 31.4 + dy, 51.6, 44.6 + dy, 0, 0.8);
      for (let k = -4; k <= 4; k += 4) ell(55, 38 + dy + k, 0.9, 0.9, 0);
    });
    // 上翼
    const wing = (x, y) => clamp(1.0 - (y - 14 - dy) * 0.11, 0.2, 0.95);
    layer(() => {
      poly([[25, 13.6 + dy], [56, 13.6 + dy], [59.5, 17 + dy], [56, 21.4 + dy], [24, 21.4 + dy], [20.5, 18 + dy]], wing);
      for (let x = 29; x < 57; x += 6) { hair(x, 15 + dy, x - 1, 20.6 + dy, 0); hair(x + 0.6, 15 + dy, x - 0.4, 20 + dy, 1); }
      line(25, 14.6 + dy, 56, 14.6 + dy, 1, 0.8);
    });
    // 下翼
    layer(() => {
      poly([[29, 41.6 + dy], [53, 41.6 + dy], [55.5, 45 + dy], [50, 50.4 + dy], [25, 50.4 + dy], [22.5, 47 + dy]], (x, y) => clamp(0.92 - (y - 42 - dy) * 0.085, 0.2, 0.92));
      for (let x = 31; x < 52; x += 6) hair(x, 43 + dy, x - 2.6, 49 + dy, 0);
      ell(38, 46 + dy, 4, 3.6, 0); ell(38, 46 + dy, 3.1, 2.8, 1); ell(38, 46 + dy, 1.5, 1.4, 0);
    });
    doy = 0;
    // 脚と車輪
    over(() => { seg(46, 51 + dy, 49, 55 + dy, 0.7, 0.7, cyl(0.1, 0.8)); seg(38, 51 + dy, 47, 55 + dy, 0.7, 0.7, cyl(0.1, 0.8)); }, 1);
    over(() => { ell(48, 56 + dy, 4.8, 4.8, 0); ell(48, 56 + dy, 3.4, 3.4, 0.2); ell(48, 56 + dy, 2, 2, sph(0.6, 1.1)); dot(DX(48), DX(56 + dy), 0); }, 2);
    // プロペラ
    const len = [13, 10, 4, 10][f % 4];
    over(() => {
      seg(61, 38 + dy, 61, 38 - len + dy, 1.5, 0.8, cyl(0.2, 1));
      seg(61, 38 + dy, 61, 38 + len + dy, 1.5, 0.8, cyl(0.2, 1));
      ell(61, 38 + dy, 2.6, 2.6, sph(0, 1.1));
    }, 2);
    if (f % 4 === 2) {
      post(() => {
        for (const s of [-1, 1]) {
          for (let a = 0.35; a < 1.25; a += 0.12) {
            const x = 59 + Math.cos(a) * 6, y = 38 + dy + s * Math.sin(a) * 13;
            over(() => ell(x, y, 0.5, 0.5, 0), 1, 2);
          }
        }
      });
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return biplane_mono;
},
function(){
const trullo_house_mono = (() => {
  // 円錐屋根の白い石の家 1bit 12fps 48コマ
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

  function cone(cx, top, base, half) {
    poly([[cx - 2, top], [cx + 2, top], [cx + half * 0.55, (top + base) / 2], [cx + half + 1, base], [cx - half - 1, base], [cx - half * 0.55, (top + base) / 2]],
      (x, y) => {
        const h = y - top, row = Math.floor(h / 3.5), k = h - row * 3.5;
        const u = (x - cx) / (half * (h / (base - top)) + 2.5);
        const sw = 2.4 + 2.6 * (h / (base - top));
        const sx = x - cx + (row & 1) * sw / 2 + 60 * sw;
        if (k < 0.6 || sx % sw < 0.55) return 0;
        let t = u < -0.35 ? 0.82 : u < 0.3 ? 0.62 : 0.36;
        if (k < 1.3) t += 0.22;
        t += (hash(Math.floor(sx / sw), row + cx) - 0.5) * 0.24;
        return t;
      });
  }
  function finial(x, y, f, off) {
    layer(() => {
      rect(x - 2, y - 1, 5, 3, 1); rect(x - 1, y - 3, 3, 2, 0.6);
      ell(x, y - 5.6, 2.8, 2.8, sph(0.5, 1.2));
    });
    const k = (f + off) % 24;
    if (k < 12) {
      const r = k < 3 || k > 8 ? 5 : 7;
      post(() => {
        for (let i = 0; i < 8; i++) {
          const a = i * TAU / 8 + TAU / 16;
          over(() => line(x + Math.cos(a) * 4.4, y - 5.6 + Math.sin(a) * 4.4, x + Math.cos(a) * r, y - 5.6 + Math.sin(a) * r, 0, 0.8), 1, 2);
        }
      });
    }
  }
  function wall(x, y, w, h) {
    rect(x, y, w, h, (i, j) => {
      const u = (i - x) / w;
      if (u > 0.82) return 0.72;
      return hash(Math.floor(i * 1.3), Math.floor(j * 1.3)) > 0.94 ? 0.6 : 1;
    });
    rect(x, y, w, 2, 0.45);
  }
  function scene(f, ph) {
    layer(() => wall(33, 37, 27, 24));
    layer(() => cone(46, 13, 38.5, 16));
    layer(() => wall(7, 39, 29, 22));
    layer(() => cone(21, 18, 40.5, 17));
    finial(46, 13, f, 12);
    finial(21, 18, f, 0);
    // 扉
    layer(() => {
      ell(21, 49, 6.6, 5.6, 0.95);
      rect(14.5, 49, 14, 12, 0.95);
    }, 1);
    layer(() => {
      ell(21, 49, 5.2, 4.4, 0.25);
      rect(16, 49, 11, 12, (x) => (((x - 16) % 2.8) < 0.6 ? 0 : 0.28));
      line(21, 45, 21, 60, 0, 1.2);
      ell(19, 53, 0.9, 0.9, 1); ell(23.4, 53, 0.9, 0.9, 1);
    }, 1);
    // 窓
    layer(() => {
      rect(42, 43, 11, 2, 0.2); rect(42, 53, 11, 2, 0.2);
      rect(43, 45, 9, 8, (x, y) => (x - 43 + y - 45 < 4 ? 1 : 0.62));
      line(47, 45, 47, 52.4, 0, 1); line(43, 49, 51.4, 49, 0, 1);
    });
    for (const [x, y] of [[9, 45], [31, 47], [55, 41], [36, 54]]) { hair(x, y, x + 3, y, 0.2); hair(x + 1, y + 1.5, x + 2.5, y + 1.5, 0.2); }
    // 石の地面
    layer(() => {
      rect(4, 61, 60, 4, (x, y) => (y > 63 ? 0.25 : (x + (y > 62 ? 3 : 0)) % 7 < 0.7 ? 0 : 0.62));
    });
    const flowers = [[5, 55], [11, 57], [33, 56], [53, 57], [60, 55], [45, 58]];
    flowers.forEach(([x, y], i) => {
      const s = Math.round(1.3 * Math.sin(ph * 2 + i * 1.3));
      layer(() => {
        ell(x, 61.4, 4, 2.4, sph(0.1, 0.55));
        line(x, 60, x + s, y + 1, 0.2, 1.2);
      }, 1);
      layer(() => {
        for (let k = 0; k < 5; k++) {
          const a = k * TAU / 5 - TAU / 4;
          ell(x + s + Math.cos(a) * 1.8, y + Math.sin(a) * 1.8, 1.4, 1.4, i % 2 ? 0.6 : 1);
        }
        ell(x + s, y, 1, 1, 0);
      }, 2);
    });
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return trullo_house_mono;
},
function(){
const soft_rime_tree_mono = (() => {
  // 樹氷の木 1bit 12fps 48コマ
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
    // 雪の吹き流し（奥）
    for (let k = 0; k < 9; k++) {
      const x = 3 + (k * 17 + f * 62 / 48 * (k % 2 + 1)) % 62, y = 6 + (k * 23) % 50 + Math.round(2 * Math.sin(ph * 2 + k));
      post(() => over(() => hair(x - (k % 3 === 0 ? 4 : 2.6), y, x, y, 0), 1, 2));
    }
    layer(() => rect(24, 50, 7, 11, (x, y) => ((x * 2 + Math.sin(y)) % 3 < 0.8 ? 0 : x < 27 ? 0.6 : 0.25)));
    for (const [x, y, w] of [[27, 51, 16], [28, 42, 13]]) {
      layer(() => poly([[x - w, y + 5], [x, y - 8], [x + w, y + 5]], (i, j, X, Y) => ((X + Y * 2) % 7 < 2 ? 0.5 : 0.05)));
    }
    const sw = Math.round(Math.sin(ph) * 0.9);
    const blob = (x, y, rx, ry, ang) => layer(() => {
      ell(x, y, rx, ry, (i, j, u, v, d, X, Y) => {
        const l = -0.35 * u - 0.75 * v + 0.55 * Math.sqrt(1 - d);
        let t = clamp(0.86 + l * 0.55, 0.42, 1);
        // 風下へ流れる霜の筋
        if (v > 0.05 && ((X - Y * 2 + (x | 0) * 5) % 11 + 11) % 11 === 0) t = 0.25;
        return t;
      }, ang || 0);
    }, 2);
    blob(22, 52, 14, 7, -0.15);
    blob(36, 51, 12, 6, 0.2);
    blob(47 + sw, 50, 8, 4, 0.35);
    blob(29, 43, 14, 8, 0.1);
    blob(45 + sw, 40, 11, 4.5, 0.28);
    blob(55 + sw, 43, 6, 3.5, 0.55);
    blob(20, 40, 8, 7, -0.3);
    blob(29 + sw, 32, 12, 8, 0.2);
    blob(46 + sw, 28, 10, 4.5, 0.2);
    blob(56 + sw, 31, 5, 3.2, 0.6);
    blob(29 + sw, 21, 10, 9, 0.1);
    blob(40 + sw, 17, 10, 5.5, 0.15);
    blob(50 + sw, 19, 6, 3.5, 0.5);
    blob(31 + sw, 11, 7, 6, -0.2);
    blob(39 + sw, 9, 6, 4, 0.35);
    // 怪物めいた目
    for (const x of [31.5, 39.5]) {
      ell(x + sw, 21.6, 2, 2.8, 0, x < 35 ? -0.3 : 0.3);
      ell(x + sw - 0.4, 20.8, 0.7, 0.7, 1);
    }
    path([[32 + sw, 27.4], [34.5 + sw, 26], [37 + sw, 27.2], [39.5 + sw, 25.8]], 0.3, 0);
    // のぞく針葉
    for (const [x, y] of [[15, 55], [21, 47], [38, 56], [44, 46], [22, 33], [35, 38]]) {
      layer(() => poly([[x - 3, y + 3], [x, y - 1], [x + 3, y + 3], [x, y + 1.4]], 0), 1);
    }
    // 氷のとげ
    for (const [x, y, l] of [[52, 53, 5], [59, 45, 4], [58, 33, 5], [52, 22, 4], [44, 8, 4]]) {
      over(() => poly([[x + sw - 1, y - 1.4], [x + l + sw + 1, y + 1.2], [x + sw - 1, y + 1.6]], 1), 2);
    }
    // 雪の地面
    layer(() => { ell(30, 62, 27, 4, sph(0.45, 1.15)); ell(44, 60, 12, 3, sph(0.7, 1.15)); });
    const sp = [[24, 16], [44, 40], [18, 50], [47, 28], [35, 7], [33, 46]];
    sp.forEach(([x, y], i) => {
      const k = (f + i * 8) % 24;
      if (k < 8) sparkle(x, y, k < 2 || k > 5 ? 2 : 3.5);
    });
    for (let k = 0; k < 7; k++) {
      const x = 3 + (k * 29 + 10 + f * 62 / 48) % 62, y = 4 + (k * 13) % 56;
      post(() => over(() => ell(x, y, 0.9, 0.9, 1), 1));
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return soft_rime_tree_mono;
},
function(){
const momo_dumpling_mono = (() => {
  // ヒマラヤ蒸し餃子モモ 1bit 12fps 48コマ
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

  function momo(x, y) {
    layer(() => {
      ell(x, y + 1, 8.2, 6.2, sph(0.62, 1.25));
      poly([[x - 5, y - 2], [x - 1.4, y - 8.4], [x + 1.4, y - 8.4], [x + 5, y - 2]], lin(1.1, 0.75, x - 4, y - 7, x + 5, y - 2));
    });
    // 上で絞ったひだ
    path([[x - 0.8, y - 6.4], [x - 3.4, y - 3], [x - 5.2, y + 1]], 0.3, 0);
    path([[x, y - 6], [x - 1.4, y - 2.6], [x - 1.4, y + 0.6]], 0.3, 0);
    path([[x + 0.8, y - 6.4], [x + 3, y - 3], [x + 4, y + 0.8]], 0.3, 0);
    ell(x, y - 7.2, 1.2, 0.9, 0);
    dot(DX(x), DX(y - 7.4), 1);
  }
  function scene(f, ph) {
    // 蒸籠の側面
    layer(() => {
      shape(3.5, 38, 64.5, 63.5, (x, y) => {
        const u = (x - 34) / 30.4;
        if (Math.abs(u) > 1) return null;
        const c = Math.sqrt(1 - u * u), yy = y - 13 * c;
        if (y < 40 || yy > 50) return null;
        if (yy > 43.6 && yy < 46) return yy < 44.4 || yy > 45.4 ? 0 : 0.95;
        if (((x + 60) % 7) < 0.55) return 0.1;
        return clamp(0.68 - u * 0.4, 0.2, 0.95);
      });
    });
    layer(() => {
      ell(34, 40, 30.4, 14.2, lin(0.98, 0.55, 12, 30, 56, 52));
      ell(34, 40, 26, 11, 0);
      ell(34, 40, 25, 10.2, (x, y) => {
        const a = (x + y * 2 + 80) % 5.5, b = (x - y * 2 + 120) % 5.5;
        return a < 1 || b < 1 ? 0.6 : 0.1;
      });
    }, 1);
    for (const x of [8, 20, 34, 48, 60]) {
      const y = 40 + 13 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 30) ** 2)) + 4;
      layer(() => rect(x, y - 2, 2, 4, 1), 1);
    }
    momo(25, 33); momo(43, 33);
    momo(14, 39); momo(54, 39);
    // たれの小鉢
    layer(() => {
      ell(34, 41, 9.4, 6, sph(0.6, 1.2));
      ell(34, 40, 7.2, 3.8, 0);
      ell(34, 40.2, 6.4, 3.1, 0.22);
      ell(31.6, 39, 2.2, 0.9, 1);
      ell(36.6, 40, 0.8, 0.8, 1); ell(33, 42, 0.8, 0.6, 1); ell(37.8, 39, 0.6, 0.6, 1);
    });
    momo(21, 47); momo(47, 47); momo(34, 50);
    // 湯気
    [[16, 0], [34, 16], [52, 32], [26, 40], [44, 8]].forEach(([x, o], i) => {
      const t = ((f + o) % 48) / 48;
      const yy = 27 - t * 22, r = t < 0.15 ? 0.6 : t > 0.75 ? 0.6 : 1.2;
      post(() => over(() => {
        const pts = [];
        for (let k = 0; k < 6; k++) if (yy + k > 3) pts.push([x + 2.2 * Math.sin(k * 0.9 + ph * 2 + i), yy + k]);
        path(pts, r, 1);
      }, 1));
    });
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return momo_dumpling_mono;
},
function(){
const seiryu_mono = (() => {
  // 青龍の神獣 1bit 12fps 48コマ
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

  function cloud(x, y) {
    layer(() => {
      const c = [[x, y, 8, 4], [x - 6, y + 2, 5, 3], [x + 7, y + 2, 5, 3], [x + 1, y - 3, 5, 3.5]];
      for (const [i, j, a, b] of c) ell(i, j, a, b, (p, q, u, v) => (v > 0.35 ? 0.72 : 1));
      path([[x - 4, y + 1], [x - 1, y - 0.6], [x + 2, y + 0.6], [x + 0.6, y + 2], [x - 0.4, y + 1]], 0.3, 0);
    });
  }
  function scene(f, ph) {
    const d = Math.round(1.5 * Math.sin(ph));
    cloud(14 + d, 16); cloud(50 - d, 56);
    const pt = u => [9 + 36 * u + 7 * Math.sin(u * TAU), 46 - 14 * u + 10 * Math.sin(u * TAU * 1.25 - ph) * (1 - u * 0.45)];
    const n = 26, pts = [];
    for (let i = 0; i <= n; i++) pts.push(pt(i / n));
    const t0 = pts[0];
    // 尾の房
    layer(() => {
      poly([[t0[0] + 2, t0[1] - 2], [t0[0] - 5, t0[1] - 9], [t0[0] - 2, t0[1] - 3], [t0[0] - 6.5, t0[1] - 1], [t0[0] - 1, t0[1] + 1], [t0[0] - 4, t0[1] + 7.5], [t0[0] + 3, t0[1] + 2]], 1);
      hair(t0[0] - 4, t0[1] - 7, t0[0], t0[1] - 1, 0); hair(t0[0] - 5, t0[1] - 0.6, t0[0], t0[1], 0); hair(t0[0] - 3, t0[1] + 5.6, t0[0] + 1, t0[1] + 1, 0);
    });
    for (const i of [7, 19]) {
      const [x, y] = pts[i];
      layer(() => seg(x, y + 2, x + 3, y + 10, 2.5, 1.6, cyl(0.2, 0.85)));
      layer(() => { for (let k = -1; k <= 1; k++) seg(x + 3, y + 10, x + 3 + k * 2.4, y + 12.6, 0.7, 0.2, 1); }, 1);
    }
    // 背びれと胴
    layer(() => {
      for (let i = 1; i < n; i += 3) { const [x, y] = pts[i]; poly([[x - 2.4, y - 2], [x - 1, y - 8.4], [x + 3.2, y - 3]], 1); }
    });
    layer(() => {
      for (let i = 1; i <= n; i++) {
        const r = 1.5 + Math.min(1, i / 9) * 3.6;
        const a = pts[i - 1], b = pts[i];
        seg(a[0], a[1], b[0], b[1], r, r, (x, y, k, s) => clamp(0.64 + s * 0.42, 0.2, 1));
      }
      // 鱗と腹の蛇腹
      for (let i = 2; i < n; i += 2) {
        const [x, y] = pts[i], r = 1.5 + Math.min(1, i / 9) * 3.6;
        const dx = pts[i + 1][0] - pts[i - 1][0], dy = pts[i + 1][1] - pts[i - 1][1], L = Math.hypot(dx, dy) || 1;
        const tx = dx / L, ty = dy / L, nx = -ty, ny = tx;
        for (const o of [0]) {
          const cx = x + nx * r * o, cy = y + ny * r * o;
          path([[cx + nx * 1.3, cy + ny * 1.3], [cx + tx * 1.4, cy + ty * 1.4], [cx - nx * 1.3, cy - ny * 1.3]], 0.25, 0);
          
        }
        if (i > 3) {
          hair(x + nx * r * 0.55, y + ny * r * 0.55, x + nx * r, y + ny * r, 0);
        }
      }
    });
    const [hx, hy0] = pts[n], hy = Math.max(17, Math.min(46, hy0));
    // 角
    layer(() => {
      seg(hx - 1, hy - 5, hx - 9, hy - 12, 1.6, 0.6, 1);
      seg(hx - 6, hy - 10, hx - 6, hy - 14, 0.9, 0.5, 1);
      seg(hx + 3, hy - 5, hx - 2, hy - 14, 1.6, 0.6, 1);
    });
    // たてがみ
    layer(() => {
      poly([[hx - 1, hy - 5], [hx - 11, hy - 6], [hx - 6, hy - 2], [hx - 11.5, hy + 2], [hx - 5, hy + 3], [hx - 8, hy + 8.4], [hx + 2, hy + 5]],
        (x, y, X, Y) => ((Y * 2 + X) % 8 < 3 ? 1 : 0.15));
    });
    layer(() => {
      ell(hx + 1, hy, 6.6, 6.1, sph(0.25, 0.98));
      ell(hx + 8, hy + 1, 5.2, 3.6, sph(0.4, 1.05));
      seg(hx + 2, hy + 5.4, hx + 9, hy + 6.2, 1.5, 1, 1);
      line(hx + 3.4, hy + 4, hx + 11.6, hy + 3.8, 0, 1.4);
      for (const x of [6, 8.4, 10.6]) poly([[hx + x - 0.8, hy + 3.6], [hx + x, hy + 5.6], [hx + x + 0.8, hy + 3.6]], 1);
      ell(hx + 3, hy - 1.8, 2.7, 2.2, 0); ell(hx + 3, hy - 1.6, 1.9, 1.5, 1); rect(hx + 3, hy - 2.4, 1, 2, 0);
      line(hx - 0.4, hy - 4.6, hx + 5.6, hy - 3.8, 0, 1.2);
      ell(hx + 11, hy - 0.8, 0.8, 0.8, 0);
    });
    // ひげ
    post(() => {
      over(() => {
        const a = [], b = [];
        for (let k = 1; k < 13; k++) {
          const w = Math.sin(k * 0.55 - ph * 2) * 1.6;
          a.push([hx + 10 - k * 0.9, hy + 3 + k * 0.85 + w * 0.6]);
          b.push([hx + 10 + Math.sin(k * 0.4) * 3 - k * 0.6, hy - 2 - k * 0.9 + w * 0.5]);
        }
        path(a, 0.3, 0); path(b, 0.3, 0);
      }, 1, 2);
    });
    // 宝珠
    const ox = 56 + Math.round(Math.sin(ph * 2)), oy = Math.max(9, hy - 16 + Math.round(2 * Math.cos(ph * 2)));
    over(() => {
      for (let k = 0; k < 3; k++) {
        const a = -2.45 + k * 0.75, l = 10 + Math.round(2 * Math.sin(ph * 4 + k * 2));
        poly([[ox + 5 * Math.cos(a - 0.6), oy + 5 * Math.sin(a - 0.6)], [ox + l * Math.cos(a), oy + l * Math.sin(a)], [ox + 5 * Math.cos(a + 0.6), oy + 5 * Math.sin(a + 0.6)]], k === 1 ? 1 : 0.6);
      }
    }, 2);
    over(() => {
      ell(ox, oy, 6, 6, sph(0.12, 1.15));
      path([[ox + 3, oy - 1], [ox + 1, oy + 3], [ox - 2.6, oy + 2], [ox - 2, oy - 0.6], [ox + 0.4, oy]], 0.3, 1);
      ell(ox - 2.2, oy - 2.4, 1.3, 1, 1);
    }, 2);
    for (let k = 0; k < 4; k++) {
      const a = ph * 2 + k * TAU / 4;
      sparkle(Math.round(ox + 9 * Math.cos(a)), Math.round(oy + 9 * Math.sin(a)), k % 2 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return seiryu_mono;
},
function(){
const glass_slippers_mono = (() => {
  // ガラスの靴 1bit 12fps 48コマ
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

  function shoe(ox, oy, base, f) {
    const shine = (x, y) => {
      const band = x + (y - oy - 27) * 0.5 - (((f * 2) % 96) - 20);
      return band >= 0 && band < 4;
    };
    const glass = (lo, hi) => (x, y) => {
      if (shine(x, y)) return 1;
      return lerpT(lo, hi, (x - ox) / 36);
    };
    const lerpT = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
    // 細いかかと
    layer(() => poly([[ox + 1.6, oy + 12], [ox + 8, oy + 14], [ox + 5, oy + 27.4], [ox + 2, oy + 27.4]], (x, y) => (x < ox + 3.6 ? 1 : shine(x, y) ? 1 : base - 0.3)));
    layer(() => {
      poly([[ox + 1, oy], [ox + 5, oy - 1], [ox + 10, oy + 7], [ox + 18, oy + 13], [ox + 25, oy + 14], [ox + 33, oy + 18], [ox + 38, oy + 23],
        [ox + 37, oy + 27.4], [ox + 25, oy + 27.4], [ox + 17, oy + 23], [ox + 11, oy + 17], [ox + 3, oy + 15], [ox, oy + 9]], glass(base + 0.14, base - 0.06));
      // 履き口（中の影）
      poly([[ox + 5, oy + 2], [ox + 10, oy + 9], [ox + 18, oy + 15], [ox + 24, oy + 16], [ox + 20, oy + 18], [ox + 12, oy + 15], [ox + 4, oy + 9]], (x, y) => (shine(x, y) ? 0.9 : base - 0.42));
      path([[ox + 4, oy + 2], [ox + 4.4, oy + 9], [ox + 12, oy + 15.4], [ox + 20, oy + 18.4], [ox + 25, oy + 16.4]], 0.3, 0);
      // 硝子の反射
      path([[ox + 2, oy + 1.4], [ox + 1.6, oy + 8]], 0.5, 1);
      path([[ox + 5.4, oy + 0.6], [ox + 10, oy + 8], [ox + 18, oy + 14], [ox + 25.4, oy + 15.2]], 0.5, 1);
      path([[ox + 4, oy + 13.6], [ox + 12, oy + 16.6], [ox + 19, oy + 22.4], [ox + 26, oy + 25.2], [ox + 36, oy + 25.2]], 0.3, 0);
      path([[ox + 27, oy + 18], [ox + 34, oy + 21.4]], 0.5, 1);
      dot(DX(ox + 35.6), DX(oy + 23.6), 1); dot(DX(ox + 36), DX(oy + 23.6), 1);
    });
    // リボン飾り
    layer(() => {
      poly([[ox + 28.4, oy + 15], [ox + 24.6, oy + 12.4], [ox + 25, oy + 18]], 1);
      poly([[ox + 28.4, oy + 15], [ox + 32.4, oy + 13], [ox + 31.6, oy + 18.6]], 1);
      ell(ox + 28.4, oy + 15, 1.6, 1.6, 0.7);
      dot(DX(ox + 28.4), DX(oy + 15), 0);
    }, 1);
    // 細いかかとの光
    path([[ox + 3, oy + 16.6], [ox + 3, oy + 25]], 0.3, 1);
  }
  function scene(f, ph) {
    // 台座
    layer(() => {
      rect(12, 56, 44, 6, (x, y) => (((x - 12) % 8) < 0.6 ? 0.1 : clamp(1.05 - (x - 12) * 0.013, 0.4, 1)));
      rect(8, 61, 52, 4, (x, y) => (y < 61.6 ? 1 : 0.5));
    });
    // 深紅の敷き布
    layer(() => {
      ell(34, 53, 30.4, 7.2, sph(-0.05, 0.55));
      path([[7, 54.6], [20, 57.4], [34, 58.2], [48, 57.4], [61, 54.6]], 0.5, 1);
      for (let x = 14; x < 60; x += 8) dot(DX(x), DX(54.2 - Math.abs(x - 34) * 0.03 + 1), 1);
    });
    for (const x of [4, 63]) {
      const s = Math.round(Math.sin(ph * 2 + x));
      layer(() => {
        poly([[x - 1, 55], [x + 1, 55], [x + 2.4 + s, 62.4], [x - 2.4 + s, 62.4]], (i, j, X) => (X % 3 === 0 ? 0 : 1));
        ell(x, 54, 2, 2, sph(0.4, 1.1));
      });
    }
    shoe(21, 15, 0.66, f);
    shoe(10, 25, 0.86, (f + 6) % 48);
    const st = [[10, 11], [54, 16], [44, 7], [7, 34], [59, 40], [28, 6]];
    st.forEach(([x, y], i) => {
      const k = (f + i * 8) % 24;
      if (k < 12) sparkle(x, y, [1, 2, 3, 4, 4.5, 4, 3, 3, 2, 2, 1, 1][k]);
    });
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return glass_slippers_mono;
},
function(){
const coconut_crab_mono = (() => {
  // ヤシガニ 1bit 12fps 48コマ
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
    const bob = Math.round(Math.sin(ph * 2) * 0.8);
    // 脚
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const lift = Math.round(Math.sin(ph * 2 + i * 2 + s) * 1.2);
        const x0 = 34 + s * 14, y0 = 32 + i * 5, x1 = 34 + s * (26 + (i === 1 ? 3 : 0)), y1 = 28 + i * 10 + lift;
        layer(() => seg(x0, y0, x1, y1, 3, 2.3, cyl(0.05, 0.75)));
        layer(() => {
          seg(x1, y1, x1 + s * 2, y1 + 9, 2.1, 0.5, cyl(0.1, 0.85));
          ell(x1, y1, 1, 1, 1);
        }, 1);
      }
    }
    // 胴
    layer(() => {
      ell(34, 29 + bob, 18.2, 15.2, (x, y, u, v, d, X, Y) => {
        const t = sph(0.02, 0.72)(x, y, u, v, d);
        return hash(X >> 1, (Y - bob * 2) >> 1) > 0.93 && d < 0.8 ? 1 : t;
      });
      path([[34, 15 + bob], [33.4, 21 + bob], [34, 27 + bob]], 0.35, 0);
      path([[22, 33 + bob], [26, 35.6 + bob], [30, 36.4 + bob]], 0.4, 0);
      path([[46, 33 + bob], [42, 35.6 + bob], [38, 36.4 + bob]], 0.4, 0);
      path([[19, 25 + bob], [24, 19 + bob], [30, 16 + bob]], 0.3, 1);
    });
    // 触角
    for (const s of [-1, 1]) {
      const w = Math.round(Math.sin(ph * 3 + s) * 3);
      over(() => {
        path([[34 + s * 5, 20 + bob], [34 + s * 10, 10 + bob], [34 + s * 17 + w, 5 + Math.abs(w)]], 0.6, 0);
        ell(34 + s * 17 + w, 5 + Math.abs(w), 1.3, 1.3, 0);
      }, 1, 2);
    }
    // 目
    for (const s of [-1, 1]) {
      layer(() => {
        seg(34 + s * 6, 24 + bob, 34 + s * 7, 20 + bob, 1.8, 1.8, cyl(0.2, 0.9));
        ell(34 + s * 7, 19 + bob, 3.2, 3.2, 0);
        ell(34 + s * 7 - 1, 18 + bob, 1, 1, 1);
      }, 2);
    }
    // 抱えた実（繊維）
    layer(() => {
      ell(34, 45 + bob, 12.2, 12.2, sph(0.35, 1.1));
      for (let i = 0; i < 26; i++) {
        const x = 24.5 + (i * 7) % 19 + (i % 2) * 0.7, y = 36 + (i * 11) % 18;
        if (Math.hypot(x - 34, y - 45) < 10) hair(x, y + bob, x + (x - 34) * 0.08 + 0.6, y + 2.4 + bob, i % 4 ? 0 : 1);
      }
      for (const [x, y] of [[31, 41], [37, 41], [34, 45.4]]) { ell(x, y + bob, 1.5, 1.7, 0); dot(DX(x - 0.5), DX(y - 0.5 + bob), 1); }
    });
    // はさみ
    const beat = f % 16 < 8 ? [0, 1, 2, 3, 3, 2, 1, 0][f % 8] : 0;
    for (const s of [-1, 1]) {
      const cx = 34 + s * 18, cy = 44 + bob;
      layer(() => seg(34 + s * 13, 31 + bob, cx + s * 3, cy - 2, 4, 4, cyl(0.05, 0.7)));
      layer(() => {
        ell(cx, cy + 2, 7.2, 7.7, sph(0.12, 1));
        seg(cx - s * 1, cy - 2, 34 + s * 11, cy - 10 - beat, 5, 3.2, cyl(0.3, 0.95));
        seg(34 + s * 11, cy - 10 - beat, 34 + s * 3, cy - 8 - beat * 1.5, 2.8, 0.6, cyl(0.45, 1));
      });
      layer(() => {
        seg(cx - s * 2, cy + 6, 34 + s * 10, cy + 12 + beat * 0.5, 4, 2.6, cyl(0.15, 0.8));
        seg(34 + s * 10, cy + 12 + beat * 0.5, 34 + s * 3, cy + 11 + beat, 2.2, 0.6, cyl(0.25, 0.9));
      });
      ell(cx - 1.4, cy, 1.4, 1, 1);
      for (const [i, j] of [[2, 4], [0, 6], [-2, 5]]) dot(DX(cx + i), DX(cy + j), 1);
      // 歯
      for (let k = 0; k < 3; k++) dot(DX(34 + s * (5 + k * 2)), DX(cy - 7 - beat * 1.4), 0);
      if (beat === 0 && f % 16 < 8) sparkle(34 + s * 17, cy - 14, 3);
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return coconut_crab_mono;
},
function(){
const smores_mono = (() => {
  // 焼きマシュマロサンドのスモア 1bit 12fps 48コマ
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

  function cracker(oy) {
    layer(() => {
      poly([[5, oy + 9], [27, oy], [63, oy + 7], [63, oy + 12.6], [41, oy + 23], [5, oy + 14.6]], (x, y) => (x < 41 ? 0.45 : 0.25));
      poly([[5, oy + 9], [27, oy], [63, oy + 7], [41, oy + 17]], lin(0.94, 0.66, 12, oy, 52, oy + 17));
      line(6, oy + 9, 41, oy + 17, 1, 1); line(41, oy + 17, 62, oy + 7.4, 1, 0.8);
      hair(16, oy + 6, 46, oy + 12.6, 0.3); hair(26, oy + 3, 56, oy + 9.6, 0.3);
      for (const [x, y] of [[18, 8], [26, 6], [35, 4], [46, 6], [54, 8], [28, 11], [39, 13], [13, 10], [48, 11]]) {
        ell(x, oy + y, 1.1, 0.7, 0); dot(DX(x), DX(oy + y + 1), 1); dot(DX(x) + 1, DX(oy + y + 1), 1);
      }
      for (let x = 8; x < 60; x += 5) dot(DX(x), DX(oy + 13.4 + (x < 41 ? (x - 5) * 0.23 : (63 - x) * 0.45)), 1);
    });
  }
  function scene(f, ph) {
    const sq = Math.round(Math.sin(ph) * 1);
    cracker(39);
    // 板チョコ
    layer(() => {
      poly([[9, 41], [28, 35], [60, 43], [60, 46.4], [40, 55.4], [9, 46.4]], 0);
      poly([[10, 41], [28, 35.6], [59, 43], [40, 50.6]], lin(0.34, 0.12, 14, 36, 52, 52));
      line(20, 38.4, 51, 46.4, 0, 1); line(20, 39.4, 50, 47.4, 1, 0.8);
      line(11, 45.4, 38, 53, 1, 0.8);
    });
    // とろけるマシュマロ
    const soft = (x, y, u, v) => clamp(1.08 - Math.max(0, v - 0.1) * 0.6 - Math.max(0, u - 0.4) * 0.3, 0.62, 1);
    layer(() => {
      ell(22, 37 + sq, 13, 7, soft);
      ell(45, 39 + sq, 14, 7, soft);
      ell(33, 35 + sq, 18, 9, soft);
      ell(14, 41 + sq, 6, 5, soft);
      ell(53, 43 + sq, 6, 4.5, soft);
      ell(38, 44 + sq, 8, 4, soft);
    });
    // 焼き目
    for (const [x, y, rx] of [[18, 37, 5], [31, 41, 4], [46, 40, 5], [54, 44, 3]]) {
      ell(x, y + sq, rx, 2.6, (i, j, u, v, d) => (d > 0.6 ? 0.72 : 0.4));
      dot(DX(x - 1), DX(y + sq), 0); dot(DX(x - 1) + 1, DX(y + sq), 0); dot(DX(x + 1.6), DX(y + sq + 1), 0);
    }
    // チョコとマシュマロの垂れ
    const L = 4 + Math.round(9 * Math.sin(f / 48 * Math.PI));
    layer(() => { seg(12, 43 + sq, 12, 46 + L, 2.4, 1.1, 0.92); ell(12, 47 + L, 2.6, 3, sph(0.6, 1.2)); });
    const M = 3 + Math.round(5 * (0.5 - 0.5 * Math.cos(ph + 2)));
    layer(() => { seg(50, 48, 50, 50 + M, 1.9, 1.1, 0.12); ell(50, 52 + M, 2.4, 2.8, 0.12); dot(DX(49), DX(51.4 + M), 1); dot(DX(49), DX(52 + M), 1); });
    cracker(17 + sq);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48, x = [20, 35, 49][k], yy = 16 - u * 11;
      if (u < 0.85) post(() => over(() => {
        const pts = [];
        for (let j = 0; j < 5; j++) pts.push([x + 1.6 * Math.sin(j + ph * 2 + k), yy + j * 1.2]);
        path(pts, 0.7, 1);
      }, 1));
    }
    if (f % 24 < 8) sparkle(60, 16, f % 24 < 4 ? 3.5 : 2);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return smores_mono;
}
]);
