window.pixelBatch("4561-mono",[
function(){
const mariachi_mono = (() => {
  // マリアッチ楽士 1bit 12fps 48コマ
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
    const sw = Math.round(2 * Math.sin(ph * 2)), bob = f % 12 < 6 ? 0 : 1;
    const x = 33 + sw;
    const suit = (lo, hi) => (i, j) => clamp(hi - (i - x + 12) / 24 * (hi - lo), 0, 1);
    // 脚と靴
    for (const s of [-1, 1]) {
      layer(() => {
        seg(x + s * 5, 48, 33 + s * 7, 60, 4.5, 3.5, cyl(0, 0.38));
        for (let k = 0; k < 4; k++) ell(x + s * 7.4 + (33 + s * 9.4 - x - s * 7.4) * k / 3, 50 + k * 3, 0.7, 0.7, 1);
      });
      layer(() => { ell(33 + s * 9, 62, 5.2, 2.8, sph(0, 0.5)); dot(DX(31 + s * 9), DX(61), 1); });
    }
    // 胴
    layer(() => {
      poly([[x - 11, 32 + bob], [x + 11, 32 + bob], [x + 10, 50.4], [x - 10, 50.4]], suit(0, 0.3));
      poly([[x - 4, 32 + bob], [x + 4, 32 + bob], [x, 43]], 1);
      line(x - 5, 32 + bob, x - 0.6, 43.4, 1, 1); line(x + 5, 32 + bob, x + 0.6, 43.4, 1, 1);
      // 胸のリボン
      poly([[x, 34.6 + bob], [x - 3.6, 32.8 + bob], [x - 3.6, 36.6 + bob]], 0);
      poly([[x, 34.6 + bob], [x + 3.6, 32.8 + bob], [x + 3.6, 36.6 + bob]], 0);
      rect(x - 10, 48, 21, 2, 1); ell(x, 49, 2.4, 2.4, 1); ell(x, 49, 1, 1, 0);
      for (const s of [-1, 1]) {
        for (const [i, j] of [[8, 36], [7, 39], [8, 42], [7, 45]]) {
          ell(x + s * i, j, 0.9, 0.9, 1); dot(DX(x + s * (i - 1.6)), DX(j + 1), 1); dot(DX(x + s * (i + 1.2)), DX(j - 1.2), 1);
        }
      }
    });
    // 顔
    layer(() => {
      ell(x, 24 + bob, 9.2, 9.2, sph(0.66, 1.2));
      ell(x, 18.6 + bob, 9.2, 3.8, 0);
      for (const s of [-1, 1]) {
        ell(x + s * 3.8, 23.2 + bob, 1.3, 1.9, 0); dot(DX(x + s * 3.8 - 0.5), DX(22.4 + bob), 1);
        ell(x + s * 6.2, 26.6 + bob, 1.4, 1, 0.55);
        path([[x, 27 + bob], [x + s * 3, 27.6 + bob], [x + s * 5.6, 26 + bob]], 0.6, 0);
      }
      if (f % 24 < 12) { ell(x, 30 + bob, 2.8, 2, 0); rect(x - 1, 29 + bob, 3, 1, 1); } else line(x - 2, 30 + bob, x + 2, 30 + bob, 0, 1);
    });
    // つば広帽
    layer(() => {
      ell(x, 14 + bob, 23.2, 5.2, sph(0.02, 0.6));
      path([[x - 21, 14.6 + bob], [x - 13, 17 + bob], [x, 17.8 + bob], [x + 13, 17 + bob], [x + 21, 14.6 + bob]], 0.3, 1);
      for (let k = -20; k <= 20; k += 4) ell(x + k, 14 + bob + 3.9 * Math.sqrt(1 - (k / 23) ** 2) - 0.4, 0.8, 0.8, 1);
    });
    layer(() => {
      poly([[x - 9, 13 + bob], [x - 6, 4 + bob], [x - 2, 2 + bob], [x + 3, 2 + bob], [x + 7, 4 + bob], [x + 10, 13 + bob]], lin(0.45, 0.02, x - 8, 4, x + 9, 13));
      rect(x - 8, 10 + bob, 17, 3, 1);
      for (let k = -7; k < 9; k += 3) poly([[x + k - 1.2, 11 + bob], [x + k, 9.8 + bob], [x + k + 1.2, 11 + bob], [x + k, 12.2 + bob]], 0);
      line(x - 3, 4 + bob, x - 5, 8 + bob, 1, 0.8);
    });
    // 左腕
    layer(() => { seg(x + 10, 35 + bob, x + 17, 40, 3.8, 3, cyl(0, 0.4)); ell(x + 13.6, 37.4 + bob * 0.5, 0.8, 0.8, 1); });
    // 楽器
    layer(() => {
      seg(x + 2, 43, x + 19, 35, 1.8, 1.8, 0.35);
      seg(x + 19, 35, x + 23, 33, 2.6, 2.6, cyl(0.4, 0.9));
      ell(x + 22, 30.6, 0.9, 0.9, 1); ell(x + 24.6, 34.6, 0.9, 0.9, 1);
    });
    layer(() => {
      ell(x - 6, 47, 9.2, 8.2, sph(0.55, 1.15));
      ell(x + 1, 43, 6.6, 6.1, sph(0.6, 1.15));
      ell(x - 4, 46, 3.4, 3.4, 1); ell(x - 4, 46, 2.6, 2.6, 0);
      line(x - 10, 50, x + 19, 35.6, 0, 0.7); line(x - 9, 51.4, x + 19, 37, 0, 0.7);
      seg(x - 11, 51, x - 8, 49, 1.2, 1.2, 0);
    });
    layer(() => ell(x + 17, 40, 3, 3, sph(0.65, 1.2)));
    // 右手
    const st = [-3, 0, 3, 0][Math.floor(f / 3) % 4];
    layer(() => seg(x - 11, 35 + bob, x - 15, 45, 3.8, 3, cyl(0, 0.4)));
    layer(() => { seg(x - 15, 45, x - 5, 45 + st, 3.2, 2.4, cyl(0, 0.42)); ell(x - 8.4, 44.4 + st * 0.8, 0.9, 1.6, 1); });
    layer(() => ell(x - 3, 45 + st, 3, 3, sph(0.65, 1.2)));
    // 音符
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const nx = [6, 56, 7][k] + Math.round(2 * Math.sin(t * TAU)), ny = [34, 30, 14][k] - Math.round(t * 9);
      post(() => over(() => {
        ell(nx + 0.8, ny + 3.6, 1.8, 1.3, 0, -0.4);
        line(nx + 2.2, ny + 3.6, nx + 2.2, ny - 1.6, 0, 1);
        path([[nx + 2.2, ny - 1.6], [nx + 4.4, ny], [nx + 4, ny + 1.6]], 0.3, 0);
      }, 2, 2));
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return mariachi_mono;
},
function(){
const flame_test_mono = (() => {
  // 炎色反応 1bit 12fps 48コマ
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

  // 炎の色は模様で表す：黄=白い無地、赤紫=斜め縞、青緑=水玉
  const HUE = [
    (X, Y, i) => [0.78, 1, 0.9, 1][i],
    (X, Y, i) => ((X + Y + 600) % 8 < [5, 3, 4, 1][i] ? 0 : 1),
    (X, Y, i) => ((X + 600) % 5 < 2 && (Y + (((X + 600) / 5 | 0) % 2) * 3) % 6 < 2 ? (i < 2 ? 1 : 0) : [0.12, 0.3, 0.7, 1][i])
  ];
  function scene(f, ph) {
    const phase = Math.floor(f / 16), k = f % 16;
    const next = (phase + 1) % 3;
    const flicker = [0, 2, 1, 3][f % 4];
    const flame = (hue, sx, sy, idx) => {
      const top = 40 - 36 * sy + flicker * (idx === 0 ? 1 : 0.5);
      const L = [], R = [];
      for (let i = 0; i <= 20; i++) {
        const u = i / 20, w = 13 * sx * Math.sin(Math.PI * Math.pow(u, 0.62)) * (0.35 + 0.65 * u);
        const off = 3.5 * (1 - u) * Math.sin(ph * 4 + u * 5);
        L.push([24 + off - w * 1.1, top + (40 - top) * u]);
        R.unshift([24 + off + w * 1.1, top + (40 - top) * u]);
      }
      poly(L.concat(R), (x, y, X, Y) => HUE[hue](X, Y + f * 2, idx));
    };
    const col = k >= 13 ? next : phase;
    layer(() => flame(col, 1.05, 1, 0), 0);
    layer(() => flame(col, 0.8, 0.82, 1), 1);
    layer(() => flame(phase, 0.56, 0.62, 2), 1);
    layer(() => flame(phase, 0.3, 0.38, 3), 1);
    layer(() => { ell(24, 39, 5.4, 4.2, 0.35); ell(24, 39.5, 3, 3, 1); }, 1);
    // バーナー
    layer(() => {
      const tube = x0 => (x) => { const u = (x - x0) / 11; return u < 0.15 ? 0.7 : u < 0.4 ? 1 : u < 0.7 ? 0.65 : 0.25; };
      rect(19, 41, 11, 17, tube(19));
      rect(18, 41, 13, 3, tube(18));
      line(18, 44, 31, 44, 0, 0.8);
      ell(24, 51, 2.4, 2.4, 0); dot(DX(23.2), DX(50.2), 1);
    });
    layer(() => { rect(30, 53, 9, 4, lin(1, 0.3, 30, 53, 30, 57)); seg(38, 55, 46, 60, 2.4, 2.4, (x, y, t, s, X) => (X % 4 === 0 ? 0 : clamp(0.4 + s * 0.3, 0.1, 0.7))); }, 1);
    layer(() => {
      ell(24, 61, 15.4, 4.2, sph(0.1, 0.95));
      rect(17, 57, 15, 3, lin(1, 0.3, 17, 0, 32, 0));
    });
    // 白金線の棒
    const wob = Math.round(Math.sin(ph * 6) * 0.6);
    over(() => {
      line(30, 28.6 + wob, 46, 22.6 + wob, 1, 1);
      shape(22, 23 + wob - 1, 33, 35 + wob, (x, y) => { const d = Math.hypot(x - 27.5, y - 29 - wob); return d < 4.6 && d > 2.9 ? 1 : null; });
    }, 2);
    layer(() => seg(45, 23 + wob, 52, 20 + wob, 2.2, 2.2, cyl(0.5, 1)));
    layer(() => {
      seg(52, 20 + wob, 63, 15 + wob, 3, 3, cyl(0.05, 0.6));
      line(53, 18.4 + wob, 61.6, 14.4 + wob, 1, 0.8);
    });
    // 火の粉
    post(() => over(() => {
      for (let i = 0; i < 12; i++) {
        const t = ((f * 3 + i * 17) % 48) / 48, a = -Math.PI / 2 + ((i * 37) % 23 - 11) * 0.12;
        const r = 6 + t * 24;
        const x = 26 + Math.cos(a) * r, y = 28 + Math.sin(a) * r + t * t * 5;
        if (t < 0.85 && y > 2) ell(x, y, t < 0.4 ? 1 : 0.6, t < 0.4 ? 1 : 0.6, 1);
      }
    }, 1));
    if (k < 5) sparkle(37, 30, k < 2 ? 4 : 2.5);
    // 色の順を示す小瓶
    for (let i = 0; i < 3; i++) {
      const x = 45 + i * 7.6;
      layer(() => {
        rect(x, 51, 5.6, 13, 1);
        rect(x + 0.4, 54.4, 4.8, 9, (p, q, X, Y) => HUE[i](X, Y, 1));
        line(x, 54, x + 5, 54, 0, 0.8);
        rect(x + 0.4, 48, 4.8, 3, i === phase ? 1 : 0.2);
      }, 2);
      if (i === phase) sparkle(x + 2.4, 43, 3);
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return flame_test_mono;
},
function(){
const nurse_call_button_mono = (() => {
  // ナースコール 1bit 12fps 48コマ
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
    const cyc = f % 48, press = cyc >= 4 && cyc < 10, call = cyc >= 6 && cyc < 44;
    const py = press ? 3 : 0;
    // くねるコード
    const base = u => [31 + 29 * u, 57 + 6 * Math.sin(u * Math.PI) - 24 * u * u];
    const pts = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90, p = base(u), a = u * TAU * 5 - ph * 2, r = 3.6 * Math.min(1, u * 5, (1 - u) * 5);
      pts.push([p[0] + Math.cos(a) * r * 0.8 - r * 0.4, p[1] + Math.sin(a) * r]);
    }
    layer(() => path(pts, 0.8, (x, y, k, s) => (s > -0.1 ? 1 : 0.4)), 2);
    layer(() => { seg(60, 33, 63, 26, 2.6, 2.6, cyl(0.05, 0.7)); line(59, 30, 63.6, 31.6, 1, 0.8); });
    // ボタン
    layer(() => ell(30, 15, 9.2, 3.6, sph(0.5, 1.1)));
    layer(() => {
      const t = (x) => { const u = (x - 23) / 15; return u < 0.2 ? 0.75 : u < 0.6 ? 0.5 : 0.28; };
      rect(23, 9 + py, 15, 7 - py, t);
      ell(30, 9 + py, 7.6, 4.1, sph(0.3, 0.85));
      line(26, 7.6 + py, 29, 6.8 + py, 1, 1);
    });
    // 握り本体
    layer(() => {
      ell(30, 20, 13.2, 5.2, 0.92);
      poly([[17, 20], [43, 20], [40, 34], [38, 46], [39, 52], [35, 57.4], [25, 57.4], [21, 52], [22, 46], [20, 34]],
        (x, y) => { const u = (x - 17) / 26; return u < 0.12 ? 0.82 : u < 0.62 ? 1 : u < 0.8 ? 0.75 : 0.45; });
      ell(30, 18, 12, 3, 1);
      path([[18, 20], [22, 22.6], [30, 23.4], [38, 22.6], [42, 20]], 0.3, 0);
      line(22.5, 45, 37.5, 45, 0, 0.8);
      for (const y of [48, 51, 54]) line(24, y, 36, y, 0, 0.8);
    });
    // 赤ランプ
    const lit = call && Math.floor(cyc / 4) % 2 === 1;
    layer(() => {
      ell(30, 28, 5.8, 5.8, 0.55);
      ell(30, 28, 4.6, 4.6, lit ? sph(0.8, 1.4) : sph(0, 0.4));
      ell(28.4, 26.4, 1.1, 1.1, 1);
    });
    if (lit) post(() => over(() => {
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(30 + 6.8 * Math.cos(a), 28 + 6.8 * Math.sin(a), 30 + 9 * Math.cos(a), 28 + 9 * Math.sin(a), 0, 1); }
    }, 1, 2));
    // 呼び出しマーク
    layer(() => {
      ell(30, 39.4, 4.6, 4.6, 0);
      ell(30, 39.4, 3.6, 3.6, 1);
      poly([[28, 41], [30, 36.4], [32, 41], [30, 40]], 0);
    }, 0);
    // 波
    if (call) {
      post(() => {
        for (let w = 0; w < 3; w++) {
          const r = 14 + ((cyc - 6 + w * 4) % 12);
          for (const s of [-1, 1]) {
            over(() => {
              const arc = [];
              for (let a = -0.6; a <= 0.601; a += 0.15) arc.push([30 + s * r * Math.cos(a), 19 + r * Math.sin(a)]);
              path(arc, r < 19 ? 0.8 : r < 23 ? 0.5 : 0.25, 0);
            }, 1, 2);
          }
        }
      });
    }
    if (press) { sparkle(18, 6, 3.5); sparkle(43, 6, 3.5); }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return nurse_call_button_mono;
},
function(){
const twin_tails_mono = (() => {
  // ツインテール 1bit 12fps 48コマ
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
    const step = Math.abs(Math.sin(ph * 2)), dy = Math.round(-2 * step) + 1;
    const lag = Math.sin(ph * 4 - 1.2), swing = Math.sin(ph * 2 - 0.9);
    // 後ろ頭
    layer(() => {
      ell(34, 25 + dy, 16.2, 16.2, sph(0.1, 0.74));
      poly([[23, 36 + dy], [28, 44.5 + dy], [31, 39 + dy], [34, 45.5 + dy], [37, 39 + dy], [40, 44.5 + dy], [45, 36 + dy]], 0.36);
      hair(34, 10 + dy, 34, 24 + dy, 0);
      for (const s of [-1, 1]) {
        for (const [x0, y0] of [[2, 14], [2, 22], [3, 31], [5, 36]]) {
          hair(34 + s * x0, y0 + dy, 34 + s * (x0 + 5), y0 - 2 + dy, 0); hair(34 + s * (x0 + 5), y0 - 2 + dy, 34 + s * 14.6, 19.6 + dy, 0);
        }
      }
      // 天使の輪
      for (let k = -13; k <= 13; k++) if (Math.abs(k) > 2) {
        const y = 17 + dy + k * k / 34;
        line(34 + k, y - (k % 2 ? 0.4 : 1.2), 34 + k, y + (k % 3 ? 0.8 : 2), 1, 0.9);
      }
    });
    // 二束の髪
    for (const s of [-1, 1]) {
      const tx = 34 + s * 15, ty = 19 + dy;
      const sw = swing * 2.7, lift = Math.round(lag * 2);
      const P = [[tx, ty], [34 + s * 22.4 + sw * 0.4, 22 + dy], [34 + s * 24 + sw * 0.8, 36 + dy + lift * 0.5], [34 + s * 20.6 + sw, 48 + lift], [34 + s * 23.6 + sw, 57.6 + lift]];
      const R = [2.5, 5.5, 6.5, 4.5, 0.6];
      layer(() => {
        for (let i = 1; i < 5; i++) seg(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], R[i - 1], R[i], (x, y, k, q) => clamp(0.44 + q * 0.4, 0.06, 0.82));
        for (const [o, t, a] of [[-0.45, 1, 1], [0.05, 0, 1], [0.5, 0, 2]]) {
          const pts = [];
          for (let i = a; i < 5; i++) pts.push([P[i][0] + o * R[i] * s, P[i][1] + Math.abs(o) * 2]);
          path(pts, 0.3, t);
        }
        path([[P[1][0] - 3, P[1][1] + 1], [P[2][0] - 3, P[2][1] - 4]], 0.6, 1);
      }, 2);
    }
    // リボン（白ふちで髪から浮かせる）
    for (const s of [-1, 1]) {
      const x = 34 + s * 14.4, y = 18.4 + dy, fl = Math.round(lag * 1.6);
      over(() => {
        seg(x, y, x + s * 3.4, y + 11 + fl, 1.4, 2.2, 0.16);
        seg(x, y, x - s * 2.6, y + 10 - fl * 0.5, 1.4, 2, 0.16);
        poly([[x, y], [x - 10, y - 8.4 - fl], [x - 11, y + 3.4 - fl]], 0.16);
        poly([[x, y], [x + 10, y - 8.4 - fl], [x + 11, y + 3.4 - fl]], 0.16);
      }, 2, 2);
      line(x - 8.6, y - 5.4 - fl, x - 4, y - 2, 1, 1.2); line(x + 8.6, y - 5.4 - fl, x + 4, y - 2, 1, 1.2);
      path([[x - 9, y + 0.6 - fl], [x - 3, y + 0.4]], 0.4, 0); path([[x + 9, y + 0.6 - fl], [x + 3, y + 0.4]], 0.4, 0);
      layer(() => { ell(x, y, 3.2, 3.4, sph(0.05, 0.7)); ell(x - 1, y - 1.2, 1, 1, 1); }, 2);
    }
    if (f % 24 < 10) sparkle(26, 12 + dy, f % 24 < 3 || f % 24 > 6 ? 2.5 : 4);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return twin_tails_mono;
},
function(){
const pinata_mono = (() => {
  // ピニャータ 1bit 12fps 48コマ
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

  // 5色の紙房は模様違いで表す
  const PAT = [
    (X, Y) => 1,
    (X, Y) => 0.5,
    (X, Y) => ((X + Y + 600) % 5 < 2 ? 0 : 1),
    (X, Y) => 0.14,
    (X, Y) => ((X & 3) < 2 && (Y & 3) < 2 ? 0 : 0.88)
  ];
  function scene(f, ph) {
    const hit = f % 24;
    const kick = hit >= 6 ? Math.exp(-(hit - 6) / 8) * Math.sin((hit - 6) * 0.7) : Math.exp(-(hit + 18) / 8) * Math.sin((hit + 18) * 0.7);
    const ang = -0.28 * kick;
    const cx = 30 + Math.round(-Math.sin(ang) * 24), cy = 30;
    over(() => line(30, 2, cx, cy - 14, (x, y, k, s, X, Y) => (Y % 4 < 2 ? 1 : 0.2), 1.6), 1);
    // 棘（円錐）
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5 + ang;
      const tip = [cx + 23 * Math.cos(a), cy + 23 * Math.sin(a)];
      layer(() => {
        seg(cx + 7 * Math.cos(a), cy + 7 * Math.sin(a), tip[0], tip[1], 7, 0.7, (x, y, k, s, X, Y) => {
          const d = Math.hypot(x - cx, y - cy);
          const band = Math.floor((d + Math.abs(s) * -2.2 + 2) / 3.4);
          if (((d + Math.abs(s) * -2.2 + 2) % 3.4) < 0.6) return 0;
          return PAT[(band + i) % 5](X, Y);
        });
      });
      const sw = Math.round(Math.sin(ph * 4 + i * 2) + kick * 2);
      over(() => {
        for (let k = -1; k <= 1; k++) line(tip[0], tip[1], tip[0] + Math.cos(a) * 3 + k * 2.2 + sw, tip[1] + Math.sin(a) * 3 + 2.4, k ? 1 : 0.5, 1);
      }, 2);
    }
    layer(() => {
      ell(cx, cy, 12.2, 12.2, (x, y, u, v, d, X, Y) => {
        const w = y - cy + Math.abs((((x - cx + 60) % 4) - 2)) * 0.9;
        const band = Math.floor((w + 12) / 4.4), low = (w + 12) % 4.4;
        if (low < 0.7) return 0;
        const t = PAT[[0, 3, 1, 0, 2, 4, 0][clamp(band, 0, 6)]](X, Y);
        return u > 0.65 ? t * 0.55 : t;
      });
      ell(cx, cy, 4.6, 4.6, 0); ell(cx, cy, 3.6, 3.6, sph(0.4, 1.2));
    });
    // 叩き棒
    const sa = hit < 4 ? -0.3 - hit * 0.12 : hit < 7 ? -0.66 + (hit - 4) * 0.42 : hit < 12 ? 0.3 : 0.3 - (hit - 12) * 0.05;
    const hx = 64, hy = 58, len = 25;
    const ex = hx - len * Math.cos(sa + 0.55), ey = hy - len * Math.sin(sa + 0.55);
    layer(() => {
      seg(hx, hy, ex, ey, 2.2, 2.2, (x, y, k, s) => (Math.floor(k * 9 + s * 0.6) % 2 ? clamp(0.1 + s * 0.3, 0, 0.4) : 1));
      ell(hx - 1, hy - 1, 3.2, 3.2, sph(0.1, 0.9));
    });
    if (hit >= 6 && hit < 10) sparkle(Math.round(ex), Math.round(ey), hit < 8 ? 6 : 4.5);
    // こぼれる飴
    for (let i = 0; i < 8; i++) {
      const t = ((f + 48 - 7 - i * 3) % 24);
      const x = cx + ((i * 7) % 17 - 8) * (1 + t * 0.08), y = cy + 12 + t * 1.3 + t * t * 0.06 - (i % 3) * 2;
      if (y < 63 && t < 19) {
        over(() => {
          poly([[x - 3.2, y - 1.4], [x - 1, y], [x - 3.2, y + 1.4]], 1);
          poly([[x + 3.2, y - 1.4], [x + 1, y], [x + 3.2, y + 1.4]], 1);
          ell(x, y, 1.7, 1.7, (p, q, u, v, d, X, Y) => PAT[i % 5](X, Y));
          dot(DX(x - 0.6), DX(y - 0.6), 1);
        }, 2);
      }
    }
    // 積もった飴
    [[9, 62, 0], [15, 63, 3], [21, 61, 1], [40, 63, 2], [47, 62, 4]].forEach(([x, y, i]) => {
      layer(() => {
        ell(x, y, 2.8, 2, (p, q, u, v, d, X, Y) => PAT[i](X, Y));
        dot(DX(x - 1), DX(y - 0.8), 1);
      });
    });
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return pinata_mono;
},
function(){
const noodle_maker_mono = (() => {
  // 自動製麺機 1bit 12fps 48コマ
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
    // 本体
    layer(() => {
      poly([[11, 17], [17, 13], [58, 13], [52, 17]], 1);
      poly([[52, 17], [58, 13], [58, 46], [52, 52]], lin(0.62, 0.38, 52, 17, 58, 50));
      rect(11, 17, 42, 36, (x, y) => (x < 13 ? 0.8 : clamp(1.2 - Math.max(0, (x - 11) * 0.5 + (y - 17) - 36) * 0.02, 0.75, 1)));
      line(11.5, 17, 52, 17, 0, 0.8); line(52, 17, 52, 52, 0, 0.8);
    });
    // ふた
    layer(() => { rect(19, 8, 30, 6, lin(1, 0.45, 19, 8, 19, 14)); rect(29, 5, 10, 3, 0.15); line(30, 5, 36, 5, 1, 0.8); });
    // 透明槽
    layer(() => {
      rect(15, 20, 33, 19, 0);
      rect(16, 21, 31, 17, lin(0.6, 0.35, 16, 21, 40, 40));
    }, 2);
    layer(() => {
      ell(31, 30, 10 + Math.sin(ph * 4) * 2, 7 - Math.sin(ph * 4), sph(0.55, 1.2), Math.sin(ph * 2) * 0.35);
    }, 1);
    const a = ph * 3;
    over(() => {
      seg(31 - 12 * Math.cos(a), 29 - 6 * Math.sin(a), 31 + 12 * Math.cos(a), 29 + 6 * Math.sin(a), 1.1, 1.1, cyl(0.4, 1));
      ell(31, 29, 2.8, 2.8, sph(0.2, 1.1));
      for (let i = 0; i < 5; i++) { const q = ph * 2 + i * 1.3; ell(31 + 13.6 * Math.cos(q), 29 + 7 * Math.sin(q), 0.9, 0.9, 1); }
    }, 1);
    line(17.4, 22.4, 17.4, 31, 1, 1); line(19.4, 22.4, 19.4, 26, 1, 0.8); line(21, 22.4, 24, 22.4, 1, 0.8);
    // 操作部
    layer(() => { rect(14, 41, 9, 7, 0); rect(15, 42, 7, 3, f % 16 < 8 ? 1 : 0.4); }, 0);
    layer(() => { ell(44, 44, 3.2, 3.2, sph(0.05, 0.6)); ell(43, 43, 0.9, 0.9, 1); }, 1);
    layer(() => ell(37, 44, 2.2, 2.2, sph(0.5, 1.1)), 1);
    // 出口
    layer(() => { rect(22, 46, 22, 5, lin(1, 0.2, 22, 46, 22, 51)); for (let x = 25; x < 43; x += 3) rect(x, 49, 1.4, 2, 0); });
    // 足
    rect(13, 52, 6, 3, 0.1); rect(45, 52, 6, 3, 0.1);
    // 受け皿
    layer(() => { ell(33, 61, 23.4, 4.2, sph(0, 0.5)); ell(33, 60, 19, 2.6, 1); });
    // 麺
    layer(() => {
      for (let i = 0; i < 6; i++) {
        const x = 25 + i * 3.2;
        const l = 9 + ((i * 3 + Math.floor(f / 4)) % 4);
        const pts = [];
        for (let y = 51; y <= 51 + Math.min(l, 10); y += 1) pts.push([x + Math.sin(y * 0.55 - ph * 4 + i) * 0.9, y]);
        layer(() => {
          path(pts, 0.8, (p, q, k, s, X, Y) => ((Y + i * 2 + f * 2) % 8 < 2 ? 0.55 : 1));
        }, 1, 1, true);
      }
    }, 1);
    layer(() => {
      ell(33, 60, 13.2, 3.6, 1);
      for (let k = 0; k < 4; k++) {
        const pts = [];
        for (let x = 23 + k * 1.6; x <= 43 - k * 1.6; x += 1.5) pts.push([x, 58.2 + k * 1.3 + Math.sin(x * 0.9 + k) * 0.7]);
        path(pts, 0.25, 0.2);
      }
    }, 2);
    if (f % 16 < 6) sparkle(56, 8, f % 16 < 3 ? 3.5 : 2.5);
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      post(() => over(() => { ell(7 - Math.sin(t * TAU), 40 - t * 20, 0.9, 0.9, 1); ell(62, 34 - t * 18, 0.9, 0.9, 1); }, 1));
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return noodle_maker_mono;
},
function(){
const samovar_tea_mono = (() => {
  // サモワールの紅茶 1bit 12fps 48コマ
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
    // 金属は明暗の縦帯で表す
    const band = (x0, x1) => (x) => {
      const u = (x - x0) / (x1 - x0);
      return u < 0.1 ? 0.45 : u < 0.2 ? 0.8 : u < 0.34 ? 1 : u < 0.55 ? 0.68 : u < 0.7 ? 0.45 : u < 0.86 ? 0.18 : 0.6;
    };
    layer(() => ell(28, 62, 20.4, 3.6, sph(0.15, 0.95)));
    // 脚と台座
    layer(() => {
      poly([[18, 52], [38, 52], [42, 60], [14, 60]], band(14, 43));
      rect(14, 59, 29, 2, 0.15);
    });
    // 胴
    layer(() => {
      ell(28, 39, 18.2, 15.2, (x, y, u, v) => {
        const t = band(10, 46)(x + v * v * u * 5);
        return v > 0.7 ? t * 0.6 : t;
      });
    });
    layer(() => rect(16, 26, 25, 4, band(16, 41)), 1);
    for (const [x0, y, x1] of [[12, 34, 44], [13, 47, 43]]) { line(x0, y, x1, y, 0, 0.9); line(x0 + 1, y + 1.2, x1 - 1, y + 1.2, 1, 0.8); }
    for (let x = 18; x < 40; x += 5) { ell(x, 50.4, 1, 1, 0); dot(DX(x - 0.3), DX(50), 1); }
    layer(() => { ell(28, 41, 4.2, 4.2, sph(0.35, 1.2)); ell(28, 41, 1.4, 1.4, 0); }, 2);
    line(15.6, 36, 15.6, 42, 1, 1.4);
    // 取っ手
    for (const s of [-1, 1]) {
      layer(() => path([[28 + s * 16, 31], [28 + s * 22, 30], [28 + s * 22, 38], [28 + s * 17, 41]], 1.4, cyl(0.35, 1)), 2);
      layer(() => ell(28 + s * 22, 34, 2.3, 3.6, sph(0, 0.45)), 1);
    }
    // 上の首と急須
    layer(() => { rect(20, 21, 17, 6, band(20, 37)); rect(18, 26, 21, 2, 1); });
    layer(() => path([[36, 16], [42, 13], [44, 9]], 1.6, 1), 2);
    layer(() => path([[19, 13], [14, 13], [14, 19], [20, 19]], 1, 1), 2);
    layer(() => {
      ell(28, 16, 10.2, 7.2, sph(0.6, 1.3));
      line(19, 17.6, 37, 17.6, 0, 0.8);
      for (let x = 22; x < 36; x += 4) {
        for (const [i, j] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) dot(DX(x + i * 0.8), DX(14.6 + j * 0.8), 0);
        ell(x + 0.6, 20, 0.6, 0.6, 0);
      }
      rect(23, 9, 11, 2, 0.6);
    });
    layer(() => ell(28, 7.8, 2.4, 2, sph(0.2, 1)), 1);
    // 蛇口
    layer(() => {
      seg(42, 45, 53, 45, 2.3, 2.3, cyl(0.2, 1));
      seg(52, 45, 52, 49, 1.7, 1.7, cyl(0.2, 1));
      seg(48, 45, 48, 40, 0.8, 0.8, 0.7);
      rect(45, 38, 7, 3, 1);
    });
    // ガラス杯
    const lvl = f < 36 ? Math.floor(f / 36 * 8) + 3 : 11 - Math.floor((f - 36) / 12 * 8);
    const top = 62 - lvl;
    layer(() => {
      poly([[46, 50], [60.4, 50], [58.4, 63.4], [48, 63.4]], 1);
      poly([[47, top], [59.4, top], [58, 62], [48.4, 62]], (x) => (x < 49.5 ? 0.6 : x < 51 ? 0.45 : x < 56 ? 0.25 : 0.1));
      line(47, top, 59, top, 1, 0.8); line(47.4, top - 0.8, 59, top - 0.8, 0, 0.6);
      line(48, 52, 49.4, 61, 1, 0.8);
      line(46, 50.2, 60, 50.2, 0, 0.6);
    });
    layer(() => {
      rect(47, 57, 13, 3, lin(1, 0.35, 47, 0, 60, 0));
      for (let x = 49; x < 59; x += 3) dot(DX(x), DX(58.4), 0);
    });
    layer(() => path([[59.6, 54], [63.4, 54], [63.4, 59], [59.6, 59]], 0.6, 0.75), 1);
    if (f < 36) {
      layer(() => { for (let y = 50; y < top; y += 0.5) px(52, y, ((y * 2 - f * 2) % 8 + 8) % 8 < 3 ? 1 : 0.2); }, 1);
      for (const [x, y] of [[50 + (f % 3), top - 1], [55 - (f % 2), top - 1]]) { dot(DX(x), DX(y), 0); dot(DX(x) + 1, DX(y), 0); }
    }
    // 湯気
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48, yy = 9 - t * 6;
      post(() => over(() => {
        const pts = [];
        for (let j = 0; j < 4; j++) if (yy + j - 1 > 1) pts.push([44 + k * 3 + 1.8 * Math.sin(j * 1.1 + ph * 3 + k * 2) + t * 5, yy + j * 1.2 - 1]);
        path(pts, t < 0.6 ? 0.7 : 0.4, 1);
      }, 1));
    }
    if (f % 24 < 8) sparkle(18, 32, f % 24 < 4 ? 3.5 : 2.5);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return samovar_tea_mono;
},
function(){
const stained_glass_window_mono = (() => {
  // 丸いステンドグラス 1bit 12fps 48コマ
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

  // 4色は模様違い：赤=濃い格子、青=斜め縞、緑=水玉、黄=淡い白。v(0..2)が明るさ
  const GLASS = {
    r: (X, Y, v) => [0.1, 0.3, 0.55][v],
    b: (X, Y, v) => ((X + Y + 600) % 6 < [4, 3, 1][v] ? 0 : 1),
    g: (X, Y, v) => ((X + 600) % 5 < 2 && (Y + 600) % 5 < 2 ? (v ? 0 : 1) : [0.2, 0.62, 0.95][v]),
    y: (X, Y, v) => [0.7, 0.9, 1][v]
  };
  function scene(f, ph) {
    const cx = 33.5, cy = 33.5;
    const light = f / 48 * TAU - Math.PI * 0.75;
    const pet = TAU / 8;
    shape(2, 2, 65, 65, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      if (r > 30.8) return null;
      const a = Math.atan2(dy, dx), deg = (a + TAU) % TAU;
      if (r > 26) {
        if (((deg + 0.13) % (TAU / 12)) * r < 0.8 || r < 26.9) return 0;
        const l = -(dx + dy) / r;
        return r > 29 ? (l > 0 ? 1 : 0.4) : r < 28 ? (l > 0 ? 0.4 : 1) : 0.72 + l * 0.12;
      }
      const k = Math.floor((deg + pet / 2) % TAU / pet);
      const local = ((deg + pet / 2) % pet) - pet / 2;
      const edgeR = 9 + 12 * Math.sqrt(Math.max(0, Math.cos(local * Math.PI / pet)));
      if (r > 24.6) return 0;
      if (r >= 6.2 && r < 8.2) return 0;
      let key;
      const inner = r >= 8.2 && r < edgeR;
      if (r < 6.2) key = "y";
      else if (inner) {
        if (Math.abs(local) * r > (pet / 2) * r - 0.75 || Math.abs(r - 15) < 0.65) return 0;
        key = k % 2 ? "b" : "r";
      } else {
        if (r < edgeR + 1.5) return 0;
        if ((deg % pet) * r < 0.75 || (pet - deg % pet) * r < 0.75) return 0;
        key = Math.floor(deg / pet) % 2 ? "y" : "g";
      }
      const diff = Math.atan2(Math.sin(a - light), Math.cos(a - light));
      let v = Math.abs(diff) < 0.55 ? 2 : Math.abs(diff) < 1.7 ? 1 : 0;
      if (r < 6.2) v = 1 + (f % 12 < 6 ? 1 : 0);
      else if (inner && r < 15 && v < 2) v++;
      // 硝子の反射
      if (((X - Y + 600) % 23) === 0 && v > 0) return 1;
      return GLASS[key](X, Y, v);
    });
    for (let k = 0; k < 8; k++) {
      const a = k * pet;
      line(cx + 2 * Math.cos(a), cy + 2 * Math.sin(a), cx + 6 * Math.cos(a), cy + 6 * Math.sin(a), 0, 0.8);
    }
    ell(cx, cy, 2.2, 2.2, 0); ell(cx - 0.3, cy - 0.3, 1.1, 1.1, 1);
    const sx = Math.round(cx + 18 * Math.cos(light)), sy = Math.round(cy + 18 * Math.sin(light));
    sparkle(sx, sy, f % 8 < 4 ? 4.5 : 3);
    const sx2 = Math.round(cx + 11 * Math.cos(light + 0.4)), sy2 = Math.round(cy + 11 * Math.sin(light + 0.4));
    sparkle(sx2, sy2, 2);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return stained_glass_window_mono;
},
function(){
const chokoku_to_mono = (() => {
  // 彫刻刀セット 1bit 12fps 48コマ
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

  function knife(x, y0, kind) {
    // 刃
    layer(() => {
      const steel = (i) => (i < x - 0.4 ? 1 : i < x + 0.8 ? 0.75 : 0.35);
      rect(x - 1, y0, 3, 8, steel);
      if (kind === 0) poly([[x - 2, y0 + 1], [x + 2.4, y0 - 4.6], [x + 2.4, y0 + 1]], steel);
      if (kind === 1) { rect(x - 2, y0 - 3, 5, 4, steel); line(x + 0.5, y0 - 3, x + 0.5, y0 - 1.4, 0, 1); }
      if (kind === 2) poly([[x - 2.4, y0 + 1], [x + 0.4, y0 - 5.4], [x + 3.4, y0 + 1]], steel);
      if (kind === 3) { ell(x + 0.2, y0 - 1, 2.7, 3.2, steel); line(x + 0.2, y0 - 3.6, x + 0.2, y0 - 2, 0, 1); }
      line(x - 1, y0 - 1, x - 1, y0 + 4, 1, 0.8);
    }, 2);
    // 丸木の柄
    layer(() => {
      seg(x, y0 + 8, x, y0 + 22, 2.6, 2.8, (i, j) => {
        const u = i - x;
        const grain = Math.sin(j * 0.9 + u * u * 0.8 + x) > 0.82;
        return grain ? 0.4 : u < -1.4 ? 0.75 : u < 0.4 ? 1 : u < 1.6 ? 0.7 : 0.35;
      });
      rect(x - 2.4, y0 + 8, 6, 2, 0.2); line(x - 2, y0 + 8.4, x + 2, y0 + 8.4, 1, 0.8);
    }, 2);
  }
  function scene(f, ph) {
    // 布巻きケース
    layer(() => poly([[5, 10], [50, 8], [52, 38], [4, 40]], (x, y, X, Y) => ((X + Y) % 6 === 0 || (X - Y + 600) % 6 === 0 ? 0.45 : 0.18)));
    knife(12, 10, 0); knife(22, 9, 1); knife(32, 9, 2); knife(42, 9, 3);
    layer(() => {
      poly([[4, 25], [52, 23], [52, 40], [4, 41]], (x, y, X, Y) => {
        const t = lin(0.58, 0.24, 4, 23, 36, 46)(x, y);
        return (X % 4 === 0 && Y % 2 === 0) ? t * 0.4 : t;
      });
      for (let x = 7; x < 50; x += 3) { line(x, 27 - x / 24, x + 1.2, 27 - x / 24, 1, 0.8); line(x, 38, x + 1.2, 38, 1, 0.8); }
      for (const x of [17, 27, 37]) line(x, 27, x, 39, 0, 1);
    });
    over(() => { path([[52, 31], [56, 29], [59, 31], [58, 37]], 0.4, 0); rect(56.5, 37, 4, 4, 0.2); line(56.6, 38, 60, 38, 1, 0.8); }, 1, 2);
    // 木の板
    layer(() => {
      poly([[4, 49], [62, 47], [64, 56], [3, 58]], (x, y) => (Math.sin(y * 2.3 + Math.sin(x * 0.2) * 1.8) > 0.93 ? 0.45 : clamp(1.08 - x * 0.003, 0.85, 1)));
      poly([[3, 58], [64, 56], [64, 61], [3, 63]], (x, y, X, Y) => (X % 7 === 0 ? 0.15 : lin(0.62, 0.32, 3, 58, 60, 62)(x, y)));
      line(3.4, 58, 63.6, 56, 0, 0.8);
    });
    // 彫り跡
    const t = f < 36 ? f / 36 : 1 - (f - 36) / 12;
    const tip = Math.round(34 - 18 * t);
    if (tip < 33) {
      poly([[tip, 53], [35, 51], [35, 53], [tip + 1, 54.6]], 0.35);
      hair(tip + 1, 52.6, 35, 51, 0); hair(tip + 2, 55, 34, 53.6, 0);
    }
    // 削る刀
    const ky = 53;
    over(() => {
      seg(tip, ky, tip + 10, ky - 4, 0.6, 1.8, cyl(0.45, 1.1));
      layer(() => seg(tip + 10, ky - 4, tip + 27, ky - 11, 2.8, 3.2, (x, y, k, s) => (Math.sin(k * 22 + s * 2) > 0.85 ? 0.35 : clamp(0.66 + s * 0.45, 0.2, 1))), 2);
      layer(() => seg(tip + 10, ky - 4, tip + 12, ky - 5, 2.9, 2.9, 0.15), 1);
    }, 2);
    // くるりと巻く削りくず
    const grow2 = f < 36 ? Math.min(1, f / 24 + 0.25) : 1 - (f - 36) / 12;
    if (grow2 > 0.15) {
      over(() => {
        const R = 2 + 5 * grow2, ox = tip - R * 0.6, oy = ky - R + 1;
        const pts = [[tip, ky]];
        for (let i = 1; i <= 26; i++) {
          const u = i / 26, a = 0.9 + u * TAU * 1.45, r = R * (1 - u * 0.62);
          pts.push([ox + r * Math.cos(a), oy + r * Math.sin(a)]);
        }
        path(pts, 0.9, 1);
      }, 2);
    }
    for (const [x, y] of [[48, 59], [53, 60], [9, 60], [57, 58]]) {
      layer(() => poly([[x - 1, y + 0.6], [x + 1, y - 1.4], [x + 3, y], [x + 1, y + 1]], 1), 1);
    }
    if (f % 24 < 8) sparkle(52, 9, f % 24 < 4 ? 3.5 : 2);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return chokoku_to_mono;
},
function(){
const beach_flags_mono = (() => {
  // ビーチフラッグス 1bit 12fps 48コマ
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
    // 白砂
    layer(() => {
      ell(34, 57, 31, 8, (x, y, u, v, d, X, Y) => (hash(X, Y) > 0.93 ? 0 : d > 0.55 && v > 0 ? 0.72 : 0.96));
      for (const [x, y] of [[12, 57], [20, 61], [28, 55], [44, 62], [52, 56], [58, 59], [36, 61], [48, 53]]) line(x - 1, y, x + 2, y - 0.4, 0.3, 0.9);
    });
    // 旗の位置と手の動き
    let lift = 0, tilt = 0, hx = 4, hy = 46, grab = false;
    if (f < 12) { const t = f / 12; hx = 6 + t * t * 24; hy = 47 + Math.sin(t * Math.PI) * -4 + t * 3; }
    else if (f < 26) { const t = Math.min(1, (f - 12) / 9); grab = true; lift = Math.round(t * 16); tilt = -t * 0.45; hx = 40 - 6 - lift * 0.9; hy = 50 - lift; }
    else if (f < 36) { const t = (f - 26) / 10; lift = Math.round(16 * (1 - t * t)); tilt = -0.45 * (1 - t); grab = f < 33; hx = 34 - lift * 0.9; hy = 50 - lift; if (!grab) { hx -= (f - 32) * 5; } }
    else { const t = (f - 36) / 12; hx = 19 - t * 13; hy = 50 - t * 4; }
    if (f >= 12 && f < 26) hx = 34 - lift * 0.9;
    const bx = 40 - lift * 0.8, by = 56 - lift;
    const len = 34;
    const tx = bx + Math.sin(tilt) * len, ty = by - Math.cos(tilt) * len;
    if (lift < 2) ell(40, 57, 5, 2, 0.15);
    layer(() => {
      seg(bx, by, tx, ty, 1.6, 1.6, cyl(0.2, 1));
      ell(tx, ty - 1, 2.8, 2.8, sph(0.4, 1.2));
    });
    // 旗
    layer(() => {
      const top = [], bot = [];
      for (let i = 0; i <= 10; i++) {
        const u = i / 10, wav = Math.sin(u * 5 - ph * 4) * 2.4 * u;
        top.push([tx + 1 + u * 19, ty + 2 + wav + u * 2]);
        bot.unshift([tx + 1 - Math.sin(tilt) * 13 + u * 19, ty + 16 + wav - u * 3]);
      }
      poly(top.concat(bot), (x) => {
        const s = Math.cos((x - tx - 1) / 19 * 5 - ph * 4);
        return s > 0.5 ? 0.5 : s > -0.3 ? 0.3 : s > -0.75 ? 0.14 : 0;
      });
      const stripe = [];
      for (let i = 1; i <= 9; i++) { const u = i / 10, wav = Math.sin(u * 5 - ph * 4) * 2.4 * u; stripe.push([tx + 1 + u * 19, ty + 9.4 + wav]); }
      path(stripe, 0.9, 1);
    });
    // 手と腕
    if (f < 46) {
      layer(() => {
        seg(Math.max(4, hx - 17), Math.min(58, hy + 7), hx - 4, hy + 1, 4, 3, cyl(0.6, 1.1));
        seg(Math.max(4, hx - 17), Math.min(58, hy + 7), Math.max(5, hx - 11), Math.min(56, hy + 4), 4.6, 4.4, cyl(0, 0.55));
      });
      layer(() => ell(hx, hy, 4.8, 4.2, sph(0.6, 1.2)), 2);
      for (let k = 0; k < 3; k++) layer(() => seg(hx + 1, hy - 3 + k * 3, hx + (grab ? 5 : 8), hy - 4 + k * 3 + (grab ? 1 : 0), 1.2, 1, cyl(0.65, 1.1)), 2);
      layer(() => seg(hx - 1, hy + 3, hx + 4, hy + (grab ? 4 : 6), 1.3, 1.1, cyl(0.6, 1)), 2);
    }
    // 砂煙
    const puff = (x, y, t) => {
      if (t < 0 || t >= 1) return;
      post(() => over(() => {
        for (let i = 0; i < 18; i++) {
          const a = -Math.PI + (i + 0.5) / 18 * Math.PI, r = 3 + t * (9 + (i * 7) % 8);
          const gx = Math.max(4, x + Math.cos(a) * r), gy = Math.min(62, y - 2 + Math.sin(a) * r * 1.5 + t * t * 10);
          const s = t < 0.6 && i % 2 ? 1.3 : 0.7;
          ell(gx, gy, s, s, i % 3 === 0 ? 0.4 : 1);
        }
      }, 1));
    };
    puff(14, 58, f / 14);
    puff(40, 56, (f - 12) / 12);
    puff(40, 56, (f - 35) / 11);
    if (f >= 46 || f < 1) puff(12, 59, 0.2);
    if (f >= 35 && f < 41) sparkle(52, 8, f < 38 ? 4.5 : 3);
    sparkle(8, 12, f % 24 < 12 ? 3 : 2);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return beach_flags_mono;
}
]);
