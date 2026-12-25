window.pixelBatch("4801-mono",[
function(){
const gulab_jamun_mono = (() => {
  // グラブジャムン 1bit 12fps 48コマ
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
  const steel = x => x < 13 ? 0.6 : x < 22 ? 0.95 : x < 26 ? 1 : x < 42 ? 0.78 : x < 51 ? 0.52 : 0.3;
  // 銀の碗と高台
  poly([[7, 37], [61, 37], [59, 44], [54, 50], [46, 55], [22, 55], [14, 50], [9, 44]], steel);
  layer(() => poly([[24, 55], [44, 55], [48, 60], [20, 60]], x => steel(x) - 0.12));
  ell(34, 36, 28, 9.5, 0.9);
  ell(34, 36, 25.5, 7.6, 0);
  ell(34, 37, 24, 6.4, (x, y) => ((x + y * 2) % 9 < 2 ? 0.75 : 0.45));
  const ball = (x, y, r, k) => {
    const bob = Math.sin(ph * 2 + k * 1.9) * 0.8;
    layer(() => {
      ell(x, y + bob, r, r - 0.3, [0.0, 0.52]);
      ell(x, y + bob, r - 1, r - 1.3, (lx, ly) => (noise(lx * 1.6 - x, (ly - y - bob) * 1.6) > 0.91 ? 0.05 : null));
      const gl = Math.sin(ph + k) * 1.5;
      ell(x - 3 + gl, y - 4.5 + bob, 2.6, 1.6, 1);
      dot(x - 4.5 + gl, y - 2 + bob, 1, 2);
      // 砕きピスタチオ
      for (const [ax, ay] of [[1.5, -6], [4, -3.5], [-0.5, -3]]) {
        layer(() => poly([[x + ax - 1.3, y + ay + bob], [x + ax, y + ay - 1.4 + bob], [x + ax + 1.4, y + ay + 0.2 + bob], [x + ax, y + ay + 1.2 + bob]], 0.85));
      }
    });
  };
  ball(22, 28, 9, 0);
  ball(46, 28, 9, 1);
  ball(34, 24, 9, 2);
  ball(17, 36, 8.5, 3);
  ball(51, 36, 8.5, 4);
  ball(34, 36, 10, 5);
  // 揺れる蜜と碗のふち
  const wave = x => 41 + Math.sin(x * 0.35 + ph * 2) * 1.2 - Math.pow((x - 34) / 13, 2);
  layer(() => poly([[9, 38], [15, 40], [24, 42], [34, 43], [44, 42], [53, 40], [59, 38], [55, 43], [34, 46], [13, 43]],
    (x, y) => { const w = wave(x); return y < w - 1 ? null : y < w ? 1 : y < w + 1 ? 0 : 0.5; }), 0);
  layer(() => ring(34, 36, 28.5, 10.5, 3, (x, y) => (y > 36 ? (x < 30 ? 1 : x < 48 ? 0.85 : 0.6) : null)));
  line(14, 49, 54, 49, 0.1);
  line(15, 50, 53, 50, 1, 1);
  for (let x = 17; x < 52; x += 6) { dot(x, 52, 1, 3); dot(x + 1.2, 52.8, 0, 2); }
  if (f % 24 < 8) sparkle(13, 41, f % 24 < 4 ? 2 : 1);
  sparkle(56, 19, 1 + (f >> 3) % 3);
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
return gulab_jamun_mono;
},
function(){
const pygmy_marmoset_mono = (() => {
  // ピグミーマーモセット 1bit 12fps 48コマ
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
  const fur = (x, y, b) => (noise(x * 2.2 + y * 0.9, y * 1.1) > 0.78 ? b - 0.4 : b);
  const tilt = 0.2 * Math.sin(ph);
  const sw = Math.sin(ph * 2);
  // 縞のしっぽ
  const tail = [[40, 46], [49, 48], [55, 43], [57 + sw, 35], [55 + sw * 2, 28], [50 + sw * 2, 27], [48 + sw * 2, 31]];
  layer(() => {
    for (let i = 1; i < tail.length; i++) {
      seg(tail[i - 1][0], tail[i - 1][1], tail[i][0], tail[i][1], 3.8, 3.4,
        (x, y) => ((Math.floor((x + y * 1.3) / 3) & 1) ? 0.12 : 0.72));
    }
  });
  // 人の指と手（明るい肌）
  layer(() => {
    seg(32, 58, 32, 34, 7.5, 6.5, x => (x < 29 ? 1 : x < 36 ? 0.93 : x < 38 ? 0.75 : 0.55));
    ell(34, 58, 17, 5, [0.6, 1]);
    path([[27, 49], [31, 50], [36, 49.5]], 0, 2);
    path([[28, 56], [32, 57], [36, 56]], 0.1, 1);
    ell(31, 31, 3.5, 2.6, 1);
    ring(31, 31, 4.3, 3.3, 0.8, 0.1);
  });
  // 胴
  const body = (x, y) => fur(x, y, x + y > 82 ? 0.3 : 0.55);
  layer(() => ell(39, 37, 10, 12, body));
  layer(() => ell(42, 46, 7, 6, body));
  // 腕と脚で抱きつく
  const limb = pts => layer(() => {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 3, 2.5, (x, y) => fur(x, y, 0.6));
    const e = pts[pts.length - 1];
    layer(() => ell(e[0] - 1, e[1], 2.8, 2.6, 0.82));
    line(e[0] - 3.5, e[1] - 0.8, e[0] - 1, e[1] - 0.8, 0, 1);
    line(e[0] - 3.5, e[1] + 1, e[0] - 1, e[1] + 1, 0, 1);
  });
  limb([[41, 34], [35, 41], [28, 39]]);
  limb([[44, 46], [39, 52], [30, 49]]);
  // たてがみと顔
  xf(tilt, 32, 30, 0, 0);
  layer(() => {
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8;
      const r = 13 + (k & 1) * 1.5;
      seg(31, 21, 31 + Math.cos(a) * r, 21 + Math.sin(a) * r, 4.5, 0.6, k & 1 ? 0.4 : 0.62);
    }
    ell(31, 20, 11.5, 10.5, (x, y) => fur(x * 1.3, y * 0.7, 0.6));
    for (let k = 0; k < 14; k++) {
      const a = k * Math.PI / 7 + 0.2;
      line(31 + Math.cos(a) * 9, 22 + Math.sin(a) * 8.5, 31 + Math.cos(a) * 12, 22 + Math.sin(a) * 11.5, k > 6 ? 1 : 0, 1);
    }
  });
  layer(() => ell(31, 23, 8.5, 7.5, [0.82, 1]));
  const blink = f === 30 || f === 31;
  for (const x of [27, 35]) {
    if (blink) line(x - 2, 21, x + 2, 21, 0, 2);
    else {
      ell(x, 21, 2.7, 2.9, 0);
      dot(x - 0.6, 20, 1, 3);
      dot(x + 1, 22.2, 1, 1);
    }
  }
  path([[30, 24.2], [31, 25], [32, 24.2]], 0, 2);
  path([[29, 27], [31, 28], [33, 27]], 0, 2);
  line(23, 14, 27, 16, 1, 2);
  line(39, 14, 35, 16, 1, 2);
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
return pygmy_marmoset_mono;
},
function(){
const nue_mono = (() => {
  // 鵺 1bit 12fps 48コマ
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
  const bob = Math.sin(ph) * 1.2;
  xf(0, 0, 0, 0, bob);
  // 蛇の尾
  const s = Math.sin(ph * 2) * 1.5;
  layer(() => {
    const p = [[44, 36], [54, 36], [58, 29], [55, 22], [50 + s, 17], [53 + s, 11]];
    for (let i = 1; i < p.length; i++) {
      seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 3.2, 2.8,
        (x, y) => ((Math.floor((x - y) / 2.6) & 1) ? 0.25 : 0.95));
    }
    ell(51 + s, 11, 6, 4.5, [0.5, 1]);
    ell(49.5 + s, 10, 1.7, 1.7, 0);
    dot(49 + s, 9.5, 1, 1);
  });
  if (f % 16 < 9) {
    const l = f % 16 < 3 || f % 16 > 6 ? 2 : 4, x = 45 + s;
    wisp([[x - 1, 13], [x - l, 13], [x - l - 1.6, 11.6]], 1);
    wisp([[x - l, 13], [x - l - 1.6, 14.4]], 1);
  }
  // 虎の脚
  const leg = (x, y, dx, far) => layer(() => {
    const col = (lx, ly) => (((ly + lx * 0.4) % 4 + 4) % 4 < 1.6 ? 0 : far ? 0.5 : 0.95);
    seg(x, y, x + dx, y + 11, 4, 3, col);
    ell(x + dx - 1, y + 12, 4.5, 3, far ? 0.55 : 0.95);
    for (let k = 0; k < 3; k++) line(x + dx - 4 + k * 2, y + 13, x + dx - 4.6 + k * 2, y + 15, 0, 1);
  });
  const step = Math.sin(ph * 2);
  leg(28, 38, -1 - step, true);
  leg(48, 37, 1 + step, true);
  // 狸の胴
  const tanu = (x, y) => (noise(x * 1.5 + y, y * 1.8) > 0.72 ? 0.06 : 0.4);
  layer(() => {
    ell(37, 34, 16, 11.5, tanu);
    ell(37, 30, 12, 6, (x, y) => (noise(x * 2, y * 2) > 0.85 ? 0.95 : null), true);
    ell(35, 40, 9, 5, [0.6, 0.95]);
  });
  leg(23, 39, -2 + step, false);
  leg(43, 39, 1 - step, false);
  // 猿の顔
  layer(() => {
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      seg(20, 27, 20 + Math.cos(a) * 14, 27 + Math.sin(a) * 13, 4, 0.5, k > 5 ? 0.35 : 0.18);
    }
    ell(20, 26, 11.5, 11, (x, y) => (noise(x * 2.5, y * 1.2) > 0.75 ? 0.6 : 0.2));
    ell(10, 24, 3, 3.5, 0.9);
    ell(30, 24, 3, 3.5, 0.9);
  });
  layer(() => {
    ell(16.5, 25, 5, 4.5, 0.92);
    ell(23.5, 25, 5, 4.5, 0.92);
    ell(20, 30.5, 7, 5.5, [0.75, 1]);
  });
  for (const x of [16.5, 23.5]) {
    ell(x, 25.4, 2.2, 2.1, 0);
    ell(x, 25.4, 1.4, 1.5, 1);
    line(x, 24.4, x, 26.4, 0, 1);
  }
  line(13, 21, 18, 23.2, 0, 3);
  line(27, 21, 22, 23.2, 0, 3);
  dot(18.6, 29, 0, 2);
  dot(21.4, 29, 0, 2);
  path([[15.5, 31.5], [18, 33], [22, 33], [24.5, 31.5]], 0, 2);
  dot(17.5, 33.6, 1, 2);
  dot(22.5, 33.6, 1, 2);
  home();
  // 渦巻く黒雲
  layer(() => {
    const puff = [[11, 55, 6], [19, 57, 7], [29, 55, 7], [39, 57, 8], [49, 55, 7], [57, 56, 5]];
    puff.forEach((c, i) => ell(c[0] + Math.cos(ph + i) * 1.2, c[1] + Math.sin(ph * 2 + i * 2), c[2], c[2] * 0.72, [0.0, 0.45]));
  });
  for (let i = 0; i < 4; i++) {
    const cx = 14 + i * 13, cy = 56;
    for (let k = 0; k < 11; k++) {
      const a = k * 0.5 + ph * 2 + i, r = 0.8 + k * 0.36;
      dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7, 1, 2);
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
return nue_mono;
},
function(){
const perfumer_mono = (() => {
  // 調香師 1bit 12fps 48コマ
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
  const wave = Math.sin(ph * 3);
  // 白シャツの体
  layer(() => {
    poly([[10, 50], [12, 41], [18, 37], [34, 37], [40, 41], [42, 50]],
      x => (x < 14 ? 0.7 : x < 34 ? 1 : x < 38 ? 0.8 : 0.55));
    poly([[21, 37], [26, 43], [31, 37]], 0.75);
    path([[20, 37], [26, 44], [32, 37]], 0, 2);
    path([[20, 37], [20, 41], [25, 43]], 0, 1);
    path([[32, 37], [32, 41], [27, 43]], 0, 1);
    line(26, 44, 26, 49, 0, 1);
    dot(27.5, 46, 0, 2);
    path([[16, 43], [17, 49]], 0.2, 1);
  });
  // 髪とまとめ髪
  const hair = (x, y) => ((x * 0.8 + y * 0.5 + Math.sin(y * 0.7)) % 4 < 0.9 ? 0.75 : 0.08);
  layer(() => ell(36, 13, 5, 5, hair));
  layer(() => ell(25, 23, 14, 14, hair));
  layer(() => {
    ell(26, 27, 11, 10.5, [0.82, 1]);
    poly([[14, 22], [18, 15], [32, 14], [38, 22], [33, 20], [30, 23], [24, 18], [18, 24]], 0.05);
    path([[19, 17], [23, 15.5], [28, 15]], 0.9, 2);
  });
  const blink = f === 20 || f === 21;
  for (const x of [21, 31]) {
    line(x - 1.6, 24, x + 1.4, 23.6, 0, 1);
    if (blink) line(x - 1.5, 27, x + 1.5, 27, 0, 2);
    else { ell(x, 27, 1.5, 1.9, 0); dot(x - 0.4, 26.3, 1, 2); }
  }
  // 片眼鏡と鎖
  ring(31.3, 27, 5, 5, 0.9, 0);
  dot(29, 24.8, 1, 2);
  path([[35.5, 30], [36.5, 34], [34, 38]], 0, 1);
  dot(18.5, 31.5, 0.4, 3);
  line(25, 33, 28, 33.2, 0, 2);
  // 試香紙を振る腕
  layer(() => {
    seg(38, 43, 45, 44, 3.5, 3, 0.9);
    seg(45, 44, 47, 36 + wave, 3, 2.5, 1);
    ell(47.5, 34 + wave, 3, 3, [0.7, 1]);
  });
  layer(() => seg(48, 33 + wave, 52 + wave * 3, 21, 1.5, 1.5, (x, y) => (y < 24 ? 0.4 : 1)));
  // 香りの渦
  for (let k = 0; k < 30; k++) {
    const t = ((k / 30) + f / 48) % 1;
    const a = t * Math.PI * 5 + ph;
    const x = 54 + Math.cos(a) * (2 + t * 5), y = 26 - t * 19 + Math.sin(a) * 2.5;
    if (y > 4 && (k % 5)) glint(x, y, t < 0.6 ? 2 : 1);
  }
  // 作業台
  layer(() => {
    rect(5, 56, 58, 3, (x, y) => ((x + y * 3) % 11 < 1.2 ? 0.2 : 0.7));
    rect(5, 59, 58, 3, 0.3);
    line(5, 56, 62, 56, 1, 1);
  });
  // 小瓶
  const bottle = (x, h, liquid, round) => layer(() => {
    const glass = (lx, ly) => (ly < 56 - h * 0.62 ? 0.95 : typeof liquid === "function" ? liquid(lx, ly) : liquid);
    if (round) ell(x + 4, 56 - h / 2, 5, h / 2 + 0.5, glass);
    else rect(x, 56 - h, 8, h, glass);
    layer(() => rect(x + 2, 56 - h - 2, 4, 2, 0.9));
    layer(() => rect(x + 1.5, 56 - h - 5, 5, 3, lx => ((lx * 2 | 0) % 2 ? 0.15 : 0.7)));
    line(x + 1.3, 58 - h, x + 1.3, 53, 1, 2);
  });
  bottle(8, 9, 0.3, false);
  bottle(19, 7, (x, y) => ((x + y) % 3 < 1 ? 0.1 : 0.85), true);
  bottle(36, 11, 0.6, false);
  bottle(49, 8, 0.45, true);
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
return perfumer_mono;
},
function(){
const dotera_mono = (() => {
  // 綿入れどてら 1bit 12fps 48コマ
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
  const puff = Math.sin(ph * 2) * 0.8;
  // 格子柄
  const check = (x, y) => {
    const u = ((x + 1) % 7 + 7) % 7, v = ((y + 3) % 7 + 7) % 7;
    const a = Math.floor((x + 1) / 7) & 1, b = Math.floor((y + 3) / 7) & 1;
    if (u < 0.9 || v < 0.9) return a || b ? 1 : 0.1;
    return a && b ? 0.06 : a || b ? 0.48 : 0.9;
  };
  // 袖
  const sleeve = m => layer(() => {
    const X = x => 34 + m * x;
    poly([[X(9), 21], [X(18), 22], [X(27 + puff), 33], [X(28 + puff), 43], [X(25), 47], [X(15), 45], [X(12), 32]], check);
    layer(() => seg(X(27 + puff), 34, X(27 + puff), 43, 1.7, 1.7, 0.08));
    path([[X(13), 26], [X(20), 33], [X(21), 42]], 0, 2);
    path([[X(15), 44], [X(25), 45.5]], 1, 1);
  });
  sleeve(-1);
  sleeve(1);
  // ふくらんだ身頃
  layer(() => {
    poly([[24, 17], [44, 17], [51, 23], [50 + puff, 36], [53 + puff, 50], [52, 58], [46, 61],
      [22, 61], [16, 58], [15 - puff, 50], [18 - puff, 36], [17, 23]], check);
    for (let y = 30; y < 60; y += 9) {
      path([[18, y - 1], [22, y + 1], [27, y]], 0, 1);
      path([[41, y], [46, y + 1], [50, y - 1]], 0, 1);
    }
  });
  // 黒い襟
  layer(() => {
    ell(34, 16, 9, 4.5, 0.06);
    ell(34, 15.5, 6, 2.8, 0.55);
  });
  layer(() => poly([[24, 15], [30, 15], [37, 34], [36, 61], [29, 61], [30, 36]], 0.04));
  layer(() => poly([[38, 15], [44, 15], [40, 33], [39, 61], [33, 61], [33, 35]], 0.04));
  path([[25.5, 16], [31.5, 35], [30.5, 60]], 0.8, 1);
  path([[42.5, 16], [39, 33], [37.8, 60]], 0.8, 1);
  // ひも
  layer(() => {
    ell(34.5, 42, 2.8, 2.2, 1);
    seg(33, 43, 29 + puff, 50, 1.2, 1.2, 0.95);
    seg(36, 43, 41 - puff, 49, 1.2, 1.2, 0.95);
  });
  // ぽかぽかの湯気
  for (let w = 0; w < 3; w++) {
    const bx = [9, 55, 59][w], by = [21, 19, 30][w];
    const t = (f / 48 * 2 + w / 3) % 1;
    const p = [];
    for (let k = 0; k < 9 - t * 6; k++) {
      const y = by - t * 8 - k;
      if (y > 4) p.push([bx + Math.sin(k * 0.8 - ph * 3 + w) * 1.8, y]);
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
return dotera_mono;
},
function(){
const electronic_balance_mono = (() => {
  // 電子てんびん 1bit 12fps 48コマ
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
  const dip = [0, 0, 1, 2, 2, 2, 1, 1][(f % 24) >> 1] || 0;
  // 風よけの奥（薄いガラス）
  layer(() => poly([[14, 12], [22, 6], [54, 6], [54, 38], [46, 44], [14, 44]],
    (x, y) => (((x - y + 200) % 14 < 2) ? 1 : 0.9)));
  path([[22, 7], [22, 37], [53, 37]], 0.1, 1);
  line(15, 43, 22, 37, 0.1, 1);
  // 本体
  layer(() => {
    poly([[9, 46], [15, 40], [53, 40], [59, 46]], 0.95);
    rect(9, 46, 51, 14, (x, y) => (y < 48 ? 0.85 : y > 57 ? 0.3 : x > 52 ? 0.35 : 0.62));
    rect(12, 60, 6, 2, 0.1);
    rect(51, 60, 6, 2, 0.1);
  });
  line(9, 46, 59, 46, 0, 1);
  // 表示窓（数字が点滅）
  layer(() => {
    rect(14, 49, 27, 9, 0.05);
    rect(15, 50, 25, 7, f % 24 < 3 ? 1 : 0.88);
  });
  const digits = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];
  const seed = f % 24 < 8 ? (f >> 1) : 5;
  for (let k = 0; k < 4; k++) {
    const x = 18 + k * 5.3, d = digits[(seed * (k + 3) + k) % 10];
    const s = [[x, 51, x + 2.6, 51], [x + 2.6, 51, x + 2.6, 53], [x + 2.6, 53, x + 2.6, 55], [x, 55, x + 2.6, 55], [x, 53, x, 55], [x, 51, x, 53], [x, 53, x + 2.6, 53]];
    for (let i = 0; i < 7; i++) if (d[i] === '1') line(s[i][0], s[i][1], s[i][2], s[i][3], 0, 2);
  }
  layer(() => ell(46, 53, 2.6, 2.6, [0.6, 1]));
  layer(() => ell(53, 53, 2.6, 2.6, [0.05, 0.5]));
  // 支柱と皿
  layer(() => rect(30, 36 + dip, 8, 8 - dip, x => (x < 32 ? 0.95 : x < 35 ? 0.6 : 0.25)));
  layer(() => {
    ell(34, 35.5 + dip, 17, 5, 0.25);
    ell(34, 34 + dip, 17, 4.6, [0.5, 1]);
    ring(34, 34 + dip, 15, 3.6, 0.8, 0.3);
  });
  // 薬包紙と粉
  layer(() => poly([[20, 34 + dip], [31, 29 + dip], [48, 33 + dip], [36, 39 + dip]], 1));
  line(31, 29 + dip, 36, 39 + dip, 0.1, 1);
  layer(() => {
    poly([[26, 35 + dip], [31, 28 + dip], [34, 25 + dip], [38, 29 + dip], [43, 34 + dip], [34, 36 + dip]],
      (x, y) => (x < 33 ? (noise(x * 2, y * 2) > 0.85 ? 0.3 : 0.92) : 0.55));
    dot(32, 30 + dip, 1, 3);
  });
  // 手前の枠
  const post = (x, y, w, h) => layer(() => rect(x, y, w, h, (lx) => (lx < x + 0.4 ? 1 : 0.5)));
  post(12, 12, 2, 32);
  post(46, 12, 2, 32);
  post(53.5, 7, 1.5, 31);
  layer(() => rect(12, 12, 36, 2, 0.6));
  layer(() => seg(13, 12, 22, 6.5, 0.8, 0.8, 0.9));
  layer(() => seg(47, 12, 54, 7, 0.8, 0.8, 0.6));
  layer(() => rect(27, 8.5, 10, 2.5, 0.15));
  const gx = (f * 2) % 48;
  if (gx < 22) {
    line(16, 18 + gx, 20, 14 + gx, 0.1, 2);
    line(17.5, 18.5 + gx, 21.5, 14.5 + gx, 1, 2);
    line(41, 17 + gx, 44, 14 + gx, 0.1, 2);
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
return electronic_balance_mono;
},
function(){
const syrup_medicine_spoon_mono = (() => {
  // シロップ薬と計量スプーン 1bit 12fps 48コマ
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
  const lvl = Math.sin(ph * 2);
  const amber = (x, y) => (x < 40 ? 0.45 : x < 42.5 ? 0.95 : x < 48 ? 0.22 : 0.06);
  // 茶色の瓶（傾けて注ぐ）
  xf(-2.1, 45, 19, 0, 0);
  layer(() => {
    rect(36, 17, 19, 19, amber);
    ell(45.5, 35, 9.5, 3.5, amber);
    ell(45.5, 17.5, 9.5, 5, amber);
    rect(41, 8, 9, 7, amber);
    rect(40, 6, 11, 3, 0.7);
  });
  layer(() => {
    rect(36, 21, 19, 10, x => (x < 40 ? 0.8 : x < 49 ? 1 : 0.65));
    // ラベルの苺
    layer(() => poly([[41, 24], [44, 23], [46, 25], [48, 23], [51, 24], [49, 28], [46, 30], [43, 28]], 0.22));
    for (const [sx, sy] of [[43.5, 25.5], [46, 27], [48.5, 25.5]]) dot(sx, sy, 1, 1);
    line(46, 23, 47, 21.5, 0, 2);
  });
  home();
  // 匙の柄
  layer(() => {
    seg(34, 47, 46, 50, 2.6, 2.2, 0.75);
    seg(46, 50, 58, 58, 2.2, 3.2, 0.55);
    line(36, 46, 46, 49, 1, 2);
  });
  // 目盛り付き計量匙
  layer(() => {
    poly([[9, 45], [39, 45], [37, 53], [32, 59], [16, 59], [11, 53]],
      x => (x < 13 ? 0.75 : x < 17 ? 1 : x < 30 ? 0.93 : x < 35 ? 0.75 : 0.5));
    ell(24, 45, 15.5, 5.5, 1);
    ring(24, 45, 15.5, 5.5, 0.7, 0.2);
    ell(24, 45, 13.5, 4, 0.7);
  });
  // 中の苺色の薬
  poly([[12, 50 + lvl], [36, 50 + lvl], [35, 53], [31, 57], [17, 57], [13, 53]],
    x => (x < 18 ? 0.55 : x < 30 ? 0.36 : 0.18));
  ell(24, 50 + lvl, 12, 1.8, 0.6);
  line(13, 49.5 + lvl, 35, 49.5 + lvl, 0, 1);
  ell(24 + Math.sin(ph * 4) * 2, 50 + lvl, 4, 1, 1);
  for (let k = 0; k < 3; k++) line(30.5, 47 + k * 4, k === 1 ? 36 : 34, 47 + k * 4, 0, 2);
  line(14, 48, 15.5, 55, 1, 2);
  // 注ぐ流れ
  layer(() => {
    const p = [[32, 27], [27, 29], [24, 33], [23, 39], [23, 49 + lvl]];
    for (let i = 1; i < p.length; i++) {
      const w = Math.sin(ph * 6 + i * 2) * 0.4;
      seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 2.1 + w, 2.1 + w, 0.35);
    }
  });
  for (let k = 0; k < 3; k++) {
    const y = 30 + ((f * 2 + k * 6) % 18);
    line(22.5, y, 22.5, y + 1.6, 1, 2);
  }
  // 艶の滴
  const d = f % 24;
  const dy = d < 12 ? 0 : (d - 12) * 0.9;
  if (d < 21) {
    layer(() => {
      ell(9.5, 48 + dy, 2.2, d < 12 ? 1.5 + d * 0.16 : 2.8, 0.35);
      dot(9, 47.4 + dy, 1, 2);
    });
  }
  if (f % 16 < 8) sparkle(55, 39, f % 16 < 4 ? 2 : 1);
  sparkle(9, 24, 1 + (f >> 3) % 3);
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
return syrup_medicine_spoon_mono;
},
function(){
const bun_hair_mono = (() => {
  // お団子ヘア 1bit 12fps 48コマ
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
  const squash = Math.sin(ph * 2) * 1.1;
  const hair = (x, y) => {
    const s = (x * 0.9 + Math.sin(y * 0.35) * 2.5 + 200) % 5;
    return s < 0.8 ? 0.55 : 0.04;
  };
  // 後ろ髪
  layer(() => {
    ell(34, 37, 21, 20, hair);
    ell(16, 46, 5, 10, hair);
    ell(52, 46, 5, 10, hair);
  });
  // お団子
  const bun = (cx, m) => {
    const cy = 16 + squash * 0.9;
    layer(() => {
      ell(cx, cy, 11 + squash * 0.6, 10.5 - squash * 0.6, (x, y) => {
        const r = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx);
        return ((r * 0.9 + a * 2.4 * m + 40) % 4 < 0.9) ? 0.6 : 0.04;
      });
      for (let k = 0; k < 14; k++) {
        const a = 3.6 + k * 0.1;
        dot(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, 1, 2);
      }
    });
    // 赤い飾り紐（白地に斜め縞）
    layer(() => seg(cx - 7 * m, cy + 7, cx + 7 * m, cy + 9, 2.1, 2.1, (x, y) => ((x + y) % 3 < 1 ? 0.1 : 0.9)));
  };
  bun(19, 1);
  bun(49, -1);
  // 顔
  layer(() => {
    ell(34, 43, 16, 15, [0.86, 1]);
    ell(18, 44, 3, 4, 0.82);
    ell(50, 44, 3, 4, 0.82);
    ell(34, 58, 6, 4, 0.75);
  });
  // 前髪
  layer(() => {
    poly([[17, 40], [19, 30], [26, 24], [42, 24], [49, 30], [51, 40], [46, 34], [43, 37], [38, 32], [34, 37], [29, 32], [24, 37], [21, 34]], hair);
    ell(34, 27, 13, 4, hair);
    path([[23, 30], [28, 26.5], [36, 25.5]], 1, 2);
  });
  const blink = f >= 34 && f < 37;
  for (const x of [27, 41]) {
    if (blink) path([[x - 3, 44], [x, 46], [x + 3, 44]], 0, 2);
    else {
      ell(x, 44, 3, 3.8, 0);
      dot(x - 1, 42.8, 1, 4);
      dot(x + 1.2, 46, 1, 2);
    }
    line(x - 3, 38.8, x + 2, 38.6, 0, 2);
  }
  ell(22, 50, 3, 1.8, 0.55);
  ell(46, 50, 3, 1.8, 0.55);
  path([[31, 51], [33, 53], [35, 53], [37, 51]], 0, 2);
  // 襟
  layer(() => {
    poly([[21, 63], [26, 58], [34, 62], [42, 58], [47, 63]], (x, y) => ((x % 4 < 1.2) !== (y % 4 < 1.2) ? 0.85 : 0.2));
    path([[27, 59], [34, 63], [41, 59]], 1, 3);
  });
  // 飾り紐の房
  const tassel = (x, m) => {
    const s = Math.sin(ph * 2 - 1.2) * 2.5 * m;
    const y = 24 + squash, xm = x + m * 2;
    layer(() => {
      seg(x, y, xm + s * 0.5, y + 9, 1.4, 1.4, 0.7);
      seg(xm + s * 0.5, y + 9, xm + s, y + 17, 1.4, 1.4, 0.7);
      layer(() => ell(x, y, 3, 3, [0.3, 1]));
      layer(() => ell(xm + s, y + 18, 2.4, 2.2, [0.6, 1]));
      layer(() => poly([[xm + s - 2, y + 19.5], [xm + s + 2, y + 19.5], [xm + s + 3.2, y + 26], [xm + s - 3.2, y + 26]],
        lx => ((Math.floor(lx - xm - s + 10) & 1) ? 0.15 : 0.8)));
    });
  };
  tassel(11, -1);
  tassel(57, 1);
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
return bun_hair_mono;
},
function(){
const peg_solitaire_mono = (() => {
  // ペグソリティア 1bit 12fps 48コマ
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
  // 十字形（角を面取り）
  const box = (x, y, x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1 &&
    Math.min(x - x0, x1 - x) + Math.min(y - y0, y1 - y) >= 2.6;
  const cross = (dy, t) => shape(5, 3 + dy, 63, 60 + dy, (x, y) =>
    (box(x, y - dy, 21, 3, 47, 60) || box(x, y - dy, 5, 20, 63, 45) ? t(x, y) : null));
  cross(3, (x) => (x % 5 < 1 ? 0.05 : 0.25));
  // 木目の十字盤
  layer(() => cross(0, (x, y) => {
    const grain = ((y + Math.sin(x * 0.23) * 2.4 + 100) % 7) < 0.8;
    return grain ? 0.4 : x + y < 40 ? 0.92 : 0.8;
  }));
  const pos = (c, r) => [13 + c * 7, 11 + r * 7];
  const valid = (c, r) => (c >= 2 && c <= 4) || (r >= 2 && r <= 4);
  const jumps = [[[3, 1], [3, 3]], [[1, 2], [3, 2]], [[2, 0], [2, 2]], [[1, 4], [1, 2]]];
  const has = {};
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    if (!valid(c, r)) continue;
    const p = pos(c, r);
    ell(p[0], p[1] + 1, 2.9, 2.7, 0);
    ell(p[0], p[1] + 2, 1.9, 1.3, 0.6);
    has[c + ',' + r] = !(c === 3 && r === 3);
  }
  const step = Math.floor(f / 12), t = f % 12;
  for (let k = 0; k < step; k++) {
    const [a, b] = jumps[k];
    has[a] = false;
    has[b] = true;
    has[[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]] = false;
  }
  const [a, b] = jumps[step];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  has[a] = false;
  if (t >= 7) has[mid] = false;
  // 色の違いは模様で表現
  const peg = (x, y, kind) => layer(() => {
    if (kind === 0) ell(x, y, 3.3, 3.3, [0.0, 0.35]);
    else if (kind === 1) ell(x, y, 3.3, 3.3, [0.7, 1]);
    else if (kind === 2) ell(x, y, 3.3, 3.3, [0.25, 0.75]);
    else if (kind === 3) { ell(x, y, 3.3, 3.3, 0.95); ell(x, y, 1.6, 1.6, 0.05); }
    else ell(x, y, 3.3, 3.3, (lx, ly) => ((lx + ly + 100) % 2.4 < 1.2 ? 0.05 : 0.95));
    dot(x - 1.2, y - 1.3, 1, 2);
  });
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    if (has[c + ',' + r]) {
      const p = pos(c, r);
      peg(p[0], p[1] - 1, (c + r * 2) % 5);
    }
  }
  const u = Math.max(0, Math.min(1, (t - 2) / 8));
  const p = pos(a[0], a[1]), q = pos(b[0], b[1]);
  const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u;
  const lift = Math.sin(u * Math.PI) * 6;
  if (lift > 1) ell(x, y + 1, 3, 2, 0.15);
  peg(x, y - 1 - lift, (a[0] + a[1] * 2) % 5);
  if (t >= 7) {
    const m = pos(mid[0], mid[1]);
    const rr = t - 5;
    for (let k = 0; k < 6; k++) {
      const an = k * Math.PI / 3;
      glint(m[0] + Math.cos(an) * rr, m[1] + Math.sin(an) * rr, 2);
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
return peg_solitaire_mono;
},
function(){
const pet_camera_mono = (() => {
  // 見守りペットカメラ 1bit 12fps 48コマ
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
  const turn = Math.sin(ph);
  const dx = turn * 6;
  // 台座
  layer(() => {
    ell(34, 55, 18, 6, 0.35);
    ell(34, 53, 18, 6, [0.7, 1]);
  });
  layer(() => rect(26, 43, 16, 9, x => (x < 29 ? 0.85 : x < 35 ? 1 : x < 39 ? 0.75 : 0.45)));
  rect(29, 55, 10, 2, 0.05);
  // 耳の飾り
  const ear = (x, m) => layer(() => {
    const X = x + dx * 0.5;
    poly([[X - 7, 20], [X + m * 3, 5], [X + 7, 18]], 0.88);
    poly([[X - 3, 17], [X + m * 2, 9], [X + 3, 15]], 0.35);
  });
  ear(21, -1);
  ear(47, 1);
  // 丸い白い頭
  layer(() => ell(34, 29, 19.5, 18, [0.55, 1]));
  layer(() => ell(34 + dx, 29, 12.5 - Math.abs(turn), 11.5, 0.03));
  ring(34 + dx, 29, 11 - Math.abs(turn), 10, 0.7, 0.45);
  layer(() => {
    ell(34 + dx * 1.35, 29, 6.8 - Math.abs(turn), 6.8, [0.1, 0.75]);
    ell(34 + dx * 1.5, 29, 3.2, 3.4, 0);
  });
  ell(32 + dx * 1.4, 26.5, 1.7, 1.7, 1);
  dot(37 + dx * 1.4, 32, 1, 2);
  // 青い灯（点滅）
  const on = f % 16 < 11;
  layer(() => ell(34 + dx * 0.8, 43, 2.8, 2, on ? 1 : 0.2));
  if (f % 16 < 6) {
    glint(34 + dx * 0.8, 49, 2);
    glint(29 + dx * 0.8, 47.5, 2);
    glint(39 + dx * 0.8, 47.5, 2);
  }
  // 飛び出す骨形おやつ
  for (let k = 0; k < 2; k++) {
    const t = ((f + k * 24) % 48) / 24;
    if (t >= 1) continue;
    const m = k ? -1 : 1;
    const x = 34 + m * (8 + t * 18);
    const y = 50 - Math.sin(t * Math.PI) * 16 + t * 7;
    xf(t * Math.PI * 3 * m, x, y, 0, 0);
    layer(() => {
      rect(x - 3, y - 1, 7, 3, 0.85);
      for (const sx of [-3, 3]) { ell(x + sx, y - 1.3, 2, 2, 0.95); ell(x + sx, y + 2, 2, 2, 0.75); }
    });
    home();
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
return pet_camera_mono;
}
]);
