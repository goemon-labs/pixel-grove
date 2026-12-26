window.pixelBatch("5971-mono",[
function(){
const crab_pot_mono = (() => {
  // 沈めて捕るカニかご 1bit 12fps 24コマ
  const N = 24, K = 2.14, CX = 34, CY = 34;
  const S = 156, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const px = new Uint8Array(S * S), m = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const X = x => OX + x * K, Y = y => OY + y * K;
  const TAU = Math.PI * 2;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = v => v * v * (3 - 2 * v);
  const ink = (v, x, y) => v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1;
  let grouping = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  let wx0 = 3, wy0 = 3, wx1 = S - 4, wy1 = S - 4;
  // 描画窓（引数なしで解除）
  function win(a, b, c, d) {
    if (a === undefined) { wx0 = 3; wy0 = 3; wx1 = S - 4; wy1 = S - 4; return; }
    wx0 = Math.round(X(a)); wy0 = Math.round(Y(b)); wx1 = Math.round(X(c)); wy1 = Math.round(Y(d));
  }

  // mask -> pixels : 内側に黒い主線を残して面を塗る
  function commit(paint, o) {
    const rim = o && o.o !== undefined ? o.o : 2, clip = o && o.clip;
    const fnp = typeof paint === "function";
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!m[i] || (clip && !px[i])) continue;
        let edge = false;
        if (rim) {
          edge = !m[i - 1] || !m[i + 1] || !m[i - S] || !m[i + S];
          if (!edge && rim > 1) edge = !m[i - 2] || !m[i + 2] || !m[i - 2 * S] || !m[i + 2 * S] || !m[i - S - 1] || !m[i - S + 1] || !m[i + S - 1] || !m[i + S + 1];
        }
        if (edge) { px[i] = 1; continue; }
        const v = fnp ? paint((x - OX) / K, (y - OY) / K, x, y) : paint;
        if (v !== null) px[i] = ink(v, x, y);
      }
    }
    for (let y = by0; y <= by1; y++) m.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function span(y, a, b) {
    const x0 = Math.max(wx0, Math.ceil(a)), x1 = Math.min(wx1, Math.floor(b));
    if (y < wy0 || y > wy1 || x1 < x0) return;
    m.fill(1, y * S + x0, y * S + x1 + 1);
    if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function done(paint, o) { if (!grouping) commit(paint, o); }
  // 複数の形を一つの輪郭にまとめる
  function group(paint, fn, o) { grouping = true; fn(); grouping = false; commit(paint, o); }
  function el(cx, cy, rx, ry, paint, o) {
    const ex = X(cx), ey = Y(cy), a = rx * K, b = ry * K;
    for (let y = Math.ceil(ey - b); y <= ey + b; y++) {
      const d = (y - ey) / b, w = a * Math.sqrt(Math.max(0, 1 - d * d));
      span(y, ex - w, ex + w);
    }
    done(paint, o);
  }
  function pg(p, paint, o) {
    let lo = 1e9, hi = -1e9;
    const q = p.map(v => { const t = [X(v[0]), Y(v[1])]; if (t[1] < lo) lo = t[1]; if (t[1] > hi) hi = t[1]; return t; });
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, xs[i], xs[i + 1]);
    }
    done(paint, o);
  }
  function rc(x, y, w, h, paint, o) { pg([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, o); }
  function sg(x0, y0, x1, y1, r0, r1, paint, o) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, L = dx * dx + dy * dy || 1;
    const a = r0 * K, b = r1 * K, R = Math.max(a, b);
    const ya = Math.ceil(Math.min(ay, ay + dy) - R), yb = Math.max(ay, ay + dy) + R;
    const xa = Math.ceil(Math.min(ax, ax + dx) - R), xb = Math.max(ax, ax + dx) + R;
    for (let y = ya; y <= yb; y++) {
      let s = -1, e = -1;
      for (let x = xa; x <= xb; x++) {
        let t = ((x - ax) * dx + (y - ay) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ax + t * dx - x, v = ay + t * dy - y, r = a + (b - a) * t;
        if (u * u + v * v <= r * r) { if (s < 0) s = x; e = x; }
      }
      if (s >= 0) span(y, s, e);
    }
    done(paint, o);
  }
  // 画素単位の細部
  function set(x, y, c) { if (x >= wx0 && y >= wy0 && x <= wx1 && y <= wy1) px[y * S + x] = c; }
  // 線（w は画素の太さ、c は 1=黒 2=白）
  function ln(x0, y0, x1, y1, c, w) {
    let a = Math.round(X(x0)), b = Math.round(Y(y0));
    const e = Math.round(X(x1)), f = Math.round(Y(y1));
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    const n = w || 1, h = (n - 1) >> 1;
    let err = dx + dy;
    for (;;) {
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(a - h + i, b - h + j, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 丸い点（r は画素）
  function dt(x, y, r, c) {
    const a = Math.round(X(x)), b = Math.round(Y(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(a + i, b + j, c);
  }
  // きらめき（白十字＋黒ふち）
  function sp(x, y, r) {
    const a = Math.round(X(x)), b = Math.round(Y(y));
    for (let i = -r; i <= r; i++) { set(a + i, b - 2, 1); set(a + i, b + 2, 1); set(a - 2, b + i, 1); set(a + 2, b + i, 1); }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) set(a + i, b + j, 1);
    set(a - r - 1, b, 1); set(a + r + 1, b, 1); set(a, b - r - 1, 1); set(a, b + r + 1, 1);
    for (let i = -r; i <= r; i++) { set(a + i, b, 2); set(a, b + i, 2); }
    set(a - 1, b, 2); set(a + 1, b, 2);
  }
  // 塗り: 球面の陰影 / 横・縦の階調
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * cl((l + 0.45) / 1.25, 0, 1);
    };
  }
  const gx = (a, va, b, vb) => x => va + (vb - va) * cl((x - a) / (b - a), 0, 1);
  const gy = (a, va, b, vb) => (x, y) => va + (vb - va) * cl((y - a) / (b - a), 0, 1);
  const orb = (cx, cy, rx, ry, lo, hi, o) => el(cx, cy, rx, ry, ball(cx, cy, rx, ry, lo, hi), o);
  // 外周の黒ふちを足して出力
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (px[i]) continue;
        const a = px[i - 1], b = px[i + 1], c = px[i - S], d = px[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) px[i] = 3;
      }
    }
    for (let i = 0; i < S * S; i++) { const c = px[i]; out[i] = c === 0 ? 0 : c === 2 ? WHITE : BLACK; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N, sway = Math.sin(ph);
    // 綱と浮き玉
    const fx = 52 + sway * 3, fy = 10 + Math.sin(ph * 2);
    const rope = [[30, 26], [31 + sway * 2, 18], [40 + sway * 3, 15], [fx - 4, fy + 4]];
    group((x, y) => ((x + y) % 3 < 1 ? 0.25 : 0.9), () => { for (let k = 0; k < 3; k++) sg(rope[k][0], rope[k][1], rope[k + 1][0], rope[k + 1][1], 1.4, 1.4, 1); }, { o: 1 });
    // かごの内側
    group(0.5, () => { el(33, 53, 29, 9, 1); pg([[4, 53], [8, 32], [59, 32], [63, 53]], 1); el(33, 32, 26, 5, 1); });
    el(33, 32, 25, 6, 0.72, { o: 1 });
    el(33, 53, 25, 7, 0.9, { o: 1 });
    pg([[9, 34], [57, 34], [60, 52], [6, 52]], 0.9, { o: 0 });
    // 手前の網（菱目）
    for (let k = -5; k <= 6; k++) {
      const x = 33 + k * 9;
      for (const dir of [-1, 1]) {
        const x0 = dir < 0 ? x : x - 14;
        let y0 = 36, y1 = 59;
        const at = y => x0 + dir * (y - 36) * 0.6;
        while (y0 < y1 && Math.abs(at(y0) - 33) > 25 + (y0 - 36) * 0.25) y0++;
        while (y1 > y0 && Math.abs(at(y1) - 33) > 25 + (y1 - 36) * 0.25) y1--;
        if (y1 > y0) ln(at(y0), y0, at(y1), y1, 1, 1);
      }
    }
    // 入口の漏斗
    orb(13, 48, 7.2, 8.2, 0.6, 1.05);
    el(13.5, 48, 5, 6, 0.4, { o: 1 });
    el(14, 48.5, 3.3, 4.3, 0, { o: 0 });
    ln(9, 43, 12, 45, 2, 2); ln(9, 53, 12, 51, 2, 2);
    // カニ
    const cy = 49 + (((f >> 2) & 1) ? 1 : 0), cx = 35;
    for (const d of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const s = ((f >> 1) + k) & 1;
        sg(cx + d * 7, cy + 1 + k * 2, cx + d * (13 + k), cy + k * 3 - s, 1.5, 1.3, 0.25, { o: 1 });
        sg(cx + d * (13 + k), cy + k * 3 - s, cx + d * (15 + k), cy + 4 + k * 2, 1.3, 0.8, 0.1, { o: 1 });
      }
      const snip = Math.abs(Math.sin(ph * 2 + (d > 0 ? 1.4 : 0)));
      const hx = cx + d * 15.5, hy = cy - 5 - Math.sin(ph + d) * 2;
      sg(cx + d * 7, cy - 1, hx - d, hy + 2, 2.3, 2.1, 0.2);
      el(hx, hy - 1.5, 7, 7.6, 1, { o: 0 });
      group(ball(hx, hy, 6, 6, 0, 0.5), () => {
        el(hx, hy, 5.2, 4.6, 1);
        pg([[hx + d * 0.6, hy - 1], [hx + d * (2.4 + snip * 3), hy - 9.4], [hx + d * 5, hy - 0.6]], 1);
        pg([[hx - d * 4.6, hy - 1], [hx - d * (2 + snip * 3.6), hy - 9], [hx - d * 0.6, hy - 2.6]], 1);
      });
      dt(hx - 1.8, hy - 1.4, 1.6, 2);
    }
    el(cx, cy + 1, 12.4, 8.6, 1, { o: 0 });
    orb(cx, cy + 1, 10.8, 7.2, 0, 0.55);
    ln(cx - 5, cy - 2.6, cx - 2, cy - 3.6, 2, 2);
    for (const d of [-1, 1]) {
      sg(cx + d * 3, cy - 4, cx + d * 3, cy - 8, 1.2, 1.2, 0.7, { o: 1 });
      orb(cx + d * 3, cy - 8.4, 2.3, 2.3, 1, 1.1, { o: 1 }); dt(cx + d * 3, cy - 8, 1.6, 1);
    }
    path([[cx - 2.4, cy + 2.8], [cx, cy + 4], [cx + 2.4, cy + 2.8]], 2, 2);
    // 鉄の枠
    const ring = (y0, rx, ry, from, to) => { const p = []; for (let a = from; a <= to; a += 10) p.push([33 + Math.cos(a * Math.PI / 180) * rx, y0 + Math.sin(a * Math.PI / 180) * ry]); path(p, 1, 4); path(p, 2, 1); };
    ring(31.5, 25.6, 6, 0, 360);
    ring(53, 29, 9, 0, 180);
    for (const [a, b] of [[8, 4], [58, 62]]) sg(a, 32, b, 53, 1.4, 1.4, 0.7, { o: 1 });
    sg(22, 58, 21, 61, 1.2, 1.2, 0.6, { o: 1 }); sg(48, 58, 49, 61, 1.2, 1.2, 0.6, { o: 1 });
    // 浮き玉
    sg(fx, fy - 10, fx, fy - 7, 1.2, 1.2, 0.6, { o: 1 });
    el(fx, fy, 8.2, 7.7, (x, y) => y < fy ? ball(fx, fy, 8, 8, 0.05, 0.6)(x, y) : (x < fx - 2 ? 1 : x < fx + 3 ? 0.85 : 0.55));
    ln(fx - 8, fy, fx + 8, fy, 1, 2);
    dt(fx - 4, fy - 3.6, 1.6, 2);
    // 泡
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24, r = 1.7 + k * 0.3;
      const x = 8 + k * 4 + Math.sin(u * 7) * 1.5, y = 30 - u * 22;
      orb(x, y, r, r, 0.8, 1.1, { o: 1 }); dt(x - 0.6, y - 0.6, 0.8, 2);
    }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return crab_pot_mono;
},
function(){
const timing_ring_mono = (() => {
  // 縮む輪のタイミング合わせ 1bit 12fps 36コマ
  const N = 36, K = 2.12, CX = 34, CY = 34;
  const S = 156, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const px = new Uint8Array(S * S), m = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const X = x => OX + x * K, Y = y => OY + y * K;
  const TAU = Math.PI * 2;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = v => v * v * (3 - 2 * v);
  const ink = (v, x, y) => v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1;
  let grouping = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  let wx0 = 3, wy0 = 3, wx1 = S - 4, wy1 = S - 4;
  // 描画窓（引数なしで解除）
  function win(a, b, c, d) {
    if (a === undefined) { wx0 = 3; wy0 = 3; wx1 = S - 4; wy1 = S - 4; return; }
    wx0 = Math.round(X(a)); wy0 = Math.round(Y(b)); wx1 = Math.round(X(c)); wy1 = Math.round(Y(d));
  }

  // mask -> pixels : 内側に黒い主線を残して面を塗る
  function commit(paint, o) {
    const rim = o && o.o !== undefined ? o.o : 2, clip = o && o.clip;
    const fnp = typeof paint === "function";
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!m[i] || (clip && !px[i])) continue;
        let edge = false;
        if (rim) {
          edge = !m[i - 1] || !m[i + 1] || !m[i - S] || !m[i + S];
          if (!edge && rim > 1) edge = !m[i - 2] || !m[i + 2] || !m[i - 2 * S] || !m[i + 2 * S] || !m[i - S - 1] || !m[i - S + 1] || !m[i + S - 1] || !m[i + S + 1];
        }
        if (edge) { px[i] = 1; continue; }
        const v = fnp ? paint((x - OX) / K, (y - OY) / K, x, y) : paint;
        if (v !== null) px[i] = ink(v, x, y);
      }
    }
    for (let y = by0; y <= by1; y++) m.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function span(y, a, b) {
    const x0 = Math.max(wx0, Math.ceil(a)), x1 = Math.min(wx1, Math.floor(b));
    if (y < wy0 || y > wy1 || x1 < x0) return;
    m.fill(1, y * S + x0, y * S + x1 + 1);
    if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function done(paint, o) { if (!grouping) commit(paint, o); }
  // 複数の形を一つの輪郭にまとめる
  function group(paint, fn, o) { grouping = true; fn(); grouping = false; commit(paint, o); }
  function el(cx, cy, rx, ry, paint, o) {
    const ex = X(cx), ey = Y(cy), a = rx * K, b = ry * K;
    for (let y = Math.ceil(ey - b); y <= ey + b; y++) {
      const d = (y - ey) / b, w = a * Math.sqrt(Math.max(0, 1 - d * d));
      span(y, ex - w, ex + w);
    }
    done(paint, o);
  }
  function pg(p, paint, o) {
    let lo = 1e9, hi = -1e9;
    const q = p.map(v => { const t = [X(v[0]), Y(v[1])]; if (t[1] < lo) lo = t[1]; if (t[1] > hi) hi = t[1]; return t; });
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, xs[i], xs[i + 1]);
    }
    done(paint, o);
  }
  function rc(x, y, w, h, paint, o) { pg([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, o); }
  function sg(x0, y0, x1, y1, r0, r1, paint, o) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, L = dx * dx + dy * dy || 1;
    const a = r0 * K, b = r1 * K, R = Math.max(a, b);
    const ya = Math.ceil(Math.min(ay, ay + dy) - R), yb = Math.max(ay, ay + dy) + R;
    const xa = Math.ceil(Math.min(ax, ax + dx) - R), xb = Math.max(ax, ax + dx) + R;
    for (let y = ya; y <= yb; y++) {
      let s = -1, e = -1;
      for (let x = xa; x <= xb; x++) {
        let t = ((x - ax) * dx + (y - ay) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ax + t * dx - x, v = ay + t * dy - y, r = a + (b - a) * t;
        if (u * u + v * v <= r * r) { if (s < 0) s = x; e = x; }
      }
      if (s >= 0) span(y, s, e);
    }
    done(paint, o);
  }
  // 画素単位の細部
  function set(x, y, c) { if (x >= wx0 && y >= wy0 && x <= wx1 && y <= wy1) px[y * S + x] = c; }
  // 線（w は画素の太さ、c は 1=黒 2=白）
  function ln(x0, y0, x1, y1, c, w) {
    let a = Math.round(X(x0)), b = Math.round(Y(y0));
    const e = Math.round(X(x1)), f = Math.round(Y(y1));
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    const n = w || 1, h = (n - 1) >> 1;
    let err = dx + dy;
    for (;;) {
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(a - h + i, b - h + j, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 丸い点（r は画素）
  function dt(x, y, r, c) {
    const a = Math.round(X(x)), b = Math.round(Y(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(a + i, b + j, c);
  }
  // きらめき（白十字＋黒ふち）
  function sp(x, y, r) {
    const a = Math.round(X(x)), b = Math.round(Y(y));
    for (let i = -r; i <= r; i++) { set(a + i, b - 2, 1); set(a + i, b + 2, 1); set(a - 2, b + i, 1); set(a + 2, b + i, 1); }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) set(a + i, b + j, 1);
    set(a - r - 1, b, 1); set(a + r + 1, b, 1); set(a, b - r - 1, 1); set(a, b + r + 1, 1);
    for (let i = -r; i <= r; i++) { set(a + i, b, 2); set(a, b + i, 2); }
    set(a - 1, b, 2); set(a + 1, b, 2);
  }
  // 塗り: 球面の陰影 / 横・縦の階調
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * cl((l + 0.45) / 1.25, 0, 1);
    };
  }
  const gx = (a, va, b, vb) => x => va + (vb - va) * cl((x - a) / (b - a), 0, 1);
  const gy = (a, va, b, vb) => (x, y) => va + (vb - va) * cl((y - a) / (b - a), 0, 1);
  const orb = (cx, cy, rx, ry, lo, hi, o) => el(cx, cy, rx, ry, ball(cx, cy, rx, ry, lo, hi), o);
  // 外周の黒ふちを足して出力
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (px[i]) continue;
        const a = px[i - 1], b = px[i + 1], c = px[i - S], d = px[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) px[i] = 3;
      }
    }
    for (let i = 0; i < S * S; i++) { const c = px[i]; out[i] = c === 0 ? 0 : c === 2 ? WHITE : BLACK; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const cx = 34, cy = 34, hit = f >= 22, h = f - 22;
    // 目標の輪
    for (let k = 0; k < 24; k += 2) {
      const a0 = (k + f / 9 - 0.45) * Math.PI / 12, a1 = (k + f / 9 + 0.45) * Math.PI / 12;
      sg(cx + Math.cos(a0) * 17.6, cy + Math.sin(a0) * 17.6, cx + Math.cos(a1) * 17.6, cy + Math.sin(a1) * 17.6, 1.2, 1.2, hit && h < 8 ? 1 : 0.45, { o: 1 });
    }
    // 中央ボタン
    const press = hit && h < 3 ? 2 : 0, gold = hit && h < 8;
    el(cx, cy + 2, 14.4, 14.4, 0.05);
    orb(cx, cy + press, 13.8, 13.8, gold ? 0.6 : 0.05, gold ? 1.1 : 0.62);
    orb(cx, cy + press, 9.6, 9.6, gold ? 0.85 : 0.2, gold ? 1.2 : 0.8, { o: 1 });
    const star = [];
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 3.8 : 8.2; star.push([cx + Math.cos(a) * r, cy + press + Math.sin(a) * r]); }
    pg(star, (x, y) => y < cy + press + 1 ? 1 : 0.82);
    el(cx - 6, cy - 7 + press, 2.6, 1.6, 1, { o: 0 });
    // 縮んでくる輪
    if (f <= 23) {
      const r = 29.5 - 12 * Math.min(1, f / 22);
      const x0 = X(cx), y0 = Y(cy), ro = (r + 1.8) * K, ri = (r - 1.9) * K;
      for (let y = Math.ceil(y0 - ro); y <= y0 + ro; y++) {
        for (let x = Math.ceil(x0 - ro); x <= x0 + ro; x++) {
          const dx = x - x0, dy = y - y0, d = Math.hypot(dx, dy);
          if (d > ro || d < ri) continue;
          if (d > ro - 1.6 || d < ri + 1.6) set(x, y, 1);
          else set(x, y, f >= 22 ? 2 : ink(d > r * K + 1 ? 0.35 : (-dx - dy) / (d * 1.414) > 0.5 ? 1 : 0.7, x, y));
        }
      }
      if (r < 26) for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
        ln(cx + c * (r + 6), cy + s * (r + 6), cx + c * (r + 9), cy + s * (r + 9), 1, 3);
      }
    }
    if (hit) {
      if (h < 7) for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6 + 0.13, c = Math.cos(a), s = Math.sin(a);
        const r0 = 17 + h * 1.6, r1 = Math.min(30, r0 + (k % 2 ? 5 : 9) - h * 0.6);
        sg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, 1.9, 0.7, k % 2 ? 0.8 : 1, { o: 1 });
      }
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 - Math.PI / 2 + h * 0.04, r = 14 + Math.min(14, h * 2.2);
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        const sz = h < 8 ? 5.2 : Math.max(2.2, 5.2 - (h - 8) * 0.6);
        const pts = [];
        for (let j = 0; j < 10; j++) { const b = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? sz * 0.46 : sz; pts.push([x + Math.cos(b) * q, y + Math.sin(b) * q]); }
        pg(pts, (u, v) => v < y ? 1 : 0.65, { o: 1 });
      }
    } else if (f % 8 < 4) { sp(10, 12, 3); sp(58, 56, 3); }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return timing_ring_mono;
},
function(){
const manriki_chain_mono = (() => {
  // 両端に分銅の万力鎖 1bit 12fps 48コマ
  const N = 48, K = 2.16, CX = 34, CY = 34;
  const S = 156, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const px = new Uint8Array(S * S), m = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const X = x => OX + x * K, Y = y => OY + y * K;
  const TAU = Math.PI * 2;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = v => v * v * (3 - 2 * v);
  const ink = (v, x, y) => v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1;
  let grouping = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  let wx0 = 3, wy0 = 3, wx1 = S - 4, wy1 = S - 4;
  // 描画窓（引数なしで解除）
  function win(a, b, c, d) {
    if (a === undefined) { wx0 = 3; wy0 = 3; wx1 = S - 4; wy1 = S - 4; return; }
    wx0 = Math.round(X(a)); wy0 = Math.round(Y(b)); wx1 = Math.round(X(c)); wy1 = Math.round(Y(d));
  }

  // mask -> pixels : 内側に黒い主線を残して面を塗る
  function commit(paint, o) {
    const rim = o && o.o !== undefined ? o.o : 2, clip = o && o.clip;
    const fnp = typeof paint === "function";
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!m[i] || (clip && !px[i])) continue;
        let edge = false;
        if (rim) {
          edge = !m[i - 1] || !m[i + 1] || !m[i - S] || !m[i + S];
          if (!edge && rim > 1) edge = !m[i - 2] || !m[i + 2] || !m[i - 2 * S] || !m[i + 2 * S] || !m[i - S - 1] || !m[i - S + 1] || !m[i + S - 1] || !m[i + S + 1];
        }
        if (edge) { px[i] = 1; continue; }
        const v = fnp ? paint((x - OX) / K, (y - OY) / K, x, y) : paint;
        if (v !== null) px[i] = ink(v, x, y);
      }
    }
    for (let y = by0; y <= by1; y++) m.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function span(y, a, b) {
    const x0 = Math.max(wx0, Math.ceil(a)), x1 = Math.min(wx1, Math.floor(b));
    if (y < wy0 || y > wy1 || x1 < x0) return;
    m.fill(1, y * S + x0, y * S + x1 + 1);
    if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function done(paint, o) { if (!grouping) commit(paint, o); }
  // 複数の形を一つの輪郭にまとめる
  function group(paint, fn, o) { grouping = true; fn(); grouping = false; commit(paint, o); }
  function el(cx, cy, rx, ry, paint, o) {
    const ex = X(cx), ey = Y(cy), a = rx * K, b = ry * K;
    for (let y = Math.ceil(ey - b); y <= ey + b; y++) {
      const d = (y - ey) / b, w = a * Math.sqrt(Math.max(0, 1 - d * d));
      span(y, ex - w, ex + w);
    }
    done(paint, o);
  }
  function pg(p, paint, o) {
    let lo = 1e9, hi = -1e9;
    const q = p.map(v => { const t = [X(v[0]), Y(v[1])]; if (t[1] < lo) lo = t[1]; if (t[1] > hi) hi = t[1]; return t; });
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, xs[i], xs[i + 1]);
    }
    done(paint, o);
  }
  function rc(x, y, w, h, paint, o) { pg([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, o); }
  function sg(x0, y0, x1, y1, r0, r1, paint, o) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, L = dx * dx + dy * dy || 1;
    const a = r0 * K, b = r1 * K, R = Math.max(a, b);
    const ya = Math.ceil(Math.min(ay, ay + dy) - R), yb = Math.max(ay, ay + dy) + R;
    const xa = Math.ceil(Math.min(ax, ax + dx) - R), xb = Math.max(ax, ax + dx) + R;
    for (let y = ya; y <= yb; y++) {
      let s = -1, e = -1;
      for (let x = xa; x <= xb; x++) {
        let t = ((x - ax) * dx + (y - ay) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ax + t * dx - x, v = ay + t * dy - y, r = a + (b - a) * t;
        if (u * u + v * v <= r * r) { if (s < 0) s = x; e = x; }
      }
      if (s >= 0) span(y, s, e);
    }
    done(paint, o);
  }
  // 画素単位の細部
  function set(x, y, c) { if (x >= wx0 && y >= wy0 && x <= wx1 && y <= wy1) px[y * S + x] = c; }
  // 線（w は画素の太さ、c は 1=黒 2=白）
  function ln(x0, y0, x1, y1, c, w) {
    let a = Math.round(X(x0)), b = Math.round(Y(y0));
    const e = Math.round(X(x1)), f = Math.round(Y(y1));
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    const n = w || 1, h = (n - 1) >> 1;
    let err = dx + dy;
    for (;;) {
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(a - h + i, b - h + j, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 丸い点（r は画素）
  function dt(x, y, r, c) {
    const a = Math.round(X(x)), b = Math.round(Y(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(a + i, b + j, c);
  }
  // きらめき（白十字＋黒ふち）
  function sp(x, y, r) {
    const a = Math.round(X(x)), b = Math.round(Y(y));
    for (let i = -r; i <= r; i++) { set(a + i, b - 2, 1); set(a + i, b + 2, 1); set(a - 2, b + i, 1); set(a + 2, b + i, 1); }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) set(a + i, b + j, 1);
    set(a - r - 1, b, 1); set(a + r + 1, b, 1); set(a, b - r - 1, 1); set(a, b + r + 1, 1);
    for (let i = -r; i <= r; i++) { set(a + i, b, 2); set(a, b + i, 2); }
    set(a - 1, b, 2); set(a + 1, b, 2);
  }
  // 塗り: 球面の陰影 / 横・縦の階調
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * cl((l + 0.45) / 1.25, 0, 1);
    };
  }
  const gx = (a, va, b, vb) => x => va + (vb - va) * cl((x - a) / (b - a), 0, 1);
  const gy = (a, va, b, vb) => (x, y) => va + (vb - va) * cl((y - a) / (b - a), 0, 1);
  const orb = (cx, cy, rx, ry, lo, hi, o) => el(cx, cy, rx, ry, ball(cx, cy, rx, ry, lo, hi), o);
  // 外周の黒ふちを足して出力
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (px[i]) continue;
        const a = px[i - 1], b = px[i + 1], c = px[i - S], d = px[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) px[i] = 3;
      }
    }
    for (let i = 0; i < S * S; i++) { const c = px[i]; out[i] = c === 0 ? 0 : c === 2 ? WHITE : BLACK; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N;
    function key(list) {
      for (let i = 1; i < list.length; i++) {
        if (f <= list[i][0]) { const a = list[i - 1], b = list[i]; return a[1] + (b[1] - a[1]) * smooth((f - a[0]) / (b[0] - a[0])); }
      }
      return list[list.length - 1][1];
    }
    const L = key([[0, 0.34], [8, 0.52], [16, 0.12], [24, 0.28], [32, 0.42], [38, 0.04], [42, 0.2], [48, 0.34]]);
    const R = key([[0, 0.2], [8, 0.12], [16, 0.34], [24, 0.52], [32, 0.42], [38, 0.04], [42, 0.2], [48, 0.2]]);
    function chain(x0, y0, x1, y1, sag) {
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 4.6));
      for (let k = 0; k <= n; k++) {
        const u = k / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag;
        const dx = x1 - x0, dy = y1 - y0 + Math.cos(u * Math.PI) * Math.PI * sag, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
        if (k % 2 === 0) {
          sg(x - ux * 1.6, y - uy * 1.6, x + ux * 1.6, y + uy * 1.6, 2.8, 2.8, ball(x, y, 4, 4, 0.45, 1.15));
          sg(x - ux * 1.3, y - uy * 1.3, x + ux * 1.3, y + uy * 1.3, 0.8, 0.8, 0, { o: 0 });
        } else sg(x - ux * 2.8, y - uy * 2.8, x + ux * 2.8, y + uy * 2.8, 1.4, 1.4, 0.5, { o: 1 });
      }
    }
    const ax = 28, bx = 40, ay = 14, len = 33;
    const lx = ax - Math.sin(L) * len, ly = ay + Math.cos(L) * len;
    const rx = bx + Math.sin(R) * len, ry = ay + Math.cos(R) * len;
    // 振れの軌跡
    for (const [a0, d, t0, t1] of [[L, -1, 2, 14], [R, 1, 18, 28]]) {
      if (f >= t0 && f < t1) {
        const ox = d < 0 ? ax : bx, s = f < (t0 + t1) / 2 ? 1 : -1, p = [];
        for (let k = 2; k < 8; k++) { const a = Math.min(a0 - s * k * 0.05 - 0.1 * s, 0.62); p.push([ox + d * Math.sin(a) * 43, ay + Math.cos(a) * 43]); }
        path(p, 1, 2);
      }
    }
    chain(ax, ay, bx, ay, -7);
    chain(ax, ay, lx + Math.sin(L) * 8, ly - Math.cos(L) * 8, 0);
    chain(bx, ay, rx - Math.sin(R) * 8, ry - Math.cos(R) * 8, 0);
    for (const x of [ax, bx]) { orb(x, ay, 3.8, 3.8, 0.3, 1.1); dt(x, ay, 2.6, 1); }
    function weight(x, y, a) {
      const c = Math.cos(a), s = Math.sin(a);
      const P = (u, v) => [x + (u * c - v * s) * 0.9, y + u * s + v * c];
      const uAt = (px_, py) => (px_ - x) * c + (py - y) * s;
      pg([P(-4, -8), P(4, -8), P(8, -3), P(8, 6), P(4, 10), P(-4, 10), P(-8, 6), P(-8, -3)], (p, q) => { const u = uAt(p, q); return u < -4 ? 0.72 : u < -2 ? 0.95 : u < 3 ? 0.42 : 0.14; });
      pg([P(-8, -1), P(8, -1), P(8, 4.4), P(-8, 4.4)], (p, q) => { const u = uAt(p, q); return u < -4 ? 0.9 : u < -2 ? 1 : u < 3 ? 0.75 : 0.45; }, { o: 1 });
      const e = P(0, 1.7); orb(e[0], e[1], 2, 2, 0, 0.5, { o: 1 });
      const t = P(0, -9); orb(t[0], t[1], 3.2, 2.6, 0.45, 1.1);
      const w = P(-5, -5.4), w2 = P(-5, -3); ln(w[0], w[1], w2[0], w2[1], 2, 2);
      for (const u of [-3.6, 3.6]) { const q = P(u, 7); dt(q[0], q[1], 1, u < 0 ? 2 : 1); }
    }
    weight(lx, ly, L);
    weight(rx, ry, -R);
    if (f >= 37 && f < 45) {
      const u = f - 37;
      sp(34, 47, u < 3 ? (u === 0 ? 6 : 8) : 4);
      for (const [dx, dy] of [[-1, -1.4], [1, -1.4], [-0.5, 1.7], [0.6, 1.7], [0, -2]]) {
        ln(34 + dx * (3.5 + u * 1.5), 47 + dy * (3.5 + u * 1.5), 34 + dx * (4.8 + u * 1.5), 47 + dy * (4.8 + u * 1.5), 1, 2);
      }
    }
    if ((f + 10) % 24 < 6) sp(34, 9 + Math.sin(ph), 4);
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return manriki_chain_mono;
},
function(){
const shaving_brush_mono = (() => {
  // 泡立つひげ剃りブラシ 1bit 12fps 24コマ
  const N = 24, K = 2.12, CX = 34, CY = 35;
  const S = 156, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const px = new Uint8Array(S * S), m = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const X = x => OX + x * K, Y = y => OY + y * K;
  const TAU = Math.PI * 2;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = v => v * v * (3 - 2 * v);
  const ink = (v, x, y) => v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1;
  let grouping = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  let wx0 = 3, wy0 = 3, wx1 = S - 4, wy1 = S - 4;
  // 描画窓（引数なしで解除）
  function win(a, b, c, d) {
    if (a === undefined) { wx0 = 3; wy0 = 3; wx1 = S - 4; wy1 = S - 4; return; }
    wx0 = Math.round(X(a)); wy0 = Math.round(Y(b)); wx1 = Math.round(X(c)); wy1 = Math.round(Y(d));
  }

  // mask -> pixels : 内側に黒い主線を残して面を塗る
  function commit(paint, o) {
    const rim = o && o.o !== undefined ? o.o : 2, clip = o && o.clip;
    const fnp = typeof paint === "function";
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!m[i] || (clip && !px[i])) continue;
        let edge = false;
        if (rim) {
          edge = !m[i - 1] || !m[i + 1] || !m[i - S] || !m[i + S];
          if (!edge && rim > 1) edge = !m[i - 2] || !m[i + 2] || !m[i - 2 * S] || !m[i + 2 * S] || !m[i - S - 1] || !m[i - S + 1] || !m[i + S - 1] || !m[i + S + 1];
        }
        if (edge) { px[i] = 1; continue; }
        const v = fnp ? paint((x - OX) / K, (y - OY) / K, x, y) : paint;
        if (v !== null) px[i] = ink(v, x, y);
      }
    }
    for (let y = by0; y <= by1; y++) m.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function span(y, a, b) {
    const x0 = Math.max(wx0, Math.ceil(a)), x1 = Math.min(wx1, Math.floor(b));
    if (y < wy0 || y > wy1 || x1 < x0) return;
    m.fill(1, y * S + x0, y * S + x1 + 1);
    if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function done(paint, o) { if (!grouping) commit(paint, o); }
  // 複数の形を一つの輪郭にまとめる
  function group(paint, fn, o) { grouping = true; fn(); grouping = false; commit(paint, o); }
  function el(cx, cy, rx, ry, paint, o) {
    const ex = X(cx), ey = Y(cy), a = rx * K, b = ry * K;
    for (let y = Math.ceil(ey - b); y <= ey + b; y++) {
      const d = (y - ey) / b, w = a * Math.sqrt(Math.max(0, 1 - d * d));
      span(y, ex - w, ex + w);
    }
    done(paint, o);
  }
  function pg(p, paint, o) {
    let lo = 1e9, hi = -1e9;
    const q = p.map(v => { const t = [X(v[0]), Y(v[1])]; if (t[1] < lo) lo = t[1]; if (t[1] > hi) hi = t[1]; return t; });
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, xs[i], xs[i + 1]);
    }
    done(paint, o);
  }
  function rc(x, y, w, h, paint, o) { pg([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, o); }
  function sg(x0, y0, x1, y1, r0, r1, paint, o) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, L = dx * dx + dy * dy || 1;
    const a = r0 * K, b = r1 * K, R = Math.max(a, b);
    const ya = Math.ceil(Math.min(ay, ay + dy) - R), yb = Math.max(ay, ay + dy) + R;
    const xa = Math.ceil(Math.min(ax, ax + dx) - R), xb = Math.max(ax, ax + dx) + R;
    for (let y = ya; y <= yb; y++) {
      let s = -1, e = -1;
      for (let x = xa; x <= xb; x++) {
        let t = ((x - ax) * dx + (y - ay) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ax + t * dx - x, v = ay + t * dy - y, r = a + (b - a) * t;
        if (u * u + v * v <= r * r) { if (s < 0) s = x; e = x; }
      }
      if (s >= 0) span(y, s, e);
    }
    done(paint, o);
  }
  // 画素単位の細部
  function set(x, y, c) { if (x >= wx0 && y >= wy0 && x <= wx1 && y <= wy1) px[y * S + x] = c; }
  // 線（w は画素の太さ、c は 1=黒 2=白）
  function ln(x0, y0, x1, y1, c, w) {
    let a = Math.round(X(x0)), b = Math.round(Y(y0));
    const e = Math.round(X(x1)), f = Math.round(Y(y1));
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    const n = w || 1, h = (n - 1) >> 1;
    let err = dx + dy;
    for (;;) {
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(a - h + i, b - h + j, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 丸い点（r は画素）
  function dt(x, y, r, c) {
    const a = Math.round(X(x)), b = Math.round(Y(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(a + i, b + j, c);
  }
  // きらめき（白十字＋黒ふち）
  function sp(x, y, r) {
    const a = Math.round(X(x)), b = Math.round(Y(y));
    for (let i = -r; i <= r; i++) { set(a + i, b - 2, 1); set(a + i, b + 2, 1); set(a - 2, b + i, 1); set(a + 2, b + i, 1); }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) set(a + i, b + j, 1);
    set(a - r - 1, b, 1); set(a + r + 1, b, 1); set(a, b - r - 1, 1); set(a, b + r + 1, 1);
    for (let i = -r; i <= r; i++) { set(a + i, b, 2); set(a, b + i, 2); }
    set(a - 1, b, 2); set(a + 1, b, 2);
  }
  // 塗り: 球面の陰影 / 横・縦の階調
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * cl((l + 0.45) / 1.25, 0, 1);
    };
  }
  const gx = (a, va, b, vb) => x => va + (vb - va) * cl((x - a) / (b - a), 0, 1);
  const gy = (a, va, b, vb) => (x, y) => va + (vb - va) * cl((y - a) / (b - a), 0, 1);
  const orb = (cx, cy, rx, ry, lo, hi, o) => el(cx, cy, rx, ry, ball(cx, cy, rx, ry, lo, hi), o);
  // 外周の黒ふちを足して出力
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (px[i]) continue;
        const a = px[i - 1], b = px[i + 1], c = px[i - S], d = px[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) px[i] = 3;
      }
    }
    for (let i = 0; i < S * S; i++) { const c = px[i]; out[i] = c === 0 ? 0 : c === 2 ? WHITE : BLACK; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N, sx = Math.cos(ph) * 7, sy = Math.sin(ph) * 2, grow = 1 + 0.12 * Math.sin(ph - 1);
    // 陶器の泡鉢
    orb(34, 61, 17.4, 3.8, 0.4, 1);
    const bowl = [];
    for (let i = 0; i <= 24; i++) { const a = i * Math.PI / 24; bowl.push([34 + Math.cos(a) * 29, 45 + Math.sin(a) * 17]); }
    pg(bowl, (x, y) => {
      const u = (x - 34) / 29, v = (y - 45) / 17;
      const band = y - (51 + Math.sqrt(Math.max(0, 1 - u * u)) * 4);
      if (band >= 0 && band < 2.6) return x % 6 < 3 ? 0.35 : 0.08;
      const l = -0.6 * u - 0.3 * v + 0.45 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return cl(0.72 + l * 0.6, 0.35, 1);
    });
    orb(34, 45, 30.2, 7.7, 0.8, 1.15);
    el(34, 45, 26, 5.5, 0.4, { o: 1 });
    const foam = (x, y, r) => { el(x, y, r, r * 0.85, ball(x, y, r, r * 0.85, 0.55, 1.35), { o: 1 }); };
    for (const [x, y, r] of [[15, 43, 7], [53, 43, 7], [22, 39, 7], [46, 38, 8], [34, 38, 9]]) foam(x, y - (grow - 1) * 8, r * grow);
    // ブラシ
    const bx = 34 + sx, by = 31 + sy, tilt = sx * 0.6;
    pg([[bx - 6, by - 2], [bx + 6, by - 2], [bx + 12 - sx * 0.3, by + 9], [bx + 6 - sx * 0.3, by + 13], [bx - 8 - sx * 0.3, by + 12], [bx - 12 - sx * 0.3, by + 8]], (x, y) => {
      const k = Math.floor((x - bx + (y - by) * (x < bx ? 0.35 : -0.35) + 60) / 1.6) % 3;
      if (y > by + 8) return k === 0 ? 0.55 : 1;
      return k === 0 ? 0.12 : k === 1 ? 0.55 : 0.85;
    });
    rc(bx - 7, by - 7, 15, 6, (x) => x < bx - 3 ? 0.8 : x < bx - 1 ? 1 : x < bx + 4 ? 0.6 : 0.3);
    ln(bx - 6.4, by - 4, bx + 7.4, by - 4, 1, 1);
    sg(bx + tilt * 0.4, by - 11, bx + tilt, by - 19, 4.2, 6, 0.18);
    orb(bx + tilt, by - 20, 8.2, 8.2, 0, 0.6);
    orb(bx, by - 9, 7.7, 3.7, 0.05, 0.55);
    el(bx + tilt - 3, by - 23, 1.7, 2.6, 1, { o: 0 }); dt(bx + tilt - 3.6, by - 18.4, 1, 2);
    ln(bx - 4, by - 10.4, bx - 2, by - 14, 2, 2);
    // 手前の泡
    [[11, 46, 5.5], [19, 46, 6.5], [29, 45, 6], [40, 46, 6.5], [50, 45, 6.5], [58, 46, 4.5]].forEach(([x, y, r], i) => {
      const w = Math.sin(ph * 2 + i * 1.7);
      foam(x + (i - 2.5) * (grow - 1) * 4, y - w - (grow - 1) * 6, r * grow);
    });
    for (const [x, y] of [[18, 43], [31, 43], [43, 46], [51, 41], [24, 47]]) { orb(x, y, 1.7, 1.7, 0.7, 1.1, { o: 1 }); dt(x - 0.6, y - 0.6, 0.8, 2); }
    // 舞う泡
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 6) % 24) / 24, r = 1.6 + (k % 3) * 0.7;
      const x = k % 2 ? 51 + u * 9 + k : 17 - u * 9 - k, y = 36 - u * 26 + k * 2;
      orb(x, y, r, r, 0.75, 1.1, { o: 1 }); dt(x - 0.7, y - 0.7, 1, 2);
    }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return shaving_brush_mono;
},
function(){
const stink_cloud_mono = (() => {
  // もわもわ悪臭の雲 1bit 12fps 48コマ
  const N = 48, K = 2.12, CX = 34, CY = 34;
  const S = 156, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const px = new Uint8Array(S * S), m = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OX = 78 - CX * K, OY = 78 - CY * K;
  const X = x => OX + x * K, Y = y => OY + y * K;
  const TAU = Math.PI * 2;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = v => v * v * (3 - 2 * v);
  const ink = (v, x, y) => v * 16 > BM[((y & 3) << 2) | (x & 3)] + 0.5 ? 2 : 1;
  let grouping = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  let wx0 = 3, wy0 = 3, wx1 = S - 4, wy1 = S - 4;
  // 描画窓（引数なしで解除）
  function win(a, b, c, d) {
    if (a === undefined) { wx0 = 3; wy0 = 3; wx1 = S - 4; wy1 = S - 4; return; }
    wx0 = Math.round(X(a)); wy0 = Math.round(Y(b)); wx1 = Math.round(X(c)); wy1 = Math.round(Y(d));
  }

  // mask -> pixels : 内側に黒い主線を残して面を塗る
  function commit(paint, o) {
    const rim = o && o.o !== undefined ? o.o : 2, clip = o && o.clip;
    const fnp = typeof paint === "function";
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!m[i] || (clip && !px[i])) continue;
        let edge = false;
        if (rim) {
          edge = !m[i - 1] || !m[i + 1] || !m[i - S] || !m[i + S];
          if (!edge && rim > 1) edge = !m[i - 2] || !m[i + 2] || !m[i - 2 * S] || !m[i + 2 * S] || !m[i - S - 1] || !m[i - S + 1] || !m[i + S - 1] || !m[i + S + 1];
        }
        if (edge) { px[i] = 1; continue; }
        const v = fnp ? paint((x - OX) / K, (y - OY) / K, x, y) : paint;
        if (v !== null) px[i] = ink(v, x, y);
      }
    }
    for (let y = by0; y <= by1; y++) m.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function span(y, a, b) {
    const x0 = Math.max(wx0, Math.ceil(a)), x1 = Math.min(wx1, Math.floor(b));
    if (y < wy0 || y > wy1 || x1 < x0) return;
    m.fill(1, y * S + x0, y * S + x1 + 1);
    if (x0 < bx0) bx0 = x0; if (x1 > bx1) bx1 = x1;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function done(paint, o) { if (!grouping) commit(paint, o); }
  // 複数の形を一つの輪郭にまとめる
  function group(paint, fn, o) { grouping = true; fn(); grouping = false; commit(paint, o); }
  function el(cx, cy, rx, ry, paint, o) {
    const ex = X(cx), ey = Y(cy), a = rx * K, b = ry * K;
    for (let y = Math.ceil(ey - b); y <= ey + b; y++) {
      const d = (y - ey) / b, w = a * Math.sqrt(Math.max(0, 1 - d * d));
      span(y, ex - w, ex + w);
    }
    done(paint, o);
  }
  function pg(p, paint, o) {
    let lo = 1e9, hi = -1e9;
    const q = p.map(v => { const t = [X(v[0]), Y(v[1])]; if (t[1] < lo) lo = t[1]; if (t[1] > hi) hi = t[1]; return t; });
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const yy = y + 0.013, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) span(y, xs[i], xs[i + 1]);
    }
    done(paint, o);
  }
  function rc(x, y, w, h, paint, o) { pg([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, o); }
  function sg(x0, y0, x1, y1, r0, r1, paint, o) {
    const ax = X(x0), ay = Y(y0), dx = X(x1) - ax, dy = Y(y1) - ay, L = dx * dx + dy * dy || 1;
    const a = r0 * K, b = r1 * K, R = Math.max(a, b);
    const ya = Math.ceil(Math.min(ay, ay + dy) - R), yb = Math.max(ay, ay + dy) + R;
    const xa = Math.ceil(Math.min(ax, ax + dx) - R), xb = Math.max(ax, ax + dx) + R;
    for (let y = ya; y <= yb; y++) {
      let s = -1, e = -1;
      for (let x = xa; x <= xb; x++) {
        let t = ((x - ax) * dx + (y - ay) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ax + t * dx - x, v = ay + t * dy - y, r = a + (b - a) * t;
        if (u * u + v * v <= r * r) { if (s < 0) s = x; e = x; }
      }
      if (s >= 0) span(y, s, e);
    }
    done(paint, o);
  }
  // 画素単位の細部
  function set(x, y, c) { if (x >= wx0 && y >= wy0 && x <= wx1 && y <= wy1) px[y * S + x] = c; }
  // 線（w は画素の太さ、c は 1=黒 2=白）
  function ln(x0, y0, x1, y1, c, w) {
    let a = Math.round(X(x0)), b = Math.round(Y(y0));
    const e = Math.round(X(x1)), f = Math.round(Y(y1));
    const dx = Math.abs(e - a), dy = -Math.abs(f - b), sx = a < e ? 1 : -1, sy = b < f ? 1 : -1;
    const n = w || 1, h = (n - 1) >> 1;
    let err = dx + dy;
    for (;;) {
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(a - h + i, b - h + j, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 丸い点（r は画素）
  function dt(x, y, r, c) {
    const a = Math.round(X(x)), b = Math.round(Y(y)), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(a + i, b + j, c);
  }
  // きらめき（白十字＋黒ふち）
  function sp(x, y, r) {
    const a = Math.round(X(x)), b = Math.round(Y(y));
    for (let i = -r; i <= r; i++) { set(a + i, b - 2, 1); set(a + i, b + 2, 1); set(a - 2, b + i, 1); set(a + 2, b + i, 1); }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) set(a + i, b + j, 1);
    set(a - r - 1, b, 1); set(a + r + 1, b, 1); set(a, b - r - 1, 1); set(a, b + r + 1, 1);
    for (let i = -r; i <= r; i++) { set(a + i, b, 2); set(a, b + i, 2); }
    set(a - 1, b, 2); set(a + 1, b, 2);
  }
  // 塗り: 球面の陰影 / 横・縦の階調
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return lo + (hi - lo) * cl((l + 0.45) / 1.25, 0, 1);
    };
  }
  const gx = (a, va, b, vb) => x => va + (vb - va) * cl((x - a) / (b - a), 0, 1);
  const gy = (a, va, b, vb) => (x, y) => va + (vb - va) * cl((y - a) / (b - a), 0, 1);
  const orb = (cx, cy, rx, ry, lo, hi, o) => el(cx, cy, rx, ry, ball(cx, cy, rx, ry, lo, hi), o);
  // 外周の黒ふちを足して出力
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (px[i]) continue;
        const a = px[i - 1], b = px[i + 1], c = px[i - S], d = px[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) px[i] = 3;
      }
    }
    for (let i = 0; i < S * S; i++) { const c = px[i]; out[i] = c === 0 ? 0 : c === 2 ? WHITE : BLACK; }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 立ちのぼる波線
    [[18, 0, 16], [34, 2.1, 6], [50, 4.2, 14]].forEach(([x0, off, top]) => {
      let p = [];
      for (let y = top - 4; y <= 22; y++) {
        if ((y + Math.floor(f / 2)) % 11 < 2) { if (p.length > 1) path(p, 1, 3); p = []; continue; }
        p.push([x0 + Math.sin(y * 0.55 + ph * 3 + off) * 2.6, y]);
      }
      if (p.length > 1) path(p, 1, 3);
    });
    const puff = (x, y, r, k, lo, hi) => {
      const s = 1 + 0.09 * Math.sin(ph * 2 + k), a = x + Math.sin(ph + k) * 1.2, b = y + Math.cos(ph * 2 + k) * 0.8;
      orb(a, b, r * s, r * s, lo, hi);
    };
    // 雲
    puff(14, 47, 10, 0, 0.25, 0.85); puff(54, 47, 10, 2, 0.2, 0.75);
    puff(23, 37, 11, 1, 0.35, 1.05); puff(45, 36, 12, 3, 0.3, 1);
    puff(34, 45, 17, 4, 0.25, 1.05);
    puff(21, 53, 9, 5, 0.2, 0.75); puff(46, 53, 9.5, 1.5, 0.15, 0.7); puff(34, 56, 8, 3.5, 0.15, 0.65);
    // 渋い顔
    const sq = f % 24 < 12 ? 0 : 1;
    el(34, 47.5, 14, 8.6, ball(34, 45, 18, 14, 0.7, 1.1), { o: 0 });
    for (const d of [-1, 1]) {
      const x = 34 + d * 7;
      path([[x - d * 3, 43 + sq], [x + d * 1.4, 45], [x - d * 3, 47 - sq]], 1, 3);
      for (let k = 0; k < 3; k++) ln(34 + d * (10 + k * 1.6), 49.6, 34 + d * (9 + k * 1.6), 51.6, 1, 1);
    }
    path([[29, 53], [31, 51], [34, 53], [37, 51], [39, 53]], 1, 3);
    for (const [x, y] of [[22, 33], [46, 31], [52, 45], [13, 45], [41, 56]]) { dt(x, y, 3, 1); dt(x - 0.5, y - 0.5, 1, 2); }
    // 虫：周回してふらりと落ちる
    function fly(x, y, dead) {
      const up = f & 1, wy = dead ? y + 2 : y - (up ? 3 : 1);
      orb(x - 3, wy, 2.9, dead ? 1.8 : 2.2, 0.85, 1.1, { o: 1 }); orb(x + 3, wy, 2.9, dead ? 1.8 : 2.2, 0.85, 1.1, { o: 1 });
      orb(x, y, 3.2, 3, 0, 0.45);
      if (dead) { for (const d of [-1, 1]) { ln(x + d * 1.2 - 0.7, y - 0.9, x + d * 1.2 + 0.7, y + 0.5, 2, 1); ln(x + d * 1.2 - 0.7, y + 0.5, x + d * 1.2 + 0.7, y - 0.9, 2, 1); } }
      else { dt(x - 1.2, y, 1.2, 2); dt(x + 1.2, y, 1.2, 2); }
    }
    const orbit = a => [34 + Math.cos(a) * 27, 26 + Math.sin(a) * 13];
    if (f < 30) {
      const a = -2.9 + f / 30 * Math.PI * 2.1, p = orbit(a);
      for (let k = 2; k < 8; k += 2) { const q = orbit(a - k * 0.11); if (!px[Math.round(Y(q[1])) * S + Math.round(X(q[0]))]) dt(q[0], q[1], 1.2, 1); }
      fly(p[0], p[1], false);
    } else if (f < 42) {
      const u = (f - 30) / 12, p = orbit(-2.9 + Math.PI * 2.1);
      fly(p[0] + Math.sin(u * 10) * 3 + u * 2, p[1] + u * u * 36, u > 0.25);
    } else {
      const u = (f - 42) / 6, p = orbit(-2.9);
      fly(p[0], p[1] + (1 - u) * 8, false);
    }
    const p2 = orbit(ph * 2 + 1.2), sxp = p2[0], syp = 34 + (p2[1] - 26) * 0.6 - 16;
    orb(sxp + ((f & 1) ? 2 : -2), syp - 2, 1.7, 1.3, 0.85, 1.1, { o: 1 });
    orb(sxp, syp, 2, 1.8, 0, 0.35, { o: 1 });
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return stink_cloud_mono;
},
function(){
const rainbow_eucalyptus_mono = (() => {
  // 虹色の樹皮のユーカリ　1bit 12fps 48コマ
  const DIM = 156, K = 2.11, OF = (156 - 68 * 2.11) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function art(f, ph) {
    const sway = Math.sin(ph) * 0.8;
    seg(27, 55, 14, 61, 3.8, 1.4, 0.35, 2);
    seg(41, 55, 54, 61, 3.8, 1.4, 0.2, 2);
    seg(30, 26, 19, 14, 3.2, 2, 0.75, 2);
    seg(39, 26, 50, 13, 3.2, 2, 0.4, 2);
    // 縦じまの幹（濃淡の違う帯と樹皮の筋で色の違いを表す）
    const tones = [0.95, 0.42, 0.75, 0.16, 0.88, 0.55, 0.28];
    poly([[26, 20], [42, 20], [44, 44], [48, 62], [39, 60], [34, 62.5], [29, 60], [20, 62], [24, 44]], (x, y, i, j) => {
      const u = x + Math.sin(y * 0.19) * 1.8 + (y - 40) * 0.07;
      const s = (u - 20) / 3.6;
      const k = ((Math.floor(s) % 7) + 7) % 7;
      if (s - Math.floor(s) < 0.14) return 0;
      let t = tones[k];
      if ((y + k * 7) % 15 < 2.2) t += 0.3;
      if (k % 2 && (j + k * 5) % 11 === 0 && i % 2) t = 1;
      const edge = (x - 34) / 13;
      return t + (edge < -0.45 ? 0.15 : edge > 0.45 ? -0.22 : 0);
    }, 2);
    // めくれた下の鮮やかな面と薄い皮
    poly([[35.5, 33], [40.5, 36], [39, 48], [35.5, 45]], 1, 2);
    line(37.5, 36, 37.5, 45, 1, 0);
    poly([[40.5, 36], [44 + Math.sin(ph * 2), 39], [39, 48]], 0.55, 1);
    // 葉の房
    const leaves = [[13, 17, 9, 6], [55, 16, 9, 6], [23, 11, 10, 7], [45, 10, 10, 7], [34, 15, 11, 8]];
    leaves.forEach((q, n) => {
      const x = q[0] + (n % 2 ? sway : -sway), y = q[1];
      ell(x, y, q[2], q[3], sph(x, y, q[2], q[3], 0.12, 0.8), 2);
      for (let k = 0; k < 7; k++) {
        const a = k * 2.4 + n;
        const r = 0.25 + (k % 3) * 0.24;
        const lx = x + Math.cos(a) * q[2] * r, ly = y + Math.sin(a) * q[3] * r;
        seg(lx - 2, ly - 0.8, lx + 1.6, ly + 1, 0.4, 1.1, k % 2 ? 1 : 0.1, 1);
      }
    });
    // はがれて舞う樹皮
    const fall = f / 48;
    const bx = 46 + fall * 10 + Math.sin(ph * 2) * 3, by = 29 + fall * 27;
    const c = Math.cos(ph * 2);
    seg(bx - 3 * c, by - 3.5, bx + 3 * c, by + 3.5, 1.8, 1.2, 0.85, 2);
    const g = (f + 24) % 48 / 48;
    const sx = 20 - g * 8, sy = 33 + g * 23;
    seg(sx, sy, sx + Math.sin(ph * 2) * 3, sy + 5, 1.5, 1.1, 0.45, 2);
    if (f % 24 < 8) spark(38, 39, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rainbow_eucalyptus_mono;
},
function(){
const rhodochrosite_mono = (() => {
  // 縞の菱マンガン鉱　1bit 12fps 48コマ
  const DIM = 156, K = 2.2, OF = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  let still = null;
  const stoneMap = new Float32Array(NN);
  function paint() {
    const rad = a => 27 + 1.6 * Math.sin(3 * a + 1) + 1.1 * Math.sin(5 * a);
    const stone = (cy, grow) => (x, y) => {
      const dx = x - 34, dy = (y - cy) / 0.9;
      return Math.hypot(dx, dy) <= rad(Math.atan2(dy, dx)) + grow;
    };
    // 厚み（側面は粗い削り肌）
    raster(2, 8, 66, 66, stone(36.5, 0), (x, y, i, j) => ((i * 7 + j * 3) % 13 < 3 ? 0 : x < 24 ? 0.55 : x < 46 ? 0.3 : 0.14), 2);
    const bands = [1, 1, 0.62, 0.62, 0.08, 0.9, 0.9, 0.45, 0.72, 0.72, 0.2, 0.2, 1, 0.6, 0.95, 0.35, 0.35, 0.8];
    raster(2, 2, 66, 62, stone(31, 0), (x, y) => {
      const dx = x - 34, dy = (y - 31) / 0.9;
      const R = rad(Math.atan2(dy, dx)), d = Math.hypot(dx, dy);
      const wx = x - 29, wy = y - 34, wa = Math.atan2(wy, wx);
      const w = Math.hypot(wx, wy) + 1.7 * Math.sin(wa * 6 + 0.6) + 0.8 * Math.sin(wa * 11);
      let t = bands[Math.floor(w * 0.82) % bands.length];
      if (d > R - 1.7) t = 0.18;
      else if (d > R - 3) t = 0.95;
      stoneMap[Math.floor(P(y)) * DIM + Math.floor(P(x))] = x + y * 0.7;
      return dx + dy > 24 ? t - 0.16 : t;
    }, 2);
  }
  function art(f, ph) {
    if (!still) {
      paint();
      still = T.slice();
    }
    T.set(still);
    const sweep = -22 + f * 2.6;
    for (let p = 0; p < NN; p++) if (stoneMap[p] && T[p] > 0 && Math.abs(stoneMap[p] - sweep) < 4) T[p] = Math.min(1, T[p] + 0.3);
    line(16, 19, 22, 13, 3, 1);
    line(14, 24, 15, 21.5, 2, 1);
    const spots = [[18, 16], [47, 22], [41, 46], [22, 42]];
    spots.forEach((s, i) => {
      const t = (f + i * 12) % 48;
      if (t < 10) spark(s[0], s[1], t < 3 || t > 7 ? 3 : 6);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rhodochrosite_mono;
},
function(){
const broadcast_van_mono = (() => {
  // 放送の中継車　1bit 12fps 48コマ
  const DIM = 156, K = 2.05, OF = (156 - 68 * 2.05) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function art(f, ph) {
    const top = 17 - (3 + 3 * Math.sin(ph));
    box(24, top + 3, 4, 26 - top, cyl(24, 4, 0.25, 1), 2);
    box(21.5, 24, 9, 5, 0.45, 2);
    const face = Math.cos(ph * 2);
    const w = 3 + Math.abs(face) * 7;
    ell(26, top, w, 6.5, face > 0 ? sph(30, top + 3, w, 6.5, 0.5, 1) : sph(26, top, w, 6.5, 0.1, 0.55), 2);
    if (face > 0) ell(26, top, w * 0.55, 3.4, 0.45, 1);
    line(26, top, 26 + face * 6, top - 3.5, 2, 0);
    ell(26 + face * 6, top - 3.5, 1.5, 1.5, 0.2, 2);
    // 電波の輪
    for (let k = 0; k < 3; k++) {
      const r = 9 + ((f + k * 8) % 24) * 0.6;
      arc(31, top, r, r, -0.95, 0.25, r < 15 ? 3 : 2, 1);
    }
    // 車体
    poly([[4, 28], [45, 28], [45, 35], [53, 35], [61, 45], [63, 55], [4, 55]], (x, y) => {
      if (y < 30.2) return 0.55;
      if (y > 49) return y > 52 ? 0.12 : 0.38;
      return x < 8 ? 1 : y > 47 ? 0.75 : 0.97;
    }, 2);
    box(4.5, 41, 57, 4.4, 0.3);
    line(4.5, 41, 60, 41, 1, 0);
    line(4.5, 45.6, 61.5, 45.6, 2, 0);
    poly([[47, 36.5], [52.5, 36.5], [58.5, 43], [47, 43]], (x, y) => (Math.abs(x + y - 93) < 1.4 ? 1 : 0.14), 2);
    line(45, 30, 45, 53, 2, 0);
    box(46.5, 46.6, 3.5, 1.2, 0);
    // 側面の機材扉
    box(9, 31, 15, 9.4, 0.62, 2);
    for (let i = 0; i < 3; i++) {
      box(11 + i * 4.2, 32.8, 2.6, 5.6, 0, 1);
      line(11.6 + i * 4.2, 33.5, 11.6 + i * 4.2, 36, 1, 1);
    }
    for (let i = 0; i < 3; i++) {
      const on = Math.floor(f / 4) % 3 === i;
      box(27.5 + i * 5.2, 33, 3.6, 3.6, on ? 1 : 0.18, 2);
      if (on) spark(29.3 + i * 5.2, 34.8, 4);
    }
    box(59.5, 47, 3, 3.4, 1, 2);
    box(4.5, 47, 2.4, 3.4, 0.15, 1);
    for (const wx of [16, 50]) {
      ell(wx, 55.5, 7.2, 7.2, 0.08, 2);
      ell(wx, 55.5, 4, 4, sph(wx, 55.5, 4, 4, 0.4, 1), 1);
      line(wx, 55.5, wx + Math.cos(ph * 4) * 2.8, 55.5 + Math.sin(ph * 4) * 2.8, 2, 0);
      ell(wx, 55.5, 1.1, 1.1, 0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return broadcast_van_mono;
},
function(){
const geothermal_plant_mono = (() => {
  // 地熱の蒸気発電所　1bit 12fps 48コマ
  const DIM = 156, K = 2.11, OF = (156 - 68 * 2.11) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function art(f, ph) {
    // 山
    poly([[30, 52], [52, 21], [64, 43], [64, 52]], (x, y, i, j) => ((i + j) % 7 === 0 ? 0 : x < 52 ? 0.45 : 0.22), 2);
    poly([[3, 52], [18, 22], [26, 34], [31, 30], [43, 52]], (x, y, i, j) => {
      if (y < 30 + Math.sin(x * 1.3) * 1.6 && x < 26) return 1;
      return (i - j + 999) % 6 === 0 ? 0.1 : x < 18 ? 0.68 : 0.4;
    }, 2);
    // 冷却塔
    poly([[37, 56], [39, 47], [39, 40], [38, 34], [36.5, 29], [55.5, 29], [54, 34], [53, 40], [53, 47], [55, 56]], cyl(37, 18, 0.35, 1), 2);
    box(38.5, 35, 15, 2.2, 0.15);
    ell(46, 29, 9.4, 2.2, 0.1, 2);
    // 蒸気
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 12) % 48) / 48;
      const x = 46 - t * 13 + Math.sin(t * 7 + k) * 2, y = 26 - t * 17;
      const r = 3.8 + Math.sin(t * Math.PI) * 3.8 - (t > 0.8 ? (t - 0.8) * 14 : 0);
      ell(x, y, r, r * 0.82, sph(x, y, r, r * 0.82, 0.55, 1.15), 2);
    }
    box(3, 54, 62, 8, (x, y, i, j) => ((i * 3 + j * 5) % 11 < 2 ? 0 : y < 56 ? 0.55 : 0.28), 2);
    // 建屋
    box(7, 43, 17, 12, 0.93, 2);
    poly([[4.5, 43.5], [15, 35.5], [26.5, 43.5]], (x, y, i, j) => (j % 4 === 0 ? 0 : x < 15 ? 0.45 : 0.2), 2);
    for (let i = 0; i < 2; i++) box(9.5 + i * 7.5, 45.5, 4.5, 4.5, (f % 24 < 12) === (i === 0) ? 1 : 0.12, 2);
    // 銀の配管
    const hp = y => vcyl(y - 2.6, 5.2, 0.2, 1);
    const vp = x => cyl(x - 2.6, 5.2, 0.2, 1);
    seg(27, 46, 27, 56, 2.6, 2.6, vp(27), 2);
    seg(27, 46, 37, 46, 2.6, 2.6, hp(46), 2);
    seg(37, 46, 37, 56, 2.6, 2.6, vp(37), 2);
    seg(7, 57.5, 62, 57.5, 2.7, 2.7, hp(57.5), 2);
    for (const x of [16, 27, 46, 56]) box(x - 1.3, 54, 2.6, 7, 0.4, 2);
    const flow = f % 12;
    for (let x = 10 + flow; x < 60; x += 12) line(x, 56.4, x + 2.5, 56.4, 2, 1);
    // 送電塔
    line(58, 53, 60, 35, 2, 0.1);
    line(62.5, 53, 60.5, 35, 2, 0.1);
    for (let y = 40; y < 52; y += 4) line(58.6, y, 61.8, y + 3, 1, 0.1);
    line(56.5, 37, 63.5, 37, 2, 0);
    const on = f % 16 < 9;
    ell(60.2, 32, 2.6, 2.6, on ? 1 : 0.2, 2);
    if (on) spark(60.2, 32, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return geothermal_plant_mono;
},
function(){
const banknote_counter_mono = (() => {
  // 紙幣を数える機械　1bit 12fps 48コマ
  const DIM = 156, K = 2.2, OF = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = DIM;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const NN = DIM * DIM;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // T: -1 透明 / 0 黒 〜 1 白（中間はディザ）
  const base = new Float32Array(NN), pool = [new Float32Array(NN), new Float32Array(NN)];
  const mk = new Int32Array(NN), list = new Int32Array(NN);
  let T = base, depth = 0, stamp = 0, top = DIM, bottom = 0;
  function disc(r) {
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) o.push(y * DIM + x);
    return o;
  }
  const DS = [[0], disc(1), disc(2)];
  const P = v => OF + v * K;
  const lo = v => Math.max(3, Math.floor(P(v)) - 1);
  const hi = v => Math.min(DIM - 4, Math.ceil(P(v)) + 1);
  function outline(n, r) {
    const d = DS[r];
    for (let k = 0; k < n; k++) {
      const p = list[k];
      if (mk[p - 1] === stamp && mk[p + 1] === stamp && mk[p - DIM] === stamp && mk[p + DIM] === stamp) continue;
      for (let m = 0; m < d.length; m++) if (mk[p + d[m]] !== stamp) T[p + d[m]] = 0;
    }
  }
  function raster(x0, y0, x1, y1, test, tone, ol) {
    const ax = lo(x0), bx = hi(x1), ay = lo(y0), by = hi(y1);
    stamp++;
    let n = 0;
    for (let j = ay; j <= by; j++) {
      const y = (j + 0.5 - OF) / K;
      for (let i = ax; i <= bx; i++) {
        if (!test((i + 0.5 - OF) / K, y)) continue;
        const p = j * DIM + i;
        mk[p] = stamp;
        list[n++] = p;
      }
    }
    if (ay < top) top = ay;
    if (by > bottom) bottom = by;
    if (ol) outline(n, ol);
    const isFn = typeof tone === "function";
    for (let k = 0; k < n; k++) {
      const p = list[k];
      let v = tone;
      if (isFn) {
        const i = p % DIM, j = (p - i) / DIM;
        v = tone((i + 0.5 - OF) / K, (j + 0.5 - OF) / K, i, j);
        if (v === null) continue;
      }
      T[p] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  function ell(cx, cy, rx, ry, tone, ol) {
    if (rx <= 0 || ry <= 0) return;
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b <= 1;
    }, tone, ol);
  }
  function ring(cx, cy, rx, ry, th, tone, ol) {
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return false;
      const c = (x - cx) / Math.max(0.3, rx - th), d = (y - cy) / Math.max(0.3, ry - th);
      return c * c + d * d > 1;
    }, tone, ol);
  }
  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, tone, ol) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    raster(a, b, c, d, (x, y) => inPoly(pts, x, y), tone, ol);
  }
  function box(x, y, w, h, tone, ol, r) {
    const q = r || 0;
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const dx = Math.max(x + q - u, 0, u - x - w + q), dy = Math.max(y + q - v, 0, v - y - h + q);
      return dx * dx + dy * dy <= q * q + 0.01;
    }, tone, ol);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, ol) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = x - x0 - t * dx, b = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      return a * a + b * b <= r * r;
    }, tone, ol);
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, w, tone) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = w >> 1;
    for (let k = 0; k <= n; k++) {
      const cx = Math.floor(ax + (bx - ax) * k / n) - h, cy = Math.floor(ay + (by - ay) * k / n) - h;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          if (w > 3 && (i === 0 || i === w - 1) && (j === 0 || j === w - 1)) continue;
          const x = cx + i, y = cy + j;
          if (x > 2 && y > 2 && x < DIM - 3 && y < DIM - 3) T[y * DIM + x] = tone;
        }
      }
    }
  }
  function curve(pts, w, tone) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, tone);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, tone) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, tone);
    }
  }
  function spark(x, y, r) {
    const cx = Math.round(P(x)), cy = Math.round(P(y));
    const set = (i, j, v) => {
      if (i > 2 && j > 2 && i < DIM - 3 && j < DIM - 3) T[j * DIM + i] = v;
    };
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let m = -1; m <= 1; m++) { set(cx + k, cy + m, 0); set(cx + m, cy + k, 0); }
    }
    for (let k = -r; k <= r; k++) { set(cx + k, cy, 1); set(cx, cy + k, 1); }
    set(cx - 1, cy - 1, 1); set(cx + 1, cy - 1, 1); set(cx - 1, cy + 1, 1); set(cx + 1, cy + 1, 1);
  }
  function group(fn, ol) {
    const dst = T, src = pool[depth++];
    src.fill(-1);
    T = src;
    const t0 = top, b0 = bottom;
    top = DIM;
    bottom = 0;
    fn();
    T = dst;
    depth--;
    stamp++;
    let n = 0;
    const from = Math.max(0, top - 2) * DIM, to = Math.min(DIM, bottom + 3) * DIM;
    top = Math.min(t0, top);
    bottom = Math.max(b0, bottom);
    for (let p = from; p < to; p++) if (src[p] >= 0) { mk[p] = stamp; list[n++] = p; }
    if (ol !== 0) outline(n, ol || 2);
    for (let k = 0; k < n; k++) T[list[k]] = src[list[k]];
  }
  // 陰影
  const sph = (cx, cy, rx, ry, a, b) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return a + (b - a) * Math.max(0, Math.min(1, (s + 0.45) / 1.35));
  };
  const cyl = (x0, w, a, b) => x => b - (b - a) * Math.min(1, Math.abs((x - x0) / w - 0.32) * 1.5);
  const vcyl = (y0, h, a, b) => (x, y) => b - (b - a) * Math.min(1, Math.abs((y - y0) / h - 0.3) * 1.5);
  function flush() {
    const d = DS[2];
    for (let j = 1; j < DIM - 1; j++) {
      for (let i = 1; i < DIM - 1; i++) {
        const p = j * DIM + i;
        if (!(T[p] >= 0)) continue;
        if (T[p - 1] !== -1 && T[p + 1] !== -1 && T[p - DIM] !== -1 && T[p + DIM] !== -1) continue;
        for (let m = 0; m < d.length; m++) if (T[p + d[m]] === -1) T[p + d[m]] = -2;
      }
    }
    for (let j = 0; j < DIM; j++) {
      for (let i = 0; i < DIM; i++) {
        const p = j * DIM + i, v = T[p];
        if (v === -1 || i < 1 || j < 1 || i > DIM - 2 || j > DIM - 2) out[p] = 0;
        else out[p] = v > TH[(j & 3) * 4 + (i & 3)] ? WH : BK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function art(f, ph) {
    const cyc = f % 24;
    const remain = 9 - Math.floor(cyc / 4);
    box(13, 14, 37, 22, 0.35, 2, 2);
    // 受け口の札束
    group(() => {
      for (let k = remain - 1; k >= 0; k--) {
        const x = 17 + k * 1.1, y = 18 - k * 1.3;
        poly([[x, y + 1], [x + 24, y - 2], [x + 27, y + 11], [x + 3, y + 14]], k % 2 ? 0.72 : 1, 1);
      }
      poly([[20, 21], [39, 18.6], [41, 27], [22, 29.6]], 0.86);
      curve([[20, 21], [39, 18.6], [41, 27], [22, 29.6], [20, 21]], 1, 0);
      ell(30.5, 24, 4, 3.6, 0.45, 1);
    });
    poly([[7, 33.5], [13, 28], [55, 28], [61, 33.5]], 0.8, 2);
    box(7.5, 33.5, 53, 27, (x, y) => (x > 54 ? 0.3 : y < 36 ? 1 : 0.62), 2, 2);
    box(15, 29, 38, 2.2, 0, 1);
    // 送り込まれる紙幣
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 2) % 6) / 6;
      const y = 27 + t * 17;
      if (y < 33) poly([[20 + t * 3, y], [46 + t * 3, y - 2], [47 + t * 3, y + 1.5], [21 + t * 3, y + 3.5]], 1, 2);
    }
    // 下の受け皿と積み上がる札
    box(13.5, 39.5, 35, 17.5, 0.08, 2);
    const n = 2 + Math.floor(cyc / 3);
    for (let k = 0; k < n; k++) {
      const y = 53.5 - k * 1.2;
      box(18, y, 26, 2.2, k % 2 ? 0.7 : 1, 1);
      box(29, y, 4, 2.2, 0.4);
    }
    const t = (f % 4) / 4;
    poly([[19, 41 + t * 7], [43, 40 + t * 7], [44, 43.4 + t * 7], [20, 45.4 + t * 7]], x => (x > 28 && x < 34 ? 0.35 : 1), 2);
    box(11, 55, 40, 3.2, 0.9, 2);
    // 表示部と灯
    box(50, 36.5, 9, 8, 0.05, 2);
    for (let i = 0; i < 3; i++) {
      const h = 1.5 + ((Math.floor(f / 3) + i) % 4) * 1.3;
      box(51.4 + i * 2.5, 43.5 - h, 1.4, h, 1);
    }
    const on = f % 12 < 8;
    ell(54.3, 50, 2.6, 2.6, on ? 1 : 0.2, 2);
    if (on) spark(54.3, 49.6, 6);
    box(52, 54.5, 5, 2.2, 0.15, 1);
    box(11, 61, 8, 2, 0.1, 1);
    box(50, 61, 8, 2, 0.1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T.fill(-1);
    art(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return banknote_counter_mono;
}
]);
