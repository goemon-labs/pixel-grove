window.pixelBatch("4401-mono",[
function(){
const sarauduon_crispy_mono = (() => {
  // 皿うどん　1bit 12fps 48コマ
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

view(1, 34, 37);
function scene(f, p) {
  // 白い皿と縁の点描模様
  ell(34, 48, 29, 14, [0.55, 1]);
  ell(34, 47, 25, 11, (x, y, u, w) => light(0.75, 1, -u, -w));
  for (let k = 0; k < 30; k++) { const a = k / 30 * TAU; dot(34 + Math.cos(a) * 27, 48 + Math.sin(a) * 12.4, 2.6, 0); }
  // 揚げ細麺
  part(() => {
    ell(34, 42, 23, 12, [0.4, 0.7]);
    for (let k = 0; k < 80; k++) {
      const a = k * 2.4, r = 0.25 + (k % 9) * 0.093;
      const x = 34 + Math.cos(a) * 23 * r, y = 42 + Math.sin(a) * 12 * r;
      const dx = 3.5 + (k % 3), dy = (k % 5) - 2;
      line(x - dx, y - dy, x, y + 1.6, 0, 3); line(x, y + 1.6, x + dx, y + dy, 0, 3);
      line(x - dx, y - dy - 0.5, x, y + 0.9, 1, 2); line(x, y + 0.9, x + dx, y + dy - 0.5, 1, 2);
    }
  });
  // とろみあん
  const d1 = 2 * Math.sin(p), d2 = 2 * Math.sin(p + 2.2);
  part(() => {
    const t = [0.2, 0.72];
    ell(34, 36, 17, 9, t);
    ell(24, 40, 7, 5, t); ell(44, 40, 8, 5, t);
    cap(20, 41, 19, 47 + d1, 2.5, 1.8, t);
    cap(46, 42, 47, 49 + d2, 2.6, 1.9, t);
    cap(34, 43, 33, 48 - d1, 2.2, 1.6, t);
  });
  // 白菜
  for (const [pts, v] of [[[[19, 36], [23, 29], [29, 31], [27, 38], [21, 40]], [21, 38, 27, 32]], [[[34, 26], [42, 27], [43, 33], [36, 34]], [37, 33, 40, 27]], [[[29, 43], [36, 41], [40, 44], [33, 47]], [31, 44, 38, 43]]]) {
    part(() => {
      poly(pts, [0.82, 1]);
      line(v[0], v[1], v[2], v[3], 0.3, 2, true);
      line((v[0] + v[2]) / 2, (v[1] + v[3]) / 2, v[2] - 3.5, v[3], 0.4, 1, true);
    });
  }
  // 人参
  for (const [x, y] of [[29, 30], [39, 38], [23, 45]]) {
    part(() => { poly([[x - 3, y - 1], [x + 2, y - 3], [x + 4, y + 1], [x - 1, y + 3]], 0.42); line(x - 1, y - 1, x + 2, y, 1, 1); line(x - 1, y + 1, x + 1, y + 2, 0, 1); });
  }
  // 海老
  for (const [x, y, m] of [[29, 36, 1], [46, 39, -1]]) {
    part(() => {
      const at = a => [x + Math.cos(a) * 5.4 * m, y + Math.sin(a) * 5];
      const arc = [];
      for (let k = 0; k <= 12; k++) arc.push(at(2 + k * 0.33));
      tube(arc, 3, 1.3, [0.55, 1]);
      for (let a = 2.3; a < 5.6; a += 0.55) line(x + Math.cos(a) * 2.6 * m, y + Math.sin(a) * 2.4, x + Math.cos(a) * 8 * m, y + Math.sin(a) * 7.4, 0.15, 2, true);
      const [tx, ty] = at(5.9);
      poly([[tx - m, ty], [tx + 5 * m, ty + 2], [tx + 2 * m, ty + 3], [tx + 2 * m, ty + 7], [tx - m, ty + 3]], 0.3);
    });
  }
  // 艶と湯気
  const t = Math.floor(f / 8) % 6;
  const gl = [[27, 33], [39, 35], [46, 40], [20, 43], [34, 31], [31, 39]][t];
  spark(gl[0], gl[1], f % 8 < 4 ? 7 : 4);
  line(22, 37, 26, 35, 1, 2); line(40, 41, 43, 40, 1, 2);
  steam(21, 26, f, 0, 12);
  steam(34, 22, f, 8, 10);
  steam(48, 27, f, 16, 12);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return sarauduon_crispy_mono;
},
function(){
const taimeshi_pot_mono = (() => {
  // 鯛めし　1bit 12fps 48コマ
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

view(1, 34, 34);
function scene(f, p) {
  const lift = 2.4 * Math.sin(p * 2);
  part(() => { ell(9, 45, 4, 3.5, [0.05, 0.4]); ell(59, 45, 4, 3.5, [0.05, 0.4]); });
  // 土鍋
  part(() => {
    poly([[9, 42], [59, 42], [56, 55], [49, 61], [19, 61], [12, 55]], [0.02, 0.55]);
    for (let x = 14; x < 55; x += 6) { line(x, 53, x + 3, 56, 0.95, 2, true); line(x + 3, 53, x, 56, 0.95, 1, true); }
    line(13, 50, 55, 50, 0.9, 2, true); line(12, 46, 17, 58, 0.85, 2, true);
    box2(22, 61, 6, 2); box2(40, 61, 6, 2);
  });
  part(() => { ell(34, 42, 27, 9, [0.1, 0.7]); });
  // ご飯
  part(() => {
    ell(34, 41, 23, 7, [0.78, 1]);
    for (let k = 0; k < 60; k++) {
      const x = 13 + (k * 17) % 42, y = 36 + (k * 5) % 12;
      line(x, y, x + 1.1, y + (k % 2 ? 0.5 : -0.5), 0.1, 1, true);
    }
  });
  // 鯛（焼き目つき）
  part(() => {
    poly([[47, 36], [58, 28], [55, 37], [59, 44], [48, 41]], 0.4);
    for (const [x, y] of [[57, 30], [57, 35], [58, 42]]) line(49, 38, x, y, 0, 1, true);
  });
  part(() => {
    poly([[24, 33], [33, 25], [42, 28], [46, 34]], 0.45);
    for (let x = 28; x < 43; x += 3) line(x, 33, x + 2.5, 27, 0, 2, true);
  });
  part(() => {
    tube(bez([15, 40], [22, 29], [39, 29], [51, 39], 12), 5.5, 3, [0.25, 0.75]);
    ell(28, 37, 13, 6.5, [0.3, 0.85]);
    ell(27, 41, 11, 3, [0.75, 1]);
    for (let y = 33; y < 40; y += 2.4) for (let x = 25 + (y % 4 > 2 ? 1.4 : 0); x < 46; x += 3) {
      line(x, y, x + 1, y + 1, 0, 1, true); line(x + 1, y + 1, x, y + 2, 0, 1, true);
    }
    for (const x of [31, 37, 43]) { line(x, 32, x + 3, 39, 0, 3, true); line(x + 1.6, 32, x + 4.4, 39, 0.2, 1, true); }
    path([[23, 33], [25, 37], [23, 41]], 0, 2, true);
    eye(19, 36, false, 1.8);
    line(13, 41, 18, 42, 0, 2);
    poly([[27, 39], [34, 40], [30, 45]], 0.5);
    line(29, 40, 30, 43, 0, 1); line(31, 40, 31, 43, 0, 1);
  });
  // 三つ葉
  for (const [x, y] of [[20, 46], [44, 46]]) {
    part(() => {
      for (const [a, b] of [[-3, 0], [3, 0], [0, -3]]) {
        ell(x + a, y + b, a ? 3 : 2.2, a ? 2.2 : 2.8, [0.25, 0.65]);
        line(x, y, x + a * 1.6, y + b * 1.6, 1, 1, true);
      }
      line(x, y, x + 1, y + 3.5, 0.5, 2);
    });
  }
  // 持ち上がる蓋
  const y = 16.5 + lift;
  part(() => {
    poly([[16, y + 2], [20, y - 4], [28, y - 7], [40, y - 7], [48, y - 4], [52, y + 2]], [0.08, 0.75]);
    ell(34, y + 2, 19, 3, [0.15, 0.6]);
    line(21, y - 2, 47, y - 2, 0.92, 2, true);
    for (let x = 24; x < 46; x += 6) { dot(x, y, 2.4, 0.95, true); }
    line(22, y - 4, 29, y - 6, 1, 2, true);
    ell(34, y - 8, 5, 2.5, [0.1, 0.8]);
  });
  steam(12, 34, f, 0, 14);
  steam(56, 26, f, 12, 12);
  steam(21, 29, f, 6, 6);
  steam(46, 26, f, 18, 5);
  if (f % 12 < 6) spark(40, 39, 5);
}
function box2(x, y, w, h) { poly([[x, y - 0.3], [x + w, y - 0.3], [x + w, y + h], [x, y + h]], 0.1); }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return taimeshi_pot_mono;
},
function(){
const chinsuko_mono = (() => {
  // ちんすこう　1bit 12fps 48コマ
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

view(1, 34, 44);
function scene(f, p) {
  // 紺の布（織り目と絣模様）
  part(() => {
    poly([[5, 49], [28, 36], [63, 47], [42, 62]], (x, y) => ((Math.floor(x * 1.15) + Math.floor(y * 1.15)) % 3 === 0 ? 0.35 : 0.08));
    for (let k = 0; k < 9; k++) {
      const x = 10 + k * 6, y = 49 + (k % 3) * 2.6 - 2;
      line(x - 1.2, y, x + 1.2, y, 1, 2, true); line(x, y - 1.2, x, y + 1.2, 1, 2, true);
    }
    line(8, 49, 41, 59, 0.9, 2, true); line(60, 47, 42, 59.5, 0.9, 2, true);
  });
  function cookie(x0, y0, x1, y1) {
    const n = 5, dx = x1 - x0, dy = y1 - y0;
    for (let k = 0; k <= n; k++) {
      const x = x0 + dx * k / n, y = y0 + dy * k / n;
      ell(x, y - 3.6, 2.7, 2.4, [0.55, 1]);
      ell(x, y + 3.6, 2.7, 2.4, [0.3, 0.75]);
    }
    cap(x0, y0, x1, y1, 3.9, 3.9, [0.68, 1]);
    for (let k = 1; k < n; k++) {
      const x = x0 + dx * k / n, y = y0 + dy * k / n;
      dot(x, y - 0.3, 2.3, 0.1); dot(x - 0.4, y - 0.8, 1.2, 1);
    }
    for (let k = 0; k < 14; k++) dot(x0 + dx * ((k * 0.37) % 1), y0 + dy * ((k * 0.37) % 1) + ((k * 7) % 5 - 2), 1, 0.2, true);
    line(x0, y0 + 2.8, x1, y1 + 2.8, 0.25, 1, true);
  }
  part(() => cookie(14, 43, 37, 35));
  part(() => cookie(31, 35, 54, 44));
  part(() => cookie(20, 30, 43, 26));
  // 割れる一本
  const t = f < 16 ? 0 : f < 22 ? (f - 16) / 2 : f < 36 ? 3 : (48 - f) / 4;
  const s = t, lift = Math.sin(Math.min(1, t / 3) * Math.PI) * 1.5;
  part(() => cookie(19 - s, 51 - s - lift, 30 - s, 50 - lift));
  part(() => cookie(36 + s, 50 - lift, 47 + s, 48 + s - lift));
  if (s < 0.4) path([[33, 45], [31.8, 48.5], [34, 50], [33, 53.5]], 0, 2);
  if (f >= 16 && f < 38) {
    const a = (f - 16) / 22;
    for (let k = 0; k < 16; k++) {
      const an = k * 2.4, r = 3 + a * (7 + k % 5 * 2);
      const x = 33 + Math.cos(an) * r, y = 47 + Math.sin(an) * r * 0.8 - a * 6 + a * a * 9;
      if (k % 2 === 0 && (a < 0.75 || k % 4)) bit(x, y, k % 4 === 0 ? 1.6 : 1);
    }
  }
  if (f >= 2 && f < 14) spark(26, 26, f < 8 ? 7 : 4);
  if (f >= 38) spark(48, 40, f < 43 ? 7 : 4);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return chinsuko_mono;
},
function(){
const karinto_mono = (() => {
  // かりんとう　1bit 12fps 48コマ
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

view(1, 34, 42);
function scene(f, p) {
  function stick(x0, y0, x1, y1, hot) {
    part(() => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      const t = [0.02, 0.5];
      tube([[x0, y0], [mx + 1, my - 0.8], [x1, y1]], 3.3, 3, t);
      ell(x0 + (x1 - x0) * 0.3, y0 + (y1 - y0) * 0.3 + 1, 2.6, 2.6, [0, 0.4]);
      ell(x0 + (x1 - x0) * 0.72, y0 + (y1 - y0) * 0.72 - 1, 2.4, 2.4, [0.05, 0.62]);
      for (let k = 1; k < 5; k++) dot(x0 + (x1 - x0) * k / 5, y0 + (y1 - y0) * k / 5 + (k % 2 ? 1 : -0.4), 1.2, 0.85, true);
      line(x0 + (x1 - x0) * 0.15, y0 + (y1 - y0) * 0.15 - 1.3, x0 + (x1 - x0) * 0.5, y0 + (y1 - y0) * 0.5 - 2, 1, hot ? 3 : 1, true);
      if (hot) line(mx + 2, my - 1.6, x1, y1 - 1.4, 1, 3, true);
    });
  }
  ell(30, 40, 24, 8, 0.05);
  const list = [[17, 35, 28, 27], [28, 25, 40, 32], [42, 28, 49, 39], [12, 40, 23, 35], [22, 30, 36, 38], [34, 25, 27, 37], [37, 38, 50, 34], [23, 22, 33, 28], [14, 37, 30, 42], [30, 42, 45, 40], [38, 30, 34, 42]];
  const hot = Math.floor(f / 4) % 12;
  list.forEach((s, i) => stick(s[0], s[1], s[2], s[3], (i * 5) % 12 === hot));
  // 木の器
  part(() => {
    poly([[5, 40], [15, 45], [30, 47], [45, 45], [55, 40], [52, 51], [43, 59], [17, 59], [8, 51]], [0.45, 0.95]);
    for (const [a, b, c, d] of [[8, 47, 20, 52], [20, 52, 44, 52], [44, 52, 53, 45], [12, 55, 30, 56], [33, 49, 46, 49], [15, 49, 26, 49.5], [34, 55, 46, 54]]) line(a, b, c, d, 0.1, 1, true);
    line(10, 44, 24, 48, 1, 2, true);
    poly([[19, 60], [42, 60], [42, 62], [19, 62]], 0.25);
  });
  part(() => { tube(bez([5, 40], [14, 48], [46, 48], [55, 40], 14), 1.8, 1.8, [0.5, 1]); });
  // 転がる一本
  const q = (1 - Math.cos(p)) / 2;
  const cx = 54 - q * 4, cy = 55, a = 1.25 - q * 2.5;
  stick(cx - Math.cos(a) * 6, cy - Math.sin(a) * 6, cx + Math.cos(a) * 6, cy + Math.sin(a) * 4);
  const gl = [[23, 30], [40, 27], [46, 36], [30, 34]][Math.floor(f / 12)];
  if (f % 12 < 8) spark(gl[0], gl[1], f % 12 < 4 ? 7 : 4);
  if (f % 24 < 6) spark(cx - 2, cy - 4, 4);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return karinto_mono;
},
function(){
const sweet_chestnut_kinton_mono = (() => {
  // 栗きんとん　1bit 12fps 48コマ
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

view(1, 34, 39);
function scene(f, p) {
  // 黒漆の皿
  ell(34, 51, 29, 10, [0, 0.45]);
  ell(34, 49, 26, 7, 0.04);
  path([[10, 49], [14, 53], [24, 56]], 0.9, 2);
  line(30, 60, 44, 59, 0.8, 2);
  function kinton(x, y, ph) {
    const t = (f + 48 - ph) % 48;
    const h = t < 10 ? Math.sin(t / 10 * Math.PI) * 5 : 0;
    const sq = t === 10 || t === 11 ? 1 : 0;
    const by = y - h + sq;
    part(() => {
      ell(x, by, 11 + sq, 9 - sq, [0.55, 1]);
      poly([[x - 7, by - 6 + sq], [x - 1, by - 11 + sq], [x + 1, by - 14 + sq], [x + 3, by - 10 + sq], [x + 7, by - 6 + sq]], [0.6, 1]);
      for (const [ex, ey] of [[-9, 2], [-5, 7], [2, 8], [8, 4]]) {
        const pts = bez([x + 1, by - 11 + sq], [x + ex * 0.2, by - 8], [x + ex, by - 4], [x + ex, by + ey], 8);
        path(pts.slice(1, -1), 0.05, 2, true);
      }
      for (let k = 0; k < 26; k++) dot(x - 9 + (k * 7.3) % 18, by - 5 + (k * 3.7) % 11, 1, 0.25, true);
    });
  }
  kinton(29, 33, 0);
  kinton(18, 46, 16);
  kinton(40, 47, 32);
  // 生栗
  part(() => {
    poly([[48, 46], [54, 38], [56, 36], [58, 39], [63, 46], [62, 52], [56, 55], [50, 52]], [0.08, 0.6]);
    ell(56, 46, 7.5, 7.5, [0.05, 0.62]);
    ell(56, 52.5, 6.5, 3, [0.75, 1], true);
    for (let k = 0; k < 7; k++) dot(51.5 + k * 1.5, 52 + (k % 2), 1, 0.1, true);
    path([[52, 45], [53, 42], [55, 40]], 1, 2, true);
    for (const dx of [-3, 0, 3]) line(56, 38, 56 + dx, 49, 0.6, 1, true);
  });
  // 金粉
  [[10, 24], [48, 20], [40, 30], [12, 39], [53, 29], [20, 18]].forEach((s, i) => {
    const t = (f + i * 8) % 24;
    if (t < 8) spark(s[0], s[1], t < 3 || t > 5 ? 4 : 7);
    else if (t < 14) bit(s[0], s[1] + (t - 8), 1.6);
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return sweet_chestnut_kinton_mono;
},
function(){
const jalebi_sweet_mono = (() => {
  // ジャレビ　1bit 12fps 48コマ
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

view(1, 34, 40);
function scene(f, p) {
  ell(34, 50, 28, 11.5, [0.55, 1]);
  ell(34, 49, 25, 9, (x, y, u, w) => light(0.75, 1, -u, -w));
  for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; line(34 + Math.cos(a) * 25.5, 49.6 + Math.sin(a) * 9.8, 34 + Math.cos(a) * 27, 49.8 + Math.sin(a) * 10.8, 0, 2); }
  ell(34, 52, 17, 5, (x, y) => ((Math.floor(x * 2) + Math.floor(y * 2)) % 3 ? 0.55 : 0.2));
  function coil(cx, cy, r, turn, ph) {
    const pts = [];
    for (let k = 0; k <= 34; k++) {
      const t = k / 34, a = turn + t * TAU * 2.25, rr = 1 + t * (r - 1);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.75]);
    }
    part(() => {
      tube(pts, 2.2, 2.5, [0.15, 0.85]);
      // 渦を巡る艶
      const h = Math.floor(((f + ph) % 24) / 24 * 34);
      for (let k = 0; k < 6; k++) {
        const a = pts[Math.min(34, h + k)], b = pts[Math.min(34, h + k + 1)];
        line(a[0], a[1] - 0.7, b[0], b[1] - 0.7, 1, 3, true);
      }
      for (let k = 4; k < 34; k += 6) dot(pts[k][0], pts[k][1] - 0.9, 1.4, 1, true);
      // 巻きの間の溝
      const gap = (r - 1) / 2.25 / 2;
      const groove = pts.map((q, i) => { const a = turn + i / 34 * TAU * 2.25; return [q[0] + Math.cos(a) * gap, q[1] + Math.sin(a) * gap * 0.75]; });
      path(groove.slice(0, 29), 0, 2, true);
    });
  }
  coil(23, 31, 13, 0.4, 0);
  coil(45, 33, 13, 2.6, 8);
  coil(33, 45, 14, 4.4, 16);
  // 蜜の滴
  for (const [x, y, off] of [[12, 34, 0], [55, 38, 12], [24, 54, 6]]) {
    const t = (f + off) % 24;
    part(() => {
      const len = t < 14 ? t / 3 : 1;
      cap(x, y, x, y + len, 1.2, t < 14 ? 1.7 : 0.9, [0.3, 0.9]);
      dot(x - 0.4, y + len - 0.4, 1.3, 1);
    });
    if (t >= 14 && t < 22) {
      const d = t - 14, yy = y + 6 + d * d * 0.22;
      if (yy < 61) fx(() => { ell(x, yy + 0.6, 1.2, 1.4, [0.4, 1]); line(x, yy - 1.4, x, yy, 0.8, 2); });
    }
  }
  if (f % 16 < 8) {
    const s = [[18, 22], [52, 26], [40, 40]][Math.floor(f / 16)];
    spark(s[0], s[1], f % 16 < 4 ? 8 : 4);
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
return jalebi_sweet_mono;
},
function(){
const tres_tamales_mono = (() => {
  // タマル　1bit 12fps 48コマ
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

view(1, 34, 37);
function scene(f, p) {
  const bob = Math.sin(p);
  // 敷いた皮
  part(() => {
    poly([[4, 50], [18, 43], [42, 41], [64, 49], [52, 58], [24, 61]], [0.3, 0.75]);
    for (const [a, b, c, d] of [[8, 50, 60, 50], [14, 54, 50, 57], [16, 47, 44, 44], [10, 52, 40, 60], [34, 43, 60, 49]]) line(a, b, c, d, 0.08, 1, true);
  });
  // 結んだ一個
  part(() => {
    poly([[8, 21], [14, 25], [14, 37], [7, 42], [6, 36], [9, 31], [5, 26]], [0.45, 0.95]);
    poly([[52, 22], [46, 26], [46, 38], [53, 43], [54, 36], [51, 31], [55, 27]], [0.4, 0.9]);
    for (const [x, y] of [[6, 24], [6, 38], [9, 32]]) line(x, y, 14, 31, 0, 1, true);
    for (const [x, y] of [[54, 24], [54, 40], [52, 32]]) line(x, y, 46, 32, 0, 1, true);
  });
  part(() => {
    poly([[13, 25], [20, 21], [40, 21], [47, 26], [47, 37], [40, 42], [20, 42], [13, 37]], [0.55, 1]);
    for (const y of [24.5, 27.5, 30.5, 33.5, 36.5, 39]) line(14, y, 46, y + 1, 0.15, 1, true);
    line(17, 23, 43, 23, 1, 2, true);
  });
  part(() => {
    for (const x of [16, 44]) { cap(x, 22, x - 0.5, 41, 0.9, 0.9, 0.05); line(x - 0.4, 24, x - 0.8, 39, 0.9, 1); }
    for (const [x, a, b, c] of [[16, 12, 19, 18], [44, 41, 48, 18]]) { line(x, 22, a, b, 0.7, 3); line(x, 22, c, b - 1, 0.7, 3); dot(x, 22, 3, 0.3); }
  });
  // 開いた一個
  part(() => {
    poly([[18, 46], [28, 36], [48, 33], [63, 39], [58, 52], [44, 60], [27, 57]], [0.5, 0.95]);
    for (const [x, y] of [[30, 57], [44, 58], [56, 50], [60, 41], [36, 58]]) line(40, 47, x, y, 0.1, 1, true);
    line(22, 45, 34, 38, 1, 2, true);
  });
  part(() => {
    ell(41, 45, 15, 9, [0.68, 1]);
    cap(29, 49, 52, 41, 5, 5, [0.68, 1]);
    for (let k = 0; k < 40; k++) dot(28 + (k * 11.3) % 27, 39 + (k * 7.7) % 13, 1, 0.3, true);
  });
  part(() => {
    ell(42, 43, 8, 4.5, [0.05, 0.45]);
    ell(36, 45, 4, 3, [0.1, 0.5]); ell(48, 41, 4, 3, [0.1, 0.5]);
    for (const [x, y] of [[38, 42], [45, 44], [42, 40]]) { ell(x, y, 1.4, 1.1, 0.95); dot(x, y, 1.2, 0.2); }
    for (const [x, y] of [[35, 46], [49, 40], [44, 41], [40, 45]]) line(x, y, x + 1.2, y - 0.4, 1, 1);
  });
  part(() => { poly([[17, 46], [27, 50], [34, 58], [23, 57]], [0.5, 1]); line(19, 47, 30, 56, 0.1, 1, true); line(18, 50, 26, 56, 0.2, 1, true); });
  dot(34, 40 + bob, 2, 1);
  steam(30, 17, f, 0, 9);
  steam(41, 30, f, 8, 14);
  steam(52, 33, f, 16, 14);
  if (f % 24 < 8) spark(47, 45, f % 24 < 4 ? 7 : 4);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return tres_tamales_mono;
},
function(){
const khachapuri_boat_mono = (() => {
  // ハチャプリ　1bit 12fps 48コマ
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

view(1, 34, 36);
function scene(f, p) {
  const jig = Math.sin(p * 4) * (f < 24 ? 1 : 0.4);
  // 舟形の生地
  part(() => {
    poly([[6, 33], [11, 36], [18, 27], [34, 23], [50, 27], [57, 36], [62, 33], [59, 43], [50, 54], [34, 59], [18, 54], [9, 43]], [0.2, 0.75]);
    ell(8, 35, 2.8, 2.8, [0.15, 0.7]); ell(60, 35, 2.8, 2.8, [0.15, 0.7]);
  });
  part(() => {
    tube(bez([10, 37], [20, 20], [48, 20], [58, 37], 16), 3.4, 3.4, [0.3, 0.92]);
    tube(bez([10, 38], [19, 60], [49, 60], [58, 38], 16), 4.2, 4.2, [0.25, 0.85]);
    for (const [x, y] of [[20, 53], [34, 56], [47, 53], [24, 26], [43, 26]]) { line(x - 1, y + 1, x + 3, y - 1, 0.05, 2, true); line(x - 1, y - 0.2, x + 2, y - 1.6, 1, 1, true); }
    for (let k = 0; k < 50; k++) dot(9 + (k * 13.7) % 50, 23 + (k * 7.9) % 36, 1, k % 3 ? 0.1 : 1, true);
  });
  // 溶けたチーズ
  part(() => {
    poly([[11, 39], [19, 32], [34, 28], [49, 32], [57, 39], [49, 48], [34, 52], [19, 48]], [0.8, 1]);
    for (const [x, y] of [[20, 40], [27, 46], [44, 45], [48, 37], [25, 34]]) path([[x, y], [x + 2, y + 1], [x + 4, y + 0.4]], 0.25, 1, true);
  });
  // チーズの泡
  for (const [x, y, off] of [[18, 40, 0], [48, 41, 9], [24, 46, 17], [44, 34, 5], [40, 48, 13]]) {
    const t = (f + off) % 24;
    if (t < 16) {
      const r = 1.2 + Math.floor(t / 6);
      ell(x, y, r + 0.3, r, 0.1); ell(x, y - 0.2, r - 0.5, r - 0.6, [0.7, 1]); dot(x - r * 0.3, y - r * 0.4, 1, 1);
    } else if (t < 19) { dot(x - 2, y, 1.4, 0); dot(x + 2, y, 1.4, 0); dot(x, y - 2, 1.4, 0); }
  }
  // 卵黄
  part(() => { ell(34, 39 - jig * 0.5, 9.5 + jig, 7.5 - jig, [0.18, 0.72]); });
  ell(30.5 + jig * 0.5, 36, 2.4, 1.6, 1); dot(34.5 + jig * 0.5, 34.5, 1.4, 1);
  // バター
  const by = Math.sin(p * 2) * 0.6;
  part(() => {
    poly([[42, 37 + by], [50, 35 + by], [53, 39 + by], [45, 41 + by]], 1);
    poly([[42, 37 + by], [45, 41 + by], [45, 45 + by], [42, 42 + by]], 0.35);
    poly([[45, 41 + by], [53, 39 + by], [53, 43 + by], [45, 45 + by]], 0.65);
    path([[42, 37 + by], [45, 41 + by], [53, 39 + by]], 0, 1);
    line(45, 41 + by, 45, 45 + by, 0, 1);
  });
  for (const [x, y] of [[22, 36], [29, 48], [39, 31]]) { line(x, y, x + 1.2, y + 0.8, 0.05, 2); }
  steam(21, 24, f, 0, 10);
  steam(35, 20, f, 9, 9);
  steam(49, 24, f, 17, 10);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return khachapuri_boat_mono;
},
function(){
const semla_bun_mono = (() => {
  // セムラ　1bit 12fps 48コマ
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
  const lift = 2 * Math.sin(p);
  const wob = Math.sin(p * 2 + 1);
  // 下のパン
  part(() => {
    ell(34, 49, 25, 12, [0.12, 0.6]);
    poly([[9, 43], [59, 43], [57, 52], [47, 59], [21, 59], [11, 52]], [0.2, 0.8]);
    ell(34, 43, 25, 5, [0.75, 1]);
    for (let k = 0; k < 40; k++) dot(12 + (k * 13.3) % 45, 47 + (k * 5.9) % 12, 1, k % 3 ? 0.08 : 0.95, true);
    path([[13, 50], [18, 55], [26, 57]], 0.95, 2, true);
  });
  // 木の実餡
  part(() => {
    ell(34, 43, 22, 4.5, [0.05, 0.4]);
    for (let x = 14; x < 55; x += 3) { dot(x, 43 + (x % 5) - 2, 1.8, 0.85, true); dot(x + 1.5, 45, 1.2, 0, true); }
  });
  // 白いクリーム
  const cream = [0.66, 1];
  for (const x of [16, 25, 34, 43, 52]) part(() => { ell(x + (x === 34 ? 0 : wob * (x < 34 ? -0.5 : 0.5)), 39, 6.5, 5.5, cream); });
  for (const x of [22, 46, 34]) part(() => { ell(x + wob * 0.6, 34, 7, 5.5, cream); line(x - 3 + wob * 0.6, 35, x + 2 + wob * 0.6, 32, 0.5, 1, true); });
  part(() => { ell(34 + wob, 30, 9, 5, cream); path([[29 + wob, 31], [33 + wob, 28.5], [37 + wob, 29.5]], 0.35, 1, true); });
  // 浮いた蓋
  const y = 17 + lift;
  part(() => {
    poly([[15, y + 5], [18, y - 2], [25, y - 7], [34, y - 8], [43, y - 7], [50, y - 2], [53, y + 5], [45, y + 7], [34, y + 8], [23, y + 7]], [0.12, 0.65]);
    ell(34, y, 18, 7, [0.18, 0.72]);
    line(17, y + 5, 51, y + 5, 0.92, 2, true);
    ell(33, y - 4, 10, 3, (x, yy) => (rnd(x * 2.3, yy * 2.3) > 0.3 ? 1 : 0.6), true);
    for (let k = 0; k < 40; k++) dot(21 + (k * 13) % 27, y - 6 + (k * 7) % 8, 1.2, 1, true);
  });
  for (let k = 0; k < 14; k++) {
    const t = ((f + k * 7) % 24) / 24;
    const x = 9 + (k * 17) % 50 + Math.sin(t * TAU + k) * 1.5;
    const yy = y + 2 + t * 20;
    if (x < 15 || x > 53 || t < 0.3) bit(x, yy, k % 4 === 0 ? 2.2 : 1.3);
  }
  if (f % 24 < 8) spark(f < 24 ? 12 : 56, 28, f % 24 < 4 ? 8 : 4);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return semla_bun_mono;
},
function(){
const halo_halo_mono = (() => {
  // ハロハロ　1bit 12fps 48コマ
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

view(0.98, 35, 34);
function scene(f, p) {
  const melt = f % 48;
  // ガラス器
  part(() => { poly([[16, 25], [52, 25], [47, 53], [42, 56], [26, 56], [21, 53]], 0.95); });
  part(() => { ell(34, 60, 13, 3, [0.4, 1]); poly([[31, 55], [37, 55], [37, 60], [31, 60]], 0.6); line(32, 55, 32, 60, 1, 2); });
  // 層：色豆
  part(() => {
    poly([[20, 43], [48, 43], [46, 52], [41, 55], [27, 55], [22, 52]], 0.05);
    for (let k = 0; k < 18; k++) {
      const x = 24 + (k % 6) * 4 + (k / 6 | 0) % 2 * 2, yy = 46 + (k / 6 | 0) * 3;
      ell(x, yy, 2, 1.6, [[0.3, 0.7], [0.8, 1], [0.05, 0.35]][k % 3]); dot(x - 0.5, yy - 0.5, 1, 1);
    }
  }, false);
  // 寒天
  poly([[19, 37], [49, 37], [48, 43], [20, 43]], 0.35);
  for (let k = 0; k < 6; k++) {
    const x = 20.5 + k * 4.8, yy = 38 + k % 2;
    part(() => { poly([[x, yy], [x + 3.8, yy], [x + 3.8, yy + 3.8], [x, yy + 3.8]], [0.9, 0.55, 0.3][k % 3] ); line(x + 0.5, yy + 0.7, x + 2.4, yy + 0.7, 1, 1); });
  }
  // 砕氷
  poly([[17, 27], [51, 27], [49, 37], [19, 37]], (x, yy) => (rnd(x * 1.6, yy * 1.6) > 0.72 ? 0.45 : 1));
  line(19, 37, 49, 37, 0, 2);
  // ガラスの反射と縁
  line(20, 29, 24, 51, 1, 3, true); line(21.6, 29, 25.4, 50, 0.1, 1, true); line(47, 29, 44, 50, 1, 2, true);
  part(() => { poly([[15, 24], [54, 24], [54, 26], [15, 26]], 0.7); line(17, 24.5, 30, 24.5, 1, 2); });
  // 匙
  part(() => { cap(47, 23, 56, 10, 1.6, 1.6, [0.4, 1]); ell(57, 10, 3.5, 4.5, [0.3, 1]); line(56, 8, 55.5, 11, 1, 2); });
  // 氷の山と芋アイス
  part(() => {
    const ice = (x, yy) => (rnd(x * 2, yy * 2) > 0.8 ? 0.5 : 1);
    ell(34, 23, 17, 5, ice); ell(22, 22, 5, 4, ice); ell(47, 22, 5, 4, ice);
  });
  part(() => {
    const ube = [0.08, 0.62];
    ell(32, 15, 11, 9, ube);
    ell(32, 21, 12.5, 3.5, ube);
    for (let x = 22; x < 44; x += 4) ell(x, 22 + (x % 3) * 0.5, 2.2, 1.8, ube);
    for (let k = 0; k < 14; k++) dot(25 + (k * 7.3) % 15, 9 + (k * 5.1) % 11, 1.1, 0.85, true);
    path([[25, 14], [27, 10], [31, 8]], 1, 2, true);
  });
  // とろける滴
  const d = melt < 36 ? melt / 6 : 6;
  part(() => {
    cap(24, 21, 23, 24 + d * 0.5, 1.6, 1.1, 0.25);
    cap(39, 22, 40, 24 + d, 1.4, 1.2, 0.25);
    dot(39.6, 24 + d - 0.5, 1.2, 1);
  });
  if (melt >= 36) { const yy = 31 + (melt - 36) * 1.1; bit(40, yy, 2.4, 0.35); }
  part(() => { ell(44, 19, 5, 3.5, [0.6, 1]); line(42, 19, 45, 18, 0.4, 1); });
  if (f % 24 < 8) spark(f < 24 ? 12 : 57, f < 24 ? 16 : 34, f % 24 < 4 ? 8 : 4);
  if (f % 12 < 6) spark(45, 33, 4);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return halo_halo_mono;
}
]);
