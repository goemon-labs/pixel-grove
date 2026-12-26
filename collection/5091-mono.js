window.pixelBatch("5091-mono",[
function(){
const cheesemaker_mono = (() => {
  // 山のチーズ職人 1bit 12fps 64コマ
  const S = 156, N = 64, K = 2.08, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    const flip = f >= 40;
    const s = flip ? (f - 40) / 24 : 0;
    const lift = flip ? rd(sin(s * PI) * 8) : 0;
    const ang = s * PI;
    const rub = flip ? 0 : rd(6 * sin(f * PI / 5));
    part(() => {
      poly([[17, 27], [42, 27], [47, 50], [12, 50]], (x) => x < 22 ? 0.6 : x > 38 ? 0.25 : 0.4);
    });
    part(() => { poly([[22, 30], [37, 30], [42, 50], [17, 50]], (x) => x < 34 ? 1 : 0.82); }, 1.5);
    line(22, 30, 25, 26, 0.9, 2); line(37, 30, 34, 26, 0.9, 2);
    part(() => { seg(29, 23, 29, 27, 3.4, 3.4, 0.75); ell(29, 18, 9, 9, [0.75, 1]); });
    part(() => { ell(20.5, 20, 2, 2.4, 0.85); ell(37.5, 20, 2, 2.4, 0.75); });
    for (const x of [26, 33]) { dot(x, 19, 0, 4); dot(x - 0.3, 18.7, 1, 1); line(x - 1.8, 16.2, x + 1.5, 16.2, 0, 2); }
    line(23, 22, 24.5, 22, 0.45, 3); line(34, 22, 35.5, 22, 0.45, 3);
    part(() => {
      seg(29, 22.5, 24, 24.5, 1.9, 0.8, [0.15, 0.7]);
      seg(29, 22.5, 34, 24.5, 1.9, 0.8, [0.15, 0.7]);
    }, 1.5);
    part(() => { ell(29, 21, 2, 1.6, 0.9); }, 1.5);
    part(() => {
      ell(24, 8, 6, 5, [0.8, 1]);
      ell(34, 8, 6, 5, [0.7, 1]);
      ell(29, 6, 7, 4.5, [0.85, 1]);
      rect(21, 10, 17, 5, (x) => x < 28 ? 1 : 0.85);
    });
    line(21, 12, 37, 12, 0, 1);
    for (const x of [25, 29, 33]) line(x, 7, x, 11, 0.5, 1);
    part(() => {
      rect(3, 50, 61, 5, 0.65);
      rect(3, 50, 61, 1.2, 1);
      rect(3, 54, 61, 1, 0.35);
    });
    part(() => { rect(7, 55, 5, 9, 0.35); rect(55, 55, 5, 9, 0.35); rect(12, 56, 43, 3, 0.2); });
    for (const x of [14, 33, 49]) line(x, 52.4, x + 8, 52.4, 0.2, 1);
    const cx = 27, cy = 43 - lift;
    part(() => {
      if (!flip) {
        ell(cx, cy + 3, 18, 6, 0.4);
        rect(cx - 18, cy - 2, 37, 6, (x) => x < cx - 12 ? 0.95 : x > cx + 11 ? 0.4 : 0.7);
      } else {
        ell(cx, cy, 18, Math.max(5, 16 * Math.abs(sin(ang))), [0.3, 0.9]);
      }
    });
    if (!flip) {
      part(() => { ell(cx, cy - 3, 18, 6, [0.7, 1]); }, 1.5);
      ell(cx, cy - 3, 12, 3.4, 0.85);
      line(cx - 12, cy - 4, cx - 5, cy - 6, 1, 2);
      path([[cx - 17, cy + 3], [cx - 8, cy + 4.6], [cx + 8, cy + 4.6], [cx + 17, cy + 3]], 0, 1);
    } else {
      const rr = Math.max(5, 16 * Math.abs(sin(ang)));
      part(() => { ell(cx, cy, 14, Math.max(2.5, rr - 3), [0.65, 1]); }, 1.5);
      line(cx - 8, cy - rr * 0.4, cx - 3, cy - rr * 0.55, 1, 2);
    }
    part(() => {
      poly([[47, 43], [62, 40], [62, 50], [47, 50]], 0.7);
      poly([[47, 43], [55, 36], [62, 40]], 0.95);
    });
    line(47, 43, 62, 40, 0, 2);
    for (const [x, y, r] of [[51, 46, 1.6], [57, 44, 2], [58, 48, 1.2], [54.5, 39.4, 1]]) ell(x, y, r, r, 0.1);
    const lx = flip ? cx - 17 : 14 + rub * 0.5, ly = flip ? cy + 1 : 41;
    const rx = flip ? cx + 17 : 31 + rub, ry = flip ? cy + 1 : 36 + Math.abs(rub) * 0.2;
    part(() => {
      curve([[18, 30], [8, 36], [lx, ly]], 4, 2.6, [0.35, 0.85]);
      curve([[41, 30], [48, 33], [rx, ry]], 4, 2.6, [0.2, 0.65]);
    });
    if (!flip) part(() => { ell(rx - 1, ry + 2, 6, 3, [0.7, 1]); }, 1.5);
    part(() => { ell(lx, ly, 3.4, 3, [0.7, 1]); ell(rx, ry, 3.4, 3, [0.7, 1]); });
    const g2 = f % 20;
    if (g2 < 10) spark(55, 38, g2 < 2 || g2 > 7 ? 1 : g2 < 4 || g2 > 5 ? 2 : 4);
    if (!flip && f % 10 < 5) spark(12, 34, 2);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return cheesemaker_mono;
},
function(){
const airplane_mode_mono = (() => {
  // 機内モード 1bit 12fps 60コマ
  const S = 156, N = 60, K = 2.1, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    const bx = 30, by = 37;
    part(() => { ell(bx, by + 2, 25, 25, 0.1); });
    part(() => { ell(bx, by, 25, 25, [0.15, 0.7]); });
    part(() => { ell(bx, by, 21, 21, [0.05, 0.42]); }, 1.5);
    for (let a = 3.5; a < 4.7; a += 0.03) dot(bx + cos(a) * 23, by + sin(a) * 23, 1, 3);
    dot(bx - 22.5, by + 2, 1, 3);
    let d = 0, sc = 1;
    if (f >= 10 && f < 28) d = Math.pow((f - 10) / 18, 2) * 46;
    else if (f >= 28 && f < 36) sc = 0;
    else if (f >= 36 && f < 48) d = -Math.pow(1 - (f - 36) / 12, 2) * 22;
    if (f >= 36 && f < 40) sc = 0.45 + (f - 36) * 0.1;
    if (f >= 20 && f < 28) sc = 1 - (f - 20) * 0.09;
    if (f < 10) d = (f % 10 < 5 ? 0 : 0.8) * (f > 3 ? 1 : 0);
    const cx = bx + d * 0.7071, cy = by - d * 0.7071;
    const P = list => list.map(([x, y]) => [cx + (x - y) * 0.7071 * sc, cy + (x + y) * 0.7071 * sc]);
    if (sc > 0) {
      if (f >= 12 && f < 28) {
        for (let k = 0; k < 3; k++) {
          const o = k * 5 - 5;
          part(() => { line(cx - 13 + o, cy + 13 + o, cx - 19 + o, cy + 19 + o, 1, 2); }, 1.5);
        }
      }
      part(() => {
        poly(P([[0, -17], [2.6, -14], [3, -6], [17, 3], [17, 7], [3, 3], [2.4, 10], [7, 14], [7, 16.5], [0, 14.5], [-7, 16.5], [-7, 14], [-2.4, 10], [-3, 3], [-17, 7], [-17, 3], [-3, -6], [-2.6, -14]]), 1);
        poly(P([[0.5, -15], [2.6, -13], [3, -6], [16, 3.5], [16, 6], [3, 2.5], [2.4, 10], [6, 14], [6, 15], [0.5, 13]]), 0.75);
      }, 2.5);
    }
    let arcs = 3;
    if (f >= 13 && f < 17) arcs = 2;
    else if (f >= 17 && f < 21) arcs = 1;
    else if (f >= 21 && f < 46) arcs = 0;
    else if (f >= 46 && f < 50) arcs = 1;
    else if (f >= 50 && f < 54) arcs = 2;
    const ax = 47, ay = 20;
    part(() => { ell(ax + 1, ay - 1, 2.2, 2.2, arcs > 0 ? 1 : 0.55); });
    for (let n = 1; n <= arcs; n++) {
      const r = 1 + n * 5;
      part(() => {
        const pts = [];
        for (let a = -1.48; a <= -0.08; a += 0.14) pts.push([ax + 1 + cos(a) * r, ay + 1 + sin(a) * r]);
        curve(pts, 1.2, 1.2, n === 2 ? 0.75 : 1);
      });
    }
    if (f >= 21 && f < 26) {
      const k = f - 21;
      for (let i = 0; i < 4; i++) {
        const a = -1.45 + i * 0.45;
        dot(ax + cos(a) * (9 + k * 2), ay + sin(a) * (9 + k * 2), 0, 3);
      }
    }
    if (f >= 26 && f < 36) spark(56, 33, f < 29 || f > 32 ? 1 : 3);
    if (f < 10 || f >= 54) spark(15, 26, f % 6 < 3 ? 2 : 1);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return airplane_mode_mono;
},
function(){
const star_nosed_mole_mono = (() => {
  // ホシバナモグラ 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.03, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + 1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    const bob = sin(t * 4) > 0.5 ? 1 : 0;
    part(() => { ell(34, 33 + bob, 23, 27, [0, 0.42]); });
    for (let i = 0; i < 90; i++) {
      const x = 13 + hash(i, 1) % 43, y = 8 + hash(i, 2) % 48 + bob;
      clip(() => line(x, y, x + (x - 34) * 0.04, y + 1.5, y < 30 ? 0.65 : 0.35, 1));
    }
    for (let i = 0; i < 5; i++) part(() => { seg(28 + i * 3, 9 + bob, 26 + i * 4, 4 + bob + Math.abs(i - 2), 1.4, 0.5, 0.4); }, 1.5);
    part(() => { ell(34, 30 + bob, 14, 13, [0.12, 0.5]); }, 0);
    for (const x of [23, 45]) {
      const blink = f > 30 && f < 34;
      if (blink) line(x - 2, 21 + bob, x + 2, 21 + bob, 1, 2);
      else {
        part(() => { ell(x, 21 + bob, 2.4, 2.4, 0); }, 0);
        ell(x, 21 + bob, 2.4, 2.4, 0);
        dot(x - 0.8, 20 + bob, 1, 3);
      }
    }
    const cx = 34, cy = 33 + bob;
    for (let i = 0; i < 14; i++) {
      const a = i * PI * 2 / 14 + PI / 14;
      const w = sin(t * 6 + i * 2.3);
      const len = 11 + (i % 2) * 1 + w * 1.3;
      const a2 = a + w * 0.12;
      part(() => {
        seg(cx + cos(a) * 4, cy + sin(a) * 4, cx + cos(a2) * len, cy + sin(a2) * len, 2.1, 1.4, i % 2 ? 1 : 0.85);
      });
    }
    part(() => { ell(cx, cy, 5.2, 4.8, [0.35, 0.8]); });
    for (let i = 0; i < 8; i++) {
      const a = i * PI / 4 + PI / 8;
      line(cx + cos(a) * 2.6, cy + sin(a) * 2.4, cx + cos(a) * 5, cy + sin(a) * 4.6, 0.25, 1);
    }
    dot(cx - 1.1, cy, 0, 2); dot(cx + 1.3, cy, 0, 2);
    const dig = sin(t * 4);
    function paw(x, d, lift) {
      const y = 44 - lift;
      part(() => { seg(34 + d * 15, 34 + bob, x, y - 2, 6.5, 5.5, [0.1, 0.65]); });
      part(() => {
        for (let i = 0; i < 5; i++) {
          const a = PI / 2 - d * (i - 1.4) * 0.42;
          seg(x + cos(a) * 9, y + sin(a) * 8, x + cos(a) * 14, y + sin(a) * 13, 1.8, 0.7, 1);
        }
      }, 1.5);
      part(() => {
        ell(x, y, 8.5, 7, [0.4, 0.9], d * 0.35);
        for (let i = 0; i < 5; i++) {
          const a = PI / 2 - d * (i - 1.4) * 0.42;
          seg(x, y, x + cos(a) * 9.5, y + sin(a) * 8.5, 2.2, 1.9, [0.45, 0.92]);
        }
      });
      for (let i = 0; i < 4; i++) {
        const a = PI / 2 - d * (i - 0.9) * 0.42;
        line(x + cos(a) * 4, y + sin(a) * 3, x + cos(a) * 9.5, y + sin(a) * 8.5, 0, 1);
      }
    }
    paw(16, -1, rd(Math.max(0, dig) * 5));
    paw(52, 1, rd(Math.max(0, -dig) * 5));
    part(() => {
      ell(34, 63, 27, 5, [0.2, 0.8]);
      ell(12, 61, 7, 3.6, [0.2, 0.8]);
      ell(56, 61, 7, 3.6, [0.2, 0.8]);
    });
    for (let i = 0; i < 22; i++) clip(() => dot(9 + hash(i, 4) % 50, 59 + hash(i, 6) % 6, i % 2 ? 0 : 1, 2));
    for (let i = 0; i < 6; i++) {
      const d = i % 2 ? 1 : -1;
      const s = (f / 12 + (d > 0 ? 0.5 : 0) + (i >> 1) * 0.13) % 1;
      const x = 34 + d * (22 + s * (5 + (i >> 1) * 1.6)), y = 58 - sin(s * PI) * (8 + (i >> 1) * 3);
      part(() => { ell(x, y, 1.6, 1.4, 0.6); }, 1.5);
    }
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return star_nosed_mole_mono;
},
function(){
const tree_kangaroo_mono = (() => {
  // キノボリカンガルー 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.08, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + 1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    const sw = sin(t);
    const breathe = sin(t * 2) > 0.4 ? 1 : 0;
    part(() => {
      curve([[6, 46], [18, 43], [38, 45], [54, 42], [61, 39]], 4, 3, [0, 0.45]);
      seg(50, 42, 57, 33, 2, 1.2, [0, 0.45]);
    });
    path([[8, 45], [16, 43]], 0.9, 1); path([[30, 44], [37, 45]], 0.9, 1); path([[48, 43], [56, 41]], 0.9, 1);
    part(() => {
      curve(bez([21, 39], [9 + sw * 2, 42], [13 + sw * 7, 60], 10), 4.4, 3.4, [0.25, 0.8]);
    });
    part(() => { ell(13 + sw * 7, 60, 3.4, 3.8, [0.65, 1]); });
    for (let k = 0; k < 5; k++) {
      const q = bez([21, 39], [9 + sw * 2, 42], [13 + sw * 7, 60], 10)[k + 3];
      line(q[0] - 2.5, q[1] - 0.5, q[0] - 1, q[1] + 1, 1, 1); line(q[0] + 1.5, q[1] + 1, q[0] + 2.5, q[1] + 1.5, 0, 1);
    }
    for (const [x, y, a] of [[58, 30, -0.8], [53, 31, -2.2], [60, 36, 0.3], [9, 39, -2.4], [10, 51, 2.4], [56, 46, 1]]) {
      const w = sin(t * 2 + x) * 0.12;
      part(() => { ell(x, y, 5, 2.8, [0.35, 1], a + w); });
      line(x - cos(a) * 3, y - sin(a) * 3, x + cos(a) * 3, y + sin(a) * 3, 0, 1);
    }
    part(() => { ell(30, 31, 13 + breathe * 0.5, 13, [0.15, 0.72], -0.3); });
    part(() => { ell(34, 33, 7, 9, [0.75, 1], -0.2); }, 1);
    part(() => {
      ell(24, 39, 9, 7, [0.2, 0.75]);
      seg(27, 43, 38, 45, 3.4, 3, [0.1, 0.55]);
    });
    for (const x of [36, 39]) dot(x, 48.5, 1, 2);
    const tw = f % 24;
    const twitch = tw === 3 || tw === 4 || tw === 9 ? 0.35 : 0;
    part(() => {
      ell(31, 9, 3.6, 5.5, [0.2, 0.7], -0.45);
      ell(49, 9 + twitch * 4, 3.6, 5.5, [0.15, 0.65], 0.45 + twitch);
    });
    ell(31, 10, 1.6, 3, 0.9, -0.45);
    ell(49, 10 + twitch * 4, 1.6, 3, 0.9, 0.45 + twitch);
    const hy = breathe * 0.6;
    part(() => { ell(40, 19 + hy, 12, 11, [0.2, 0.75]); });
    part(() => { ell(41, 23 + hy, 8, 6, [0.85, 1]); }, 1);
    line(40, 9.5 + hy, 41, 15 + hy, 0, 1);
    const blink = f > 36 && f < 40;
    for (const x of [35.5, 45.5]) {
      if (blink) line(x - 1.5, 18 + hy, x + 1.5, 18 + hy, 0, 2);
      else {
        ell(x, 18 + hy, 2.6, 3, 1);
        ell(x, 18 + hy, 1.8, 2.3, 0);
        dot(x - 0.6, 17 + hy, 1, 2);
      }
    }
    part(() => { ell(41, 22 + hy, 2.8, 2, 0.3); }, 1.5);
    dot(40.3, 21.3 + hy, 1, 2);
    path([[39, 26 + hy], [40, 27 + hy], [41, 25.5 + hy], [42, 27 + hy], [43, 26 + hy]], 0, 1);
    line(41, 23.5 + hy, 41, 25.5 + hy, 0, 1);
    line(33, 23.5 + hy, 34.5, 23.5 + hy, 0.45, 3); line(48, 23.5 + hy, 49.5, 23.5 + hy, 0.45, 3);
    part(() => {
      curve([[25, 30], [30, 39], [38, 40]], 3.8, 3, [0.2, 0.75]);
      curve([[40, 30], [49, 36], [47, 42]], 3.6, 3, [0.15, 0.65]);
    });
    part(() => { ell(40, 41, 3.8, 3.2, [0, 0.45]); ell(48, 43, 3.6, 3.2, [0, 0.45]); });
    for (const x of [38, 40, 42]) { line(x, 44.5, x, 45.5, 1, 1); line(x + 8, 45.8, x + 8, 46.8, 1, 1); }
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return tree_kangaroo_mono;
},
function(){
const victoria_pigeon_mono = (() => {
  // オウギバト 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.1, OX = 78 - 34 * K + 2, OY = 78 - 34 * K + -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    const s = sin(t * 2);
    const hx = rd(s * 2), hy = rd(Math.max(0, s) * 5 - Math.max(0, -s) * 1);
    part(() => {
      seg(34, 52, 33, 61, 1.8, 1.6, 0.65);
      seg(43, 52, 44, 61, 1.8, 1.6, 0.65);
    });
    for (const x of [33, 44]) {
      part(() => {
        line(x - 5, 63, x + 2, 62, 0.75, 3);
        line(x - 3, 61, x, 62, 0.75, 3);
        line(x, 62, x + 3, 64, 0.5, 3);
      }, 1.5);
    }
    part(() => {
      poly([[48, 37], [65, 46], [64, 53], [58, 55], [46, 50]], (x, y) => x > 59 ? 0.95 : y < 45 ? 0.45 : 0.22);
    });
    part(() => { ell(37, 43, 18, 13, [0.08, 0.6], 0.18); });
    part(() => { ell(27, 43, 9, 10, [0.05, 0.4], 0.3); });
    part(() => { curve([[29, 43], [24 + hx * 0.5, 36 + hy * 0.5], [22 + hx, 29 + hy]], 8, 6.2, [0.2, 0.7]); }, 1.5);
    part(() => {
      poly([[33, 36], [46, 36], [58, 46], [59, 50], [46, 51], [36, 47]], 0.38);
      poly([[35, 37], [45, 37], [52, 42], [38, 42]], 0.6);
    });
    part(() => { poly([[36, 42], [42, 41], [50, 43], [55, 46], [47, 46], [40, 45]], (x, y) => y < 43 ? 1 : 0.85); }, 1);
    poly([[40, 45], [47, 46], [55, 46], [58, 49], [50, 49], [44, 48]], (x, y) => y < 47 ? 0.15 : 0.05);
    line(46, 49, 59, 50, 0.8, 1); line(42, 50, 52, 52, 0.7, 1);
    for (let i = 0; i < 4; i++) { line(35 + i * 4, 40, 36 + i * 4, 40.6, 1, 2); line(37 + i * 4, 38, 38 + i * 4, 38.6, 1, 2); }
    const cx = 24 + hx, cy = 23 + hy;
    // 扇形の冠羽
    for (let i = 0; i < 11; i++) {
      const a = -PI + 0.28 + i * (PI - 0.3) / 10 + sin(t * 2 - i * 0.3) * 0.07;
      const len = 17 + (i % 2) * 0.6 - Math.abs(i - 5) * 0.4;
      const x = cx + 2 + cos(a) * len, y = cy - 1 + sin(a) * len;
      part(() => { line(cx + 1, cy - 4, x, y, 0.75, 2); }, 1);
      const mx = cx + 2 + cos(a + 0.05) * len * 0.66, my = cy - 2 + sin(a + 0.05) * len * 0.66;
      part(() => { dot(mx, my, 1, 3); }, 1);
      part(() => { ell(x, y, 2.2, 2.2, 1); }, 1.5);
      dot(x, y, 0.2, 2);
    }
    part(() => { ell(cx, cy + 4, 8.5, 8, [0.25, 0.85]); });
    part(() => {
      poly([[cx - 6, cy + 3], [cx - 1, cy + 1], [cx + 6, cy + 2], [cx + 4, cy + 6], [cx - 2, cy + 7], [cx - 7, cy + 7]], 0);
    }, 1);
    const blink = f > 40 && f < 43;
    if (blink) line(cx - 3, cy + 4, cx, cy + 4, 1, 2);
    else {
      ell(cx - 1.5, cy + 4, 2.4, 2.4, 1);
      ell(cx - 1.6, cy + 4, 1.4, 1.4, 0);
      dot(cx - 2.1, cy + 3.4, 1, 2);
    }
    part(() => {
      poly([[cx - 6, cy + 5], [cx - 14, cy + 9], [cx - 13, cy + 11], [cx - 5, cy + 10]], 0.3);
    });
    line(cx - 13, cy + 9, cx - 6, cy + 6, 0.9, 2);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return victoria_pigeon_mono;
},
function(){
const christmas_tree_worm_mono = (() => {
  // イバラカンザシ 1bit 12fps 60コマ
  const S = 156, N = 60, K = 2.08, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    function ext(k) {
      if (k < 30) return 1;
      if (k < 34) return 1 - (k - 29) / 4;
      if (k < 44) return 0;
      const s = Math.min(1, (k - 43) / 14);
      return 1 - (1 - s) * (1 - s);
    }
    // 立ちのぼる泡
    for (let i = 0; i < 5; i++) {
      const s = (f / 60 + i / 5) % 1;
      const x = [6, 35, 61, 33, 59][i] + sin(s * 8 + i), y = 46 - s * 40;
      part(() => { ell(x, y, 1.3, 1.3, 1); }, 1.5);
    }
    part(() => {
      ell(34, 57, 30, 10, [0.1, 0.65]);
      ell(15, 56, 11, 8, [0.1, 0.65]);
      ell(52, 55, 12, 9, [0.1, 0.6]);
      ell(35, 53, 9, 6, [0.15, 0.6]);
    });
    for (let i = 0; i < 60; i++) {
      const x = 6 + hash(i, 2) % 57, y = 49 + hash(i, 8) % 15;
      clip(() => { dot(x, y, 0, 2); dot(x, y + 1, 0.85, 1); });
    }
    part(() => { ell(10, 61, 7, 3, [0.55, 1]); }, 1.5);
    part(() => { ell(36, 62, 6, 2.6, [0.3, 0.8]); }, 1.5);
    part(() => { ell(59, 61, 5, 3, [0.6, 1]); }, 1.5);
    function crown(cx, base, h, w, ramp, e, phase) {
      part(() => { ell(cx, base, 6, 4, [0.35, 0.95]); });
      ell(cx, base - 1, 3.5, 2, 0);
      if (e <= 0.02) return;
      const H = h * e;
      part(() => { seg(cx, base - 1, cx, base - 4 - H * 0.2, 2.6, 2, 0.8); }, 1.5);
      const tiers = 6;
      for (let n = 0; n < tiers; n++) {
        const u = n / tiers;
        const y = base - 5 - H * u * 0.92;
        const r = w * (1 - u * 0.82) * (0.45 + 0.55 * e);
        const sway = sin(t * 2 + phase + u * 2) * 1.6 * u;
        const tw = sin(t * 3 + n * 1.9 + phase);
        const x = cx + sway + tw * 1.2;
        part(() => {
          ell(x, y, r, r * 0.34 + 0.6, ramp, -0.24 + tw * 0.08);
          for (let k = 0; k < 12; k++) {
            const a = k * PI / 6 + (t * 2 + n * 0.5) % (PI / 6);
            const ex = x + cos(a) * r, ey = y + sin(a) * r * 0.34 - cos(a) * r * 0.24;
            seg(ex, ey, ex + cos(a) * 2.4, ey + sin(a) * 1.4 + 1.8 * e, 1, 0.6, ramp);
            if (k % 2 === 0) dot(ex + cos(a) * 2.4, ey + sin(a) * 1.4 + 1.8 * e, 1, 2);
          }
        }, 1.5);
        line(x - r * 0.7, y - 1, x - r * 0.15, y - r * 0.25 - 0.5, 1, 2);
        line(x, y, x + r * 0.6, y + 1, ramp[1] > 0.8 ? 0 : 0.95, 1);
      }
      const tx = cx + sin(t * 2 + phase + 2) * 1.6, ty = base - 6 - H;
      part(() => { seg(tx, ty + 4, tx, ty, 2, 0.8, ramp); dot(tx, ty - 1, 1, 2); }, 1.5);
    }
    crown(21, 50, 40, 14, [0.05, 0.45], ext(f), 0);
    crown(48, 48, 34, 13, [0.45, 0.95], ext((f + 58) % 60), 2.4);
    if (f >= 33 && f < 45) {
      for (const [x, y] of [[21, 45], [48, 43]]) {
        const s = f - 33;
        part(() => {
          ell(x - 4 + sin(s) * 2, y - s, 1.4, 1.4, 1);
          ell(x + 4 - sin(s) * 2, y - s * 1.6 - 2, 1, 1, 1);
        }, 1.5);
      }
    }
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return christmas_tree_worm_mono;
},
function(){
const lahmacun_mono = (() => {
  // 薄焼きのラフマジュン 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.08, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    const curl = 0.5 - 0.5 * cos(t);
    part(() => { ell(34, 45, 30, 18, 0.35); });
    part(() => { ell(34, 43, 30, 18, [0.6, 1]); });
    part(() => {
      ell(34, 43, 25.5, 14.5, (x, y) => {
        const h = hash(rd(x / 1.5), rd(y / 1.5)) % 13;
        return h === 0 ? 0.85 : h === 1 ? 0.05 : h === 2 ? 0.55 : 0.3;
      });
    }, 1.5);
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / 24);
      const x = 34 + cos(a) * r * 22, y = 43 + sin(a) * r * 11.5;
      part(() => { ell(x, y, 2, 1.2, i % 3 ? 0.75 : 0.95, a); }, 1.5);
    }
    for (const [x, y] of [[23, 37], [31, 50], [42, 36]]) {
      part(() => { ell(x, y, 2.6, 2, 1); });
      dot(x, y, 0.45, 2);
    }
    // レモンの半月切り
    part(() => {
      scan(35, 35, 57, 49, (x, y) => {
        if (y > 47 && y <= 49 && x >= 36 && x <= 57) return 0.6;
        const dx = x - 46, dy = y - 47, r = Math.sqrt(dx * dx + dy * dy);
        if (dy > 0 || r > 11) return null;
        const a = Math.atan2(dy, dx);
        if (r > 9) return 0.55;
        if (r > 7.2 || r < 2.2 || Math.abs((((a + PI) / (PI / 4)) % 1) - 0.5) > 0.36) return 1;
        return 0.3;
      });
    });
    const rw = 4 + curl * 4, ex = 5 + curl * 5;
    part(() => {
      poly([[ex, 34], [ex + rw, 32], [ex + rw + 2, 55], [ex + 1, 52]], (x) => x < ex + rw * 0.4 ? 1 : x < ex + rw * 0.75 ? 0.82 : 0.5);
      ell(ex + rw * 0.55, 33, rw * 0.62 + 1, 3, [0.7, 1], -0.25);
      ell(ex + rw * 0.75, 53, rw * 0.62 + 1, 3, [0.45, 0.95], 0.2);
    });
    ell(ex + rw * 0.55, 33, rw * 0.35, 1.4, 0.1, -0.25);
    line(ex + 2, 39, ex + 3.5, 42, 0.15, 2); line(ex + 2, 47, ex + 3.5, 45.5, 0.15, 2);
    for (const [x, y] of [[13, 55], [33, 59], [52, 56], [60, 44], [29, 27]]) {
      clip(() => { dot(x, y, 0.1, 3); dot(x + 1.4, y, 0.2, 2); });
    }
    steam(20, 24, 17, t, 0);
    steam(34, 22, 18, t, 5);
    steam(49, 25, 16, t, 9);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return lahmacun_mono;
},
function(){
const banh_xeo_mono = (() => {
  // ベトナムの米粉クレープ 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.08, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + 1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    part(() => {
      poly([[2, 52], [12, 43], [52, 41], [66, 49], [56, 61], [16, 63]], (x, y) => {
        if (Math.abs(y - 53 - (x - 34) * 0.05) < 0.8) return 0.85;
        return (((x + y * 2) % 7) + 7) % 7 < 1 ? 0 : y < 52 ? 0.4 : 0.22;
      });
    });
    part(() => {
      poly([[8, 46], [16, 52], [30, 56], [46, 55], [58, 48], [60, 52], [50, 59], [30, 61], [14, 57], [7, 50]], (x, y) => y > 57 ? 0.45 : 0.75);
    });
    part(() => { poly([[9, 45], [58, 45], [57, 51], [46, 56], [30, 56], [16, 53], [9, 49]], 0.12); }, 1.5);
    for (let i = 0; i < 17; i++) {
      const x = 12 + i * 2.7, y = 47 + hash(i, 1) % 4 + sin(i / 16 * PI) * 3;
      part(() => { curve([[x, y - 3], [x + (i % 2 ? 3 : -2), y + 1], [x + (i % 3) * 2, y + 4]], 1, 0.9, 1); }, 1);
      dot(x, y - 4, 0.8, 3);
    }
    for (const [x, y, d] of [[19, 52, 1], [34, 55, -1], [49, 51, 1]]) {
      part(() => {
        const pts = [];
        for (let k = 0; k <= 7; k++) {
          const a = PI * 0.1 + k * PI * 0.2;
          pts.push([x + cos(a * d) * 4.6, y + sin(a) * 4]);
        }
        curve(pts, 2.6, 1.2, [0.45, 1]);
      });
      for (const [ox, oy] of [[-d, 3], [d * 2.5, 2], [-d * 4, 0]]) line(x + ox - 0.6, y + oy - 1, x + ox + 0.6, y + oy + 1, 0.15, 2);
    }
    const lift = sin(t) > 0.5 ? 1 : 0;
    part(() => {
      const top = [];
      for (let k = 0; k <= 16; k++) {
        const a = PI + k * PI / 16;
        top.push([34 + cos(a) * 28, 45 - lift + sin(a) * 23]);
      }
      for (const q of [[57, 49], [50, 46], [43, 49], [35, 46], [27, 49], [19, 46], [11, 49]]) top.push([q[0], q[1] - lift]);
      poly(top, (x, y) => {
        const nx = (x - 34) / 28, ny = (y + lift - 45) / 23, r = nx * nx + ny * ny;
        const h = hash(rd((x) / 1.5), rd((y + lift) / 1.5)) % 11;
        if (r > 0.82) return h < 4 ? 0.1 : h < 7 ? 0.35 : 0.55;
        if (h === 0) return 0.45;
        if (r > 0.6 && h < 4) return 0.65;
        const v = -0.5 * nx - 0.7 * ny;
        return v > 0.55 ? 1 : v > 0.25 ? 0.92 : v > -0.05 ? 0.82 : 0.7;
      });
    });
    for (const [x, y, rx] of [[25, 33, 3.4], [43, 37, 3], [37, 28, 2.2]]) {
      ell(x, y - lift, rx, rx * 0.6, 0.4, 0.4);
      ell(x, y - lift, rx * 0.5, rx * 0.3, 0.1, 0.4);
    }
    path([[17, 33 - lift], [20, 29.5 - lift], [23, 27 - lift], [28, 25 - lift]], 1, 2);
    for (const [x, y, a] of [[6, 56, 2.4], [11, 60, 3], [8, 51, 3.6], [61, 55, 0.6], [56, 59, 0.2], [61, 50, -0.4]]) {
      const w = sin(t * 2 + x) * 0.08;
      part(() => { ell(x, y, 5, 3, [0.3, 0.9], a + w); });
      line(x - cos(a) * 3, y - sin(a) * 3, x + cos(a) * 3, y + sin(a) * 3, 0, 1);
    }
    part(() => { ell(51, 58, 3.6, 3.2, 0.2); }, 1.5);
    ell(51, 58, 2, 1.6, 0.75);
    dot(50, 57, 1, 2);
    steam(22, 19, 14, t, 0);
    steam(35, 18, 15, t, 5);
    steam(49, 21, 14, t, 9);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return banh_xeo_mono;
},
function(){
const kunafa_mono = (() => {
  // とろけるクナーファ 1bit 12fps 64コマ
  const S = 156, N = 64, K = 2.08, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    const up = 0.5 - 0.5 * cos(t);
    const dy = rd(up * 9);
    part(() => { ell(33, 55, 31, 10, [0.45, 1]); });
    ell(33, 54, 27, 7.5, 0.4);
    const noodle = (x, y) => {
      const h = hash((rd(x) + (rd(y) >> 1)) >> 2, rd(y)) % 8;
      return h < 1 ? 1 : h < 3 ? 0.88 : h < 6 ? 0.68 : h < 7 ? 0.45 : 0.2;
    };
    const side = (x, y) => {
      const h = hash(rd(x) >> 2, rd(y)) % 6;
      return h < 2 ? 0.12 : h < 4 ? 0.3 : h < 5 ? 0.5 : 0.65;
    };
    part(() => {
      scan(7, 42, 59, 61, (x, y) => {
        const n = 1 - Math.pow((x - 33) / 26, 2);
        if (n < 0 || y < 42) return null;
        const b = 50 + Math.sqrt(n) * 9;
        return y <= b ? (y > b - 2 ? 0.3 : side(x, y)) : null;
      });
    });
    const melt = [];
    for (let x = 9; x <= 57; x += 2) melt.push([x, 47 + Math.sqrt(Math.max(0, 1 - Math.pow((x - 33) / 26, 2))) * 8 + (hash(x, 1) % 3 ? 0 : 0.8)]);
    path(melt, 1, 3);
    part(() => {
      ell(33, 42, 26, 11, (x, y) => {
        const nx = (x - 33) / 26, ny = (y - 42) / 11;
        return nx * nx + ny * ny > 0.78 ? (hash(rd(x), rd(y)) % 2 ? 0.25 : 0.55) : noodle(x, y);
      });
    });
    poly([[36, 43], [59, 40], [57, 49], [50, 52]], 0.05);
    poly([[36, 43], [50, 52], [50, 56], [36, 48]], 1);
    poly([[37, 44], [58, 41], [55, 45], [41, 46]], 0.35);
    line(36, 46, 50, 54, 0.3, 2);
    for (let i = 0; i < 30; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / 30);
      const x = 25 + cos(a) * r * 13, y = 40 + sin(a) * r * 6;
      clip(() => { dot(x, y, 0, 3); dot(x + 0.6, y - 0.6, 0.9, 1); });
    }
    const wx = 47, wy = 26 - dy;
    const strands = [[41, 46, wx - 7, wy + 7, 0], [46, 50, wx - 1, wy + 11, 1.6], [53, 46, wx + 8, wy + 8, 3.1]];
    for (const [ax, ay, bx, by, o] of strands) {
      part(() => {
        const mx = (ax + bx) / 2 + sin(t * 2 + o) * 1.5, my = (ay + by) / 2 + 2;
        curve(bez([ax, ay], [mx, my], [bx, by], 8), 1.4, 1.4, 1);
        ell(ax, ay, 3, 2, 1);
        ell(bx, by - 1, 2.6, 2.4, 1);
      }, 1.5);
    }
    part(() => {
      poly([[wx - 11, wy + 1], [wx + 12, wy - 3], [wx + 11, wy + 5], [wx + 1, wy + 11], [wx - 11, wy + 7]], (x, y) => side(x, y + dy));
      poly([[wx - 11, wy + 4], [wx + 1, wy + 7], [wx + 11, wy + 1], [wx + 11, wy + 3], [wx + 1, wy + 9], [wx - 11, wy + 6]], 1);
    });
    part(() => { poly([[wx - 11, wy + 1], [wx - 2, wy - 6], [wx + 12, wy - 3], [wx + 1, wy + 6]], (x, y) => noodle(x, y + dy)); }, 1.5);
    for (let i = 0; i < 9; i++) {
      const x = wx - 5 + hash(i, 4) % 12, y = wy - 3 + hash(i, 9) % 6;
      clip(() => { dot(x, y, 0, 3); dot(x + 0.6, y - 0.6, 0.9, 1); });
    }
    steam(15, 27, 16, t, 0);
    steam(27, 24, 17, t, 6);
    const s = f % 32;
    if (s < 12) spark(16, 40, s < 3 || s > 8 ? 1 : 3);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return kunafa_mono;
},
function(){
const gohei_mochi_mono = (() => {
  // 五平餅 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.05, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -1;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const main = new Float32Array(NN), tmp = new Float32Array(NN).fill(-1);
  let T = main, clipping = false, bx0 = S, by0 = S, bx1 = -1, by1 = -1, saved = null;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, rd = Math.round;
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipping && !(T[i] > 0.02)) return;
    T[i] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 明暗: 数値=一定 / [暗,明]=立体陰影 / 関数=模様
  function tone(c, nx, ny, d, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    const u = Math.max(0, Math.min(1, (v + 0.35) / 1.2));
    return c[0] + (c[1] - c[0]) * u;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(OX + x0 * K)), xb = Math.min(S - 2, Math.ceil(OX + x1 * K));
    const ya = Math.max(1, Math.floor(OY + y0 * K)), yb = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let y = ya; y <= yb; y++) {
      const ly = (y - OY) / K;
      for (let x = xa; x <= xb; x++) {
        const v = fn((x - OX) / K, ly, x, y);
        if (v !== null) set(x, y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, ang) {
    const ca = cos(ang || 0), sa = sin(ang || 0), m = Math.max(rx, ry);
    scan(cx - m, cy - m, cx + m, cy + m, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const a = (dx * ca + dy * sa) / rx, b = (dy * ca - dx * sa) / ry, d = a * a + b * b;
      return d <= 1 ? tone(c, a * ca - b * sa, a * sa + b * ca, d, lx, ly, x, y) : null;
    });
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false;
      const py = ly + 0.01, px = lx + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      if (!inside) return null;
      const nx = (2 * lx - x0 - x1) / (x1 - x0 || 1), ny = (2 * ly - y0 - y1) / (y1 - y0 || 1);
      return tone(c, nx * 0.8, ny * 0.8, (nx * nx + ny * ny) / 2, lx, ly, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let s = ((lx - x0) * ux + (ly - y0) * uy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const dx = lx - x0 - ux * s, dy = ly - y0 - uy * s, r = r0 + (r1 - r0) * s;
      const d = (dx * dx + dy * dy) / (r * r);
      return d <= 1 ? tone(c, dx / r, dy / r, d, lx, ly, x, y) : null;
    });
  }
  function curve(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = 1 - u;
      r.push([s * s * a[0] + 2 * s * u * b[0] + u * u * c[0], s * s * a[1] + 2 * s * u * b[1] + u * u * c[1]]);
    }
    return r;
  }
  // w ピクセル幅の点と線
  function dot(x, y, v, w) {
    w = w || 2;
    const X = rd(OX + x * K - w / 2), Y = rd(OY + y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
      set(X + i, Y + j, v);
    }
  }
  function line(x0, y0, x1, y1, v, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, v, w);
  }
  function path(p, v, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w);
  }
  function clip(fn) { clipping = true; fn(); clipping = false; }
  // まとまりごとに黒い主線で縁取って重ねる
  function part(fn, r) {
    r = r === undefined ? 2 : r;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = tmp; fn(); T = main;
    if (bx1 < 0) return;
    const m = Math.ceil(r), rr = r * r + 0.8, off = [];
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if ((i || j) && i * i + j * j <= rr) off.push([i, j]);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] < 0 || (tmp[i - 1] >= 0 && tmp[i + 1] >= 0 && tmp[i - S] >= 0 && tmp[i + S] >= 0)) continue;
        if (r <= 0) continue;
        for (const o of off) {
          const X = x + o[0], Y = y + o[1];
          if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
          const k = Y * S + X;
          if (tmp[k] < 0) main[k] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i] >= 0) { main[i] = tmp[i]; tmp[i] = -1; }
      }
    }
  }
  // 動かない下地は一度だけ描いて使い回す
  function still(fn) {
    if (saved) main.set(saved);
    else { fn(); saved = main.slice(); }
  }
  // 黒い縁をもつ四方向のきらめき
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = rd(OX + x * K), Y = rd(OY + y * K), a = rd(r * K) + 1;
    for (let i = -a - 2; i <= a + 2; i++) {
      const w = Math.abs(i) > a ? 0 : Math.abs(i) < a * 0.4 ? 3 : 2;
      for (let j = -w; j <= w; j++) { set(X + i, Y + j, 0); set(X + j, Y + i, 0); }
    }
    for (let i = -a; i <= a; i++) {
      set(X + i, Y, 1); set(X, Y + i, 1);
      if (Math.abs(i) < a * 0.4) { set(X + i, Y - 1, 1); set(X + i, Y + 1, 1); set(X - 1, Y + i, 1); set(X + 1, Y + i, 1); }
    }
  }
  // 立ちのぼる湯気
  function steam(x0, yb, h, t, off) {
    part(() => {
      for (let k = 0; k < h; k += 0.5) {
        const s = (((k - t * 24 / (2 * PI) + off) % 12) + 12) % 12;
        if (s >= 7.5) continue;
        const w = 0.45 + 0.65 * sin(s / 7.5 * PI);
        ell(x0 + 2 * sin(k * 0.42 - 2 * t + off), yb - k, w, 0.6, 1);
      }
    }, 1.5);
  }

  function scene(f, t) {
    part(() => {
      seg(8, 63, 31, 40, 3.2, 4.2, [0.55, 1]);
      seg(30, 41, 40, 31, 4.2, 4.2, [0.5, 0.95]);
    });
    line(8, 61.5, 22, 47.5, 1, 2);
    line(12, 62, 18, 56, 0.2, 1);
    const cx = 39, cy = 31, ang = -PI / 4;
    part(() => { ell(cx, cy, 27, 18.5, [0.6, 1], ang); });
    // ごはんの粒
    for (let i = 0; i < 70; i++) {
      const x = 17 + hash(i, 3) % 45, y = 8 + hash(i, 5) % 46;
      clip(() => { line(x, y, x + 1, y - 0.5, 0.1, 1); dot(x - 0.6, y - 0.8, 1, 2); });
    }
    part(() => {
      ell(cx + 0.5, cy - 0.5, 23.5, 15, [0.1, 0.6], ang);
      for (let i = 0; i < 9; i++) {
        const u = -18 + i * 4.5, side = i % 2 ? 1 : -1;
        const v = side * 13 * Math.sqrt(Math.max(0, 1 - (u / 23.5) * (u / 23.5)));
        ell(cx + u * 0.707 + v * 0.707, cy - u * 0.707 + v * 0.707, 2.4, 2.4, side < 0 ? 0.55 : 0.3);
      }
    }, 1.5);
    const chars = [[47, 20, 4.5, 2.4], [36, 26, 3.6, 2], [44, 33, 4, 2.2], [31, 38, 3.4, 2], [53, 24, 2.4, 3], [39, 43, 2.6, 1.6], [37, 17, 2.2, 1.4]];
    for (const [x, y, rx, ry] of chars) {
      ell(x, y, rx, ry, 0.18, ang);
      ell(x + 0.5, y + 0.5, rx * 0.55, ry * 0.55, 0, ang);
      line(x - rx * 0.7, y - 0.8, x - rx * 0.2, y - 1.6, 0.9, 1);
    }
    path([[28, 33], [29.5, 28], [33, 24]], 1, 2); path([[36, 21], [39, 18], [42, 16]], 1, 2); line(29, 34, 32, 29, 0.9, 1);
    path([[45, 14], [46.5, 13.5], [48, 13]], 1, 2);
    for (let i = 0; i < 24; i++) {
      const x = 22 + hash(i, 13) % 36, y = 14 + hash(i, 17) % 34;
      clip(() => dot(x, y, i % 3 ? 1 : 0, 2));
    }
    const p = (f % 48) / 48;
    const sx = 27 + p * 30, sy = 40 - p * 28;
    if (p < 0.85) spark(sx, sy, p < 0.1 || p > 0.75 ? 1 : 3);
    if (f % 16 < 8) spark(48, 34, f % 16 < 2 || f % 16 > 5 ? 1 : 2);
    steam(13, 33, 26, t, 0);
    steam(23, 20, 16, t, 6);
    steam(58, 58, 17, t, 3);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      const row = (y & 3) * 4;
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = main[i];
        if (v >= 0) out[i] = v > (BM[row + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - S] >= 0 || main[i + S] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    main.fill(-1); T = main; clipping = false;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * 2 * PI / N);
    flush();
    return canvas;
  };
})();
return gohei_mochi_mono;
}
]);
