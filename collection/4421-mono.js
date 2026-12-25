window.pixelBatch("4421-mono",[
function(){
const ukai_fisher_mono = (() => {
  // 鵜匠　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), layer = new Float32Array(S * S).fill(-1);
  const best = new Float32Array(S * S).fill(9), bu = new Float32Array(S * S), bw = new Float32Array(S * S);
  let cur = base, K = S / 68, OX = 0, OY = 0;
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  const post = [];
  // 設計座標は 68 マス。中心と倍率を指定して画面へ写す
  function view(z, cx, cy) { K = S / 68 * z; OX = S / 2 - cx * K; OY = S / 2 - cy * K; }
  const DX = x => OX + x * K, DY = y => OY + y * K;
  const lo = v => (v < 3 ? 3 : v), hi = v => (v > S - 4 ? S - 4 : v);
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function light(a, b, u, w) {
    const d = u * u + w * w;
    return a + (b - a) * cl((-0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0) + 0.55) / 1.5);
  }
  // t: 数値=均一な濃さ / [暗,明]=立体陰影 / 関数=模様
  function put(px, py, t, u, w, clip) {
    const i = py * S + px;
    if (clip && cur[i] < 0) return;
    let v = t;
    if (typeof t === "function") v = t((px - OX) / K, (py - OY) / K, u, w);
    else if (typeof t !== "number") v = light(t[0], t[1], u, w);
    if (v === null || v === undefined) return;
    cur[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (cur !== base) {
      if (px < lx0) lx0 = px; if (px > lx1) lx1 = px;
      if (py < ly0) ly0 = py; if (py > ly1) ly1 = py;
    }
  }
  function ell(cx, cy, rx, ry, t, clip) {
    const X = DX(cx), Y = DY(cy), RX = Math.max(0.6, rx * K), RY = Math.max(0.6, ry * K);
    for (let y = lo(Math.ceil(Y - RY)), ye = hi(Math.floor(Y + RY)); y <= ye; y++) {
      const w = (y - Y) / RY, h = Math.sqrt(Math.max(0, 1 - w * w)) * RX;
      for (let x = lo(Math.ceil(X - h)), xe = hi(Math.floor(X + h)); x <= xe; x++) put(x, y, t, (x - X) / RX, w, clip);
    }
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    const q = p.map(v => {
      const X = DX(v[0]), Y = DY(v[1]);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
      return [X, Y];
    });
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    const xs = [];
    for (let y = lo(Math.ceil(b)), ye = hi(Math.floor(f)); y <= ye; y++) {
      xs.length = 0;
      const sy = y + 0.013;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const A = q[i], B = q[j];
        if ((A[1] > sy) !== (B[1] > sy)) xs.push((B[0] - A[0]) * (sy - A[1]) / (B[1] - A[1]) + A[0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k])), xe = hi(Math.floor(xs[k + 1])); x <= xe; x++) put(x, y, t, (x - mx) / hw * 0.7, (y - my) / hh * 0.7, clip);
      }
    }
  }
  // 太さが変化する曲がった筒
  function tube(pts, r0, r1, t, clip) {
    const m = pts.length - 1;
    let a = S, b = S, e = 0, f = 0;
    for (let k = 0; k < m; k++) {
      const px = DX(pts[k][0]), py = DY(pts[k][1]), dx = DX(pts[k + 1][0]) - px, dy = DY(pts[k + 1][1]) - py;
      const L = dx * dx + dy * dy || 1;
      const R = (Math.max(r0 + (r1 - r0) * k / m, r0 + (r1 - r0) * (k + 1) / m)) * K + 1;
      const xa = lo(Math.floor(Math.min(px, px + dx) - R)), xb = hi(Math.ceil(Math.max(px, px + dx) + R));
      const ya = lo(Math.floor(Math.min(py, py + dy) - R)), yb = hi(Math.ceil(Math.max(py, py + dy) + R));
      if (xa < a) a = xa; if (xb > e) e = xb; if (ya < b) b = ya; if (yb > f) f = yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          let s = ((x - px) * dx + (y - py) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = Math.max(0.7, (r0 + (r1 - r0) * (k + s) / m) * K);
          const ux = (x - px - s * dx) / r, uy = (y - py - s * dy) / r, d = ux * ux + uy * uy;
          const i = y * S + x;
          if (d < best[i]) { best[i] = d; bu[i] = ux; bw[i] = uy; }
        }
      }
    }
    for (let y = b; y <= f; y++) {
      for (let x = a; x <= e; x++) {
        const i = y * S + x;
        if (best[i] <= 1.04) put(x, y, t, bu[i], bw[i], clip);
        best[i] = 9;
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, t, clip) { tube([[x0, y0], [x1, y1]], r0, r1, t, clip); }
  // 線（w は画面上の太さ px）
  function line(x0, y0, x1, y1, t, w = 2, clip) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    const r = (w - 1) / 2, m = Math.ceil(r);
    for (let k = 0; k <= n; k++) {
      const cx = Math.round(ax + (bx - ax) * k / n), cy = Math.round(ay + (by - ay) * k / n);
      for (let j = -m; j <= m; j++) {
        for (let i = -m; i <= m; i++) {
          if (w === 2) { if (i < 0 || j < 0) continue; } else if (i * i + j * j > r * r + 0.3) continue;
          const x = cx + i, y = cy + j;
          if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) put(x, y, t, 0, 0, clip);
        }
      }
    }
  }
  function path(pts, t, w, clip) { for (let k = 0; k + 1 < pts.length; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], t, w, clip); }
  function dot(x, y, r, t, clip) { ell(x, y, r / K, r / K, t, clip); }
  function bez(a, b, c, d, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return o;
  }
  // 重ねる部品。下の絵との境目に黒い輪郭を引く
  function stamp(edge, all) {
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        base[i] = layer[i];
        if (!edge || (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let h = -2; h <= 2; h++) {
            if (h * h + j * j > 5) continue;
            const q = i + j * S + h;
            if (layer[q] < 0 && (all || base[q] >= 0)) base[q] = 0;
          }
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) layer[y * S + x] = -1;
  }
  function draw1(fn, edge, all) {
    cur = layer; lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
    fn();
    cur = base;
    stamp(edge, all);
  }
  function part(fn, edge = true) { draw1(fn, edge, false); }
  // 全体の輪郭の後に載せるもの（湯気・粒・きらめき）
  function fx(fn) { post.push(fn); }
  function spark(x, y, r) {
    fx(() => {
      const u = 1 / K;
      poly([[x, y - r * u], [x + 1.6 * u, y - 1.6 * u], [x + r * u, y], [x + 1.6 * u, y + 1.6 * u], [x, y + r * u], [x - 1.6 * u, y + 1.6 * u], [x - r * u, y], [x - 1.6 * u, y - 1.6 * u]], 1);
      line(x, y - (r - 1) * u, x, y + (r - 1) * u, 1, 1);
      line(x - (r - 1) * u, y, x + (r - 1) * u, y, 1, 1);
    });
  }
  function bit(x, y, r = 2, t = 1) { fx(() => dot(x, y, r, t)); }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    const pts = [];
    for (let k = 0; k < len; k++) pts.push([x + Math.sin(k * 0.7 + a * TAU) * 1.4, by - k]);
    fx(() => tube(pts, 0.45, 0.9, a > 0.6 ? (px, py) => ((Math.round(DX(px)) + Math.round(DY(py))) & 1 ? 0.3 : 1) : 1));
  }
  function eye(x, y, shut, r = 1.6) {
    if (shut) { line(x - r, y, x, y + 0.6, 0, 2); line(x, y + 0.6, x + r, y, 0, 2); return; }
    ell(x, y, r + 0.8, r * 1.15 + 0.8, 1);
    ell(x, y, r, r * 1.15, 0);
    dot(x - r * 0.35, y - r * 0.4, Math.max(1.2, r * K * 0.3), 1);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function render() {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (base[i] < 0 || (base[i - 1] >= 0 && base[i + 1] >= 0 && base[i - S] >= 0 && base[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let h = -2; h <= 2; h++) {
            const q = i + j * S + h;
            if (h * h + j * j <= 5 && base[q] < 0) layer[q] = 0;
          }
        }
      }
    }
    for (let i = 0; i < base.length; i++) if (layer[i] >= 0) { base[i] = 0; layer[i] = -1; }
    for (const fn of post) draw1(fn, true, true);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = base[i];
        out[i] = v < 0 ? 0 : v > 0.93 || (v >= 0.07 && v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5) ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

view(0.98, 34, 34);
function scene(f, p) {
  const flame = Math.floor(f / 2) % 4;
  const nk = Math.sin(p * 2) * 3;
  const bob = f % 24 < 12 ? 0 : 1;
  // かがり火の柱
  part(() => { cap(54, 27, 55, 60, 1.4, 1.4, 0.45); cap(54, 52, 50, 61, 1, 1, 0.4); cap(54, 52, 61, 61, 1, 1, 0.4); });
  // 炎
  const sw = [0, 2, -1, 1][flame], up = [0, 2, 1, 3][flame];
  part(() => {
    poly([[47, 23], [48, 15], [51, 18], [53 + sw, 6 + up], [56, 15], [60, 11 + (3 - up)], [60, 23]], 0.5);
    poly([[49, 23], [51, 18], [53 + sw, 12 + up], [56, 19], [58, 17], [58, 23]], 0.82);
    ell(54, 22, 3, 3, 1);
  });
  // 鉄の籠
  part(() => {
    poly([[46, 23], [62, 23], [59, 31], [49, 31]], 0.12);
    for (let x = 48; x < 62; x += 3.5) line(x, 24, x + 1.5, 30.5, 0.95, 2, true);
    line(46, 24, 62, 24, 0.8, 2, true);
  });
  for (const [x, o] of [[49, 0], [57, 8], [52, 16]]) {
    const t = (f + o) % 24;
    if (t < 16) bit(x + Math.sin(t * 0.6) * 2, 12 - t * 0.5, t < 8 ? 2 : 1.3);
  }
  // 脚
  part(() => {
    cap(24, 48, 22, 58, 3.4, 2.6, [0, 0.38]); cap(36, 48, 38, 58, 3.4, 2.6, [0, 0.38]);
    cap(22, 59, 19, 60, 2.2, 2, 0.6); cap(38, 59, 41, 60, 2.2, 2, 0.6);
  });
  // 黒装束
  part(() => {
    poly([[20, 30 + bob], [40, 30 + bob], [42, 48], [18, 48]], [0, 0.3]);
    path([[36, 30 + bob], [30, 38], [24, 30 + bob]], 1, 2, true);
    path([[21, 33], [20, 41]], 0.7, 1, true); path([[39, 33], [40, 41]], 0.7, 1, true);
    line(19, 42, 41, 42, 0.95, 3, true);
  });
  // 腰みの
  part(() => {
    const s = Math.sin(p * 2);
    poly([[19, 43], [41, 43], [45 + s, 54], [41 + s, 51], [38 + s, 55], [34 + s, 51], [30 + s, 55], [26 + s, 51], [22 + s, 55], [19 + s, 51], [15 + s, 54]], 0.88);
    for (let x = 19; x < 43; x += 2.2) line(x, 44.5, x + s + (x - 30) * 0.22, 53, 0.12, 1, true);
    line(19, 43.5, 41, 43.5, 0.2, 3, true);
  });
  // 腕と手
  part(() => { cap(22, 33 + bob, 14, 40, 3.8, 3, [0.02, 0.4]); path([[21, 31 + bob], [13, 38]], 0.9, 1, true); });
  part(() => { ell(13, 41, 2.8, 2.8, [0.7, 1]); });
  part(() => { cap(38, 33 + bob, 46, 38, 3.8, 3, [0.02, 0.4]); path([[39, 31 + bob], [47, 36]], 0.9, 1, true); });
  part(() => { ell(46, 39, 2.8, 2.8, [0.7, 1]); });
  // 顔
  const y = bob;
  part(() => { ell(30, 19 + y, 11, 11, [0.75, 1]); });
  // 頭巾
  part(() => {
    poly([[18, 19 + y], [19, 11 + y], [25, 6 + y], [35, 6 + y], [41, 11 + y], [43, 20 + y], [48, 28 + y], [40, 25 + y], [39, 15 + y], [30, 13 + y], [21, 16 + y]], [0.02, 0.45]);
    path([[21, 13 + y], [28, 11 + y], [38, 12 + y]], 0.95, 2, true);
    path([[24, 9 + y], [33, 7.5 + y]], 0.8, 1, true);
    ell(42, 19 + y, 3, 2.5, [0.05, 0.5]);
  });
  for (const x of [26, 35]) {
    eye(x, 21 + y, f % 48 > 44, 1.4);
    line(x - 2, 17.6 + y, x + 2, 18.4 + y, 0, 3);
  }
  ell(22, 24.5 + y, 2, 1.2, 0.5); ell(37.5, 24.5 + y, 2, 1.2, 0.5);
  path([[28, 26 + y], [30.5, 26.8 + y], [33, 26 + y]], 0, 2);
  // 手縄
  fx(() => path([[46, 40], [49, 44], [48, 48]], 0.9, 2));
  fx(() => path([[13, 42], [8, 47], [11, 53]], 0.9, 2));
  // 鵜（首を左右に振る）
  const d = nk < 0 ? -1 : 1, nx = 12 + nk * 0.6;
  part(() => { ell(13, 57, 8.2, 5.7, 1); tube([[11, 55], [9, 50], [nx, 45]], 3.3, 2.9, 1); ell(nx, 45, 4.5, 4.1, 1); });
  part(() => {
    ell(13, 57, 7.5, 5, [0, 0.36]);
    poly([[17, 54], [24, 60], [16, 61]], 0.08);
    for (let k = 0; k < 3; k++) path([[9 + k * 3, 56 + k * 0.5], [12 + k * 3, 58 + k * 0.5], [15 + k * 3, 57.5 + k * 0.5]], 0.9, 1, true);
  }, false);
  part(() => {
    tube([[11, 55], [9, 50], [nx, 45]], 2.6, 2.2, [0, 0.36]);
    ell(nx, 45, 3.8, 3.4, [0, 0.38]);
  }, false);
  part(() => { poly([[nx + d * 2, 44], [nx + d * 6.5, 47], [nx + d * 5, 49], [nx + d * 2, 48]], 0.8); });
  ell(nx + d * 1.5, 47, 2, 1.4, 1);
  ell(nx + d, 44, 1.2, 1.2, 1); dot(nx + d * 1.2, 44, 1.2, 0);
  line(8, 62, 11, 62, 0.7, 2); line(15, 62, 18, 62, 0.7, 2);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return ukai_fisher_mono;
},
function(){
const gaucho_rider_mono = (() => {
  // 草原のガウチョ　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), layer = new Float32Array(S * S).fill(-1);
  const best = new Float32Array(S * S).fill(9), bu = new Float32Array(S * S), bw = new Float32Array(S * S);
  let cur = base, K = S / 68, OX = 0, OY = 0;
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  const post = [];
  // 設計座標は 68 マス。中心と倍率を指定して画面へ写す
  function view(z, cx, cy) { K = S / 68 * z; OX = S / 2 - cx * K; OY = S / 2 - cy * K; }
  const DX = x => OX + x * K, DY = y => OY + y * K;
  const lo = v => (v < 3 ? 3 : v), hi = v => (v > S - 4 ? S - 4 : v);
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function light(a, b, u, w) {
    const d = u * u + w * w;
    return a + (b - a) * cl((-0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0) + 0.55) / 1.5);
  }
  // t: 数値=均一な濃さ / [暗,明]=立体陰影 / 関数=模様
  function put(px, py, t, u, w, clip) {
    const i = py * S + px;
    if (clip && cur[i] < 0) return;
    let v = t;
    if (typeof t === "function") v = t((px - OX) / K, (py - OY) / K, u, w);
    else if (typeof t !== "number") v = light(t[0], t[1], u, w);
    if (v === null || v === undefined) return;
    cur[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (cur !== base) {
      if (px < lx0) lx0 = px; if (px > lx1) lx1 = px;
      if (py < ly0) ly0 = py; if (py > ly1) ly1 = py;
    }
  }
  function ell(cx, cy, rx, ry, t, clip) {
    const X = DX(cx), Y = DY(cy), RX = Math.max(0.6, rx * K), RY = Math.max(0.6, ry * K);
    for (let y = lo(Math.ceil(Y - RY)), ye = hi(Math.floor(Y + RY)); y <= ye; y++) {
      const w = (y - Y) / RY, h = Math.sqrt(Math.max(0, 1 - w * w)) * RX;
      for (let x = lo(Math.ceil(X - h)), xe = hi(Math.floor(X + h)); x <= xe; x++) put(x, y, t, (x - X) / RX, w, clip);
    }
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    const q = p.map(v => {
      const X = DX(v[0]), Y = DY(v[1]);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
      return [X, Y];
    });
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    const xs = [];
    for (let y = lo(Math.ceil(b)), ye = hi(Math.floor(f)); y <= ye; y++) {
      xs.length = 0;
      const sy = y + 0.013;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const A = q[i], B = q[j];
        if ((A[1] > sy) !== (B[1] > sy)) xs.push((B[0] - A[0]) * (sy - A[1]) / (B[1] - A[1]) + A[0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k])), xe = hi(Math.floor(xs[k + 1])); x <= xe; x++) put(x, y, t, (x - mx) / hw * 0.7, (y - my) / hh * 0.7, clip);
      }
    }
  }
  // 太さが変化する曲がった筒
  function tube(pts, r0, r1, t, clip) {
    const m = pts.length - 1;
    let a = S, b = S, e = 0, f = 0;
    for (let k = 0; k < m; k++) {
      const px = DX(pts[k][0]), py = DY(pts[k][1]), dx = DX(pts[k + 1][0]) - px, dy = DY(pts[k + 1][1]) - py;
      const L = dx * dx + dy * dy || 1;
      const R = (Math.max(r0 + (r1 - r0) * k / m, r0 + (r1 - r0) * (k + 1) / m)) * K + 1;
      const xa = lo(Math.floor(Math.min(px, px + dx) - R)), xb = hi(Math.ceil(Math.max(px, px + dx) + R));
      const ya = lo(Math.floor(Math.min(py, py + dy) - R)), yb = hi(Math.ceil(Math.max(py, py + dy) + R));
      if (xa < a) a = xa; if (xb > e) e = xb; if (ya < b) b = ya; if (yb > f) f = yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          let s = ((x - px) * dx + (y - py) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = Math.max(0.7, (r0 + (r1 - r0) * (k + s) / m) * K);
          const ux = (x - px - s * dx) / r, uy = (y - py - s * dy) / r, d = ux * ux + uy * uy;
          const i = y * S + x;
          if (d < best[i]) { best[i] = d; bu[i] = ux; bw[i] = uy; }
        }
      }
    }
    for (let y = b; y <= f; y++) {
      for (let x = a; x <= e; x++) {
        const i = y * S + x;
        if (best[i] <= 1.04) put(x, y, t, bu[i], bw[i], clip);
        best[i] = 9;
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, t, clip) { tube([[x0, y0], [x1, y1]], r0, r1, t, clip); }
  // 線（w は画面上の太さ px）
  function line(x0, y0, x1, y1, t, w = 2, clip) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    const r = (w - 1) / 2, m = Math.ceil(r);
    for (let k = 0; k <= n; k++) {
      const cx = Math.round(ax + (bx - ax) * k / n), cy = Math.round(ay + (by - ay) * k / n);
      for (let j = -m; j <= m; j++) {
        for (let i = -m; i <= m; i++) {
          if (w === 2) { if (i < 0 || j < 0) continue; } else if (i * i + j * j > r * r + 0.3) continue;
          const x = cx + i, y = cy + j;
          if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) put(x, y, t, 0, 0, clip);
        }
      }
    }
  }
  function path(pts, t, w, clip) { for (let k = 0; k + 1 < pts.length; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], t, w, clip); }
  function dot(x, y, r, t, clip) { ell(x, y, r / K, r / K, t, clip); }
  function bez(a, b, c, d, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return o;
  }
  // 重ねる部品。下の絵との境目に黒い輪郭を引く
  function stamp(edge, all) {
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        base[i] = layer[i];
        if (!edge || (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let h = -2; h <= 2; h++) {
            if (h * h + j * j > 5) continue;
            const q = i + j * S + h;
            if (layer[q] < 0 && (all || base[q] >= 0)) base[q] = 0;
          }
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) layer[y * S + x] = -1;
  }
  function draw1(fn, edge, all) {
    cur = layer; lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
    fn();
    cur = base;
    stamp(edge, all);
  }
  function part(fn, edge = true) { draw1(fn, edge, false); }
  // 全体の輪郭の後に載せるもの（湯気・粒・きらめき）
  function fx(fn) { post.push(fn); }
  function spark(x, y, r) {
    fx(() => {
      const u = 1 / K;
      poly([[x, y - r * u], [x + 1.6 * u, y - 1.6 * u], [x + r * u, y], [x + 1.6 * u, y + 1.6 * u], [x, y + r * u], [x - 1.6 * u, y + 1.6 * u], [x - r * u, y], [x - 1.6 * u, y - 1.6 * u]], 1);
      line(x, y - (r - 1) * u, x, y + (r - 1) * u, 1, 1);
      line(x - (r - 1) * u, y, x + (r - 1) * u, y, 1, 1);
    });
  }
  function bit(x, y, r = 2, t = 1) { fx(() => dot(x, y, r, t)); }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    const pts = [];
    for (let k = 0; k < len; k++) pts.push([x + Math.sin(k * 0.7 + a * TAU) * 1.4, by - k]);
    fx(() => tube(pts, 0.45, 0.9, a > 0.6 ? (px, py) => ((Math.round(DX(px)) + Math.round(DY(py))) & 1 ? 0.3 : 1) : 1));
  }
  function eye(x, y, shut, r = 1.6) {
    if (shut) { line(x - r, y, x, y + 0.6, 0, 2); line(x, y + 0.6, x + r, y, 0, 2); return; }
    ell(x, y, r + 0.8, r * 1.15 + 0.8, 1);
    ell(x, y, r, r * 1.15, 0);
    dot(x - r * 0.35, y - r * 0.4, Math.max(1.2, r * K * 0.3), 1);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function render() {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (base[i] < 0 || (base[i - 1] >= 0 && base[i + 1] >= 0 && base[i - S] >= 0 && base[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let h = -2; h <= 2; h++) {
            const q = i + j * S + h;
            if (h * h + j * j <= 5 && base[q] < 0) layer[q] = 0;
          }
        }
      }
    }
    for (let i = 0; i < base.length; i++) if (layer[i] >= 0) { base[i] = 0; layer[i] = -1; }
    for (const fn of post) draw1(fn, true, true);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = base[i];
        out[i] = v < 0 ? 0 : v > 0.93 || (v >= 0.07 && v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5) ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

view(0.98, 34, 35);
function scene(f, p) {
  const spin = p * 2;
  const bob = Math.sin(spin) * 0.6;
  const sway = Math.sin(spin);
  const hand = [44 + Math.cos(spin) * 2, 18 + Math.sin(spin)];
  const balls = [0, 1, 2].map(i => {
    const a = spin + i * TAU / 3;
    return { x: 34 + Math.cos(a) * 23, y: 10.5 + Math.sin(a) * 3.5, front: Math.sin(a) > 0, a };
  });
  // 三つ玉の投げ縄
  function bola(b) {
    const pts = bez(hand, [hand[0] + (b.x - hand[0]) * 0.3, hand[1] - 7], [b.x + (hand[0] - b.x) * 0.3, b.y - 2], [b.x, b.y], 14);
    const layerOn = b.front ? fx : part;
    layerOn(() => path(pts, 0.85, 1));
    layerOn(() => {
      ell(b.x, b.y, 3.4, 3.4, [0.05, 0.7]);
      dot(b.x - 1.1, b.y - 1.1, 2.2, 1);
    });
    for (let k = 1; k < 3; k++) {
      const a = b.a - k * 0.14;
      bit(34 + Math.cos(a) * 27, 10.5 + Math.sin(a) * 4.8, k < 2 ? 1.6 : 1);
    }
  }
  balls.filter(b => !b.front).forEach(bola);
  // ブーツ
  part(() => {
    for (const x of [27, 41]) { cap(x, 51, x, 59, 3.2, 3, [0.05, 0.5]); cap(x, 60, x + (x < 34 ? -4 : 4), 60, 2.2, 2, [0.05, 0.45]); line(x - 3, 55, x + 3, 55, 0.95, 2, true); }
  });
  // 太いズボン
  part(() => {
    poly([[23, 43], [45, 43], [48, 50], [44, 55], [36, 54], [34, 48], [32, 54], [24, 55], [20, 50]], [0.45, 0.95]);
    for (const [a, b, c, d] of [[25, 45, 23, 52], [43, 45, 45, 52], [34, 44, 34, 48], [30, 47, 27, 54], [38, 47, 41, 54]]) line(a, b, c, d, 0.1, 1, true);
  });
  // 上着
  part(() => {
    poly([[23, 31 + bob], [45, 31 + bob], [44, 44], [24, 44]], [0.08, 0.45]);
    poly([[30, 31 + bob], [38, 31 + bob], [34, 41]], 1);
    for (const x of [26, 42]) line(x, 33, x, 40, 0.8, 1, true);
  });
  // 幅広の革帯と銀貨
  part(() => {
    poly([[23, 41], [46, 41], [46, 46], [23, 46]], 0.2);
    line(23, 41.5, 46, 41.5, 0.9, 1, true);
    for (let x = 26; x < 44; x += 4) dot(x, 43.8, 3, 1, true);
    ell(34, 43.5, 3.5, 3, [0.6, 1]); dot(34, 43.5, 2, 0);
  });
  // 左腕（腰）と右腕（振り上げ）
  part(() => { tube([[25, 33 + bob], [15, 39], [22, 43]], 3.4, 2.6, [0.1, 0.55]); });
  part(() => { ell(23, 43, 2.8, 2.8, [0.65, 1]); });
  part(() => { tube([[43, 33 + bob], [51, 29], [hand[0], hand[1] + 3]], 3.6, 2.6, [0.1, 0.55]); });
  // 顔
  part(() => {
    ell(24.5, 26 + bob, 2, 3, 0.2); ell(43.5, 26 + bob, 2, 3, 0.2);
    ell(34, 25 + bob, 10, 8.5, [0.75, 1]);
  });
  for (const x of [29.5, 38.5]) {
    eye(x, 25 + bob, f % 48 > 44, 1.4);
    line(x - 2, 22 + bob, x + 1.5, 21.8 + bob, 0, 3);
  }
  tube([[29, 30 + bob], [33, 28.3 + bob], [35, 28.3 + bob], [39, 30 + bob]], 1.3, 1.3, 0.05);
  line(32, 31.3 + bob, 36, 31.3 + bob, 0, 2);
  // 首巻き
  part(() => {
    poly([[26, 32 + bob], [42, 32 + bob], [39, 35 + bob], [34, 38 + bob], [29, 35 + bob]], [0.25, 0.65]);
    poly([[33, 36 + bob], [30 + sway, 43 + bob], [34 + sway, 42 + bob], [37, 37 + bob]], [0.2, 0.6]);
    for (const [x, y] of [[30, 33.5], [34, 34.5], [38, 33.5], [33, 39]]) dot(x, y + bob, 2, 1, true);
  });
  // 平たい帽子
  part(() => { ell(34, 19 + bob, 16, 3.5, [0.02, 0.45]); line(21, 18.5 + bob, 34, 16.8 + bob, 0.85, 1, true); });
  part(() => {
    poly([[26, 18 + bob], [27, 11 + bob], [41, 11 + bob], [42, 18 + bob]], [0.02, 0.45]);
    line(26, 16.6 + bob, 42, 16.6 + bob, 1, 4, true);
    for (let x = 28; x < 42; x += 3) dot(x, 16.6 + bob, 1.4, 0, true);
    line(29, 12.5 + bob, 29, 14.5 + bob, 0.9, 2, true);
  });
  balls.filter(b => b.front).forEach(bola);
  fx(() => ell(hand[0], hand[1] + 1, 2.8, 2.8, [0.65, 1]));
  // 草
  part(() => { for (const x of [10, 56]) { poly([[x - 4, 62], [x - 3, 56], [x - 1, 60], [x, 54 + (x > 34 ? 1 : 0)], [x + 2, 60], [x + 4, 57], [x + 4, 62]], [0.25, 0.8]); line(x, 56, x + 0.5, 61, 1, 1, true); } });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return gaucho_rider_mono;
},
function(){
const ice_sculptor_mono = (() => {
  // 氷の彫刻家　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), layer = new Float32Array(S * S).fill(-1);
  const best = new Float32Array(S * S).fill(9), bu = new Float32Array(S * S), bw = new Float32Array(S * S);
  let cur = base, K = S / 68, OX = 0, OY = 0;
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  const post = [];
  // 設計座標は 68 マス。中心と倍率を指定して画面へ写す
  function view(z, cx, cy) { K = S / 68 * z; OX = S / 2 - cx * K; OY = S / 2 - cy * K; }
  const DX = x => OX + x * K, DY = y => OY + y * K;
  const lo = v => (v < 3 ? 3 : v), hi = v => (v > S - 4 ? S - 4 : v);
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function light(a, b, u, w) {
    const d = u * u + w * w;
    return a + (b - a) * cl((-0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0) + 0.55) / 1.5);
  }
  // t: 数値=均一な濃さ / [暗,明]=立体陰影 / 関数=模様
  function put(px, py, t, u, w, clip) {
    const i = py * S + px;
    if (clip && cur[i] < 0) return;
    let v = t;
    if (typeof t === "function") v = t((px - OX) / K, (py - OY) / K, u, w);
    else if (typeof t !== "number") v = light(t[0], t[1], u, w);
    if (v === null || v === undefined) return;
    cur[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (cur !== base) {
      if (px < lx0) lx0 = px; if (px > lx1) lx1 = px;
      if (py < ly0) ly0 = py; if (py > ly1) ly1 = py;
    }
  }
  function ell(cx, cy, rx, ry, t, clip) {
    const X = DX(cx), Y = DY(cy), RX = Math.max(0.6, rx * K), RY = Math.max(0.6, ry * K);
    for (let y = lo(Math.ceil(Y - RY)), ye = hi(Math.floor(Y + RY)); y <= ye; y++) {
      const w = (y - Y) / RY, h = Math.sqrt(Math.max(0, 1 - w * w)) * RX;
      for (let x = lo(Math.ceil(X - h)), xe = hi(Math.floor(X + h)); x <= xe; x++) put(x, y, t, (x - X) / RX, w, clip);
    }
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    const q = p.map(v => {
      const X = DX(v[0]), Y = DY(v[1]);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
      return [X, Y];
    });
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    const xs = [];
    for (let y = lo(Math.ceil(b)), ye = hi(Math.floor(f)); y <= ye; y++) {
      xs.length = 0;
      const sy = y + 0.013;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const A = q[i], B = q[j];
        if ((A[1] > sy) !== (B[1] > sy)) xs.push((B[0] - A[0]) * (sy - A[1]) / (B[1] - A[1]) + A[0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k])), xe = hi(Math.floor(xs[k + 1])); x <= xe; x++) put(x, y, t, (x - mx) / hw * 0.7, (y - my) / hh * 0.7, clip);
      }
    }
  }
  // 太さが変化する曲がった筒
  function tube(pts, r0, r1, t, clip) {
    const m = pts.length - 1;
    let a = S, b = S, e = 0, f = 0;
    for (let k = 0; k < m; k++) {
      const px = DX(pts[k][0]), py = DY(pts[k][1]), dx = DX(pts[k + 1][0]) - px, dy = DY(pts[k + 1][1]) - py;
      const L = dx * dx + dy * dy || 1;
      const R = (Math.max(r0 + (r1 - r0) * k / m, r0 + (r1 - r0) * (k + 1) / m)) * K + 1;
      const xa = lo(Math.floor(Math.min(px, px + dx) - R)), xb = hi(Math.ceil(Math.max(px, px + dx) + R));
      const ya = lo(Math.floor(Math.min(py, py + dy) - R)), yb = hi(Math.ceil(Math.max(py, py + dy) + R));
      if (xa < a) a = xa; if (xb > e) e = xb; if (ya < b) b = ya; if (yb > f) f = yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          let s = ((x - px) * dx + (y - py) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = Math.max(0.7, (r0 + (r1 - r0) * (k + s) / m) * K);
          const ux = (x - px - s * dx) / r, uy = (y - py - s * dy) / r, d = ux * ux + uy * uy;
          const i = y * S + x;
          if (d < best[i]) { best[i] = d; bu[i] = ux; bw[i] = uy; }
        }
      }
    }
    for (let y = b; y <= f; y++) {
      for (let x = a; x <= e; x++) {
        const i = y * S + x;
        if (best[i] <= 1.04) put(x, y, t, bu[i], bw[i], clip);
        best[i] = 9;
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, t, clip) { tube([[x0, y0], [x1, y1]], r0, r1, t, clip); }
  // 線（w は画面上の太さ px）
  function line(x0, y0, x1, y1, t, w = 2, clip) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    const r = (w - 1) / 2, m = Math.ceil(r);
    for (let k = 0; k <= n; k++) {
      const cx = Math.round(ax + (bx - ax) * k / n), cy = Math.round(ay + (by - ay) * k / n);
      for (let j = -m; j <= m; j++) {
        for (let i = -m; i <= m; i++) {
          if (w === 2) { if (i < 0 || j < 0) continue; } else if (i * i + j * j > r * r + 0.3) continue;
          const x = cx + i, y = cy + j;
          if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) put(x, y, t, 0, 0, clip);
        }
      }
    }
  }
  function path(pts, t, w, clip) { for (let k = 0; k + 1 < pts.length; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], t, w, clip); }
  function dot(x, y, r, t, clip) { ell(x, y, r / K, r / K, t, clip); }
  function bez(a, b, c, d, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return o;
  }
  // 重ねる部品。下の絵との境目に黒い輪郭を引く
  function stamp(edge, all) {
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        base[i] = layer[i];
        if (!edge || (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let h = -2; h <= 2; h++) {
            if (h * h + j * j > 5) continue;
            const q = i + j * S + h;
            if (layer[q] < 0 && (all || base[q] >= 0)) base[q] = 0;
          }
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) layer[y * S + x] = -1;
  }
  function draw1(fn, edge, all) {
    cur = layer; lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
    fn();
    cur = base;
    stamp(edge, all);
  }
  function part(fn, edge = true) { draw1(fn, edge, false); }
  // 全体の輪郭の後に載せるもの（湯気・粒・きらめき）
  function fx(fn) { post.push(fn); }
  function spark(x, y, r) {
    fx(() => {
      const u = 1 / K;
      poly([[x, y - r * u], [x + 1.6 * u, y - 1.6 * u], [x + r * u, y], [x + 1.6 * u, y + 1.6 * u], [x, y + r * u], [x - 1.6 * u, y + 1.6 * u], [x - r * u, y], [x - 1.6 * u, y - 1.6 * u]], 1);
      line(x, y - (r - 1) * u, x, y + (r - 1) * u, 1, 1);
      line(x - (r - 1) * u, y, x + (r - 1) * u, y, 1, 1);
    });
  }
  function bit(x, y, r = 2, t = 1) { fx(() => dot(x, y, r, t)); }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    const pts = [];
    for (let k = 0; k < len; k++) pts.push([x + Math.sin(k * 0.7 + a * TAU) * 1.4, by - k]);
    fx(() => tube(pts, 0.45, 0.9, a > 0.6 ? (px, py) => ((Math.round(DX(px)) + Math.round(DY(py))) & 1 ? 0.3 : 1) : 1));
  }
  function eye(x, y, shut, r = 1.6) {
    if (shut) { line(x - r, y, x, y + 0.6, 0, 2); line(x, y + 0.6, x + r, y, 0, 2); return; }
    ell(x, y, r + 0.8, r * 1.15 + 0.8, 1);
    ell(x, y, r, r * 1.15, 0);
    dot(x - r * 0.35, y - r * 0.4, Math.max(1.2, r * K * 0.3), 1);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function render() {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (base[i] < 0 || (base[i - 1] >= 0 && base[i + 1] >= 0 && base[i - S] >= 0 && base[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let h = -2; h <= 2; h++) {
            const q = i + j * S + h;
            if (h * h + j * j <= 5 && base[q] < 0) layer[q] = 0;
          }
        }
      }
    }
    for (let i = 0; i < base.length; i++) if (layer[i] >= 0) { base[i] = 0; layer[i] = -1; }
    for (const fn of post) draw1(fn, true, true);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = base[i];
        out[i] = v < 0 ? 0 : v > 0.93 || (v >= 0.07 && v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5) ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

view(0.99, 34, 35);
function scene(f, p) {
  const t = f % 12;
  const wind = t < 7 ? t / 7 : t < 9 ? 1 - (t - 6) / 2 : 0;
  const hit = t === 8 || t === 9;
  const bob = hit ? 1 : 0;
  const ice = [0.66, 1];
  // 氷の台
  part(() => {
    poly([[33, 48], [61, 48], [59, 61], [35, 61]], [0.45, 0.9]);
    poly([[33, 47], [62, 47], [62, 50], [33, 50]], 1);
    line(38, 51, 43, 58, 1, 3, true); line(41.5, 51, 44.5, 55, 1, 1, true); line(53, 52, 56, 59, 0.15, 1, true);
    line(33, 50.3, 62, 50.3, 0, 1, true);
  });
  // 白鳥の氷像
  part(() => { poly([[50, 36], [56, 26], [62, 27], [59, 33], [62, 36], [57, 40]], ice); line(52, 35, 58, 28, 0.25, 1, true); });
  part(() => { ell(48, 40, 12, 8, ice); });
  part(() => {
    const neck = bez([41, 39], [33, 30], [50, 24], [46, 15], 14);
    tube(neck, 4, 2.6, ice);
    ell(44.5, 14, 4, 3.6, ice);
    path(neck.slice(2, 12).map(q => [q[0] + 1.6, q[1]]), 0.35, 1, true);
  });
  part(() => { poly([[42, 13], [35, 17], [42, 18]], 0.4); });
  dot(44.5, 13.5, 2.6, 0);
  part(() => {
    poly([[45, 37], [52, 31], [60, 30], [58, 35], [60, 37], [56, 39], [57, 42], [50, 44], [45, 42]], [0.8, 1]);
    line(48, 38, 58, 32, 0.2, 1, true); line(49, 41, 57, 37, 0.2, 1, true); line(47, 36, 52, 32, 1, 2, true);
  });
  // 脚と長靴
  part(() => {
    cap(12, 47, 10, 57, 4, 3, [0.05, 0.4]); cap(22, 47, 25, 57, 4, 3, [0.05, 0.4]);
    cap(10, 58, 8, 60, 3, 2.4, [0.1, 0.5]); cap(8, 60, 7, 60, 2.2, 2.2, 0.2); cap(25, 58, 28, 60, 3, 2.4, [0.1, 0.5]);
    line(7, 55.5, 13, 56.5, 0.95, 3, true); line(22, 56.5, 28, 55.5, 0.95, 3, true);
  });
  // 木槌を振る奥の腕
  const mx = 13 - wind * 6, my = 34 - wind * 15;
  part(() => {
    cap(mx + 2, my, mx + 8, my - 3, 1.3, 1.3, 0.8);
    poly([[mx + 5, my - 9], [mx + 11, my - 7], [mx + 9, my + 1], [mx + 3, my - 1]], [0.3, 0.8]);
    line(mx + 5.5, my - 7, mx + 9.5, my - 5.8, 0.05, 1, true);
  });
  part(() => { tube([[13, 34 + bob], [7 + wind * 2, 40 - wind * 6], [mx + 2, my + 1]], 4, 3, [0.12, 0.55]); });
  part(() => { ell(mx + 2, my, 3.2, 3.2, [0.05, 0.45]); });
  // 防寒着
  part(() => {
    poly([[11, 31 + bob], [25, 31 + bob], [29, 48], [8, 48]], [0.18, 0.68]);
    line(18, 32 + bob, 18, 47, 0, 2, true); line(19.2, 32 + bob, 19.2, 47, 1, 1, true);
    poly([[8, 45.5], [30, 45.5], [30, 48.5], [8, 48.5]], (x, y) => (rnd(x * 3, y * 3) > 0.7 ? 0.5 : 1), true);
    line(10, 40, 15, 40, 0, 2, true); line(22, 40, 27, 40, 0, 2, true);
  });
  // 毛皮つきフード
  const y = bob;
  part(() => { ell(19, 21 + y, 12, 12, [0.15, 0.65]); });
  part(() => {
    ell(21, 22 + y, 9.5, 9.5, (x, yy) => (rnd(x * 2.2, yy * 2.2) > 0.75 ? 0.35 : 1));
    for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; line(21 + Math.cos(a) * 9, 22 + y + Math.sin(a) * 9, 21 + Math.cos(a) * 10.8, 22 + y + Math.sin(a) * 10.8, k % 2 ? 1 : 0.6, 2); }
  });
  part(() => { ell(22, 23 + y, 7, 7, [0.75, 1]); });
  for (const x of [21, 26.5]) {
    eye(x, 23 + y, f % 48 > 44, 1.2);
    line(x - 1.6, 20 + y, x + 1.6, 20.6 + y, 0, 2);
  }
  ell(18, 26.3 + y, 1.5, 1, 0.5); ell(28.3, 26.3 + y, 1, 0.9, 0.5);
  line(23, 28 + y, 26, 28 + y, 0, 2);
  // のみと手前の腕
  const push = hit ? 2 : 0;
  part(() => { cap(28 + push, 36, 39 + push, 39, 1.2, 1.2, [0.5, 1]); cap(28 + push, 36, 32 + push, 37, 1.9, 1.9, 0.3); });
  part(() => { tube([[22, 34 + bob], [24, 43], [30 + push, 37]], 4, 3, [0.25, 0.8]); });
  part(() => { ell(31 + push, 37, 3.4, 3.4, [0.05, 0.45]); });
  // 散る氷片
  if (t >= 8) {
    const d = t - 7;
    for (const [vx, vy] of [[-1.5, -3], [0.5, -3.6], [2, -2], [-0.5, 2], [1.5, 1.6], [-2.6, -0.8]]) {
      const x = 38 + vx * d * 1.6, yy = 39 + vy * d + d * d * 0.35;
      fx(() => poly([[x, yy - 1.6], [x + 1.6, yy], [x, yy + 1.6], [x - 1.2, yy]], 1));
    }
    if (hit) spark(38, 39, t === 8 ? 10 : 6);
  }
  const s = [[54, 20], [58, 44], [33, 12], [56, 12]][Math.floor(f / 12)];
  if (t < 6) spark(s[0], s[1], t < 3 ? 7 : 4);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return ice_sculptor_mono;
},
function(){
const astronomer_scholar_mono = (() => {
  // 天文学者　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), layer = new Float32Array(S * S).fill(-1);
  const best = new Float32Array(S * S).fill(9), bu = new Float32Array(S * S), bw = new Float32Array(S * S);
  let cur = base, K = S / 68, OX = 0, OY = 0;
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  const post = [];
  // 設計座標は 68 マス。中心と倍率を指定して画面へ写す
  function view(z, cx, cy) { K = S / 68 * z; OX = S / 2 - cx * K; OY = S / 2 - cy * K; }
  const DX = x => OX + x * K, DY = y => OY + y * K;
  const lo = v => (v < 3 ? 3 : v), hi = v => (v > S - 4 ? S - 4 : v);
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function light(a, b, u, w) {
    const d = u * u + w * w;
    return a + (b - a) * cl((-0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0) + 0.55) / 1.5);
  }
  // t: 数値=均一な濃さ / [暗,明]=立体陰影 / 関数=模様
  function put(px, py, t, u, w, clip) {
    const i = py * S + px;
    if (clip && cur[i] < 0) return;
    let v = t;
    if (typeof t === "function") v = t((px - OX) / K, (py - OY) / K, u, w);
    else if (typeof t !== "number") v = light(t[0], t[1], u, w);
    if (v === null || v === undefined) return;
    cur[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (cur !== base) {
      if (px < lx0) lx0 = px; if (px > lx1) lx1 = px;
      if (py < ly0) ly0 = py; if (py > ly1) ly1 = py;
    }
  }
  function ell(cx, cy, rx, ry, t, clip) {
    const X = DX(cx), Y = DY(cy), RX = Math.max(0.6, rx * K), RY = Math.max(0.6, ry * K);
    for (let y = lo(Math.ceil(Y - RY)), ye = hi(Math.floor(Y + RY)); y <= ye; y++) {
      const w = (y - Y) / RY, h = Math.sqrt(Math.max(0, 1 - w * w)) * RX;
      for (let x = lo(Math.ceil(X - h)), xe = hi(Math.floor(X + h)); x <= xe; x++) put(x, y, t, (x - X) / RX, w, clip);
    }
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    const q = p.map(v => {
      const X = DX(v[0]), Y = DY(v[1]);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
      return [X, Y];
    });
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    const xs = [];
    for (let y = lo(Math.ceil(b)), ye = hi(Math.floor(f)); y <= ye; y++) {
      xs.length = 0;
      const sy = y + 0.013;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const A = q[i], B = q[j];
        if ((A[1] > sy) !== (B[1] > sy)) xs.push((B[0] - A[0]) * (sy - A[1]) / (B[1] - A[1]) + A[0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k])), xe = hi(Math.floor(xs[k + 1])); x <= xe; x++) put(x, y, t, (x - mx) / hw * 0.7, (y - my) / hh * 0.7, clip);
      }
    }
  }
  // 太さが変化する曲がった筒
  function tube(pts, r0, r1, t, clip) {
    const m = pts.length - 1;
    let a = S, b = S, e = 0, f = 0;
    for (let k = 0; k < m; k++) {
      const px = DX(pts[k][0]), py = DY(pts[k][1]), dx = DX(pts[k + 1][0]) - px, dy = DY(pts[k + 1][1]) - py;
      const L = dx * dx + dy * dy || 1;
      const R = (Math.max(r0 + (r1 - r0) * k / m, r0 + (r1 - r0) * (k + 1) / m)) * K + 1;
      const xa = lo(Math.floor(Math.min(px, px + dx) - R)), xb = hi(Math.ceil(Math.max(px, px + dx) + R));
      const ya = lo(Math.floor(Math.min(py, py + dy) - R)), yb = hi(Math.ceil(Math.max(py, py + dy) + R));
      if (xa < a) a = xa; if (xb > e) e = xb; if (ya < b) b = ya; if (yb > f) f = yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          let s = ((x - px) * dx + (y - py) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = Math.max(0.7, (r0 + (r1 - r0) * (k + s) / m) * K);
          const ux = (x - px - s * dx) / r, uy = (y - py - s * dy) / r, d = ux * ux + uy * uy;
          const i = y * S + x;
          if (d < best[i]) { best[i] = d; bu[i] = ux; bw[i] = uy; }
        }
      }
    }
    for (let y = b; y <= f; y++) {
      for (let x = a; x <= e; x++) {
        const i = y * S + x;
        if (best[i] <= 1.04) put(x, y, t, bu[i], bw[i], clip);
        best[i] = 9;
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, t, clip) { tube([[x0, y0], [x1, y1]], r0, r1, t, clip); }
  // 線（w は画面上の太さ px）
  function line(x0, y0, x1, y1, t, w = 2, clip) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    const r = (w - 1) / 2, m = Math.ceil(r);
    for (let k = 0; k <= n; k++) {
      const cx = Math.round(ax + (bx - ax) * k / n), cy = Math.round(ay + (by - ay) * k / n);
      for (let j = -m; j <= m; j++) {
        for (let i = -m; i <= m; i++) {
          if (w === 2) { if (i < 0 || j < 0) continue; } else if (i * i + j * j > r * r + 0.3) continue;
          const x = cx + i, y = cy + j;
          if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) put(x, y, t, 0, 0, clip);
        }
      }
    }
  }
  function path(pts, t, w, clip) { for (let k = 0; k + 1 < pts.length; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], t, w, clip); }
  function dot(x, y, r, t, clip) { ell(x, y, r / K, r / K, t, clip); }
  function bez(a, b, c, d, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return o;
  }
  // 重ねる部品。下の絵との境目に黒い輪郭を引く
  function stamp(edge, all) {
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        base[i] = layer[i];
        if (!edge || (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let h = -2; h <= 2; h++) {
            if (h * h + j * j > 5) continue;
            const q = i + j * S + h;
            if (layer[q] < 0 && (all || base[q] >= 0)) base[q] = 0;
          }
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) layer[y * S + x] = -1;
  }
  function draw1(fn, edge, all) {
    cur = layer; lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
    fn();
    cur = base;
    stamp(edge, all);
  }
  function part(fn, edge = true) { draw1(fn, edge, false); }
  // 全体の輪郭の後に載せるもの（湯気・粒・きらめき）
  function fx(fn) { post.push(fn); }
  function spark(x, y, r) {
    fx(() => {
      const u = 1 / K;
      poly([[x, y - r * u], [x + 1.6 * u, y - 1.6 * u], [x + r * u, y], [x + 1.6 * u, y + 1.6 * u], [x, y + r * u], [x - 1.6 * u, y + 1.6 * u], [x - r * u, y], [x - 1.6 * u, y - 1.6 * u]], 1);
      line(x, y - (r - 1) * u, x, y + (r - 1) * u, 1, 1);
      line(x - (r - 1) * u, y, x + (r - 1) * u, y, 1, 1);
    });
  }
  function bit(x, y, r = 2, t = 1) { fx(() => dot(x, y, r, t)); }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    const pts = [];
    for (let k = 0; k < len; k++) pts.push([x + Math.sin(k * 0.7 + a * TAU) * 1.4, by - k]);
    fx(() => tube(pts, 0.45, 0.9, a > 0.6 ? (px, py) => ((Math.round(DX(px)) + Math.round(DY(py))) & 1 ? 0.3 : 1) : 1));
  }
  function eye(x, y, shut, r = 1.6) {
    if (shut) { line(x - r, y, x, y + 0.6, 0, 2); line(x, y + 0.6, x + r, y, 0, 2); return; }
    ell(x, y, r + 0.8, r * 1.15 + 0.8, 1);
    ell(x, y, r, r * 1.15, 0);
    dot(x - r * 0.35, y - r * 0.4, Math.max(1.2, r * K * 0.3), 1);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function render() {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (base[i] < 0 || (base[i - 1] >= 0 && base[i + 1] >= 0 && base[i - S] >= 0 && base[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let h = -2; h <= 2; h++) {
            const q = i + j * S + h;
            if (h * h + j * j <= 5 && base[q] < 0) layer[q] = 0;
          }
        }
      }
    }
    for (let i = 0; i < base.length; i++) if (layer[i] >= 0) { base[i] = 0; layer[i] = -1; }
    for (const fn of post) draw1(fn, true, true);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = base[i];
        out[i] = v < 0 ? 0 : v > 0.93 || (v >= 0.07 && v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5) ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

view(0.97, 34, 35);
function scene(f, p) {
  const sway = Math.sin(p * 2) * 1.5;
  const bob = f % 24 < 12 ? 0 : 1;
  const star = (x, y) => {
    line(x - 1.6, y, x + 1.6, y, 1, 2, true); line(x, y - 1.6, x, y + 1.6, 1, 2, true);
  };
  // 巡る星と惑星
  const orbit = [[0, "planet"], [TAU * 0.25, "star"], [TAU * 0.5, "moon"], [TAU * 0.75, "star"]].map(([o, type]) => {
    const a = p + o;
    return { x: 32 + Math.cos(a) * 21, y: 14 + Math.sin(a) * 6, front: Math.sin(a) > 0, type };
  });
  function body(o) {
    if (o.type === "star") {
      fx(() => { poly([[o.x, o.y - 4.5], [o.x + 1.4, o.y - 1.2], [o.x + 4.5, o.y], [o.x + 1.4, o.y + 1.4], [o.x, o.y + 4.5], [o.x - 1.4, o.y + 1.4], [o.x - 4.5, o.y], [o.x - 1.4, o.y - 1.2]], 1); dot(o.x, o.y, 1.6, 0.4); });
    } else if (o.type === "planet") {
      fx(() => { ell(o.x, o.y, 4, 4, [0.15, 0.9]); line(o.x - 3, o.y + 1.4, o.x + 3, o.y + 0.6, 0.05, 1, true); });
      fx(() => path([[o.x - 5.5, o.y + 2], [o.x - 3, o.y + 2], [o.x + 3, o.y - 0.6], [o.x + 5.5, o.y - 2]], 1, 2));
    } else {
      fx(() => { ell(o.x, o.y, 3.6, 3.6, [0.65, 1]); ell(o.x + 1, o.y, 1.1, 1.1, 0.35); dot(o.x - 1, o.y + 1.4, 1.8, 0.2); });
    }
  }
  // 軌道の点線
  for (let k = 0; k < 40; k += 2) { const a = k / 40 * TAU; bit(32 + Math.cos(a) * 21, 14 + Math.sin(a) * 6, 1, 0.8); }
  // 靴
  part(() => { ell(24, 60, 4.5, 2.2, [0.1, 0.6]); ell(39, 60, 4.5, 2.2, [0.1, 0.6]); });
  // 星柄の長衣
  part(() => {
    poly([[23, 34 + bob], [39, 34 + bob], [44, 46], [47 + sway, 59], [38 + sway, 61], [31 + sway, 58], [23 + sway, 61], [15 + sway, 59], [18, 46]], [0.02, 0.36]);
    line(31, 36, 31 + sway, 57, 0.95, 2, true);
    path([[16 + sway, 57.5], [23 + sway, 59.5], [31 + sway, 56.5], [38 + sway, 59.5], [46 + sway, 57.5]], 0.8, 1, true);
    star(23, 51); star(39 + sway, 52); star(25 + sway, 55.5); star(39, 41); star(19, 55);
    line(22, 46.5, 41, 46.5, 0.85, 3, true);
  });
  // 奥の腕
  part(() => { tube([[25, 37 + bob], [31, 45], [44, 35]], 3.6, 3, [0.1, 0.45]); });
  // 顔
  const y = bob;
  part(() => { ell(29, 26 + y, 11, 10, [0.75, 1]); });
  // 白髪と髭
  part(() => {
    ell(20, 27 + y, 4, 7, [0.6, 1]);
    poly([[24, 33 + y], [36, 32 + y], [34, 40 + y], [30, 43 + y], [26, 39 + y]], [0.75, 1]);
    path([[27, 34 + y], [30, 40 + y]], 0.25, 1, true); path([[33, 34 + y], [31, 38 + y]], 0.25, 1, true);
    path([[19, 23 + y], [18, 31 + y]], 0.25, 1, true);
  });
  // 丸眼鏡
  for (const x of [28, 37.5]) {
    part(() => { ell(x, 26 + y, 3.9, 3.9, 0.15); ell(x, 26 + y, 3.2, 3.2, 1); });
    if (f % 48 > 44) line(x - 1.4, 26 + y, x + 1.4, 26 + y, 0, 2);
    else { ell(x + 0.3, 26.2 + y, 1.1, 1.5, 0); dot(x - 0.2, 25.4 + y, 1.2, 1); }
  }
  line(32, 26 + y, 33.5, 26 + y, 0, 2);
  path([[30.5, 34 + y], [33.5, 34.5 + y], [36, 33 + y]], 0.1, 2);
  // とんがり帽子
  part(() => {
    ell(29, 19 + y, 14, 3, [0.05, 0.45]);
    poly([[19, 19 + y], [24, 10 + y], [21 - sway, 4 + y], [31, 8 + y], [39, 19 + y]], [0.02, 0.42]);
    line(19, 18 + y, 39, 18 + y, 0.95, 3, true);
    star(29, 13 + y); star(24, 14.5 + y);
  });
  // 真鍮の望遠筒
  part(() => { cap(40, 27 + y, 49, 23, 2.4, 2.8, [0.35, 1]); });
  part(() => {
    cap(49, 23, 57, 19, 3.4, 3.8, [0.3, 1]);
    line(48, 20, 51, 26, 0.05, 2, true); line(54.5, 16.5, 57.5, 23, 0.05, 1, true);
    line(50, 21, 55, 18.5, 1, 2, true);
    ell(57.5, 19, 1.6, 3, 0.1); dot(57.2, 18, 1.4, 1);
  });
  part(() => { tube([[38, 39 + bob], [46, 38], [47, 28]], 3.6, 2.8, [0.05, 0.42]); line(44, 29.5, 50, 29.5, 0.95, 3, true); });
  part(() => { ell(47, 26, 3, 3, [0.7, 1]); });
  orbit.forEach(body);
  if (f % 16 < 8) spark(f % 48 < 16 ? 60 : f % 48 < 32 ? 9 : 54, f % 48 < 16 ? 32 : f % 48 < 32 ? 38 : 44, f % 16 < 4 ? 7 : 4);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return astronomer_scholar_mono;
},
function(){
const tsuchinoko_mono = (() => {
  // ツチノコ　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), layer = new Float32Array(S * S).fill(-1);
  const best = new Float32Array(S * S).fill(9), bu = new Float32Array(S * S), bw = new Float32Array(S * S);
  let cur = base, K = S / 68, OX = 0, OY = 0;
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  const post = [];
  // 設計座標は 68 マス。中心と倍率を指定して画面へ写す
  function view(z, cx, cy) { K = S / 68 * z; OX = S / 2 - cx * K; OY = S / 2 - cy * K; }
  const DX = x => OX + x * K, DY = y => OY + y * K;
  const lo = v => (v < 3 ? 3 : v), hi = v => (v > S - 4 ? S - 4 : v);
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function light(a, b, u, w) {
    const d = u * u + w * w;
    return a + (b - a) * cl((-0.45 * u - 0.55 * w + 0.7 * Math.sqrt(d < 1 ? 1 - d : 0) + 0.55) / 1.5);
  }
  // t: 数値=均一な濃さ / [暗,明]=立体陰影 / 関数=模様
  function put(px, py, t, u, w, clip) {
    const i = py * S + px;
    if (clip && cur[i] < 0) return;
    let v = t;
    if (typeof t === "function") v = t((px - OX) / K, (py - OY) / K, u, w);
    else if (typeof t !== "number") v = light(t[0], t[1], u, w);
    if (v === null || v === undefined) return;
    cur[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (cur !== base) {
      if (px < lx0) lx0 = px; if (px > lx1) lx1 = px;
      if (py < ly0) ly0 = py; if (py > ly1) ly1 = py;
    }
  }
  function ell(cx, cy, rx, ry, t, clip) {
    const X = DX(cx), Y = DY(cy), RX = Math.max(0.6, rx * K), RY = Math.max(0.6, ry * K);
    for (let y = lo(Math.ceil(Y - RY)), ye = hi(Math.floor(Y + RY)); y <= ye; y++) {
      const w = (y - Y) / RY, h = Math.sqrt(Math.max(0, 1 - w * w)) * RX;
      for (let x = lo(Math.ceil(X - h)), xe = hi(Math.floor(X + h)); x <= xe; x++) put(x, y, t, (x - X) / RX, w, clip);
    }
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    const q = p.map(v => {
      const X = DX(v[0]), Y = DY(v[1]);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
      return [X, Y];
    });
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    const xs = [];
    for (let y = lo(Math.ceil(b)), ye = hi(Math.floor(f)); y <= ye; y++) {
      xs.length = 0;
      const sy = y + 0.013;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const A = q[i], B = q[j];
        if ((A[1] > sy) !== (B[1] > sy)) xs.push((B[0] - A[0]) * (sy - A[1]) / (B[1] - A[1]) + A[0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k])), xe = hi(Math.floor(xs[k + 1])); x <= xe; x++) put(x, y, t, (x - mx) / hw * 0.7, (y - my) / hh * 0.7, clip);
      }
    }
  }
  // 太さが変化する曲がった筒
  function tube(pts, r0, r1, t, clip) {
    const m = pts.length - 1;
    let a = S, b = S, e = 0, f = 0;
    for (let k = 0; k < m; k++) {
      const px = DX(pts[k][0]), py = DY(pts[k][1]), dx = DX(pts[k + 1][0]) - px, dy = DY(pts[k + 1][1]) - py;
      const L = dx * dx + dy * dy || 1;
      const R = (Math.max(r0 + (r1 - r0) * k / m, r0 + (r1 - r0) * (k + 1) / m)) * K + 1;
      const xa = lo(Math.floor(Math.min(px, px + dx) - R)), xb = hi(Math.ceil(Math.max(px, px + dx) + R));
      const ya = lo(Math.floor(Math.min(py, py + dy) - R)), yb = hi(Math.ceil(Math.max(py, py + dy) + R));
      if (xa < a) a = xa; if (xb > e) e = xb; if (ya < b) b = ya; if (yb > f) f = yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          let s = ((x - px) * dx + (y - py) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = Math.max(0.7, (r0 + (r1 - r0) * (k + s) / m) * K);
          const ux = (x - px - s * dx) / r, uy = (y - py - s * dy) / r, d = ux * ux + uy * uy;
          const i = y * S + x;
          if (d < best[i]) { best[i] = d; bu[i] = ux; bw[i] = uy; }
        }
      }
    }
    for (let y = b; y <= f; y++) {
      for (let x = a; x <= e; x++) {
        const i = y * S + x;
        if (best[i] <= 1.04) put(x, y, t, bu[i], bw[i], clip);
        best[i] = 9;
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, t, clip) { tube([[x0, y0], [x1, y1]], r0, r1, t, clip); }
  // 線（w は画面上の太さ px）
  function line(x0, y0, x1, y1, t, w = 2, clip) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    const r = (w - 1) / 2, m = Math.ceil(r);
    for (let k = 0; k <= n; k++) {
      const cx = Math.round(ax + (bx - ax) * k / n), cy = Math.round(ay + (by - ay) * k / n);
      for (let j = -m; j <= m; j++) {
        for (let i = -m; i <= m; i++) {
          if (w === 2) { if (i < 0 || j < 0) continue; } else if (i * i + j * j > r * r + 0.3) continue;
          const x = cx + i, y = cy + j;
          if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) put(x, y, t, 0, 0, clip);
        }
      }
    }
  }
  function path(pts, t, w, clip) { for (let k = 0; k + 1 < pts.length; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], t, w, clip); }
  function dot(x, y, r, t, clip) { ell(x, y, r / K, r / K, t, clip); }
  function bez(a, b, c, d, n = 10) {
    const o = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      o.push([0, 1].map(i => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]));
    }
    return o;
  }
  // 重ねる部品。下の絵との境目に黒い輪郭を引く
  function stamp(edge, all) {
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        base[i] = layer[i];
        if (!edge || (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let h = -2; h <= 2; h++) {
            if (h * h + j * j > 5) continue;
            const q = i + j * S + h;
            if (layer[q] < 0 && (all || base[q] >= 0)) base[q] = 0;
          }
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) layer[y * S + x] = -1;
  }
  function draw1(fn, edge, all) {
    cur = layer; lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
    fn();
    cur = base;
    stamp(edge, all);
  }
  function part(fn, edge = true) { draw1(fn, edge, false); }
  // 全体の輪郭の後に載せるもの（湯気・粒・きらめき）
  function fx(fn) { post.push(fn); }
  function spark(x, y, r) {
    fx(() => {
      const u = 1 / K;
      poly([[x, y - r * u], [x + 1.6 * u, y - 1.6 * u], [x + r * u, y], [x + 1.6 * u, y + 1.6 * u], [x, y + r * u], [x - 1.6 * u, y + 1.6 * u], [x - r * u, y], [x - 1.6 * u, y - 1.6 * u]], 1);
      line(x, y - (r - 1) * u, x, y + (r - 1) * u, 1, 1);
      line(x - (r - 1) * u, y, x + (r - 1) * u, y, 1, 1);
    });
  }
  function bit(x, y, r = 2, t = 1) { fx(() => dot(x, y, r, t)); }
  function steam(x, y, f, off, rise = 12) {
    const a = ((f + off) % 24) / 24;
    const by = y - a * rise, len = a < 0.15 || a > 0.8 ? 4 : 8;
    const pts = [];
    for (let k = 0; k < len; k++) pts.push([x + Math.sin(k * 0.7 + a * TAU) * 1.4, by - k]);
    fx(() => tube(pts, 0.45, 0.9, a > 0.6 ? (px, py) => ((Math.round(DX(px)) + Math.round(DY(py))) & 1 ? 0.3 : 1) : 1));
  }
  function eye(x, y, shut, r = 1.6) {
    if (shut) { line(x - r, y, x, y + 0.6, 0, 2); line(x, y + 0.6, x + r, y, 0, 2); return; }
    ell(x, y, r + 0.8, r * 1.15 + 0.8, 1);
    ell(x, y, r, r * 1.15, 0);
    dot(x - r * 0.35, y - r * 0.4, Math.max(1.2, r * K * 0.3), 1);
  }
  function rnd(a, b) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function render() {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (base[i] < 0 || (base[i - 1] >= 0 && base[i + 1] >= 0 && base[i - S] >= 0 && base[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let h = -2; h <= 2; h++) {
            const q = i + j * S + h;
            if (h * h + j * j <= 5 && base[q] < 0) layer[q] = 0;
          }
        }
      }
    }
    for (let i = 0; i < base.length; i++) if (layer[i] >= 0) { base[i] = 0; layer[i] = -1; }
    for (const fn of post) draw1(fn, true, true);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = base[i];
        out[i] = v < 0 ? 0 : v > 0.93 || (v >= 0.07 && v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5) ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

view(0.98, 34, 37);
function scene(f, p) {
  const t = f % 24;
  const air = t >= 8 && t < 20 ? Math.sin((t - 8) / 12 * Math.PI) : 0;
  const h = air * 13;
  const sq = (t >= 5 && t < 8) || (t >= 20 && t < 22) ? 2 : 0;
  const wig = Math.sin(p * 4) * (air ? 1 : 2);
  const flick = t < 4 || (t >= 12 && t < 16);
  const Y = y => y - h;
  const skin = [0.22, 0.75];
  // 草
  part(() => {
    for (const [x, s] of [[8, 0], [34, 2], [57, 1]]) { poly([[x - 4, 62], [x - 3, 56 + s], [x - 1, 60], [x + 1, 54 + s], [x + 2, 60], [x + 5, 57 + s], [x + 4, 62]], [0.2, 0.8]); line(x + 1, 56 + s, x + 1.4, 61, 1, 1, true); }
    ell(20, 61, 2.5, 1.5, [0.4, 1]); ell(47, 61, 2, 1.4, [0.3, 0.8]);
  });
  // 短い尾
  part(() => { tube(bez([48, Y(48)], [56, Y(49)], [58, Y(44 + wig)], [62, Y(36 + wig * 2)], 12), 4, 1, skin); });
  // ふくれた胴
  part(() => {
    tube([[24, Y(42 + sq)], [36, Y(44 + wig * 0.6 + sq)], [49, Y(47 + sq * 0.5)]], 10 + sq * 0.5, 7, skin);
    ell(37, Y(44 + wig * 0.5 + sq), 15 + sq, 13 - sq, [0.25, 0.82]);
    for (const [x, y] of [[31, 34], [40, 33], [48, 39]]) ell(x, Y(y + wig * 0.4 + sq), 3.6, 3, [0.02, 0.25], true);
    for (let y = 36; y < 52; y += 3.6) for (let x = 26 + (Math.round(y / 3.6) % 2) * 2.2; x < 53; x += 4.4) {
      const yy = Y(y + wig * 0.4);
      path([[x, yy], [x + 1.2, yy + 1.2], [x + 2.4, yy]], 0.02, 1, true);
    }
  });
  // 蛇腹
  part(() => {
    tube([[24, Y(50 + sq)], [36, Y(54 + wig * 0.4)], [48, Y(52)]], 4, 2.5, [0.7, 1]);
    for (let x = 26; x < 49; x += 3.6) line(x, Y(48), x - 0.5, Y(59), 0.1, 1, true);
  });
  // 頭
  const hy = Y(34 + sq * 1.5 - (air ? 2 : 0) + wig * 0.4);
  part(() => {
    ell(19, hy, 13, 11 - sq * 0.5, [0.3, 0.88]);
    ell(19, hy + 6, 10, 5, [0.75, 1], true);
    ell(23, hy - 7, 3, 2, 0.08, true);
    ell(12, hy - 7.4, 2.4, 1.4, 0.1, true);
  });
  for (const x of [13, 24]) {
    if (t >= 8 && t < 18) {
      path([[x - 2.6, hy + 0.6], [x, hy - 2], [x + 2.6, hy + 0.6]], 1, 5);
      path([[x - 2.6, hy + 0.6], [x, hy - 2], [x + 2.6, hy + 0.6]], 0, 3);
    } else {
      ell(x, hy - 1, 3.6, 4.2, 1); ell(x, hy - 0.8, 2.6, 3.3, 0);
      ell(x - 0.8, hy - 2.4, 1.1, 1.2, 1); dot(x + 1, hy + 0.8, 1.4, 1);
    }
  }
  ell(9.5, hy + 4, 1.8, 1.1, 1); ell(27.5, hy + 4, 1.8, 1.1, 1);
  dot(16.5, hy + 2.6, 1.3, 0); dot(21, hy + 2.6, 1.3, 0);
  path([[14, hy + 5], [17, hy + 7], [21, hy + 7], [24, hy + 5]], 0, 2);
  if (flick) {
    fx(() => {
      line(19, hy + 8, 19, hy + 11.5, 0.3, 3);
      line(19, hy + 11.5, 16, hy + 14, 0.3, 3); line(19, hy + 11.5, 22, hy + 14, 0.3, 3);
    });
  }
  // 着地の土ぼこり
  if (t >= 20 || t < 2) {
    const d = t >= 20 ? t - 20 : t + 4;
    for (const s of [-1, 1]) { bit(36 + s * (20 + d), 56 - d / 2, 2.2); bit(36 + s * (18 + d), 58, 1.4); }
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return tsuchinoko_mono;
},
function(){
const amabie_mono = (() => {
  // アマビエ　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU, glow = Math.sin(ph * 2);
    // 後ろ髪：濃い房（桃）と淡い房（水色）を交互に
    const locks = [[25, 16, 11, 52, 0.45], [47, 16, 61, 52, 0.85], [27, 20, 17, 57, 0.85], [45, 20, 55, 57, 0.45]];
    locks.forEach(([x0, y0, x1, y1, t], k) => {
      part(() => {
        const w = Math.sin(ph + k * 1.7) * 2;
        const mx = (x0 + x1) / 2 + (x1 < 36 ? -3 : 3) - w, my = (y0 + y1) / 2;
        L(x0, y0, mx, my, 7, 6, t);
        L(mx, my, x1 + w, y1, 6, 1.5, t);
        line([[x0 - 2, y0], [mx - 2, my], [x1 + w, y1 - 2]], 0.9, 1);
        line([[x0 + 2, y0 + 2], [mx + 2, my + 1], [x1 + w + 1, y1 - 5]], 0.4, 0);
        line([[x0 - 4, y0 + 4], [mx - 4, my - 1]], 0.3, 0);
      });
    });
    // 波
    part(() => {
      each(5, 51, 67, 66, (x, y) => {
        const crest = 56 - 3 * Math.abs(Math.sin(x * 0.21 - ph));
        const end = 66 - Math.max(0, Math.abs(x - 36) - 26);
        if (y < crest || y > end) return null;
        if (y < crest + 1.6) return 1;
        if (y < crest + 2.6) return 0;
        const curl = Math.sin(x * 0.5 - ph * 2 + y * 0.6);
        return curl > 0.86 ? 1 : y > 62 ? 0.2 : 0.48;
      });
    });
    // 三つの尾びれ
    const fins = [[20, 62], [52, 62], [36, 66]];
    for (let k = 0; k < 3; k++) {
      const s = Math.sin(ph + k * 2.1) * 3;
      const ex = fins[k][0] + s, ey = fins[k][1] - Math.abs(s) * 0.3;
      part(() => {
        L(36, 46, (36 + ex) / 2, (46 + ey) / 2, 4.5, 3, 0.7);
        P([[(36 + ex) / 2 - 2, (46 + ey) / 2 - 2], [ex - 7, ey - 2], [ex - 2, ey - 3], [ex, ey + 1], [ex + 2, ey - 3], [ex + 7, ey - 2], [(36 + ex) / 2 + 2, (46 + ey) / 2 - 2]], vg(0.6, 1, ey - 9, ey));
        line([[36, 49], [ex - 5, ey - 2.5]], 0.35, 0);
        line([[36, 49], [ex, ey - 1]], 0.35, 0);
        line([[36, 49], [ex + 5, ey - 2.5]], 0.35, 0);
      });
    }
    // 鱗の胴体
    part(() => {
      E(36, 40, 12, 14, [0.3, 1]);
      clip(() => {
        for (let row = 0; row < 7; row++) {
          const y = 31 + row * 3.8;
          for (let x = 24 + (row & 1) * 2.6; x < 50; x += 5.2) line([[x - 2.6, y], [x - 1.6, y + 1.8], [x, y + 2.4], [x + 1.6, y + 1.8], [x + 2.6, y]], 0.35, 0);
        }
      });
    });
    // 顔と前髪
    part(() => { E(36, 22, 12.5, 11.5, [0.8, 1.1]); });
    part(() => { P([[23, 22], [23, 13], [29, 8], [36, 7], [36, 12], [31, 15], [27, 16], [25, 24]], vg(0.75, 0.4, 7, 22)); });
    part(() => { P([[49, 22], [49, 13], [43, 8], [36, 7], [36, 12], [41, 15], [45, 16], [47, 24]], vg(1, 0.7, 7, 22)); });
    line([[26, 14], [29, 10], [34, 9]], 0.6, 1);
    line([[24.5, 19], [26, 14]], 0.3, 0);
    line([[40, 10], [45, 13], [47, 19]], 0.35, 0);
    // 目
    const blink = f >= 40 && f <= 42;
    for (const ex of [30, 42]) {
      if (blink) line([[ex - 2.5, 21], [ex, 22], [ex + 2.5, 21]], 0.6, 0);
      else {
        E(ex, 20.5, 3.4, 3.4, 0);
        E(ex, 21.2, 2.2, 2, 0.3);
        E(ex, 20.8, 1.2, 1.6, 0);
        R(ex - 1.5, 19, 2, 2, 1);
      }
      const cx = ex + (ex < 36 ? -2 : 2);
      for (let j = -1; j <= 1; j++) line([[cx + j * 1.6 + 0.5, 25.3], [cx + j * 1.6 - 0.5, 26.7]], 0.25, 0);
    }
    // くちばし
    part(() => {
      P([[31, 24], [41, 24], [38, 29], [36, 32], [34, 29]], vg(1, 0.45, 23, 31));
      line([[33, 27], [36, 28], [39, 27]], 0.45, 0);
    });
    for (let k = 0; k < 5; k++) {
      const a = (f + k * 10) % 24;
      if (a < 10) spark([9, 62, 8, 63, 9][k], [30, 30, 46, 44, 15][k], a > 2 && a < 7 ? 2 : 1);
    }
    if (glow > 0.4) { spark(31, 36, 2); R(40, 42, 2, 2, 1); }
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return amabie_mono;
},
function(){
const raiju_beast_mono = (() => {
  // 雷獣　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const bob = Math.round(Math.sin(ph) * 1.5);
    const flick = f % 8 < 4;
    const sn = Math.sin(ph * 2), t1 = sn * 2, b = bob;
    // 二股の尾
    part(() => {
      L(21, 39 + b, 10, 32 + b, 4, 4.5, 0.95);
      L(10, 32 + b, 9 + t1, 20 + b, 4.5, 3.5, 0.95);
      L(9 + t1, 20 + b, 15 + t1 * 1.5, 9 + b, 3.5, 0.5, 1);
      line([[18, 36 + b], [11, 31 + b], [9 + t1, 22 + b], [12 + t1, 14 + b]], 0.5, 0.3);
      P([[5, 27 + b], [10, 25 + b], [9, 33 + b]], 0.8);
    });
    part(() => {
      L(19, 37 + b, 21, 26 + b, 3.5, 3.5, 0.75);
      L(21, 26 + b, 17 - t1, 17 + b, 3.5, 2.5, 0.85);
      L(17 - t1, 17 + b, 25 - t1, 9 + b, 2.5, 0.5, 1);
      line([[20, 34 + b], [21, 26 + b], [18 - t1, 18 + b]], 0.4, 0.2);
      P([[25, 24 + b], [20, 24 + b], [22, 31 + b]], 0.85);
    });
    // 奥の脚
    part(() => {
      L(28, 44 + b, 22, 53 + b, 3.5, 2.5, 0.4);
      L(45, 43 + b, 47, 53 + b, 3.5, 2.5, 0.4);
    });
    // 胴体と逆立つ毛
    part(() => {
      E(34, 39 + b, 17, 11, [0.45, 1.15]);
      for (let k = 0; k < 6; k++) {
        const x = 22 + k * 4.6, h = 9 + ((k + Math.floor(f / 4)) % 2) * 2;
        P([[x - 3, 33 + b], [x - 2, 32 - h + b + k], [x + 4, 31 + b]], vg(1, 0.8, 22 + b, 34 + b));
        line([[x, 33 + b], [x - 1.5, 35 - h + b + k]], 0.3, 0.3);
      }
      P([[17, 40 + b], [15, 48 + b], [22, 46 + b]], 0.7);
      for (const [x, y] of [[20, 37], [24, 44], [31, 46], [37, 34], [28, 34], [40, 47]]) line([[x, y + b], [x - 3, y + 2 + b]], 0.3, 0);
    });
    // 手前の脚と爪
    for (const [x0, x1] of [[23, 15], [40, 40]]) {
      part(() => {
        L(x0, 43 + b, x1, 52 + b, 4.5, 3, cyl(0.6, 1.1, Math.min(x0, x1) - 3, Math.max(x0, x1) + 4));
        E(x1 + 1, 53 + b, 4.5, 3, [0.7, 1.1]);
      });
      for (let k = 0; k < 3; k++) part(() => { P([[x1 - 2 + k * 3, 55 + b], [x1 + k * 3, 55 + b], [x1 - 2 + k * 3, 58.5 + b]], 1); });
    }
    // 頭
    part(() => {
      P([[43, 24 + b], [39, 13 + b], [51, 21 + b]], 0.6);
      P([[46, 22 + b], [48, 11 + b], [53, 21 + b]], 0.95);
      P([[52, 22 + b], [58, 12 + b], [59, 23 + b]], 0.95);
      P([[55, 22 + b], [66, 15 + b], [62, 28 + b]], 0.6);
      P([[44, 21 + b], [42, 16 + b], [49, 21 + b]], 0.25);
      P([[57, 23 + b], [63, 18 + b], [61, 26 + b]], 0.25);
      E(52, 30 + b, 11.5, 9, [0.65, 1.15]);
      P([[43, 29 + b], [36, 34 + b], [42, 34 + b], [39, 39 + b], [47, 37 + b]], 0.9);
      P([[61, 31 + b], [68, 34 + b], [63, 35 + b], [66, 40 + b], [57, 38 + b]], 0.7);
      E(55, 35 + b, 6, 4, 1);
    });
    for (const ex of [48, 58]) {
      E(ex, 29 + b, 3.2, 2.8, 0);
      E(ex, 29 + b, 2.2, 1.9, 1);
      R(ex, 27.5 + b, 1, 4, 0);
      line([[ex - 3, 25 + b + (ex < 52 ? -1 : 1)], [ex + 3, 25 + b + (ex < 52 ? 1 : -1)]], 0.8, 0);
    }
    P([[53.5, 32.5 + b], [57.5, 32.5 + b], [55.5, 35 + b]], 0);
    line([[51.5, 36.5 + b], [53.5, 38 + b], [55.5, 36 + b], [57.5, 38 + b], [59.5, 36.5 + b]], 0.4, 0);
    P([[52.5, 37.5 + b], [54.5, 37.5 + b], [53.5, 40 + b]], 1);
    // 黒雲
    part(() => {
      const d = Math.sin(ph);
      for (const [x, y, r] of [[13, 60, 8], [25, 59, 9], [39, 61, 10], [53, 59, 9], [61, 61, 6]]) E(x + d, y, r, r * 0.7, [0.02, 0.5]);
    });
    // 体を走る稲妻
    const bolt = pts => { line(pts, 1.6, 0); line(pts, 0.7, 1); };
    if (flick) {
      bolt([[24, 36 + b], [30, 39 + b], [28, 42 + b], [36, 45 + b]]);
      bolt([[14, 61], [19, 58], [21, 63], [27, 61]]);
    } else {
      bolt([[34, 33 + b], [39, 37 + b], [36, 40 + b], [43, 41 + b]]);
      bolt([[45, 63], [50, 58], [53, 62], [58, 58]]);
    }
    const big = f % 12 < 6 ? 3 : 2;
    spark(15 + Math.round(sn * 3), 8 + b, big);
    spark(27 - Math.round(sn * 2), 7 + b, 5 - big);
    if (f % 16 < 5) {
      bolt([[31, 9], [34, 12], [31, 13], [34, 17]]);
      bolt([[63, 46], [66, 49], [63, 50], [66, 54]]);
    }
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return raiju_beast_mono;
},
function(){
const ouroboros_mono = (() => {
  // ウロボロス　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const T = f / N, a = T * TAU;
    const cx = 36, cy = 36, rad = 18.6, gap = TAU - 0.42;
    const half = rel => (rel > 4 ? 6 - (rel - 4) / (gap - 4) * 3.6 : 6);
    // 背びれ
    for (let k = 0; k < 11; k++) {
      const rel = 0.55 + k * 0.45, h = half(rel), th = a + rel;
      const pt = (t, r) => [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
      part(() => {
        P([pt(th - 0.17, rad + h - 1), pt(th + 0.1, rad + h + h * 0.8), pt(th + 0.17, rad + h - 1)], 0.95);
        line([pt(th, rad + h - 1), pt(th + 0.09, rad + h + h * 0.6)], 0.3, 0.2);
      });
    }
    // 胴の輪（順に光る鱗）
    part(() => {
      each(5, 5, 67, 67, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy);
        const rel = ((Math.atan2(dy, dx) - a) % TAU + TAU) % TAU;
        if (rel > gap) return null;
        const h = half(rel), v = (r - rad) / h;
        if (v < -1 || v > 1) return null;
        if (v < -0.36) return v > -0.48 ? 0 : Math.abs((rel * 9) % 1 - 0.5) > 0.38 ? 0 : 1;
        const light = -(dx + dy) / (r * 1.414);
        const row = Math.floor((v + 0.36) * 2.6);
        const sc = ((rel * 7 + (row & 1) * 0.5) % 1 + 1) % 1;
        const vv = ((v + 0.36) * 2.6) % 1;
        const edge = Math.abs(sc - 0.5) * 2;
        const wave = Math.cos(rel * 2 - T * TAU * 3) > 0.8 ? 0.4 : 0;
        if (vv > 1 - edge * edge * 0.7 - 0.14 && vv < 1 - edge * edge * 0.7 + 0.1) return 0;
        return 0.48 + light * 0.28 + wave - (v > 0.65 ? 0.2 : 0);
      });
    });
    // 頭（尾をくわえる）
    const hp = (u, v) => [cx + (rad + v * 1.15) * Math.cos(a) + u * 1.15 * Math.sin(a), cy + (rad + v * 1.15) * Math.sin(a) - u * 1.15 * Math.cos(a)];
    part(() => { P([hp(-2, 5), hp(-13, 10.5), hp(-7, 2)], 1); });
    part(() => {
      P([hp(0, 3), hp(11, 3), hp(10, -5), hp(0, -4)], 0);
      P([hp(-4, -2), hp(2, -2.5), hp(11, -4), hp(11, -6), hp(3, -8), hp(-3, -6)], 0.55);
    });
    part(() => {
      P([hp(-4, 2), hp(-3, 7), hp(3, 8), hp(8, 6), hp(13, 5), hp(13, 2.5), hp(2, 1.5)], 0.85);
      const h = hp(-2, 1);
      E(h[0], h[1], 7, 7, [0.45, 1.1]);
    });
    // くわえた尾の先
    part(() => {
      const at = d => [cx + Math.cos(a - d) * rad, cy + Math.sin(a - d) * rad];
      line([at(0.66), at(0.46)], 2.4, 0.6);
      line([at(0.46), at(0.28)], 1.7, 0.85);
      line([at(0.28), at(0.18)], 1, 1);
    });
    for (const [u, v, s] of [[10, 2, -1], [7, 1.5, -1], [9, -3.5, 1], [6, -3, 1]]) P([hp(u - 1, v), hp(u + 1, v), hp(u, v + s * 1.8)], 1);
    const eye = hp(0, 4);
    E(eye[0], eye[1], 3.2, 3.2, 0);
    E(eye[0], eye[1], 2.2, 2.2, 1);
    E(eye[0], eye[1], 1, 1.5, 0);
    const nose = hp(11, 4.4);
    E(nose[0], nose[1], 0.8, 0.8, 0);
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      if (s < 12) spark([36, 33, 40][k], [33, 40, 39][k], s > 3 && s < 9 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ouroboros_mono;
},
function(){
const shoe_shaped_house_mono = (() => {
  // 長靴の家　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const sway = Math.sin(ph) * 1.6, lit = Math.sin(ph * 2) > -0.3;
    // 煙突
    part(() => {
      R(50, 11, 7, 14, cyl(0.2, 0.9, 50, 56));
      for (let y = 14; y < 24; y += 3) R(50, y, 7, 0.8, 0);
      R(49, 9, 9, 3.5, 0.9);
    });
    // 靴の胴
    part(() => {
      P([[29, 24], [58, 24], [57, 40], [59, 50], [63, 56], [63, 62], [8, 62], [6, 56], [8, 48], [15, 43], [24, 41], [29, 36]], (x, y) => {
        if (y < 44) return cyl(0.18, 0.7, 27, 62)(x);
        const q = Math.hypot((x - 20) / 20, (y - 46) / 13);
        return 0.72 - q * 0.22 - (y > 58 ? 0.2 : 0);
      });
      line([[8, 55], [10, 49], [17, 45], [26, 44], [30, 46]], 0.3, 0);
      for (let x = 10; x <= 28; x += 3) E(x, 48 + (x - 19) * (x - 19) / 22, 0.8, 0.8, 1);
      line([[29, 39], [40, 47], [42, 61]], 0.6, 0);
      line([[31, 39], [42, 47], [44, 60]], 0.3, 1);
      R(29, 27, 29, 2, 0.15);
      E(15, 48, 4, 1.5, 1);
    });
    // 靴底
    part(() => {
      R(6, 61, 58, 5, 0.25);
      R(6, 61, 58, 1.2, 0.85);
      for (let x = 10; x < 62; x += 5) R(x, 63.5, 2, 2.5, 0);
    });
    // 赤い屋根
    part(() => {
      P([[22, 27], [42, 6], [65, 27]], (x, y) => {
        const row = Math.floor(y / 4), lx = ((x + (row & 1) * 2.5) % 5 + 5) % 5;
        if (((y % 4) + 4) % 4 > 3.1 || lx < 0.7) return 0;
        return x < 38 ? 0.72 : x < 50 ? 0.55 : 0.38;
      });
      line([[22, 27], [42, 6]], 1, 1);
      line([[42, 6], [65, 27]], 1, 0.75);
      R(22, 25.5, 44, 2.5, 0.12);
    });
    // 窓
    const glassAt = (x, y, r) => {
      part(() => { E(x, y, r + 1.8, r + 1.8, 0.92); });
      E(x, y, r + 0.4, r + 0.4, 0);
      E(x, y, r - 0.3, r - 0.3, lit ? 1 : 0.55);
      R(x, y - r, 1, r * 2 + 1, 0);
      R(x - r, y, r * 2 + 1, 1, 0);
    };
    glassAt(42, 18, 3.5);
    glassAt(50, 35, 4);
    glassAt(17, 53, 3.2);
    // 扉
    part(() => {
      E(51, 51, 6.5, 6.5, 0.85);
      R(45, 51, 13, 11, 0.85);
    });
    part(() => {
      E(51, 52, 4.5, 5, 0.6);
      R(47, 52, 9, 10, cyl(0.3, 0.75, 47, 56));
    });
    R(49, 49, 0.8, 13, 0); R(53, 49, 0.8, 13, 0);
    E(54, 57, 1.4, 1.4, 0); E(54, 57, 0.7, 0.7, 1);
    // 編み上げ紐
    for (let k = 0; k < 3; k++) {
      const y = 31 + k * 5;
      line([[31, y], [39, y + 4]], 1.2, 0); line([[31, y], [39, y + 4]], 0.5, 1);
      line([[39, y], [31, y + 4]], 1.2, 0); line([[39, y], [31, y + 4]], 0.5, 1);
      for (const x of [31, 39]) { E(x, y, 1.3, 1.3, 0); E(x, y, 0.6, 0.6, 1); }
    }
    part(() => {
      line([[33, 31], [29, 27], [25, 30], [32, 32]], 0.8, 1);
      line([[33, 31], [31, 38], [28 + sway, 43]], 0.8, 1);
      line([[34, 31], [27, 36], [23 + sway, 39]], 0.8, 0.9);
      E(33, 31, 2, 2, 0.9);
    });
    // 煙
    for (let k = 0; k < 3; k++) {
      const s = ((f + k * 16) % 48) / 48;
      const x = 54 + s * 7 + Math.sin(s * 6) * 2, y = 8 - s * 4;
      part(() => { E(x, Math.max(4, y), 2 + s * 1.8, 2 + s, [0.55, 1.1]); });
    }
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shoe_shaped_house_mono;
},
function(){
const open_air_music_shell_mono = (() => {
  // 野外音楽堂　1bit 12fps 48コマ
  const S = 156, K = 2, OF = 6, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const base = new Float32Array(S * S), top = new Float32Array(S * S);
  let grid = base, clipOn = false;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  // 設計座標（72単位）で範囲を走査し、fn が返す濃さ（0=黒 1=白）を置く
  function each(x0, y0, x1, y1, fn) {
    const a = Math.max(3, Math.floor(OF + x0 * K)), b = Math.min(S - 4, Math.ceil(OF + x1 * K));
    const c = Math.max(3, Math.floor(OF + y0 * K)), d = Math.min(S - 4, Math.ceil(OF + y1 * K));
    for (let py = c; py <= d; py++) {
      const v = (py - OF) / K;
      for (let px = a; px <= b; px++) {
        const i = py * S + px;
        if (clipOn && grid[i] < 0) continue;
        const t = fn((px - OF) / K, v, px, py);
        if (t === null) continue;
        grid[i] = clamp(t);
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
        if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  const paint = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  // 楕円。t が [影, 光] なら球の陰影
  function E(cx, cy, rx, ry, t) {
    const ball = Array.isArray(t);
    each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return null;
      if (!ball) return paint(t, x, y);
      const l = clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) + 0.35) / 1.25);
      return t[0] + (t[1] - t[0]) * l;
    });
  }
  function inside(pts, x, y) {
    let hit = false;
    for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
      const a = pts[i], b = pts[k];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function P(pts, t) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    each(x0, y0, x1, y1, (x, y) => (inside(pts, x + 0.013, y + 0.017) ? paint(t, x, y) : null));
  }
  // 太さが変わる線分
  function L(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    each(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / len;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x0 + k * dx - x, ey = y0 + k * dy - y, r = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= r * r ? paint(t, x, y) : null;
    });
  }
  function line(pts, r, t) {
    for (let i = 1; i < pts.length; i++) L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, t);
  }
  function R(x, y, w, h, t) {
    each(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => (u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5 ? paint(t, u, v) : null));
  }
  // 円筒の陰影（左寄りにハイライト）
  const cyl = (lo, hi, x0, x1) => x => lo + (hi - lo) * clamp(1.1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  // 上から下への濃淡
  const vg = (a, b, y0, y1) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0 || 1));
  // 別レイヤーに描き、黒い輪郭つきで重ねる
  function part(fn) {
    top.fill(-1);
    grid = top; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    grid = base;
    for (let y = Math.max(2, by0 - 2); y <= Math.min(S - 3, by1 + 2); y++) {
      for (let x = Math.max(2, bx0 - 2); x <= Math.min(S - 3, bx1 + 2); x++) {
        const i = y * S + x;
        if (top[i] >= 0) base[i] = top[i];
        else if (base[i] >= 0 && near(top, i)) base[i] = 0;
      }
    }
  }
  function near(g, i) {
    return g[i - 1] >= 0 || g[i + 1] >= 0 || g[i - S] >= 0 || g[i + S] >= 0 ||
      g[i - 2] >= 0 || g[i + 2] >= 0 || g[i - 2 * S] >= 0 || g[i + 2 * S] >= 0 ||
      g[i - S - 1] >= 0 || g[i - S + 1] >= 0 || g[i + S - 1] >= 0 || g[i + S + 1] >= 0;
  }
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function dot(px, py, c) {
    if (px >= 1 && py >= 1 && px <= S - 2 && py <= S - 2) post.push(px, py, c);
  }
  // 黒縁つきの小さな粒（輪郭の後に重ねる）
  function grain(x, y, size, white) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), s = size || 2;
    const c = white === false ? BLACK : WHITE, o = c === WHITE ? BLACK : WHITE;
    for (let j = -1; j <= s; j++) for (let i = -1; i <= s; i++) {
      const edge = i < 0 || j < 0 || i >= s || j >= s;
      if (edge && (i < 0 || i >= s) && (j < 0 || j >= s)) continue;
      dot(px + i, py + j, edge ? o : c);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const px = Math.round(OF + x * K), py = Math.round(OF + y * K), n = Math.round(r * 2);
    const cells = [[0, 0]];
    for (let k = 1; k <= n; k++) cells.push([-k, 0], [k, 0], [0, -k], [0, k]);
    if (n > 3) cells.push([-1, -1], [1, -1], [-1, 1], [1, 1]);
    for (const [i, j] of cells) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(px + i + a, py + j + b, BLACK);
    for (const [i, j] of cells) dot(px + i, py + j, WHITE);
  }

  function flush() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, t = base[i];
        if (t >= 0) px32[i] = t > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && near(base, i)) px32[i] = BLACK;
        else px32[i] = 0;
      }
    }
    for (let k = 0; k < post.length; k += 3) px32[post[k + 1] * S + post[k]] = post[k + 2];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const cx = 36, cy = 50;
    // 貝殻形の屋根
    const arch = (rx, ry, lo, hi) => part(() => {
      each(cx - rx - 2, cy - ry - 3, cx + rx + 2, cy + 2, (x, y) => {
        if (y > cy + 2) return null;
        const ex = (x - cx) / rx, ey = Math.min(0, y - cy) / ry, ang = Math.atan2(-ey, ex);
        const s = Math.abs(Math.sin(ang * 6));
        if (Math.hypot(ex, ey) > 1 + 0.07 * s) return null;
        if (s < 0.12) return 0;
        return lo + (hi - lo) * clamp(ang / 2.8 + (s - 0.6) * 0.5);
      });
    });
    arch(30, 34, 0.35, 0.95);
    arch(25, 28, 0.65, 1.15);
    arch(20, 22, 0.35, 0.95);
    part(() => {
      each(cx - 15, cy - 17, cx + 15, cy + 2, (x, y) => {
        const q = Math.hypot((x - cx) / 15, Math.min(0, y - cy) / 17);
        return q > 1 ? null : q > 0.72 ? 0.06 : y > cy - 4 ? 0.25 : 0.14;
      });
    });
    // 舞台（板張り）
    part(() => {
      R(5, 53, 63, 5, cyl(0.1, 0.55, 5, 67));
      E(36, 58, 31, 8, cyl(0.1, 0.55, 5, 67));
    });
    part(() => {
      E(36, 53, 31, 8, (x, y) => (((y % 3) + 3) % 3 < 0.6 || (x + Math.floor(y / 3) * 7) % 11 < 0.6 ? 0.15 : x < 34 ? 0.92 : 0.75));
    });
    for (let x = 12; x <= 60; x += 8) R(x, 62 + (x > 22 && x < 50 ? 2 : 0), 2, 2, 0);
    // マイク
    part(() => {
      R(35, 40, 2, 14, cyl(0.3, 1, 35, 37));
      E(36, 54, 5, 1.8, 0.35);
    });
    part(() => { E(36, 39, 3, 3.6, [0.3, 1.15]); });
    line([[33.5, 39], [38.5, 39]], 0.3, 0);
    // 順に灯る照明
    for (let k = 0; k < 7; k++) {
      const ang = Math.PI * (0.1 + k * 0.133);
      const x = cx + Math.cos(ang) * 27.5, y = cy - Math.sin(ang) * 31;
      const on = (Math.floor(f / 4) + k) % 7;
      part(() => { E(x, y, 2.8, 2.8, on < 4 ? 0.95 : 0.12); });
      if (on < 4) E(x, y, 1, 1, (k + Math.floor(f / 12)) % 2 ? 0 : 0.5);
      if (on === 0) spark(x, y, 2);
    }
    // 舞い出る音符
    const notes = [[24, -1, 1], [36, 0.3, 0.55], [48, 1, 1]];
    for (let k = 0; k < 3; k++) {
      const s = ((f + k * 16) % 48) / 48;
      const x = Math.round(notes[k][0] + notes[k][1] * s * 13 + Math.sin(s * 9 + k) * 2);
      const y = Math.round(44 - s * 34), t = notes[k][2];
      part(() => {
        E(x - 1, y + 3, 2.7, 2.1, t);
        R(x + 0.5, y - 5, 1.5, 9, t);
        if (k === 1) {
          E(x + 6, y + 2, 2.7, 2.1, t);
          R(x + 7.5, y - 6, 1.5, 9, t);
          P([[x + 0.5, y - 5], [x + 9, y - 7], [x + 9, y - 3.5], [x + 0.5, y - 1.5]], t);
        } else line([[x + 1.5, y - 4], [x + 5, y - 1]], 1, t);
      });
    }
  }

  return function(frame = 0) {
    base.fill(-1);
    grid = base;
    clipOn = false;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return open_air_music_shell_mono;
}
]);
