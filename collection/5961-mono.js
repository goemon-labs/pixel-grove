window.pixelBatch("5961-mono",[
function(){
const leapfrog_mono = (() => {
  // ぴょんと馬跳び 1bit 12fps 48コマ
  const N = 48, K = 2.14, CX = 34, CY = 36;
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
    const ff = (f + 10) % 48, half = ff < 24 ? 0 : 1, t = ff % 24;
    // [服の明るさ, 縞の有無]
    const colA = half ? { tone: 0.82, hair: 0.05 } : { tone: 0.22, hair: 0.34 };
    const colB = half ? { tone: 0.22, hair: 0.34 } : { tone: 0.82, hair: 0.05 };
    let scroll = 0;
    if (t > 18) scroll = smooth((t - 18) / 6) * 18;
    if (t > 23) scroll = 18;
    // 地面
    rc(5, 60.6, 58, 3.6, (x, y) => y < 62 ? 0.75 : 0.25);
    for (let k = 0; k < 6; k++) {
      const x = 8 + ((k * 11 - scroll - half * 18 + 660) % 52);
      ln(x, 60.6, x - 0.6, 58.4, 1, 2); ln(x + 1.4, 60.6, x + 2.4, 58.8, 1, 2);
    }
    function head(x, y, hair) {
      orb(x, y, 8.2, 7.7, 0.72, 1.15);
      const p = [];
      for (let i = 0; i <= 12; i++) { const a = Math.PI + i * Math.PI / 12; p.push([x + Math.cos(a) * 8.8, y - 1 + Math.sin(a) * 8.6]); }
      p.push([x + 6, y - 3], [x + 1, y - 4.6], [x - 3, y - 2], [x - 5, y + 2], [x - 8.4, y + 1]);
      pg(p, (u, v) => (v < y - 5.5 && u < x) ? Math.min(1, hair + 0.4) : hair);
      sg(x - 1, y - 9, x - 3, y - 11, 1, 0.5, hair, { o: 0 });
      const ex = x + 3;
      for (const d of [-2, 2.2]) { rc(ex + d - 0.9, y - 1.2, 2, 3.2, 0, { o: 0 }); dt(ex + d - 0.4, y - 0.4, 0.8, 2); }
      ln(ex - 0.6, y + 4.4, ex + 1.4, y + 4.4, 1, 2);
      ln(ex - 4, y + 3, ex - 3, y + 3.6, 1, 1); ln(ex + 4, y + 3, ex + 5, y + 3.6, 1, 1);
    }
    function bent(x, c) {
      sg(x - 7, 47, x - 9, 58, 3.2, 2.8, c.tone); orb(x - 8, 59, 4.2, 2.5, 0, 0.45);
      sg(x - 2, 47, x + 1, 58, 3.2, 2.8, c.tone + 0.12); orb(x + 2, 59, 4.2, 2.5, 0, 0.6);
      sg(x - 6, 45, x + 5, 44, 6.2, 5.7, c.tone);
      ln(x - 7, 40.4, x + 4, 39.6, c.tone > 0.5 ? 1 : 2, 2);
      rc(x - 10.4, 44.6, 4.6, 6.4, c.tone > 0.5 ? 0.4 : 0.1);
      head(x + 10, 48, c.hair);
      sg(x + 3, 46, x + 1, 54, 2.5, 2.1, 0.92); orb(x + 1, 54.4, 2.5, 2.5, 0.75, 1);
    }
    function jumper(x, y, c, pose) {
      if (pose === 1) {
        for (const d of [-1, 1]) {
          sg(x + d * 3, y + 8, x + d * 13, y + 4, 3.4, 2.8, c.tone);
          sg(x + d * 13, y + 4, x + d * 17, y + 2, 2.3, 2.3, 0.92);
          orb(x + d * 18, y + 1, 2.9, 3.4, 0, 0.55);
        }
      } else {
        for (const d of [-1, 1]) {
          sg(x + d * 3, y + 8, x + d * 6, y + 12, 3.2, 3, c.tone);
          sg(x + d * 6, y + 12, x + d * 4, y + 16, 2.3, 2.3, 0.92);
          orb(x + d * 4, y + 17, 3.8, 2.5, 0, 0.55);
        }
      }
      group(c.tone, () => { el(x, y + 3, 6.2, 7.2, 1); rc(x - 5, y + 6, 11, 4.2, 1); });
      ln(x - 4, y + 7, x + 4, y + 7, c.tone > 0.5 ? 1 : 2, 1);
      head(x + 1, y - 7, c.hair);
      for (const d of [-1, 1]) {
        const ex = pose === 1 ? x + d * 6 : x + d * 9, ey = pose === 1 ? y + 12 : y + 4;
        sg(x + d * 5, y + 1, ex, ey, 2.3, 1.9, 0.92);
        orb(ex, ey, 2.3, 2.3, 0.75, 1);
      }
    }
    const bx = 34 - scroll;
    let jx, jy, pose;
    if (t < 4) { jx = 16; jy = 43 + (t > 1 ? 2 : 0); pose = 0; }
    else if (t < 18) {
      const u = (t - 3) / 15;
      jx = 16 + 36 * u; jy = 43 - Math.sin(u * Math.PI) * 24;
      pose = u > 0.15 && u < 0.85 ? 1 : 0;
    } else { jx = 52 - scroll; jy = 43 + (t < 21 ? 2 : 0); pose = 0; }
    bent(bx, colA);
    if (t < 21) jumper(jx, jy, colB, pose);
    else bent(jx, colB);
    if (t >= 18 && t < 21) for (const d of [-1, 1]) { ln(jx + d * 11, 58, jx + d * 14, 56, 1, 2); ln(jx + d * 10, 55, jx + d * 12, 52.5, 1, 2); }
    if (t >= 6 && t < 12) { ln(jx - 17, jy + 12, jx - 13, jy + 9, 1, 2); ln(jx - 15, jy + 16, jx - 11, jy + 13, 1, 2); }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return leapfrog_mono;
},
function(){
const speech_lectern_mono = (() => {
  // 表彰式の演台 1bit 12fps 48コマ
  const N = 48, K = 2.14, CX = 34.5, CY = 32.5;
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
    // 台座と胴
    rc(13, 55.5, 44, 4.5, (x, y) => y < 57 ? 0.75 : 0.4); rc(10, 59.5, 50, 4.5, (x, y) => y < 61 ? 0.45 : 0.14);
    pg([[16, 32], [54, 32], [50, 56], [20, 56]], (x, y) => {
      const g = Math.sin(x * 1.9 + Math.sin(y * 0.3) * 2) > 0.86 ? 0.28 : 0;
      return (x < 22 ? 0.78 : x > 47 ? 0.22 : 0.5) - g;
    });
    path([[23, 36], [47, 36], [45.4, 53], [24.6, 53], [23, 36]], 1, 2);
    // 金の飾り
    el(35, 44, 6.4, 6.4, 0.95);
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * 0.15 + k * Math.PI * 0.117;
      for (const d of [-1, 1]) orb(35 + d * Math.sin(a) * 9.5, 44 + Math.cos(a) * 8, 1.9, 1.9, 0.8, 1.1, { o: 1 });
    }
    const star = [];
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 2.3 : 5.4; star.push([35 + Math.cos(a) * r, 44.4 + Math.sin(a) * r]); }
    pg(star, 0.15, { o: 0 });
    // 天板
    const s = 4 + (f * 2) % 100;
    pg([[13, 25], [57, 25], [60.5, 33], [9.5, 33]], (x, y) => {
      const d = x - y * 0.5 - s;
      if (d > -14 && d < -9) return 1;
      return y < 27 ? 0.92 : y < 30 ? 0.7 : 0.5;
    });
    rc(9.5, 31, 51, 3.4, (x, y) => y < 32.4 ? 1 : 0.3);
    // マイク
    rc(39, 23, 8.4, 4.4, 0.18);
    group(0.6, () => { sg(43, 24, 43, 16, 1.2, 1.2, 1); sg(43, 16, 39, 11, 1.2, 1.2, 1); sg(39, 11, 33, 10, 1.2, 1.2, 1); });
    orb(30, 10, 4.7, 4, 0.05, 0.8);
    for (const [a, b] of [[28.4, 8.8], [31, 10.6], [29, 12], [31.6, 8], [27.4, 11]]) dt(a, b, 0.8, 1);
    dt(28.6, 8.6, 1.2, 2);
    rc(33.8, 7.6, 2.6, 5.4, 1, { o: 1 });
    // 花
    for (const [x, y, dx, dy] of [[17, 22, -10, -5], [18, 19, -7, -11], [20, 20, 1, -12], [21, 22, 9, -7]]) {
      sg(x, y, x + dx * 0.9, y + dy * 0.9, 2.8, 0.7, 0.35);
    }
    function flower(x, y, tone, core) {
      x += Math.sin(ph * 2 + y) * 0.6;
      group(tone, () => { for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4 - Math.PI / 2; el(x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.5, 2.5, 1); } }, { o: 1 });
      orb(x, y, 1.9, 1.9, core, core + 0.2, { o: 1 });
    }
    flower(14, 18, 0.35, 1); flower(22, 14, 1, 0.3); flower(24, 21, 0.8, 0); flower(17, 24, 0.95, 0.4);
    pg([[12, 24], [27.5, 24], [25, 29.5], [14, 29.5]], (x, y) => y < 25.6 ? 0.95 : x < 18 ? 0.6 : 0.3);
    ln(15, 26, 15.6, 28, 2, 2);
    // 照明の光
    for (let k = 0; k < 22; k += 2) {
      const u = ((k * 3 + f / 2) % 22) / 22;
      for (const [x, y] of [[53 - u * 26, 3 + u * 4], [63 - u * 7, 12 + u * 11]]) {
        if (!px[Math.round(Y(y)) * S + Math.round(X(x))]) dt(x, y, 1, 1);
      }
    }
    pg([[53, 1.6], [62, 0.8], [66, 7], [58, 10.5]], (x, y) => x + y < 64 ? 0.55 : 0.2);
    pg([[55, 7], [60, 4], [64, 9], [59, 11.5]], Math.sin(ph * 4) > 0 ? 1 : 0.8);
    for (let k = 0; k < 9; k++) {
      const x = 36 + (k * 7) % 25, y = 4 + (k * 11 + f) % 19;
      if ((k + (f >> 2)) % 3 === 0 && !px[Math.round(Y(y)) * S + Math.round(X(x))]) { ln(x - 0.6, y, x + 0.6, y, 1, 1); ln(x, y - 0.6, x, y + 0.6, 1, 1); }
    }
    const u = f % 24;
    if (u < 10) sp(27, 7, u < 2 || u > 7 ? 4 : u < 4 || u > 5 ? 5 : 7);
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return speech_lectern_mono;
},
function(){
const frozen_daiquiri_mono = (() => {
  // 凍らせダイキリ 1bit 12fps 48コマ
  const N = 48, K = 2.14, CX = 35.5, CY = 34.5;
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
    const slump = Math.pow(Math.max(0, Math.sin(ph - 0.6)), 2);
    // 脚と台座
    orb(33, 60, 15.4, 4.4, 0.5, 1.15);
    rc(30, 44, 7, 16, (x) => x < 32 ? 0.8 : x < 34 ? 1 : x < 35 ? 0.55 : 0.28);
    ln(27, 59, 39, 59, 2, 1);
    // ストロー
    sg(20, 5, 28, 24, 2.2, 2.2, (x, y) => ((y + x * 0.5) % 6 < 3) ? 0.15 : 1);
    // グラス
    const bowl = [];
    for (let i = 0; i <= 24; i++) { const a = i * Math.PI / 24; bowl.push([33 + Math.cos(a) * 25, 31 + Math.sin(a) * 16]); }
    pg(bowl, (x, y) => {
      const u = (x - 33) / 25, v = (y - 31) / 16;
      if (u < -0.62) return 0.92;
      if (u > 0.66) return 0.3;
      return v > 0.68 ? 0.45 : 0.62;
    });
    // 氷の山
    const top = 12 + slump * 6, wide = slump * 2;
    group((x, y) => {
      const l = ball(31, 26, 28, 22, 0.55, 1.2)(x, y);
      return Math.sin(x * 2.3 + y * 1.1) * Math.sin(x * 0.9 - y * 2.6) > 0.72 ? 0.3 : l;
    }, () => {
      el(33, 31, 23 + wide, 6, 1);
      el(25, 27, 12 + wide, 8 - slump * 2, 1); el(42, 27, 12 + wide, 8 - slump * 2, 1);
      el(32, top + 11, 13 + wide, 11 - slump * 3, 1);
      el(34 - slump * 2, top + 5, 7 + wide, 6 - slump, 1);
    });
    path([[23, 24], [26, 20], [31, 19]], 1, 1); path([[37, 28], [43, 25]], 1, 1); path([[27, top + 7], [31, top + 4]], 1, 1);
    // 縁
    const rim = [];
    for (let x = 8.6; x <= 57.4; x += 1.2) { const u = (x - 33) / 25; rim.push([x, 31.4 + Math.sqrt(Math.max(0, 1 - u * u)) * 4]); }
    path(rim, 1, 5); path(rim, 2, 2);
    path([[12, 38], [17, 43]], 2, 2); path([[14, 37], [16, 39]], 2, 2); dt(20, 45, 1.2, 2);
    // とろり
    const drip = slump * 11;
    if (drip > 1) group(ball(13, 34 + drip, 4, 5, 0.7, 1.15), () => { sg(14, 33, 13, 33 + drip, 2.9, 2.1, 1); el(13, 34 + drip, 2.9, 3.1, 1); });
    // ライム輪
    el(52, 27, 11.4, 11.4, 0.2);
    el(52, 27, 9, 9, 1, { o: 0 });
    el(52, 27, 7.6, 7.6, ball(52, 27, 8, 8, 0.15, 0.55), { o: 0 });
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.3; ln(52, 27, 52 + Math.cos(a) * 7.4, 27 + Math.sin(a) * 7.4, 2, 2); }
    dt(52, 27, 3, 2);
    for (const [x, y, lag] of [[22, 22, 0], [40, 19, 16], [46, 43, 32], [18, 40, 8]]) {
      const u = (f + lag) % 48;
      if (u < 10) sp(x, y, u < 3 || u > 6 ? 4 : 6);
    }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return frozen_daiquiri_mono;
},
function(){
const squeeze_acrobat_mono = (() => {
  // 握ると回る体操人形 1bit 12fps 48コマ
  const N = 48, K = 2.06, CX = 34, CY = 34.5;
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
    let squeeze = 0, ang;
    if (f < 6) { squeeze = f / 6; ang = 0; }
    else if (f < 30) { squeeze = 1; ang = smooth((f - 6) / 24) * TAU; }
    else {
      squeeze = f < 36 ? 1 - (f - 30) / 6 : 0;
      const u = f - 30;
      ang = 0.55 * Math.sin(u * Math.PI / 6) * (1 - u / 18);
    }
    const d = squeeze * 4, topL = 12 - d, topR = 56 + d, botL = 9 + d, botR = 59 - d;
    const xl = y => botL + (topL - botL) * (64 - y) / 56;
    const xr = y => botR + (topR - botR) * (64 - y) / 56;
    const py = 30;
    if (f >= 12 && f < 27) {
      const arc = [];
      for (let k = 3; k < 12; k++) { const a = ang + Math.PI / 2 - k * 0.14; arc.push([34 + Math.cos(a) * 24, py + Math.sin(a) * 24]); }
      path(arc, 1, 2);
    }
    // 横棒
    sg(xl(57), 57, xr(57), 57, 2.4, 2.4, (x, y) => y < 57 ? 0.85 : 0.35);
    // ねじれ糸
    const lx = xl(py), rx = xr(py), a1 = [], a2 = [];
    for (let x = lx; x <= rx; x += 0.8) {
      const o = Math.abs(x - 34) < 9 ? Math.sin((x - 34) * 0.9 + f * (f >= 6 && f < 30 ? 1 : 0)) * 1.8 : 0;
      a1.push([x, py + o]); a2.push([x, py - o]);
    }
    path(a1, 1, 2); path(a2, 1, 2);
    // 棒
    for (const [a, b] of [[topL, botL], [topR, botR]]) {
      sg(a, 8, b, 64, 2.8, 2.8, (x, y) => { const c = a + (b - a) * (y - 8) / 56; return x < c - 0.6 ? 0.95 : x < c + 0.9 ? 0.62 : 0.25; });
      orb(a, 8, 3.6, 3.6, 0.05, 0.75);
      dt(a - 1.2, 6.8, 1.4, 2);
    }
    // 木の人形（手を支点に回る）
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const P = (u, v) => [34 + (u * cs - v * sn) * 0.97, py + (u * sn + v * cs) * 0.97];
    const limb = (a, b, r, t) => { const p = P(a[0], a[1]), q = P(b[0], b[1]); sg(p[0], p[1], q[0], q[1], r, r, t); };
    const flop = f >= 6 && f < 30 ? Math.sin((f - 6) * Math.PI / 12) * 4 : Math.sin(ang) * -4;
    for (const s of [-1, 1]) {
      limb([s * 3, 16], [s * 6 + flop * 0.5, 22], 2.5, 0.3);
      limb([s * 6 + flop * 0.5, 22], [s * 6 + flop, 27], 2, 0.85);
      const p = P(s * 6 + flop, 28); orb(p[0], p[1], 2.8, 2.8, 0, 0.4);
    }
    limb([0, 11], [0, 16], 5.2, 0.14);
    const p = P(0, 16); orb(p[0], p[1], 5.2, 3.8, 0, 0.2);
    const q = P(1, 12); orb(q[0], q[1], 1.5, 1.5, 0.9, 1.1, { o: 1 });
    const hd = P(0, 4.5); orb(hd[0], hd[1], 6.7, 6.7, 0.62, 1.15);
    const hr = P(0, 0.5); orb(hr[0], hr[1], 5, 2.8, 0.05, 0.4, { o: 1 });
    for (const s of [-1, 1]) {
      const e = P(s * 2.4, 4.8); dt(e[0], e[1], 2, 1);
      const c = P(s * 4.2, 7); dt(c[0], c[1], 1, 1);
    }
    const mo = P(-1, 8), mo2 = P(1, 8); ln(mo[0], mo[1], mo2[0], mo2[1], 1, 2);
    for (const s of [-1, 1]) {
      limb([s * 4, 10], [s * 7.4, 4], 2, 0.2);
      limb([s * 7.4, 4], [s * 6.4, 0], 1.8, 0.95);
      const h = P(s * 6, 0); orb(h[0], h[1], 2.5, 2.5, 0.6, 1);
    }
    // 握る力の印
    if (squeeze >= 0.99 && f < 30 && f % 6 < 4) {
      for (const [x, s] of [[botL, -1], [botR, 1]]) {
        ln(x + s * 4, 52, x + s * 6, 50, 1, 2); ln(x + s * 4, 61, x + s * 6, 63, 1, 2); ln(x + s * 4, 56, x + s * 6, 56, 1, 2);
      }
    }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return squeeze_acrobat_mono;
},
function(){
const dog_agility_mono = (() => {
  // 犬の障害くぐり競技 1bit 12fps 48コマ
  const N = 48, K = 2.03, CX = 34, CY = 39;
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
    const f = (frame + 14) % 48, ph = f * TAU / N;
    // 芝
    rc(3, 58.6, 62, 5.4, (x, y) => y < 60.4 ? 0.8 : 0.3);
    for (let x = 6; x < 62; x += 7) { ln(x, 59, x - 0.5, 57, 1, 2); ln(x + 1.6, 59, x + 2.4, 57.4, 1, 2); }
    function post(x, top) {
      rc(x, top, 3.4, 60 - top, (u) => u < x + 1.4 ? 1 : 0.6, { o: 1 });
      rc(x - 3, 58.6, 9.4, 3.2, 0.3);
      orb(x + 1.7, top, 2.4, 2.4, 0.6, 1.1);
    }
    function bar() { sg(41, 45, 53, 47, 1.9, 1.9, (x) => x % 6 < 3 ? 0.08 : 1); }
    post(40, 42);
    // トンネル
    pg([[7, 36], [20, 36], [20, 59], [7, 59], [2, 54], [2, 41]], (x, y) => {
      const band = Math.floor(x / 4.6) % 2;
      return (band ? 0.62 : 0.14) + (y < 41 ? 0.28 : y < 49 ? 0.1 : -0.06);
    });
    for (let x = 6.4; x < 20; x += 4.6) ln(x, 37, x, 58, 1, 2);
    el(20, 47.5, 6.4, 11.8, 0.92); el(20, 47.5, 4.6, 10, 0.3, { o: 1 }); el(21, 48, 3, 8.4, 0, { o: 0 });
    // 犬（白黒の牧羊犬）
    function dog(x, y, dir, tilt, legs, clipX) {
      if (clipX !== undefined) win(clipX, 0, 70, 70);
      const P = (u, v) => [x + dir * (u * Math.cos(tilt) - v * Math.sin(tilt)), y + u * Math.sin(tilt) + v * Math.cos(tilt)];
      const sm = (a, b, r0, r1, t) => { const p = P(a[0], a[1]), q = P(b[0], b[1]); sg(p[0], p[1], q[0], q[1], r0, r1, t); };
      const ov = (u, v, rx, ry, t, o) => { const p = P(u, v); el(p[0], p[1], rx, ry, t, o); };
      const flap = Math.sin(ph * 6);
      const L = legs === 0 ? [[[7, 2], [13, 6], [17, 5]], [[-7, 2], [-13, 6], [-17, 8]]] :
        legs === 1 ? [[[7, 2], [9, 7], [9, 11]], [[-7, 2], [-9, 7], [-8, 11]]] :
          [[[7, 2], [12, 6], [10, 10]], [[-7, 2], [-4, 7], [-9, 10]]];
      for (const [a, b, c] of L) { sm([a[0] - 3, a[1]], [b[0] - 3, b[1] - 1], 2.6, 2.1, 0.2); sm([b[0] - 3, b[1] - 1], [c[0] - 3, c[1] - 1], 2, 2, 0.45); }
      sm([-9, -2], [-15, -7 + flap * 2], 3.2, 2.8, 0.18);
      sm([-15, -7 + flap * 2], [-18, -11 - flap * 2], 2.8, 1.5, 1);
      const bp = P(0, 0); ov(0, 0, 11, 7.2, ball(bp[0] - 1, bp[1], 12, 8, 0, 0.55));
      ov(6, 2, 5.6, 5.6, 0.96, { o: 1 });
      for (const [a, b, c] of L) {
        sm(a, b, 2.8, 2.3, 0.2); sm(b, c, 2.1, 2.1, 1);
        ov(c[0] + 1, c[1], 2.6, 2, 0.95);
      }
      const hp = P(10, -6); ov(10, -6, 7.2, 6.7, ball(hp[0], hp[1], 8, 8, 0, 0.5));
      ov(15, -3.5, 5.2, 3.4, 0.95); ov(11.5, -2.5, 3.6, 3.1, 1, { o: 0 });
      sm([11, -11.5], [13, -5], 1, 1.5, 1);
      const n = P(19.6, -4.6); dt(n[0], n[1], 3, 1);
      const e = P(12.5, -7); dt(e[0], e[1], 2.6, 2); dt(e[0] + dir * 0.3, e[1], 1.4, 1);
      const m1 = P(14, -1), m2 = P(18, -2); ln(m1[0], m1[1], m2[0], m2[1], 1, 1);
      pg([P(4.6, -10), P(10, -12), P(1 - flap, -15.6 + flap * 2)], 0.15);
      pg([P(6, -10.5), P(3 - flap, -13 + flap * 1.5), P(8, -11)], 0.6, { o: 1 });
      sm([7, -3], [9, 2], 1.7, 1.7, (u, v) => ((u + v) % 2 < 1 ? 0 : 0.6));
      win();
    }
    if (f < 30) {
      const u = f / 30;
      const x = 17 + 33 * u, y = 46 - Math.sin(u * Math.PI) * 23 + u * 2;
      post(52, 45); bar();
      dog(x, y, 1, -0.45 * Math.cos(u * Math.PI), u < 0.8 ? 0 : 1, u < 0.3 ? 21 : undefined);
    } else {
      post(52, 45); bar();
      if (f < 36) {
        dog(48, 48 + (f < 33 ? 1 : 0), 1, 0, 1);
        if (f < 34) for (const s of [-1, 1]) ln(48 + s * 14, 57, 48 + s * 17, 54.6, 1, 2);
      } else {
        const u = (f - 36) / 12, x = 46 - 34 * u, y = 48 - Math.abs(Math.sin(u * TAU)) * 4;
        dog(x, y, -1, 0, ((f >> 1) & 1) ? 2 : 1, x < 34 ? 20 : undefined);
      }
    }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return dog_agility_mono;
},
function(){
const khinkali_mono = (() => {
  // つまんで食べるヒンカリ 1bit 12fps 48コマ
  const N = 48, K = 2.12, CX = 34, CY = 37;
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
    let st = 0, pinch = 0;
    if (f >= 6 && f < 14) pinch = (f - 6) / 8;
    else if (f >= 14 && f < 26) { pinch = 1; st = Math.min(1, (f - 14) / 6); }
    else if (f >= 26 && f < 30) pinch = 1 - (f - 26) / 4;
    if (f >= 26) st = Math.cos((f - 26) * 0.7) * Math.exp(-(f - 26) / 7);
    const lift = st * 4, bw = 27 - st * 3, top = 26 - lift;
    // 皿
    orb(34, 58, 31.4, 7.2, 0.35, 0.9);
    el(34, 57, 26, 4.6, 0.95, { o: 1 });
    // 袋の胴
    const wAt = v => v < 0.68 ? 6 + (bw - 6) * Math.pow(Math.sin(v / 0.68 * Math.PI / 2), 1.35) : bw * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.68) / 0.34, 2)));
    const left = [], right = [];
    for (let i = 0; i <= 22; i++) {
      const v = i / 22, y = top + v * (59 - top), w = wAt(v);
      right.push([34 + w, y]); left.unshift([34 - w, y]);
    }
    pg(right.concat(left), (x, y) => {
      const v = (y - top) / (59 - top), u = cl((x - 34) / (wAt(cl(v, 0, 1)) || 1), -1, 1);
      const l = -0.4 * u - 0.6 * (v - 0.55) + 0.55 * Math.sqrt(1 - u * u);
      return cl(l * 0.9 + 0.5, 0.25, 1);
    });
    // ひだ
    for (let k = -3; k <= 3; k++) {
      const ex = 34 + k * (bw / 3.6), ey = top + 20 - Math.abs(k) * 0.6, mx = 34 + k * (bw / 7), my = top + 9;
      path([[34 + k * 1.5, top + 1], [mx, my], [ex, ey]], 1, 2);
      path([[34 + k * 1.5 + 1.4, top + 2], [mx + 1.4, my], [ex + 1.4, ey - 1.6]], 2, 1);
    }
    for (const [x, y] of [[18, 49], [23, 53], [46, 47], [51, 51], [40, 54]]) dt(x, y, 0.8, 1);
    // ねじった持ち手
    orb(34, top, 8.2, 3.6, 0.55, 1.15);
    rc(30, top - 9, 9, 9, (x, y) => ((x + y) % 4 < 1.2) ? 0.2 : x < 33 ? 1 : x > 36 ? 0.5 : 0.85);
    orb(34, top - 9, 6, 4, 0.6, 1.15);
    path([[31, top - 10], [34, top - 9], [37, top - 11]], 1, 2); path([[32, top - 8], [34, top - 9], [34, top - 12]], 1, 1);
    // つまむ指
    const gap = (1 - pinch) * 7, hy = top - 6 - (1 - pinch) * 3;
    if (f >= 3 && f < 34) {
      const away = f >= 28 ? f - 28 : 0;
      const ax = away * 0.3, fx = 39 + gap;
      // 手の甲と曲げた指
      group(ball(54, hy - 6, 16, 14, 0.55, 1.05), () => {
        sg(58 + ax, hy - 7, 45 + gap, hy - 9, 4.6, 3, 1);
        sg(45 + gap, hy - 9, fx, hy - 0.5, 3, 2.2, 1);
        el(55 + ax, hy - 2, 6.6, 7.2, 1);
        sg(55 + ax, hy + 1, 45 + gap, hy + 5, 4, 2.8, 1);
        sg(45 + gap, hy + 5, fx + 0.5, hy + 2.6, 2.8, 2.2, 1);
      });
      path([[49, hy - 4], [53, hy - 1], [50, hy + 2]], 1, 1);
      path([[44 + gap, hy - 10], [46 + gap, hy - 7]], 1, 1);
      ln(fx - 0.4, hy - 2, fx + 0.6, hy - 0.2, 2, 2); ln(fx, hy + 3, fx + 1.4, hy + 3.8, 2, 2);
      // 袖口
      pg([[58.5 + ax, hy - 10], [65, hy - 11], [65, hy + 6], [58.5 + ax, hy + 4]], (x, y) => x < 60.6 + ax ? 1 : 0.2);
    }
    // 湯気
    for (const [x0, lag] of [[13, 0], [19, 24], [52, 12]]) {
      const u = ((f + lag) % 48) / 48, y = 32 - u * 24, len = u < 0.8 ? 9 : 5;
      const p = [];
      for (let k = 0; k < len; k++) p.push([x0 + Math.sin((y + k) * 0.55) * 2, y + k]);
      path(p, 1, 2);
    }
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return khinkali_mono;
},
function(){
const earth_cutaway_mono = (() => {
  // 地球内部の断面模型 1bit 12fps 48コマ
  const N = 48, K = 2.12, CX = 34, CY = 34.5;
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

  const seen = new Uint8Array(S * S), light = new Float64Array(S * S), lng = new Float64Array(S * S);
  const cutR = new Float64Array(S * S), cutA = new Float64Array(S * S);
  function scene(f) {
    const ph = f * TAU / N, cx = 34, cy = 31, R = 29;
    // 台
    rc(31, 58, 7, 4.4, (x) => x < 34 ? 0.8 : 0.35);
    orb(34, 63, 16, 3.6, 0.3, 1.05);
    // 地球の表面（海は濃く、陸は明るく）
    const lands = [[4, -0.35, 10, 8], [12, 0.25, 7, 11], [30, 0.5, 11, 7], [40, -0.15, 9, 12], [52, 0.3, 8, 7], [22, -0.65, 8, 5]];
    const sc = f * 60 / N;
    el(cx, cy, R, R, (x, y, ix, iy) => {
      const i0 = iy * S + ix, v = (y - cy) / R;
      if (!seen[i0]) {
        const u = (x - cx) / R, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        seen[i0] = 1;
        light[i0] = -0.45 * u - 0.55 * v + 0.6 * z;
        lng[i0] = Math.asin(cl(u / Math.sqrt(Math.max(0.01, 1 - v * v)), -1, 1)) / Math.PI * 30;
      }
      const l = light[i0], lon = (lng[i0] + sc + 600) % 60;
      for (let i = 0; i < lands.length; i++) {
        const q = lands[i];
        let dx = Math.abs(lon - q[0]); if (dx > 30) dx = 60 - dx;
        const a = dx / q[2], b = (v - q[1]) * R / q[3], d = a * a + b * b;
        if (d < 1.4) {
          const lim = 1 + Math.sin(lon * 1.3 + y * 0.9) * 0.25;
          if (d < lim - 0.22) return cl(0.82 + l * 0.4, 0.62, 1);
          if (d < lim) return 0;
        }
      }
      return cl(0.34 + l * 0.36, 0.12, 0.62);
    });
    // 切り欠いた断面
    const q = [[cx, cy]];
    for (let i = 0; i <= 20; i++) { const a = i * Math.PI / 40; q.push([cx + Math.cos(a) * R, cy - Math.sin(a) * R]); }
    pg(q, (x, y, ix, iy) => {
      const i0 = iy * S + ix;
      if (!cutR[i0]) { const dx = x - cx, dy = cy - y; cutR[i0] = Math.hypot(dx, dy); cutA[i0] = Math.atan2(dy, dx); }
      const r = cutR[i0], a = cutA[i0];
      if (r > R - 2) return 0.15;
      if (r > R - 3.5) return 1;
      if (r > 16) {
        const w = Math.sin(a * 9 + Math.sin(r * 0.6 - ph * 2) * 2.2 - ph);
        return w > 0.55 ? 0.8 : w > -0.2 ? 0.45 : 0.25;
      }
      if (r > 9) {
        const w = Math.sin(a * 6 - r * 0.7 + ph * 2);
        return w > 0.5 ? 1 : w > -0.4 ? 0.75 : 0.5;
      }
      const pulse = Math.sin(ph * 4) * 0.8;
      return r < 7 + pulse ? 1 : 0.82;
    });
    for (const r of [16, 9]) { const a = []; for (let i = 0; i <= 18; i++) a.push([cx + Math.cos(i * Math.PI / 36) * r, cy - Math.sin(i * Math.PI / 36) * r]); path(a, 1, 2); }
    ln(cx, cy - R + 1, cx, cy, 1, 3); ln(cx, cy, cx + R - 1, cy, 1, 3);
    ln(cx + 1, cy + 1.6, cx + R - 2, cy + 1.6, 2, 1);
    // 対流の印
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48, a = 0.2 + u * 1.15, r = 21;
      orb(cx + Math.cos(a) * r, cy - Math.sin(a) * r, 2, 1.8, 0.9, 1.1, { o: 1 });
    }
    el(15, 15, 3, 2, 1, { o: 0 }); dt(19.6, 11, 1.2, 2);
    if (f % 24 < 8) sp(cx + 4, cy - 5, f % 24 < 3 ? 4 : 6);
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return earth_cutaway_mono;
},
function(){
const ruff_collar_mono = (() => {
  // 中世のひだ襟 1bit 12fps 48コマ
  const N = 48, K = 2.06, CX = 34, CY = 34;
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

  const laceR = new Float64Array(S * S), laceA = new Float64Array(S * S);
  function scene(f) {
    const ph = f * TAU / N, PL = 16;
    const rot = f / N * (TAU / PL) * 3;
    const cx = 34, cy = 29, RX = 31, RY = 21, H = 11;
    const rim = a => 1 + 0.07 * Math.abs(Math.cos((a - rot) * PL / 2)) - 0.04;
    const wave = a => Math.sin(a * 3 - ph * 2) * 2;
    // 手前のひだの厚み
    const hi = [], lo = [];
    for (let i = 0; i <= 80; i++) {
      const a = Math.PI * i / 80, r = rim(a), x = cx + Math.cos(a) * RX * 1.02;
      hi.push([x, cy + Math.sin(a) * RY * r - 1]);
      lo.unshift([x, cy + Math.sin(a) * RY * r + H + wave(a)]);
    }
    pg(hi.concat(lo), (x) => {
      const a = Math.acos(cl((x - cx) / (RX * 1.02), -1, 1)), fold = Math.sin((a - rot) * PL);
      return fold > 0.45 ? 1 : fold > -0.2 ? 0.72 : fold > -0.75 ? 0.45 : 0.15;
    });
    // 八の字の穴
    for (let k = 0; k < PL * 2; k++) {
      const a = ((k * Math.PI / PL + rot + Math.PI / PL / 2) % TAU + TAU) % TAU;
      if (a > 0.12 && a < Math.PI - 0.12) {
        const x = cx + Math.cos(a) * RX * 0.99, y = cy + Math.sin(a) * RY + 5.4 + wave(a) / 2;
        el(x, y, Math.max(1, Math.sin(a) * 2.4), 3, 0.05, { o: 1 });
      }
    }
    // 上面の白いレース
    const outer = [];
    for (let i = 0; i < 128; i++) { const a = i * TAU / 128, r = rim(a); outer.push([cx + Math.cos(a) * RX * r, cy + Math.sin(a) * RY * r]); }
    pg(outer, (x, y, ix, iy) => {
      const i0 = iy * S + ix, u = (x - cx) / RX, v = (y - cy) / RY;
      if (!laceR[i0]) { laceA[i0] = Math.atan2(v, u); laceR[i0] = Math.hypot(u, v); }
      const a = laceA[i0], r = laceR[i0];
      const fold = Math.sin((a - rot) * PL);
      if (r > rim(a) - 0.075) return fold > 0 ? 1 : 0.75;
      if (r > 0.76 && r < 0.86 && Math.abs(fold) > 0.75) return 0.4;
      let s = fold * 0.9 + Math.sin(a * 3 - ph * 2) * 0.35 - v * 0.3 - u * 0.2;
      if (r < 0.5) s -= 0.5;
      return s > 0.4 ? 1 : s > -0.25 ? 0.94 : s > -0.75 ? 0.7 : 0.5;
    });
    for (let k = 0; k < PL; k++) {
      const a = k * TAU / PL + rot + Math.PI / PL * 1.5, c = Math.cos(a), s = Math.sin(a);
      ln(cx + c * RX * 0.46, cy + s * RY * 0.46, cx + c * RX * 0.93, cy + s * RY * 0.93, 1, 1);
      dt(cx + c * RX * 0.67, cy + s * RY * 0.67, 1.7, 1);
    }
    // 首穴
    orb(cx, cy - 2, 13.2, 8.2, 0.85, 1.15);
    el(cx, cy - 1.6, 11, 6.2, 0.35, { o: 1 });
    el(cx, cy, 8.4, 4.2, 0, { o: 0 });
    // 前で結ぶ細いひも
    for (const d of [-1, 1]) {
      sg(cx + d, cy + 8, cx + d * 3.6, cy + 13.6, 1.3, 1.1, 0.15, { o: 1 });
      orb(cx + d * 2.4, cy + 7, 2.4, 1.9, 0.05, 0.5);
    }
    if (f % 24 < 7) sp(16, 18, f % 24 < 3 ? 4 : 6);
    if ((f + 12) % 24 < 7) sp(52, 36, 5);
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return ruff_collar_mono;
},
function(){
const eye_wash_cup_mono = (() => {
  // 目を洗う洗眼カップ 1bit 12fps 48コマ
  const N = 48, K = 2.14, CX = 34, CY = 34;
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
    // 底
    orb(34, 58, 18.4, 6.2, 0.05, 0.85);
    el(34, 57, 11, 2.8, 0.45, { o: 1 }); ln(22, 57, 27, 55, 2, 2);
    const stem = [], stemR = [];
    for (let y = 44; y <= 57; y++) { const w = 6 + Math.pow((y - 50) / 6, 2) * 3; stemR.push([34 + w, y]); stem.unshift([34 - w, y]); }
    pg(stemR.concat(stem), (x, y) => {
      const u = (x - 34) / (6 + Math.pow((y - 50) / 6, 2) * 3);
      return u < -0.6 ? 0.55 : u < -0.35 ? 1 : u < 0.35 ? 0.42 : u < 0.7 ? 0.25 : 0.08;
    });
    // 椀
    const bowl = [];
    for (let i = 0; i <= 24; i++) { const a = i * Math.PI / 24; bowl.push([34 + Math.cos(a) * 26, 27 + Math.sin(a) * 20]); }
    pg(bowl, (x, y) => {
      const u = (x - 34) / 26, v = (y - 27) / 20;
      const l = -0.6 * u - 0.3 * v + 0.45 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return cl(0.45 + l * 0.75, 0.08, 0.95);
    });
    // 中の泡
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 10) % 48) / 48;
      const x = 20 + k * 7 + Math.sin(u * 9 + k), y = 45 - u * 9 + Math.abs(k - 2) * 0.5, r = k % 2 ? 1.8 : 1.3;
      orb(x, y, r, r, 0.95, 1.1, { o: 1 });
    }
    path([[12, 34], [13.6, 38], [16.4, 41]], 2, 3); dt(18.6, 43, 1.4, 2); path([[52, 36], [50, 40]], 2, 2);
    // 楕円の縁と液面
    orb(34, 27, 27.4, 11.2, 0.72, 1.15);
    el(34, 27, 23, 8, (x, y) => {
      const u = (x - 34) / 22, v = (y - 28.5) / 7;
      if (u * u + v * v > 1) return 0.2;
      const w = Math.sin(Math.hypot(x - 34, (y - 28) * 2.6) * 0.65 - ph * 3);
      return w > 0.82 ? 1 : w > 0.35 ? 0.92 : w > -0.55 ? 0.68 : 0.4;
    });
    // はねる雫
    const u = (f % 24) / 24;
    if (u < 0.85) {
      const h = Math.sin(u / 0.85 * Math.PI) * 20;
      for (const [x, k, r] of [[34, 1, 3], [25, 0.62, 2.1], [44, 0.75, 2.1]]) {
        const y = 26 - h * k, dx = x + (x - 34) * u * 0.6;
        group(ball(dx, y, r + 1, r + 1.6, 0.4, 1.15), () => {
          el(dx, y, r, r + 0.3, 1);
          if (r > 2.5) pg([[dx - 2.4, y - 1.4], [dx, y - 6.4], [dx + 2.4, y - 1.4]], 1);
        });
        dt(dx - r * 0.35, y - r * 0.3, 1, 2);
      }
    } else {
      for (const x of [27, 30, 38, 41]) ln(x, 24.4, x + (x < 34 ? -1.6 : 1.6), 22, 1, 2);
    }
    for (const [x, y, lag] of [[12, 13, 0], [55, 11, 16], [59, 46, 32]]) {
      const t = (f + lag) % 48;
      if (t < 14) { const r = t < 4 || t > 9 ? 1.7 : 2.7; orb(x, y, r, r, 0.75, 1.1, { o: 1 }); dt(x - 1, y - 1, 1, 2); }
    }
    if ((f + 6) % 24 < 8) sp(15, 36, (f + 6) % 24 < 4 ? 4 : 6);
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return eye_wash_cup_mono;
},
function(){
const glasswing_butterfly_mono = (() => {
  // 透きとおる翅の蝶 1bit 12fps 24コマ
  const N = 24, K = 2.14, CX = 34, CY = 36;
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
    const ph = f * TAU / N, flap = Math.abs(Math.sin(ph)), sx = 1 - flap * 0.55;
    // 葉
    const midAt = x => 57 - (x - 3) * 0.38 - Math.sin((x - 3) / 63 * Math.PI) * 6;
    const leafPts = [[3, 56], [12, 47], [26, 43], [44, 41], [56, 36], [66, 30], [62, 43], [52, 54], [36, 60], [18, 61]];
    const leaf = (x, y) => { const mid = midAt(x); return y < mid ? (y < mid - 5 ? 0.82 : 0.68) : (y < mid + 6 ? 0.45 : 0.28); };
    pg(leafPts, leaf);
    const veins = () => {
      path([[3, 57], [20, 50], [44, 46], [65, 31]], 2, 2);
      for (const x of [16, 27, 38, 49]) { const y = midAt(x); ln(x, y, x + 3.4, y - 3.4, 1, 1); ln(x, y, x + 4, y + 6, 2, 1); }
    };
    veins();
    ln(2, 58.4, 6, 56, 1, 3);
    const lift = Math.sin(ph) * 1.4, bx = 34, by = 33 + lift;
    // 透ける翅：黒い縁取りの内側は、後ろに葉があれば葉が薄く見える
    function wing(pts, d, vs) {
      const p = pts.map(([u, v]) => [bx + d * u * sx, by + v - flap * Math.max(0, u) * 0.22]);
      pg(p, 0.05, { o: 1 });
      const mx = p.reduce((a, q) => a + q[0], 0) / p.length, my = p.reduce((a, q) => a + q[1], 0) / p.length;
      const inner = p.map(q => { const dx = q[0] - mx, dy = q[1] - my, l = Math.hypot(dx, dy) || 1, k = Math.max(0.3, 1 - 2.7 / l); return [mx + dx * k, my + dy * k]; });
      pg(inner, (x, y) => {
        const shine = (x + y + f * 3) % 26;
        if (shine < 4) return 1;
        const mid = midAt(x);
        if (x > 3 && x < 64 && y > 43 - Math.max(0, x - 26) * 0.3 && y < 61) return y < mid ? 0.86 : 0.72;
        return shine < 14 ? 1 : 0.92;
      }, { o: 1 });
      for (const [u, v] of vs) ln(bx + d * 2 * sx, by, bx + d * u * sx, by + v - flap * u * 0.22, 1, 2);
      for (let i = 1; i < p.length - 2; i++) dt((p[i][0] + p[i + 1][0]) / 2 - d * 0.9, (p[i][1] + p[i + 1][1]) / 2 + (i < 3 ? 1 : 0), 1, 2);
    }
    const fore = [[1, -3], [9, -17], [19, -27], [29, -28], [32, -22], [27, -11], [15, -3], [3, 1]];
    const hind = [[1, 1], [14, 0], [24, 5], [25, 14], [18, 20], [9, 17], [3, 9]];
    for (const d of [-1, 1]) {
      wing(hind, d, [[21, 7], [20, 15], [11, 14]]);
      wing(fore, d, [[27, -23], [27, -15], [19, -7]]);
      ln(bx + d * 17 * sx, by - 22 - flap * 4, bx + d * 23 * sx, by - 13 - flap * 5, 2, 3);
    }
    // 体
    orb(bx, by + 9, 2.7, 9.2, 0, 0.6, { o: 1 });
    orb(bx, by - 1, 3.4, 5.2, 0, 0.55, { o: 1 });
    orb(bx, by - 8, 3.8, 3.6, 0, 0.55, { o: 1 });
    for (let k = 0; k < 4; k++) ln(bx - 1.4, by + 6 + k * 3, bx + 1.4, by + 6 + k * 3, 2, 1);
    for (const d of [-1, 1]) {
      dt(bx + d * 2.2, by - 8.4, 1.8, 2); dt(bx + d * 2.4, by - 8.2, 0.8, 1);
      path([[bx + d, by - 11], [bx + d * 4, by - 18], [bx + d * 7, by - 22]], 1, 2);
      dt(bx + d * 7.3, by - 22.4, 2.4, 1);
    }
    if (f % 12 < 5) sp(10, 17, f % 12 < 2 ? 3 : 5);
    if ((f + 6) % 12 < 5) sp(58, 22, 5);
  }

  return function(frame = 0) {
    px.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    return flush();
  };
})();
return glasswing_butterfly_mono;
}
]);
