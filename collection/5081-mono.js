window.pixelBatch("5081-mono",[
function(){
const crocus_bloom_mono = (() => {
  // 雪解けのクロッカス 1bit 12fps 64コマ
  const S = 156, N = 64, K = 2.1, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -2;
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
    const open = 0.5 - 0.5 * cos(t);
    for (let i = 0; i < 9; i++) {
      const x = 8 + i * 6.5;
      part(() => { seg(x, 56, x + (i % 2 ? 3 : -3), 40 + (i * 7) % 9, 1.1, 0.4, 0.45); }, 1);
    }
    function flower(cx, cy, s, o) {
      const sp = o * 5 * s;
      part(() => {
        poly([[cx - 3 * s, cy + 6 * s], [cx - 8 * s - sp * 0.5, cy - 4 * s], [cx - 5 * s - sp * 0.4, cy - 12 * s + sp * 0.4], [cx - s, cy - 5 * s]], 0.4);
        poly([[cx + 3 * s, cy + 6 * s], [cx + 8 * s + sp * 0.5, cy - 4 * s], [cx + 5 * s + sp * 0.4, cy - 12 * s + sp * 0.4], [cx + s, cy - 5 * s]], 0.22);
        ell(cx, cy - 6 * s, 4.5 * s, 8 * s, [0.1, 0.7]);
      });
      line(cx, cy - 12 * s, cx, cy - 6 * s, 0, 1);
      if (o > 0.15) {
        part(() => {
          const h = (4 + o * 6) * s;
          seg(cx, cy, cx, cy - h, 1.2, 1.2, 0.75);
          seg(cx - 1, cy - 1, cx - 3 * s, cy - h + 2, 0.8, 1.4, 1);
          seg(cx + 1, cy - 1, cx + 3 * s, cy - h + 2, 0.8, 1.4, 0.9);
          ell(cx, cy - h - 1, 1.1, 1.1, 1);
        }, 1.5);
      }
      const k = 1 - o * 0.45;
      part(() => {
        poly([[cx, cy + 8 * s], [cx - 6 * s - sp * 0.6, cy + 2 * s], [cx - 7 * s - sp, cy - 8 * s * k], [cx - 3 * s - sp * 0.5, cy - 5 * s * k], [cx, cy + 2 * s]], (x, y) => x < cx - 4 * s - sp * 0.5 ? 1 : 0.68);
      });
      part(() => {
        poly([[cx, cy + 8 * s], [cx + 6 * s + sp * 0.6, cy + 2 * s], [cx + 7 * s + sp, cy - 8 * s * k], [cx + 3 * s + sp * 0.5, cy - 5 * s * k], [cx, cy + 2 * s]], (x, y) => x > cx + 4 * s + sp * 0.5 ? 0.62 : 0.4);
      });
      part(() => { ell(cx, cy + 2 * s + o * s, 4.4 * s, 7 * s - o * 2.5 * s, [0.2, 0.92]); });
      line(cx, cy + s + o * 2, cx, cy + 6 * s, 0.1, 1);
    }
    part(() => {
      seg(34, 36, 34, 55, 1.6, 2, [0.25, 0.7]);
      seg(17, 42, 20, 56, 1.4, 1.8, [0.25, 0.7]);
      seg(52, 41, 48, 56, 1.4, 1.8, [0.25, 0.7]);
    });
    flower(34, 27, 1.25, open);
    flower(15, 39, 0.95, 0.5 - 0.5 * cos(t - 0.9));
    flower(53, 38, 0.95, 0.5 - 0.5 * cos(t - 1.8));
    part(() => {
      ell(34, 58, 30, 7, [0.65, 1]);
      ell(19, 56, 11, 5, [0.75, 1]);
      ell(47, 56, 13, 5, [0.75, 1]);
    });
    for (const x of [20, 34, 48]) {
      line(x - 3, 54, x + 3, 54, 0.35, 2);
      part(() => {
        seg(x - 2, 55, x - 5, 49, 1.1, 0.6, 0.5);
        seg(x + 2, 55, x + 5, 50, 1.1, 0.6, 0.3);
      }, 1.5);
    }
    for (const [x, y] of [[12, 57], [27, 61], [42, 59], [55, 60]]) line(x, y, x + 2, y, 0.3, 1);
    const s = (f % 32) / 32;
    if (s < 0.4) {
      part(() => { ell(45, 29 + s * 3, 1.5, 2, 1); });
    } else if (s < 0.82) {
      const y = 30 + Math.pow((s - 0.4) / 0.42, 2) * 24;
      part(() => { ell(45, y, 1.5, 2.4, 1); seg(45, y - 1, 45, y - 4, 0.8, 0.3, 1); });
    } else {
      const r = rd((s - 0.82) * 22) + 2;
      part(() => {
        dot(45 - r, 53, 1, 3); dot(45 + r, 53, 1, 3); dot(46 - r, 50.5, 1, 2); dot(44 + r, 50.5, 1, 2);
      }, 1.5);
    }
    spark(9, 51, f % 16 < 8 ? 2 : 1);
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
return crocus_bloom_mono;
},
function(){
const jacaranda_tree_mono = (() => {
  // 紫雲木ジャカランダ 1bit 12fps 64コマ
  const S = 156, N = 64, K = 2.02, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -1;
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
    part(() => { ell(34, 59, 30, 4.5, [0.2, 0.75]); });
    for (let i = 0; i < 46; i++) {
      const x = 8 + hash(i, 11) % 53, y = 56 + hash(i, 5) % 7;
      clip(() => dot(x, y, i % 3 ? 1 : 0, 2));
    }
    part(() => {
      curve([[34, 59], [33, 48], [35, 40], [34, 34]], 4.4, 2.6, [0.05, 0.6]);
      curve(bez([34, 46], [24, 40], [14, 26], 8), 2.6, 1.2, [0.05, 0.55]);
      curve(bez([35, 42], [46, 38], [54, 26], 8), 2.6, 1.2, [0.05, 0.55]);
      curve(bez([34, 36], [28, 28], [30, 16], 6), 2, 1, [0.05, 0.55]);
      curve(bez([35, 36], [40, 30], [43, 18], 6), 1.8, 1, [0.05, 0.55]);
      seg(32, 59, 27, 61, 1.8, 1, 0.2);
      seg(36, 59, 42, 61, 1.8, 1, 0.2);
    });
    path([[33, 57], [32.5, 49], [33.5, 44]], 1, 2);
    const blobs = [
      [33, 13, 11, 8], [19, 17, 10, 7], [48, 16, 11, 8], [11, 26, 8, 7], [57, 26, 8, 7],
      [27, 23, 11, 7], [42, 25, 11, 7], [18, 31, 9, 5.5], [52, 32, 9, 5.5]
    ];
    blobs.forEach(([cx, cy, rx, ry], n) => {
      const dx = sin(t * 2 + n * 1.3) * 0.7;
      part(() => {
        ell(cx + dx, cy, rx, ry, [0.08, 0.6]);
        for (let a = 0; a < 12; a++) {
          const an = a * PI / 6 + n;
          ell(cx + dx + cos(an) * (rx - 1), cy + sin(an) * (ry - 1), 2.2, 2.2, sin(an) < -0.2 ? [0.25, 0.82] : [0.05, 0.5]);
        }
      }, 1.5);
      // 花房の粒
      for (let i = 0; i < 13; i++) {
        const x = cx + dx + hash(i, n) % (rx * 2 - 3) - rx + 2;
        const y = cy + hash(n, i) % rd(ry * 2 - 3) - rd(ry) + 2;
        const up = y < cy;
        clip(() => {
          dot(x, y, up ? 1 : 0.7, 3);
          dot(x + 0.5, y + 1.5, 0, 2);
        });
      }
    });
    for (let i = 0; i < 4; i++) {
      const x = 16 + i * 12;
      part(() => { seg(x, 35, x + sin(t + i), 39 + i % 2 * 2, 1.6, 0.7, 0.6); }, 1.5);
    }
    for (let i = 0; i < 11; i++) {
      const s = ((f / 64) + (hash(i, 9) % 100) / 100) % 1;
      const x = 7 + (i * 17) % 55 + 3 * sin(s * 9 + i);
      const y = 30 + s * 30;
      const flip = Math.floor(s * 14) % 2;
      part(() => { ell(x, y, 1.5, 0.9, i % 2 ? 1 : 0.7, flip ? 0.8 : -0.5); }, 1.5);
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
return jacaranda_tree_mono;
},
function(){
const slime_mold_mono = (() => {
  // ひろがる変形菌 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.16, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -8;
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
      poly([[9, 39], [56, 36], [59, 58], [9, 60]], (x, y) => {
        const w = (((y + 1.5 * sin(x * 0.25)) % 5) + 5) % 5;
        if (w < 0.8) return 0;
        return y < 43 ? 0.4 : y < 53 ? (hash(rd(x), rd(y)) % 9 === 0 ? 0 : 0.25) : 0.1;
      });
      ell(10, 49.5, 5, 10.5, 0.15);
      seg(20, 58, 14, 63, 2.4, 1.4, [0.05, 0.4]);
    });
    part(() => {
      ell(56, 47, 7, 11, 0.25);
      ell(56, 47, 5.5, 9.5, 0.85);
      ell(56, 47, 4, 7, 0.45);
      ell(56, 47, 2.6, 4.6, 0.85);
      ell(56, 47, 1.2, 2.2, 0.2);
    });
    part(() => { ell(46, 58, 7, 3, [0.2, 0.7]); ell(28, 61, 8, 2.6, [0.2, 0.7]); });
    const veins = [
      [[10, 46], [17, 43], [24, 47], [31, 42], [39, 45], [45, 40], [52, 39]],
      [[17, 43], [21, 38], [28, 36], [35, 38], [39, 45]],
      [[24, 47], [22, 53], [28, 56], [33, 52], [31, 42]],
      [[33, 52], [41, 54], [46, 50], [39, 45]],
      [[46, 50], [50, 53], [52, 49]],
      [[22, 53], [15, 55], [13, 51], [17, 43]],
      [[28, 36], [29, 33], [36, 33]],
      [[45, 40], [46, 35], [52, 37]]
    ];
    const grow = 0.75 + 0.25 * sin(t);
    part(() => {
      veins.forEach((v, n) => { curve(v, n < 1 ? 1.9 : 1.3, n < 1 ? 1.5 : 1, 0.95); });
      for (let i = 0; i < 7; i++) {
        const a = 2.2 + i * 0.36;
        const len = (7 + (i % 3) * 2) * grow;
        const x = 13 + cos(a) * len, y = 47 + sin(a) * len * 1.15;
        seg(13, 47, x, y, 1.6, 0.8, 0.9);
        ell(x, y, 1.6, 1.6, 1);
      }
      ell(14, 47, 4, 5, [0.6, 1]);
      for (const [x, y] of [[24, 47], [39, 45], [33, 52], [28, 36], [45, 40]]) ell(x, y, 2.6, 2.2, [0.6, 1]);
    }, 2);
    // 脈を流れる拍動
    veins.forEach((v, n) => {
      for (let i = 0; i < v.length - 1; i++) {
        const s = ((f / 12 - i - n * 0.5) % 4 + 4) % 4;
        if (s < 1) {
          const x = v[i][0] + (v[i + 1][0] - v[i][0]) * s, y = v[i][1] + (v[i + 1][1] - v[i][1]) * s;
          dot(x, y, 0, 5);
          dot(x, y, 1, 2);
        }
      }
    });
    const spor = [[22, 38, 17, 0], [31, 37, 23, 1.7], [41, 43, 20, 3.4], [50, 40, 14, 5]];
    for (const [x, y, h, off] of spor) {
      const k = 0.72 + 0.28 * sin(t + off);
      const tx = x + sin(t * 2 + off), ty = y - h * k;
      part(() => { curve(bez([x, y], [x + 2, y - h * k * 0.5], [tx, ty], 5), 1.1, 0.9, 0.75); });
      part(() => { ell(tx, ty, 2.6 + 1.6 * k, 2.6 + 1.6 * k, [0.3, 1]); });
      dot(tx - 1.5, ty - 1.5, 1, 3);
      dot(tx + 1.4, ty + 0.8, 0, 1); dot(tx - 0.8, ty + 2, 0, 1);
    }
    for (let i = 0; i < 6; i++) {
      const s = (f / 48 + i / 6) % 1;
      part(() => { dot(14 + i * 8 + 2 * sin(s * 7 + i), 24 - s * 12 + (i % 2) * 4, 1, s < 0.5 ? 3 : 2); }, 1.5);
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
return slime_mold_mono;
},
function(){
const kukri_knife_mono = (() => {
  // 湾曲刀ククリ 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.01, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -4;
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
    part(() => { curve([[34, 52], [44, 54], [53, 58], [61, 63]], 4.6, 2, [0, 0.45]); });
    part(() => {
      seg(38, 49, 36, 56, 1.6, 1.6, [0.4, 1]);
      seg(58, 61, 62, 64, 2.4, 1.2, [0.4, 1]);
    });
    path([[40, 51], [48, 54.5], [56, 59]], 0.7, 2);
    const sw = 3.5 * sin(t * 2);
    part(() => { curve(bez([37, 55], [36 + sw * 0.3, 58], [31 + sw * 0.6, 58], 5), 0.8, 0.8, 0.6); }, 1.5);
    part(() => {
      poly([[30 + sw * 0.6, 59], [33 + sw * 0.6, 59], [36 + sw * 1.3, 66], [27 + sw * 1.3, 66]], (x, y) => (((x - sw) % 2) + 2) % 2 < 0.9 ? 0.15 : y < 62 ? 1 : 0.65);
    });
    part(() => { ell(31 + sw * 0.6, 58, 2.4, 2.2, [0.4, 1]); });
    const spine = [[17, 36], [22, 26], [28, 18], [33, 17], [39, 19], [50, 26], [59, 33], [65, 41]];
    const edge = [[65, 40], [57, 45], [48, 46], [41, 43], [35, 35], [30, 32], [28, 35], [24, 43]];
    const s = -6 + (f % 48) * 2.2;
    const shine = (x, y, base) => {
      const v = (x - 16) * 0.75 + (40 - y) * 0.45 - s;
      if (v >= 0 && v < 3) return 1;
      if ((v >= -2.5 && v < 0) || (v >= 4 && v < 5.5)) return 0.15;
      return base;
    };
    part(() => {
      poly(spine.concat(edge.slice(1)), (x, y) => shine(x, y, 0.5));
      poly(edge.concat([[22, 40], [27, 30], [32, 27], [38, 30], [44, 37], [53, 39]]), (x, y) => shine(x, y, 0.82));
    });
    for (let i = 0; i < spine.length - 1; i++) line(spine[i][0] + 0.8, spine[i][1] + 1.4, spine[i + 1][0] - 0.4, spine[i + 1][1] + 1.6, 0.15, 2);
    for (let i = 0; i < edge.length - 1; i++) line(edge[i][0] - 0.8, edge[i][1] - 0.8, edge[i + 1][0] - 0.8, edge[i + 1][1] - 0.8, 1, 2);
    path([[26, 27], [33, 23], [43, 26], [53, 31]], 0, 2);
    dot(25, 40, 0, 4);
    if (s > 36 && s < 56) spark(63, 39, s < 42 || s > 50 ? 2 : 4);
    part(() => { seg(14, 41, 25, 47, 2.6, 2.6, [0.4, 1]); });
    part(() => { curve([[18, 46], [12, 53], [7, 59]], 3.8, 3.4, [0, 0.5]); });
    part(() => { seg(4, 58, 10, 63, 3, 3, [0.35, 0.95]); });
    line(15, 47, 19, 51, 1, 3);
    line(11, 52, 15, 56, 1, 3);
    dot(6, 59, 1, 3);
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
return kukri_knife_mono;
},
function(){
const horo_cape_mono = (() => {
  // 武者の母衣 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.06, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -1;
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
    const s = f / 48;
    const puff = s < 0.12 ? s / 0.12 : s < 0.2 ? 1 + 0.18 * sin((s - 0.12) / 0.08 * PI) : Math.max(0, 1 - (s - 0.2) / 0.8);
    const rx = 21 + puff * 5, ry = 20 + puff * 3.5, cx = 34, cy = 28;
    part(() => { seg(34, 46, 34, 62, 2, 2, [0.4, 1]); });
    line(32.5, 53, 36, 53, 0, 2);
    part(() => {
      for (const d of [-1, 1]) {
        const pts = [];
        for (let k = 0; k <= 8; k++) {
          pts.push([34 + d * (4 + k * 2.7), 49 + k * 1.1 + sin(k * 0.8 - t * 3 + d) * (0.4 + k * 0.28) - puff * k * 0.3]);
        }
        curve(pts, 1.4, 1, 0.9);
      }
    });
    part(() => { ell(cx, cy, rx, ry, [0.05, 0.75]); });
    // 竹骨の筋
    for (const k of [-0.72, -0.38, 0.38, 0.72]) {
      const a = [], b = [];
      for (let y = -ry + 1.5; y <= ry - 1; y += 2) {
        const w = Math.sqrt(1 - (y / ry) * (y / ry));
        a.push([cx + k * rx * w, cy + y]);
        b.push([cx + k * rx * w - 1, cy + y]);
      }
      path(a, 0, 2);
      path(b, 1, 1);
    }
    for (const k of [-0.5, 0.55]) {
      const a = [];
      for (let x = -rx * 0.82; x <= rx * 0.82; x += 2) a.push([cx + x, cy + k * ry + (1 - (x / rx) * (x / rx)) * 4 - 2]);
      path(a, 0, 2);
    }
    part(() => { ell(cx, cy, 9 + puff, 9 + puff, 1); });
    part(() => {
      for (const d of [-4, 2]) rect(cx - 6, cy + d, 12.5, 3, 0);
    }, 0);
    part(() => {
      ell(34, cy - ry, 4, 2.5, [0.3, 1]);
      seg(34, cy - ry - 1, 34, cy - ry - 3, 1.2, 1.2, 0.8);
    });
    part(() => {
      poly([[22, cy + ry - 4], [46, cy + ry - 4], [40, cy + ry + 2], [28, cy + ry + 2]], 0.2);
      rect(23, cy + ry - 4, 22, 2, 0.95);
    });
    part(() => {
      ell(34, 49, 4, 3, [0.3, 1]);
      seg(31, 51, 28 + sin(t * 3), 58, 1.3, 1.1, 0.55);
      seg(37, 51, 40 + sin(t * 3 + 1), 57, 1.3, 1.1, 0.55);
    });
    if (s > 0.1 && s < 0.34) {
      const o = rd((s - 0.1) * 20);
      for (const d of [-1, 1]) {
        const x = cx + d * Math.min(29, rx + 2 + o * 0.5);
        line(x, 18, x + d * 2, 22, 0, 2);
        line(x, 30, x + d * 2.5, 30, 0, 2);
        line(x, 41, x + d * 2, 38, 0, 2);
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
return horo_cape_mono;
},
function(){
const plumb_bob_mono = (() => {
  // 下げ振りの重り 1bit 12fps 64コマ
  const S = 156, N = 64, K = 2.15, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + 1;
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
    let th;
    if (f < 40) th = 0.4 * cos(f * PI / 8) * Math.pow(1 - f / 40, 1.4);
    else if (f < 48) th = 0;
    else th = 0.4 * (0.5 - 0.5 * cos((f - 48) / 16 * PI));
    const P = (x, y) => [34 + x * cos(th) + y * sin(th), 7 - x * sin(th) + y * cos(th)];
    const Q = list => list.map(q => P(q[0], q[1]));
    part(() => {
      rect(17, 3, 35, 6, 0.45);
      rect(17, 3, 35, 2, 0.8);
      rect(17, 8, 35, 1, 0.15);
    });
    for (let x = 20; x < 50; x += 7) line(x, 6.4, x + 3.5, 6.4, 0, 1);
    part(() => { ell(34, 7, 2.6, 2.6, [0.3, 1]); });
    const a = P(0, 2), b = P(0, 23);
    line(a[0], a[1], b[0], b[1], 0, 3);
    for (let y = 4; y < 23; y += 2) { const q = P(0, y); dot(q[0], q[1], 1, 1); }
    part(() => {
      const c = P(0, 24), d = P(0, 28);
      seg(c[0], c[1], d[0], d[1], 3, 3, [0.3, 1]);
    });
    part(() => {
      poly(Q([[-5, 27], [5, 27], [10, 31], [10, 35], [1.4, 53], [0, 55], [-1.4, 53], [-10, 35], [-10, 31]]), 0.5);
      poly(Q([[-9, 31], [-2, 29], [-3, 36], [-0.5, 52], [-9, 35]]), 0.82);
      poly(Q([[-6, 31], [-3, 30], [-4, 36], [-2, 46], [-6, 37]]), 1);
      poly(Q([[5, 29], [10, 32], [10, 35], [1, 53], [4, 36]]), 0.2);
    });
    for (const [y, w, c] of [[31, 9, 0], [33, 10, 1], [36, 9, 0]]) {
      path([P(-w, y), P(0, y + 1.2), P(w, y)], c, 2);
    }
    part(() => {
      const c = P(0, 52), d = P(0, 56);
      seg(c[0], c[1], d[0], d[1], 1.8, 0.7, [0.4, 1]);
    });
    if (f >= 40 && f < 48) {
      const r = [2, 4, 5, 6, 5, 4, 3, 2][f - 40];
      spark(29, 40, r);
      part(() => {
        dot(30, 63, 1, 3); dot(38, 63, 1, 3); dot(26, 61.5, 1, 2); dot(42, 61.5, 1, 2);
      }, 1.5);
    }
    if (f < 24) {
      const d = sin(f * PI / 8);
      if (Math.abs(d) > 0.6) {
        const x = d > 0 ? 1 : -1;
        for (let k = 0; k < 3; k++) {
          const q = P(x * 15, 32 + k * 5);
          line(q[0], q[1], q[0] + x * 3, q[1] - 1, 0, 2);
        }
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
return plumb_bob_mono;
},
function(){
const crampons_mono = (() => {
  // 氷雪用アイゼン 1bit 12fps 40コマ
  const S = 156, N = 40, K = 1.97, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -1;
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
    const lifts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 4, 2, -1, -1, 0, 0];
    const L = lifts[f], y = -L;
    part(() => {
      poly([[5, 55], [14, 52], [30, 54], [48, 52], [63, 55], [64, 64], [4, 64]], (x, j) => j < 56 ? 1 : (((x + j * 2) % 13) + 13) % 13 < 2 ? 1 : j < 60 ? 0.75 : 0.5);
    });
    line(10, 60, 16, 57, 1, 2); line(40, 62, 47, 57, 1, 2); line(22, 63, 27, 58, 0, 1);
    part(() => {
      poly([[12, 9 + y], [31, 8 + y], [32, 21 + y], [38, 28 + y], [52, 32 + y], [58, 36 + y], [59, 43 + y], [12, 43 + y], [10, 34 + y], [13, 24 + y]], (x, j) => {
        const v = (x - 34) * 0.5 + (j - y - 26);
        return v < -18 ? 0.55 : v < 8 ? 0.32 : 0.15;
      });
    });
    part(() => {
      poly([[11, 6 + y], [32, 5 + y], [32, 11 + y], [11, 12 + y]], 0.6);
      rect(13, 7 + y, 17, 2, 0.15);
    });
    line(15, 14 + y, 14, 30 + y, 1, 2);
    part(() => { poly([[46, 33 + y], [57, 36 + y], [59, 42 + y], [48, 42 + y], [44, 38 + y]], 0.12); });
    line(48, 35 + y, 55, 37 + y, 1, 2);
    for (let k = 0; k < 4; k++) {
      const x = 29 + k * 4, yy = 17 + k * 4 + y;
      line(x - 4, yy, x + 1, yy + 2, 1, 2);
      dot(x - 4, yy, 0, 3); dot(x + 1, yy + 2, 0, 3);
    }
    part(() => { rect(10, 42 + y, 50, 4, 0.2); rect(10, 42 + y, 50, 1, 0.65); });
    for (let x = 12; x < 58; x += 4) line(x, 45 + y, x + 1.5, 45 + y, 1, 1);
    part(() => {
      poly([[11, 14 + y], [33, 18 + y], [33, 23 + y], [11, 19 + y]], 0.82);
      poly([[37, 28 + y], [44, 30 + y], [40, 43 + y], [33, 43 + y]], 0.75);
      seg(13, 33 + y, 34, 41 + y, 1.6, 1.6, 0.9);
    });
    line(12, 15.2 + y, 32, 19.2 + y, 1, 2);
    line(37, 29 + y, 34, 42 + y, 1, 2);
    part(() => { rect(22, 15 + y, 6, 5, 1); }, 2);
    rect(23.5, 16.3 + y, 3, 2.6, 0);
    part(() => {
      for (const x of [13, 22, 31, 40, 48]) {
        poly([[x - 3, 49 + y], [x + 4, 49 + y], [x + 1, 58 + y], [x - 1, 55 + y]], (lx) => lx < x ? 1 : 0.45);
      }
      poly([[54, 46 + y], [64, 49 + y], [65, 52 + y], [57, 50 + y], [54, 50 + y]], 0.9);
      poly([[50, 49 + y], [58, 50 + y], [61, 56 + y], [53, 52 + y]], 0.6);
      rect(10, 46 + y, 47, 4, 0.65);
      rect(10, 46 + y, 47, 1.2, 1);
      rect(10, 49 + y, 47, 1, 0.25);
      seg(11, 47 + y, 9, 38 + y, 1.4, 1.4, [0.4, 1]);
      seg(55, 47 + y, 60, 40 + y, 1.4, 1.4, [0.4, 1]);
    });
    for (let x = 15; x < 52; x += 9) dot(x, 47.8 + y, 0, 3);
    if (L <= 0) {
      part(() => {
        for (const x of [13, 22, 31, 40, 48]) poly([[x - 4, 55], [x + 5, 55], [x + 3, 58], [x - 2, 58]], 0.95);
      }, 1.5);
      for (const x of [13, 22, 31, 40, 48]) line(x - 1, 57, x + 2, 57, 0, 1);
    }
    const s = (f - 36 + 40) % 40;
    if (s < 12) {
      const chips = [[8, 55, -0.2, -2.2], [16, 56, -0.7, -1.6], [56, 55, 0.5, -2.2], [50, 56, 0.9, -1.5], [27, 56, -0.4, -1.1], [44, 56, 0.4, -1.2], [60, 55, 0.3, -1.4]];
      for (const [x0, y0, vx, vy] of chips) {
        const x = Math.max(5, Math.min(62, x0 + vx * s * 0.6)), yy = y0 + vy * s + 0.19 * s * s;
        part(() => { poly([[x, yy - 1.5], [x + 2.2, yy + 0.5], [x, yy + 2], [x - 1, yy]], 1); }, 1.5);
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
return crampons_mono;
},
function(){
const shoe_shiner_mono = (() => {
  // 街角の靴磨き職人 1bit 12fps 32コマ
  const S = 156, N = 32, K = 2.1, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -2;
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
    const sw = rd(5 * sin(t * 2));
    const bob = sin(t * 2) > 0.3 ? 1 : 0;
    part(() => {
      seg(20, 39, 11, 47, 5.5, 5, [0.15, 0.65]);
      seg(48, 39, 56, 47, 5.5, 5, [0.1, 0.55]);
      seg(11, 47, 16, 58, 4.4, 3.6, [0.15, 0.6]);
      seg(56, 47, 52, 58, 4.4, 3.6, [0.1, 0.55]);
    });
    part(() => {
      poly([[22, 25 + bob], [46, 25 + bob], [50, 44], [18, 44]], (x) => x > 42 ? 0.8 : 1);
      poly([[22, 25 + bob], [29, 25 + bob], [31, 44], [18, 44]], 0.3);
      poly([[39, 25 + bob], [46, 25 + bob], [50, 44], [37, 44]], 0.18);
    });
    line(23, 27 + bob, 20, 42, 0.85, 2);
    part(() => {
      seg(34, 22 + bob, 34, 26 + bob, 3, 3, 0.75);
      ell(34, 17 + bob, 9, 9, [0.75, 1]);
    });
    part(() => { ell(25, 19 + bob, 2, 2.4, 0.85); ell(43, 19 + bob, 2, 2.4, 0.75); });
    for (const x of [30.5, 37.5]) { dot(x, 18.6 + bob, 0, 4); dot(x - 0.3, 18.3 + bob, 1, 1); line(x - 1.6, 16.4 + bob, x + 1.6, 16.4 + bob, 0, 2); }
    line(27, 21.5 + bob, 28.5, 21.5 + bob, 0.45, 3);
    line(39.5, 21.5 + bob, 41, 21.5 + bob, 0.45, 3);
    line(34, 19 + bob, 34, 20.6 + bob, 0, 1);
    part(() => { seg(31, 22.5 + bob, 37, 22.5 + bob, 1.3, 1.3, [0.3, 0.8]); }, 1.5);
    line(33, 25 + bob, 35, 25 + bob, 0, 2);
    part(() => {
      ell(33, 10 + bob, 12, 6, (x, y) => (rd(x) + rd(y)) % 4 === 0 ? 0.15 : y < 8 + bob ? 0.6 : 0.4);
      rect(22, 11 + bob, 23, 3, 0.2);
      poly([[34, 12 + bob], [49, 13 + bob], [48, 15 + bob], [36, 15 + bob]], 0.55);
    });
    line(25, 12 + bob, 43, 12 + bob, 0, 2);
    dot(33.6, 5 + bob, 1, 3);
    line(27, 7.5 + bob, 32, 6 + bob, 1, 2);
    part(() => {
      poly([[14, 51], [54, 51], [52, 65], [16, 65]], (x, y) => (y - 51) % 5 >= 4 ? 0 : x < 22 ? 0.75 : 0.52);
      rect(12, 49, 45, 3, 0.8);
      rect(12, 49, 45, 1, 1);
    });
    part(() => { rect(30, 55, 9, 7, 0.9); rect(32, 57, 5, 3, 0.35); }, 1.5);
    for (const [x, y] of [[17, 54], [51, 54], [18, 63], [50, 63]]) dot(x, y, 0, 3);
    part(() => {
      poly([[21, 48], [20, 33], [22, 29], [30, 29], [33, 37], [40, 39], [48, 40], [54, 43], [55, 48]], 0.04);
      ell(27, 42, 5, 4, [0, 0.35]);
      ell(47, 44, 7, 4, [0, 0.55]);
    });
    ell(26, 30, 4, 1.8, 0.35);
    line(22.5, 33, 22.5, 44, 0.8, 2);
    line(32, 38, 36, 41, 1, 1); line(36, 39, 40, 42, 1, 1); dot(34, 37, 1, 2); dot(31, 35.5, 1, 2);
    line(46.5, 41.5, 49, 41.5, 1, 3);
    part(() => { rect(20, 47, 36, 2, 0.35); rect(20, 47, 36, 1, 0.9); });
    part(() => {
      seg(14 + sw, 43, 29 + sw, 46, 1.6, 1.6, 0.85);
      seg(29 + sw, 46, 42 + sw, 45, 1.6, 1.6, 0.85);
      seg(42 + sw, 45, 55 + sw, 43, 1.6, 1.6, 0.7);
    });
    part(() => {
      seg(23, 29 + bob, 11, 36, 3.6, 3, [0.7, 1]);
      seg(11, 36, 13 + sw, 43, 3, 2.4, [0.7, 1]);
      seg(45, 29 + bob, 58, 36, 3.6, 3, [0.65, 1]);
      seg(58, 36, 56 + sw, 43, 3, 2.4, [0.65, 1]);
    });
    part(() => { ell(14 + sw, 43, 3.4, 3, 0.8); ell(55 + sw, 43, 3.4, 3, 0.8); });
    part(() => { rect(56, 58, 8, 7, 0.7); rect(56, 58, 8, 2, 1); rect(56, 61, 8, 2, 0.15); });
    part(() => { rect(3, 60, 11, 3, 0.55); rect(3, 63, 11, 3, 0.2); });
    for (let x = 4; x < 14; x += 2) line(x, 63.8, x, 65.2, 1, 1);
    const s = f % 16;
    if (s < 10) spark(47, 41, s < 2 || s > 7 ? 2 : s < 4 || s > 5 ? 3 : 4);
    else spark(25, 39, s < 12 || s > 13 ? 1 : 2);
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
return shoe_shiner_mono;
},
function(){
const tightrope_walker_mono = (() => {
  // 綱渡りの曲芸師 1bit 12fps 48コマ
  const S = 156, N = 48, K = 1.97, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + 2;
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
    const th = 0.15 * sin(t) + 0.05 * sin(3 * t);
    const ox = 34, oy = 55;
    const P = (x, y) => [ox + (x - ox) * cos(th) - (y - oy) * sin(th), oy + (x - ox) * sin(th) + (y - oy) * cos(th)];
    const limb = (a, b, r0, r1, c) => { const p = P(a[0], a[1]), q = P(b[0], b[1]); seg(p[0], p[1], q[0], q[1], r0, r1, c); };
    for (const x of [3, 61]) {
      part(() => {
        rect(x, 52, 4, 12, 0.3);
        rect(x, 52, 1.3, 12, 0.85);
        rect(x - 1, 51, 6, 2.4, 0.95);
      });
    }
    const sag = x => 56 + 1.5 * (1 - Math.abs(x - 34) / 28);
    part(() => {
      path([[7, sag(7)], [20, sag(20)], [34, sag(34)], [48, sag(48)], [61, sag(61)]], 0.9, 3);
    }, 1.5);
    for (let x = 9; x < 60; x += 3) line(x, sag(x) - 0.3, x + 0.5, sag(x) + 0.5, 0, 1);
    const step = sin(t * 2);
    const la = Math.max(0, step) * 4, lb = Math.max(0, -step) * 4;
    part(() => {
      const knee = [38 + lb * 0.7, 47 - lb];
      limb([36, 40], knee, 2.8, 2.4, 0.3);
      limb(knee, [36 + lb * 0.3, 55 - lb * 1.4], 2.2, 1.8, [0.65, 1]);
      limb([36 + lb * 0.3, 55 - lb * 1.4], [39 + lb * 0.3, 55 - lb * 1.4], 1.6, 1.4, 0.2);
    });
    part(() => {
      const knee = [30 - la * 0.7, 47 - la];
      limb([32, 40], knee, 2.8, 2.4, 0.4);
      limb(knee, [33 - la * 0.3, 55 - la * 1.4], 2.2, 1.8, [0.65, 1]);
      limb([33 - la * 0.3, 55 - la * 1.4], [29 - la * 0.3, 55 - la * 1.4], 1.6, 1.4, 0.25);
    });
    part(() => {
      poly([P(27, 24), P(41, 24), P(39, 37), P(40, 42), P(28, 42), P(29, 37)], (x, y) => {
        const u = (x - ox) * cos(th) + (y - oy) * sin(th);
        const stripe = ((Math.floor((u + 1.5) / 3) % 2) + 2) % 2;
        return stripe ? 1 : (u > 3 ? 0.15 : 0.35);
      });
    });
    part(() => { limb([29, 39], [39, 39], 1.4, 1.4, 0.95); });
    part(() => { const h = P(34, 17); ell(h[0], h[1], 7, 7, [0.8, 1]); });
    part(() => {
      const a = P(34, 13), b = P(28, 15), c = P(40, 15), d = P(41, 12);
      ell(a[0], a[1], 7.5, 4, [0, 0.4], th);
      ell(b[0], b[1], 2, 3, 0.1);
      ell(c[0], c[1], 2, 3, 0.1);
      ell(d[0], d[1], 3, 3, [0, 0.4]);
    });
    part(() => {
      const a = P(32, 9);
      ell(a[0], a[1], 4, 2.6, 0.55, th - 0.25);
      ell(a[0] - 1, a[1] - 3, 1.6, 1.6, 1);
    });
    for (const x of [31.6, 36.6]) { const e = P(x, 19); dot(e[0], e[1], 0, 4); dot(e[0] - 0.4, e[1] - 0.4, 1, 1); }
    for (const x of [29.5, 38.8]) { const c = P(x, 21.4); line(c[0], c[1], c[0] + 1, c[1], 0.45, 2); }
    const m = P(34, 22);
    line(m[0] - 0.5, m[1], m[0] + 0.8, m[1], 0, 2);
    const tilt = -th * 1.1;
    const pc = P(34, 32);
    const E = k => [pc[0] + k * cos(tilt), pc[1] + k * sin(tilt) + k * k * 0.0035];
    part(() => {
      const pts = [];
      for (let k = -29; k <= 29; k += 6) pts.push(E(Math.min(29, k)));
      pts.push(E(29));
      curve(pts, 1.3, 1.3, 0.85);
    });
    for (const d of [-1, 1]) {
      part(() => {
        for (let k = 25; k <= 29; k++) { const q = E(k * d); ell(q[0], q[1], 1.8, 1.8, k % 4 < 2 ? 0.2 : 1); }
      });
    }
    part(() => {
      const s1 = P(29, 26), h1 = E(-13), s2 = P(39, 26), h2 = E(13);
      const e3 = [(s1[0] + h1[0]) / 2 - 1, (s1[1] + h1[1]) / 2 + 3], e4 = [(s2[0] + h2[0]) / 2 + 1, (s2[1] + h2[1]) / 2 + 3];
      curve([s1, e3, h1], 2.6, 1.8, 0.4);
      curve([s2, e4, h2], 2.6, 1.8, 0.3);
    });
    part(() => { for (const k of [-13, 13]) { const q = E(k); ell(q[0], q[1], 2.4, 2.4, 0.9); } });
    if (Math.abs(th) > 0.1) {
      const d = th > 0 ? 1 : -1;
      const q = P(34 + d * 13, 14);
      line(q[0], q[1], q[0] + d * 3, q[1] - 2, 0, 2);
      line(q[0] + d, q[1] + 4, q[0] + d * 4, q[1] + 3, 0, 2);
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
return tightrope_walker_mono;
},
function(){
const awa_dancer_mono = (() => {
  // 阿波踊りの踊り手 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.08, OX = 78 - 34 * K + 0, OY = 78 - 34 * K + -1;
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
    const beat = sin(t * 4);
    const up = beat > 0 ? 1 : 0;
    const bob = up ? -1 : 0;
    const sw = 3 * sin(t * 2);
    const liftA = Math.max(0, sin(t * 2)) * 3, liftB = Math.max(0, -sin(t * 2)) * 3;
    function geta(x, lift, dir) {
      const y = 58 - lift;
      part(() => {
        seg(x, 50, x, y, 2.4, 2, 0.85);
        poly([[x - 2, y - 2], [x + 3, y - 2], [x + 3 + (dir > 0 ? 2 : 0), y + 2], [x - 2 - (dir < 0 ? 2 : 0), y + 2]], 1);
      });
      part(() => {
        const tip = lift > 0 ? 2 : 0;
        poly([[x - 5, y + 2 - (dir > 0 ? tip : 0)], [x + 6, y + 2 - (dir < 0 ? tip : 0)], [x + 6, y + 4 - (dir < 0 ? tip : 0)], [x - 5, y + 4 - (dir > 0 ? tip : 0)]], 0.5);
        rect(x - 2, y + 4, 2, 2, 0.25);
        rect(x + 2, y + 4, 2, 2, 0.25);
      });
      line(x, y - 1, x + dir * 2, y + 1, 0, 2);
    }
    geta(28, liftA, -1);
    geta(40, liftB, 1);
    part(() => {
      poly([[26, 26 + bob], [43, 26 + bob], [45, 40], [48, 54 - liftB], [35, 55], [20, 54 - liftA], [23, 40]], (x) => x < 28 ? 0.92 : x > 41 ? 0.5 : 0.72);
    });
    for (const [x, y] of [[26, 48], [34, 50], [42, 47], [30, 43], [39, 42]]) {
      dot(x, y - 1, 1, 2); dot(x - 1, y, 1, 2); dot(x + 1, y, 1, 2); dot(x, y + 1, 1, 2); dot(x, y, 0, 2);
    }
    line(34, 38, 37, 54, 0, 2);
    line(22, 52 - liftA, 33, 54, 0, 2);
    line(36, 54, 46, 52 - liftB, 0, 2);
    part(() => {
      poly([[24, 34 + bob], [45, 34 + bob], [45, 41 + bob], [24, 41 + bob]], (x, y) => y < 36 + bob ? 0.25 : 0.08);
      rect(24, 37 + bob, 21, 2, 1);
    });
    line(30, 27 + bob, 34, 33 + bob, 0, 4); line(39, 27 + bob, 34, 33 + bob, 0, 4);
    line(30, 27 + bob, 34, 33 + bob, 1, 2); line(39, 27 + bob, 34, 33 + bob, 1, 2);
    for (const d of [-1, 1]) {
      const sx = 34 + d * 8, sy = 28 + bob;
      const ex = 34 + d * 18 + sw * 0.4, ey = 22 + bob + d * sw * 0.5;
      const hx = 34 + d * 19 + sw, hy = 8 + bob + d * sw * 0.8;
      part(() => {
        poly([[sx, sy - 2], [ex, ey - 2], [ex + d * 2, ey + 3], [ex - d * 1 - sw * 0.3, ey + 14], [sx + d * 3, sy + 9], [sx, sy + 4]], d < 0 ? 0.92 : 0.72);
        seg(sx, sy, ex, ey, 3, 3, [0.5, 1]);
      });
      line(ex + d, ey + 4, ex - d - sw * 0.3, ey + 13, 0, 2);
      part(() => {
        seg(ex, ey - 1, hx, hy + 2, 2.4, 1.7, 0.85);
        ell(hx, hy, 2.4, 3.2, [0.75, 1]);
        seg(hx - d, hy - 2, hx - d * 3, hy - 4, 1, 0.8, 0.95);
      });
    }
    part(() => { ell(34, 23 + bob, 6.5, 6, [0.85, 1]); });
    line(33, 26 + bob, 35, 26 + bob, 0, 3);
    line(29.5, 24 + bob, 30.5, 24 + bob, 0.45, 2); line(37.5, 24 + bob, 38.5, 24 + bob, 0.45, 2);
    part(() => { ell(27, 20 + bob, 2.6, 5, 0.08); ell(41, 20 + bob, 2.6, 5, 0.08); });
    part(() => {
      poly([[20, 24 + bob], [22, 17 + bob], [27, 11 + bob], [34, 8 + bob], [41, 11 + bob], [46, 17 + bob], [48, 24 + bob], [42, 21 + bob], [34, 19 + bob], [26, 21 + bob]], (x, y) => {
        const a = (((x + y - bob) % 4) + 4) % 4, b = (((x - y + bob) % 4) + 4) % 4;
        if (a < 0.8) return 0.15;
        if (b < 0.8) return 0.5;
        return x < 33 ? 1 : 0.7;
      });
    });
    line(34, 9 + bob, 34, 18 + bob, 0, 1);
    line(21, 23 + bob, 34, 18 + bob, 1, 2);
    line(34, 18 + bob, 47, 23 + bob, 0.85, 2);
    line(27, 22 + bob, 30, 28 + bob, 0, 2);
    line(41, 22 + bob, 38, 28 + bob, 0, 2);
    if (up) {
      const x = f % 24 < 12 ? 10 : 58;
      line(x, 45, x, 49, 0, 2); line(x, 45, x + 2.5, 46.5, 0, 2); dot(x - 1, 49, 0, 4);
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
return awa_dancer_mono;
}
]);
