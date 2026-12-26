window.pixelBatch("5741-mono",[
function(){
const finish_tape_mono = (() => {
  // 歓喜のゴールテープ　1bit 12fps 48コマ
  const N = 48, K = 2.25, OX = 78 - 34 * K, OY = 78 - 33.5 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const run = Math.sin(ph * 6);
    const bob = Math.abs(run) * 2;
    const cut = f >= 12 && f < 44;
    const u = cut ? ease((f - 12) / 16) : 0;
    const hy = 17 - bob;
    // 脚と靴
    for (const d of [-1, 1]) {
      const lift = Math.max(0, run * d) * 7;
      const kx = 34 + d * (7 + lift * 0.3), ky = 50 - lift;
      seg(34 + d * 4, 43 - bob, kx, ky, 3.6, 3, 0.92, 3);
      seg(kx, ky, 34 + d * 8, 57 - lift, 2.8, 2.3, 0.78, 2);
      ell(34 + d * 9, 58.5 - lift, 4.5, 2.6, ball(0.05, 0.6), 2);
      line(34 + d * 6, 60 - lift, 34 + d * 12, 60 - lift, 2, 1);
    }
    // ばんざいの腕
    for (const d of [-1, 1]) {
      const ex = 34 + d * 16, ey = 24 - bob;
      seg(34 + d * 8, 30 - bob, ex, ey, 3.2, 2.8, 0.92, 3);
      seg(ex, ey, 34 + d * 18, 12 - bob + run * d, 2.6, 2.3, 0.92, 2);
      ell(34 + d * 18.5, 10 - bob + run * d, 3, 3.2, ball(0.7, 1.2), 2);
    }
    // 胴とゼッケン
    poly([[24, 27 - bob], [44, 27 - bob], [42, 41 - bob], [42, 45 - bob], [26, 45 - bob], [26, 41 - bob]], (x, y) => {
      if (y > 39 - bob) return x < 34 ? 0.25 : 0.1;
      return x < 27 ? 0.75 : x > 40 ? 0.3 : 0.52;
    }, 3);
    rect(29, 32 - bob, 11, 6.4, 1, 2);
    for (const x of [31.6, 35.8]) rect(x, 33.2 - bob, 1.6, 4, 0);
    // 頭
    ell(34, hy, 9, 9, ball(0.7, 1.2), 3);
    poly([[24, hy], [25, hy - 7], [31, hy - 10], [40, hy - 9], [44, hy - 3], [43, hy + 1], [40, hy - 4], [32, hy - 3], [27, hy - 4]], (x, y) => (y < hy - 7 && (x + y) % 4 < 1.2 ? 0.7 : 0.08), 2);
    rect(25.4, hy - 5, 17.6, 1.8, 1, 1);
    for (const d of [-1, 1]) {
      path([[34 + d * 5.4, hy + 1.4], [34 + d * 3.8, hy], [34 + d * 2.2, hy + 1.4]], 2, 0);
      ell(34 + d * 6, hy + 3.4, 1.8, 1.1, (x, y, X, Y) => ((X + Y) % 2 ? 0 : null), 0, true);
    }
    ell(34, hy + 5.4, 2.8, 2, 0); ell(34, hy + 6.4, 1.6, 0.8, 0.7);
    // 白いゴールテープ
    const ty = 33 - bob;
    if (!cut) {
      const slide = f >= 44 ? 1 - ease((f - 43) / 4) : 0;
      for (const d of [-1, 1]) {
        const x0 = 34 + d * (slide * 22), x1 = 34 + d * 27;
        if (Math.abs(x1 - x0) > 1) {
          const wave = (x) => ty + Math.abs(x - 34) / 14 + Math.sin(x * 0.4 + ph * 8) * 0.5;
          const a = Math.min(x0, x1), b = Math.max(x0, x1);
          shape(a, ty - 1, b, ty + 9, (x, y) => {
            const w = wave(x);
            if (x < a || x > b || y < w || y > w + 5) return null;
            return y > w + 3.6 ? 0.75 : 1;
          }, 3);
        }
      }
    } else {
      for (const d of [-1, 1]) {
        let px = 34 + d * 26, py = ty + 3;
        const pts = [[px, py]];
        for (let k = 1; k <= 12; k++) {
          const q = k / 12;
          pts.push([34 + d * (26 - q * (25 - u * 15)), ty + 3 + q * u * 18 + Math.sin(q * 7 - ph * 8 + d) * 3.5 * q * u]);
        }
        for (let k = 0; k < 12; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 2.2, 2.2, 1, 2);
        for (let k = 0; k < 12; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 2.1, 2.1, k % 4 < 2 ? 1 : 0.8);
      }
      if (f < 18) {
        spark(34, ty + 3, 20 - (f - 12) * 2);
        for (const d of [-1, 1]) { line(34 + d * 3, ty - 2, 34 + d * 8, ty - 7, 5, 0); line(34 + d * 3, ty - 2, 34 + d * 8, ty - 7, 2, 1); }
      }
    }
    // 紙吹雪
    for (let k = 0; k < 24; k++) {
      const a = (t * 2 + hash(k, 1)) % 1;
      const x = 9 + hash(k, 2) * 49 + Math.sin(ph * 3 + k) * 2, y = 6 + a * 53;
      const flip = (f + k * 3) % 8 < 4;
      const s = flip ? 1.5 : 0.8;
      poly([[x - 1.3, y], [x, y - s], [x + 1.3, y], [x, y + s]], k % 3 === 0 ? 0 : k % 3 === 1 ? 1 : 0.5, 2);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return finish_tape_mono;
},
function(){
const rosti_mono = (() => {
  // かりかり芋のレシュティ　1bit 12fps 48コマ
  const N = 48, K = 2.33, OX = 78 - 35 * K, OY = 78 - 38 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const half = f % 24;
    const second = f >= 24;
    const u = clamp((half - 8) / 12);
    const jump = Math.sin(u * Math.PI);
    const rot = Math.cos(u * Math.PI);
    const faceBrown = (rot > 0) !== second;
    // 黒い鉄鍋
    seg(48, 44, 60, 33, 3.3, 2.9, (x, y, X, Y, p, q) => (q < -0.45 ? 0.85 : q > 0.3 ? 0 : 0.2), 3);
    ell(59, 34, 1.2, 1.2, 1);
    ell(31, 49, 24, 12.5, 0.08, 3);
    ell(31, 46, 24, 12.5, 0.3, 2);
    arc(31, 46, 23, 11.6, 0.15, 2.99, 1, 1);
    ell(31, 46, 22, 11, 0.55);
    ell(31, 47, 21.5, 10.5, 0.05);
    ell(31, 48, 19, 8.5, (x, y, X, Y) => (hash(X >> 1, Y >> 1) > 0.9 ? 0.5 : 0.12));
    line(14, 40, 22, 36.4, 2, 1); line(12, 43, 13, 42, 2, 1);
    // はぜる脂
    for (let k = 0; k < 14; k++) {
      const x = 14 + hash(k, 5) * 34, y = 42 + hash(k, 9) * 11;
      const q = ((f >> 1) + k) % 5;
      if (q === 0) { arc(x, y, 1.3, 1, 0, Math.PI * 2, 1, 1); }
      else if (q === 1) dot(x, y, 0.8, 1);
    }
    // 細切り芋のレシュティ
    const cy = 46 - jump * 27;
    const ry = Math.max(1.5, 7.4 * Math.abs(rot));
    const thick = 3;
    ell(31, cy + thick, 15, ry, 0.3, 3);
    rect(16.2, cy, 29.6, thick, (x) => (x % 3 < 1 ? 0.15 : 0.45), 0);
    ell(31, cy, 15, ry, faceBrown ? 0.82 : 0.92, 2);
    ell(31, cy, 12.6, Math.max(1, ry - 1.6), faceBrown ? 0.94 : 1);
    for (let k = 0; k < 90; k++) {
      const a = hash(k, 2) * 6.283, r = Math.sqrt(hash(k, 3)) * 0.96;
      const x = 31 + Math.cos(a) * r * 15, y = cy + Math.sin(a) * r * ry;
      const dir = hash(k, 4) * 3.14;
      const c = faceBrown ? [0, 1, 0.3, 1, 0][k % 5] : [1, 1, 0.4, 1, 0][k % 5];
      line(x - Math.cos(dir) * 2.4, y - Math.sin(dir) * ry / 7, x + Math.cos(dir) * 2.4, y + Math.sin(dir) * ry / 7, 1, c, true);
    }
    for (let k = 0; k < 40; k++) {
      const a = k / 40 * Math.PI * 2;
      const x = 31 + Math.cos(a) * 14.6, y = cy + Math.sin(a) * ry * 0.97;
      line(x, y, x + Math.cos(a) * 1.8, y + Math.sin(a) * 1.4 * ry / 7.4, 2, 0);
    }
    // はねる脂
    for (let k = 0; k < 8; k++) {
      const a = (t * 6 + hash(k, 11)) % 1;
      const x = 31 + (k - 3.5) * 5.4 + (k - 3.5) * a * 1.5, y = 52 - Math.sin(a * 3.14) * (6 + k % 3 * 3);
      if (a < 0.7) { dot(x, y, 2.2, 0); dot(x, y, a < 0.35 ? 1.3 : 0.7, 1); }
    }
    // 湯気
    if (jump < 0.2) {
      for (const [x, off] of [[18, 0], [32, 0.4], [44, 0.7]]) {
        const a = (t * 2 + off) % 1;
        const pts = [];
        for (let k = 0; k < 8; k++) { const y = 33 - a * 12 - k; pts.push([x + Math.sin((y + f) * 0.6) * 1.8, y]); }
        path(pts, a < 0.6 ? 4 : 2, 0);
        if (a < 0.6) path(pts, 1, 1);
      }
    }
    if (u >= 1 && half < 23) { spark(17, 39, half % 4 < 2 ? 6 : 4); spark(45, 43, 3); }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return rosti_mono;
},
function(){
const artificial_heart_mono = (() => {
  // 人工心臓ポンプ　1bit 12fps 48コマ
  const N = 48, K = 2.33, OX = 78 - 34 * K, OY = 78 - 34 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const beat = Math.sin(ph * 3);
    const L = 0.5 + 0.5 * Math.tanh(beat * 2.5), R = 1 - L;
    // 土台
    poly([[12, 52], [56, 52], [60, 61], [8, 61]], (x, y) => (y < 54 ? 0.95 : y < 58 ? 0.55 : 0.3), 3);
    // 銀の管
    function tube(pts, off) {
      for (let k = 0; k < pts.length - 1; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 3.5, 3.5, 0.7, 3);
      for (let k = 0; k < pts.length - 1; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 3.4, 3.4, (x, y, X, Y, u, v) => (v < -0.5 || v > 0.62 ? 0.82 : v < -0.15 ? 1 : 0.32));
      let d = -((f + off) % 8);
      for (let k = 0; k < pts.length - 1; k++) {
        const [a, b] = pts[k], [c, e] = pts[k + 1];
        const len = Math.hypot(c - a, e - b);
        for (let s = d + 8; s < len; s += 8) if (s >= 0) { dot(a + (c - a) * s / len + 0.6, b + (e - b) * s / len + 0.6, 2.4, 0); dot(a + (c - a) * s / len + 0.6, b + (e - b) * s / len + 0.6, 1.1, 1); }
        d += len % 8; if (d > 0) d -= 8;
      }
    }
    tube([[22, 27], [18, 14], [11, 9]], 0);
    tube([[30, 27], [33, 13], [43, 8]], 4);
    tube([[46, 27], [50, 15], [58, 14]], 2);
    tube([[39, 28], [39, 20], [24, 9]], 6);
    // 透明な二つの室と赤い液
    function chamber(cx, amt, off) {
      const rx = 10.5 + amt * 3, ry = 12 + amt * 2.5, cy = 41 - amt * 0.5;
      ell(cx, cy, rx, ry, 0.8, 3);
      ell(cx - 0.5, cy - 0.5, rx - 1.5, ry - 1.5, 0.97);
      const level = cy - ry * 0.55 + (1 - amt) * 3;
      ell(cx, cy, rx - 2, ry - 2, (x, y) => {
        const surf = level + Math.sin(x * 0.6 + ph * 6 + off) * 1.2;
        if (y < surf) return null;
        if (y < surf + 1) return 0;
        if (y < surf + 2.2) return 1;
        const lum = 1 - Math.hypot((x - cx + 4) / rx, (y - cy + 2) / ry) * 0.75;
        return clamp(lum * 0.75, 0.08, 0.62);
      });
      for (let k = 0; k < 3; k++) {
        const a = (t * 3 + k / 3 + off) % 1;
        const y = cy + ry - 4 - a * ry;
        if (y > level + 3) dot(cx - 4 + k * 4, y, 1.4, 1);
      }
      arc(cx, cy, rx - 2.8, ry - 2.8, Math.PI * 1.05, Math.PI * 1.45, 3, 1);
      dot(cx + rx * 0.48, cy + ry * 0.55, 2, 1); dot(cx + rx * 0.62, cy + ry * 0.3, 1, 1);
    }
    chamber(22, L, 0);
    chamber(45, R, 2);
    for (const x of [22, 45]) {
      rect(x - 6, 26, 13, 5, (xx) => { const v = (xx - x + 6) / 13; return v < 0.15 ? 0.5 : v < 0.4 ? 1 : v < 0.7 ? 0.6 : 0.25; }, 2);
      line(x - 5.4, 28.4, x + 6.4, 28.4, 1, 0);
    }
    rect(31, 42, 6, 5, (x) => (x < 33 ? 1 : x > 35 ? 0.25 : 0.55), 2);
    rect(19, 52, 7, 2, 0.4, 1); rect(42, 52, 7, 2, 0.4, 1);
    // 脈の表示
    rect(21, 55, 26, 5, 0, 1);
    const wave = (x) => { const k = (x + f) % 16; return 57.8 + (k === 4 ? -1 : k === 5 ? -2.4 : k === 6 ? 1.4 : k === 7 ? 0.4 : 0); };
    const pts = [];
    for (let x = 22; x <= 46; x++) pts.push([x, wave(x)]);
    path(pts, 1, 1);
    for (let k = 0; k < 2; k++) { ell(14.5 + k * 39, 57.4, 1.8, 1.8, (f % 24 < 12) === (k === 0) ? 1 : 0, 2); }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return artificial_heart_mono;
},
function(){
const bath_bubbler_mono = (() => {
  // お風呂の泡ジェット器　1bit 12fps 48コマ
  const N = 48, K = 2.3, OX = 78 - 34 * K, OY = 78 - 36 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const bulge = Math.sin(ph * 4);
    const surf = (x) => 24 - Math.exp(-Math.pow((x - 34) / 11, 2)) * (7 + bulge * 1.5) + Math.sin(x * 0.35 - ph * 3) * 1.4;
    // 浴槽
    poly([[6, 17], [12, 17], [12, 51], [18, 55], [50, 55], [56, 51], [56, 17], [62, 17], [61, 53], [54, 61], [14, 61], [7, 53]], (x, y) => (y > 58 ? 0.45 : x < 9 || y < 19 ? 1 : x > 58 ? 0.6 : 0.85), 3);
    // 湯
    poly([[13, 12], [55, 12], [55, 51], [50, 54], [18, 54], [13, 51]], (x, y) => {
      const s = surf(x);
      if (y < s) return null;
      if (y < s + 1) return 0;
      if (y < s + 2.6) return 1;
      if (y < s + 8) return 0.75;
      return y < 42 ? 0.5 : 0.3;
    });
    const top = [];
    for (let x = 13; x <= 55; x++) top.push([x, surf(x) - 0.3]);
    path(top, 3, 0);
    for (let k = 0; k < 4; k++) line(16 + k * 10, 34 + (k % 2) * 5, 19 + k * 10, 34 + (k % 2) * 5, 1, 1);
    // 平たい本体
    ell(34, 52, 19, 5.5, 0.25, 3);
    ell(34, 50, 17, 4, ball(0.55, 1.2), 1);
    for (let k = -3; k <= 3; k++) dot(34 + k * 4, 49.6, 1.8, 0);
    for (let k = -2; k <= 2; k++) dot(34 + k * 4 + 2, 52, 1.4, 0);
    dot(19, 52.4, 3, 0); dot(19, 52.4, f % 12 < 6 ? 2 : 0.8, 1);
    // 大小の泡
    function bubble(x, y, r) {
      if (r < 1) { dot(x, y, 1.2, 1); return; }
      if (r < 1.6) { dot(x, y, 2.8, 0); dot(x, y, 1.6, 1); return; }
      ell(x, y, r, r, 1, 1);
      ell(x + 0.3, y + 0.3, r - 0.9, r - 0.9, (px, py, X, Y, a, b) => (a + b > 0.5 ? 0.9 : 0.62));
      dot(x - r * 0.35, y - r * 0.35, r > 2.6 ? 2 : 1.2, 1);
    }
    for (let k = 0; k < 30; k++) {
      const a = (t * (2 + (k % 3 === 0 ? 1 : 0)) + hash(k, 1)) % 1;
      const x0 = 22 + hash(k, 2) * 24;
      const x = x0 + (x0 - 34) * a * 0.7 + Math.sin(a * 12 + k) * 1.5;
      const y = 48 - (48 - surf(x) - 1) * a;
      bubble(x, y, (k % 5 === 0 ? 3.8 : k % 3 === 0 ? 2.6 : 1.3) * (0.6 + a * 0.5));
    }
    // はじける泡
    for (let k = 0; k < 6; k++) {
      const a = (t * 4 + k / 6) % 1;
      const x = 20 + ((k * 17) % 29), y = surf(x) - 2;
      if (a < 0.55) bubble(x, y, 1.8 + a * 2.5);
      else {
        const d = (a - 0.55) * 14;
        for (const [px, py] of [[x - d - 1, y - d * 0.5], [x + d + 1, y - d * 0.5], [x, y - d - 2], [x - d * 0.6, y - d - 1], [x + d * 0.6, y - d - 1]]) { dot(px, py, 2, 0); dot(px, py, 0.7, 1); }
      }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return bath_bubbler_mono;
},
function(){
const board_magnets_mono = (() => {
  // 黒板の丸マグネット　1bit 12fps 48コマ
  const N = 48, K = 2.14, OX = 78 - 35.5 * K, OY = 78 - 32.5 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    // 深緑の小板と木枠
    rect(7, 14, 52, 45, (x, y) => (y < 16 ? 0.95 : x < 9 ? 0.8 : y > 57 || x > 57 ? 0.3 : (y * 2 + Math.sin(x * 0.25) * 2) % 3 < 0.7 ? 0.35 : 0.65), 3);
    rect(11, 18, 44, 37, (x, y, X, Y) => {
      if ((x - 11) + (y - 18) < 16) return 0.25;
      return hash(X, Y) > 0.95 ? 0.6 : 0.1;
    }, 2);
    line(14, 50, 25, 50, 1, 1); line(15, 52, 20, 52, 1, 1); line(14, 22, 14, 28, 2, 1); line(15, 21, 20, 21, 2, 1);
    rect(38, 55, 10, 3, (x) => (x > 45 ? 0.6 : 1), 2); rect(16, 55, 7, 3, 0.55, 2);
    // 丸マグネット（赤=網点、青=斜線、黄=白）
    function magnet(x, y, kind, rx, ry) {
      const face = (px, py, X, Y, a, b) => {
        const d = -0.45 * a - 0.55 * b;
        if (kind === 0) return d > 0.3 ? 0.75 : d > -0.35 ? 0.45 : 0.22;
        if (kind === 1) return (X + Y) % 6 < 3 ? (d > -0.2 ? 1 : 0.75) : 0.12;
        return d > -0.3 ? 1 : 0.75;
      };
      ell(x + 1.8, y + 3, rx, ry, 0, 0, true);
      ell(x, y + 2, rx, ry, 0.3, 3);
      ell(x, y, rx, ry, 0.95, 1);
      ell(x, y, rx - 1.2, ry - 1.2, face);
      arc(x, y, rx - 2.6, ry - 2.6, Math.PI * 1.05, Math.PI * 1.45, 3, 1);
      dot(x - rx * 0.1, y - ry * 0.62, 1, 1);
    }
    magnet(21, 29, 0, 7, 7);
    magnet(25, 43, 1, 7, 7);
    let x = 43, y = 37, rx = 8, ry = 8;
    if (f < 12) {
      const u = (f / 12) * (f / 12);
      x = 55 - 12 * u; y = 10 + 27 * u - Math.sin(u * 3.14) * 3;
    } else if (f < 24) {
      const k = f - 12;
      const sq = Math.cos(k * 1.3) * Math.exp(-k * 0.28);
      rx = 8 + sq * 2.6; ry = 8 - sq * 2.6;
    } else if (f >= 38) {
      const u = ease((f - 38) / 10);
      x = 43 + 12 * u; y = 37 - 27 * u;
    }
    magnet(x, y, 2, rx, ry);
    if (f < 12 && f > 2) for (let k = 0; k < 3; k++) {
      line(x + 5 + k * 3, y - 10 + k * 4, x + 8 + k * 3, y - 13 + k * 4, 5, 0);
      line(x + 5 + k * 3, y - 10 + k * 4, x + 8 + k * 3, y - 13 + k * 4, 2, 1);
    }
    if (f >= 12 && f < 18) {
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.3, r = 10 + (f - 12);
        line(43 + Math.cos(a) * r, 37 + Math.sin(a) * r, 43 + Math.cos(a) * (r + 3), 37 + Math.sin(a) * (r + 3), 5, 0);
        line(43 + Math.cos(a) * r, 37 + Math.sin(a) * r, 43 + Math.cos(a) * (r + 3), 37 + Math.sin(a) * (r + 3), 2, 1);
      }
    }
    if (f >= 24 && f < 38 && f % 8 < 5) spark(48, 24, f % 8 < 3 ? 5 : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return board_magnets_mono;
},
function(){
const klein_bottle_mono = (() => {
  // 裏表のないクラインの壺　1bit 12fps 48コマ
  const N = 48, K = 2.16, OX = 78 - 34 * K, OY = 78 - 34.5 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  let still = null;
  function scene(f, t, ph) {
    function bez(p, u) {
      const v = 1 - u;
      return [0, 1].map((i) => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]);
    }
    // 首の道すじ: 上へ伸び、曲がって胴を突き抜け、底の口へ
    const curves = [
      [[31, 29], [31, 18], [31, 9], [43, 10]],
      [[43, 10], [57, 11], [61, 30], [50, 37]],
      [[50, 37], [42, 42], [33, 41], [31, 55]]
    ];
    const way = [];
    curves.forEach((c) => { for (let k = 0; k < 12; k++) way.push(bez(c, k / 12)); });
    way.push([31, 56]);
    const radius = (i) => (i < 24 ? 4.6 : 4.6 + Math.pow((i - 24) / 12, 3) * 6);
    function tube(from, to, fill) {
      for (let i = from; i < to; i++) seg(way[i][0], way[i][1], way[i + 1][0], way[i + 1][1], radius(i) + 0.8, radius(i + 1) + 0.8, 0);
      for (let i = from; i < to; i++) seg(way[i][0], way[i][1], way[i + 1][0], way[i + 1][1], radius(i) - 0.9, radius(i + 1) - 0.9, fill);
      for (let i = from + 1; i < to - 1; i++) {
        const r = radius(i) - 2.4;
        line(way[i][0] - r * 0.7, way[i][1] - r * 0.6, way[i + 1][0] - r * 0.7, way[i + 1][1] - r * 0.6, 2, 1);
        line(way[i][0] + r * 0.8, way[i][1] + r * 0.7, way[i + 1][0] + r * 0.8, way[i + 1][1] + r * 0.7, 1, 0.4, true);
      }
    }
    if (still) g.set(still);
    else {
    // 透明な胴
    poly([[26, 26], [36, 26], [37, 31], [45, 36], [52, 43], [53, 51], [48, 57], [39, 60], [23, 60], [14, 57], [9, 51], [10, 43], [17, 36], [25, 31]], (x, y) => {
      const d = Math.hypot((x - 31) / 22, (y - 47) / 15);
      if (d > 0.88) return x + y < 70 ? 0.72 : 0.42;
      if (d > 0.7) return 0.82;
      return 0.95;
    }, 3);
    tube(0, 24, (x, y, X, Y, u, v) => (v > 0.45 || v < -0.6 ? 0.55 : 0.88));
    // 胴の中を通る首
    tube(24, way.length - 1, (x, y, X, Y, u, v) => (v > 0.4 || v < -0.55 ? 0.35 : 0.7));
    // 突き抜ける穴と底の口
    arc(47, 38.5, 2.8, 5.8, 0, Math.PI * 2, 2, 0);
    ell(31, 57, 9.5, 3, 0.2, 2); ell(31, 56.5, 7.5, 2, 0.75); ell(31, 56.2, 5, 1, 0.15);
    line(14, 46, 17, 40, 2, 1); line(13, 48, 13, 51, 2, 1); line(18, 39, 22, 35, 2, 1); line(46, 53, 48, 49, 2, 1);
    line(28.4, 24, 28.4, 31, 2, 1);
    still = g.slice();
    }
    // 表から内へ途切れず巡る光
    const route = way.slice();
    [[31, 57], [21, 55], [16, 47], [21, 38], [28, 33], [31, 29]].forEach((p, k, a) => {
      const from = k ? a[k - 1] : way[way.length - 1];
      for (let j = 1; j <= 5; j++) route.push([from[0] + (p[0] - from[0]) * j / 5, from[1] + (p[1] - from[1]) * j / 5]);
    });
    for (let n = 0; n < 2; n++) {
      const head = Math.floor((t + n * 0.5) * route.length);
      for (let k = 8; k > 0; k -= 2) {
        const p = route[(head - k + route.length) % route.length];
        dot(p[0], p[1], 3.2 - k * 0.2, 0); dot(p[0], p[1], 1.6 - k * 0.12, 1);
      }
      const p = route[head % route.length];
      ell(p[0], p[1], 2.2, 2.2, 1, 3);
      spark(p[0], p[1], 5);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return klein_bottle_mono;
},
function(){
const park_bbq_hearth_mono = (() => {
  // 公園の共同かまど　1bit 12fps 48コマ
  const N = 48, K = 2.33, OX = 78 - 34 * K, OY = 78 - 34.5 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    // 立ちのぼる煙
    for (let k = 0; k < 6; k++) {
      const a = (t * 2 + k / 6) % 1;
      const x = 34 + (k % 2 ? 7 : -7) * (1 - a * 0.3) + Math.sin(a * 6 + k) * 5;
      const y = 30 - a * 20;
      const r = (2 + a * 4) * (a > 0.75 ? (1 - a) * 4 : 1);
      if (r > 1.2) ell(x, y, r, r * 0.85, (px, py, X, Y, p, q) => (p * 0.5 + q * 0.8 > 0.3 ? 0.5 : a < 0.5 ? 0.92 : 0.75), 2);
    }
    // 焚き口
    rect(11, 37, 46, 22, (x, y) => (y < 40 ? 0 : 0.06), 2);
    // 薪
    const log = (x, y, X, Y, u, v) => ((u * 14) % 2 < 0.35 ? 0 : v < -0.3 ? 0.65 : 0.32);
    seg(20, 53, 46, 49, 3, 3, log, 2); ell(20, 53, 2.5, 3, 0.9, 2); dot(20, 53, 1, 0);
    seg(23, 48, 47, 54, 3, 3, log, 2); ell(47, 54, 2.5, 3, 0.8, 2); dot(47, 54, 1, 0);
    // 揺れる炎
    const flames = [[24, 14, 0], [34, 20, 2], [44, 15, 4], [29, 10, 1], [39, 11, 5]];
    for (const [layer, c, o] of [[1, 1, 2], [0.66, 0.5, 0], [0.34, 1, 0]]) {
      for (const [x, h, off] of flames) {
        const hh = (h + Math.sin(ph * 5 + off) * 3) * layer;
        const sway = Math.sin(ph * 4 + off * 2) * 2.5;
        const w = 4.6 * layer;
        poly([[x - w * 0.6, 51], [x - w, 51 - hh * 0.3], [x - w * 0.3, 51 - hh * 0.5], [x + sway, 51 - hh], [x + w * 0.2, 51 - hh * 0.62], [x + w * 0.8, 51 - hh * 0.72], [x + w, 51 - hh * 0.25], [x + w * 0.6, 51]], c, o);
      }
    }
    // 石積み
    let k = 0;
    function stone(x, y, w, h) {
      const base = [0.88, 0.62, 0.42][k % 3];
      poly([[x + 1.4, y], [x + w - 1.4, y], [x + w, y + 1.6], [x + w, y + h - 1.2], [x + w - 1.2, y + h], [x + 1.2, y + h], [x, y + h - 1.4], [x, y + 1.4]], (px, py, X, Y) => {
        if (py < y + 1.1 || px < x + 1) return 1;
        if (py > y + h - 1.6 || px > x + w - 1.4) return base * 0.35;
        return hash(X >> 1, Y >> 1) > 0.88 ? base * 0.4 : base;
      }, 2);
      k++;
    }
    for (const [y, x] of [[38, 7], [46, 8]]) { stone(x, y, 11, 8); stone(68 - x - 11, y, 11, 8); }
    stone(7, 54, 14, 7); stone(21, 54, 13, 7); stone(34, 54, 14, 7); stone(48, 54, 13, 7);
    // 黒い鉄網
    for (let x = 14; x < 56; x += 5) rect(x, 31, 1.6, 7, 0.05, 1);
    rect(9, 33, 50, 2.2, (x, y) => (y < 33.7 ? 0.8 : 0.05), 2);
    rect(7, 34, 3, 4, 0.15, 2); rect(58, 34, 3, 4, 0.15, 2);
    // 火の粉
    for (let n = 0; n < 9; n++) {
      const a = (t * 3 + hash(n, 4)) % 1;
      const x = 22 + hash(n, 6) * 24 + Math.sin(a * 8 + n) * 3, y = 34 - a * 26;
      if (a < 0.8) { dot(x, y, 2.2, 0); dot(x, y, a < 0.4 ? 1.2 : 0.6, 1); if (a < 0.3) line(x, y, x, y + 1.5, 2, 1); }
    }
    if (f % 24 >= 18 && f % 24 < 22) spark(f < 24 ? 47 : 21, 26, f % 24 < 20 ? 7 : 5);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return park_bbq_hearth_mono;
},
function(){
const platform_boots_mono = (() => {
  // 超厚底ブーツ　1bit 12fps 48コマ
  const N = 48, K = 2.17, OX = 78 - 33.8 * K, OY = 78 - 34 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    function boot(x, lift, k) {
      const y = 1 - lift;
      // 黒紫の甲と筒
      poly([[x, 10 + y], [x + 15, 10 + y], [x + 15, 30 + y], [x + 17, 35 + y], [x + 23, 39 + y], [x + 25, 43 + y], [x + 25, 47 + y], [x - 1, 47 + y], [x - 1, 36 + y], [x + 1, 28 + y]], (xx, yy) => {
        if (xx < x + 2) return 0.4;
        if (xx < x + 4.5 && yy < 34 + y) return 0.72;
        if (yy > 43 + y) return 0.06;
        return xx > x + 18 ? 0.12 : 0.22;
      }, 3);
      path([[x + 17.5, 38.4 + y], [x + 22, 40.6 + y], [x + 23.6, 43.6 + y]], 2, 1);
      // 履き口
      rect(x - 1, 9 + y, 18, 4, (xx) => (xx < x + 3 ? 0.75 : xx < x + 7 ? 1 : xx > x + 13 ? 0.15 : 0.45), 2);
      // 編み上げひも
      rect(x + 8, 14 + y, 7, 22, 0.02, 1);
      for (let j = 0; j < 4; j++) {
        const yy = 15 + j * 5 + y;
        line(x + 8, yy, x + 14.5, yy + 4, 2, 1); line(x + 14.5, yy, x + 8, yy + 4, 2, 0.72);
        dot(x + 7.6, yy + 0.4, 2.2, 1); dot(x + 15, yy + 0.4, 2.2, 1);
        dot(x + 7.6, yy + 0.4, 0.7, 0); dot(x + 15, yy + 0.4, 0.7, 0);
      }
      line(x + 10, 14 + y, x + 7, 11 + y, 2, 0); line(x + 12, 14 + y, x + 15, 11 + y, 2, 0);
      // ベルト
      rect(x - 1, 33 + y, 9, 3, 0, 2); rect(x + 2, 32 + y, 4.4, 5, 0.95, 2); rect(x + 3.4, 33.8 + y, 1.6, 1.6, 0);
      // 段の厚い靴底
      rect(x - 2, 47 + y, 29, 4, (xx, yy) => (yy < 48 + y ? 0.9 : xx < x + 3 ? 0.65 : 0.4), 2);
      rect(x - 2, 51 + y, 29, 4, (xx, yy) => (yy < 52 + y ? 0.8 : xx < x + 3 ? 0.45 : 0.22), 2);
      rect(x - 2, 55 + y, 29, 5, (xx, yy) => (yy < 56 + y ? 0.6 : 0.05), 2);
      for (let xx = x; xx < x + 26; xx += 5) rect(xx, 58 + y, 2.6, 2, 0.75);
      // 鋲の飾り
      for (let j = 0; j < 5; j++) {
        const sx = x + 1.5 + j * 5.5, sy = 49 + y;
        ell(sx, sy, 1.5, 1.5, 1, 2);
        dot(sx + 0.6, sy + 0.6, 0.8, 0);
        if ((f + j * 2 + k * 12) % 24 < 3) spark(sx, sy, 5);
      }
      line(x, 14 + y, x, 25 + y, 2, 1);
    }
    const step = (p) => {
      const q = p % 24;
      return q < 8 ? ease(q / 8) * 4 : q < 12 ? 4 : q < 15 ? 4 * (1 - (q - 12) / 3) : 0;
    };
    boot(8, step(f), 0);
    boot(34, step(f + 12), 1);
    // どんと踏んだ土煙
    for (const [p, x] of [[f % 24, 8], [(f + 12) % 24, 34]]) {
      if (p >= 15 && p < 22) {
        const d = p - 15;
        for (const [ex, dir] of [[x - 1, -1], [x + 25, 1]]) {
          const px = ex + dir * d * 0.4, py = 59 - d * 0.6;
          if (d < 5) ell(px, py, 2.6 - d * 0.3, 2.2 - d * 0.25, 0.92, 2);
          dot(px + dir * 2, py - 3 - d * 0.4, 1.4, 0);
        }
      }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return platform_boots_mono;
},
function(){
const luffa_fiber_mono = (() => {
  // 乾いたへちまの繊維　1bit 12fps 48コマ
  const N = 48, K = 2.33, OX = 78 - 35.5 * K, OY = 78 - 36 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const hop = Math.max(0, Math.sin(ph * 2));
    const sq = Math.max(0, -Math.sin(ph * 2)) * 1.5;
    function net(x, y, shift) {
      const a = (x * 2 + y * 2 + Math.sin(y * 0.5) * 3 + shift + 900) % 9;
      const b = (x * 2 - y * 2 + Math.sin(x * 0.45) * 3 + 900) % 9;
      return a < 2.2 || b < 2.2;
    }
    // 長い繊維の筒
    const dy = -hop * 3;
    const ax = 13, ay = 50 + dy, bx = 45, by = 16 + dy;
    const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    const top = [], bot = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16, w = 7.5 + Math.sin(u * 2.6) * 3.5 + sq * Math.sin(u * 3.14);
      const x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
      top.push([x + uy * w, y - ux * w]); bot.push([x - uy * w, y + ux * w]);
    }
    poly(top.concat(bot.reverse()), (x, y) => {
      const v = (x - ax) * -uy + (y - ay) * ux;
      const on = net(x, y - dy, 0);
      if (v < -4) return on ? 1 : 0.55;
      if (v < 3) return on ? 0.95 : 0.3;
      return on ? 0.7 : 0.06;
    }, 3);
    for (const off of [-5, 4]) line(ax - uy * off + ux * 2, ay + ux * off + uy * 2, bx - uy * off - ux * 3, by + ux * off - uy * 3, 1, 1);
    ell(bx, by, 7.5, 7.5, 0.9, 2);
    ell(bx, by, 6, 6, (x, y) => (net(x, y - dy, 4) ? 0.85 : 0.5), 1);
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; ell(bx + Math.cos(a) * 3, by + Math.sin(a) * 3, 2, 2, 0.1, 1); dot(bx + Math.cos(a) * 3, by + Math.sin(a) * 3, 1, 1); }
    seg(ax, ay, ax - 4, ay + 4, 3, 1.4, 0.75, 2);
    line(ax - 1, ay, ax - 4, ay + 3, 1, 0);
    // 輪切り
    const cy = 47 - Math.max(0, Math.sin(ph * 2 - 1)) * 2;
    ell(46, cy + 4, 14, 10, 0.25, 3);
    rect(32.2, cy, 27.8, 4, (x, y) => (net(x, y, 3) ? 0.75 : 0.2));
    ell(46, cy, 14, 10, 1, 2);
    ell(46, cy, 12, 8.5, (x, y) => (net(x, y - cy + 47, 5) ? 0.95 : 0.45), 1);
    for (const [ox, oy] of [[-5, -2], [5, -2], [0, 4]]) {
      ell(46 + ox, cy + oy, 4, 3, 1, 1); ell(46 + ox, cy + oy + 0.5, 3, 2, 0.15);
    }
    for (const [ox, oy] of [[-6, -2], [4, -2]]) ell(46 + ox, cy + oy, 1.6, 1.3, 0, 1);
    // ころりと落ちる黒い種
    for (let k = 0; k < 3; k++) {
      const a = (t * 2 + k / 3) % 1;
      const x = 24 + k * 4 - a * 14 + k * a * 3;
      const y = a < 0.6 ? 40 + 19 * Math.pow(a / 0.6, 2) : 59 - Math.sin((a - 0.6) / 0.4 * Math.PI) * 5;
      const flip = Math.floor(a * 16) % 2;
      ell(x, y, flip ? 2.8 : 2, flip ? 2 : 2.8, 0.05, 2);
      dot(x - 0.8, y - 0.8, 1, 1);
    }
    if (f % 24 < 8) spark(18, 22, f % 24 < 4 ? 6 : 4);
    if ((f + 12) % 24 < 8) spark(56, 29, f % 24 < 16 ? 4 : 6);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return luffa_fiber_mono;
},
function(){
const bucket_wheel_excavator_mono = (() => {
  // 巨大な回転バケット掘削機　1bit 12fps 48コマ
  const N = 48, K = 2.3, OX = 78 - 33.5 * K, OY = 78 - 34.5 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const wx = 19, wy = 35;
    // 土の山
    poly([[6, 61], [9, 52], [13, 46], [18, 44], [23, 50], [27, 56], [31, 61]], (x, y, X, Y) => (hash(X >> 1, Y >> 1) > 0.78 ? 0.75 : y > 55 ? 0.18 : 0.4), 3);
    // 履帯
    rect(30, 53, 28, 8, 0.05, 3); ell(31, 57, 4, 4, 0.05, 2); ell(56, 57, 4, 4, 0.05, 2);
    for (let x = 28; x < 58; x += 4) { rect(x + (f % 4), 53.2, 2, 1.2, 1); rect(x + 3 - (f % 4), 59.6, 2, 1.2, 1); }
    for (const x of [32, 40, 48, 55]) { ell(x, 57, 2.8, 2.8, ball(0.3, 1.1), 1); dot(x + Math.cos(ph * 4) * 1.4, 57 + Math.sin(ph * 4) * 1.4, 1.2, 0); }
    // 黄色い車体と塔
    rect(34, 45, 26, 8, (x, y) => (y < 47 ? 1 : y > 50.6 ? 0.55 : 0.82), 3);
    seg(42, 45, 46, 12, 1.7, 1.4, 0.9, 2); seg(53, 45, 46, 12, 1.7, 1.4, 0.65, 2);
    for (const [a, b, c, d] of [[43, 37, 51, 33], [44, 27, 50, 33], [44, 27, 48, 22]]) { line(a, b, c, d, 4, 0); line(a, b, c, d, 2, 1); }
    line(46, 12, 20, 33, 2, 0); line(46, 12, 32, 34, 1, 0); line(46, 13, 59, 42, 2, 0);
    rect(48, 34, 13, 11, (x, y) => (y < 36 ? 1 : x > 57.5 ? 0.45 : 0.78), 3);
    rect(50, 37, 8, 5, 0.12, 1); line(50.6, 40.6, 53.4, 37.8, 2, 1);
    for (let k = 0; k < 4; k++) rect(50 + k * 2, 43, 1, 1.4, 0);
    // 腕と土が流れる帯
    seg(wx, wy, 44, 42, 2.8, 3.6, (x, y, X, Y, u, v) => (v < -0.3 ? 1 : v > 0.45 ? 0.4 : (u * 9) % 1 < 0.18 ? 0 : 0.78), 3);
    seg(22, 39, 45, 49, 1.9, 1.9, 0.08, 2);
    for (let k = 0; k < 4; k++) {
      const u = (k / 4 + t * 4) % 1;
      const x = 23 + 21 * u, y = 37.5 + 9.7 * u;
      ell(x, y, 2.6, 1.9, ball(0.2, 0.85), 2);
    }
    // 回る大車輪と刃付き桶
    const rot = -t * Math.PI * 2;
    for (let k = 0; k < 8; k++) {
      const a = rot + k * Math.PI / 4;
      const c = Math.cos(a), s = Math.sin(a);
      const P = (r, v) => [wx + c * r - s * v, wy + s * r + c * v];
      poly([P(9, -2), P(13.5, -4), P(14.5, 1), P(10, 3.5)], c * -0.5 + s * -0.8 > 0 ? 0.92 : 0.55, 2);
      poly([P(13.5, -4), P(12, -7.5), P(11.5, -3.5)], 1, 2);
      if (Math.sin(a) < 0.3 && Math.cos(a) < 0.5) { const d = P(11.5, -1); ell(d[0], d[1], 2, 2, 0.25, 1); }
    }
    ell(wx, wy, 10, 10, ball(0.4, 1.2), 3); ell(wx, wy, 7.4, 7.4, 0.12);
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI / 2;
      line(wx, wy, wx + Math.cos(a) * 8, wy + Math.sin(a) * 8, 4, 1);
    }
    ell(wx, wy, 3, 3, ball(0.2, 1), 2); dot(wx, wy, 1.2, 0);
    // 削れる土
    for (let k = 0; k < 10; k++) {
      const a = (t * 4 + hash(k, 2)) % 1;
      const x = 13 - a * 7 + hash(k, 3) * 10, y = 46 - Math.sin(a * 3.14) * 7 + a * 8;
      dot(x, y, k % 3 === 0 ? 2.6 : 1.8, 0); if (k % 2) dot(x - 0.3, y - 0.3, 0.8, 1);
    }
    // 回転灯
    const blink = f % 12 < 6;
    rect(44, 9, 5, 3, blink ? 1 : 0.3, 2);
    if (blink) for (const [a, b, c, d] of [[43.6, 8, 42, 6.8], [46.5, 7.6, 46.5, 6], [49.4, 8, 51, 6.8]]) { line(a, b, c, d, 4, 0); line(a, b, c, d, 2, 1); }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return bucket_wheel_excavator_mono;
}
]);
