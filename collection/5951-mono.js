window.pixelBatch("5951-mono",[
function(){
const canal_city_mono = (() => {
  // 水の都の運河 1bit 12fps 48コマ
  const N = 48, K = 2.2, CX = 33.5, CY = 33.5;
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

  let back = null; // 空と家並みは動かないので一度だけ描く
  function scene(f) {
    const ph = f * TAU / N;
    win(4, 6, 64, 62);
    if (back) px.set(back);
    else { skyline(); back = px.slice(); }
    bridge(f, ph);
  }
  function skyline() {
    // 空と雲
    rc(4, 6, 60, 34, gy(6, 0.56, 22, 0.98), { o: 0 });
    group(1, () => { el(36, 13, 6, 2.6, 1); el(31, 14.4, 4.5, 2, 1); el(40, 14, 4, 1.8, 1); }, { o: 0 });
    function house(x, y, w, wall, roof) {
      rc(x, y, w, 41 - y, (u, v) => u > x + w - 2.6 ? wall - 0.3 : wall);
      for (let wy = y + 4; wy < 30; wy += 8) {
        for (let wx = x + 3; wx + 2 < x + w - 1; wx += 7) {
          rc(wx - 0.9, wy - 0.9, 4.8, 6.4, 1, { o: 1 });
          rc(wx, wy, 3, 4.6, 0.05, { o: 0 });
          ln(wx + 1.4, wy, wx + 1.4, wy + 4.4, 2, 1);
          ln(wx + 0.3, wy + 0.5, wx + 0.9, wy + 0.5, 2, 1);
          rc(wx - 1.4, wy + 5.2, 5.8, 1.5, 0, { o: 0 });
          dt(wx, wy + 4.6, 1.5, 2); dt(wx + 1.6, wy + 4.7, 1.5, 2); dt(wx + 3, wy + 4.6, 1.5, 2);
        }
      }
      pg([[x - 1.2, y + 1.5], [x + 2, y - 4.2], [x + w - 2, y - 4.2], [x + w + 1.2, y + 1.5]],
        (u, v, a, b) => (b % 4 === 0 || (a + ((b >> 2) & 1) * 3) % 6 === 0) ? 0 : v < y - 2 ? 0.62 : 0.3);
    }
    house(21, 19, 12, 0.94, 0); house(33, 22, 12, 0.66, 0);
    house(5, 14, 16, 0.76, 0); house(46, 12, 17, 0.9, 0);
  }
  function bridge(f, ph) {
    // 石の小橋（下はアーチ）
    const pts = [];
    for (let x = 12; x <= 55; x += 2) { const u = (x - 33.5) / 21.5; pts.push([x, 27 + u * u * 6]); }
    pts.push([55.5, 33.5], [55.5, 40], [11.5, 40], [11.5, 33.5]);
    pg(pts, (x, y, a, b) => {
      const u = (x - 33.5) / 21.5, top = 27 + u * u * 6;
      const e = ((x - 33.5) / 13) ** 2 + ((y - 40) / 8) ** 2;
      if (e < 0.78) return y > 37.2 ? (((a + f) % 8 < 4) ? 0.55 : 0.2) : (x > 26 && x < 41 && y > 35) ? 0.9 : 0.42;
      if (e < 1) return 0;
      if (y < top + 2.2) return y > top + 1.4 ? 0 : 1;
      if (e < 1.5) return (Math.floor(Math.atan2(40 - y, x - 33.5) * 5) % 2) ? 1 : 0.78;
      const row = Math.floor(y / 2.8);
      return (y % 2.8 < 0.5 || (x + (row & 1) * 3) % 6 < 0.5) ? 0 : 0.8;
    });
    for (let x = 16; x <= 52; x += 4) { const u = (x - 33.5) / 21.5, t = 27 + u * u * 6; ln(x, t - 3.4, x, t, 1, 2); }
    const rail = [];
    for (let x = 15; x <= 52; x += 1) { const u = (x - 33.5) / 21.5; rail.push([x, 23.6 + u * u * 6]); }
    path(rail, 1, 2);
    // 水面と映り込み
    rc(4, 40, 60, 23, (x, y, a, b) => {
      const s = Math.sin(y * 1.1 - ph * 2), wob = s * (1 + (y - 40) / 12) * 1.4;
      const u = x + wob;
      let v = y > 54 ? 0.22 : 0.34;
      if (y < 53) {
        if (u < 20 || u > 47) v = 0.55;
        if ((u > 8 && u < 11) || (u > 15 && u < 18) || (u > 50 && u < 53) || (u > 57 && u < 60)) v = y < 50 ? 0.1 : v;
        const q = (u - 33.5) / 13, w = (y - 40) / 8;
        if (q * q + w * w < 1) v = 0.72; else if (y < 47 && Math.abs(q) < 1.6) v = 0.45;
      }
      if (s > 0.82) v = 0.04;
      if (((x + Math.sin(y * 2.3) * 5 + f / 3 + 120) % 13) < 3.2 && Math.floor(y * 0.9) % 4 === 0) v = 1;
      return v;
    }, { o: 0 });
    ln(4, 40, 64, 40, 1, 2);
    // 舟の舳先が右から左へ
    const bx = 70 - f * 112 / N;
    pg([[bx, 45], [bx + 3, 49], [bx + 8, 51.5], [bx + 38, 51.5], [bx + 38, 58], [bx + 14, 59.5], [bx + 6, 56], [bx + 1, 50]],
      (x, y) => y < 52.6 ? 1 : (y > 53.4 && y < 54.8) ? 1 : 0.06);
    sg(bx + 1, 47, bx - 1, 41, 1.6, 1.1, 0.8);
    for (const [dx, y] of [[-3.4, 42], [-3.4, 44.2], [-2.4, 46.4]]) rc(bx + dx, y, 3.6, 1.5, 1, { o: 1 });
    rc(bx + 14, 48.6, 12, 3.4, 0.62);
    for (let k = 0; k < 7; k++) ln(bx + 4 + k * 6, 60.4 - (k & 1), bx + 6.4 + k * 6, 60.4 - (k & 1), 2, 2);
    // 鳩
    for (let k = 0; k < 3; k++) {
      const x = 8 + ((f * 56 / N + k * 19) % 56), y = 10 + k * 3 + 2 * Math.sin(ph * 2 + k * 2);
      const up = ((f >> 1) + k) & 1;
      group(1, () => {
        el(x + 1, y + 1, 3, 1.5, 1); el(x + 3.6, y + 0.2, 1.4, 1.3, 1);
        pg(up ? [[x - 0.5, y + 0.5], [x - 2.5, y - 3.8], [x + 2.5, y + 0.3]] : [[x - 0.5, y + 1], [x - 2.5, y + 4.6], [x + 2.5, y + 1.2]], 1);
        pg([[x - 1, y + 0.4], [x - 4, y + 2.4], [x - 0.5, y + 2]], 1);
      }, { o: 1 });
      dt(x + 4, y, 0.8, 1); ln(x + 5, y + 0.5, x + 5.8, y + 0.7, 1, 1);
    }
    win();
    ln(4, 6, 64, 6, 1, 3); ln(4, 62, 64, 62, 1, 3); ln(4, 6, 4, 62, 1, 3); ln(64, 6, 64, 62, 1, 3);
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return canal_city_mono;
},
function(){
const gravity_panel_mono = (() => {
  // 重力反転の床板 1bit 12fps 48コマ
  const N = 48, K = 2.14, CX = 34, CY = 33;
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

  function scene(frame) {
    const f = (frame + 22) % 48, ph = f * TAU / N, run = (f % 24) / 24;
    const sx = 3 + run * 76;
    const lit = v => (x, y) => { const d = x + (y - 40) - sx; return d > -5 && d < 0 ? Math.min(1, v + 0.45) : v; };
    // 床板
    pg([[13, 39], [55, 39], [65.5, 54], [2.5, 54]], lit(0.62));
    pg([[15.5, 41.5], [52.5, 41.5], [60.5, 52], [7.5, 52]], lit(0.14));
    rc(2.5, 53, 63, 9.5, (x, y) => { const v = y < 55 ? 0.95 : y < 58 ? 0.45 : 0.18; return lit(v)(x, y); });
    [[19, 1], [30, -1], [40, 1], [50, -1]].forEach(([cx, d], i) => {
      const glow = Math.floor(run * 4) === i, cy = 46.8;
      for (let k = 0; k < (glow ? 2 : 1); k++) {
        const y = cy + (k ? -d * 3 : d * 1);
        pg([[cx - 4.4, y - d * 2.4], [cx, y + d * 2], [cx + 4.4, y - d * 2.4], [cx + 4.4, y - d * 0.2], [cx, y + d * 4.2], [cx - 4.4, y - d * 0.2]], glow ? 1 : 0.72, { o: 1 });
      }
    });
    [7, 19, 31, 43, 55].forEach(x => {
      const on = (((x / 12) | 0) + ((f / 6) | 0)) % 2 === 0;
      rc(x, 56.3, 6, 3.6, on ? 1 : 0.1);
    });
    for (const [x, y] of [[13.5, 41], [54.5, 41], [7, 52], [61, 52]]) { orb(x, y, 1.5, 1.3, 0.6, 1, { o: 1 }); }
    // 浮かぶ小石
    const stones = [[13, 4.5, 46, 16, 0], [25, 3.5, 44, 7, 6], [36, 5.5, 47, 14, 2], [47, 3, 45, 6, 9], [56, 4, 48, 20, 4], [30, 2.5, 49, 28, 12]];
    for (const [x, r, base, top, lag] of stones) {
      const u = ((f - lag + N) % N) / N;
      let h;
      if (u < 0.45) h = smooth(u / 0.45);
      else if (u < 0.65) h = 1;
      else if (u < 0.85) { const v = (u - 0.65) / 0.2; h = 1 - v * v; }
      else h = Math.sin((u - 0.85) / 0.15 * Math.PI) * 0.12;
      const y = base - (base - top) * h + (u >= 0.45 && u < 0.65 ? Math.sin(ph * 4 + x) * 0.6 : 0);
      const spin = (f >> 2) & 1;
      if (u < 0.45 && h > 0.1) { ln(x, y + r + 2, x, y + r + 4, 1, 2); ln(x, y + r + 6, x, y + r + 7, 1, 2); }
      if (u > 0.65 && u < 0.85) for (const d of [-0.6, 0.6]) ln(x + d * r, y - r - 4.5, x + d * r, y - r - 1.5, 1, 2);
      pg([[x - r - 0.5, y], [x - r * 0.6, y - r * 0.85], [x + r * 0.3, y - r], [x + r + 0.5, y - r * 0.3], [x + r * 0.8, y + r * 0.7], [x - r * 0.1, y + r], [x - r * 0.9, y + r * 0.6]],
        ball(x, y, r + 0.5, r, 0.08, 0.98));
      dt(x + (spin ? 1 : -1), y + 1, 1.6, 1); dt(x - r * 0.4, y - r * (spin ? 0.6 : 0.35), 1.4, 2);
      ln(x + r * 0.2, y - r * 0.3, x + r * 0.7, y + r * 0.1, 1, 1);
    }
    for (let k = 0; k < 7; k++) {
      const y = 38 - ((f * 36 / N + k * 11) % 36), x = 8 + k * 8.5 + Math.sin(ph + k) * 2;
      if (!px[Math.round(Y(y)) * S + Math.round(X(x))]) { ln(x, y - 1.2, x, y + 0.6, 1, 2); }
    }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return gravity_panel_mono;
},
function(){
const ice_swan_mono = (() => {
  // 氷彫刻の白鳥 1bit 12fps 48コマ
  const N = 48, K = 2.14, CX = 34.5, CY = 33;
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
    const s = -10 + f * 3;
    const L = v => (x, y) => { const d = x + y * 0.6 - s; return (d >= 0 && d < 5) || (d >= 8 && d < 10) ? 1 : typeof v === "function" ? v(x, y) : v; };
    // 台座の氷
    pg([[14, 55], [20, 51], [52, 51], [58, 55], [55, 62.5], [17, 62.5]], L((x, y) => y < 55 ? 0.92 : x < 26 ? 0.78 : x < 46 ? 0.55 : 0.3));
    ln(15, 55, 57, 55, 1, 1); ln(18, 56.4, 54, 56.4, 2, 1); ln(26, 56, 27, 62, 1, 1); ln(46, 56, 45, 62, 1, 1); ln(22, 58, 24, 61, 2, 2);
    // 奥の翼
    pg([[27, 40], [20, 30], [9, 22], [4, 9], [13, 14], [17, 11], [21, 19], [27, 18], [30, 28], [37, 38]], L((x, y) => y < 20 ? 0.72 : 0.45));
    path([[6, 12], [24, 34]], 2, 2); path([[14, 15], [28, 33]], 2, 1); path([[21, 20], [31, 34]], 1, 1); path([[9, 20], [20, 30]], 1, 1);
    // 尾
    pg([[46, 41], [61, 34], [57, 40], [63, 42], [56, 45], [60, 49], [46, 50]], L((x, y) => y < 42 ? 0.9 : 0.6));
    path([[50, 43], [59, 42]], 1, 1); path([[50, 46], [57, 47]], 1, 1);
    // 胴
    el(35, 44, 17, 9.5, L(ball(35, 44, 17, 9.5, 0.3, 1.05)));
    path([[24, 47], [31, 51], [42, 50]], 2, 2); path([[41, 46], [47, 48]], 1, 1);
    // 手前の翼
    pg([[30, 42], [33, 28], [40, 16], [50, 7], [63, 4], [59, 11], [64, 13], [57, 18], [62, 22], [55, 26], [59, 31], [50, 33], [53, 39], [43, 45]],
      L((x, y) => (x - 30) + (45 - y) > 42 ? 0.97 : 0.76));
    for (const [x1, y1] of [[60, 6], [61, 13], [58, 21], [55, 29], [49, 36]]) {
      path([[38, 36], [x1 - 3, y1 + 1]], 1, 1); path([[38, 34.6], [x1 - 3.5, y1 - 0.4]], 2, 1);
    }
    el(40, 37, 9, 7, L(ball(40, 37, 9, 7, 0.45, 1.1)));
    path([[36, 36], [40, 33], [44, 34]], 1, 1); path([[36, 40], [41, 38], [45, 39]], 1, 1);
    path([[33, 31], [41, 17], [52, 8], [61, 5.5]], 2, 2);
    // 首と頭
    const neck = [[25, 46], [18, 41], [16, 34], [20, 27], [23, 22], [22, 17], [18, 15]];
    group(L((x, y) => x < 18.5 ? 0.98 : x < 22 ? 0.8 : 0.5), () => {
      for (let k = 0; k < neck.length - 1; k++) sg(neck[k][0], neck[k][1], neck[k + 1][0], neck[k + 1][1], 4.8 - k * 0.35, 4.8 - (k + 1) * 0.35, 1);
    });
    path([[23, 43], [18.5, 38], [18, 33], [22, 27]], 2, 2); path([[19, 32], [23, 30]], 1, 1); path([[22, 25], [25, 23]], 1, 1);
    el(17, 15, 6, 4.8, L(ball(17, 15, 6, 4.8, 0.5, 1.15)));
    pg([[13, 13.5], [3, 19], [4, 21.5], [14, 19.5]], 0.25);
    ln(12, 16.5, 5, 20, 2, 1);
    dt(15.6, 14, 2.2, 1); dt(16.1, 13.4, 0.6, 2); ln(11.5, 15.5, 14, 13.6, 1, 2);
    // しずく
    const u = f % 24;
    if (u < 8) { sg(61, 13, 61, 15 + (u >> 2), 0.6, 0.9 + u * 0.1, 0.9, { o: 1 }); }
    else if (u < 21) {
      const y = 17 + (u - 8) * (u - 8) * 0.3;
      if (y < 60) group(0.9, () => { el(61.3, y + 0.8, 1.7, 1.8, 1); pg([[60, y + 0.3], [61.3, y - 3], [62.6, y + 0.3]], 1); }, { o: 1 });
    } else {
      for (const [x, y] of [[57.5, 60], [65, 59], [61, 56.5]]) orb(x, y, 1.3, 1.1, 0.7, 1, { o: 1 });
    }
    if (f % 16 < 6) sp(51, 9, f % 16 < 3 ? 4 : 6);
    if ((f + 8) % 16 < 6) sp(9, 34, 5);
    if ((f + 4) % 24 < 8) sp(58, 49, 5);
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return ice_swan_mono;
},
function(){
const teponaztli_mono = (() => {
  // アステカの木鼓テポナストリ 1bit 12fps 24コマ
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
    for (const x of [17, 51]) {
      pg([[x - 7, 52], [x + 7, 52], [x + 9, 62.5], [x - 9, 62.5]], (u, v, a, b) => v < 55 ? 0.7 : ((a + b) % 8 < 3 ? 0 : 0.45));
      rc(x - 9.5, 59.5, 19, 3, 0.12);
    }
    // 丸太の胴
    pg([[10, 30], [57, 30], [60, 33], [60, 51], [57, 54], [10, 54], [8, 51], [8, 33]], (x, y) => {
      let v = y < 33 ? 0.95 : y < 39 ? 0.74 : y < 46 ? 0.52 : y < 50 ? 0.34 : 0.14;
      if (Math.sin(y * 2.1 + Math.sin(x * 0.22) * 2.4) > 0.9) v -= 0.3;
      return v;
    });
    for (const x of [11, 53]) {
      rc(x, 30, 5.4, 24, (u, v) => v < 39 ? 0.45 : v < 47 ? 0.24 : 0.06);
      for (let y = 34; y < 52; y += 5) pg([[x + 2.7, y - 1.8], [x + 4.2, y], [x + 2.7, y + 1.8], [x + 1.2, y]], 1, { o: 1 });
    }
    // 上面の切れ込み（舌2枚）
    pg([[18, 31.4], [50, 31.4], [52.5, 38], [15.5, 38]], 0.9, { o: 1 });
    const hit = f % 12 < 3, left = f < 12;
    ln(21, 33.5, 47, 33.5, 1, 2); ln(34, 33.5, 34, 38, 1, 3); ln(21, 37, 33, 37, 1, 2); ln(35, 37, 47, 37, 1, 2);
    rc(22, 34.4, 11, 2.2, hit && left ? 1 : 0.55, { o: 0 }); rc(35.5, 34.4, 11, 2.2, hit && !left ? 1 : 0.55, { o: 0 });
    if (hit) { const c = left ? 27.5 : 41; for (const d of [-4, 0, 4]) ln(c + d, 34.6, c + d * 1.2, 36.4, 1, 2); }
    // 正面の彫刻（雷文）
    ln(17, 40, 51, 40, 1, 2); ln(17, 50.6, 51, 50.6, 1, 2);
    const fret = ["111111111", "100000001", "101111101", "101000101", "101011101", "101010001", "111011111"];
    for (const x0 of [17.6, 41.4]) {
      rc(x0 - 0.8, 41.2, 10.6, 8.6, 0.88, { o: 1 });
      for (let v = 0; v < 7; v++) for (let u = 0; u < 9; u++) if (fret[v][u] === "1") rc(x0 + u, 42 + v, 1.05, 1.05, 0, { o: 0 });
    }
    el(34, 45.2, 6.8, 5.4, 0.1);
    orb(34, 45.2, 5.6, 4.4, 0.6, 1.1, { o: 1 });
    for (const x of [32, 36.4]) { dt(x, 44, 2.2, 1); dt(x - 0.3, 43.7, 0.6, 2); }
    ln(34, 45, 34, 46.4, 1, 2); rc(30.6, 46.8, 7, 2.3, 0.05, { o: 0 });
    for (const x of [32, 34, 36]) rc(x - 0.6, 46.8, 1.1, 1.3, 1, { o: 0 });
    orb(34, 41, 1.6, 1.4, 0.7, 1, { o: 1 });
    // 撥
    function mallet(side, phase) {
      const u = phase % 24;
      const lift = u < 3 ? 0 : u < 14 ? (u - 3) / 11 : u < 21 ? 1 : 1 - (u - 20) / 4;
      const tx = 34 + side * (8 + lift * 4), ty = 31 - lift * 14;
      const hx = 34 + side * (27 + lift * 2), hy = 18 - lift * 10;
      sg(hx, hy, tx, ty, 1.7, 1.7, (x, y, a, b) => ((a + b) % 9 < 3 ? 0.35 : 0.88));
      orb(tx, ty, 4.7, 4.3, 0, 0.45);
      path([[tx - 3, ty + 1], [tx, ty - 0.2], [tx + 3, ty - 2]], 1, 1);
      path([[tx - 2, ty + 3], [tx + 1, ty + 2], [tx + 3.5, ty]], 1, 1);
      dt(tx - 2, ty - 2, 1.5, 2);
      if (u < 4) {
        const cx = 34 + side * 8;
        sp(cx - side * 7, 27 - u, u < 2 ? 5 : 3);
        for (let k = 0; k < 2; k++) ln(cx - side * (6 + u + k * 3), 23 - u - k * 2, cx - side * (7.5 + u + k * 3), 21.5 - u - k * 2, 1, 2);
      }
    }
    mallet(-1, f);
    mallet(1, f + 12);
    // 音符
    for (let k = 0; k < 2; k++) {
      const u = (f + k * 12) % 24;
      const x = 31 + k * 6 + Math.sin(u * 0.5), y = 27 - u * 0.8;
      if (u < 18) {
        sg(x + 2.4, y - 5.6, x + 2.4, y + 0.6, 0.8, 0.8, 0, { o: 0 });
        sg(x + 2.4, y - 5.4, x + 4.8, y - 3, 0.9, 0.7, 0, { o: 0 });
        orb(x + 0.8, y + 1, 2, 1.6, k ? 0 : 0.8, k ? 0.2 : 1, { o: 1 });
      }
    }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return teponaztli_mono;
},
function(){
const pool_cleaner_robot_mono = (() => {
  // プール掃除ロボット 1bit 12fps 48コマ
  const N = 48, K = 2.13, CX = 34.5, CY = 35;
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
    // 水底のタイル
    pg([[5, 55], [63, 55], [65.5, 63], [2.5, 63]], (x, y) => y < 56.2 ? 1 : ((x + (f >> 1)) % 12 < 0.7 || Math.abs(y - 59.4) < 0.45) ? 0.1 : 0.66);
    for (let k = 0; k < 6; k++) {
      const x = 8 + ((k * 11 + Math.sin(ph + k) * 3 + 60) % 54);
      ln(x, 57.4 + (k % 3) * 2, x + 2, 57.4 + (k % 3) * 2, 2, 1);
    }
    const bob = Math.sin(ph * 4) * 0.7;
    // 取っ手
    group(0.62, () => { sg(31, 25 + bob, 35, 17 + bob, 1.8, 1.8, 1); sg(35, 17 + bob, 46, 17 + bob, 1.8, 1.8, 1); sg(46, 17 + bob, 50, 25 + bob, 1.8, 1.8, 1); });
    ln(36, 16.4 + bob, 45, 16.4 + bob, 2, 2);
    // 本体
    group(ball(39, 37 + bob, 21, 15, 0.1, 0.92), () => { el(39, 37 + bob, 20, 14, 1); rc(19, 38 + bob, 40, 10, 1); });
    rc(19.5, 39.4 + bob, 39, 3.2, (x) => x < 36 ? 1 : 0.75, { o: 1 });
    orb(30, 32 + bob, 9.5, 6.5, 0, 0.22);
    const blink = f % 24 > 21;
    for (const x of [25, 33]) {
      rc(x, 30 + bob + (blink ? 2 : 0), 3.2, blink ? 1.2 : 4.4, 1, { o: 0 });
      if (!blink) dt(x + 2, 33 + bob, 1, 1);
    }
    orb(47, 29 + bob, 6, 3.2, 0.4, 1.05, { o: 1 });
    for (let k = 0; k < 3; k++) ln(44 + k * 3, 34 + bob, 48 + k * 3, 37.4 + bob, 1, 2);
    orb(52.5, 31.6 + bob, 1.6, 1.4, (f >> 2) & 1 ? 1 : 0.1, (f >> 2) & 1 ? 1 : 0.5, { o: 1 });
    for (const [x, y] of [[22, 45], [56, 45]]) dt(x, y + bob, 1.3, 2);
    // 吸い込み口と車輪
    rc(27, 46.6 + bob, 22, 5.6, 0.45); rc(29, 48.2 + bob, 18, 2.4, 0, { o: 0 });
    for (const x of [32, 45]) {
      orb(x, 50.5, 4.8, 4.8, 0, 0.4);
      const a = -f * Math.PI / 6;
      ln(x, 50.5, x + Math.cos(a) * 3.2, 50.5 + Math.sin(a) * 3.2, 2, 2); dt(x, 50.5, 1.5, 2);
    }
    // 回転ブラシ2本
    for (const cx of [20, 57]) {
      orb(cx, 49, 7.4, 6.8, 0.55, 1.05);
      for (let k = 0; k < 10; k++) {
        const a = -f * Math.PI / 12 + k * TAU / 10;
        ln(cx + Math.cos(a) * 2, 49 + Math.sin(a) * 2, cx + Math.cos(a) * 6, 49 + Math.sin(a) * 6, 1, 1);
      }
      orb(cx, 49, 2.5, 2.5, 0.8, 1.1);
    }
    // 吸い込まれる落ち葉
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const x = 7 + u * 22, y = (u < 0.45 ? 53 : 53 - Math.sin((u - 0.45) * 2.4) * 3) + Math.sin(u * 20) * 0.8;
      if (u < 0.9) {
        const s = u > 0.65 ? 0.6 : 1, a = u > 0.45 ? u * 14 : 0.3;
        const cs = Math.cos(a) * s, sn = Math.sin(a) * s;
        pg([[x - 5.4 * cs, y - 5.4 * sn], [x - 3.2 * sn, y + 3.2 * cs], [x + 5.4 * cs, y + 5.4 * sn], [x + 3.2 * sn, y - 3.2 * cs]], k ? 0.4 : 0.66);
        ln(x - 4 * cs, y - 4 * sn, x + 4 * cs, y + 4 * sn, 1, 1);
      }
    }
    // 泡の列
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 8) % 48) / 48;
      const x = 58 + Math.sin(u * 12 + k) * 2 + u * 3, y = 40 - u * 35, r = 1.5 + u * 1.8;
      orb(x, y, r, r, 0.75, 1.1, { o: 1 }); dt(x - r * 0.4, y - r * 0.4, 1, 2);
    }
    // 水のゆらめき
    for (const [x, y, k] of [[8, 14, 0], [18, 8, 2], [6, 30, 4]]) {
      const o = Math.sin(ph * 2 + k) * 2;
      path([[x + o, y + 1], [x + 2.5 + o, y - 0.5], [x + 5 + o, y + 1], [x + 7.5 + o, y - 0.5]], 1, 2);
    }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return pool_cleaner_robot_mono;
},
function(){
const screentone_sheet_mono = (() => {
  // 網点のスクリーントーン 1bit 12fps 48コマ
  const N = 48, K = 2.18, CX = 34, CY = 34;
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
    // 網点：斜め格子の丸点。v が大きいほど点が太る
    function dots(x, y, v) {
      const p = 3.6, u = (x + y) / p, w = (x - y) / p;
      const a = u - Math.round(u), b = w - Math.round(w);
      return Math.hypot(a, b) < 0.18 + v * 0.3;
    }
    pg([[9, 10], [52, 5], [58, 56], [14, 62]], (x, y) => {
      const d = x + y - ((f * 3) % 150);
      if (dots(x, y, cl((x - 9) / 50 + (y - 5) / 110 - 0.1, 0, 1))) return 0;
      return d > 0 && d < 6 ? 1 : 0.95;
    });
    path([[11.5, 12], [15.6, 59]], 2, 2); path([[11.5, 12], [49.5, 7.6]], 2, 2);
    // 切り抜いた跡（下地が見える）
    pg([[22, 19], [42, 17], [44, 37], [24, 39]], (x, y) => y < 21 || x < 24.6 ? 0.3 : 0.8, { o: 1 });
    // 持ち上げた切り抜き
    const lift = 3 + 3 * Math.sin(ph), ox = 8 + lift, oy = -lift;
    pg([[22 + ox, 16 + oy], [43 + ox, 13 + oy], [45 + ox, 33 + oy], [40 + ox, 36 + oy], [25 + ox, 36 + oy]], (x, y) => {
      const lx = x - ox, ly = y - oy;
      const v = 0.45 + 0.45 * Math.sin((lx + ly) * 0.19 - ph * 2);
      return dots(lx + f / 8, ly, v) ? 0 : 1;
    });
    path([[23.4 + ox, 17.4 + oy], [42 + ox, 14.6 + oy]], 2, 2); path([[23.4 + ox, 17.4 + oy], [26 + ox, 34.6 + oy]], 2, 2);
    pg([[45 + ox, 33 + oy], [40 + ox, 36 + oy], [40 + ox, 31 + oy]], 1);
    // デザインナイフ
    sg(38, 56, 60, 43, 3.4, 3.4, (x, y) => {
      const t = ((x - 38) * 22 - (y - 56) * 13) / 653, side = (x - 38) * 13 + (y - 56) * 22;
      return t < 0.16 ? 0.8 : t > 0.9 ? 0.12 : side < -18 ? 0.95 : side < 30 ? 0.5 : 0.25;
    });
    for (let k = 0; k < 4; k++) ln(43 + k * 2.8, 50.4 - k * 1.7, 45.4 + k * 2.8, 54.6 - k * 1.7, 1, 2);
    pg([[39, 52.6], [42.4, 58], [26.5, 60.6]], (x, y) => y < 56.6 ? 1 : 0.6);
    ln(39, 54, 29, 59.4, 1, 1);
    if (f % 24 < 6) sp(28, 60, f % 24 < 3 ? 4 : 6);
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return screentone_sheet_mono;
},
function(){
const baggage_carousel_mono = (() => {
  // 手荷物の回転受取台 1bit 12fps 96コマ
  const N = 96, K = 2.14, CX = 34, CY = 35;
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
    const th = f * TAU / N;
    // 台座と帯
    group((x, y) => y > 59.5 ? 0.3 : (x % 7 < 0.6 ? 0.25 : 0.72), () => { el(34, 48, 31, 16, 1); rc(3, 42, 62, 6, 1); });
    el(34, 42, 31, 17, 0.14);
    el(34, 42, 29, 15.5, (x, y) => {
      const u = (x - 34) / 29, v = (y - 42) / 15.5, r = u * u + v * v;
      const a = Math.atan2(v, u) - th;
      const k = ((a / (Math.PI / 12)) % 1 + 1) % 1;
      return k < 0.15 ? 0.08 : r > 0.82 ? 0.72 : 0.5;
    }, { o: 1 });
    el(34, 42, 17, 8.2, 0.55);
    orb(34, 40.6, 16, 7, 0.45, 0.9);
    for (let k = -2; k <= 2; k++) ln(32 + k * 6, 43.4, 36 + k * 6, 38.4, 1, 2);
    // 旅行鞄（模様で色違いを表現）
    const list = [0, 1, 2, 3, 4].map(o => {
      const a = th + o * TAU / 5;
      return { o, x: 34 + Math.cos(a) * 23, y: 42 + Math.sin(a) * 12 };
    }).sort((p, q) => p.y - q.y);
    function bag(x, y, k) {
      const w = k % 2 ? 13 : 15, h = k % 2 ? 14 : 11.5, l = x - w / 2, t = y - h + 3;
      group(0.5, () => { rc(x - 3.5, t - 3.6, 7, 1.8, 1); rc(x - 3.5, t - 3.6, 1.8, 4.6, 1); rc(x + 1.7, t - 3.6, 1.8, 4.6, 1); }, { o: 1 });
      const pat = [
        (u, v) => 0.14, (u, v) => ((u - x + 40) % 4 < 1.8 ? 0.1 : 1), (u, v) => 1,
        (u, v) => ((u + v) % 6 < 2.4 ? 0.15 : 1), (u, v) => 0.04][k];
      pg([[l + 1.5, t], [l + w - 1.5, t], [l + w, t + 1.5], [l + w, t + h - 1.5], [l + w - 1.5, t + h], [l + 1.5, t + h], [l, t + h - 1.5], [l, t + 1.5]],
        (u, v) => v > t + h - 2.4 || u > l + w - 2.8 ? 0.1 : pat(u, v), { o: 2 });
      ln(l - 0.5, t + 1.5, l - 0.5, t + h - 1.5, 2, 1); ln(l + 1.5, t - 0.5, l + w - 1.5, t - 0.5, 2, 1);
      for (const s of [l + 3.6, l + w - 4.8]) rc(s, t + 0.8, 1.8, h - 1.6, 0.06, { o: 0 });
      ln(l + 1.4, t + 2, l + 1.4, t + 5, 2, 2);
      if (k === 2) { rc(x - 2.8, t + 3.6, 5.6, 4.6, 1, { o: 1 }); dt(x, t + 5.9, 2.2, 1); }
      for (const s of [l + 2.6, l + w - 2.6]) dt(s, t + h + 0.8, 1.8, 1);
    }
    for (const p of list) if (p.y < 42) bag(p.x, p.y, p.o);
    // 垂れ幕の出口
    rc(20, 7, 29, 10, (x, y) => y < 9 ? 1 : y < 14 ? 0.68 : 0.4);
    rc(20, 16, 3.4, 19, 0.5); rc(45.6, 16, 3.4, 19, 0.3);
    rc(23.5, 8.8, 22, 4.6, 0.05, { o: 1 });
    for (let k = 0; k < 5; k++) dt(26 + k * 4.3, 11.1, ((f >> 2) + k) % 5 === 0 ? 2.6 : 1.3, 2);
    let near = 0;
    for (const p of list) if (p.y < 36 && Math.abs(p.x - 34) < 16) near = p.x;
    for (let k = 0; k < 7; k++) {
      const x = 23 + k * 3.25;
      const push = near && Math.abs(near - x - 1) < 8 ? 3 : 0;
      const sw = Math.sin(th * 8 + k) * 0.7 + (push ? (near > x ? -1 : 1) : 0);
      pg([[x, 16], [x + 3.5, 16], [x + 3.5 + sw, 31 - push], [x + sw, 31 - push]], (u, v) => v < 18 ? 0 : k % 2 ? 0.3 : 0.55, { o: 1 });
      ln(x + 1, 18.5, x + 1 + sw, 29 - push, 2, 1);
    }
    for (const p of list) if (p.y >= 42) bag(p.x, p.y, p.o);
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return baggage_carousel_mono;
},
function(){
const tarasque_mono = (() => {
  // 甲羅の怪竜タラスク 1bit 12fps 24コマ
  const N = 24, K = 2.08, CX = 34.5, CY = 35.5;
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
    const bob = Math.sin(ph * 2) * 0.8;
    function leg(x, y, p, far) {
      const st = Math.sin(p) * 3, up = Math.max(0, Math.cos(p) * 3);
      sg(x, y, x + st, 58 - up, 4.2, 3.4, far ? 0.16 : 0.48);
      el(x + st - 1, 59 - up, 4.8, 3, far ? 0.16 : ball(x + st - 1, 59 - up, 4.8, 3, 0.3, 0.8));
      for (let k = 0; k < 3; k++) pg([[x + st - 6 + k * 3.1, 62.4 - up], [x + st - 4.6 + k * 3.1, 59.4 - up], [x + st - 3.4 + k * 3.1, 62 - up]], far ? 0.7 : 1, { o: 1 });
    }
    leg(26, 46, ph + Math.PI, true); leg(40, 47, ph + Math.PI / 3, true); leg(54, 45, ph + Math.PI * 5 / 3, true);
    // 尾
    const tw = Math.sin(ph) * 3;
    group(0.45, () => { sg(54, 43, 61, 45, 5, 3.5, 1); sg(61, 45, 63.5, 37 + tw, 3.5, 2, 1); });
    pg([[60, 38 + tw], [63, 29 + tw], [66.4, 37 + tw]], 0.95);
    // 棘
    for (const [x, y, dx, dy] of [[26, 25, -6, -9], [35, 18, -2, -10], [45, 18, 3, -10], [54, 25, 8, -8], [59, 35, 8, -4]]) {
      pg([[x - 4.2, y + 3 + bob], [x + dx, y + dy + bob], [x + 4.2, y + 2 + bob]], (u) => u < x + dx * 0.5 - 0.5 ? 1 : 0.6);
    }
    // 甲羅
    const shellTop = [];
    for (let k = 0; k <= 18; k++) { const a = Math.PI + k * Math.PI / 18; shellTop.push([40 + Math.cos(a) * 22, 44 + bob + Math.sin(a) * 26]); }
    pg([[62, 46 + bob], [18, 46 + bob]].concat(shellTop), (x, y) => {
      const u = (x - 40) / 22, v = (y - 44 - bob) / 26;
      const l = -0.45 * u - 0.55 * v + 0.6 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const row = Math.floor((y - bob) / 8), hx = (x + (row & 1) * 5.5 + 110) % 11, hy = (y - bob + 80) % 8;
      if (hx < 0.8 || hy < 0.8) return 0;
      if (hx < 1.8 || hy < 1.8) return Math.min(1, l + 0.55);
      return cl(l * 0.9 + 0.05, 0.1, 0.85);
    });
    rc(19, 43.6 + bob, 43, 4.6, (x, y) => y < 45 + bob ? 1 : (x % 7 < 0.6 ? 0.1 : 0.8));
    for (const [x, y] of [[36, 28], [48, 31], [44, 39], [55, 40]]) {
      pg([[x - 3.2, y + 2 + bob], [x + 1, y - 5.4 + bob], [x + 3.4, y + 2 + bob]], (u) => u < x + 0.6 ? 1 : 0.55);
    }
    leg(30, 49, ph, false); leg(44, 50, ph + Math.PI * 4 / 3, false); leg(56, 47, ph + Math.PI * 2 / 3, false);
    // 獅子のたてがみと顔
    const cx = 18.5, cy = 36 + Math.sin(ph * 2 + 1);
    group((x, y) => {
      const a = Math.atan2(y - cy, x - cx), r = Math.hypot(x - cx, y - cy);
      return Math.sin(a * 24 + r * 0.6) > 0.3 ? 0.08 : ball(cx, cy, 17, 17, 0.25, 0.8)(x, y);
    }, () => {
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6 + 0.2, c = Math.cos(a), s = Math.sin(a);
        pg([[cx + c * 9 - s * 5, cy + s * 9 + c * 5], [cx + c * 16.4, cy + s * 16.4], [cx + c * 9 + s * 5, cy + s * 9 - c * 5]], 1);
      }
      el(cx, cy, 13, 13, 1);
    });
    for (const x of [cx - 8, cx + 7]) { orb(x, cy - 9, 3.6, 3.6, 0.5, 1); dt(x, cy - 9, 2, 1); }
    orb(cx - 0.8, cy + 1, 10.4, 10.4, 0.66, 1.15);
    for (const x of [cx - 7, cx + 1]) {
      rc(x, cy - 3, 4.4, 4.4, 1, { o: 1 }); dt(x + 1.5, cy - 0.6, 2.6, 1); dt(x + 1, cy - 1.4, 0.6, 2);
    }
    ln(cx - 8.4, cy - 6.4, cx - 3, cy - 4.4, 1, 3); ln(cx + 5.6, cy - 6.4, cx, cy - 4.4, 1, 3);
    orb(cx - 2, cy + 6, 6.8, 4.8, 0.85, 1.1, { o: 1 });
    pg([[cx - 4.6, cy + 2], [cx + 1.6, cy + 2], [cx - 1.5, cy + 5.4]], 0.08, { o: 0 });
    dt(cx - 3, cy + 2.8, 1, 2);
    rc(cx - 6.2, cy + 7.6, 9.4, 2.8, 0, { o: 0 });
    for (const x of [cx - 5.4, cx + 1.4]) pg([[x, cy + 7.6], [x + 1.8, cy + 7.6], [x + 0.9, cy + 10.6]], 1, { o: 0 });
    // 鼻の煙
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24, x = 8 - u * 3, y = cy + 5 - u * 29, r = 1.5 + u * 2.4;
      orb(x, y, r, r, 0.6, 1.1, { o: 1 });
    }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return tarasque_mono;
},
function(){
const film_director_mono = (() => {
  // メガホンの映画監督 1bit 12fps 36コマ
  const N = 36, K = 2.16, CX = 34, CY = 34;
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
    const shout = f < 20;
    const lean = shout ? 2 * Math.min(1, f / 4) : 2 * Math.max(0, 1 - (f - 20) / 4);
    const hx = 36 - lean, hy = 23 + lean;
    // 脚
    sg(32, 46, 27, 59, 3.8, 3.2, 0.22); sg(40, 46, 43, 59, 3.8, 3.2, 0.38);
    orb(24.5, 60, 6.4, 3.2, 0.05, 0.6); orb(44, 60, 6.4, 3.2, 0.05, 0.6);
    // 胴
    pg([[hx - 7.4, hy + 7], [hx + 7.4, hy + 7], [45.5, 49.5], [27.5, 49.5]], (x, y) => x < hx - 1 ? 0.75 : x < 41 ? 0.5 : 0.25);
    ln(hx - 1, hy + 14, 35, 46, 1, 2);
    for (let y = hy + 16; y < 46; y += 4) dt(37, y, 1.5, 2);
    rc(28, 45.6, 17, 3.6, 0.12); rc(34.2, 45.8, 3.8, 3.2, 1, { o: 1 });
    // 頭
    orb(hx + 6, hy + 1, 6.2, 8.2, 0, 0.45);
    orb(hx, hy, 11, 10.5, 0.7, 1.15);
    orb(hx + 6.4, hy + 2, 2.6, 3.4, 0.6, 0.95, { o: 1 }); path([[hx + 6, hy + 0.6], [hx + 7.2, hy + 1.6], [hx + 6.2, hy + 3.6]], 1, 1);
    for (const x of [hx - 7, hx]) { rc(x, hy - 1.2, 3.2, shout ? 4.4 : 3.2, 0, { o: 0 }); dt(x + 0.8, hy - 0.3, 1.4, 2); }
    ln(hx - 8, hy - 4, hx - 4, hy - 2.8, 1, 3); ln(hx + 4, hy - 4, hx, hy - 2.8, 1, 3);
    for (let k = 0; k < 3; k++) ln(hx + 1 + k * 1.2, hy + 4, hx + 0.4 + k * 1.2, hy + 5.4, 1, 1);
    // ベレー帽
    orb(hx + 2, hy - 9, 13.4, 5.8, 0, 0.62);
    sg(hx + 3, hy - 14, hx + 4.2, hy - 17, 1.3, 1.1, 0.1);
    ln(hx - 6, hy - 11.4, hx - 1, hy - 13, 2, 2);
    ln(hx - 9, hy - 5, hx + 11, hy - 6, 1, 3);
    // 首巻き
    pg([[hx + 4, hy + 11], [hx + 14.5, hy + 13 + Math.sin(ph * 3)], [hx + 9, hy + 18.5], [hx + 3, hy + 13]], 0.92);
    rc(hx - 6, hy + 9, 14, 4.4, (x) => (x % 3 < 1 ? 0.55 : 1));
    // メガホン
    const mx = hx - 6, my = hy + 6;
    pg([[mx, my - 2.2], [mx - 19, my - 11.5], [mx - 19, my + 10.5], [mx, my + 3.4]], (x, y) => {
      if (x > mx - 14 && x < mx - 10.5) return 1;
      return y < my - 4 ? 0.55 : y < my + 2 ? 0.3 : 0.1;
    });
    el(mx - 19, my - 0.5, 3.8, 11.4, 1); el(mx - 19, my - 0.5, 1.9, 8.4, 0.05, { o: 0 });
    rc(mx, my - 2.4, 3.4, 6.4, 0.5);
    // 手
    sg(hx + 2, hy + 14, mx - 3, my + 6, 3.2, 2.8, 0.75);
    orb(mx - 5, my + 6, 3.5, 3.5, 0.7, 1.1);
    if (shout && f % 6 < 4) {
      const d = f % 6 < 2 ? 0 : 1;
      ln(5 - d, 12.5, 9, 17, 1, 3); ln(16, 8.5 - d, 17, 14, 1, 3); ln(5 - d, 47.5, 9, 43, 1, 3);
    }
    // 拍子板
    const t = f;
    const open = t < 16 ? 0 : t < 24 ? (t - 16) / 8 : t < 30 ? 1 : t < 33 ? 1 - (t - 29) / 3 : 0;
    const ang = -open * 0.6, bx = 42, by = 47;
    rc(bx, by, 22.5, 15.5, 0.14);
    rc(bx + 1, by + 0.4, 20.5, 4, (x, y) => ((x + y) % 8 < 4 ? 1 : 0), { o: 1 });
    ln(bx + 2, by + 7.6, bx + 20.5, by + 7.6, 2, 1); ln(bx + 2, by + 11.6, bx + 20.5, by + 11.6, 2, 1); ln(bx + 10.5, by + 7.6, bx + 10.5, by + 14, 2, 1);
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [bx + u * c - v * s, by - 1 + u * s + v * c];
    pg([P(0, -4.4), P(22.5, -4.4), P(22.5, 0.2), P(0, 0.2)], (x, y) => {
      const u = (x - bx) * c + (y - by + 1) * s, v = -(x - bx) * s + (y - by + 1) * c;
      return ((u - v) % 8 + 8) % 8 < 4 ? 1 : 0.08;
    });
    orb(bx, by, 2.5, 2.5, 0.6, 1);
    orb(bx + 2, by + 9, 3.3, 3.3, 0.7, 1.1);
    if (t >= 33 || t < 2) { sp(62, 41, 5); ln(57, 38.5, 59, 40, 1, 2); ln(65.5, 37, 64.5, 39, 1, 2); }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return film_director_mono;
},
function(){
const side_eye_mono = (() => {
  // じとっと横目 1bit 12fps 48コマ
  const N = 48, K = 2.12, CX = 34, CY = 33;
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
    let k;
    if (f < 8) k = -1;
    else if (f < 24) k = -1 + 2 * smooth((f - 8) / 16);
    else if (f < 36) k = 1;
    else k = 1 - 2 * smooth((f - 36) / 12);
    const blink = f >= 29 && f < 32;
    // 下りる縦線の影
    [15, 21, 12, 24, 17, 22, 13].forEach((len, i) => {
      const x = 10 + i * 8, u = ((f + i * 5) % 24) / 24;
      const h = Math.round(len * Math.min(1, u * 1.8));
      const y0 = 4 + Math.max(0, u - 0.7) * 18, hh = Math.max(3, h);
      sg(x + 1, y0 + 1, x + 1, y0 + hh, 1.7, 0.7, (px_, py) => py < y0 + hh * 0.45 ? 0 : py < y0 + hh * 0.75 ? 0.3 : 0.6, { o: 0 });
    });
    for (const [cx, dir] of [[18, -1], [50, 1]]) {
      const cy = 43;
      // まぶた周り
      orb(cx, cy, 15.8, 13.8, 0.45, 1.05);
      // 白目
      const eyeY = cy + 1;
      pg((() => { const p = []; for (let i = 0; i <= 16; i++) { const a = i * Math.PI / 16; p.push([cx + Math.cos(a) * 12.8, eyeY + Math.sin(a) * 9.4]); } return p; })(),
        (x, y) => y < cy + 3.2 ? 0.55 : 1);
      // 黒目
      const ix = cx + k * 6;
      win(cx - 12, cy + 1.6, cx + 12, cy + 9.4);
      el(ix, cy + 3.5, 5.6, 6, 0, { o: 0 });
      el(ix, cy + 4, 4.2, 4.6, (x, y) => y > cy + 6 ? 0.66 : y > cy + 4 ? 0.35 : 0.1, { o: 0 });
      el(ix, cy + 3, 2.2, 2.6, 0, { o: 0 });
      if (!blink) { rc(ix - 3.2, cy + 2, 2.2, 2.2, 1, { o: 0 }); dt(ix + 2.2, cy + 6, 1.2, 2); }
      win();
      // 上まぶた
      const lid = blink ? cy + 5.4 : cy;
      const up = [];
      for (let i = 0; i <= 20; i++) { const x = cx - 14 + i * 1.4, u = (x - cx) / 14.2; up.push([x, cy + 1 - 12 * Math.sqrt(Math.max(0, 1 - u * u))]); }
      up.push([cx + 13.6, lid], [cx - 13.6, lid]);
      pg(up, (x, y) => y < cy - 7 ? 0.98 : y < lid - 3 ? 0.8 : 0.55, { o: 1 });
      ln(cx - 13.6, lid + 0.4, cx + 13.6, lid + 0.4, 1, 4);
      for (let j = 0; j < 3; j++) ln(cx + dir * (11 + j), lid + j * 0.6, cx + dir * (14 + j), lid + 1 + j * 2, 1, 2);
      ln(cx - 10, lid - 4, cx + 10, lid - 4, 1, 1);
      ln(cx - 8, cy + 12, cx + 8, cy + 12, 1, 1);
      // 眉
      sg(cx - 12, cy - 14 - dir, cx + 12, cy - 14 + dir, 1.8, 1.8, 0);
    }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return side_eye_mono;
}
]);
