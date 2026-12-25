window.pixelBatch("4811-mono",[
function(){
const mannequin_torso_mono = (() => {
  // 仕立て用トルソー 1bit 12fps 48コマ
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
  const spin = Math.sin(ph);
  const sx = 0.86 + 0.14 * Math.cos(ph * 2);
  const X = x => 34 + x * sx;
  // 黒い三脚
  layer(() => {
    seg(34, 52, 19, 62, 1.8, 1.8, 0.05);
    seg(34, 52, 49, 62, 1.8, 1.8, 0.05);
    seg(34, 52, 34 + spin * 4, 62, 1.8, 1.8, 0.2);
    rect(32, 42, 5, 12, x => (x < 33 ? 0.8 : 0.1));
    ell(34, 52, 4, 2.5, 0.6);
  });
  // 生成り布の胴体
  layer(() => poly([[X(-5), 9], [X(5), 9], [X(6), 15], [X(17), 19], [X(18), 25], [X(14), 31], [X(10), 37], [X(12), 43],
    [X(15), 49], [X(8), 52], [X(-8), 52], [X(-15), 49], [X(-12), 43], [X(-10), 37], [X(-14), 31], [X(-18), 25], [X(-17), 19], [X(-6), 15]],
  (x, y) => {
    const u = (x - 34) / (18 * sx);
    const t = u < -0.75 ? 0.7 : u < -0.3 ? 1 : u < 0.25 ? 0.9 : u < 0.65 ? 0.68 : 0.45;
    return t - (noise(x * 2.3, y * 2.3) > 0.84 ? 0.3 : 0);
  }));
  // 縫い目
  for (let y = 16; y < 52; y += 1.4) {
    const w = y < 26 ? 1 : y < 38 ? 0.75 : 1;
    dot(X(spin * 11 * w), y, 0, 1);
  }
  path([[X(-13), 30], [X(0), 33], [X(13), 30]], 0.1, 1);
  // 首のふたと木の頭
  layer(() => {
    ell(34, 9, 6 * sx, 2.5, 0.3);
    rect(32, 5, 5, 3, x => (x < 34 ? 0.7 : 0.25));
    ell(34.5, 4.5, 3.2, 2, [0.2, 0.9]);
  });
  // 黄色い巻き尺（目盛り付き）
  const sw = Math.sin(ph * 2) * 2.5;
  const tape = pts => layer(() => {
    for (let i = 1; i < pts.length; i++) {
      seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 2.1, 2.1,
        (x, y) => ((y % 3 + 3) % 3 < 0.7 && x > pts[i][0] - 0.6 ? 0 : 1));
    }
  });
  tape([[X(-6), 14], [X(-9), 24], [X(-7) + sw * 0.5, 36], [X(-9) + sw, 47]]);
  tape([[X(6), 14], [X(9), 22], [X(6) - sw * 0.5, 32], [X(8) - sw, 41]]);
  tape([[X(-6), 14], [34, 17], [X(6), 14]]);
  layer(() => rect(X(-9) + sw - 2, 47, 5, 2.4, 0.35));
  // 待ち針
  const pin = (a, y, t) => {
    const c = Math.cos(a + ph);
    if (c < -0.1) return;
    const x = X(Math.sin(a + ph) * 13);
    line(x, y, x + 3, y - 2, 0, 2);
    layer(() => ell(x + 4, y - 3, 1.9, 1.9, t));
  };
  pin(0.8, 24, 0.05);
  pin(-0.9, 42, 0.5);
  pin(2.6, 31, 1);
  pin(3.9, 22, 0.25);
  pin(1.9, 45, 0.05);
  if (f % 24 < 8) sparkle(57, 13, f % 24 < 4 ? 2 : 1);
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
return mannequin_torso_mono;
},
function(){
const butter_tea_mono = (() => {
  // バター茶 1bit 12fps 48コマ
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
  const wood = x => (x < 9 ? 0.3 : x < 17 ? 0.45 : x < 21 ? 0.8 : x < 35 ? 0.3 : x < 47 ? 0.16 : 0.04);
  // 高台と木椀
  layer(() => poly([[23, 55], [45, 55], [48, 61], [20, 61]], x => (x < 27 ? 0.4 : x < 34 ? 0.55 : 0.12)));
  layer(() => poly([[5, 33], [63, 33], [61, 43], [55, 51], [46, 56], [22, 56], [13, 51], [7, 43]],
    (x, y) => ((y + Math.sin(x * 0.2) * 1.5) % 4 < 0.7 ? wood(x) * 0.4 : wood(x))));
  // 模様の帯
  layer(() => poly([[6, 41], [20, 45], [34, 46], [48, 45], [62, 41], [60, 46], [48, 51], [34, 52], [20, 51], [8, 46]], 0.95));
  for (let k = 0; k < 7; k++) {
    const x = 10 + k * 8;
    const y = 49.5 - Math.pow((x - 34) / 13, 2);
    poly([[x - 3, y], [x, y - 3], [x + 3, y], [x, y + 3]], 0);
    dot(x, y, 1, 3);
    dot(x + 4, y, 0, 2);
  }
  // 口縁とお茶
  layer(() => ell(34, 32, 29.5, 12, (x, y) => (y < 30 ? 0.3 : 0.12)));
  ring(34, 32, 29.5, 12, 1.6, 1);
  layer(() => {
    ell(34, 32, 25.5, 9.2, 0.45);
    ell(34, 33, 24, 8, 0.6);
    ell(30, 34, 17, 5.5, 0.72);
  });
  // ゆっくり回る渦
  for (let arm = 0; arm < 2; arm++) {
    for (let k = 0; k < 60; k++) {
      const r = 3 + k * 0.32, a = k * 0.115 + arm * Math.PI - ph;
      dot(34 + Math.cos(a) * r, 32.5 + Math.sin(a) * r * 0.34, 1, k < 36 ? 2 : 1);
    }
  }
  // 溶けるバター
  const melt = Math.sin(ph);
  ell(34, 33, 10 + melt, 3.4 + melt * 0.4, 1);
  layer(() => {
    const h = 5 + melt;
    poly([[28, 33 - h], [33, 30 - h], [40, 32 - h], [35, 35 - h]], 1);
    poly([[28, 33 - h], [35, 35 - h], [35, 35], [28, 33]], 0.75);
    poly([[35, 35 - h], [40, 32 - h], [40, 32], [35, 35]], 0.4);
    path([[28, 33 - h], [35, 35 - h], [40, 32 - h]], 0, 1);
    line(35, 35 - h, 35, 34.5, 0, 1);
  });
  // 湯気
  for (let w = 0; w < 3; w++) {
    const bx = 19 + w * 15;
    const t = (f / 48 * 2 + w * 0.37) % 1;
    const p = [];
    for (let k = 0; k < 10; k++) {
      const y = 19 - t * 7 - k;
      if (y > 4) p.push([bx + Math.sin(k * 0.6 - ph * 2 + w * 2) * 2.2, y]);
    }
    if (p.length > 1) wisp(p, 2);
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
return butter_tea_mono;
},
function(){
const safety_mannequin_mono = (() => {
  // 工事現場の誘導人形 1bit 12fps 48コマ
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
  const th = -0.45 + 0.75 * Math.sin(ph * 2);
  const lit = f % 8 < 5;
  // 台
  layer(() => {
    ell(27, 60, 17, 3.5, 0.1);
    rect(18, 56, 19, 4, 0.45);
  });
  // 脚
  const pants = x0 => x => (x < x0 + 2 ? 0.45 : x < x0 + 6 ? 0.2 : 0.05);
  for (const x0 of [19, 28]) {
    layer(() => {
      rect(x0, 45, 8, 12, pants(x0));
      rect(x0, 51.5, 8, 2.4, 1);
    });
  }
  // 反射ベスト
  layer(() => {
    poly([[18, 29], [37, 29], [40, 34], [39, 47], [16, 47], [15, 34]],
      x => (x < 19 ? 0.5 : x < 24 ? 0.75 : x < 33 ? 0.6 : x < 37 ? 0.45 : 0.3));
    poly([[24, 29], [31, 29], [27.5, 35]], 0.05);
    const shine = (x, y) => (f % 16 < 4 ? 1 : (x + y) % 2 < 1 ? 1 : 0.85);
    layer(() => rect(16, 40, 24, 3, shine));
    layer(() => poly([[19, 30], [22.5, 29], [26, 40], [22.5, 40]], shine));
    layer(() => poly([[32.5, 29], [36, 30], [32.5, 40], [29, 40]], shine));
    line(27.5, 35, 27.5, 39, 0, 2);
  });
  // 下げた腕
  layer(() => {
    seg(16, 33, 11, 43, 3.5, 3, 0.15);
    layer(() => ell(10.5, 45, 3, 3, [0.7, 1]));
  });
  // 頭とヘルメット
  layer(() => ell(27, 22, 10, 9, [0.82, 1]));
  const blink = f === 15 || f === 16;
  for (const x of [23, 31]) {
    if (blink) line(x - 1.4, 22, x + 1.4, 22, 0, 2);
    else { ell(x, 22, 1.6, 1.9, 0); dot(x - 0.4, 21.3, 1, 2); }
  }
  path([[25, 27], [27, 28], [29, 27]], 0, 2);
  ell(19.5, 26, 1.8, 1.2, 0.5);
  ell(34.5, 26, 1.8, 1.2, 0.5);
  layer(() => ell(27, 15, 13, 10, (x, y) => (y > 18 ? null : x < 21 ? 0.95 : x < 33 ? 0.82 : 0.55)));
  layer(() => {
    rect(13, 16, 29, 4, (x, y) => (y < 17 ? 1 : 0.6));
    rect(25, 4, 5, 9, x => (x < 26 ? 1 : 0.75));
    layer(() => ell(27.5, 12, 4, 3, 0.05));
    line(27.5, 10.5, 27.5, 13.5, 1, 2);
    line(25.7, 12, 29.3, 12, 1, 2);
  });
  // 振る腕と赤く光る棒
  const hx = 40 + Math.cos(th) * 10, hy = 33 + Math.sin(th) * 10;
  const ba = th - 0.75;
  const ex = hx + Math.cos(ba) * 14, ey = hy + Math.sin(ba) * 14;
  layer(() => {
    seg(hx + Math.cos(ba) * 2, hy + Math.sin(ba) * 2, ex, ey, 3, 3,
      (x, y, u) => (u < 0.16 ? 0.05 : lit ? (u * 10 % 2.4 < 0.6 ? 0.6 : 0.95) : 0.25));
    if (lit) line(hx + Math.cos(ba) * 5, hy + Math.sin(ba) * 5, ex, ey, 1, 2);
  });
  layer(() => {
    seg(38, 33, hx, hy, 3.8, 3, 0.18);
    line(38, 30.8, hx, hy - 2, 0.8, 1);
    layer(() => ell(hx, hy, 3.2, 3.2, [0.7, 1]));
  });
  if (lit) {
    for (let k = 0; k < 4; k++) {
      const a = ba - 1.6 + k * 1.05;
      wisp([[ex + Math.cos(a) * 5, ey + Math.sin(a) * 5], [ex + Math.cos(a) * 7, ey + Math.sin(a) * 7]], 1);
    }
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
return safety_mannequin_mono;
},
function(){
const aroma_candle_jar_mono = (() => {
  // 瓶入りアロマキャンドル 1bit 12fps 48コマ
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
  // すりガラス瓶と薄紫の蝋
  layer(() => poly([[15, 29], [53, 29], [53, 56], [49, 61], [19, 61], [15, 56]],
    (x, y) => {
      const edge = x < 18 ? 0.6 : x < 23 ? 1 : x < 28 ? 0.92 : x < 44 ? 0.84 : x < 49 ? 0.65 : 0.45;
      if (y >= 36 && y <= 57 && x > 17 && x < 51) return edge * 0.65 - (noise(x * 1.8, y * 1.8) > 0.9 ? 0.3 : 0);
      return edge;
    }));
  line(15.8, 36, 52.2, 36, 0.1, 1);
  line(19.5, 33, 19.5, 56, 1, 3);
  // ラベル
  layer(() => {
    rect(22, 42, 24, 13, 1);
    rect(23.5, 43.5, 21, 0.8, 0.2);
    rect(23.5, 53, 21, 0.8, 0.2);
    line(34, 45, 34, 52, 0, 2);
    path([[34, 51], [30, 48]], 0, 2);
    path([[34, 51], [38, 48]], 0, 2);
    for (const p of [[34, 46], [30, 47], [38, 47]]) ell(p[0], p[1], 1.6, 2, 0.3);
  });
  // 口と蝋
  layer(() => {
    ell(34, 29, 19.5, 6.5, 0.9);
    ell(34, 29, 17, 5, 0.3);
    ell(34, 30.5, 16, 3.8, 0.62);
    ell(31, 30, 8, 2, 0.82);
  });
  // 乾燥花
  const flower = (x, y, t) => layer(() => {
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - 1.5;
      layer(() => ell(x + Math.cos(a) * 2.4, y + Math.sin(a) * 1.8, 1.8, 1.6, t));
    }
    ell(x, y, 1.4, 1.2, t > 0.5 ? 0.05 : 1);
  });
  line(19, 31, 27, 29, 0, 2);
  line(42, 29, 50, 31, 0, 2);
  flower(22, 30, 0.95);
  flower(46, 31, 0.2);
  flower(41, 33, 0.95);
  layer(() => ell(26, 33, 3, 1.5, 0.15));
  layer(() => ell(49, 28, 2.5, 1.5, 0.15));
  // 木芯と炎
  layer(() => rect(33, 26, 2.5, 6, 0.1));
  const fl = [0, 1, 2, 1, 0, -1, -1, 0][(f >> 1) % 8];
  const sway = Math.sin(ph * 4) * 1.2;
  layer(() => {
    poly([[34 + sway, 11 - fl], [37, 17], [39, 21], [37.5, 25], [34, 27], [30.5, 25], [29.5, 21], [31, 17]], 0.62);
    poly([[34 + sway * 0.7, 15 - fl], [37, 21], [36, 25], [34, 26], [32, 25], [31, 21]], 1);
    ell(34, 23.5, 1.4, 2.4, 0.2);
  });
  // 香りの渦
  for (let s = 0; s < 2; s++) {
    const m = s ? 1 : -1;
    for (let k = 0; k < 24; k++) {
      const t = (k / 24 + f / 48) % 1;
      const a = t * Math.PI * 4;
      const x = 34 + m * (11 + t * 8 + Math.cos(a) * 3.5);
      const y = 25 - t * 18 + Math.sin(a) * 2.5;
      if (y > 4 && k % 6) glint(x, y, t < 0.7 ? 2 : 1);
    }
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
return aroma_candle_jar_mono;
},
function(){
const rubber_bands_mono = (() => {
  // 輪ゴムの箱 1bit 12fps 48コマ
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
  const band = (x, y, rx, ry, a, th) => {
    xf(a, x, y, 0, 0);
    layer(() => ring(x, y, rx, ry, th || 2.3, (lx, ly) => (ly < y - ry * 0.35 ? 1 : lx < x ? 0.82 : 0.55)));
    ring(x, y, rx + 0.7, ry + 0.7, 0.7, 0);
    home();
  };
  // 箱の奥ふたと内側
  layer(() => poly([[8, 28], [14, 12], [38, 12], [34, 28]], (x, y) => (y < 15 ? 0.95 : 0.55)));
  layer(() => poly([[8, 29], [15, 23], [44, 23], [38, 30]], 0.1));
  band(20, 26, 8, 3.5, 0.2);
  band(30, 25, 8, 3.5, -0.25);
  band(25, 28, 9, 3.8, 0.05);
  // 黄色い角箱
  layer(() => {
    layer(() => rect(7, 30, 31, 25, (x, y) => (y < 32 || x < 11 ? 1 : x > 33 ? 0.72 : 0.86)));
    layer(() => poly([[38, 30], [45, 23], [45, 47], [38, 55]], 0.4));
  });
  layer(() => {
    rect(12, 37, 21, 12, 1);
    ring(19, 43, 5, 4, 1.4, 0.05);
    ring(26, 43, 5, 4, 1.4, 0.35);
  });
  line(9, 52, 36, 52, 0.2, 2);
  // 伸びて弾ける一本
  if (f < 24) {
    const u = Math.sin(f / 24 * Math.PI / 2);
    const len = 7 + u * 10;
    band(36 + len * 0.72, 27 - len * 0.2, len, Math.max(2.6, 6 - u * 3.4), -0.27, 1.9);
    layer(() => ell(36 + len * 1.45, 27 - len * 0.45, 2.5, 2.5, [0.3, 1]));
  } else if (f < 36) {
    const u = (f - 24) / 12;
    const x = 52 - u * 3, y = 20 + u * u * 26 - Math.sin(u * Math.PI) * 10;
    band(x, y, 9 + Math.sin(u * 14) * 2.5, 6 - Math.sin(u * 14) * 2, u * 5);
    if (u < 0.5) {
      wisp([[39, 19], [42, 22]], 2);
      wisp([[60, 9], [56, 13]], 2);
      wisp([[48, 6], [49, 10]], 2);
    }
  } else {
    const u = (f - 36) / 12;
    const y = 46 - Math.abs(Math.sin(u * Math.PI * 2)) * 10 * (1 - u) - u * 19;
    band(49 - u * 7, y, 9 - u * 2, 5.5 - u * 2, u * 1.2 - 0.3);
  }
  // こぼれた輪
  band(46, 52, 10, 5, -0.2);
  band(54, 57, 8, 4, 0.3);
  band(36, 57, 10, 4.5, 0.12);
  band(20, 58, 9, 3.8, -0.1);
  if (f % 24 < 8) sparkle(10, 33, f % 24 < 4 ? 2 : 1);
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
return rubber_bands_mono;
},
function(){
const harbor_fireworks_mono = (() => {
  // 港の花火夜景 1bit 12fps 48コマ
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
  // 夜空と海のパネル
  poly([[7, 5], [61, 5], [63, 7], [63, 61], [61, 63], [7, 63], [5, 61], [5, 7]],
    (x, y) => (y < 30 ? 0 : y < 43 ? Math.max(0, (y - 30) / 13) * 0.22 : y < 47 ? 0.14 : y < 55 ? 0.07 : 0));
  for (let k = 0; k < 16; k++) {
    const x = 8 + (k * 23) % 52, y = 8 + (k * 11) % 24;
    if ((f + k * 7) % 24 < 16) dot(x, y, 1, k % 4 ? 1 : 2);
  }
  // 花火
  const bursts = [[21, 19, 14, 0], [46, 16, 11, 16], [43, 29, 9, 32]];
  bursts.forEach(([cx, cy, size, off], n) => {
    const t = (f - off + 48) % 48;
    if (t < 6) {
      line(cx, cy + (6 - t) * 3, cx, cy + (6 - t) * 3 + 3, 1, 2);
      return;
    }
    if (t >= 36) return;
    const u = (t - 6) / 30;
    const r = size * Math.min(1, 0.25 + Math.sqrt(u) * 0.95);
    const fall = u * u * 4;
    const spokes = n === 1 ? 12 : 16;
    for (let k = 0; k < spokes; k++) {
      const a = k * Math.PI * 2 / spokes;
      for (let j = u > 0.55 ? 3 : 0; j < 5; j++) {
        if (u > 0.8 && (j + k) % 2) continue;
        const rr = r * (0.3 + j * 0.175);
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr + fall;
        if (x > 6 && x < 62 && y > 6 && y < 41) dot(x, y, 1, j === 4 ? 3 : j > 1 ? 2 : 1);
      }
    }
    if (u < 0.3) ell(cx, cy, 2.5, 2.5, 1);
    for (let k = 0; k < 7; k++) {
      const y = 45 + k * 2 + (k > 3 ? 2 : 0);
      const w = Math.max(0, size * 0.45 * (1 - u) - k * 0.5);
      const x = cx + Math.sin(ph * 4 + k * 2) * 2;
      if (y < 61 && w > 0.4) line(x - w, y, x + w, y, 1, 1);
    }
  });
  // 対岸の街
  const hs = [5, 8, 4, 10, 6, 7, 4, 9, 5, 7, 4];
  hs.forEach((h, i) => {
    const x = 6 + i * 5.2;
    rect(x, 43 - h, 5, h, 0.3);
    rect(x, 43 - h, 5, 0.8, 1);
    rect(x, 43 - h, 0.6, h, 0);
    for (let k = 0; k < h - 2; k += 3) {
      if ((i + k + (f >> 4)) % 4) dot(x + 1.2, 44.5 - h + k, 1, 2);
      if ((i * 3 + k) % 3) dot(x + 3.4, 44.5 - h + k, 1, 2);
    }
  });
  line(5, 43, 63, 43, 1, 1);
  for (let k = 0; k < 9; k++) {
    const x = 9 + k * 6 + Math.sin(ph * 3 + k);
    line(x, 45.5, x + 1.6, 45.5, 1, 1);
  }
  // 停泊する船
  const boat = (x, y, w, mast) => {
    const dy = Math.sin(ph * 2 + x) * 0.8;
    const mx = x + w / 2;
    line(mx, y - mast + dy, mx, y + dy, 1, 2);
    line(mx, y - mast + dy, x + 2, y - 2 + dy, 0.7, 1);
    line(mx, y - mast + dy, x + w - 2, y - 2 + dy, 0.7, 1);
    line(mx - 3, y - mast + 4 + dy, mx + 3, y - mast + 4 + dy, 1, 1);
    dot(mx, y - mast - 1 + dy, 1, f % 24 < 12 ? 3 : 2);
    layer(() => {
      poly([[x, y + dy], [x + w, y + dy], [x + w - 4, y + 5 + dy], [x + 3, y + 5 + dy]], 0.62);
      line(x + 0.5, y + 0.3 + dy, x + w - 0.5, y + 0.3 + dy, 1, 2);
      line(x + 3, y + 3 + dy, x + w - 4, y + 3 + dy, 0, 2);
      layer(() => rect(x + 5, y - 3 + dy, 7, 3, 0.85));
      dot(x + 7, y - 1.6 + dy, 0, 2);
      dot(x + 10, y - 1.6 + dy, 0, 2);
    });
  };
  boat(9, 52, 22, 21);
  boat(39, 55, 20, 18);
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
return harbor_fireworks_mono;
},
function(){
const referee_cards_mono = (() => {
  // レッドとイエローカード 1bit 12fps 48コマ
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
  const ease = a => Math.max(0, Math.min(1, a));
  const up = s => ease(s / 5) * ease((24 - s) / 5);
  const ur = up(f), uy = up((f + 24) % 48);
  const arm = (bx, hx, u, red, m, flash) => {
    const hy = 40 - u * 10;
    const x = hx + m * u * 2;
    // 黒い審判服の袖
    layer(() => {
      seg(bx, 57, bx + m * 2, 50, 6, 5, 0.12);
      seg(bx + m * 2, 50, x, hy + 6, 5, 3.8, 0.18);
      line(bx - 3, 57, x - 3, hy + 9, 0.9, 1);
    });
    layer(() => seg(x - m * 0.5, hy + 8, x, hy + 5, 4, 3.8, 1));
    // カード（赤＝濃い網、黄＝明るい地）
    xf(m * (0.12 + u * 0.1), x, hy, 0, 0);
    layer(() => rect(x - 7, hy - 19, 15, 20, (lx, ly) => {
      if (lx < x - 5.6 || ly < hy - 17.6) return 1;
      if (red) return lx > x + 5 ? 0.08 : lx + ly < x + hy - 13 ? 0.38 : 0.25;
      return lx > x + 5 ? 0.6 : lx + ly < x + hy - 13 ? 1 : 0.86;
    }));
    if (flash) {
      const k = (f % 24) - 5;
      line(x - 7 + k, hy - 6, x - 1 + k, hy - 17, 1, 3);
      line(x - 3 + k, hy - 6, x + 3 + k, hy - 17, 1, 2);
    }
    // 指
    layer(() => ell(x, hy + 3, 5, 4.2, [0.72, 1]));
    layer(() => seg(x + m * 4, hy + 4, x + m * 3, hy - 3, 1.9, 1.7, 0.92));
    line(x - 3, hy + 3, x + 1, hy + 3, 0, 1);
    line(x - 3, hy + 5, x + 1, hy + 5, 0, 1);
    home();
    if (u >= 1) sparkle(x + m * 8, hy - 19, (f % 24) < 12 ? 3 : 2);
  };
  arm(13, 18, ur, true, -1, f >= 5 && f < 12);
  arm(55, 50, uy, false, 1, f >= 29 && f < 36);
  // 笛とひも
  const sw = Math.sin(ph * 2) * 1.5;
  path([[25, 41], [28, 47], [32 + sw, 50]], 0, 3);
  path([[43, 41], [40, 45], [36 + sw, 50]], 0, 3);
  layer(() => {
    ell(32 + sw, 56, 7, 6.5, [0.35, 1]);
    rect(32 + sw, 50, 14, 6, (x, y) => (y < 51.5 ? 1 : y > 54 ? 0.3 : 0.72));
  });
  layer(() => ell(32 + sw, 56, 2.6, 2.6, 0.05));
  rect(37 + sw, 50, 3, 2, 0.05);
  layer(() => ring(33 + sw, 49.5, 2.8, 2.5, 1.2, 0.85));
  if (f % 24 > 6 && f % 24 < 16) {
    for (let k = 0; k < 3; k++) {
      const x = 49 + sw + (f % 3);
      wisp([[x, 50 + k * 4], [x + 3, 50 + k * 4 + (k - 1) * 1.5]], 2);
    }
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
return referee_cards_mono;
},
function(){
const snow_cornice_mono = (() => {
  // 雪庇の張り出し 1bit 12fps 48コマ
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
  // 岩の尾根
  layer(() => {
    poly([[4, 40], [16, 30], [30, 27], [37, 34], [35, 41], [41, 47], [40, 52], [48, 62], [4, 62]],
      (x, y) => (noise(x * 1.3 + y * 0.6, y * 1.3) > 0.7 ? 0.05 : 0.3));
    poly([[4, 40], [16, 30], [14, 44], [20, 52], [12, 62], [4, 62]], (x, y) => ((x - y + 100) % 4 < 1 ? 0.2 : 0.6));
    poly([[25, 32], [37, 34], [35, 41], [41, 47], [40, 52], [48, 62], [31, 62], [33, 48], [26, 42]],
      (x, y) => ((x + y) % 3.4 < 1 ? 0 : 0.15));
    path([[16, 30], [18, 41], [26, 49], [24, 62]], 0, 2);
    path([[20, 37], [27, 40]], 0.95, 2);
    path([[8, 48], [13, 52]], 0.95, 2);
  });
  layer(() => poly([[11, 50], [18, 46], [16, 53], [21, 58], [14, 56]], 0.95));
  layer(() => poly([[30, 47], [34, 44], [34, 56]], 0.82));
  // 雪庇
  layer(() => poly([[4, 37], [12, 29], [20, 21], [29, 16], [39, 15], [48, 17], [56, 22], [61, 28], [62, 34], [59, 39],
    [56, 34], [50, 31], [43, 31], [38, 35], [32, 31], [24, 31], [16, 35], [9, 40], [4, 43]],
  (x, y) => {
    const top = x < 29 ? 37 - (x - 4) * 0.84 : x < 39 ? 15.5 : 15 + Math.pow((x - 39) / 7, 2) * 1.5;
    const d = y - top;
    return d < 5 ? 1 : d < 8 ? 0.92 : d < 11 ? 0.8 : d < 14 ? 0.62 : 0.45;
  }));
  path([[42, 24], [50, 25], [56, 29], [59, 35]], 0.2, 2);
  path([[14, 33], [22, 27], [32, 24], [40, 24]], 0.3, 1);
  // つらら
  for (const [x, y, h] of [[41, 31, 6], [47, 31, 5], [35, 33, 5]]) {
    layer(() => poly([[x - 2, y], [x + 2, y], [x, y + h]], lx => (lx < x ? 1 : 0.65)));
  }
  // 落ちる雪塊
  const t = f;
  if (t >= 10 && t < 38) {
    const u = (t - 10) / 28;
    const x = 55 + u * 2, y = 40 + u * u * 18;
    xf(u * 4, x, y, 0, 0);
    layer(() => poly([[x - 4, y - 2], [x, y - 4], [x + 4, y - 1], [x + 2, y + 3], [x - 3, y + 3]], (lx, ly) => (ly < y ? 1 : 0.7)));
    home();
    if (u > 0.2) { glint(x - 3, y - 7, 2); glint(x + 2, y - 9, 1); }
  } else {
    const s = t < 10 ? t / 10 : (t - 38) / 10;
    layer(() => ell(56, 38, 2 + s * 2, 1.5 + s * 2, [0.55, 1]));
  }
  // 吹き流れる粉雪
  for (let k = 0; k < 30; k++) {
    const u = ((k * 0.137) + f / 48 * (1 + (k % 2))) % 1;
    const x = 22 + u * 40;
    const y = 13 - (k % 6) * 1.5 + u * u * 16 * ((k % 3) * 0.5 + 0.4) + Math.sin(ph * 3 + k);
    glint(x, y, k % 3 ? 2 : 1);
  }
  for (let k = 0; k < 8; k++) {
    const u = (k / 8 + f / 48) % 1;
    glint(49 + Math.sin(k * 5) * 5 + u * 8, 43 + u * 17, 1);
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
return snow_cornice_mono;
},
function(){
const berimbau_mono = (() => {
  // ビリンバウ 1bit 12fps 48コマ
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
  const t = f % 24;
  const hit = t < 12 ? Math.exp(-t / 4) : 0;
  const bend = 9 + hit * 2.5;
  const bx = u => 26 - Math.sin(u * Math.PI) * bend + u * 4;
  const by = u => 4 + u * 56;
  // 弦
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const vib = Math.sin(u * Math.PI) * hit * 2.2 * (f & 1 ? 1 : -1);
    pts.push([27 + u * 4 + vib, 5 + u * 54]);
  }
  path(pts, 0, 2);
  // 弓
  layer(() => {
    for (let i = 0; i < 16; i++) {
      const u = i / 16, v = (i + 1) / 16;
      seg(bx(u), by(u), bx(v), by(v), 1.9 + u * 0.6, 1.9 + v * 0.6, (x, y) => (y % 9 < 2 ? 0.1 : x < bx((y - 4) / 56) ? 0.95 : 0.55));
    }
  });
  for (const [x, y] of [[24, 3], [28, 58]]) {
    layer(() => rect(x, y, 5, 4, (lx, ly) => ((ly - y + 4) % 2 < 1 ? 1 : 0.1)));
  }
  // ひょうたん
  layer(() => ell(30, 47, 13 + hit, 12, [0.12, 0.92]));
  for (let k = 0; k < 26; k++) {
    const a = 0.9 + k * 0.09;
    dot(30 + Math.cos(a) * 9, 46 + Math.sin(a) * 8.5, k % 3 ? 0 : 1, 2);
  }
  layer(() => {
    ell(37, 48, 6, 9, 0.9);
    ell(38, 48, 4.2, 7, 0.15);
    ell(39, 50, 2.2, 4, 0);
  });
  path([[20, 41], [23, 38.5], [28, 38]], 1, 3);
  path([[25, 43], [30, 41], [37, 40]], 0, 3);
  path([[25, 44.6], [30, 42.6], [37, 41.6]], 1, 1);
  // 小石と持つ手
  const push = t < 4 ? 1 : 0;
  layer(() => ell(23 + push, 31, 4, 4.5, [0.15, 0.75]));
  layer(() => {
    ell(18 + push, 34, 4.5, 3.5, [0.7, 1]);
    seg(16, 36, 10, 40, 3, 3.5, 0.88);
  });
  // 棒と打つ手
  const sa = t < 12 ? Math.min(1, t / 6) : Math.max(0, Math.min(1, 1 - (t - 16) / 7));
  const tipx = 30 + sa * 9, tipy = 26 - sa * 5;
  layer(() => seg(tipx, tipy, tipx + 17, tipy - 8 - sa * 4, 1.4, 1.7, 0.6));
  layer(() => {
    ell(tipx + 16, tipy - 8 - sa * 4, 4, 3.8, [0.7, 1]);
    seg(tipx + 17, tipy - 7 - sa * 4, tipx + 19, tipy - 1, 2.8, 3, 0.88);
  });
  if (t < 3) sparkle(30, 27, 3 - t);
  // 音の輪
  for (let k = 0; k < 2; k++) {
    const u = ((f + k * 12) % 24) / 24;
    const r = 15 + u * 9;
    for (let a = -0.75; a <= 0.75; a += 0.07) {
      if (u > 0.65 && Math.round(a * 14) & 1) continue;
      glint(34 + Math.cos(a) * r, 46 + Math.sin(a) * r, u < 0.5 ? 2 : 1);
    }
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
return berimbau_mono;
},
function(){
const penguin_slide_toy_mono = (() => {
  // ペンギンの坂すべり玩具 1bit 12fps 48コマ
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
  // 土台
  layer(() => {
    ell(34, 59, 29, 4, 0.2);
    rect(6, 56, 57, 3, 0.55);
  });
  // 支柱
  const pole = x0 => x => (x < x0 + 1.5 ? 1 : x < x0 + 3 ? 0.6 : 0.2);
  layer(() => rect(29, 14, 5, 44, pole(29)));
  layer(() => rect(47, 25, 4, 32, pole(47)));
  // 階段
  for (let k = 0; k < 8; k++) {
    const x = 6 + k * 2.2, y = 52 - k * 5;
    layer(() => {
      rect(x, y, 9, 3, 0.95);
      rect(x, y + 3, 9, 3, 0.4);
    });
  }
  // くねる滑り台
  const slide = [[25, 17], [40, 18], [55, 25], [52, 31], [38, 33], [31, 38], [36, 43], [52, 45], [56, 50], [46, 55], [13, 55]];
  for (let i = 1; i < slide.length; i++) {
    layer(() => {
      const a = slide[i - 1], b = slide[i];
      seg(a[0], a[1] + 3, b[0], b[1] + 3, 3, 3, 0.25);
      seg(a[0], a[1] + 1.5, b[0], b[1] + 1.5, 2.4, 2.4, 0.72);
      line(a[0], a[1] + 3, b[0], b[1] + 3, 1, 2);
    });
  }
  layer(() => rect(18, 17, 10, 3, 0.9));
  layer(() => rect(31, 6, 2, 9, 0.8));
  layer(() => poly([[33, 4], [43, 7], [33, 11]], f % 12 < 6 ? 0.85 : 0.55));
  // ペンギン三羽
  const lens = [];
  let total = 0;
  for (let i = 1; i < slide.length; i++) {
    const d = Math.hypot(slide[i][0] - slide[i - 1][0], slide[i][1] - slide[i - 1][1]);
    lens.push(d);
    total += d;
  }
  const penguin = (x, y, m, lean) => {
    xf(lean, x, y, 0, 0);
    layer(() => {
      layer(() => {
        ell(x, y - 6, 4.8, 6.2, 0.04);
        ell(x, y - 10, 4.2, 4, 0.04);
      });
      ell(x + m, y - 4.5, 3, 4, 1);
      ell(x + m * 1.4, y - 10.3, 1.9, 1.8, 1);
      seg(x - m * 3, y - 7, x - m * 5, y - 3, 1.2, 1, 0.3);
    });
    dot(x + m * 1.7, y - 10.2, 0, 2);
    layer(() => poly([[x + m * 3, y - 10], [x + m * 7, y - 8.5], [x + m * 3, y - 7]], 0.6));
    layer(() => rect(x - 3, y - 1, 3, 2, 0.75));
    layer(() => rect(x + 1, y - 1, 3, 2, 0.75));
    home();
  };
  for (let n = 0; n < 3; n++) {
    const u = (f / 48 + n / 3) % 1;
    if (u < 0.42) {
      const s = u / 0.42 * 8;
      const k = Math.floor(s), q = s - k;
      const x = 11 + Math.min(7.5, s) * 2.2, y = 57 - k * 5 - Math.min(1, q * 2) * 5 - (q < 0.5 ? Math.sin(q * 2 * Math.PI) * 2 : 0);
      penguin(x, Math.max(18, y), 1, (k & 1 ? 0.18 : -0.18));
    } else {
      let d = (u - 0.42) / 0.58 * total;
      let i = 0;
      while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
      const a = slide[i], b = slide[i + 1], q = Math.min(1, d / lens[i]);
      const m = b[0] >= a[0] ? 1 : -1;
      penguin(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + 1, m, -m * 0.3);
    }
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
return penguin_slide_toy_mono;
}
]);
