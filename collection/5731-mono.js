window.pixelBatch("5731-mono",[
function(){
const survey_total_station_mono = (() => {
  // 測量用の光波測距儀　1bit 12fps 48コマ
  const N = 48, K = 2.23, OX = 78 - 34 * K, OY = 78 - 35 * K;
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
    const tilt = -0.12 + 0.4 * Math.sin(ph);
    const yaw = Math.cos(ph * 2);
    const px = 29, py = 24;
    // 木の三脚
    const wood = (x, y, X, Y, u, v) => (v < -0.3 ? 0.35 : v > 0.35 ? 0.92 : 0.65);
    seg(28, 41, 29, 57, 1.9, 1.5, 0.3, 2);
    seg(26, 40, 13, 61, 2.3, 1.7, wood, 2);
    seg(32, 40, 45, 61, 2.3, 1.7, wood, 2);
    line(24, 44, 15, 59, 1, 0); line(34, 44, 43, 59, 1, 0);
    seg(18, 53, 15, 58, 1.3, 1.3, 1, 2); seg(40, 53, 43, 58, 1.3, 1.3, 0.8, 2);
    rect(20, 38, 19, 5, (x) => { const u = (x - 20) / 19; return u < 0.2 ? 0.55 : u < 0.45 ? 1 : u < 0.75 ? 0.6 : 0.3; }, 2);
    // 黄色い本体
    const body = (x, y) => (x < 20 ? 1 : x > 37.5 ? 0.45 : y > 35 ? 0.5 : 0.78);
    poly([[18, 17], [23, 15], [23, 32], [35, 32], [35, 15], [40, 17], [41, 35], [38, 38], [20, 38], [17, 35]], body, 3);
    rect(19, 14, 4, 2, 0.9, 2); rect(36, 14, 4, 2, 0.5, 2);
    // 表示画面と操作キー
    rect(23, 33.6, 12, 4.4, 0, 1);
    rect(24, 34.4, 7, 2.8, 0.9);
    line(25, 35.2, 29, 35.2, 1, 0); line(25, 36.4, 27.5, 36.4, 1, 0);
    dot(32.8, 34.8, 1, 1); dot(32.8, 36.6, 1, 1);
    // 回転する望遠筒
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const half = 8 + 4 * Math.abs(yaw);
    const dir = yaw >= -0.3 ? 1 : -1;
    const R = (u, v) => [px + (u * cs - v * sn) * dir, py + u * sn + v * cs];
    poly([R(-half + 2, -5), R(half - 3, -5), R(half - 3, -6), R(half + 1, -6), R(half + 1, 6), R(half - 3, 6), R(half - 3, 5), R(-half + 2, 5)], (x, y) => {
      const v = -(x - px) * dir * sn + (y - py) * cs;
      const u = (x - px) * dir * cs + (y - py) * sn;
      if (u > half - 3) return v < -2 ? 0.45 : 0.08;
      if (u > half - 4) return 0;
      return v < -3 ? 1 : v < -0.5 ? 0.88 : v < 3 ? 0.66 : 0.3;
    }, 3);
    const a = R(-half, 0), b = R(-half + 2, 0);
    seg(a[0], a[1], b[0], b[1], 2.6, 2.6, 0.15, 2);
    const lens = R(half + 1, 0);
    ell(lens[0] - dir, lens[1], 1.9, 3.6, ball(0.2, 1), 2);
    ell(px, py, 2.8, 2.8, ball(0.1, 0.9), 2);
    dot(px, py, 1.2, 0);
    // 飛ぶ光と返る点
    const ux = cs * dir, uy = sn;
    const len = Math.min(26, dir > 0 ? (61 - lens[0]) / cs : (lens[0] - 7) / cs);
    for (let k = 2; k < len - 1; k++) {
      const on = (k - f * 2 + 960) % 8;
      if (on < 4) { dot(lens[0] + ux * k, lens[1] + uy * k, 2.2, 0); }
    }
    for (let k = 2; k < len - 1; k++) {
      const on = (k - f * 2 + 960) % 8;
      if (on < 4) dot(lens[0] + ux * k, lens[1] + uy * k, 0.8, 1);
    }
    const ex = lens[0] + ux * len, ey = lens[1] + uy * len;
    spark(ex, ey, f % 8 < 4 ? 6 : 4);
    const u = (t * 3) % 1;
    const rx = ex + (lens[0] - ex) * u, ry = ey + (lens[1] - ey) * u;
    dot(rx, ry - 2.6, 3, 0); dot(rx, ry - 2.6, 1.5, 1);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return survey_total_station_mono;
},
function(){
const frozen_pond_rink_mono = (() => {
  // 凍った池の冬景色　1bit 12fps 48コマ
  const N = 48, K = 2.3, OX = 78 - 34 * K, OY = 78 - 34.5 * K;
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
    // 暮れの空と雪原
    poly([[6, 14], [12, 8], [56, 8], [62, 14], [62, 55], [56, 61], [12, 61], [6, 55]], (x, y) => {
      if (y < 17) return 0.12;
      if (y < 23) return 0.24;
      if (y < 28) return 0.42;
      return y > 57 ? 0.7 : 0.9;
    }, 3);
    for (let k = 0; k < 10; k++) if ((f + k * 5) % 24 < 16) dot(9 + hash(k, 1) * 50, 10 + hash(k, 2) * 9, 0.8, 1);
    ell(16, 34, 16, 7, (x, y, X, Y, a, b) => (b < -0.7 ? 1 : b < 0 ? 0.92 : 0.8), 0, true);
    ell(54, 34, 17, 8, (x, y, X, Y, a, b) => (b < -0.7 ? 1 : b < 0 ? 0.92 : 0.8), 0, true);
    // 雪の積もった木立
    function tree(x, y, h) {
      rect(x - 1, y - 2, 2, 4, 0, 1);
      for (let i = 2; i >= 0; i--) {
        const top = y - h + i * h * 0.25, bot = top + h * 0.45, w = 3 + i * 1.6;
        poly([[x, top], [x + w + 0.5, bot], [x - w - 0.5, bot]], (xx) => (xx < x ? 0.3 : 0.08), 2);
        path([[x - w + 0.6, bot - 1], [x, top + 0.6], [x + 2, top + 3]], 2, 1);
      }
    }
    tree(30, 29, 11); tree(43, 30, 12); tree(20, 31, 14); tree(52, 33, 18); tree(13, 37, 19);
    // 氷面
    ell(34, 47, 24, 11.5, 0.2, 2);
    ell(34, 48, 22, 10, (x, y, X, Y, a, b) => (b < -0.55 ? 0.42 : a * a + b * b < 0.45 ? 0.68 : 0.55));
    line(18, 44, 27, 41, 2, 1); line(21, 46, 25, 44.4, 1, 1); line(43, 54, 51, 50, 2, 1); line(46, 55, 50, 53, 1, 1);
    // 滑った跡
    for (let k = 0; k < 90; k++) {
      const a = k / 90 * Math.PI * 2;
      const x = 34 + 17 * Math.sin(a), y = 48 + 7 * Math.sin(a * 2) * 0.8 + 1;
      const d = (k - f * 90 / 48 + 180) % 90;
      if (d > 72) { dot(x, y, 1.8, 0); } else if (d > 40) dot(x, y, 0.8, 0.1); else if (k % 2) dot(x, y, 0.6, 0.15);
    }
    for (let k = 0; k < 90; k++) {
      const a = k / 90 * Math.PI * 2;
      const d = (k - f * 90 / 48 + 180) % 90;
      if (d > 72) dot(34 + 17 * Math.sin(a), 49 + 5.6 * Math.sin(a * 2), 0.8, 1);
    }
    const a = t * Math.PI * 2;
    spark(34 + 17 * Math.sin(a), 49 + 5.6 * Math.sin(a * 2), 4);
    // にじむ灯り
    for (const [lx, ly, ph0] of [[10.5, 43, 0], [56.5, 41, 2]]) {
      const big = Math.sin(ph * 3 + ph0) > 0;
      const rr = big ? 7 : 5.8;
      ell(lx, ly, rr, rr, (x, y, X, Y) => {
        const d = Math.hypot(x - lx, y - ly);
        if (d > rr - 1.6) return (X + Y) % 4 === 0 && X % 2 === 0 ? 1 : null;
        return (X + Y) % 2 === 0 ? 1 : null;
      }, 0, true);
      rect(lx - 1, ly + 3, 2, 10, 0, 1);
      rect(lx - 2.5, ly - 2.2, 5, 5.2, 0.8, 2); rect(lx - 1.2, ly - 1, 2.6, 3, 1);
      rect(lx - 3.5, ly - 4, 7, 2, 0.05, 1);
    }
    // 舞う粉雪
    for (let k = 0; k < 22; k++) {
      const fall = (t + hash(k, 7)) % 1;
      const x = 9 + hash(k, 3) * 49 + Math.sin(ph * 2 + k) * 1.8, y = 10 + fall * 48;
      if (k % 4 === 0) { dot(x, y, 2.6, 0); dot(x, y, 1.3, 1); }
      else { dot(x, y, 1.6, 0); dot(x, y, 0.8, 1); }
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
return frozen_pond_rink_mono;
},
function(){
const lava_tube_mono = (() => {
  // 溶岩が抜けた洞道　1bit 12fps 48コマ
  const N = 48, K = 2.33, OX = 78 - 34 * K, OY = 78 - 35 * K;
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
    const rim = [[7, 40], [8, 26], [15, 15], [26, 8], [40, 7], [52, 13], [60, 25], [61, 42], [59, 58], [48, 61], [20, 61], [9, 56]];
    if (still) g.set(still);
    else {
    // 黒い丸岩の外壁
    poly(rim, (x, y, X, Y) => {
      const v = (x - 34) * 0.5 + (y - 34) * 0.8;
      if (hash(X >> 2, Y >> 2) > 0.8) return v < 0 ? 0.75 : 0.35;
      return v < -16 ? 0.55 : v < 6 ? 0.3 : 0.12;
    }, 3);
    // 奥へ続く筋の輪
    const rings = [[34, 37, 22, 23, 0.06], [34, 36, 19, 20, 0.22], [35, 35, 15.5, 17, 0.14], [35, 34, 12.5, 14, 0.07], [36, 33, 9, 10.5, 0]];
    for (const [cx, cy, rx, ry, c] of rings) {
      ell(cx, cy, rx, ry, c);
      arc(cx, cy, rx, ry, Math.PI, Math.PI * 1.95, 2, c === 0 ? 0.3 : 0.75);
      arc(cx, cy, rx, ry, 0, Math.PI * 0.95, 1, 0.55);
      arc(cx, cy, rx - 1.4, ry - 1.4, Math.PI * 0.75, Math.PI * 1.3, 1, 0.5, true);
    }
    // 床
    poly([[13, 53], [24, 47], [33, 45], [45, 48], [55, 54], [52, 59], [18, 59]], (x, y, X, Y) => y < 49 ? 0.45 : hash(X >> 1, Y >> 1) > 0.85 ? 0.7 : 0.28);
    // 天窓
    ell(39, 14, 7, 4, 0.85, 2); ell(40, 14, 4.4, 2.4, 1);
    still = g.slice();
    }
    // 落ちる光の柱
    const beam = [[34, 15], [45, 15], [40, 55], [20, 55]];
    poly(beam, (x, y, X, Y) => {
      if (y < 17.6) return null;
      const mid = 39.5 - (y - 15) * 0.36;
      const w = 2 + (y - 15) * 0.1;
      const d = Math.abs(x - mid) / w;
      if (d < 0.8) return (X + Y + (f >> 3)) % 2 ? 1 : null;
      return (X + 2 * Y + (f >> 3) * 2) % 4 === 0 ? 1 : null;
    });
    ell(30, 54, 11, 3.5, (x, y, X, Y, a, b) => (a * a + b * b < 0.45 ? 1 : 0.72));
    // 岩と苔
    ell(16, 55, 7, 5, ball(0.05, 0.75), 2); ell(52, 56, 8, 5, ball(0.05, 0.7), 2);
    for (const [x, y, w] of [[16, 51, 6], [51, 52, 7], [14, 22, 5], [55, 28, 4], [28, 11, 4]]) {
      for (let k = 0; k < 14; k++) {
        const dx = (hash(x, k) - 0.5) * w * 2, dy = (hash(k, y) - 0.5) * 3.6;
        dot(x + dx, y + dy, 2, 0); dot(x + dx - 0.2, y + dy - 0.3, 1, dy < 0.5 ? 1 : 0.6);
      }
    }
    // しずく
    for (const [x, y0, y1, off] of [[21, 17, 50, 0], [50, 20, 49, 0.5]]) {
      const a = (t * 2 + off) % 1;
      if (a < 0.75) {
        const y = y0 + (y1 - y0) * (a / 0.75) * (a / 0.75);
        seg(x, y - 2, x, y, 0.4, 1.2, 1, 2);
      } else {
        for (const d of [-1, 1]) { dot(x + d * 2.2, y1, 2, 0); dot(x + d * 2.2, y1, 1, 1); dot(x + d, y1 - 1.3, 1.6, 0); dot(x + d, y1 - 1.3, 0.7, 1); }
      }
    }
    for (let k = 0; k < 7; k++) {
      const a = (t + k / 7) % 1;
      const y = 19 + a * 32;
      const x = 39.5 - (y - 15) * 0.36 + Math.sin(k * 5 + ph) * 3;
      dot(x, y, 1.8, 0); dot(x, y, 0.8, 1);
    }
    if (f % 24 < 8) spark(48, 53, f % 24 < 4 ? 5 : 3);
    if ((f + 12) % 24 < 8) spark(15, 24, 5);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return lava_tube_mono;
},
function(){
const cuckoo_clock_mono = (() => {
  // からくり鳩時計　1bit 12fps 48コマ
  const N = 48, K = 2.33, OX = 78 - 34 * K, OY = 78 - 33.5 * K;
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
    const sw = Math.sin(ph * 4);
    const openA = ease((f - 8) / 4) * (1 - ease((f - 34) / 4));
    const bird = ease((f - 11) / 5) * (1 - ease((f - 30) / 5));
    // 松ぼっくりの重りと振り子
    const bx = 34 + sw * 9, by = 55 - Math.abs(sw) * 2;
    for (const [x, len] of [[23, 50 + Math.round(Math.sin(ph) * 2)], [45, 53 - Math.round(Math.sin(ph) * 2)]]) {
      for (let y = 42; y < len - 4; y += 2.2) { dot(x, y, 2, 0); dot(x, y, 0.8, 1); }
      ell(x, len + 1, 3.8, 6.2, 0.2, 2);
      for (let j = -3; j <= 4; j += 2.4) {
        const w = 3.2 * Math.sqrt(Math.max(0, 1 - (j / 6.2) * (j / 6.2)));
        for (let i = -w; i <= w; i += 2.4) arc(x + i + (j % 4.8 ? 1 : 0), len + j, 1.4, 1.5, 0.2, 2.9, 1, 0.9, true);
      }
    }
    seg(34, 40, bx, by, 0.9, 0.9, 0.55, 2);
    ell(bx, by, 5, 5, ball(0.3, 1.15), 3);
    arc(bx, by, 2.4, 2.4, 0, Math.PI * 2, 1, 0);
    // 木の家
    rect(19, 20, 31, 22, (x, y) => (x % 6 < 0.7 ? 0 : x < 26 ? 0.55 : 0.32), 3);
    rect(16, 41, 37, 4, 0.6, 2); line(17, 41.6, 52, 41.6, 2, 1); line(17, 44.2, 52, 44.2, 1, 0);
    // 文字盤
    ell(34, 33, 8, 8, ball(0.1, 0.8), 3); ell(34, 33, 6.4, 6.4, 1, 1);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; dot(34 + Math.cos(a) * 5, 33 + Math.sin(a) * 5, k % 3 ? 0.6 : 1.2, 0); }
    line(34, 33, 34 + Math.sin(ph) * 4.4, 33 - Math.cos(ph) * 4.4, 1, 0);
    line(34, 33, 36.8, 31.2, 2, 0); dot(34, 33, 1.6, 0);
    // 屋根
    poly([[34, 12], [50, 23], [18, 23]], (x) => (x % 4 < 0.7 ? 0.05 : 0.45), 0);
    poly([[34, 6], [56, 23], [53, 26], [34, 12], [15, 26], [12, 23]], (x, y) => {
      if ((x + y * 2) % 5 < 1) return 0;
      return x < 34 ? 0.82 : 0.55;
    }, 3);
    // 扉
    rect(28, 14, 13, 11, 0.02, 2);
    const half = Math.round(6 * (1 - openA));
    if (openA < 0.95) {
      const w = Math.max(1, half);
      rect(28, 14, w, 11, 0.85, 1); rect(41 - w, 14, w, 11, 0.65, 1);
      if (half > 3) { dot(32, 19.5, 1.2, 0); dot(36.6, 19.5, 1.2, 0); }
    } else { rect(25, 14, 3, 11, 0.85, 2); rect(41, 14, 3, 11, 0.65, 2); }
    // 飛び出す小鳥
    if (bird > 0.05) {
      const y = 22 - bird * 3, x = 34 - bird, r = 2 + bird * 3;
      ell(x + 1, y, r, r * 0.85, ball(0.55, 1.2), 3);
      ell(x - 1, y - 2 - bird, r * 0.7, r * 0.7, ball(0.6, 1.2), 2);
      if (bird > 0.7) {
        const sing = f % 6 < 3;
        poly([[x - 4, y - 5.4], [x - 9, y - 4.4 - (sing ? 1 : 0)], [x - 4, y - 3]], 0.3, 2);
        if (sing) poly([[x - 4, y - 2.6], [x - 8, y - 1.6], [x - 4, y - 1.4]], 0.5, 2);
        dot(x - 2, y - 4.4, 1.8, 0); dot(x - 2.4, y - 4.8, 0.5, 1);
        poly([[x + 1, y - 1], [x + 7, y - 3 - (sing ? 2 : 0)], [x + 4, y + 2]], 0.35, 2);
      }
      if (bird > 0.9 && f % 8 < 5) {
        const n = (f % 8) >> 1;
        for (const d of [-1, 1]) {
          for (const [x0, y0, x1, y1] of [[11 + n, 15, 14 + n, 13], [11 + n, 19, 15 + n, 19]]) {
            line(34 + d * x0, y0, 34 + d * x1, y1, 4, 0); line(34 + d * x0, y0, 34 + d * x1, y1, 2, 1);
          }
        }
      }
    }
    // 木の葉の彫り
    function leaf(x, y, a) {
      const c = Math.cos(a), s = Math.sin(a);
      poly([[x, y], [x + c * 4 - s * 3, y + s * 4 + c * 3], [x + c * 9, y + s * 9], [x + c * 4 + s * 3, y + s * 4 - c * 3]], (xx, yy) => ((xx - x) * -s + (yy - y) * c < 0 ? 0.88 : 0.42), 2);
      line(x, y, x + c * 7, y + s * 7, 1, 0);
    }
    leaf(19, 27, 2.7); leaf(19, 37, 2.5); leaf(49, 27, 0.45); leaf(49, 37, 0.65);
    leaf(34, 11, -2.65); leaf(34, 11, -0.5);
    ell(34, 10, 2.6, 2.6, ball(0.3, 1.2), 2);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return cuckoo_clock_mono;
},
function(){
const vuvuzela_mono = (() => {
  // 応援のブブゼラ　1bit 12fps 48コマ
  const N = 48, K = 2.17, OX = 78 - 35 * K, OY = 78 - 34.5 * K;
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
    const jit = f % 2 ? 1 : 0;
    const x0 = 9, y0 = 56, x1 = 41 + jit * 0.7, y1 = 27 + jit;
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux;
    const P = (u, v) => [x0 + ux * u + nx * v, y0 + uy * u + ny * v];
    const width = (u) => 2.3 + u / L * 2 + Math.pow(Math.max(0, (u - L * 0.7) / (L * 0.3)), 2.2) * 6.5;
    const top = [], bot = [];
    for (let k = 0; k <= 20; k++) {
      const u = L * k / 20;
      top.push(P(u, -width(u))); bot.push(P(u, width(u)));
    }
    // 長いラッパの胴
    poly(top.concat(bot.reverse()), (x, y) => {
      const u = (x - x0) * ux + (y - y0) * uy, v = (x - x0) * nx + (y - y0) * ny;
      const q = v / width(u);
      return q < -0.62 ? 0.78 : q < -0.28 ? 1 : q < 0.2 ? 0.82 : q < 0.6 ? 0.58 : 0.3;
    }, 3);
    for (const u of [9, 24]) {
      const a = P(u, -width(u) + 0.3), b = P(u, width(u) - 0.3);
      line(a[0], a[1], b[0], b[1], 2, 0);
      const c = P(u + 1.3, -width(u) + 0.6), d = P(u + 1.3, width(u) - 0.6);
      line(c[0], c[1], d[0], d[1], 1, 1);
    }
    // ベル口
    const rimW = width(L);
    const c = P(L, 0);
    const pts = [], inner = [];
    for (let k = 0; k < 24; k++) {
      const a = k * Math.PI / 12;
      pts.push([c[0] + nx * Math.cos(a) * rimW + ux * Math.sin(a) * 3.8, c[1] + ny * Math.cos(a) * rimW + uy * Math.sin(a) * 3.8]);
      inner.push([c[0] + nx * Math.cos(a) * (rimW - 2.2) + ux * Math.sin(a) * 2, c[1] + ny * Math.cos(a) * (rimW - 2.2) + uy * Math.sin(a) * 2]);
    }
    poly(pts, (x, y) => (y < c[1] ? 1 : 0.7), 3);
    poly(inner, (x, y) => ((x - c[0]) * nx + (y - c[1]) * ny < 0 ? 0.06 : 0.3), 1);
    // 吹き口
    const a = P(-1, 0), b = P(3, 0), e = P(-2, 0);
    seg(a[0], a[1], b[0], b[1], 2.7, 2.7, 0.75, 2);
    seg(e[0], e[1], a[0], a[1], 3.4, 3.4, 0.35, 2);
    const d = P(0.4, -1.4); dot(d[0], d[1], 1.5, 1);
    // 連続で飛び出す音の輪
    const dir = Math.atan2(uy, ux);
    for (let k = 0; k < 3; k++) {
      const q = (t * 4 + k / 3) % 1;
      const r = 7.5 + q * 17;
      const span = 0.85 - q * 0.25;
      arc(c[0], c[1], r, r, dir - span, dir + span, q < 0.4 ? 7 : q < 0.75 ? 6 : 4, 0);
      arc(c[0], c[1], r, r, dir - span + 0.04, dir + span - 0.04, q < 0.4 ? 3 : q < 0.75 ? 2 : 1, 1);
    }
    // 音符
    for (let k = 0; k < 2; k++) {
      const q = (t * 2 + k * 0.5) % 1;
      const x = 14 + k * 30 + Math.sin(q * 7) * 2, y = k ? 58 - q * 10 : 34 - q * 20;
      ell(x, y, 2, 1.6, 0.05, 2);
      line(x + 1.5, y, x + 1.5, y - 6, 2, 0);
      path([[x + 1.5, y - 6], [x + 4, y - 4.6], [x + 4.3, y - 2.6]], 2, 0);
      dot(x - 0.6, y - 0.5, 0.6, 1);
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
return vuvuzela_mono;
},
function(){
const expressive_brows_mono = (() => {
  // 表情ゆたかな眉毛　1bit 12fps 48コマ
  const N = 48, K = 2.27, OX = 78 - 34 * K, OY = 78 - 35.5 * K;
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
    // 表情: 0=驚き 1=怒り 2=困り（各16コマ）
    const poses = [{ in: 24, out: 25, mid: 20, gap: 5 }, { in: 32, out: 21, mid: 26, gap: 2 }, { in: 22, out: 31, mid: 25, gap: 4 }];
    const g2 = (f + 4) % 48;
    const i = Math.floor(g2 / 16), u = ease((g2 % 16) / 4);
    const a = poses[(i + 2) % 3], b = poses[i];
    const m = (k) => a[k] + (b[k] - a[k]) * u;
    const bounce = g2 % 16 < 4 ? 0 : Math.round(Math.sin(f * Math.PI / 4) * 0.6);
    // 耳と顔
    const skin = (x, y, X, Y, p, q) => { const d = -0.5 * p - 0.6 * q + 0.7 * Math.sqrt(Math.max(0, 1 - p * p - q * q)); return d > 0.1 ? 1 : d > -0.3 ? 0.84 : 0.66; };
    ell(10.5, 39, 3.5, 5, 0.8, 3); ell(57.5, 39, 3.5, 5, 0.66, 3);
    arc(10.5, 39, 1.5, 2.6, 1.6, 4.6, 1, 0); arc(57.5, 39, 1.5, 2.6, -1.5, 1.5, 1, 0);
    ell(34, 37, 24, 24, skin, 3);
    // 髪
    poly([[11, 30], [13, 19], [22, 12], [34, 10], [48, 13], [55, 20], [57, 30], [51, 17], [42, 13], [34, 13], [24, 13], [17, 17]], (x, y) => ((x + y) % 5 < 0.9 ? 0.7 : 0.05), 2);
    const inY = m('in'), outY = m('out'), midY = m('mid'), gap = m('gap');
    // 目
    const blink = g2 % 16 === 10;
    for (const d of [-1, 1]) {
      const ex = 34 + d * 11;
      if (blink) arc(ex, 39.5, 3.4, 2, 0.3, 2.84, 3, 0);
      else {
        const big = i === 0 ? u : 0;
        ell(ex, 41, 3.4 + big, 3.6 + big, 1, 2);
        ell(ex - d * (i === 1 ? 1 : 0), 41 + (i === 2 ? 1 : 0), 2, 2.5, 0);
        dot(ex - 0.9, 40, 1.3, 1);
      }
      ell(34 + d * 16, 48, 3.6, 2, (x, y, X, Y) => ((X + Y) % 3 === 0 ? 0 : null), 0, true);
    }
    path([[33, 46], [34.6, 47.2], [33, 47.6]], 2, 0);
    // 口
    if (i === 0) { ell(34, 53, 3.5, 3 * u + 1.5, 0, 1); ell(34, 54.6, 2, 1.1, 0.7); }
    else if (i === 1) {
      poly([[28, 54], [31, 50.5], [37, 50.5], [40, 54], [37, 53], [31, 53]], 0, 1);
      line(31, 51.8, 37, 51.8, 2, 1);
    } else {
      const wave = [];
      for (let x = 28; x <= 40; x++) wave.push([x, 52.4 + Math.sin(x * 0.9) * 1.2]);
      path(wave, 4, 0);
    }
    // 太い眉
    for (const d of [-1, 1]) {
      const X = (v) => 34 + d * v;
      const iy = inY + bounce, oy = outY + bounce, my = midY + bounce;
      seg(X(gap), iy + 1, X(gap + 7), my + 1, 2.9, 3.2, 0, 3);
      seg(X(gap + 7), my + 1, X(gap + 18), oy + 1, 3.2, 1.4, 0, 2);
      seg(X(gap), iy + 1, X(gap + 7), my + 1, 2.5, 2.8, 0);
      path([[X(gap + 0.5), iy - 0.4], [X(gap + 7), my - 0.6], [X(gap + 14), (my + oy) / 2 - 0.3]], 1, 1);
      for (let k = 2; k < 14; k += 2.6) {
        const yy = k < 7 ? iy + (my - iy) * k / 7 : my + (oy - my) * (k - 7) / 11;
        line(X(gap + k), yy + 2, X(gap + k + 1.4), yy + 0.8, 1, 0.45);
      }
    }
    // 怒りマーク
    if (i === 1 && u > 0.6) {
      for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const pts = [[55 + p * 4, 12 + q * 1], [55 + p * 1.2, 12 + q * 1.2], [55 + p * 1, 12 + q * 4]];
        path(pts, 6, 0); path(pts, 2, 1);
      }
    }
    // 飛ぶ小さな汗
    const k = (f % 16) / 16;
    for (const d of [-1, 1]) {
      const x = 34 + d * (20 + k * 8), y = 20 - Math.sin(k * 3.14) * 9 + k * 8;
      if (k < 0.85) {
        poly([[x, y - 3.6], [x + 2.2, y], [x - 2.2, y]], 0.85, 2);
        ell(x, y + 0.3, 2.3, 2, ball(0.4, 1.2), 2);
        ell(x, y - 0.3, 1.2, 1.4, 0.9);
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
return expressive_brows_mono;
},
function(){
const hide_and_seek_mono = (() => {
  // 木陰のかくれんぼ　1bit 12fps 48コマ
  const N = 48, K = 2.33, OX = 78 - 34 * K, OY = 78 - 35 * K;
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
    const counting = f < 26;
    const look = f < 28 ? 0 : f < 36 ? -1 : f < 44 ? 1 : 0;
    const peek = Math.sin(ph * 3);
    // 地面
    ell(33, 58, 26.5, 4, (x, y, X, Y) => (hash(X >> 1, Y >> 1) > 0.75 ? 0.15 : 0.6), 2);
    // ちらりと見える頭の先
    ell(55 + peek, 28, 6.5, 7, ball(0.6, 1.15), 3);
    ell(54 + peek, 22.5, 7.5, 4.2, ball(0, 0.5), 2);
    poly([[56 + peek, 19], [60 + peek, 15], [59 + peek, 21]], 0.1, 2);
    ell(58 + peek, 28, 1.3, 1.8, 0); dot(57.6 + peek, 27.3, 0.6, 1);
    // 太い幹
    poly([[37, 14], [53, 14], [52, 42], [55, 54], [59, 59], [50, 58], [45, 61], [40, 57], [33, 59], [37, 52], [38, 40]], (x, y) => {
      const s = Math.sin(y * 0.35) * 0.9;
      if (Math.abs(x + s - 41.5) < 0.6 && y % 9 < 6) return 0;
      if (Math.abs(x + s - 48) < 0.6 && (y + 4) % 9 < 6) return 0;
      if (Math.abs(x - s - 44.5) < 0.5 && y % 11 < 4) return 0;
      return x < 41 ? 0.75 : x < 49 ? 0.45 : 0.22;
    }, 3);
    ell(46, 36, 2.4, 3.2, 0.05, 1); arc(46, 36, 3.6, 4.6, 1.8, 4.4, 1, 0.9);
    // 葉
    const s = Math.sin(ph) * 0.8;
    for (const [x, y, r] of [[31, 14, 8], [54, 13, 6], [41, 13, 9], [51, 13, 8], [46, 17, 8]]) ell(x + s, y, r, r * 0.75, ball(0.1, 0.8), 2);
    for (let k = 0; k < 30; k++) {
      const x = 27 + hash(k, 1) * 31 + s, y = 8 + hash(k, 2) * 11;
      arc(x, y, 1.6, 1.3, 0.2, 2.6, 1, k % 3 ? 1 : 0, true);
    }
    // くつ
    for (const [x, d] of [[53, 0], [58, 1]]) {
      const up = d && f % 24 < 6 ? 1 : 0;
      rect(x - 2, 50, 3, 6, 0.3, 2);
      ell(x - 0.5, 56 - up, 3.8, 2.8, ball(0.05, 0.7), 2); line(x - 3.4, 57.8 - up, x + 2.4, 57.8 - up, 2, 1);
    }
    // 鬼
    const hop = !counting && f % 8 < 4 ? 1 : 0;
    rect(13, 49, 4, 9, 0.25, 2); rect(20, 49, 4, 9, 0.25, 2);
    ell(14.5, 58, 3.5, 2.2, ball(0, 0.55), 2); ell(22.5, 58, 3.5, 2.2, ball(0, 0.55), 2);
    poly([[13, 38 - hop], [24, 38 - hop], [27, 51], [10, 51]], (x, y) => (y % 4 < 1.2 ? 0.45 : x < 15 ? 1 : x < 23 ? 0.88 : 0.66), 3);
    rect(11.5, 46, 14.5, 2, 0.15, 1);
    const hx = 18 + look, hy = 30 - hop + (counting ? 2 : 0);
    ell(hx, hy, 9.5, 9, ball(0.65, 1.15), 3);
    poly([[hx - 10, hy - 1], [hx - 8, hy - 8], [hx, hy - 11], [hx + 8, hy - 8], [hx + 10, hy], [hx + 6, hy - 4], [hx + 2, hy - 3], [hx - 3, hy - 5], [hx - 7, hy - 2]], (x, y) => ((x * 2 + y) % 5 < 1 ? 0.6 : 0.08), 2);
    if (counting) {
      seg(11, 43, 14, hy + 3, 2.1, 2.1, 0.8, 2); seg(26, 43, 23, hy + 3, 2.1, 2.1, 0.6, 2);
      for (const d of [-1, 1]) {
        ell(hx + d * 4.5, hy + 1, 3.8, 4, 0.92, 2);
        for (const k of [-1.3, 0.3, 1.9]) line(hx + d * 4.5 + k - 0.3, hy - 2.4, hx + d * 4.5 + k - 0.3, hy + 0.2, 1, 0);
      }
      line(hx - 1.4, hy + 6, hx + 1.4, hy + 6, 2, 0);
      const n = Math.floor(f / 8) + 1;
      for (let k = 0; k < n && k < 3; k++) {
        const x = 10 + k * 8, y = 13 - (f % 8 < 3 && k === n - 1 ? 2 : 0);
        ell(x, y, 3.2, 3.2, ball(0.7, 1.2), 3);
        for (let j = 0; j <= k; j++) dot(x - k * 0.9 + j * 1.8, y, 1, 0);
      }
    } else {
      seg(12, 41 - hop, 8, 46, 2.1, 2.1, 0.8, 2); seg(25, 41 - hop, 29, 46, 2.1, 2.1, 0.6, 2);
      ell(8, 47, 2.3, 2.3, 0.95, 2); ell(29, 47, 2.3, 2.3, 0.95, 2);
      for (const d of [-1, 1]) {
        const ex = hx + d * 4 + look * 2;
        ell(ex, hy + 1, 1.8, 2.3, 0); dot(ex - 0.4, hy + 0.2, 0.8, 1);
        ell(hx + d * 6.4 + look, hy + 4.2, 1.6, 1, (x, y, X, Y) => ((X + Y) % 2 ? 0 : null), 0, true);
      }
      ell(hx + look * 2, hy + 5, 1.5, 1.4, 0);
      if (f < 34) {
        rect(16.8, 8, 3, 8.4, 1, 3); rect(16.8, 18.2, 3, 3, 1, 3);
      } else {
        const q = [[15, 10], [17, 8], [21, 8], [22, 11], [19, 14], [19, 16]];
        path(q, 7, 0); dot(19, 20, 4, 0);
        path(q, 3, 1); dot(19, 20, 2, 1);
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
return hide_and_seek_mono;
},
function(){
const ladder_shelf_mono = (() => {
  // はしご型の飾り棚　1bit 12fps 48コマ
  const N = 48, K = 2.35, OX = 78 - 33.5 * K, OY = 78 - 34 * K;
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
    const lx = (y) => 18 - (y - 8) / 51 * 8;
    const rx = (y) => 49 + (y - 8) / 51 * 8;
    // 斜めの木はしご
    seg(lx(8), 8, lx(59), 59, 2.1, 2.3, (x, y, X, Y, u, v) => (v > 0.2 ? 0.9 : v < -0.4 ? 0.35 : 0.62), 3);
    seg(rx(8), 8, rx(59), 59, 2.1, 2.3, (x, y, X, Y, u, v) => (v > 0.2 ? 0.75 : v < -0.4 ? 0.2 : 0.45), 3);
    // 棚板
    for (const y of [22, 38, 54]) {
      const a = lx(y) - 3, b = rx(y) + 3;
      rect(a, y, b - a + 1, 4, (x, yy) => (yy < y + 1.8 ? 0.95 : (x % 11 < 0.8 ? 0 : (x + yy * 3) % 7 < 1 ? 0.25 : 0.5)), 3);
      dot(lx(y), y + 2.8, 1.4, 0); dot(rx(y), y + 2.8, 1.4, 0);
    }
    // 上段の鉢
    poly([[35, 14], [45, 14], [43, 21], [37, 21]], (x) => (x < 38 ? 0.8 : x > 42 ? 0.25 : 0.55), 2);
    rect(34, 13, 13, 2, (x) => (x < 39 ? 1 : 0.55), 2);
    ell(37, 11, 3.5, 3, ball(0.2, 0.9), 2); ell(43, 10, 3.8, 3.5, ball(0.15, 0.85), 2); ell(40, 9, 3.5, 3.5, ball(0.35, 1.1), 2);
    // 上段の小瓶
    rect(22, 15, 7, 7, (x) => (x < 24 ? 1 : x > 27 ? 0.55 : 0.85), 2); rect(24, 12, 3, 3, 0.85, 2); rect(23, 11, 5, 2, 0.3, 2);
    rect(22.6, 18.6, 5.8, 3, 0.45); line(23.4, 16, 23.4, 20.6, 2, 1);
    // 中段の本
    for (const [x, y, w, c] of [[16, 26, 4, 0.2], [20, 28, 4, 0.75], [24, 25, 5, 0.42], [29, 29, 3, 0.9]]) {
      rect(x, y, w, 38 - y, (xx) => (xx < x + 1 ? Math.min(1, c + 0.3) : xx > x + w - 1 ? c * 0.4 : c), 2);
      rect(x, y + 2, w, 1.2, c > 0.6 ? 0 : 1); rect(x, 34, w, 1.2, c > 0.6 ? 0 : 1);
    }
    seg(35, 36, 40, 28, 2.1, 2.1, (x, y) => ((x + y) % 4 < 1 ? 1 : 0.3), 2);
    ell(47, 33, 4.5, 4.5, ball(0.45, 1.2), 2); rect(45, 27, 5, 2.4, 0.6, 2); line(43.5, 33, 50.5, 33, 2, 0.2);
    // 下段の積んだ本と瓶と大きな鉢
    rect(14, 50, 16, 4, 0.3, 2); line(15, 51.6, 29, 51.6, 2, 1);
    rect(16, 46, 13, 4, 0.7, 2); line(17, 48, 28, 48, 2, 1);
    ell(22, 43, 3, 3, ball(0.1, 0.9), 2); rect(21, 39, 3, 2, 0.8, 2); dot(21, 42, 1, 1);
    poly([[38, 45], [50, 45], [48, 53], [40, 53]], (x) => (x < 41 ? 1 : x > 47 ? 0.55 : 0.85), 2);
    rect(39.2, 48, 10, 2.2, (x, y, X, Y) => ((X >> 1) % 2 ? 0 : 0.6));
    for (const [x, y] of [[40, 43], [44, 41], [48, 43]]) { ell(x, y, 3, 2.8, ball(0.15, 0.95), 2); line(x, y - 1.4, x, y + 1.6, 1, 0); }
    // そよぐ蔓と葉
    function vine(x, y, len, amp, off) {
      const pts = [];
      for (let k = 0; k <= len; k++) pts.push([x + Math.sin(k * 0.28 + off) * 1.5 + Math.sin(ph * 2 - k * 0.15 + off) * amp * k / len, y + k]);
      path(pts, 3, 0);
      for (let k = 3; k <= len; k += 5) {
        const d = (k % 10 === 3) ? -1 : 1;
        const flap = Math.sin(ph * 4 + k + off) * 0.8;
        const [vx, vy] = pts[k];
        poly([[vx, vy], [vx + d * 2, vy - 2 + flap], [vx + d * 5.6, vy + flap], [vx + d * 3, vy + 2 + flap]], 0.85, 2);
        line(vx, vy, vx + d * 4, vy + flap, 1, 0);
      }
    }
    vine(46, 14, 22, 3, 0);
    vine(34, 14, 14, 2, 2);
    vine(50, 46, 12, 2, 4);
    if (f % 24 < 8) spark(23, 16, f % 24 < 4 ? 5 : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return ladder_shelf_mono;
},
function(){
const kompot_mono = (() => {
  // 果実ごと煮たコンポート水　1bit 12fps 48コマ
  const N = 48, K = 2.33, OX = 78 - 35 * K, OY = 78 - 34 * K;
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
    const a = -0.62 - 0.07 * Math.sin(ph);
    const cs = Math.cos(a), sn = Math.sin(a);
    const R = (u, v) => [42 + u * cs - v * sn, 27 + u * sn + v * cs];
    // 取っ手
    const h = [R(9, -13), R(19, -10), R(19, 7), R(9, 12)];
    for (let k = 0; k < 3; k++) seg(h[k][0], h[k][1], h[k + 1][0], h[k + 1][1], 2.2, 2.2, (x, y, X, Y, u, v) => (v > 0.2 ? 0.95 : 0.6), 3);
    // 透明な水差し
    const body = [R(-15, -18), R(-9, -16), R(9, -16), R(12, -4), R(13, 10), R(8, 17), R(-8, 17), R(-13, 10), R(-11, -4), R(-10, -13)];
    poly(body, 0.95, 3);
    // 赤い果実水（水面は水平）
    poly(body, (x, y) => {
      const surf = 23 + Math.sin(x * 0.45 + ph * 4) * 0.8;
      if (y < surf) return null;
      if (y < surf + 1) return 0;
      if (y < surf + 2.2) return 1;
      const v = (x - 42) * cs + (y - 27) * sn;
      return v < -7 ? 0.68 : v > 6 ? 0.22 : 0.45;
    });
    // 沈むすももと杏
    const fruit = [[38, 34, 4.5, 0, 0.6, 0], [48, 30, 4.2, 0.55, 1.2, 2], [45, 39, 4, 0.55, 1.2, 4], [36, 26, 3.6, 0, 0.6, 1]];
    for (const [x, y, r, lo, hi, off] of fruit) {
      const by = y + Math.sin(ph * 2 + off) * 2.2;
      ell(x, by, r, r, ball(lo, hi), 2);
      arc(x + r * 0.5, by, r * 0.7, r, 2.2, 3.7, 1, lo > 0.3 ? 0 : 1);
      dot(x - r * 0.42, by - r * 0.42, 1.2, 1);
    }
    // つやと口縁
    const h0 = R(-7, -12), h1 = R(-9, 8);
    line(h0[0], h0[1], h1[0], h1[1], 2, 1);
    const r0 = R(-15, -18), r1 = R(9, -16);
    seg(r0[0], r0[1], r1[0], r1[1], 1.6, 1.6, 0.95, 2);
    // 受ける杯
    const lip = R(-15, -17);
    const surf = 49 - 3 * (0.5 - 0.5 * Math.cos(ph));
    poly([[8, 38], [27, 38], [24, 59], [11, 59]], (x) => (x < 11 ? 1 : x > 22 ? 0.82 : 0.95), 3);
    poly([[9, surf], [26, surf], [24, 57], [11, 57]], (x, y) => (y < surf + 1 ? 0 : y < surf + 2 ? 1 : x < 13 ? 0.68 : x > 21 ? 0.22 : 0.45));
    rect(10, 58, 16, 3, (x) => (x < 13 ? 1 : x > 21 ? 0.35 : 0.75), 2);
    line(10.6, 40, 12.4, 55, 2, 1);
    ell(17 + Math.sin(ph) * 2, surf + 5, 3, 3, ball(0, 0.65), 1);
    dot(16 + Math.sin(ph) * 2, surf + 4, 0.8, 1);
    // 注がれる流れ
    const ex = 18, ey = surf;
    const flow = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16;
      flow.push([lip[0] + (ex - lip[0]) * u, lip[1] + (ey - lip[1]) * u * u]);
    }
    path(flow, 7, 0); path(flow, 3, 0.45);
    for (let k = 0; k < 30; k += 2) {
      const u = ((k / 30) + t * 4 / 15) % 1;
      dot(lip[0] + (ex - lip[0]) * u, lip[1] + (ey - lip[1]) * u * u, 0.8, 1);
    }
    for (let k = 0; k < 4; k++) {
      const u = (t * 4 + k / 4) % 1;
      const d = k % 2 ? 1 : -1;
      const x = ex + d * (2 + u * 6), y = ey - Math.sin(u * 3.14) * 5;
      dot(x, y, 2.2, 0); dot(x, y, 0.9, 1);
    }
    spark(12.4, 43, f % 24 < 12 ? 3 : 2);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return kompot_mono;
},
function(){
const rag_doll_mono = (() => {
  // 手縫いの布人形　1bit 12fps 48コマ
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
    const tilt = 0.17 * Math.sin(ph);
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const R = (x, y) => [34 + x * cs - (y - 36) * sn, 36 + x * sn + (y - 36) * cs];
    const E = (x, y, rx, ry, c, o) => { const p = R(x, y); ell(p[0], p[1], rx, ry, c, o); };
    const L = (a, b, c, d, w, col) => { const p = R(a, b), q = R(c, d); line(p[0], p[1], q[0], q[1], w, col); };
    // 毛糸の赤いおさげ
    for (const d of [-1, 1]) {
      const swing = Math.sin(ph * 2 + d) * 1.2;
      for (let k = 0; k < 4; k++) {
        const cx = d * (16 + k * 1.3) + swing * k / 3, cy = 23 + k * 5;
        E(cx, cy, 4.3 - k * 0.35, 3.6, ball(0.05, 0.65), 2);
        L(cx - 2.6, cy - 1.6, cx + 2, cy + 2, 1, 1);
        L(cx - 0.6, cy - 2.6, cx + 2.8, cy + 0.4, 1, 0);
      }
      E(d * 20 + swing, 43, 3.2, 1.8, 1, 2); E(d * 20.5 + swing, 46.4, 2.5, 2.7, 0.4, 2);
      L(d * 20.5 + swing - 0.8, 45, d * 20.5 + swing - 1.4, 48.6, 1, 1);
    }
    // ぱたぱたする足
    for (const d of [-1, 1]) {
      const flap = Math.max(0, Math.sin(ph * 4) * d) * 4;
      const fx = 34 + d * 18, fy = 55 - flap;
      seg(34 + d * 7, 52, fx, fy, 3.6, 3.4, (x, y, X, Y, u) => (Math.floor(u * 8) % 2 ? 1 : 0.4), 2);
      ell(fx + d * 2, fy + 1 - flap * 0.3, 4.5, 5, ball(0, 0.55), 2);
      dot(fx + d * 2, fy - 1, 1.4, 1); dot(fx + d * 2, fy + 1.6, 1.4, 1);
    }
    // 腕
    for (const d of [-1, 1]) {
      const s = R(d * 7, 37);
      const hx = 34 + d * 19, hy = 47 + Math.sin(ph * 2 + d * 1.5) * 1.5;
      seg(s[0], s[1], hx, hy, 3.3, 2.7, d < 0 ? 0.65 : 0.45, 2);
      ell(hx + d, hy + 1, 3.2, 3.2, ball(0.75, 1.2), 2);
    }
    // 服
    poly([R(-7, 34), R(7, 34), R(15, 54), R(6, 56), R(-6, 56), R(-15, 54)], (x) => (x < 26 ? 0.72 : x > 41 ? 0.32 : 0.52), 3);
    for (let k = 0; k < 16; k++) { const p = R(-10 + (k % 6) * 4 + (k > 5 ? 2 : 0), 41 + Math.floor(k / 6) * 5); dot(p[0], p[1], 1.5, 1, true); }
    poly([R(4, 45), R(11, 46), R(10, 53), R(3, 52)], 0.92, 1);
    L(5, 47, 9, 51, 1, 0); L(9, 47, 5, 51, 1, 0);
    E(-4, 37, 4.5, 3, 1, 2); E(4, 37, 4.5, 3, 0.9, 2); E(0, 38, 1.8, 1.8, 0.2, 2);
    // 顔
    E(0, 22, 15.5, 13.5, ball(0.72, 1.15), 3);
    poly([R(-16, 23), R(-16, 14), R(-9, 7), R(0, 6), R(10, 8), R(16, 15), R(16, 23), R(12, 17), R(7, 15), R(4, 18), R(0, 14), R(-6, 17), R(-12, 17)], (x, y) => ((x * 2 + y) % 6 < 1.4 ? 0.02 : (x * 2 + y) % 6 < 2.8 ? 0.7 : 0.3), 2);
    // ボタンの目
    for (const d of [-1, 1]) {
      const r = d < 0 ? 3.3 : 2.9;
      E(d * 6, 23, r, r, 0, 1);
      const p = R(d * 6, 23);
      arc(p[0], p[1], r - 0.9, r - 0.9, 2.6, 4.9, 1, 1);
      for (const [ox, oy] of [[-1, -0.6], [1, 0.6], [1, -0.6], [-1, 0.6]]) dot(p[0] + ox * 0.9, p[1] + oy * 0.9, 0.6, 1);
      E(d * 10, 28.4, 2.6, 1.7, (x, y, X, Y) => ((X + Y) % 3 === 0 ? 0 : 0.95));
    }
    L(-4, 29.4, -1, 31.2, 2, 0); L(-1, 31.2, 1, 31.2, 2, 0); L(1, 31.2, 4, 29.4, 2, 0);
    for (const x of [-2.6, 0, 2.6]) L(x, 29.8, x, 32.4, 1, 0);
    if (f % 24 < 8) spark(55, 15, f % 24 < 4 ? 5 : 3);
    if ((f + 12) % 24 < 8) spark(12, 14, f % 24 < 16 ? 3 : 5);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return rag_doll_mono;
}
]);
