window.pixelBatch("4411-mono",[
function(){
const binturong_mono = (() => {
  // ビントロング　1bit 12fps 48コマ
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

view(0.99, 34, 34);
function scene(f, p) {
  const yawn = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 30 ? 1 : f < 38 ? (38 - f) / 8 : 0;
  const curl = Math.sin(p);
  // 黒い毛並み（白い毛筋で量感を出す）
  function fur(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, [0, 0.42]);
    for (let k = 0; k < 28; k++) {
      const a = k / 28 * TAU, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(x - Math.cos(a), y - Math.sin(a), x + Math.cos(a) * 1.8, y + Math.sin(a) * 1.8 + 0.8, 0.05, 2);
    }
    for (let k = 0; k < 34; k++) {
      const x = cx + ((k * 13) % 29 - 14) / 15.5 * rx, y = cy + ((k * 7) % 23 - 11) / 12.5 * ry;
      line(x, y, x - 0.9, y + 1.8, (x - cx) / rx + (y - cy) / ry < 0 ? 1 : 0.7, 1, true);
    }
  }
  // 太い尾
  part(() => {
    const c = curl * 4;
    tube(bez([45, 35], [62, 33], [60 - c * 0.3, 59], [46 + c * 0.7, 56 - curl * 2], 16), 5.5, 4, [0.02, 0.5]);
    tube(bez([46 + c * 0.7, 56 - curl * 2], [38 + c, 54], [43 + c, 47 + curl], [50 + c * 0.6, 51], 10), 4, 2.5, [0.02, 0.5]);
    for (const [x, y] of [[52, 36], [54, 40], [55, 45], [55, 49], [52, 53], [48, 56]]) { line(x, y, x + 3, y + 2, 1, 1, true); line(x - 2, y + 0.5, x, y + 2.5, 0.8, 1, true); }
  });
  // 枝
  part(() => {
    tube([[8, 49], [20, 47], [40, 49], [58, 46]], 3.6, 3, [0.4, 0.95]);
    cap(14, 49, 10, 56, 2, 1.2, [0.35, 0.85]);
    for (let x = 10; x < 55; x += 6) { line(x, 48, x + 4, 48.3, 0, 1, true); line(x + 2, 50.5, x + 5, 50.2, 0, 1, true); }
  });
  part(() => { for (const [x, y, a] of [[9, 57, 3.5], [14, 59, 3], [58, 42, 2.8]]) { ell(x, y, a, a * 0.7, [0.3, 0.8]); line(x - a * 0.7, y, x + a * 0.7, y - 0.4, 1, 1); } });
  // 胴
  part(() => fur(37, 34, 17, 13));
  // 足
  for (const [x0, x1] of [[46, 48], [27, 24]]) {
    part(() => { cap(x0, 40, x1, 48, 4.5, 3.2, [0, 0.35]); for (let k = 0; k < 3; k++) line(x1 - 2 + k * 2, 49, x1 - 2.3 + k * 2, 51, 1, 2); });
  }
  // 房のある耳
  const hy = -yawn + 1;
  part(() => {
    poly([[8, 18 + hy], [6, 4 + hy], [17, 13 + hy]], [0, 0.45]);
    poly([[29, 13 + hy], [40, 4 + hy], [38, 19 + hy]], [0, 0.45]);
    for (const [x, s] of [[6, -1], [40, 1]]) {
      line(x, 4 + hy, x - s, 13 + hy, 0, 2);
      line(x - s * 3, 9 + hy, x - s * 7, 14 + hy, 1, 2);
      line(x - s * 2, 8 + hy, x - s * 3, 15 + hy, 0.8, 1, true);
    }
  });
  // 頭
  part(() => {
    fur(23, 25 + hy, 14, 12);
    ell(23, 30 + hy + yawn * 2, 9, 7 + yawn * 2, [0.45, 0.95]);
  });
  if (yawn < 0.5) {
    for (const x of [17, 29]) {
      if (yawn > 0 || f % 48 === 44) line(x - 2, 23 + hy, x + 2, 24 + hy, 1, 2);
      else { ell(x, 23 + hy, 2.9, 2.9, 1); ell(x, 23 + hy, 2, 2.3, 0); dot(x - 0.7, 22.2 + hy, 1.4, 1); }
    }
  } else {
    for (const x of [17, 29]) path([[x - 3, 24 + hy], [x, 22 + hy], [x + 3, 24 + hy]], 1, 2);
  }
  part(() => { ell(23, 28 + hy, 3, 2, [0, 0.35]); dot(22, 27 + hy, 1.4, 1); });
  if (yawn > 0) {
    const o = yawn * 5;
    part(() => {
      ell(23, 33 + hy + o * 0.5, 4 + yawn * 2, 1 + o, 0);
      ell(23, 34 + hy + o, 3 * yawn + 1, 2 * yawn, [0.35, 0.8]);
    });
    if (yawn > 0.6) { line(20, 32.5 + hy, 20.5, 35 + hy, 1, 3); line(26, 32.5 + hy, 25.5, 35 + hy, 1, 3); }
  } else {
    path([[20, 33 + hy], [23, 32 + hy], [26, 33 + hy]], 0, 2);
    line(23, 30 + hy, 23, 32 + hy, 0, 2);
  }
  for (const s of [-1, 1]) {
    for (const [y0, y1] of [[30, 27], [31, 30], [32, 33]]) {
      line(23 + s * 6, y0 + hy, 23 + s * 17, y1 + hy, 0, 3);
      line(23 + s * 6, y0 + hy, 23 + s * 17, y1 + hy, 1, 1);
    }
  }
  if (yawn >= 1) bit(33, 27.5 + hy, 2.4);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return binturong_mono;
},
function(){
const aardwolf_mono = (() => {
  // アードウルフ　1bit 12fps 48コマ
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

view(0.98, 33, 35);
function scene(f, p) {
  const lick = f < 12 ? 0 : f < 18 ? (f - 12) / 6 : f < 38 ? 1 : f < 44 ? (44 - f) / 6 : 0;
  const tongue = lick === 1 ? Math.abs(Math.sin((f - 18) * Math.PI / 5)) : 0;
  const perk = f % 24 < 3 ? 1 : 0;
  const hx = -lick + 3, hy = lick * 13;
  const coat = [0.55, 0.95];
  // 奥の脚
  part(() => {
    cap(30, 40, 31, 57, 3, 2, 0.35); cap(48, 40, 50, 57, 3.5, 2, 0.35);
    cap(31, 57, 28, 58, 2, 2, 0.05); cap(50, 57, 47, 58, 2, 2, 0.05);
  });
  // 胴の縞
  part(() => {
    ell(38, 36, 15, 10, coat);
    ell(27, 36, 9, 11, coat);
    for (const x of [28, 34, 40, 46]) tube([[x, 26], [x + 2.2, 35], [x, 45]], 1.7, 0.6, 0, true);
    for (let k = 0; k < 60; k++) { const x = 20 + (k * 11.3) % 33, y = 27 + (k * 5.3) % 18; line(x, y, x + 1.2, y + 0.3, 0.2, 1, true); }
  });
  // たてがみ
  part(() => {
    for (let k = 0; k < 10; k++) {
      const x = 24 + k * 2.8, h = 6 + (k % 2) * 2 + Math.sin(p * 2 + k) * 0.8;
      const top = 27 - (k > 6 ? 0 : 1);
      poly([[x - 2, top + 3], [x + 3, top - h], [x + 3.5, top + 3]], k % 3 === 1 ? 0.05 : 0.5);
      line(x, top + 1, x + 2.4, top - h + 2, k % 3 === 1 ? 0.9 : 0, 1, true);
    }
  });
  // 手前の脚
  part(() => {
    for (const [x0, x1] of [[24, 22], [43, 43]]) {
      cap(x0 + 1, 40, x1, 50, 3.2, 2.4, coat); cap(x1, 50, x1, 59, 2.4, 2.1, coat);
      cap(x1, 59, x1 - 3, 60, 2.2, 2, 0.05);
      for (const y of [44, 48, 53]) line(x1 - 3, y, x1 + 3, y + 1.2, 0, 2, true);
    }
  });
  // ふさふさの尾
  part(() => {
    const s = Math.sin(p * 2) * 1.5;
    tube(bez([48, 32], [59, 29], [59, 40], [56 + s, 51], 12), 3.5, 4.5, coat);
    ell(56 + s, 51, 4, 5.5, [0, 0.35]);
    for (let k = 0; k < 14; k++) { const x = 51 + (k * 3.7) % 9, y = 32 + (k * 5.3) % 18; line(x, y, x + 1.5, y + 2, 0.15, 1, true); }
  });
  // 首
  part(() => { tube([[28, 34], [21 + hx, 30 + hy * 0.6], [18 + hx, 26 + hy]], 6.5, 5, coat); line(22 + hx, 29 + hy * 0.7, 27, 32 + hy * 0.3, 0, 2, true); });
  // 耳
  part(() => {
    poly([[20 + hx, 20 + hy], [23 + hx + perk, 6 + hy], [28 + hx, 22 + hy]], coat);
    poly([[22 + hx, 19 + hy], [23 + hx + perk, 10 + hy], [25.5 + hx, 20 + hy]], 0.15);
  });
  part(() => {
    poly([[10 + hx, 20 + hy], [10 + hx - perk, 7 + hy], [17 + hx, 19 + hy]], coat);
    poly([[11 + hx, 19 + hy], [11 + hx - perk, 11 + hy], [14.5 + hx, 19 + hy]], 0.15);
  });
  // 細い顔
  part(() => {
    ell(18 + hx, 26 + hy, 9, 8, [0.65, 1]);
    poly([[11 + hx, 24 + hy], [3 + hx, 32 + hy], [5 + hx, 35 + hy], [17 + hx, 33 + hy]], [0.08, 0.4]);
    ell(4.5 + hx, 33 + hy, 2, 2, 0);
    dot(4 + hx, 32 + hy, 1.2, 1);
  });
  eye(15 + hx, 23 + hy, f % 48 > 44);
  line(13 + hx, 20 + hy, 18 + hx, 20.5 + hy, 0, 3);
  line(5 + hx, 35 + hy, 13 + hx, 34 + hy, 0, 2);
  line(22 + hx, 28 + hy, 25 + hx, 31 + hy, 0, 2);
  // 長い舌
  if (lick > 0.5) {
    const len = 3 + tongue * 4;
    part(() => {
      const pts = [[9 + hx, 36 + hy], [8 + hx - tongue * 2, 36 + hy + len], [5 + hx - tongue * 2, 37 + hy + len]];
      tube(pts, 2, 1.6, [0.45, 0.9]);
      path(pts, 0.1, 1, true);
    });
  }
  // 小石
  part(() => { ell(9, 61, 2, 1.4, [0.4, 1]); ell(16, 62, 1.6, 1.2, [0.3, 0.8]); ell(38, 61, 2.5, 1.5, [0.3, 0.8]); });
  if (lick === 1 && tongue < 0.4) { bit(5, 58, 1.8); bit(15, 57, 1.8); }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return aardwolf_mono;
},
function(){
const douc_langur_mono = (() => {
  // アカアシドゥクラングール　1bit 12fps 48コマ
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

view(0.99, 35, 34);
function scene(f, p) {
  const chew = f % 8 < 4 ? 0 : 1;
  const bob = f % 16 < 8 ? 0 : 1;
  const sway = Math.sin(p) * 4;
  // 赤い脚の点描模様
  const red = (x, y, u, w) => (((Math.round(DX(x)) % 4 === 0) && (Math.round(DY(y)) % 4 === 0)) ? 0.9 : light(0.02, 0.4, u, w));
  // 枝
  part(() => {
    tube([[9, 55], [30, 53], [58, 56]], 3.4, 3, [0.4, 0.95]);
    for (let x = 11; x < 56; x += 6) { line(x, 54, x + 3.5, 54, 0, 1, true); line(x + 2, 56, x + 4, 56, 0, 1, true); }
  });
  // 長い白い尾
  part(() => { tube(bez([45, 46], [57, 42], [48 + sway * 0.7, 59], [54 + sway * 0.7, 59], 16), 2.8, 2, [0.75, 1]); });
  // 胴
  part(() => {
    ell(36, 39, 13, 14, [0.2, 0.7]);
    for (let k = 0; k < 40; k++) { const x = 25 + (k * 7.3) % 22, y = 28 + (k * 5.7) % 23; line(x, y, x - 0.8, y + 1.6, k % 3 ? 0.1 : 0.9, 1, true); }
  });
  // 赤い脚と黒い足先
  part(() => { tube([[43, 45], [53, 40], [49, 53]], 5, 3, red); cap(49, 53, 45, 54, 2.6, 2.4, 0.04); });
  part(() => { tube([[30, 47], [17, 43], [20, 53]], 5.5, 3, red); cap(20, 53, 25, 54, 2.8, 2.4, 0.04); });
  // 白い腕
  part(() => { tube([[44, 33], [46, 42], [36, 42]], 4, 2.6, [0.75, 1]); });
  // 頭と白いひげ
  const y = bob + 2;
  part(() => {
    ell(20, 20 + y, 3, 3.5, [0.3, 0.8]); ell(50, 20 + y, 3, 3.5, [0.3, 0.8]);
    ell(35, 18 + y, 14, 13, [0.15, 0.62]);
    for (const s of [-1, 1]) {
      poly([[35 + s * 9, 17 + y], [35 + s * 19, 25 + y], [35 + s * 14, 25 + y], [35 + s * 17, 31 + y], [35 + s * 10, 28.5 + y], [35 + s * 8, 33 + y], [35 + s * 4, 27 + y]], 1);
      for (const [a, b] of [[17, 24], [15, 29], [9, 31]]) line(35 + s * 9, 23 + y, 35 + s * a, b + y, 0.2, 1, true);
    }
    ell(35, 29 + y, 7, 4, 1);
  });
  // 橙の顔
  part(() => {
    const face = [0.55, 0.85];
    ell(30.5, 19 + y, 6, 6.5, face); ell(39.5, 19 + y, 6, 6.5, face); ell(35, 24 + y, 8, 6, face);
  });
  line(25, 11 + y, 34, 13 + y, 0, 3); line(36, 13 + y, 45, 11 + y, 0, 3);
  for (const x of [30, 40]) {
    if (f % 48 > 43) line(x - 2, 18 + y, x + 2, 18 + y, 0, 2);
    else eye(x, 18 + y, false, 1.7);
  }
  part(() => { ell(35, 25 + y, 5, 3.6, [0.85, 1]); });
  dot(33.3, 24 + y, 1.4, 0); dot(36.7, 24 + y, 1.4, 0);
  path([[32, 26 + y], [35, 27 + y], [38, 26 + y]], 0, 2);
  if (chew) ell(35, 27.8 + y, 2.4, 1.2, 0);
  // 葉と手
  part(() => {
    poly([[29, 30 + chew], [21, 27 + chew], [11, 32], [18, 39.5], [27, 37]], [0.3, 0.8]);
    line(12, 32, 30, 33 + chew, 1, 2, true);
    for (const x of [17, 22, 26]) { line(x, 33, x - 2.5, 29.5, 0, 1, true); line(x, 33, x - 2.5, 36.5, 0, 1, true); }
  });
  part(() => { tube([[27, 34], [22, 44], [28, 36]], 4, 2.6, [0.75, 1]); });
  part(() => { ell(29, 34 + chew, 3, 2.8, 0.1); line(27.5, 33 + chew, 30.5, 32.5 + chew, 0.9, 1, true); });
  if (chew) { bit(27, 28, 1.8); bit(42, 31 + f % 8, 1.8); }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return douc_langur_mono;
},
function(){
const golden_pheasant_mono = (() => {
  // キンケイ　1bit 12fps 48コマ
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

view(0.97, 34, 34);
function scene(f, p) {
  const fan = Math.max(0, Math.sin(p));
  const turn = Math.sin(p * 2) * 2;
  const nod = f % 24 < 6 ? 1 : 0;
  const wave = Math.sin(p * 2) * 1.6;
  // 長い斑の尾
  part(() => {
    tube(bez([36, 37], [48, 30], [56, 44 + wave], [63, 56 + wave], 16), 5.5, 1, [0.45, 0.95]);
    for (let k = 0; k < 48; k++) {
      const x = 39 + (k * 11.3) % 24, y = 34 + (x - 40) * 0.9 + (k * 1.7) % 9 - 3;
      dot(x, y, 2, 0, true);
    }
  });
  part(() => {
    tube(bez([36, 42], [44, 42], [48, 52], [54 + wave, 61], 14), 3, 1, 0.2);
    tube(bez([38, 36], [52, 26 - wave], [58, 34], [63, 42 - wave], 14), 2.4, 1, [0.7, 1]);
  });
  // 脚
  part(() => {
    for (const x of [23, 31]) {
      cap(x, 47, x - 1, 57, 1.4, 1.2, 0.7);
      cap(x - 1, 58, x - 5, 59, 1, 1, 0.7); cap(x - 1, 58, x + 2, 59, 1, 1, 0.7);
    }
  });
  // 赤い腹
  part(() => {
    ell(30, 40, 14, 10, [0.08, 0.5]); ell(27, 46, 8, 4, [0.05, 0.4]);
    for (let y = 40; y < 49; y += 3) for (let x = 19 + (y % 2) * 1.5; x < 40; x += 3.5) path([[x, y], [x + 1, y + 1], [x + 2, y]], 0.85, 1, true);
  });
  // 背と翼
  part(() => { ell(37, 34, 10, 6, [0.7, 1]); for (let x = 31; x < 46; x += 3) line(x, 31, x + 2, 34, 0.25, 1, true); });
  part(() => {
    poly([[28, 35], [40, 34], [50, 41], [38, 46], [30, 43]], [0.15, 0.6]);
    for (const [x, y] of [[33, 38], [38, 39], [36, 42], [42, 41]]) { line(x, y, x + 3, y + 1, 0, 2, true); line(x, y - 1.2, x + 3, y - 0.2, 1, 1, true); }
    line(34, 45, 49, 42, 0.95, 2, true);
  });
  part(() => { ell(31, 33, 6, 4, [0.15, 0.55]); for (let x = 27; x < 36; x += 3) dot(x, 33, 1.4, 1, true); });
  // 縞の襟飾り（扇のように開く）
  const hx = 22 + turn, hy = 18 + nod;
  const w = fan * 4;
  part(() => {
    poly([[hx - 2, hy - 2], [hx + 9, hy - 2], [hx + 14 + w, hy + 9], [hx + 9 + w, hy + 18 + w * 0.5], [hx + 2, hy + 14], [hx - 4 - w * 0.6, hy + 11]], 1);
    for (let k = 0; k < 4; k++) {
      const r = 5 + k * 3.6 + w * k / 4;
      const pts = [];
      for (let i = 0; i <= 8; i++) { const a = -0.2 + i * 0.27; pts.push([hx + 1 + Math.cos(a) * r, hy + Math.sin(a) * r]); }
      tube(pts, 0.85, 0.85, 0, true);
    }
  });
  // 頭
  part(() => { ell(hx, hy + 1, 7, 6.5, [0.6, 1]); ell(hx - 1, hy + 4, 4.5, 3.5, [0.3, 0.7]); });
  // 金の冠羽
  part(() => {
    const c1 = bez([hx - 4, hy - 3], [hx - 2, hy - 12], [hx + 10, hy - 11], [hx + 17, hy - 2 + wave], 14);
    const c2 = bez([hx - 1, hy - 3], [hx + 5, hy - 8], [hx + 11, hy - 4], [hx + 14, hy + 4 + wave], 12);
    tube(c1, 3, 1, [0.75, 1]); tube(c2, 2, 0.8, [0.75, 1]);
    path(c1.slice(1, 13), 0.2, 1, true); path(c2.slice(1, 11), 0.2, 1, true);
  });
  part(() => { poly([[hx - 6, hy], [hx - 13, hy + 4], [hx - 6, hy + 5]], 0.75); });
  line(hx - 11, hy + 3.4, hx - 7, hy + 3, 0, 1);
  if (f % 48 > 44) line(hx - 3.5, hy + 0.5, hx - 0.5, hy + 0.5, 0, 2);
  else eye(hx - 2, hy + 0.5, false, 1.5);
  if (f % 24 >= 12 && f % 24 < 18) spark(hx + 8, hy - 9, 7);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return golden_pheasant_mono;
},
function(){
const fairy_pitta_mono = (() => {
  // ヤイロチョウ　1bit 12fps 48コマ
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

view(1, 33.5, 35);
function scene(f, p) {
  const t = f % 24;
  const jump = t < 12 ? Math.sin(t / 12 * Math.PI) : 0;
  const h = jump * 7;
  const squash = t === 12 || t === 13 || t === 23 ? 1 : 0;
  const flick = f % 12 < 6 ? Math.sin(f % 6 / 6 * Math.PI) * 4 : 0;
  const by = 36 - h + squash;
  // 草と小石
  part(() => {
    for (const [x, s] of [[9, 0], [56, 1]]) {
      poly([[x - 3, 61], [x - 2, 55 - s], [x, 59], [x + 1, 53], [x + 3, 59], [x + 5, 56], [x + 5, 61]], [0.2, 0.75]);
      line(x + 1, 55, x + 1.5, 60, 1, 1, true);
    }
    ell(18, 61, 2.5, 1.5, [0.4, 1]); ell(46, 61, 2, 1.4, [0.3, 0.8]);
  });
  // 脚
  part(() => {
    for (const x of [27, 37]) {
      const fy = 59 - h + (jump > 0.3 ? -2 : 0);
      cap(x, by + 12, x - 1, fy, 1.3, 1.1, 0.7);
      cap(x - 1, fy, x - 5, fy + 1, 1, 1, 0.7); cap(x - 1, fy, x + 2, fy + 1, 1, 1, 0.7);
    }
  });
  // 尾
  part(() => {
    poly([[46, by], [61, by - 8 - flick], [63, by - 3 - flick], [50, by + 7]], [0.1, 0.55]);
    line(50, by + 1, 59, by - 5 - flick, 0.9, 1, true);
    line(58, by - 6 - flick, 62, by - 3 - flick, 1, 3, true);
  });
  // 淡色の胸
  part(() => {
    ell(34, by, 19, 15 - squash, [0.75, 1]);
    for (let k = 0; k < 16; k++) { const x = 19 + (k * 5.3) % 17, y = by + 1 + (k * 3.7) % 11; line(x, y, x - 0.5, y + 1.2, 0.35, 1, true); }
  });
  // 赤い下腹
  part(() => { ell(36, by + 9, 8, 6 - squash, [0.08, 0.45]); });
  // 緑の背
  part(() => {
    poly([[28, by - 15], [42, by - 12], [51, by - 3], [53, by + 4], [43, by + 1], [34, by - 6]], [0.2, 0.65]);
    for (let k = 0; k < 12; k++) { const x = 33 + (k * 7.3) % 18, y = by - 11 + (k * 3.9) % 11; path([[x, y], [x + 1, y + 1], [x + 2, y]], 0, 1, true); }
  });
  // 水色の翼
  part(() => {
    const w = jump * 5;
    poly([[32, by - 4], [44, by - 5], [55, by + 2 - w], [50, by + 7], [39, by + 7], [32, by + 2]], [0.1, 0.5]);
    poly([[36, by - 1], [46, by - 1], [50, by + 3 - w * 0.5], [39, by + 3]], 1);
    line(38, by + 1, 47, by + 1, 0.5, 1, true);
    line(40, by + 5, 54, by + 3 - w, 0, 2, true); line(43, by + 7, 52, by + 4 - w, 0.95, 1, true);
    dot(45.5, by + 4.5, 2.4, 1, true);
  });
  // 頭と黒い目の帯
  part(() => { ell(23, by - 9, 12, 11, [0.7, 1]); });
  poly([[13, by - 16], [20, by - 21], [30, by - 19], [35, by - 12], [25, by - 15]], [0.1, 0.5], true);
  line(16, by - 19, 30, by - 18, 0.9, 2, true);
  line(22, by - 20, 33, by - 15, 0, 2, true);
  tube([[12, by - 10], [22, by - 11], [34, by - 7]], 3.4, 2.4, 0, true);
  if (t > 20) line(16.5, by - 10, 20.5, by - 10, 1, 2);
  else { ell(18, by - 10, 2.8, 2.8, 1); ell(18, by - 10, 1.9, 1.9, 0); dot(17.2, by - 10.8, 1.4, 1); }
  part(() => { poly([[12, by - 10], [4, by - 7], [12, by - 4]], [0.15, 0.55]); });
  line(5, by - 7, 11, by - 7, 0, 2);
  ell(18.5, by - 4, 2, 1.2, 0.35);
  if (t >= 12 && t < 17) { const d = t - 11; bit(22 - d, 60 - d / 2, 1.8); bit(42 + d, 60 - d / 2, 1.8); }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return fairy_pitta_mono;
},
function(){
const king_cobra_hood_mono = (() => {
  // キングコブラ　1bit 12fps 48コマ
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

view(0.98, 36, 36);
function scene(f, p) {
  const sx = Math.sin(p) * 4, hx = 34 + sx, hy = 17 + Math.cos(p * 2);
  const flick = f % 12 < 6 ? [2, 5, 7, 7, 5, 2][f % 6] : 0;
  const skin = [0.3, 0.88];
  // とぐろ
  part(() => { tube(bez([52, 52], [66, 48], [62, 62], [44, 61], 12), 4, 1.5, skin); });
  function ring(cy, rx, ry) {
    part(() => {
      const pts = [];
      for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU; pts.push([34 + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      tube(pts, 5, 5, skin);
      for (let k = 1; k < 24; k += 2) {
        line(pts[k][0], pts[k][1] - 4, pts[k][0] + 1.5, pts[k][1] + 1, 0.05, 2, true);
        line(pts[k][0] + 1.4, pts[k][1] - 4, pts[k][0] + 2.9, pts[k][1] + 1, 1, 1, true);
      }
    });
  }
  ring(54, 20, 4);
  ring(48, 14, 3);
  // 持ち上げた胴
  part(() => { tube(bez([34, 50], [34 - sx, 42], [34 + sx * 0.5, 34], [hx, hy + 8], 14), 7, 5, skin); });
  // 頭巾
  part(() => {
    poly([[hx - 4, hy - 4], [hx - 12, hy + 1], [hx - 18, hy + 10], [hx - 15, hy + 20], [hx - 7, hy + 28], [hx + 7, hy + 28], [hx + 15, hy + 20], [hx + 18, hy + 10], [hx + 12, hy + 1], [hx + 4, hy - 4]], [0.3, 0.85]);
    for (let y = hy + 2; y < hy + 24; y += 3.2) {
      line(hx - 17, y + 3, hx - 8, y - 1, 0, 1, true); line(hx + 8, y - 1, hx + 17, y + 3, 0, 1, true);
    }
    for (const s of [-1, 1]) {
      ell(hx + s * 11, hy + 10, 3, 4.2, 0); ell(hx + s * 11, hy + 10, 2, 3, 1); ell(hx + s * 11, hy + 10.5, 0.9, 1.4, 0);
    }
  });
  // 腹の鱗
  part(() => {
    tube([[hx, hy + 7], [hx - sx * 0.4, hy + 18], [34 - sx * 0.3, 44], [34, 50]], 5.5, 6, [0.75, 1]);
    for (let y = hy + 9; y < 53; y += 2.8) line(hx - 9, y - 0.6, hx + 9, y - 0.6 + 0.01, 0.05, 1, true);
  });
  // 頭
  part(() => {
    ell(hx, hy, 9.5, 8, [0.35, 0.9]);
    ell(hx, hy + 4, 6, 4, [0.7, 1]);
  });
  path([[hx - 4, hy - 7], [hx, hy - 3], [hx + 4, hy - 7]], 0, 2);
  for (const s of [-1, 1]) {
    const ex = hx + s * 5;
    ell(ex, hy - 1, 2.7, 2.3, 1); line(ex, hy - 2.6, ex, hy + 0.6, 0, 3);
    line(ex - s * 3.2, hy - 5, ex + s * 3, hy - 2.8, 0, 3);
  }
  dot(hx - 2, hy + 3, 1.5, 0); dot(hx + 2, hy + 3, 1.5, 0);
  path([[hx - 6, hy + 5], [hx - 3, hy + 6], [hx + 3, hy + 6], [hx + 6, hy + 5]], 0, 2);
  // 二股の舌
  if (flick) {
    fx(() => {
      const y = hy + 7;
      line(hx, y, hx, y + flick, 0.3, 3);
      line(hx, y + flick, hx - 2.4, y + flick + 2.4, 0.3, 3); line(hx, y + flick, hx + 2.4, y + flick + 2.4, 0.3, 3);
    });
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
return king_cobra_hood_mono;
},
function(){
const sea_hare_mono = (() => {
  // アメフラシ　1bit 12fps 48コマ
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

view(1.02, 34.5, 40);
function scene(f, p) {
  const stretch = Math.sin(p * 2) * 2;
  const bump = x => Math.sin(p * 2 - x * 0.22) * 2;
  const slide = (f / 2) % 24;
  const body = [0.1, 0.68];
  // 小石と海藻
  part(() => {
    for (let k = 0; k < 4; k++) {
      const x = 8 + (k * 14 + 48 - slide * 2) % 48;
      ell(x, 59 + k % 2, 3.5 - k % 2, 2, k % 2 ? [0.4, 1] : [0.25, 0.7]);
    }
  });
  part(() => {
    const w = Math.sin(p) * 2;
    const pts = [[58, 60], [61, 52], [57 + w, 45], [60 + w, 39]];
    tube(pts, 2, 1, [0.25, 0.8]); path(pts, 0.95, 1, true);
  });
  // 柔らかい体
  part(() => {
    tube([[16 - stretch, 46], [23, 43 + bump(23)], [35, 40 + bump(35)], [46, 44 + bump(46)], [56 + stretch * 0.5, 52]], 9, 3.5, body);
    ell(34, 43 + bump(34) * 0.5, 17, 12, body);
  });
  // 足の縁
  part(() => {
    const pts = [];
    for (let x = 14; x <= 56; x += 6) pts.push([x, 53 + bump(x * 2) * 0.7]);
    tube(pts, 3.2, 2.2, [0.55, 0.95]);
    for (let x = 17; x <= 53; x += 4) line(x, 52 + bump(x * 2) * 0.7, x + 0.6, 55 + bump(x * 2) * 0.7, 0.1, 1, true);
  });
  // 背のひらひら膜
  part(() => {
    const pts = [[24, 36 + bump(23)]];
    for (let x = 26; x <= 50; x += 3) pts.push([x, 25 + (x > 40 ? (x - 40) * 1.1 : 0) + bump(x * 1.6) + ((x % 6) === 2 ? -3 : 1)]);
    pts.push([53, 43 + bump(52)], [44, 39 + bump(44)], [32, 36 + bump(32)]);
    poly(pts, [0.4, 0.95]);
    path(pts.slice(0, 10), 1, 3, true);
    for (let x = 29; x < 48; x += 4) line(x, 29 + bump(x * 1.6), x + 2, 39 + bump(x), 0.05, 1, true);
  });
  part(() => { tube([[23, 39 + bump(23)], [31, 37 + bump(31)], [40, 39 + bump(40)], [51, 47 + bump(48)]], 2.2, 1.6, [0.5, 1]); });
  // 頭と二本の角
  const h = bump(12);
  part(() => { tube(bez([22, 38 + h], [23, 30], [23 + h, 26], [27 + h, 21 + h], 8), 2.8, 1.7, [0.15, 0.6]); });
  part(() => { ell(19 - stretch, 44 + h * 0.5, 9.5, 9, [0.2, 0.8]); });
  part(() => {
    const pts = bez([17 - stretch, 38 + h], [14, 30], [13 - h, 26], [11 - h * 0.5, 21 - h], 8);
    tube(pts, 3, 1.7, [0.25, 0.85]);
    path(pts.slice(2, 8), 0.05, 1, true);
  });
  part(() => { ell(11 - stretch * 0.5, 50 + h * 0.5, 4, 2.8, [0.4, 0.9]); });
  eye(16 - stretch, 42 + h * 0.5, f % 48 > 44);
  ell(19 - stretch, 47 + h * 0.5, 2, 1.2, 0.95);
  line(11 - stretch, 47, 14 - stretch, 48, 0, 2);
  // 白い斑点
  for (const [x, y] of [[29, 45], [35, 49], [42, 45], [48, 49], [32, 41], [39, 42], [25, 49], [37, 45]]) {
    const yy = y + bump(x) * 0.5;
    ell(x, yy, 1.5, 1.2, 1, true); dot(x + 0.2, yy + 0.2, 1.4, 0, true);
  }
  const t = f % 24;
  for (const [x, y] of [[36, 22], [51, 25]]) {
    const yy = y - (t + (x > 40 ? 12 : 0)) % 24 / 3;
    fx(() => { ell(x, yy, 1.7, 1.7, 1); dot(x, yy, 1.5, 0); });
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
return sea_hare_mono;
},
function(){
const sea_squirt_mono = (() => {
  // ホヤ　1bit 12fps 48コマ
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
  const open = (Math.sin(p * 2) + 1) / 2;
  const open2 = (Math.sin(p * 2 + 2) + 1) / 2;
  const br = Math.sin(p * 2) * 0.8;
  // 岩
  part(() => {
    poly([[6, 61], [9, 54], [18, 51], [30, 53], [45, 50], [57, 53], [63, 61]], (x, y) => (rnd(x * 1.5, y * 1.5) > 0.82 ? 0.1 : y < 55 ? 0.8 : 0.45));
    path([[14, 55], [20, 59]], 0, 2, true); path([[48, 53], [44, 58]], 0, 2, true);
    ell(12, 55, 3, 1.5, [0.2, 0.6]); ell(55, 55, 4, 1.8, [0.2, 0.6]);
  });
  // 二つの水管
  function siphon(x0, y0, x1, y1, o) {
    part(() => {
      tube([[x0, y0], [x1, y1]], 7, 4.5, [0.15, 0.82]);
      ell(x1, y1, 5 + o * 1.5, 3 + o, [0.5, 1]);
      ell(x1, y1, 1.5 + o * 2.5, 0.6 + o * 1.8, 0);
    });
  }
  siphon(27, 29, 21, 12, open);
  siphon(41, 30, 48, 17, open2);
  // ごつごつした本体
  part(() => { ell(34, 40, 19 + br, 17, [0.12, 0.7]); });
  const knobs = [[18, 33, 4], [17, 44, 4.5], [22, 52, 4], [33, 55, 4.5], [45, 52, 4], [51, 43, 4.5], [50, 32, 4], [34, 25, 4], [27, 36, 4.5], [40, 37, 4.5], [31, 45, 5], [44, 45, 3.5], [23, 43, 3]];
  for (const [x, y, r] of knobs) {
    const dx = (x - 34) / 19 * br;
    part(() => {
      ell(x + dx, y, r, r * 0.85, x < 36 && y < 45 ? [0.3, 1] : [0.15, 0.82]);
      dot(x + dx - 1.2, y - 1.4, 2.6, 1);
    });
  }
  for (let k = 0; k < 40; k++) dot(17 + (k * 7.9) % 34, 28 + (k * 5.3) % 26, 1, 0.05, true);
  // 泡
  for (const [x, y, off] of [[21, 9, 0], [21, 9, 12], [48, 14, 6], [48, 14, 18]]) {
    const t = (f + off) % 24;
    const yy = y - t * 0.25, xx = x + Math.sin(t * 0.5) * 2 - (x < 34 ? t * 0.3 : -t * 0.3);
    const r = t < 6 ? 1.2 : 2.1;
    fx(() => { ell(xx, yy, r, r, 1); if (r > 2) { dot(xx + 0.3, yy + 0.3, 2.2, 0.15); dot(xx - 0.6, yy - 0.6, 1.2, 1); } });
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
return sea_squirt_mono;
},
function(){
const tiger_beetle_mono = (() => {
  // ハンミョウ　1bit 12fps 48コマ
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

view(0.935, 34, 37);
function scene(f, p) {
  // 右へ走る → 振り返る → 左へ走る → 振り返る
  const half = f % 24, mir = f >= 24;
  const run = half < 10 ? half / 10 : 1;
  const moving = half < 10;
  const look = half >= 13 && half < 22;
  const off = -2 + run * 4;
  const bob = moving ? half % 2 : 0;
  const X = x => mir ? 69 - (x + off) : x - 2 + off;
  const P = pts => pts.map(q => [X(q[0]), q[1] + bob]);
  const seg = (pts, r0, r1, t) => tube(P(pts), r0, r1, t);
  const gait = i => moving ? ((half + i * 2) % 4 < 2 ? 2 : -2) : 0;
  // 小石
  part(() => { ell(10, 60, 2.5, 1.5, [0.3, 0.8]); ell(34, 61, 1.8, 1.2, [0.4, 1]); ell(57, 60, 2.5, 1.5, [0.3, 0.8]); });
  // 奥の脚
  part(() => {
    seg([[28, 41], [20 + gait(1), 32], [14 + gait(1), 54 - bob]], 1.6, 1, 0.45);
    seg([[36, 41], [37 + gait(0), 34], [34 + gait(0), 55 - bob]], 1.6, 1, 0.45);
    seg([[42, 41], [52 + gait(1), 33], [55 + gait(1), 54 - bob]], 1.6, 1, 0.45);
  });
  // 光る翅
  part(() => {
    poly(P([[8, 39], [13, 29], [23, 24], [33, 27], [38, 36], [35, 45], [22, 47], [12, 45]]), [0.02, 0.62]);
    seg([[13, 34], [22, 28], [32, 30]], 1.4, 1, 1);
    path(P([[11, 41], [23, 37], [36, 38]]), 0.95, 1, true);
    for (let k = 0; k < 44; k++) dot(X(12 + (k * 7.3) % 23), 28 + (k * 4.1) % 17 + bob, 1, 0.8, true);
    for (const [x, y] of [[16, 41], [25, 43], [31, 35], [19, 33]]) { ell(X(x), y + bob, 2.4, 1.9, 0); ell(X(x), y + bob, 1.7, 1.3, 1); }
  });
  // 胸
  part(() => { ell(X(39), 37 + bob, 6, 6.5, [0.05, 0.6]); ell(X(39), 34 + bob, 4, 1.6, 0.9); });
  const hx = 48, hy = 33;
  // 触角
  part(() => {
    const a = moving ? Math.sin(half * 2) * 2 : 0;
    if (look) {
      seg([[hx - 2, hy - 7], [hx - 8, hy - 17], [hx - 18, hy - 15]], 0.8, 0.6, 0.2);
      seg([[hx + 2, hy - 7], [hx + 1, hy - 19], [hx - 8, hy - 22]], 0.8, 0.6, 0.2);
    } else {
      seg([[hx, hy - 7], [hx + 4, hy - 17 + a], [hx + 12, hy - 15 + a]], 0.8, 0.6, 0.2);
      seg([[hx - 3, hy - 7], [hx - 2, hy - 19 - a], [hx + 6, hy - 22 - a]], 0.8, 0.6, 0.2);
    }
  });
  part(() => { ell(X(hx), hy + bob, 9, 8.5, [0.05, 0.68]); });
  // 大顎
  const snap = !moving && half % 4 < 2 ? 1 : 0;
  part(() => {
    const jaw = [0.7, 1];
    if (look) {
      seg([[hx - 4, hy + 6], [hx - 7 - snap, hy + 11], [hx - 2, hy + 13]], 2, 0.8, jaw);
      seg([[hx + 4, hy + 6], [hx + 7 + snap, hy + 11], [hx + 2, hy + 13]], 2, 0.8, jaw);
    } else {
      seg([[hx + 6, hy + 3], [hx + 12, hy + 4 - snap], [hx + 13, hy + 10]], 2.2, 0.8, jaw);
      seg([[hx + 4, hy + 6], [hx + 8, hy + 10 + snap], [hx + 12, hy + 11]], 2, 0.8, [0.45, 0.9]);
    }
  });
  // 複眼
  for (const ex of look ? [hx - 6, hx + 6] : [hx + 3]) {
    part(() => { ell(X(ex), hy - 2 + bob, 4.2, 4.6, [0, 0.4]); });
    ell(X(ex) - 1, hy - 3.6 + bob, 1.4, 1.4, 1); dot(X(ex) + 1.4, hy + bob, 1.5, 1);
  }
  if (!look) part(() => { ell(X(hx - 6), hy - 4 + bob, 2, 2.5, 0.05); });
  // 手前の脚
  part(() => {
    seg([[29, 43], [18 + gait(0), 40], [15 + gait(0), 51], [12 + gait(0), 60 - bob]], 2, 1, [0.1, 0.65]);
    seg([[37, 43], [44 + gait(1), 49], [40 + gait(1), 60 - bob], [44 + gait(1), 60 - bob]], 2, 1, [0.1, 0.65]);
    seg([[43, 42], [56 + gait(0), 42], [55 + gait(0), 53], [58 + gait(0), 60 - bob]], 2, 1, [0.1, 0.65]);
  });
  if (f % 12 < 6) spark(X(26), 27 + bob, 6);
  if (moving && half > 2) for (const y of [34, 42, 50]) fx(() => line(X(5), y, X(9), y, 0.5, 2));
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    scene(f, f / N * TAU);
    return render();
  };
})();
return tiger_beetle_mono;
},
function(){
const allosaurus_mono = (() => {
  // アロサウルス　1bit 12fps 48コマ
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

view(0.98, 33, 35);
function scene(f, p) {
  const roar = f < 10 ? 0 : f < 18 ? (f - 10) / 8 : f < 36 ? 1 : f < 44 ? (44 - f) / 8 : 0;
  const shake = roar === 1 ? f % 2 : 0;
  const breathe = Math.sin(p * 2);
  const hx = -roar + 2, hy = -roar * 2 + shake;
  const tail = Math.sin(p) * 2 - roar * 4;
  const hide = [0.08, 0.58];
  // うろこの粒
  const scales = (x0, y0, w, h, n) => { for (let k = 0; k < n; k++) dot(x0 + (k * 7.3) % w, y0 + (k * 4.9) % h, 1, k % 3 ? 0.05 : 0.95, true); };
  // 尾
  part(() => {
    tube(bez([38, 32], [48, 30], [54, 38 + tail], [59, 27 + tail], 16), 8, 1.5, hide);
    for (let k = 0; k < 4; k++) line(44 + k * 4, 26 + (tail * k) / 6, 45.5 + k * 4, 34 + (tail * k) / 6, 0, 2, true);
    scales(40, 24 + tail * 0.5, 20, 16, 24);
  });
  // 奥の脚
  part(() => { tube([[35, 37], [30, 46], [36, 54], [33, 59]], 4.5, 2, 0.15); cap(33, 59, 27, 60, 1.8, 1.2, 0.15); });
  // 胴
  part(() => {
    tube([[24, 30 + hy * 0.3], [33, 34], [42, 35]], 9, 9 + breathe * 0.4, hide);
    scales(22, 25, 27, 18, 50);
    tube([[21, 33], [30, 41], [40, 42]], 4, 2.5, [0.75, 1]);
    for (let x = 24; x < 42; x += 3.4) line(x, 36, x - 1, 46, 0.3, 1, true);
    for (let x = 30; x < 46; x += 5) line(x, 24, x - 2.4, 31, 0, 2, true);
  });
  // 首
  part(() => { tube([[29, 32], [21 + hx, 25 + hy * 0.6], [20 + hx, 19 + hy]], 8, 6, hide); scales(14 + hx, 18 + hy, 16, 14, 16); });
  // 下あご
  const j = roar * 8;
  part(() => { tube([[21 + hx, 23 + hy], [13 + hx, 25 + hy + j * 0.6], [6 + hx, 24 + hy + j]], 4.5, 2.4, [0.4, 0.95]); });
  if (roar > 0) {
    part(() => { poly([[20 + hx, 20 + hy], [6 + hx, 20 + hy], [7 + hx, 23 + hy + j], [15 + hx, 24 + hy + j * 0.6]], 0); });
    line(9 + hx, 22 + hy + j, 16 + hx, 23 + hy + j * 0.5, 0.55, 3);
    for (let x = 7; x < 17; x += 3) poly([[x - 1 + hx, 22.6 + hy + j - (x - 7) * 0.25 * roar], [x + hx, 19.8 + hy + j - (x - 7) * 0.25 * roar], [x + 1 + hx, 22.6 + hy + j - (x - 7) * 0.25 * roar]], 1);
  }
  // 頭
  part(() => {
    poly([[26 + hx, 17 + hy], [22 + hx, 10 + hy], [16 + hx, 10 + hy], [5 + hx, 13 + hy], [3 + hx, 17 + hy], [5 + hx, 21 + hy], [18 + hx, 22 + hy], [25 + hx, 24 + hy]], [0.15, 0.68]);
    line(8 + hx, 13.6 + hy, 15 + hx, 11.6 + hy, 1, 2, true);
    scales(6 + hx, 13 + hy, 20, 8, 14);
  });
  // 目の上の突起
  part(() => { poly([[14 + hx, 11 + hy], [17 + hx, 4.5 + hy], [21 + hx, 11 + hy]], [0.45, 1]); poly([[22 + hx, 12 + hy], [26.5 + hx, 7.5 + hy], [26 + hx, 14 + hy]], [0.3, 0.8]); });
  line(5 + hx, 20.8 + hy, 19 + hx, 22 + hy, 0, 2);
  for (let x = 6.5; x < 18; x += 3) poly([[x - 1.1 + hx, 21 + hy], [x + 1.1 + hx, 21 + hy], [x + hx, 23.8 + hy]], 1);
  ell(17 + hx, 15.3 + hy, 3.8, 3.3, 0); ell(17 + hx, 15.3 + hy, 2.8, 2.4, 1); line(17 + hx, 14 + hy, 17 + hx, 16.6 + hy, 0, 3);
  line(13 + hx, 11.5 + hy + roar, 21 + hx, 13.5 + hy, 0, 3);
  dot(6.5 + hx, 15 + hy, 1.8, 0);
  // 小さな腕
  part(() => {
    const a = roar * 3;
    tube([[27, 38], [22, 45 - a], [16, 43 - a]], 3, 1.6, [0.3, 0.85]);
    line(16, 43 - a, 13, 42 - a, 1, 2); line(16, 44 - a, 13, 46 - a, 1, 2); line(17, 45 - a, 16, 48 - a, 1, 2);
  });
  // 手前の脚
  part(() => {
    ell(40, 39, 8, 9, [0.1, 0.66]);
    tube([[39, 42], [35, 50], [43, 53], [40, 59]], 5, 2.4, [0.1, 0.66]);
    cap(40, 59, 32, 60, 2.4, 1.4, [0.3, 0.8]);
    scales(33, 32, 14, 24, 22);
    line(35, 36, 37, 45, 0, 1, true);
    for (const x of [31, 35, 39]) line(x, 61, x - 1.5, 62.4, 1, 2);
  });
  // 咆哮の波
  if (roar === 1) {
    const d = f % 4;
    for (const [x, y, dx, dy] of [[4, 27, -0.3, 0.3], [5, 33, -0.2, 1], [9, 37, 0.2, 1]]) fx(() => line(x + dx * d, y + dy * d, x + dx * (d + 2.4), y + dy * (d + 2.4), 0.7, 2));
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
return allosaurus_mono;
}
]);
