window.pixelBatch("4821-mono",[
function(){
const thermal_camera_mono = (() => {
  // サーモグラフィカメラ 1bit 12fps 48コマ
  const S = 156, N = 48, BASE = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S, K = S / BASE, PAD = (BASE - 68) / 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  const halo = [], core = [];
  const DISC = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  let g = pool[0], depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function home() { xf(0, 0, 0, 0, 0); }
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round((OX + TX + dx * CA - dy * SA + PAD + 0.5) * K - 0.5),
      Math.round((OY + TY + dx * SA + dy * CA + PAD + 0.5) * K - 0.5)];
  }
  function px(X, Y, tone) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = tone > TH[((Y & 3) << 2) | (X & 3)] ? 1 : 2;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // fn(lx, ly) は 0(黒)〜1(白) の濃さを返す。null は塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X;
      if (X > e) e = X;
      if (Y < b) b = Y;
      if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + PAD + 0.5) * K) - 1), xb = Math.min(S - 3, Math.ceil((e + PAD + 0.5) * K));
    const ya = Math.max(2, Math.floor((b + PAD + 0.5) * K) - 1), yb = Math.min(S - 3, Math.ceil((f + PAD + 0.5) * K));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / K - PAD - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / K - PAD - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip && !g[Y * S + X]) continue;
        const v = fn(lx, ly);
        if (v !== null) px(X, Y, v);
      }
    }
  }
  const val = (t, x, y, u) => typeof t === "function" ? t(x, y, u) : t;
  function rect(x, y, w, h, t, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => val(t, lx, ly), clip);
  }
  // t が配列 [暗, 明] なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!sh) return val(t, lx, ly);
      let v = -0.42 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      v = (v + 0.15) / 0.95;
      return t[0] + (t[1] - t[0]) * (v < 0 ? 0 : v > 1 ? 1 : v);
    }, clip);
  }
  function ring(cx, cy, rx, ry, th, t, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const a = (lx - cx) / rx, b = (ly - cy) / ry;
      if (a * a + b * b >= 1) return null;
      const p = (lx - cx) / (rx - th), q = (ly - cy) / (ry - th);
      if (p * p + q * q < 1) return null;
      return val(t, lx, ly);
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let u = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = x0 + u * ux - lx, q = y0 + u * uy - ly, r = r0 + (r1 - r0) * u;
      if (p * p + q * q > r * r) return null;
      return val(t, lx, ly, u);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(t, lx, ly) : null;
    }, clip);
  }
  // w は実ピクセル幅
  function dot(x, y, t, w) {
    w = w || 2;
    const p = dev(x, y), o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(p[0] - o + i, p[1] - o + j, t);
  }
  function line(x0, y0, x1, y1, t, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1), o = w >> 1;
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n) - o, Y = Math.round(a[1] + (b[1] - a[1]) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, t);
    }
  }
  function path(p, t, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 重なりの境目に黒い輪郭が出るレイヤー
  function layer(fn, edge) {
    const base = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    g = pool[++depth];
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const top = g;
    depth--;
    g = base;
    if (edge !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < 12; k++) {
            const j = i + DISC[k];
            if (!top[j] && base[j]) base[j] = 2;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    bx0 = Math.min(bx0, sx0); by0 = Math.min(by0, sy0); bx1 = Math.max(bx1, sx1); by1 = Math.max(by1, sy1);
  }
  // 黒ふちを持つ白い粒（湯気・光・香りなど）
  function mote(X, Y, w) {
    const o = w >> 1;
    for (let j = -2; j < w + 2; j++) {
      for (let i = -2; i < w + 2; i++) {
        if ((i === -2 || i === w + 1) && (j === -2 || j === w + 1)) continue;
        const x = X - o + i, y = Y - o + j;
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        (i >= 0 && j >= 0 && i < w && j < w ? core : halo).push(y * S + x);
      }
    }
  }
  function glint(x, y, w) {
    const p = dev(x, y);
    mote(p[0], p[1], w || 2);
  }
  function wisp(p, w) {
    for (let k = 1; k < p.length; k++) {
      const a = dev(p[k - 1][0], p[k - 1][1]), b = dev(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 2));
      for (let i = 0; i <= n; i++) mote(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), w || 2);
    }
  }
  function sparkle(x, y, r) {
    const p = dev(x, y), n = Math.round(r * K);
    mote(p[0], p[1], 3);
    for (let k = 2; k <= n; k++) {
      mote(p[0] - k, p[1], 1); mote(p[0] + k, p[1], 1); mote(p[0], p[1] - k, 1); mote(p[0], p[1] + k, 1);
    }
  }
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function flush() {
    // 外周の太い主線
    for (let y = Math.max(2, by0); y <= by1; y++) {
      for (let x = Math.max(2, bx0); x <= bx1; x++) {
        const i = y * S + x, v = g[i];
        if (!v || v === 3 || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (let k = 0; k < 12; k++) if (!g[i + DISC[k]]) g[i + DISC[k]] = 3;
      }
    }
    for (const i of halo) g[i] = 2;
    for (const i of core) g[i] = 1;
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      out[i] = v === 0 ? 0 : v === 1 ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  // グリップ
  layer(() => {
    poly([[24, 40], [43, 40], [48, 60], [45, 62], [30, 62], [28, 58]], x => (x < 30 ? 0.45 : x < 34 ? 0.6 : x < 40 ? 0.22 : 0.08));
    for (let y = 47; y < 60; y += 3) line(33, y, 43, y, 0, 2);
    layer(() => rect(30, 57, 17, 3, 0.85));
  });
  layer(() => {
    seg(21, 42, 24, 50, 2.5, 2, 0.3);
    path([[18, 40], [17, 50], [24, 55], [29, 55]], 0.05, 3);
  });
  // 本体
  layer(() => poly([[9, 8], [52, 8], [57, 12], [57, 36], [51, 42], [15, 42], [9, 36]],
    (x, y) => (y < 11 ? 1 : x < 13 ? 0.95 : x > 52 || y > 38 ? 0.5 : 0.78)));
  layer(() => poly([[57, 15], [63, 17], [63, 29], [57, 31]], (x, y) => (y < 20 ? 0.9 : 0.35)));
  layer(() => rect(14, 5, 18, 4, (x, y) => (y < 6 ? 1 : 0.35)));
  // 画面
  layer(() => rect(12, 12, 42, 27, 0.04));
  const cx = 32 + Math.sin(ph) * 5, cy = 25 + Math.sin(ph * 2) * 2;
  // 温度の高いほど白い等温の像
  const TONE = [0.02, 0.18, 0.36, 0.52, 0.68, 0.84, 1];
  rect(15, 14, 30, 23, (x, y) => {
    const hx = (x - cx) / 7, hy = (y - cy + 4) / 6;
    const bx = (x - cx) / 11, by = (y - cy - 10) / 9;
    const d = Math.min(Math.sqrt(hx * hx + hy * hy), Math.sqrt(bx * bx + by * by));
    const n = Math.sin(x * 0.5 + ph * 3) * Math.sin(y * 0.6 - ph * 2) * 0.14;
    const v = 7 - (d + n) * 3.7 + Math.sin(ph * 3) * 0.3;
    if (v > 2 && v < 6 && v - Math.floor(v) < 0.16) return 0;
    return TONE[Math.max(0, Math.min(6, Math.floor(v)))];
  });
  // 温度バー
  rect(47, 15, 4, 21, (x, y) => TONE[Math.max(0, Math.min(6, 6 - Math.floor((y - 14.5) / 3)))]);
  rect(46, 15, 0.8, 21, 1);
  // 照準
  const tx = 30 + Math.sin(ph - 0.5) * 5, ty = 22 + Math.sin(ph * 2 - 1) * 2;
  ring(tx, ty, 4.8, 4.8, 1.8, 0);
  ring(tx, ty, 4.4, 4.4, 1, 1);
  for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    line(tx + ax * 3, ty + ay * 3, tx + ax * 7, ty + ay * 7, 0, 3);
    line(tx + ax * 3.4, ty + ay * 3.4, tx + ax * 6.6, ty + ay * 6.6, 1, 1);
  }
  dot(tx, ty, 1, 2);
  // ボタン
  layer(() => ell(46, 40.5, 1.8, 1.5, f % 24 < 12 ? 1 : 0.2));
  layer(() => rect(20, 39.5, 5, 2, 0.3));
  layer(() => rect(28, 39.5, 5, 2, 0.3));
  dot(11.5, 10.5, 0, 3);
  if (f % 24 < 10) {
    wisp([[62, 13], [63.5, 11]], 2);
    wisp([[62, 33], [63.5, 35]], 2);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    halo.length = 0;
    core.length = 0;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    home();
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return thermal_camera_mono;
},
function(){
const aerogel_block_mono = (() => {
  // エアロゲル 1bit 12fps 48コマ
  const S = 156, N = 48, BASE = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S, K = S / BASE, PAD = (BASE - 68) / 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  const halo = [], core = [];
  const DISC = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  let g = pool[0], depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function home() { xf(0, 0, 0, 0, 0); }
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round((OX + TX + dx * CA - dy * SA + PAD + 0.5) * K - 0.5),
      Math.round((OY + TY + dx * SA + dy * CA + PAD + 0.5) * K - 0.5)];
  }
  function px(X, Y, tone) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = tone > TH[((Y & 3) << 2) | (X & 3)] ? 1 : 2;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // fn(lx, ly) は 0(黒)〜1(白) の濃さを返す。null は塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X;
      if (X > e) e = X;
      if (Y < b) b = Y;
      if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + PAD + 0.5) * K) - 1), xb = Math.min(S - 3, Math.ceil((e + PAD + 0.5) * K));
    const ya = Math.max(2, Math.floor((b + PAD + 0.5) * K) - 1), yb = Math.min(S - 3, Math.ceil((f + PAD + 0.5) * K));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / K - PAD - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / K - PAD - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip && !g[Y * S + X]) continue;
        const v = fn(lx, ly);
        if (v !== null) px(X, Y, v);
      }
    }
  }
  const val = (t, x, y, u) => typeof t === "function" ? t(x, y, u) : t;
  function rect(x, y, w, h, t, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => val(t, lx, ly), clip);
  }
  // t が配列 [暗, 明] なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!sh) return val(t, lx, ly);
      let v = -0.42 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      v = (v + 0.15) / 0.95;
      return t[0] + (t[1] - t[0]) * (v < 0 ? 0 : v > 1 ? 1 : v);
    }, clip);
  }
  function ring(cx, cy, rx, ry, th, t, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const a = (lx - cx) / rx, b = (ly - cy) / ry;
      if (a * a + b * b >= 1) return null;
      const p = (lx - cx) / (rx - th), q = (ly - cy) / (ry - th);
      if (p * p + q * q < 1) return null;
      return val(t, lx, ly);
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let u = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = x0 + u * ux - lx, q = y0 + u * uy - ly, r = r0 + (r1 - r0) * u;
      if (p * p + q * q > r * r) return null;
      return val(t, lx, ly, u);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(t, lx, ly) : null;
    }, clip);
  }
  // w は実ピクセル幅
  function dot(x, y, t, w) {
    w = w || 2;
    const p = dev(x, y), o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(p[0] - o + i, p[1] - o + j, t);
  }
  function line(x0, y0, x1, y1, t, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1), o = w >> 1;
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n) - o, Y = Math.round(a[1] + (b[1] - a[1]) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, t);
    }
  }
  function path(p, t, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 重なりの境目に黒い輪郭が出るレイヤー
  function layer(fn, edge) {
    const base = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    g = pool[++depth];
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const top = g;
    depth--;
    g = base;
    if (edge !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < 12; k++) {
            const j = i + DISC[k];
            if (!top[j] && base[j]) base[j] = 2;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    bx0 = Math.min(bx0, sx0); by0 = Math.min(by0, sy0); bx1 = Math.max(bx1, sx1); by1 = Math.max(by1, sy1);
  }
  // 黒ふちを持つ白い粒（湯気・光・香りなど）
  function mote(X, Y, w) {
    const o = w >> 1;
    for (let j = -2; j < w + 2; j++) {
      for (let i = -2; i < w + 2; i++) {
        if ((i === -2 || i === w + 1) && (j === -2 || j === w + 1)) continue;
        const x = X - o + i, y = Y - o + j;
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        (i >= 0 && j >= 0 && i < w && j < w ? core : halo).push(y * S + x);
      }
    }
  }
  function glint(x, y, w) {
    const p = dev(x, y);
    mote(p[0], p[1], w || 2);
  }
  function wisp(p, w) {
    for (let k = 1; k < p.length; k++) {
      const a = dev(p[k - 1][0], p[k - 1][1]), b = dev(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 2));
      for (let i = 0; i <= n; i++) mote(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), w || 2);
    }
  }
  function sparkle(x, y, r) {
    const p = dev(x, y), n = Math.round(r * K);
    mote(p[0], p[1], 3);
    for (let k = 2; k <= n; k++) {
      mote(p[0] - k, p[1], 1); mote(p[0] + k, p[1], 1); mote(p[0], p[1] - k, 1); mote(p[0], p[1] + k, 1);
    }
  }
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function flush() {
    // 外周の太い主線
    for (let y = Math.max(2, by0); y <= by1; y++) {
      for (let x = Math.max(2, bx0); x <= bx1; x++) {
        const i = y * S + x, v = g[i];
        if (!v || v === 3 || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (let k = 0; k < 12; k++) if (!g[i + DISC[k]]) g[i + DISC[k]] = 3;
      }
    }
    for (const i of halo) g[i] = 2;
    for (const i of core) g[i] = 1;
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      out[i] = v === 0 ? 0 : v === 1 ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const by = Math.sin(ph) * 2.5;
  // 指先
  layer(() => {
    seg(19, 61, 32, 55, 5.5, 4.8, (x, y) => (y < 55 ? 0.95 : y < 59 ? 0.75 : 0.45));
    ell(33, 54.5, 5, 4.2, [0.6, 1]);
    layer(() => poly([[31, 51], [35, 51], [37, 53], [33, 53]], 1));
  });
  xf(Math.sin(ph) * 0.05, 34, 28, 0, by);
  // 内側が淡く光る煙のような角塊（まばらな網点で透明感）
  const glow = Math.sin(ph * 2);
  const inner = base => (x, y) => {
    const dx = (x - 34) / (13 + glow * 2), dy = (y - 29) / (12 + glow * 2);
    const d = dx * dx + dy * dy;
    return Math.min(1, base + Math.max(0, 1 - d) * 0.6);
  };
  layer(() => {
    poly([[9, 18], [34, 30], [34, 47], [9, 35]], inner(0.56));
    poly([[34, 30], [59, 18], [59, 35], [34, 47]], inner(0.38));
    poly([[9, 18], [34, 6], [59, 18], [34, 30]], inner(0.8));
  });
  path([[10, 18.5], [34, 30], [58, 18.5]], 1, 3);
  line(34, 30, 34, 46, 1, 3);
  path([[10, 20.5], [32, 31], [32, 44]], 0.3, 1);
  // 煙のようなむら
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 40; i++) {
      const x = 13 + i * 0.55 + k * 9;
      const y = 27 + k * 4 + Math.sin(i * 0.18 + ph * 2 + k * 2) * 3 - (k === 2 ? 7 : 0);
      if (x < 57 && (i + k * 3) % 9 > 1) dot(x, y, 1, 2);
    }
  }
  line(14, 16.5, 24, 11.5, 1, 2);
  home();
  // 光の粒
  for (let k = 0; k < 6; k++) {
    const u = (k / 6 + f / 48) % 1;
    const x = [7, 61, 14, 57, 45, 51][k], y = 50 - u * 40 - (k % 2) * 3;
    if (u < 0.7 && y > 5) sparkle(x, y, u < 0.35 ? 1.4 : 0.6);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    halo.length = 0;
    core.length = 0;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    home();
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return aerogel_block_mono;
},
function(){
const plastic_wrap_mono = (() => {
  // 食品ラップの箱 1bit 12fps 48コマ
  const S = 156, N = 48, BASE = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S, K = S / BASE, PAD = (BASE - 68) / 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  const halo = [], core = [];
  const DISC = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  let g = pool[0], depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function home() { xf(0, 0, 0, 0, 0); }
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round((OX + TX + dx * CA - dy * SA + PAD + 0.5) * K - 0.5),
      Math.round((OY + TY + dx * SA + dy * CA + PAD + 0.5) * K - 0.5)];
  }
  function px(X, Y, tone) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = tone > TH[((Y & 3) << 2) | (X & 3)] ? 1 : 2;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // fn(lx, ly) は 0(黒)〜1(白) の濃さを返す。null は塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X;
      if (X > e) e = X;
      if (Y < b) b = Y;
      if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + PAD + 0.5) * K) - 1), xb = Math.min(S - 3, Math.ceil((e + PAD + 0.5) * K));
    const ya = Math.max(2, Math.floor((b + PAD + 0.5) * K) - 1), yb = Math.min(S - 3, Math.ceil((f + PAD + 0.5) * K));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / K - PAD - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / K - PAD - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip && !g[Y * S + X]) continue;
        const v = fn(lx, ly);
        if (v !== null) px(X, Y, v);
      }
    }
  }
  const val = (t, x, y, u) => typeof t === "function" ? t(x, y, u) : t;
  function rect(x, y, w, h, t, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => val(t, lx, ly), clip);
  }
  // t が配列 [暗, 明] なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!sh) return val(t, lx, ly);
      let v = -0.42 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      v = (v + 0.15) / 0.95;
      return t[0] + (t[1] - t[0]) * (v < 0 ? 0 : v > 1 ? 1 : v);
    }, clip);
  }
  function ring(cx, cy, rx, ry, th, t, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const a = (lx - cx) / rx, b = (ly - cy) / ry;
      if (a * a + b * b >= 1) return null;
      const p = (lx - cx) / (rx - th), q = (ly - cy) / (ry - th);
      if (p * p + q * q < 1) return null;
      return val(t, lx, ly);
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let u = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = x0 + u * ux - lx, q = y0 + u * uy - ly, r = r0 + (r1 - r0) * u;
      if (p * p + q * q > r * r) return null;
      return val(t, lx, ly, u);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(t, lx, ly) : null;
    }, clip);
  }
  // w は実ピクセル幅
  function dot(x, y, t, w) {
    w = w || 2;
    const p = dev(x, y), o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(p[0] - o + i, p[1] - o + j, t);
  }
  function line(x0, y0, x1, y1, t, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1), o = w >> 1;
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n) - o, Y = Math.round(a[1] + (b[1] - a[1]) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, t);
    }
  }
  function path(p, t, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 重なりの境目に黒い輪郭が出るレイヤー
  function layer(fn, edge) {
    const base = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    g = pool[++depth];
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const top = g;
    depth--;
    g = base;
    if (edge !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < 12; k++) {
            const j = i + DISC[k];
            if (!top[j] && base[j]) base[j] = 2;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    bx0 = Math.min(bx0, sx0); by0 = Math.min(by0, sy0); bx1 = Math.max(bx1, sx1); by1 = Math.max(by1, sy1);
  }
  // 黒ふちを持つ白い粒（湯気・光・香りなど）
  function mote(X, Y, w) {
    const o = w >> 1;
    for (let j = -2; j < w + 2; j++) {
      for (let i = -2; i < w + 2; i++) {
        if ((i === -2 || i === w + 1) && (j === -2 || j === w + 1)) continue;
        const x = X - o + i, y = Y - o + j;
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        (i >= 0 && j >= 0 && i < w && j < w ? core : halo).push(y * S + x);
      }
    }
  }
  function glint(x, y, w) {
    const p = dev(x, y);
    mote(p[0], p[1], w || 2);
  }
  function wisp(p, w) {
    for (let k = 1; k < p.length; k++) {
      const a = dev(p[k - 1][0], p[k - 1][1]), b = dev(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 2));
      for (let i = 0; i <= n; i++) mote(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), w || 2);
    }
  }
  function sparkle(x, y, r) {
    const p = dev(x, y), n = Math.round(r * K);
    mote(p[0], p[1], 3);
    for (let k = 2; k <= n; k++) {
      mote(p[0] - k, p[1], 1); mote(p[0] + k, p[1], 1); mote(p[0], p[1] - k, 1); mote(p[0], p[1] + k, 1);
    }
  }
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function flush() {
    // 外周の太い主線
    for (let y = Math.max(2, by0); y <= by1; y++) {
      for (let x = Math.max(2, bx0); x <= bx1; x++) {
        const i = y * S + x, v = g[i];
        if (!v || v === 3 || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (let k = 0; k < 12; k++) if (!g[i + DISC[k]]) g[i + DISC[k]] = 3;
      }
    }
    for (const i of halo) g[i] = 2;
    for (const i of core) g[i] = 1;
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      out[i] = v === 0 ? 0 : v === 1 ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const pull = Math.min(1, f / 20);
  const edge = 36 + pull * 16;
  // 引き出した透明な膜
  poly([[11, 27], [56, 27], [58, edge], [9, edge]],
    (x, y) => ((x + y - (f * 2) % 48 + 96) % 24 < 3 ? 1 : 0.92));
  // 器と料理
  layer(() => {
    poly([[11, 47], [57, 47], [53, 56], [45, 61], [23, 61], [15, 56]],
      x => (x < 16 ? 0.75 : x < 42 ? 1 : x < 50 ? 0.75 : 0.5));
    rect(13, 53, 42, 2, (x, y) => (x % 4 < 2 ? 0 : 0.4));
  });
  layer(() => ell(34, 46, 24, 8, [0.75, 1]));
  layer(() => ell(34, 45, 21, 6, 0.35));
  const food = (x, y, rx, ry, t) => layer(() => ell(x, y, rx, ry, t));
  const leaf = (x, y) => (noise(x * 1.7, y * 1.7) > 0.7 ? 0.05 : 0.45);
  food(22, 44, 7, 4, leaf);
  food(46, 44, 7, 4, leaf);
  food(34, 41, 6, 4.5, leaf);
  food(27, 45, 4.5, 4, [0.05, 0.55]);
  food(41, 45, 4.5, 4, [0.05, 0.55]);
  food(35, 46, 5, 3.5, [0.7, 1]);
  dot(25.5, 43.5, 1, 3);
  dot(39.5, 43.5, 1, 3);
  // 膜のつや（斜めの光が流れる）
  for (let y = 30; y < edge - 1; y += 0.45) {
    for (let k = -1; k < 4; k++) {
      const x = k * 24 + (f * 2) % 48 % 24 - y + 48;
      if (x > 12 && x < 56) dot(x, y, 1, 2);
    }
  }
  path([[11, 27], [9, edge]], 0.2, 2);
  path([[56, 27], [58, edge]], 0.2, 2);
  path([[9, edge], [22, edge + 1.5], [34, edge + 2], [46, edge + 1.5], [58, edge]], 0, 2);
  path([[10, edge - 0.8], [34, edge + 1], [57, edge - 0.8]], 1, 2);
  path([[12, 46], [22, 51], [34, 53]], 1, 2);
  // 緑の箱（濃い網点）
  layer(() => {
    layer(() => poly([[5, 14], [11, 7], [63, 7], [57, 14]], (x, y) => ((x + y) % 4 < 1 ? 0.4 : 0.7)));
    layer(() => poly([[57, 14], [63, 7], [63, 21], [57, 28]], 0.08));
    layer(() => rect(5, 14, 53, 14, (x, y) => (y < 16 ? 0.6 : y > 25 ? 0.12 : 0.3)));
  });
  line(6, 14.5, 56, 14.5, 1, 1);
  layer(() => {
    rect(11, 17, 34, 7, 1);
    ell(16, 20.5, 2.5, 2.5, 0.2);
    rect(21, 18.8, 18, 1.4, 0);
    rect(21, 21.3, 12, 1, 0.35);
  });
  layer(() => {
    ell(50, 20.5, 4, 4, 0.9);
    ell(50, 20.5, 1.8, 1.8, 0.2);
  });
  // ぎざぎざの刃
  layer(() => rect(6, 26.8, 51, 1.6, 0.8));
  for (let x = 7; x < 56; x += 3) poly([[x - 1.2, 28], [x + 1.6, 28], [x + 0.2, 30.4]], 0);
  if (f >= 22 && f < 40) sparkle(8 + (f - 22) * 2.8, 28, 3.4);
  if (f >= 40) {
    sparkle(12, 36 + (f - 40), 2);
    sparkle(55, 34 + (f - 40), 1.4);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    halo.length = 0;
    core.length = 0;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    home();
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return plastic_wrap_mono;
},
function(){
const spotlight_beams_mono = (() => {
  // 交差するスポットライト 1bit 12fps 48コマ
  const S = 156, N = 48, BASE = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S, K = S / BASE, PAD = (BASE - 68) / 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  const halo = [], core = [];
  const DISC = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  let g = pool[0], depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function home() { xf(0, 0, 0, 0, 0); }
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round((OX + TX + dx * CA - dy * SA + PAD + 0.5) * K - 0.5),
      Math.round((OY + TY + dx * SA + dy * CA + PAD + 0.5) * K - 0.5)];
  }
  function px(X, Y, tone) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = tone > TH[((Y & 3) << 2) | (X & 3)] ? 1 : 2;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // fn(lx, ly) は 0(黒)〜1(白) の濃さを返す。null は塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X;
      if (X > e) e = X;
      if (Y < b) b = Y;
      if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + PAD + 0.5) * K) - 1), xb = Math.min(S - 3, Math.ceil((e + PAD + 0.5) * K));
    const ya = Math.max(2, Math.floor((b + PAD + 0.5) * K) - 1), yb = Math.min(S - 3, Math.ceil((f + PAD + 0.5) * K));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / K - PAD - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / K - PAD - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip && !g[Y * S + X]) continue;
        const v = fn(lx, ly);
        if (v !== null) px(X, Y, v);
      }
    }
  }
  const val = (t, x, y, u) => typeof t === "function" ? t(x, y, u) : t;
  function rect(x, y, w, h, t, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => val(t, lx, ly), clip);
  }
  // t が配列 [暗, 明] なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!sh) return val(t, lx, ly);
      let v = -0.42 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      v = (v + 0.15) / 0.95;
      return t[0] + (t[1] - t[0]) * (v < 0 ? 0 : v > 1 ? 1 : v);
    }, clip);
  }
  function ring(cx, cy, rx, ry, th, t, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const a = (lx - cx) / rx, b = (ly - cy) / ry;
      if (a * a + b * b >= 1) return null;
      const p = (lx - cx) / (rx - th), q = (ly - cy) / (ry - th);
      if (p * p + q * q < 1) return null;
      return val(t, lx, ly);
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let u = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = x0 + u * ux - lx, q = y0 + u * uy - ly, r = r0 + (r1 - r0) * u;
      if (p * p + q * q > r * r) return null;
      return val(t, lx, ly, u);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(t, lx, ly) : null;
    }, clip);
  }
  // w は実ピクセル幅
  function dot(x, y, t, w) {
    w = w || 2;
    const p = dev(x, y), o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(p[0] - o + i, p[1] - o + j, t);
  }
  function line(x0, y0, x1, y1, t, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1), o = w >> 1;
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n) - o, Y = Math.round(a[1] + (b[1] - a[1]) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, t);
    }
  }
  function path(p, t, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 重なりの境目に黒い輪郭が出るレイヤー
  function layer(fn, edge) {
    const base = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    g = pool[++depth];
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const top = g;
    depth--;
    g = base;
    if (edge !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < 12; k++) {
            const j = i + DISC[k];
            if (!top[j] && base[j]) base[j] = 2;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    bx0 = Math.min(bx0, sx0); by0 = Math.min(by0, sy0); bx1 = Math.max(bx1, sx1); by1 = Math.max(by1, sy1);
  }
  // 黒ふちを持つ白い粒（湯気・光・香りなど）
  function mote(X, Y, w) {
    const o = w >> 1;
    for (let j = -2; j < w + 2; j++) {
      for (let i = -2; i < w + 2; i++) {
        if ((i === -2 || i === w + 1) && (j === -2 || j === w + 1)) continue;
        const x = X - o + i, y = Y - o + j;
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        (i >= 0 && j >= 0 && i < w && j < w ? core : halo).push(y * S + x);
      }
    }
  }
  function glint(x, y, w) {
    const p = dev(x, y);
    mote(p[0], p[1], w || 2);
  }
  function wisp(p, w) {
    for (let k = 1; k < p.length; k++) {
      const a = dev(p[k - 1][0], p[k - 1][1]), b = dev(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 2));
      for (let i = 0; i <= n; i++) mote(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), w || 2);
    }
  }
  function sparkle(x, y, r) {
    const p = dev(x, y), n = Math.round(r * K);
    mote(p[0], p[1], 3);
    for (let k = 2; k <= n; k++) {
      mote(p[0] - k, p[1], 1); mote(p[0] + k, p[1], 1); mote(p[0], p[1] - k, 1); mote(p[0], p[1] + k, 1);
    }
  }
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function flush() {
    // 外周の太い主線
    for (let y = Math.max(2, by0); y <= by1; y++) {
      for (let x = Math.max(2, bx0); x <= bx1; x++) {
        const i = y * S + x, v = g[i];
        if (!v || v === 3 || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (let k = 0; k < 12; k++) if (!g[i + DISC[k]]) g[i + DISC[k]] = 3;
      }
    }
    for (const i of halo) g[i] = 2;
    for (const i of core) g[i] = 1;
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      out[i] = v === 0 ? 0 : v === 1 ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const s = Math.sin(ph);
  const A = { ox: 16, oy: 14, tx: 40 + s * 11, ty: 57, hw: 10 };
  const B = { ox: 52, oy: 14, tx: 28 - s * 11, ty: 57, hw: 10 };
  const off = (b, x, y) => {
    const u = (y - b.oy) / (b.ty - b.oy);
    if (u < 0 || u > 1) return 9;
    return Math.abs(x - (b.ox + (b.tx - b.ox) * u)) / (3 + (b.hw - 3) * u);
  };
  const cone = b => [[b.ox - 3, b.oy], [b.ox + 3, b.oy], [b.tx + b.hw, b.ty], [b.tx - b.hw, b.ty]];
  // 黄の光（明るい網点）と桃の光（斜め縞）
  const yellow = (x, y) => { const d = off(A, x, y); return d < 0.35 ? 1 : d < 0.75 ? 0.82 : 0.6; };
  const pink = (x, y) => {
    const d = off(B, x, y);
    return d > 0.8 ? 0.2 : ((x + y + 200) % 3.6 < 1.3 ? 0.15 : d < 0.35 ? 1 : 0.75);
  };
  const beam = (b, t) => layer(() => {
    poly(cone(b), t);
    ell(b.tx, b.ty, b.hw, 4.5, t === yellow ? 0.75 : 0.45);
    ell(b.tx, b.ty, b.hw * 0.6, 2.6, 1);
  });
  beam(A, yellow);
  beam(B, pink);
  // 交点の輝き
  let sx = 0, sy = 0, n = 0;
  rect(5, 14, 58, 44, (x, y) => {
    if (off(A, x, y) >= 1 || off(B, x, y) >= 1) return null;
    sx += x; sy += y; n++;
    return 1;
  });
  // 灯体とトラス
  const lamp = (x, y, tx) => {
    const ang = -Math.atan2(tx - x, 57 - y);
    layer(() => rect(x - 1, 4, 3, y - 7, 0.7));
    xf(ang, x, y - 3, 0, 0);
    layer(() => {
      layer(() => {
        rect(x - 6, y - 8, 13, 10, lx => (lx < x - 3 ? 0.55 : lx < x + 2 ? 0.22 : 0.05));
        ell(x, y - 8, 6.5, 3, 0.35);
      });
      layer(() => rect(x - 7, y + 1, 15, 3, 0.75));
      layer(() => ell(x, y + 4, 6, 2, 1));
      rect(x - 6, y - 4, 13, 2, 0.85);
    });
    home();
  };
  lamp(15, 13, A.tx);
  lamp(53, 13, B.tx);
  layer(() => rect(7, 3, 55, 2.6, x => ((x % 5 + 5) % 5 < 1 ? 0.05 : 0.8)));
  if (n) {
    const x = sx / n, y = sy / n, r = 4 + (f >> 2) % 3;
    wisp([[x - r, y], [x + r, y]], 2);
    wisp([[x, y - r], [x, y + r]], 2);
    sparkle(x, y, 2);
  }
  for (let k = 0; k < 14; k++) {
    const u = (k * 0.19 + f / 48) % 1;
    const x = 8 + (k * 17) % 53 + Math.sin(ph * 2 + k) * 2;
    const y = 60 - u * 40;
    glint(x, y, k % 3 === 0 ? 3 : 2);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    halo.length = 0;
    core.length = 0;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    home();
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return spotlight_beams_mono;
},
function(){
const reed_boat_mono = (() => {
  // 葦舟 1bit 12fps 48コマ
  const S = 156, N = 48, BASE = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const NN = S * S, K = S / BASE, PAD = (BASE - 68) / 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  const halo = [], core = [];
  const DISC = [-2 * S, -S - 1, -S, -S + 1, -2, -1, 1, 2, S - 1, S, S + 1, 2 * S];
  let g = pool[0], depth = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function home() { xf(0, 0, 0, 0, 0); }
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [Math.round((OX + TX + dx * CA - dy * SA + PAD + 0.5) * K - 0.5),
      Math.round((OY + TY + dx * SA + dy * CA + PAD + 0.5) * K - 0.5)];
  }
  function px(X, Y, tone) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = tone > TH[((Y & 3) << 2) | (X & 3)] ? 1 : 2;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // fn(lx, ly) は 0(黒)〜1(白) の濃さを返す。null は塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X;
      if (X > e) e = X;
      if (Y < b) b = Y;
      if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + PAD + 0.5) * K) - 1), xb = Math.min(S - 3, Math.ceil((e + PAD + 0.5) * K));
    const ya = Math.max(2, Math.floor((b + PAD + 0.5) * K) - 1), yb = Math.min(S - 3, Math.ceil((f + PAD + 0.5) * K));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / K - PAD - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / K - PAD - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip && !g[Y * S + X]) continue;
        const v = fn(lx, ly);
        if (v !== null) px(X, Y, v);
      }
    }
  }
  const val = (t, x, y, u) => typeof t === "function" ? t(x, y, u) : t;
  function rect(x, y, w, h, t, clip) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly) => val(t, lx, ly), clip);
  }
  // t が配列 [暗, 明] なら左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (!sh) return val(t, lx, ly);
      let v = -0.42 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      v = (v + 0.15) / 0.95;
      return t[0] + (t[1] - t[0]) * (v < 0 ? 0 : v > 1 ? 1 : v);
    }, clip);
  }
  function ring(cx, cy, rx, ry, th, t, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const a = (lx - cx) / rx, b = (ly - cy) / ry;
      if (a * a + b * b >= 1) return null;
      const p = (lx - cx) / (rx - th), q = (ly - cy) / (ry - th);
      if (p * p + q * q < 1) return null;
      return val(t, lx, ly);
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly) => {
      let u = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const p = x0 + u * ux - lx, q = y0 + u * uy - ly, r = r0 + (r1 - r0) * u;
      if (p * p + q * q > r * r) return null;
      return val(t, lx, ly, u);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(t, lx, ly) : null;
    }, clip);
  }
  // w は実ピクセル幅
  function dot(x, y, t, w) {
    w = w || 2;
    const p = dev(x, y), o = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(p[0] - o + i, p[1] - o + j, t);
  }
  function line(x0, y0, x1, y1, t, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1), o = w >> 1;
    const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n) - o, Y = Math.round(a[1] + (b[1] - a[1]) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, t);
    }
  }
  function path(p, t, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 重なりの境目に黒い輪郭が出るレイヤー
  function layer(fn, edge) {
    const base = g, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    g = pool[++depth];
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const top = g;
    depth--;
    g = base;
    if (edge !== 0) {
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!top[i] || (top[i - 1] && top[i + 1] && top[i - S] && top[i + S])) continue;
          for (let k = 0; k < 12; k++) {
            const j = i + DISC[k];
            if (!top[j] && base[j]) base[j] = 2;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (top[i]) { base[i] = top[i]; top[i] = 0; }
      }
    }
    bx0 = Math.min(bx0, sx0); by0 = Math.min(by0, sy0); bx1 = Math.max(bx1, sx1); by1 = Math.max(by1, sy1);
  }
  // 黒ふちを持つ白い粒（湯気・光・香りなど）
  function mote(X, Y, w) {
    const o = w >> 1;
    for (let j = -2; j < w + 2; j++) {
      for (let i = -2; i < w + 2; i++) {
        if ((i === -2 || i === w + 1) && (j === -2 || j === w + 1)) continue;
        const x = X - o + i, y = Y - o + j;
        if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
        (i >= 0 && j >= 0 && i < w && j < w ? core : halo).push(y * S + x);
      }
    }
  }
  function glint(x, y, w) {
    const p = dev(x, y);
    mote(p[0], p[1], w || 2);
  }
  function wisp(p, w) {
    for (let k = 1; k < p.length; k++) {
      const a = dev(p[k - 1][0], p[k - 1][1]), b = dev(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 2));
      for (let i = 0; i <= n; i++) mote(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), w || 2);
    }
  }
  function sparkle(x, y, r) {
    const p = dev(x, y), n = Math.round(r * K);
    mote(p[0], p[1], 3);
    for (let k = 2; k <= n; k++) {
      mote(p[0] - k, p[1], 1); mote(p[0] + k, p[1], 1); mote(p[0], p[1] - k, 1); mote(p[0], p[1] + k, 1);
    }
  }
  function noise(x, y) {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function flush() {
    // 外周の太い主線
    for (let y = Math.max(2, by0); y <= by1; y++) {
      for (let x = Math.max(2, bx0); x <= bx1; x++) {
        const i = y * S + x, v = g[i];
        if (!v || v === 3 || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (let k = 0; k < 12; k++) if (!g[i + DISC[k]]) g[i + DISC[k]] = 3;
      }
    }
    for (const i of halo) g[i] = 2;
    for (const i of core) g[i] = 1;
    for (let i = 0; i < NN; i++) {
      const v = g[i];
      out[i] = v === 0 ? 0 : v === 1 ? WHITE : BLACK;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const bob = Math.sin(ph) * 1.4;
  const tilt = Math.sin(ph - 1) * 0.035;
  const billow = Math.sin(ph * 2) * 1.8;
  // 高原の水面
  ell(34, 55, 30, 8, 0.2);
  ell(34, 54, 27, 5.5, (x, y) => (((y * 2 + Math.sin(x * 0.5) + 100) % 4) < 1 ? 0.95 : 0.4));
  xf(tilt, 34, 48, 0, bob);
  // 帆柱と帆
  layer(() => rect(32, 6, 3, 40, x => (x < 33 ? 0.85 : 0.2)));
  layer(() => poly([[20, 11], [47, 11], [50 + billow, 20], [50 + billow, 28], [46, 36], [21, 36], [23 + billow, 28], [23 + billow, 20]],
    (x, y) => {
      const u = (x - 22 - billow * (1 - Math.abs(y - 24) / 14)) / 27;
      const t = u < 0.15 ? 0.7 : u < 0.5 ? 1 : u < 0.75 ? 0.86 : 0.65;
      return (y % 4 + 4) % 4 < 0.8 ? t - 0.45 : t;
    }));
  layer(() => rect(18, 9, 32, 3, (x, y) => (y < 10 ? 0.8 : 0.3)));
  layer(() => rect(19, 35, 30, 2, 0.35));
  layer(() => poly([[34, 4], [44 + billow, 5], [34, 8.5]], 0.15));
  line(32, 9, 9, 33, 0, 1);
  line(35, 9, 59, 33, 0, 1);
  // 反り上がる葦の舟
  const hull = [[4, 30], [8, 29], [13, 38], [20, 43], [34, 44], [48, 43], [55, 38], [60, 29], [64, 30], [62, 40], [55, 50], [44, 55], [24, 55], [13, 50], [6, 40]];
  layer(() => poly(hull, (x, y) => {
    const curve = y + Math.pow((x - 34) / 9.5, 2);
    const k = ((curve % 3.4) + 3.4) % 3.4;
    const shade = y > 51 ? -0.3 : y > 47 ? -0.12 : 0;
    return k < 0.8 ? 0.1 : (k < 1.8 ? 0.98 : 0.72) + shade;
  }));
  // 束ねる縄
  for (const x of [12, 21, 31, 41, 50, 56]) {
    const top = x < 14 || x > 54 ? 36 : 43.5;
    for (let y = top; y < 56; y += 0.45) {
      const px_ = x + (x - 34) * (50 - y) * 0.008;
      rect(px_, y, 2, 0.6, (y * 1.6 | 0) % 2 ? 0 : 0.35, true);
    }
  }
  home();
  // 手前の水
  layer(() => poly([[5, 55], [10, 52], [20, 54], [34, 53], [48, 54], [58, 52], [63, 55], [59, 60], [46, 63], [22, 63], [9, 60]],
    (x, y) => {
      const w = 54 + Math.sin(x * 0.4 + ph * 2) * 1.3;
      return y < w ? null : y < w + 1.5 ? 1 : y < w + 4 ? 0.55 : 0.25;
    }));
  for (let k = 0; k < 6; k++) {
    const x = 9 + ((k * 11 + f) % 48);
    const y = 58 + (k % 3);
    line(x, y, x + 3, y, k & 1 ? 1 : 0, 2);
  }
  if (f % 24 < 9) sparkle(56, 14, f % 24 < 5 ? 2 : 1);
  for (let k = 0; k < 2; k++) {
    const x = 8 + k * 7 + Math.sin(ph + k) * 2, y = 14 + k * 6 + Math.cos(ph * 2);
    wisp([[x - 2.5, y - 1.2], [x, y], [x + 2.5, y - 1.2]], 1);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    halo.length = 0;
    core.length = 0;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    home();
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return reed_boat_mono;
},
function(){
const sanity_gauge_mono = (() => {
  // 正気度ゲージ 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const bezel = bake(() => {
    const c = 34.5;
    E(c, c, 29.5, 29.5, [0.15, 0.98]);
    E(c, c, 25.2, 25.2, [0.7, 0.2], 1);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + Math.PI / 8;
      E(c + 27 * Math.cos(a), c + 27 * Math.sin(a), 1.8, 1.8, [0.3, 1], 1);
    }
    E(c, c, 23, 23, 0);
  });
  function scene(f, t, ph) {
    g.set(bezel);
    const level = 0.62 + 0.38 * Math.cos(ph);
    const bad = level < 0.5, mid = level < 0.75;
    const c = 34.5;
    paint(12, 12, 58, 58, (x, y) => {
      const dx = x - c, dy = y - c, r = Math.hypot(dx, dy);
      if (r > 22) return null;
      let a = Math.atan2(dx, -dy); if (a < 0) a += TAU;
      const w = Math.sin(3 * a + r * 0.42 - ph * 3);
      if (a > level * TAU) return w > 0.7 ? 0.2 : 0;
      if (bad) return w > 0.6 ? 1 : w > 0.1 ? 0 : w > -0.5 ? 0.55 : 0.1;
      return w > 0.75 ? 1 : w > 0.25 ? (mid ? 0.6 : 0.75) : w > -0.45 ? 0.4 : 0.12;
    });
    const sh = bad ? (f % 2 ? 1 : -1) : mid ? (f % 4 < 2 ? 0 : 0.5) : 0;
    const top = [], bottom = [];
    for (let k = 0; k <= 12; k++) {
      const nx = k / 6 - 1, x = c + sh + nx * 14.5, h = 11 * (1 - nx * nx);
      top.push([x, c - h]); bottom.unshift([x, c + h]);
    }
    P(top.concat(bottom), (x, y) => (y < c - 6 + (x - c - sh) ** 2 * 0.03 ? 0.6 : y > c + 7 ? 0.75 : 1), 3);
    const look = bad ? sh : 2 * Math.sin(ph * 2);
    const ix = c + sh + look;
    E(ix, c, 7.5, 7.5, 0.3, 2);
    paint(ix - 8, c - 8, ix + 8, c + 8, (x, y) => {
      const r = Math.hypot(x - ix, y - c);
      if (r > 6.6) return null;
      const s = Math.sin(Math.atan2(y - c, x - ix) * 14);
      return r < 4.6 && s > 0.3 ? 0.85 : y > c + 2 ? 0.55 : 0.2;
    });
    E(ix, c, bad ? 1.8 : 3.4, bad ? 5 : 3.6, 0, 0);
    E(ix - 2.6, c - 2.8, 1.5, 1.5, 1, 0);
    D(ix + 2.5, c + 3, 1, 1);
    PL([[20 + sh, c], [27 + sh, c - 9], [c + sh, c - 12], [42 + sh, c - 9], [49 + sh, c]], 0, 3);
    if (bad) {
      PL([[22 + sh, 35], [25 + sh, 33], [27 + sh, 34]], 0, 1);
      PL([[47 + sh, 36], [44 + sh, 37], [42 + sh, 36]], 0, 1);
      PL([[24 + sh, 38], [27 + sh, 36]], 0, 1);
      PL([[46 + sh, 32], [43 + sh, 33]], 0, 1);
    }
    spark(16, 17, f % 16 < 8 ? 5 : 3);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return sanity_gauge_mono;
},
function(){
const kabuki_theater_mono = (() => {
  // 芝居小屋 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const hall = bake(() => {
    // 太鼓やぐら
    R(26, 12, 18, 11, 0.45);
    R(29, 13, 12, 9, 0, 1);
    E(35, 17.5, 5, 4.6, [0.55, 1]);
    E(35, 17.5, 2.4, 2.2, 0.35, 1);
    R(26, 12, 2, 11, 0.7, 1); R(42, 12, 2, 11, 0.5, 1);
    P([[35, 4], [50, 11], [48, 13], [22, 13], [20, 11]], (x, y) => (y < 7 ? 0.75 : ((x + 40) % 3 < 0.8 ? 0.8 : 0.2)));
    R(33, 3.5, 4, 2.5, 0.9);
    // 大屋根
    P([[20, 21], [50, 21], [62, 32], [64, 31], [63, 35], [7, 35], [6, 31], [8, 32]], (x, y) => {
      if (y < 23) return 0.95;
      if (y > 32) return (x % 3.6) < 1.8 ? 0.9 : 0.15;
      const k = (x - 35) / (y - 6) * 9;
      return ((k % 2.4) + 2.4) % 2.4 < 0.7 ? 0.9 : 0.25;
    });
    R(20, 20, 30, 2, 0.95);
    E(20, 20.5, 2.4, 2.4, [0.4, 1]); E(50, 20.5, 2.4, 2.4, [0.4, 1]);
    // 壁と木戸口
    R(11, 36, 49, 25, 0.92);
    for (const x of [11, 22, 47, 58]) R(x, 36, 2, 25, 0.2, 1);
    R(11, 46, 49, 1.6, 0.35, 1);
    for (let x = 14; x < 21; x += 2.6) L(x, 49, x, 59, 0, 2);
    for (let x = 50; x < 57; x += 2.6) L(x, 49, x, 59, 0, 2);
    R(27, 45, 17, 16, 0);
    R(28, 57, 15, 4, 0.4, 1);
    R(26, 43, 19, 2, 0.75);
    R(8, 61, 55, 3, (x, y) => (y < 62 ? 0.9 : ((x % 6) < 0.6 ? 0.1 : 0.5)));
  });
  function scene(f, t, ph) {
    g.set(hall);
    // のれん
    for (let k = 0; k < 4; k++) {
      const d = Math.sin(ph * 2 + k * 1.3) * 0.9;
      P([[28 + k * 3.9, 45], [31 + k * 3.9, 45], [31 + k * 3.9 + d, 54], [28 + k * 3.9 + d, 54]], (x, y) => (y > 51.5 && y < 52.5 ? 1 : 0.4), 1);
    }
    // 提灯
    for (let k = 0; k < 5; k++) {
      const x = 17 + k * 9 + Math.sin(ph * 2 + k) * 0.7;
      const lit = k % 2 === (f >> 3) % 2;
      E(x, 40.5, 3.5, 4.3, lit ? [0.75, 1] : [0.25, 0.8]);
      R(x - 2, 35.8, 4, 1.2, 0, 1); R(x - 2, 44, 4, 1.2, 0, 1);
      for (const yy of [38.5, 40.5, 42.5]) L(x - 3, yy, x + 3, yy, 0, 1, true);
      if (lit) spark(x - 1, 39.5, 2);
    }
    // のぼり旗
    for (const [x, tone, off] of [[6, 0.4, 0], [57, 0.75, 2.2]]) {
      const left = [], right = [];
      for (let y = 30; y <= 57; y += 3) {
        const d = Math.sin(y * 0.34 - ph * 3 + off) * 1.4 * Math.min(1, (y - 28) / 8);
        left.push([x + 1 + d, y]); right.unshift([x + 8 + d, y]);
      }
      P(left.concat(right), (px, py) => {
        if ((py > 33 && py < 35) || (py > 51 && py < 53)) return 1;
        const w = Math.sin(py * 0.34 - ph * 3 + off);
        return tone + (w > 0.45 ? 0.3 : w < -0.45 ? -0.22 : 0);
      });
      const cx = x + 4.5 + Math.sin(43 * 0.34 - ph * 3 + off) * 1.4;
      P([[cx, 39], [cx + 2.6, 43], [cx, 47], [cx - 2.6, 43]], 1, 1);
      D(cx, 43, 2, 0);
      C(x, 27, x, 62, 0.8, 0.8, 0.8, 1);
      C(x, 28.5, x + 9, 28.5, 0.7, 0.7, 0.6, 1);
      E(x + 0.3, 26, 1.6, 1.6, [0.4, 1], 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return kabuki_theater_mono;
},
function(){
const banyan_gajumaru_mono = (() => {
  // ガジュマル 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function leafTone(k) {
    return (x, y, X, Y) => {
      const u = (X + (Math.floor(Y / 5) & 1) * 3 + k * 2) % 6, v = Y % 5;
      const lit = clamp(1.25 - (y - 4) / 24);
      if ((v === 2 && (u === 1 || u === 2)) || (v === 1 && u === 3)) return lit > 0.6 ? 0.1 : 1;
      return lit * 0.85 + 0.15;
    };
  }
  const trunk = bake(() => {
    P([[25, 30], [46, 30], [43, 46], [47, 57], [57, 63], [42, 62], [36, 58], [30, 63], [13, 63], [24, 56], [28, 46]], (x, y) => (x < 30 ? 0.75 : x > 40 ? 0.25 : 0.45));
    const roots = [[[28, 32], [34, 45], [25, 61]], [[43, 32], [34, 46], [45, 62]], [[36, 34], [41, 48], [37, 62]], [[31, 33], [28, 48], [17, 62]], [[40, 33], [44, 47], [53, 62]]];
    for (const r of roots) {
      C(r[0][0], r[0][1], r[1][0], r[1][1], 2.3, 2, [0.1, 0.95], 1);
      C(r[1][0], r[1][1], r[2][0], r[2][1], 2, 1.6, [0.1, 0.95], 1);
      L(r[0][0] - 1, r[0][1], r[1][0] - 1, r[1][1], 1, 1, true);
      L(r[1][0] - 1, r[1][1], r[2][0] - 1, r[2][1], 1, 1, true);
    }
  });
  function scene(f, t, ph) {
    g.set(trunk);
    const air = [[11, 25, 49], [17, 28, 56], [23, 28, 42], [50, 28, 45], [55, 27, 57], [60, 24, 46]];
    air.forEach((a, k) => {
      const d = 1.6 * Math.sin(ph * 2 + k * 1.7), my = (a[1] + a[2]) / 2;
      C(a[0], a[1], a[0] + d * 0.4, my, 0.7, 0.6, 0.85, 2);
      C(a[0] + d * 0.4, my, a[0] + d, a[2], 0.6, 0.5, 0.85, 2);
      E(a[0] + d, a[2] + 1, 1, 1.4, 0.5, 1);
    });
    const crown = [[18, 22, 13, 10], [52, 22, 12.5, 10], [35, 14, 15, 10], [27, 23, 13, 10], [44, 24, 13, 10]];
    crown.forEach((c, k) => {
      for (let n = 0; n < 11; n++) {
        const a = n / 11 * TAU + k;
        E(c[0] + Math.cos(a) * (c[2] - 2.6), c[1] + Math.sin(a) * (c[3] - 2.4), 3.4, 3, leafTone(k + n), 1);
      }
      E(c[0], c[1], c[2] - 3, c[3] - 2.6, leafTone(k), 0);
    });
    [[15, 41], [52, 37], [35, 50], [58, 53]].forEach((l, k) => {
      const x = l[0] + 2 * Math.sin(ph + k * 2), y = l[1] + 2 * Math.sin(ph * 2 + k);
      const on = Math.sin(ph * 3 + k * 1.9) > 0.2;
      E(x, y, 1.8, 1.8, 0, 1);
      spark(x, y, on ? 6 : 3);
      if (on) for (const d of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) D(x + d[0], y + d[1], 1, 1);
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return banyan_gajumaru_mono;
},
function(){
const atlatl_mono = (() => {
  // 投槍器と投げ槍 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
    const ease = u => u * u * (3 - 2 * u);
    let ang = 0, fly = 0, bend = 0;
    if (f < 20) { const u = ease(f / 20); ang = -0.18 * u; bend = 3 * u; }
    else if (f < 26) { const u = ease((f - 20) / 6); ang = -0.18 + 0.82 * u; bend = 3 + Math.sin(u * Math.PI) * 2; }
    else if (f < 36) { ang = 0.64; fly = Math.min(1, (f - 25) / 4); bend = Math.sin((f - 26) * 2) * 2.5 * (36 - f) / 10; }
    else { const u = ease((f - 36) / 12); ang = 0.64 * (1 - u); }
    const gx = 38, gy = 50, len0 = 25, a0 = Math.PI - 0.34 + ang;
    const hx = gx + len0 * Math.cos(a0), hy = gy + len0 * Math.sin(a0);
    const dx = 0.78, dy = -0.625;
    let bx = f >= 26 && f < 36 ? 16 + fly * 4 : hx, by = f >= 26 && f < 36 ? 42 - fly * 2.5 : hy - 2;
    if (f >= 36 && f < 40) { bx = 20 - (f - 36) * 1.5; by = 36.8 + (f - 36) * 3; }
    // 投槍器
    C(gx, gy, hx, hy, 3, 2.4, [0.1, 0.85]);
    for (let k = 1; k < 5; k++) {
      const x = gx + (hx - gx) * k / 5, y = gy + (hy - gy) * k / 5;
      L(x - 0.6, y - 2.2, x + 0.6, y + 2.2, k % 2 ? 0 : 1, 3, true);
      D(x + 2, y + 0.2, 1, 1, true);
    }
    C(hx, hy, hx - 2, hy - 5, 1.8, 0.8, [0.6, 1]);
    E(gx + 2, gy + 1, 5, 4, [0.1, 0.8]);
    E(gx + 2, gy + 1, 1.9, 1.6, 0, 1);
    C(gx + 5, gy + 3, gx + 10, gy + 9, 1.6, 1.1, 0.35);
    E(gx + 11, gy + 11, 2.2, 2.8, [0.15, 0.85]);
    // 槍
    const len = 45;
    const at = u => [bx + dx * len * u - dy * bend * Math.sin(u * Math.PI), by + dy * len * u + dx * bend * Math.sin(u * Math.PI)];
    for (let k = 0; k < 10; k++) {
      const a = at(k / 10), b = at((k + 1) / 10);
      C(a[0], a[1], b[0], b[1], 1.3, 1.3, k % 2 ? 0.95 : 0.7);
    }
    for (let k = 0; k < 10; k++) {
      const a = at(k / 10), b = at((k + 1) / 10);
      L(a[0], a[1], b[0], b[1], 1, 2);
    }
    const tip = at(1);
    const q = (s, w) => [tip[0] + dx * s - dy * w, tip[1] + dy * s + dx * w];
    P([q(-1, 0), q(2, 3.6), q(9, 0), q(2, -3.6)], (x, y) => ((x - tip[0]) * -dy + (y - tip[1]) * dx > 0 ? 0.35 : 0.95));
    L(tip[0], tip[1], q(8, 0)[0], q(8, 0)[1], 0, 1);
    C(q(-2, 0)[0], q(-2, 0)[1], q(1, 0)[0], q(1, 0)[1], 1.8, 1.8, 0.3, 1);
    for (const side of [1, -1]) {
      const v = (u, w) => { const p = at(u); return [p[0] - dy * w * side, p[1] + dx * w * side]; };
      P([v(0.02, 0.6), v(0, 5.5), v(0.13, 5), v(0.24, 0.6)], side > 0 ? 0.5 : 0.85);
      for (let k = 0; k < 4; k++) L(v(0.04 + k * 0.045, 0.8)[0], v(0.04 + k * 0.045, 0.8)[1], v(0.01 + k * 0.045, 4.6)[0], v(0.01 + k * 0.045, 4.6)[1], 0, 1, true);
    }
    const n = at(0.25); E(n[0], n[1], 1.8, 1.8, [0.4, 1], 1);
    if (f >= 26 && f < 35) {
      for (let k = 0; k < 3; k++) {
        const s = (f - 26) * 1.2 + k * 3, x = 10 + k * 8 + s, y = 29 - k * 7 - s * 0.5;
        const m = 8 - (f - 26) * 0.6;
        L(x, y, x - m * dx, y - m * dy, 0, 2);
      }
    }
    if (f >= 22 && f < 28) spark(hx + 3, hy - 5, 5);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return atlatl_mono;
},
function(){
const drop_spindle_mono = (() => {
  // 手回し紡錘 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
    const sw = 1.6 * Math.sin(ph);
    const cx = 35 + sw;
    // 羊毛
    for (const p of [[25, 12, 8, 6.5], [44, 12, 8, 6], [35, 10, 10, 7], [30, 15, 7, 5], [41, 15, 7, 5]]) E(p[0], p[1], p[2], p[3], [0.5, 1.2]);
    for (let k = 0; k < 11; k++) {
      const x = 22 + (k * 11) % 27, y = 8 + (k * 7) % 9;
      PL([[x - 1.5, y], [x - 0.5, y - 1.3], [x + 1, y - 0.8], [x + 0.8, y + 0.4]], 0, 1, true);
    }
    P([[30, 17], [40, 17], [36 + sw * 0.3, 26], [34 + sw * 0.3, 26]], (x, y) => (((x * 1.4 + y * 0.8 - f / 3) % 3 + 3) % 3 < 0.8 ? 0.3 : 1), 1);
    // 撚り糸
    for (let y = 25; y < 33; y += 0.5) D(35 + sw * (y - 17) / 18, y, ((y * 2 - f + 480) % 4) < 2 ? 1.6 : 1, 1);
    // 軸
    C(cx, 29, cx, 61, 1.4, 1.4, [0.15, 0.95]);
    E(cx, 29, 2.2, 2.2, [0.2, 0.9]);
    PL([[cx, 27], [cx + 2, 26.5], [cx + 2, 29]], 0, 2);
    E(cx, 61, 1.8, 2.6, [0.1, 0.8]);
    // 巻き取った糸
    const grow = Math.sin(t * Math.PI) * 1.6;
    E(cx, 42, 9 + grow, 8, (x, y) => {
      const s = ((y * 1.6 + (x - cx) * 0.7 + f / 2) % 3 + 3) % 3;
      const u = (x - cx) / (9 + grow);
      return s < 0.75 ? 0.15 : u > 0.45 ? 0.65 : 1;
    });
    C(cx, 31.5, cx, 34, 1.4, 1.4, [0.2, 0.95], 1);
    // 円盤の重り
    E(cx, 53.5, 22, 7.5, 0.15);
    E(cx, 51, 22, 7, [0.2, 0.65]);
    E(cx, 51, 19, 5.6, (x, y) => (Math.abs(((x - cx) ** 2 / 361 + (y - 51) ** 2 / 31) - 0.82) < 0.1 ? 0.9 : 0.3), 0);
    for (let k = 0; k < 8; k++) {
      const a = ph * 2 + k * Math.PI / 4;
      const x = cx + Math.cos(a) * 14.5, y = 51 + Math.sin(a) * 4.3;
      if (k % 2) E(x, y, 2.4, 1.4, 0, 1);
      else P([[x - 2.8, y], [x, y - 1.8], [x + 2.8, y], [x, y + 1.8]], 1, 1);
    }
    E(cx, 51, 8, 2.8, 0.75, 1);
    C(cx, 45, cx, 51, 1.4, 1.4, [0.15, 0.95]);
    // 回転の筋
    for (const s of [-1, 1]) {
      const a = (f % 12) / 12 * Math.PI;
      for (let k = 0; k < 9; k++) {
        const b = a * 0.35 + k * 0.05;
        D(cx + s * 26.5 * Math.cos(b), 51 - s * 10 * Math.sin(b + 0.2), k < 5 ? 1.4 : 0.8, 0);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return drop_spindle_mono;
}
]);
