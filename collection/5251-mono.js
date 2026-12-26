window.pixelBatch("5251-mono",[
function(){
const dala_horse_mono = (() => {
  // 赤い木彫りの馬飾り　1bit 12fps 48コマ
  const REF = 68, PX = 0, PY = 0, N = 48;
  const S = 156, K = S / REF, NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(NN), layer = new Uint8Array(NN);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const N8 = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1];
  const R2 = N8.concat([-2, 2, -2 * S, 2 * S]);
  const post = [];
  let g = base, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標の形を高解像度で塗る。fn の返り値は明るさ 0(黒)〜1(白)、null は塗らない
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + PX + 0.5) * K, Y = (OY + TY + cx * SA + cy * CA + PY + 0.5) * K;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / K - PY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / K - PX - 0.5 - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (over && !g[i]) continue;
        const t = fn(lx, ly, x, y);
        if (t === null) continue;
        g[i] = t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
        if (x < lx0) lx0 = x; if (x > lx1) lx1 = x; if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    }, over);
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 太さが変わる丸棒。[影, 光] を渡すと円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c[0] + (c[1] - c[0]) * clamp(0.5 - (px * 0.5 + py * 0.7) / r);
    }, over);
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, w, c, over) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c, over); }
  function path(p, w, c, over) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c, over); }
  function disc(x, y, r, c, over) { ell(x, y, r / K, r / K, c, over); }
  // 角丸の四角。[影, 光] を渡すと左上が明るい
  function box(x, y, w, h, c, r, over) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h, q = r || 0;
    shape(a, b, e, f, (lx, ly, px, py) => {
      const ix = lx < a + q ? a + q - lx : lx > e - q ? lx - e + q : 0;
      const iy = ly < b + q ? b + q - ly : ly > f - q ? ly - f + q : 0;
      if (ix * ix + iy * iy > q * q) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      if (ly > f - 1.2 || lx > e - 1.2) return c[0];
      return c[1] - (c[1] - c[0]) * 0.55 * clamp(((lx - a) / w + (ly - b) / h) / 2);
    }, over);
  }
  function rim(src, dst, list, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!src[i] || src[i] === 3 || (src[i - 1] && src[i + 1] && src[i - S] && src[i + S])) continue;
        for (let k = 0; k < list.length; k++) {
          const j = i + list[k], jx = x + (list[k] + 2 * S + 2) % S - 2;
          if (j >= 0 && j < NN && jx > 0 && jx < S - 1 && j >= S && j < NN - S && !src[j] && (!dst || dst[j])) (dst || src)[j] = dst ? 1 : 3;
        }
      }
    }
  }
  // 部品を別の層に描き、下の絵との境目に黒い主線を入れる
  function part(fn, w) {
    layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
    fn();
    g = base;
    if (lx1 < lx0) return;
    rim(layer, base, w === 1 ? N8 : R2, lx0, ly0, lx1, ly1);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) { const i = y * S + x; if (layer[i]) base[i] = layer[i]; }
  }
  // 主線の上に重ねる光や粒。halo は黒または白の縁取り幅(px)
  function fx(fn, halo, haloWhite) { post.push([fn, halo === undefined ? 1 : halo, haloWhite, [CA, SA, OX, OY, TX, TY]]); }
  function spark(x, y, r) {
    fx(() => {
      const d = r / K;
      line(x - d, y, x + d, y, 2, 1);
      line(x, y - d, x, y + d, 2, 1);
      disc(x, y, Math.max(2, r * 0.38), 1);
    }, 1);
  }
  function render(f) {
    base.fill(0); post.length = 0; g = base; xf(0);
    scene(f);
    rim(base, null, R2, 1, 1, S - 2, S - 2);
    for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
    for (const p of post) {
      [CA, SA, OX, OY, TX, TY] = p[3];
      layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
      p[0]();
      g = base;
      if (lx1 < lx0) continue;
      const hc = p[2] ? WHITE : BLACK;
      for (let y = ly0; y <= ly1; y++) {
        for (let x = lx0; x <= lx1; x++) {
          const i = y * S + x;
          if (!layer[i]) continue;
          if (p[1] && x > 2 && y > 2 && x < S - 3 && y < S - 3) {
            const list = p[1] > 1 ? R2 : N8;
            for (let k = 0; k < list.length; k++) if (!layer[i + list[k]]) out[i + list[k]] = hc;
          }
          out[i] = layer[i] === 2 ? WHITE : BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function flower(x, y, on, mode) {
    for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
      ell(x + a, y + b, 2, 2, 0);
      ell(x + a, y + b, 1.35, 1.35, on ? 1 : mode);
    }
    ell(x, y, 1.6, 1.6, 0);
    ell(x, y, 0.9, 0.9, on ? 0.5 : 1);
  }
  function scene(f) {
    const ph = f * TAU / N, tilt = 0.07 * Math.sin(ph), lit = Math.floor(f / 8) % 3;
    const paint = (x, y) => 0.34 - (x - 8) / 260 - (y - 26) / 150;
    part(() => {
      poly([[20, 40], [28, 40], [27, 57], [21, 57]], 0.08);
      poly([[42, 40], [50, 40], [49, 57], [43, 57]], 0.08);
    });
    part(() => {
      ell(30, 37, 20, 11.5, [0.04, 0.55]);
      poly([[10, 34], [20, 34], [20, 44], [16, 62], [9, 62], [11, 46]], paint);
      poly([[36, 36], [50, 34], [52, 46], [50, 62], [43, 62], [41, 46]], paint);
      poly([[10, 36], [15, 29], [22, 28], [16, 40]], 0.36);
    });
    path([[11.5, 40], [13, 33], [18, 30]], 2, 1, true);
    path([[11, 58], [12.5, 47], [14, 43]], 2, 1, true);
    path([[45, 57], [44, 47], [43, 43]], 2, 1, true);
    xf(tilt, 44, 36);
    part(() => {
      poly([[34, 31], [38, 18], [44, 10], [52, 10], [62, 20], [62, 25], [58, 28], [51, 22], [52, 34], [50, 40], [40, 40]], (x, y) => 0.42 - (y - 10) / 110);
      poly([[43, 12], [44, 4], [49, 11]], 0.3);
    });
    const mane = [0, 1, 0.45];
    for (let i = 0; i < 6; i++) {
      const x = 42 - i * 1.6, y = 12 + i * 3.6;
      seg(x, y, x + 3.8, y + 1.7, 1.8, 1.4, 0);
      seg(x + 0.3, y + 0.1, x + 3.4, y + 1.5, 0.95, 0.65, mane[i % 3]);
    }
    line(54, 15, 58, 25, 4, 0); line(54, 15, 58, 25, 2, 1);
    line(54, 16, 46, 28, 3, 0); line(54, 16, 46, 28, 1.6, 1);
    ell(51.3, 16.2, 3, 3, 0);
    ell(51.3, 16.2, 2.3, 2.3, 1);
    ell(51.7, 16.3, 1.2, 1.3, 0);
    disc(51.3, 15.7, 1.3, 1);
    line(60, 23, 60, 24.5, 3, 0);
    path([[45.5, 8], [46, 10]], 2, 1);
    path([[50, 34], [47, 38], [42, 37]], 2, 1);
    xf(0);
    part(() => {
      poly([[19, 26.5], [41, 26.5], [40, 40], [35.5, 44], [30, 41], [25, 44], [20, 40]], (x, y) => 1 - Math.max(0, y - 37) / 16);
      box(20, 27, 21, 3, 0.25);
    });
    for (let x = 22; x < 40; x += 3) disc(x, 28.2, 2.4, 1);
    line(26, 40.5, 28, 37.5, 2.5, 0); line(34, 40.5, 32, 37.5, 2.5, 0);
    flower(30, 35, lit === 0, 0.2);
    flower(23, 34.5, lit === 1, 0.55);
    flower(37, 34.5, lit === 2, 0.4);
    for (const [x, y] of [[14, 36], [12.5, 55], [46.5, 55], [47.5, 41]]) {
      disc(x, y, 3.6, 1); disc(x + 1.3, y + 1.3, 2.4, 1); disc(x - 1.3, y + 1.3, 2.4, 1); disc(x, y + 2.6, 3, 1); disc(x, y + 1.3, 2.2, 0);
    }
    line(10, 58.8, 16, 58.8, 3, 1);
    line(43.5, 58.8, 50, 58.8, 3, 1);
    const spot = [[30, 31], [23, 30], [37, 30]][lit];
    if (f % 8 < 5) spark(spot[0] + 1, spot[1], f % 8 === 2 ? 8 : 5);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dala_horse_mono;
},
function(){
const dogu_figure_mono = (() => {
  // 遮光器の土偶　1bit 12fps 48コマ
  const REF = 72, PX = 2, PY = 2, N = 48;
  const S = 156, K = S / REF, NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(NN), layer = new Uint8Array(NN);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const N8 = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1];
  const R2 = N8.concat([-2, 2, -2 * S, 2 * S]);
  const post = [];
  let g = base, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標の形を高解像度で塗る。fn の返り値は明るさ 0(黒)〜1(白)、null は塗らない
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + PX + 0.5) * K, Y = (OY + TY + cx * SA + cy * CA + PY + 0.5) * K;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / K - PY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / K - PX - 0.5 - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (over && !g[i]) continue;
        const t = fn(lx, ly, x, y);
        if (t === null) continue;
        g[i] = t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
        if (x < lx0) lx0 = x; if (x > lx1) lx1 = x; if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    }, over);
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 太さが変わる丸棒。[影, 光] を渡すと円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c[0] + (c[1] - c[0]) * clamp(0.5 - (px * 0.5 + py * 0.7) / r);
    }, over);
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, w, c, over) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c, over); }
  function path(p, w, c, over) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c, over); }
  function disc(x, y, r, c, over) { ell(x, y, r / K, r / K, c, over); }
  // 角丸の四角。[影, 光] を渡すと左上が明るい
  function box(x, y, w, h, c, r, over) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h, q = r || 0;
    shape(a, b, e, f, (lx, ly, px, py) => {
      const ix = lx < a + q ? a + q - lx : lx > e - q ? lx - e + q : 0;
      const iy = ly < b + q ? b + q - ly : ly > f - q ? ly - f + q : 0;
      if (ix * ix + iy * iy > q * q) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      if (ly > f - 1.2 || lx > e - 1.2) return c[0];
      return c[1] - (c[1] - c[0]) * 0.55 * clamp(((lx - a) / w + (ly - b) / h) / 2);
    }, over);
  }
  function rim(src, dst, list, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!src[i] || src[i] === 3 || (src[i - 1] && src[i + 1] && src[i - S] && src[i + S])) continue;
        for (let k = 0; k < list.length; k++) {
          const j = i + list[k], jx = x + (list[k] + 2 * S + 2) % S - 2;
          if (j >= 0 && j < NN && jx > 0 && jx < S - 1 && j >= S && j < NN - S && !src[j] && (!dst || dst[j])) (dst || src)[j] = dst ? 1 : 3;
        }
      }
    }
  }
  // 部品を別の層に描き、下の絵との境目に黒い主線を入れる
  function part(fn, w) {
    layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
    fn();
    g = base;
    if (lx1 < lx0) return;
    rim(layer, base, w === 1 ? N8 : R2, lx0, ly0, lx1, ly1);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) { const i = y * S + x; if (layer[i]) base[i] = layer[i]; }
  }
  // 主線の上に重ねる光や粒。halo は黒または白の縁取り幅(px)
  function fx(fn, halo, haloWhite) { post.push([fn, halo === undefined ? 1 : halo, haloWhite, [CA, SA, OX, OY, TX, TY]]); }
  function spark(x, y, r) {
    fx(() => {
      const d = r / K;
      line(x - d, y, x + d, y, 2, 1);
      line(x, y - d, x, y + d, 2, 1);
      disc(x, y, Math.max(2, r * 0.38), 1);
    }, 1);
  }
  function render(f) {
    base.fill(0); post.length = 0; g = base; xf(0);
    scene(f);
    rim(base, null, R2, 1, 1, S - 2, S - 2);
    for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
    for (const p of post) {
      [CA, SA, OX, OY, TX, TY] = p[3];
      layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
      p[0]();
      g = base;
      if (lx1 < lx0) continue;
      const hc = p[2] ? WHITE : BLACK;
      for (let y = ly0; y <= ly1; y++) {
        for (let x = lx0; x <= lx1; x++) {
          const i = y * S + x;
          if (!layer[i]) continue;
          if (p[1] && x > 2 && y > 2 && x < S - 3 && y < S - 3) {
            const list = p[1] > 1 ? R2 : N8;
            for (let k = 0; k < list.length; k++) if (!layer[i + list[k]]) out[i + list[k]] = hc;
          }
          out[i] = layer[i] === 2 ? WHITE : BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const glow = Math.sin(ph * 2) > 0.3 ? 2 : Math.sin(ph * 2) > -0.4 ? 1 : 0;
    const bob = Math.sin(ph) > 0.5 ? -1 : 0;
    const CL = [0.06, 0.82], HI = [0.3, 1];
    xf(0, 0, 0, 0, bob);
    part(() => {
      ell(25, 52, 7.5, 9, CL); ell(43, 52, 7.5, 9, CL);
      ell(24, 60, 5.5, 3, CL); ell(44, 60, 5.5, 3, CL);
    });
    part(() => { ell(14, 38, 5.5, 8, CL); ell(54, 38, 5.5, 8, CL); });
    part(() => { ell(12, 45, 3.5, 3, CL); ell(56, 45, 3.5, 3, CL); });
    part(() => {
      poly([[18, 31], [50, 31], [43, 42], [42, 45], [48, 52], [20, 52], [26, 45], [25, 42]], (x, y) => 0.86 - (x - 20) / 42 - Math.max(0, y - 40) / 80);
    });
    part(() => { ell(19, 33, 7.5, 5.5, CL); ell(49, 33, 7.5, 5.5, CL); });
    part(() => {
      ell(34, 8, 5.5, 4.5, CL);
      ell(27, 11, 3.5, 3.5, CL); ell(41, 11, 3.5, 3.5, CL);
      box(25, 10, 19, 5, [0.2, 0.75], 1);
    });
    line(25, 13, 43, 13, 2, 0);
    for (let x = 27; x <= 41; x += 3.5) disc(x, 11.3, 2.6, 0);
    ell(34, 7.5, 2, 2, 0); ell(34, 7.5, 0.9, 0.9, 1);
    part(() => { ell(34, 22, 17, 11, CL); });
    part(() => { ell(25.5, 22, 8, 7, HI); });
    part(() => { ell(42.5, 22, 8, 7, HI); });
    for (const x of [25.5, 42.5]) {
      ell(x, 22, 6.3, 5.3, 0);
      ell(x, 22, 5.3, 4.3, [0.25, 0.85]);
      line(x - 5.5, 22, x + 5.5, 22, 4, 0);
      if (glow) line(x - 4.4, 22.1, x + 4.4, 22.1, glow === 2 ? 2 : 1, glow === 2 ? 1 : 0.5);
      if (glow === 2) line(x - 4, 20.6, x + 4, 20.6, 1, 0.5);
    }
    ell(34, 26.5, 1.6, 1.2, 1);
    ell(34, 29.8, 2.2, 1.4, 0);
    path([[29, 31.5], [34, 33], [39, 31.5]], 1.5, 0, true);
    const wave = Math.floor(f / 6) % 4;
    const rows = [
      [[29, 35], [31, 36], [33, 37], [35, 37], [37, 36], [39, 35]],
      [[34, 40], [34, 42.3], [34, 44.6], [31, 40], [37, 40]],
      [[25, 48], [28, 47], [31, 47], [34, 47], [37, 47], [40, 47], [43, 48]],
      [[16, 32], [19, 30], [22, 32], [19, 35], [49, 30], [46, 32], [52, 32], [49, 35], [22, 52], [25, 54], [46, 52], [43, 54]]
    ];
    rows.forEach((r, k) => {
      for (const [x, y] of r) {
        if (k === wave) { disc(x, y + 0.3, 4, 0, true); line(x - 0.3, y + 0.1, x + 0.3, y + 0.7, 2, 1, true); }
        else { disc(x, y, 3, 0, true); disc(x + 0.2, y + 0.8, 1.6, 1, true); }
      }
    });
    path([[11, 37], [17, 40]], 1.5, 0, true); path([[57, 37], [51, 40]], 1.5, 0, true);
    path([[20, 56], [30, 56]], 1.5, 0, true); path([[38, 56], [48, 56]], 1.5, 0, true);
    xf(0);
    if (glow === 2) {
      spark(21, 23 + bob, 6);
      spark(47, 23 + bob, 6);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dogu_figure_mono;
},
function(){
const harmonium_mono = (() => {
  // 手漕ぎふいごのハルモニウム　1bit 12fps 48コマ
  const REF = 68, PX = 0, PY = 0, N = 48;
  const S = 156, K = S / REF, NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(NN), layer = new Uint8Array(NN);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const N8 = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1];
  const R2 = N8.concat([-2, 2, -2 * S, 2 * S]);
  const post = [];
  let g = base, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標の形を高解像度で塗る。fn の返り値は明るさ 0(黒)〜1(白)、null は塗らない
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + PX + 0.5) * K, Y = (OY + TY + cx * SA + cy * CA + PY + 0.5) * K;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / K - PY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / K - PX - 0.5 - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (over && !g[i]) continue;
        const t = fn(lx, ly, x, y);
        if (t === null) continue;
        g[i] = t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
        if (x < lx0) lx0 = x; if (x > lx1) lx1 = x; if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    }, over);
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 太さが変わる丸棒。[影, 光] を渡すと円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c[0] + (c[1] - c[0]) * clamp(0.5 - (px * 0.5 + py * 0.7) / r);
    }, over);
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, w, c, over) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c, over); }
  function path(p, w, c, over) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c, over); }
  function disc(x, y, r, c, over) { ell(x, y, r / K, r / K, c, over); }
  // 角丸の四角。[影, 光] を渡すと左上が明るい
  function box(x, y, w, h, c, r, over) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h, q = r || 0;
    shape(a, b, e, f, (lx, ly, px, py) => {
      const ix = lx < a + q ? a + q - lx : lx > e - q ? lx - e + q : 0;
      const iy = ly < b + q ? b + q - ly : ly > f - q ? ly - f + q : 0;
      if (ix * ix + iy * iy > q * q) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      if (ly > f - 1.2 || lx > e - 1.2) return c[0];
      return c[1] - (c[1] - c[0]) * 0.55 * clamp(((lx - a) / w + (ly - b) / h) / 2);
    }, over);
  }
  function rim(src, dst, list, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!src[i] || src[i] === 3 || (src[i - 1] && src[i + 1] && src[i - S] && src[i + S])) continue;
        for (let k = 0; k < list.length; k++) {
          const j = i + list[k], jx = x + (list[k] + 2 * S + 2) % S - 2;
          if (j >= 0 && j < NN && jx > 0 && jx < S - 1 && j >= S && j < NN - S && !src[j] && (!dst || dst[j])) (dst || src)[j] = dst ? 1 : 3;
        }
      }
    }
  }
  // 部品を別の層に描き、下の絵との境目に黒い主線を入れる
  function part(fn, w) {
    layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
    fn();
    g = base;
    if (lx1 < lx0) return;
    rim(layer, base, w === 1 ? N8 : R2, lx0, ly0, lx1, ly1);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) { const i = y * S + x; if (layer[i]) base[i] = layer[i]; }
  }
  // 主線の上に重ねる光や粒。halo は黒または白の縁取り幅(px)
  function fx(fn, halo, haloWhite) { post.push([fn, halo === undefined ? 1 : halo, haloWhite, [CA, SA, OX, OY, TX, TY]]); }
  function spark(x, y, r) {
    fx(() => {
      const d = r / K;
      line(x - d, y, x + d, y, 2, 1);
      line(x, y - d, x, y + d, 2, 1);
      disc(x, y, Math.max(2, r * 0.38), 1);
    }, 1);
  }
  function render(f) {
    base.fill(0); post.length = 0; g = base; xf(0);
    scene(f);
    rim(base, null, R2, 1, 1, S - 2, S - 2);
    for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
    for (const p of post) {
      [CA, SA, OX, OY, TX, TY] = p[3];
      layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
      p[0]();
      g = base;
      if (lx1 < lx0) continue;
      const hc = p[2] ? WHITE : BLACK;
      for (let y = ly0; y <= ly1; y++) {
        for (let x = lx0; x <= lx1; x++) {
          const i = y * S + x;
          if (!layer[i]) continue;
          if (p[1] && x > 2 && y > 2 && x < S - 3 && y < S - 3) {
            const list = p[1] > 1 ? R2 : N8;
            for (let k = 0; k < list.length; k++) if (!layer[i + list[k]]) out[i + list[k]] = hc;
          }
          out[i] = layer[i] === 2 ? WHITE : BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function note(x, y) {
    fx(() => {
      ell(x + 0.8, y + 3.6, 1.6, 1.2, 0);
      line(x + 2.1, y + 3.4, x + 2.1, y - 0.3, 2, 0);
      path([[x + 2.1, y - 0.3], [x + 3.8, y + 0.4], [x + 4.2, y + 1.8]], 2, 0);
    }, 2, true);
  }
  function hand(dy, hx) {
    part(() => { seg(hx + 6, 54, hx + 8, 60, 4, 4, (x, y, px, py) => (px + py) % 6 < 2 ? 0 : 0.45); });
    part(() => {
      seg(hx + 3, 45 + dy, hx + 6, 54, 3.4, 3.6, [0.55, 1]);
      ell(hx + 3, 43 + dy, 5, 3.6, [0.6, 1]);
    });
    for (let k = -1; k <= 2; k++) part(() => { seg(hx + k * 2.6, 42 + dy, hx + k * 2.6 - 1, 37 + dy + (k === -1 ? 0 : 1), 1.15, 1.05, [0.65, 1]); });
    line(hx + 3.8, 53, hx + 8.6, 52.2, 2.5, 0);
  }
  function scene(f) {
    const ph = f * TAU / N;
    const open = Math.round(5 + 4 * Math.sin(ph * 2));
    const key = [0, 1, 2, 4, 3, 5, 4, 2][Math.floor(f / 6) % 8];
    const press = f % 6 < 4 ? 1 : 0;
    const top = 22 - open;
    part(() => {
      poly([[10, 27], [56, top + 2], [56, 29], [10, 29]], (x, y) => {
        const edge = 27 - (x - 10) / 46 * (25 - top);
        const k = (y - edge) / Math.max(1, 29 - edge);
        return Math.floor(k * 5) % 2 ? 0.08 : 0.6;
      });
    });
    part(() => { seg(10, 26, 57, top, 2.2, 2.2, [0.15, 0.85]); });
    part(() => {
      box(7, 28, 54, 29, (x, y) => {
        if (y < 29.6) return 0.9;
        if (y > 54.5 || x > 58) return 0.12;
        return Math.sin(y * 2.1 + Math.sin(x * 0.23) * 2.4) > 0.8 ? 0.14 : 0.46 - (x - 7) / 300;
      }, 2);
    });
    part(() => { box(9, 57, 8, 5, [0.1, 0.55], 1); });
    part(() => { box(51, 57, 8, 5, [0.1, 0.55], 1); });
    part(() => { box(11, 31, 46, 11, 1); });
    for (let i = 0; i < 9; i++) {
      const x = 11 + i * 5;
      const down = i === key + 2 && press;
      if (down) { box(x, 31, 5, 2, 0); box(x, 33, 5, 9, 0.62); }
      else line(x, 40.6, x + 4, 40.6, 2, 0.6);
      if (i < 8) line(x + 4.2, 31, x + 4.2, 41.5, 1.5, 0);
    }
    for (let i = 0; i < 8; i++) {
      if (i === 2 || i === 6) continue;
      box(14 + i * 5, 31, 3, 6, 0);
      line(15 + i * 5, 31.5, 15 + i * 5, 34, 1.2, 1);
    }
    line(9, 43, 58, 43, 3, 0);
    line(9, 44.4, 58, 44.4, 2, 1);
    part(() => { box(13, 46, 42, 8, 0.08, 2); });
    for (let x = 17; x < 52; x += 7) {
      ell(x, 50, 1.9, 1.9, 1); disc(x, 50, 2.6, 0);
      for (const [a, b] of [[-1.9, -1.6], [1.9, -1.6], [-1.9, 1.6], [1.9, 1.6]]) disc(x + a, 50 + b, 1.8, 1);
      disc(x + 3.5, 50, 2, 0.6);
    }
    for (const [x, y] of [[9.5, 30.5], [57.5, 30.5], [9.5, 54], [57.5, 54]]) disc(x, y, 3.4, 1);
    const hy = Math.round(26 - (25 - top) * (44 / 47));
    part(() => { seg(58, hy - 4, 62, hy - 4, 3, 3, (x, y, px, py) => (px + py) % 6 < 2 ? 0 : 0.45); });
    part(() => {
      seg(52, hy - 3, 58, hy - 4, 2.4, 2.4, [0.55, 1]);
      ell(50, hy - 2, 4.5, 3.2, [0.6, 1]);
      seg(47, hy - 2, 45, hy + 1, 1.3, 1.1, [0.6, 1]);
    });
    line(57.6, hy - 6.4, 57.6, hy - 1.6, 2.5, 0);
    hand(press, 23 + key * 5);
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      note(Math.round(10 + k * 9 + Math.sin(t * TAU) * 2), Math.round(18 - t * 11));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return harmonium_mono;
},
function(){
const ney_flute_mono = (() => {
  // 葦笛ネイ　1bit 12fps 48コマ
  const REF = 72, PX = 2, PY = 2, N = 48;
  const S = 156, K = S / REF, NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(NN), layer = new Uint8Array(NN);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const N8 = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1];
  const R2 = N8.concat([-2, 2, -2 * S, 2 * S]);
  const post = [];
  let g = base, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標の形を高解像度で塗る。fn の返り値は明るさ 0(黒)〜1(白)、null は塗らない
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + PX + 0.5) * K, Y = (OY + TY + cx * SA + cy * CA + PY + 0.5) * K;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / K - PY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / K - PX - 0.5 - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (over && !g[i]) continue;
        const t = fn(lx, ly, x, y);
        if (t === null) continue;
        g[i] = t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
        if (x < lx0) lx0 = x; if (x > lx1) lx1 = x; if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    }, over);
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 太さが変わる丸棒。[影, 光] を渡すと円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c[0] + (c[1] - c[0]) * clamp(0.5 - (px * 0.5 + py * 0.7) / r);
    }, over);
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, w, c, over) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c, over); }
  function path(p, w, c, over) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c, over); }
  function disc(x, y, r, c, over) { ell(x, y, r / K, r / K, c, over); }
  // 角丸の四角。[影, 光] を渡すと左上が明るい
  function box(x, y, w, h, c, r, over) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h, q = r || 0;
    shape(a, b, e, f, (lx, ly, px, py) => {
      const ix = lx < a + q ? a + q - lx : lx > e - q ? lx - e + q : 0;
      const iy = ly < b + q ? b + q - ly : ly > f - q ? ly - f + q : 0;
      if (ix * ix + iy * iy > q * q) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      if (ly > f - 1.2 || lx > e - 1.2) return c[0];
      return c[1] - (c[1] - c[0]) * 0.55 * clamp(((lx - a) / w + (ly - b) / h) / 2);
    }, over);
  }
  function rim(src, dst, list, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!src[i] || src[i] === 3 || (src[i - 1] && src[i + 1] && src[i - S] && src[i + S])) continue;
        for (let k = 0; k < list.length; k++) {
          const j = i + list[k], jx = x + (list[k] + 2 * S + 2) % S - 2;
          if (j >= 0 && j < NN && jx > 0 && jx < S - 1 && j >= S && j < NN - S && !src[j] && (!dst || dst[j])) (dst || src)[j] = dst ? 1 : 3;
        }
      }
    }
  }
  // 部品を別の層に描き、下の絵との境目に黒い主線を入れる
  function part(fn, w) {
    layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
    fn();
    g = base;
    if (lx1 < lx0) return;
    rim(layer, base, w === 1 ? N8 : R2, lx0, ly0, lx1, ly1);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) { const i = y * S + x; if (layer[i]) base[i] = layer[i]; }
  }
  // 主線の上に重ねる光や粒。halo は黒または白の縁取り幅(px)
  function fx(fn, halo, haloWhite) { post.push([fn, halo === undefined ? 1 : halo, haloWhite, [CA, SA, OX, OY, TX, TY]]); }
  function spark(x, y, r) {
    fx(() => {
      const d = r / K;
      line(x - d, y, x + d, y, 2, 1);
      line(x, y - d, x, y + d, 2, 1);
      disc(x, y, Math.max(2, r * 0.38), 1);
    }, 1);
  }
  function render(f) {
    base.fill(0); post.length = 0; g = base; xf(0);
    scene(f);
    rim(base, null, R2, 1, 1, S - 2, S - 2);
    for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
    for (const p of post) {
      [CA, SA, OX, OY, TX, TY] = p[3];
      layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
      p[0]();
      g = base;
      if (lx1 < lx0) continue;
      const hc = p[2] ? WHITE : BLACK;
      for (let y = ly0; y <= ly1; y++) {
        for (let x = lx0; x <= lx1; x++) {
          const i = y * S + x;
          if (!layer[i]) continue;
          if (p[1] && x > 2 && y > 2 && x < S - 3 && y < S - 3) {
            const list = p[1] > 1 ? R2 : N8;
            for (let k = 0; k < list.length; k++) if (!layer[i + list[k]]) out[i + list[k]] = hc;
          }
          out[i] = layer[i] === 2 ? WHITE : BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N, bob = Math.round(Math.sin(ph));
    const A = [46, 14], B = [14, 55];
    const at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + bob];
    const p0 = at(0), p1 = at(1);
    part(() => {
      seg(p0[0], p0[1], p1[0], p1[1], 4.3, 5, (x, y) => {
        const v = ((x - 46) * 0.79 + (y - 14 - bob) * 0.62) / 4.8;
        const grain = Math.sin(v * 9) > 0.86 ? 0.3 : 0;
        return 0.82 - v * 0.55 - Math.max(0, v - 0.55) - grain;
      });
    });
    const m = at(0.04), m2 = at(-0.05);
    part(() => { seg(m2[0], m2[1], m[0], m[1], 4.4, 4.8, [0, 0.6]); });
    const lit = Math.floor(f / 8) % 6;
    [0.17, 0.32, 0.47, 0.62, 0.77, 0.92].forEach((t, i) => {
      const q = at(t), on = i === lit, nx = 4.5 * 0.79, ny = 4.5 * 0.62;
      seg(q[0] - nx, q[1] - ny, q[0] + nx, q[1] + ny, 1.5, 1.5, 0, true);
      line(q[0] - nx + 0.6, q[1] - ny + 0.3, q[0] + nx - 0.6, q[1] + ny + 0.1, on ? 3.4 : 1.2, on ? 1 : 0.6, true);
      line(q[0] - nx + 1.2, q[1] - ny + 2, q[0] + nx - 0.8, q[1] + ny + 1.4, 1.5, 1, true);
      if (on) spark(q[0] - 3.5, q[1] - 2.5, f % 8 > 2 && f % 8 < 6 ? 8 : 4);
    });
    for (const t of [0.4, 0.54, 0.69, 0.84]) {
      const q = at(t);
      ell(q[0] + 0.5, q[1] + 0.5, 1.8, 1.8, 0);
      disc(q[0] + 1.3, q[1] + 2.1, 2.4, 1);
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 16) % 48) / 48;
      const x = 62 - t * 10, y = 4 + k * 4 + t * (8 - k * 3) + bob;
      fx(() => { line(x, y, x + 4.5, y - 2, 2.4, 1); }, 1);
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const p = [], n = 6 + Math.round(t * 12);
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) - 0.5;
        p.push([22 + t * 30 + u * 8 + Math.sin(u * TAU * 1.5 + ph * 2) * 2, 56 - t * 14 + u * 10 + k]);
      }
      fx(() => { path(p, k === 1 ? 2 : 3, 0); if (k !== 1) disc(p[0][0], p[0][1], 5, 0); }, 1, true);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ney_flute_mono;
},
function(){
const autoharp_mono = (() => {
  // 和音ボタンのオートハープ　1bit 12fps 48コマ
  const REF = 68, PX = 0, PY = 0, N = 48;
  const S = 156, K = S / REF, NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(NN), layer = new Uint8Array(NN);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const N8 = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1];
  const R2 = N8.concat([-2, 2, -2 * S, 2 * S]);
  const post = [];
  let g = base, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標の形を高解像度で塗る。fn の返り値は明るさ 0(黒)〜1(白)、null は塗らない
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + PX + 0.5) * K, Y = (OY + TY + cx * SA + cy * CA + PY + 0.5) * K;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / K - PY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / K - PX - 0.5 - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (over && !g[i]) continue;
        const t = fn(lx, ly, x, y);
        if (t === null) continue;
        g[i] = t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
        if (x < lx0) lx0 = x; if (x > lx1) lx1 = x; if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    }, over);
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 太さが変わる丸棒。[影, 光] を渡すと円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c[0] + (c[1] - c[0]) * clamp(0.5 - (px * 0.5 + py * 0.7) / r);
    }, over);
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, w, c, over) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c, over); }
  function path(p, w, c, over) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c, over); }
  function disc(x, y, r, c, over) { ell(x, y, r / K, r / K, c, over); }
  // 角丸の四角。[影, 光] を渡すと左上が明るい
  function box(x, y, w, h, c, r, over) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h, q = r || 0;
    shape(a, b, e, f, (lx, ly, px, py) => {
      const ix = lx < a + q ? a + q - lx : lx > e - q ? lx - e + q : 0;
      const iy = ly < b + q ? b + q - ly : ly > f - q ? ly - f + q : 0;
      if (ix * ix + iy * iy > q * q) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      if (ly > f - 1.2 || lx > e - 1.2) return c[0];
      return c[1] - (c[1] - c[0]) * 0.55 * clamp(((lx - a) / w + (ly - b) / h) / 2);
    }, over);
  }
  function rim(src, dst, list, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!src[i] || src[i] === 3 || (src[i - 1] && src[i + 1] && src[i - S] && src[i + S])) continue;
        for (let k = 0; k < list.length; k++) {
          const j = i + list[k], jx = x + (list[k] + 2 * S + 2) % S - 2;
          if (j >= 0 && j < NN && jx > 0 && jx < S - 1 && j >= S && j < NN - S && !src[j] && (!dst || dst[j])) (dst || src)[j] = dst ? 1 : 3;
        }
      }
    }
  }
  // 部品を別の層に描き、下の絵との境目に黒い主線を入れる
  function part(fn, w) {
    layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
    fn();
    g = base;
    if (lx1 < lx0) return;
    rim(layer, base, w === 1 ? N8 : R2, lx0, ly0, lx1, ly1);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) { const i = y * S + x; if (layer[i]) base[i] = layer[i]; }
  }
  // 主線の上に重ねる光や粒。halo は黒または白の縁取り幅(px)
  function fx(fn, halo, haloWhite) { post.push([fn, halo === undefined ? 1 : halo, haloWhite, [CA, SA, OX, OY, TX, TY]]); }
  function spark(x, y, r) {
    fx(() => {
      const d = r / K;
      line(x - d, y, x + d, y, 2, 1);
      line(x, y - d, x, y + d, 2, 1);
      disc(x, y, Math.max(2, r * 0.38), 1);
    }, 1);
  }
  function render(f) {
    base.fill(0); post.length = 0; g = base; xf(0);
    scene(f);
    rim(base, null, R2, 1, 1, S - 2, S - 2);
    for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
    for (const p of post) {
      [CA, SA, OX, OY, TX, TY] = p[3];
      layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
      p[0]();
      g = base;
      if (lx1 < lx0) continue;
      const hc = p[2] ? WHITE : BLACK;
      for (let y = ly0; y <= ly1; y++) {
        for (let x = lx0; x <= lx1; x++) {
          const i = y * S + x;
          if (!layer[i]) continue;
          if (p[1] && x > 2 && y > 2 && x < S - 3 && y < S - 3) {
            const list = p[1] > 1 ? R2 : N8;
            for (let k = 0; k < list.length; k++) if (!layer[i + list[k]]) out[i + list[k]] = hc;
          }
          out[i] = layer[i] === 2 ? WHITE : BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const step = f % 24, bar = Math.floor(f / 24) % 2 ? 3 : 1, down = step < 18 ? 1 : 0;
    part(() => {
      poly([[9, 8], [37, 8], [61, 54], [61, 61], [7, 61], [7, 8]], (x, y) => {
        if (y < 11 || x < 10) return 0.95;
        if (y > 58) return 0.15;
        return Math.sin(x * 1.9 + Math.sin(y / 6) * 2.2) > 0.85 ? 0.42 : 0.8 - (y - 8) / 260;
      });
    });
    path([[10, 11], [35.5, 10.5], [58.5, 54.5], [58.5, 58]], 2, 0, true);
    part(() => { box(10, 11, 5, 47, [0.1, 0.5]); });
    for (let y = 14; y < 57; y += 4) { disc(12.4, y, 4.4, 0); disc(12.2, y - 0.2, 2.6, 1); }
    part(() => { seg(38, 12, 57, 52, 2.2, 2.2, [0, 0.5]); });
    ell(43, 51, 7, 7, 0); ell(43, 51, 5.8, 5.8, 1); ell(43, 51, 4.4, 4.4, 0); ell(43, 52, 2.4, 2.4, 0.3);
    const pickY = step < 14 ? 12 + step * 3 : 51 - (step - 14) * 3.9;
    for (let i = 0; i < 10; i++) {
      const y = 14 + i * 4;
      const x1 = 37 + (y - 10) * 0.48;
      const passed = step < 14 ? pickY - y : 24;
      const ring = passed >= 0 && step < 22 && passed < 34;
      if (ring) {
        const p = [];
        for (let x = 15; x <= x1 + 0.01; x += (x1 - 15) / 24) p.push([x, y + Math.sin((x - 15) / (x1 - 15) * Math.PI) * Math.sin(x * 0.9 + f * 2.4) * 1.1]);
        path(p, 4, 0);
        path(p, 1.5, 1);
      } else {
        line(15, y, x1, y, 1.4, 0);
        line(15, y + 0.6, x1, y + 0.6, 1, 1);
      }
      disc(x1 + 1, y, 3, 0);
    }
    for (let k = 0; k < 4; k++) {
      const x = 17 + k * 5, d = k === bar && down ? 2 : 0, L = 12 + d, H = 49 + d;
      part(() => { box(x, L, 4, H - L, d ? 0.04 : [0.04, 0.55], 1.5); });
      for (let j = 0; j < 4; j++) {
        ell(x + 1.5, L + 4.5 + j * 9, 1.4, 1.9, d && j === 1 ? 1 : 0.95);
        if (d && j === 1) spark(x + 1.5, L + 4.5 + j * 9, 4);
      }
    }
    const py = Math.round(pickY);
    part(() => { poly([[39.5, py - 1], [46, py - 4], [46, py + 3]], 0.2); });
    part(() => { seg(58, py + 3, 62, py + 4, 3.4, 3.4, (x, y, px, qy) => (px + qy) % 6 < 2 ? 0 : 0.45); });
    part(() => {
      ell(49, py, 4.6, 3.8, [0.6, 1]);
      seg(46, py - 2, 43, py - 1, 1.6, 1.3, [0.65, 1]);
      seg(51, py + 1, 58, py + 3, 3, 3, [0.55, 1]);
    });
    path([[46.5, py + 1], [50, py + 1.4]], 1.5, 0, true);
    if (step < 14) spark(37.5, py, step % 3 === 0 ? 8 : 5);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return autoharp_mono;
},
function(){
const toy_doctor_kit_mono = (() => {
  // お医者さんごっこセット　1bit 12fps 48コマ
  const REF = 68, PX = 0, PY = 0, N = 48;
  const S = 156, K = S / REF, NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(NN), layer = new Uint8Array(NN);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const N8 = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1];
  const R2 = N8.concat([-2, 2, -2 * S, 2 * S]);
  const post = [];
  let g = base, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標の形を高解像度で塗る。fn の返り値は明るさ 0(黒)〜1(白)、null は塗らない
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + PX + 0.5) * K, Y = (OY + TY + cx * SA + cy * CA + PY + 0.5) * K;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / K - PY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / K - PX - 0.5 - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (over && !g[i]) continue;
        const t = fn(lx, ly, x, y);
        if (t === null) continue;
        g[i] = t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
        if (x < lx0) lx0 = x; if (x > lx1) lx1 = x; if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    }, over);
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 太さが変わる丸棒。[影, 光] を渡すと円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c[0] + (c[1] - c[0]) * clamp(0.5 - (px * 0.5 + py * 0.7) / r);
    }, over);
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, w, c, over) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c, over); }
  function path(p, w, c, over) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c, over); }
  function disc(x, y, r, c, over) { ell(x, y, r / K, r / K, c, over); }
  // 角丸の四角。[影, 光] を渡すと左上が明るい
  function box(x, y, w, h, c, r, over) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h, q = r || 0;
    shape(a, b, e, f, (lx, ly, px, py) => {
      const ix = lx < a + q ? a + q - lx : lx > e - q ? lx - e + q : 0;
      const iy = ly < b + q ? b + q - ly : ly > f - q ? ly - f + q : 0;
      if (ix * ix + iy * iy > q * q) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      if (ly > f - 1.2 || lx > e - 1.2) return c[0];
      return c[1] - (c[1] - c[0]) * 0.55 * clamp(((lx - a) / w + (ly - b) / h) / 2);
    }, over);
  }
  function rim(src, dst, list, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!src[i] || src[i] === 3 || (src[i - 1] && src[i + 1] && src[i - S] && src[i + S])) continue;
        for (let k = 0; k < list.length; k++) {
          const j = i + list[k], jx = x + (list[k] + 2 * S + 2) % S - 2;
          if (j >= 0 && j < NN && jx > 0 && jx < S - 1 && j >= S && j < NN - S && !src[j] && (!dst || dst[j])) (dst || src)[j] = dst ? 1 : 3;
        }
      }
    }
  }
  // 部品を別の層に描き、下の絵との境目に黒い主線を入れる
  function part(fn, w) {
    layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
    fn();
    g = base;
    if (lx1 < lx0) return;
    rim(layer, base, w === 1 ? N8 : R2, lx0, ly0, lx1, ly1);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) { const i = y * S + x; if (layer[i]) base[i] = layer[i]; }
  }
  // 主線の上に重ねる光や粒。halo は黒または白の縁取り幅(px)
  function fx(fn, halo, haloWhite) { post.push([fn, halo === undefined ? 1 : halo, haloWhite, [CA, SA, OX, OY, TX, TY]]); }
  function spark(x, y, r) {
    fx(() => {
      const d = r / K;
      line(x - d, y, x + d, y, 2, 1);
      line(x, y - d, x, y + d, 2, 1);
      disc(x, y, Math.max(2, r * 0.38), 1);
    }, 1);
  }
  function render(f) {
    base.fill(0); post.length = 0; g = base; xf(0);
    scene(f);
    rim(base, null, R2, 1, 1, S - 2, S - 2);
    for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
    for (const p of post) {
      [CA, SA, OX, OY, TX, TY] = p[3];
      layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
      p[0]();
      g = base;
      if (lx1 < lx0) continue;
      const hc = p[2] ? WHITE : BLACK;
      for (let y = ly0; y <= ly1; y++) {
        for (let x = lx0; x <= lx1; x++) {
          const i = y * S + x;
          if (!layer[i]) continue;
          if (p[1] && x > 2 && y > 2 && x < S - 3 && y < S - 3) {
            const list = p[1] > 1 ? R2 : N8;
            for (let k = 0; k < list.length; k++) if (!layer[i + list[k]]) out[i + list[k]] = hc;
          }
          out[i] = layer[i] === 2 ? WHITE : BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 14) % 48;
    const open = t < 6 ? t / 6 : t < 38 ? 1 : t < 44 ? (44 - t) / 6 : 0;
    const hop = open >= 1 ? Math.abs(Math.sin((t - 6) * Math.PI / 16)) : 0;
    const rise = Math.round(open * 18 + hop * 5);
    const lidY = Math.round(34 - open * 22);
    const red = [0.02, 0.55];
    if (open > 0.02) {
      part(() => { poly([[14, lidY], [54, lidY], [59, 37], [9, 37]], 1); });
      part(() => { poly([[16, lidY + 3], [52, lidY + 3], [55, 35], [13, 35]], (x, y) => 0.6 - (y - lidY) / 90); }, 1);
      line(17, lidY + 5, 25, lidY + 5, 2, 1, true);
      part(() => { box(27, lidY - 3, 14, 4, red, 1.5); });
    }
    if (open > 0.3) {
      const y = 46 - rise;
      const tube = [[13, y - 2], [14, y + 7], [20, y + 11], [26, y + 6], [26, y - 2]];
      part(() => {
        for (let i = 1; i < tube.length; i++) seg(tube[i - 1][0], tube[i - 1][1], tube[i][0], tube[i][1], 1.8, 1.8, [0, 0.4]);
        seg(20, y + 11, 29, y + 14, 1.8, 1.8, [0, 0.4]);
      });
      part(() => { ell(13, y - 3, 2.8, 2.8, red); ell(26, y - 3, 2.8, 2.8, red); });
      part(() => { ell(30, y + 13, 5.5, 5.5, [0.35, 1]); });
      ell(30, y + 13, 3.4, 3.4, 0); ell(30, y + 13, 2.6, 2.6, 0.75); disc(29.2, y + 12, 3, 1);
      const y2 = 44 - Math.round(open * 16 + Math.abs(Math.sin((t + 2) * Math.PI / 16)) * 6 * (open >= 1 ? 1 : 0));
      xf(0.6, 46, y2 + 6);
      part(() => {
        seg(46, y2 - 6, 46, y2 - 2, 1.5, 1.5, 0.45);
        box(42, y2 - 8, 9, 3, [0.15, 0.7], 1);
      });
      part(() => { box(42, y2 - 2, 9, 15, (x, qy) => x < 44 ? 1 : x > 49 ? 0.45 : qy > y2 + 6 ? 0.55 : 0.85, 2); });
      part(() => { box(40, y2 - 2, 13, 3, [0.25, 1], 1); });
      part(() => { seg(46, y2 + 17, 46, y2 + 21, 0.9, 0.7, 0.8); box(44, y2 + 13, 5, 4, [0.2, 0.7], 1); });
      for (let k = 0; k < 4; k++) line(43, y2 + 3 + k * 3, 45.5, y2 + 3 + k * 3, 2, 0);
      xf(0);
    }
    part(() => { box(8, 37, 52, 23, (x, y) => y > 56 || x > 56.5 ? 0.5 : x < 10.5 ? 1 : y > 52 ? 0.82 : 1, 3); });
    line(10, 41.3, 57, 41.3, 2, 0);
    line(11, 43, 56, 43, 1, 0.5);
    part(() => {
      const h = [0.02, 0.45];
      ell(30.5, 49, 4.4, 4.2, h); ell(37.5, 49, 4.4, 4.2, h);
      poly([[26.3, 50], [41.7, 50], [34, 57.5]], 0.14);
    });
    path([[28, 49], [28.5, 47.5], [30, 46.8]], 2.5, 1);
    for (const x of [13, 52]) {
      part(() => { box(x, 37, 4, 7, [0.2, 0.95], 1); });
      disc(x + 1.5, 41, 3, 0);
    }
    if (open <= 0.02) {
      part(() => { box(8, 30, 52, 8, (x, y) => y > 35 || x > 56.5 ? 0.6 : 1, 3); });
      part(() => {
        box(25, 24, 18, 4, red, 1.5); box(25, 26, 3, 5, red); box(40, 26, 3, 5, red);
      });
    }
    if (open >= 1 && t % 8 < 4) {
      spark(7, 17 + (t % 16 < 8 ? 0 : 4), 6);
      spark(61, 24 - (t % 16 < 8 ? 0 : 5), 6);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return toy_doctor_kit_mono;
},
function(){
const pond_yacht_mono = (() => {
  // 池に浮かべる帆走玩具　1bit 12fps 48コマ
  const REF = 72, PX = 2, PY = 2, N = 48;
  const S = 156, K = S / REF, NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(NN), layer = new Uint8Array(NN);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const N8 = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1];
  const R2 = N8.concat([-2, 2, -2 * S, 2 * S]);
  const post = [];
  let g = base, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標の形を高解像度で塗る。fn の返り値は明るさ 0(黒)〜1(白)、null は塗らない
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + PX + 0.5) * K, Y = (OY + TY + cx * SA + cy * CA + PY + 0.5) * K;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / K - PY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / K - PX - 0.5 - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (over && !g[i]) continue;
        const t = fn(lx, ly, x, y);
        if (t === null) continue;
        g[i] = t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
        if (x < lx0) lx0 = x; if (x > lx1) lx1 = x; if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    }, over);
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 太さが変わる丸棒。[影, 光] を渡すと円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c[0] + (c[1] - c[0]) * clamp(0.5 - (px * 0.5 + py * 0.7) / r);
    }, over);
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, w, c, over) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c, over); }
  function path(p, w, c, over) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c, over); }
  function disc(x, y, r, c, over) { ell(x, y, r / K, r / K, c, over); }
  // 角丸の四角。[影, 光] を渡すと左上が明るい
  function box(x, y, w, h, c, r, over) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h, q = r || 0;
    shape(a, b, e, f, (lx, ly, px, py) => {
      const ix = lx < a + q ? a + q - lx : lx > e - q ? lx - e + q : 0;
      const iy = ly < b + q ? b + q - ly : ly > f - q ? ly - f + q : 0;
      if (ix * ix + iy * iy > q * q) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      if (ly > f - 1.2 || lx > e - 1.2) return c[0];
      return c[1] - (c[1] - c[0]) * 0.55 * clamp(((lx - a) / w + (ly - b) / h) / 2);
    }, over);
  }
  function rim(src, dst, list, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!src[i] || src[i] === 3 || (src[i - 1] && src[i + 1] && src[i - S] && src[i + S])) continue;
        for (let k = 0; k < list.length; k++) {
          const j = i + list[k], jx = x + (list[k] + 2 * S + 2) % S - 2;
          if (j >= 0 && j < NN && jx > 0 && jx < S - 1 && j >= S && j < NN - S && !src[j] && (!dst || dst[j])) (dst || src)[j] = dst ? 1 : 3;
        }
      }
    }
  }
  // 部品を別の層に描き、下の絵との境目に黒い主線を入れる
  function part(fn, w) {
    layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
    fn();
    g = base;
    if (lx1 < lx0) return;
    rim(layer, base, w === 1 ? N8 : R2, lx0, ly0, lx1, ly1);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) { const i = y * S + x; if (layer[i]) base[i] = layer[i]; }
  }
  // 主線の上に重ねる光や粒。halo は黒または白の縁取り幅(px)
  function fx(fn, halo, haloWhite) { post.push([fn, halo === undefined ? 1 : halo, haloWhite, [CA, SA, OX, OY, TX, TY]]); }
  function spark(x, y, r) {
    fx(() => {
      const d = r / K;
      line(x - d, y, x + d, y, 2, 1);
      line(x, y - d, x, y + d, 2, 1);
      disc(x, y, Math.max(2, r * 0.38), 1);
    }, 1);
  }
  function render(f) {
    base.fill(0); post.length = 0; g = base; xf(0);
    scene(f);
    rim(base, null, R2, 1, 1, S - 2, S - 2);
    for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
    for (const p of post) {
      [CA, SA, OX, OY, TX, TY] = p[3];
      layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
      p[0]();
      g = base;
      if (lx1 < lx0) continue;
      const hc = p[2] ? WHITE : BLACK;
      for (let y = ly0; y <= ly1; y++) {
        for (let x = lx0; x <= lx1; x++) {
          const i = y * S + x;
          if (!layer[i]) continue;
          if (p[1] && x > 2 && y > 2 && x < S - 3 && y < S - 3) {
            const list = p[1] > 1 ? R2 : N8;
            for (let k = 0; k < list.length; k++) if (!layer[i + list[k]]) out[i + list[k]] = hc;
          }
          out[i] = layer[i] === 2 ? WHITE : BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const tilt = 0.09 * Math.sin(ph * 2), bob = Math.round(1.4 * Math.sin(ph * 2 + 1)), dx = Math.round(2 * Math.sin(ph));
    part(() => { ell(34, 54, 29, 8.5, (x, y) => y > 58 ? 0.14 : 0.32); });
    ell(34, 52, 25, 5, 0.55, true);
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const rx = 17 + t * 11, ry = 3.5 + t * 4;
      for (let i = 0; i < 90; i += 3) {
        if (i % 15 < 4) continue;
        const a = i * TAU / 90, b = (i + 3) * TAU / 90;
        line(34 + dx + Math.cos(a) * rx, 53 + Math.sin(a) * ry, 34 + dx + Math.cos(b) * rx, 53 + Math.sin(b) * ry, t < 0.6 ? 2 : 1.3, 1, true);
      }
    }
    xf(tilt, 34, 50, dx, bob);
    part(() => { seg(35, 8, 35, 45, 1.3, 1.5, [0.2, 0.8]); });
    part(() => { poly([[37, 9], [40, 16], [50, 27], [56, 38], [37, 40]], (x, y) => 1.18 - (x - 37) / 28 - (y - 24) / 130); });
    line(38, 22, 47, 24, 1.5, 0); line(38, 31, 52, 33, 1.5, 0);
    ell(43.5, 27.5, 3.3, 4, 0); ell(43.5, 27.5, 2.2, 2.9, 0.2); disc(42.8, 26.4, 2.4, 1);
    part(() => { poly([[33, 13], [33, 39], [14, 39], [21, 33], [27, 25]], (x, y) => 1.15 - (33 - x) / 40 - Math.max(0, y - 33) / 30); });
    line(19, 36, 32, 36, 3, 0);
    const w = Math.round(Math.sin(ph * 4));
    part(() => { poly([[36, 3.5], [47.5, 6 + w], [36, 10.5]], (x, y) => y < 6 ? 0.45 : 0.14); });
    part(() => {
      poly([[11, 41], [59, 41], [52, 52], [46, 55], [23, 55], [17, 50]], (x, y) => {
        if (y < 43.6) return Math.floor(x / 6) % 2 ? 0.8 : 0.68;
        if (y < 45) return 0;
        if (y > 51) return 0.04;
        return x < 30 && y < 48 ? 0.42 : 0.2;
      });
    });
    line(16, 47.4, 54, 47.4, 3, 1);
    line(20, 45.3, 27, 45.3, 1.5, 1);
    disc(53, 49.5, 4.4, 0); disc(53, 49.5, 2.8, 1);
    xf(0);
    const bx = 13 + dx, by = 45 + bob;
    const rope = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; rope.push([bx - (bx - 8) * t, by + (59 - by) * t + Math.sin(t * Math.PI) * 4]); }
    fx(() => path(rope, 1.6, 1), 1);
    fx(() => {
      const ring = [];
      for (let i = 0; i <= 16; i++) { const a = i * TAU / 16; ring.push([8 + Math.cos(a) * 2.8, 59 + Math.sin(a) * 2.3]); }
      path(ring, 3, 1);
    }, 1);
    const wave = [];
    for (let x = 21; x <= 51; x++) wave.push([x + dx, 55 + bob + Math.sin(x * 0.55 - ph * 4)]);
    path(wave, 4, 0); path(wave, 2, 1);
    for (let k = 0; k < 3; k++) if ((f + k * 5) % 12 < 6) fx(() => disc(56 + dx + k * 2, 52 - k * 2 + bob, 4, 1), 1);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pond_yacht_mono;
},
function(){
const bouncy_hopper_mono = (() => {
  // ぴょんぴょん乗用バルーン馬　1bit 12fps 48コマ
  const REF = 75.5, PX = 3.7, PY = 5.7, N = 48;
  const S = 156, K = S / REF, NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(NN), layer = new Uint8Array(NN);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const N8 = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1];
  const R2 = N8.concat([-2, 2, -2 * S, 2 * S]);
  const post = [];
  let g = base, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標の形を高解像度で塗る。fn の返り値は明るさ 0(黒)〜1(白)、null は塗らない
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + PX + 0.5) * K, Y = (OY + TY + cx * SA + cy * CA + PY + 0.5) * K;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / K - PY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / K - PX - 0.5 - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (over && !g[i]) continue;
        const t = fn(lx, ly, x, y);
        if (t === null) continue;
        g[i] = t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
        if (x < lx0) lx0 = x; if (x > lx1) lx1 = x; if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    }, over);
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 太さが変わる丸棒。[影, 光] を渡すと円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c[0] + (c[1] - c[0]) * clamp(0.5 - (px * 0.5 + py * 0.7) / r);
    }, over);
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, w, c, over) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c, over); }
  function path(p, w, c, over) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c, over); }
  function disc(x, y, r, c, over) { ell(x, y, r / K, r / K, c, over); }
  // 角丸の四角。[影, 光] を渡すと左上が明るい
  function box(x, y, w, h, c, r, over) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h, q = r || 0;
    shape(a, b, e, f, (lx, ly, px, py) => {
      const ix = lx < a + q ? a + q - lx : lx > e - q ? lx - e + q : 0;
      const iy = ly < b + q ? b + q - ly : ly > f - q ? ly - f + q : 0;
      if (ix * ix + iy * iy > q * q) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      if (ly > f - 1.2 || lx > e - 1.2) return c[0];
      return c[1] - (c[1] - c[0]) * 0.55 * clamp(((lx - a) / w + (ly - b) / h) / 2);
    }, over);
  }
  function rim(src, dst, list, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!src[i] || src[i] === 3 || (src[i - 1] && src[i + 1] && src[i - S] && src[i + S])) continue;
        for (let k = 0; k < list.length; k++) {
          const j = i + list[k], jx = x + (list[k] + 2 * S + 2) % S - 2;
          if (j >= 0 && j < NN && jx > 0 && jx < S - 1 && j >= S && j < NN - S && !src[j] && (!dst || dst[j])) (dst || src)[j] = dst ? 1 : 3;
        }
      }
    }
  }
  // 部品を別の層に描き、下の絵との境目に黒い主線を入れる
  function part(fn, w) {
    layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
    fn();
    g = base;
    if (lx1 < lx0) return;
    rim(layer, base, w === 1 ? N8 : R2, lx0, ly0, lx1, ly1);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) { const i = y * S + x; if (layer[i]) base[i] = layer[i]; }
  }
  // 主線の上に重ねる光や粒。halo は黒または白の縁取り幅(px)
  function fx(fn, halo, haloWhite) { post.push([fn, halo === undefined ? 1 : halo, haloWhite, [CA, SA, OX, OY, TX, TY]]); }
  function spark(x, y, r) {
    fx(() => {
      const d = r / K;
      line(x - d, y, x + d, y, 2, 1);
      line(x, y - d, x, y + d, 2, 1);
      disc(x, y, Math.max(2, r * 0.38), 1);
    }, 1);
  }
  function render(f) {
    base.fill(0); post.length = 0; g = base; xf(0);
    scene(f);
    rim(base, null, R2, 1, 1, S - 2, S - 2);
    for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
    for (const p of post) {
      [CA, SA, OX, OY, TX, TY] = p[3];
      layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
      p[0]();
      g = base;
      if (lx1 < lx0) continue;
      const hc = p[2] ? WHITE : BLACK;
      for (let y = ly0; y <= ly1; y++) {
        for (let x = lx0; x <= lx1; x++) {
          const i = y * S + x;
          if (!layer[i]) continue;
          if (p[1] && x > 2 && y > 2 && x < S - 3 && y < S - 3) {
            const list = p[1] > 1 ? R2 : N8;
            for (let k = 0; k < list.length; k++) if (!layer[i + list[k]]) out[i + list[k]] = hc;
          }
          out[i] = layer[i] === 2 ? WHITE : BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = ((f + 13) % 24) / 24;
    let h = 0, sx = 1, sy = 1;
    if (t < 0.14) { sx = 1.14; sy = 0.82; }
    else if (t < 0.24) { sx = 1.06; sy = 0.93; }
    else {
      const u = (t - 0.24) / 0.76;
      h = 7 * Math.sin(u * Math.PI);
      if (u < 0.2 || u > 0.85) { sx = 0.95; sy = 1.05; }
    }
    h = Math.round(h);
    const X = x => 33 + (x - 33) * sx;
    const Y = y => 62 + (y - 62) * sy - h;
    const E = (x, y, rx, ry, c) => ell(X(x), Y(y), rx * sx, ry * sy, c);
    const SG = (a, b, c, d, r0, r1, col) => seg(X(a), Y(b), X(c), Y(d), r0, r1, col);
    const BL = [0.04, 0.76], DK = [0, 0.34], GD = [0.4, 1];
    part(() => { SG(46, 22, 55, 13, 3, 2.4, DK); });
    part(() => { E(56, 12, 3.4, 3.4, GD); });
    part(() => { SG(22, 50, 20, 58, 4.5, 4.5, DK); SG(42, 50, 45, 58, 4.5, 4.5, DK); });
    part(() => { SG(13, 40, 8, 33, 3.4, 2, BL); SG(8, 33, 9, 27, 2, 1, BL); });
    part(() => { E(28, 44, 18, 14, BL); SG(38, 41, 44, 27, 8, 7, BL); });
    part(() => { SG(16, 52, 12, 58, 5, 5, BL); });
    part(() => { SG(36, 53, 37, 58, 5, 5, BL); });
    for (let k = 0; k < 4; k++) part(() => { E(36 - k * 1.2, 20 + k * 5, 4, 3.4, [0, 0.3]); });
    part(() => { E(44, 24, 9, 9, BL); SG(46, 25, 56, 33, 7, 5.5, BL); });
    part(() => { SG(41, 18, 32, 9, 3.2, 2.6, BL); });
    part(() => { E(31, 9, 3.8, 3.8, GD); });
    if (h === 0) {
      path([[X(43.5), Y(24.5)], [X(46), Y(22)], [X(48.5), Y(24.5)]], 5, 1);
      path([[X(43.5), Y(24.5)], [X(46), Y(22)], [X(48.5), Y(24.5)]], 2.4, 0);
    } else {
      E(46, 23, 3.5, 4, 1); E(46.3, 23.3, 2.5, 3, 0); disc(X(45.3), Y(21.8), 3.6, 1);
    }
    E(45, 30.3, 2.8, 1.8, (x, y, px, py) => (px + py) % 3 ? 1 : 0);
    part(() => { E(56, 33, 4.6, 4, [0.7, 1]); }, 1);
    disc(X(56.8), Y(32), 3.2, 0); disc(X(58.8), Y(32), 3.2, 0);
    line(X(53), Y(36), X(56), Y(37), 2, 0);
    part(() => { E(27, 36, 9.3, 4.8, [0, 0.4]); });
    line(X(20), Y(37), X(34), Y(37), 3, 1);
    E(18, 44, 2.6, 4, (x, y, px, py) => (px + py) % 2 ? 1 : 0.75);
    path([[X(15), Y(42)], [X(16), Y(39)], [X(19), Y(37.8)]], 3, 1);
    path([[X(34), Y(14)], [X(38.5), Y(18.5)]], 2, 1);
    if (h === 0 && t < 0.24) {
      const d = Math.round(t * 16);
      for (const [x, y] of [[6, 61], [4, 58], [8, 57]]) spark(x - d * 0.4 + 2, y, 3);
      for (const [x, y] of [[57, 61], [61, 57], [58, 54]]) spark(x + d * 0.4, y, 3);
    }
    if (h > 5) for (let k = 0; k < 4; k++) fx(() => line(16 + k * 11, 62, 18 + k * 11, 62, 2, 0), 1, true);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bouncy_hopper_mono;
},
function(){
const paper_popper_mono = (() => {
  // 紙でっぽう　1bit 12fps 48コマ
  const REF = 72, PX = 2, PY = 4, N = 48;
  const S = 156, K = S / REF, NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(NN), layer = new Uint8Array(NN);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const N8 = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1];
  const R2 = N8.concat([-2, 2, -2 * S, 2 * S]);
  const post = [];
  let g = base, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標の形を高解像度で塗る。fn の返り値は明るさ 0(黒)〜1(白)、null は塗らない
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + PX + 0.5) * K, Y = (OY + TY + cx * SA + cy * CA + PY + 0.5) * K;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / K - PY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / K - PX - 0.5 - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (over && !g[i]) continue;
        const t = fn(lx, ly, x, y);
        if (t === null) continue;
        g[i] = t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
        if (x < lx0) lx0 = x; if (x > lx1) lx1 = x; if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    }, over);
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 太さが変わる丸棒。[影, 光] を渡すと円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c[0] + (c[1] - c[0]) * clamp(0.5 - (px * 0.5 + py * 0.7) / r);
    }, over);
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, w, c, over) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c, over); }
  function path(p, w, c, over) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c, over); }
  function disc(x, y, r, c, over) { ell(x, y, r / K, r / K, c, over); }
  // 角丸の四角。[影, 光] を渡すと左上が明るい
  function box(x, y, w, h, c, r, over) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h, q = r || 0;
    shape(a, b, e, f, (lx, ly, px, py) => {
      const ix = lx < a + q ? a + q - lx : lx > e - q ? lx - e + q : 0;
      const iy = ly < b + q ? b + q - ly : ly > f - q ? ly - f + q : 0;
      if (ix * ix + iy * iy > q * q) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      if (ly > f - 1.2 || lx > e - 1.2) return c[0];
      return c[1] - (c[1] - c[0]) * 0.55 * clamp(((lx - a) / w + (ly - b) / h) / 2);
    }, over);
  }
  function rim(src, dst, list, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!src[i] || src[i] === 3 || (src[i - 1] && src[i + 1] && src[i - S] && src[i + S])) continue;
        for (let k = 0; k < list.length; k++) {
          const j = i + list[k], jx = x + (list[k] + 2 * S + 2) % S - 2;
          if (j >= 0 && j < NN && jx > 0 && jx < S - 1 && j >= S && j < NN - S && !src[j] && (!dst || dst[j])) (dst || src)[j] = dst ? 1 : 3;
        }
      }
    }
  }
  // 部品を別の層に描き、下の絵との境目に黒い主線を入れる
  function part(fn, w) {
    layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
    fn();
    g = base;
    if (lx1 < lx0) return;
    rim(layer, base, w === 1 ? N8 : R2, lx0, ly0, lx1, ly1);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) { const i = y * S + x; if (layer[i]) base[i] = layer[i]; }
  }
  // 主線の上に重ねる光や粒。halo は黒または白の縁取り幅(px)
  function fx(fn, halo, haloWhite) { post.push([fn, halo === undefined ? 1 : halo, haloWhite, [CA, SA, OX, OY, TX, TY]]); }
  function spark(x, y, r) {
    fx(() => {
      const d = r / K;
      line(x - d, y, x + d, y, 2, 1);
      line(x, y - d, x, y + d, 2, 1);
      disc(x, y, Math.max(2, r * 0.38), 1);
    }, 1);
  }
  function render(f) {
    base.fill(0); post.length = 0; g = base; xf(0);
    scene(f);
    rim(base, null, R2, 1, 1, S - 2, S - 2);
    for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
    for (const p of post) {
      [CA, SA, OX, OY, TX, TY] = p[3];
      layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
      p[0]();
      g = base;
      if (lx1 < lx0) continue;
      const hc = p[2] ? WHITE : BLACK;
      for (let y = ly0; y <= ly1; y++) {
        for (let x = lx0; x <= lx1; x++) {
          const i = y * S + x;
          if (!layer[i]) continue;
          if (p[1] && x > 2 && y > 2 && x < S - 3 && y < S - 3) {
            const list = p[1] > 1 ? R2 : N8;
            for (let k = 0; k < list.length; k++) if (!layer[i + list[k]]) out[i + list[k]] = hc;
          }
          out[i] = layer[i] === 2 ? WHITE : BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function star(x, y, r) { spark(x, y, r); }
  function scene(f) {
    const t = (f + 24) % 48;
    let ang, pop = 0;
    if (t < 12) ang = -0.9 - 0.15 * Math.sin(t / 12 * Math.PI);
    else if (t < 18) ang = -0.9 + (t - 11) / 7 * 1.15;
    else if (t < 38) { ang = 0.12; pop = t < 20 ? (t - 17) / 3 : 1; }
    else ang = 0.12 - (t - 37) / 11 * 1.02;
    xf(ang, 50, 16);
    if (pop > 0) {
      const L = 14 + pop * 14;
      part(() => {
        poly([[47, 18], [32, 18 + L * 0.9], [26, 20 + L], [31, 14 + L * 0.7], [20, 14 + L * 0.75], [26, 6 + L * 0.5]], 0.9);
        poly([[47, 18], [31, 14 + L * 0.7], [20, 14 + L * 0.75]], 0.65);
        poly([[47, 18], [32, 18 + L * 0.9], [31, 14 + L * 0.7]], 1);
      });
      line(46, 19, 31, 14 + L * 0.7, 2, 0);
      path([[44, 20], [29, 8 + L * 0.55]], 1.3, 0, true);
    }
    part(() => {
      poly([[50, 16], [8, 24], [24, 41]], 0.3);
      poly([[50, 16], [8, 24], [23, 30]], (x, y) => 0.68 - (x - 8) / 160);
      poly([[50, 16], [23, 30], [24, 41]], 0.12);
    });
    line(48, 17, 11, 24, 2.4, 1);
    line(48, 17.5, 23, 30, 1.6, 0);
    line(48, 18.5, 24.5, 31, 1.6, 1);
    line(9.5, 25.5, 23.5, 39.5, 1.5, 1);
    if (pop === 0) { line(16, 30, 44, 20, 5, 0); line(16, 30, 44, 20, 2.4, 1); }
    part(() => { seg(58, 9, 60, 7, 4, 4, [0, 0.45]); });
    part(() => {
      seg(54, 12, 59, 8, 3.4, 3.4, [0.55, 1]);
      ell(52, 14, 5.5, 5, [0.6, 1]);
    });
    part(() => { seg(52, 14, 47, 19, 2.2, 1.8, [0.65, 1]); }, 1);
    line(50, 11.5, 54, 16, 1.5, 0);
    xf(0);
    if (t >= 14 && t < 19) {
      for (let k = 0; k < 3; k++) {
        const p = [];
        for (let i = 0; i < 12; i++) {
          const a = -2.2 - i * 0.075 - (18 - t) * 0.03;
          p.push([50 + Math.cos(a + k * 0.05) * (30 + k * 5), 16 - Math.sin(a) * (20 + k * 5)]);
        }
        fx(() => path(p, 2.4, k === 1 ? 1 : 0), 1, k !== 1);
      }
    }
    if (t >= 18 && t < 34) {
      const g2 = Math.min(1, (t - 17) / 3), cx = 16, cy = 50, big = t < 26;
      const p = [];
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16 + 0.2;
        const r = (i % 2 ? 5 : 11) * g2 * (big ? 1 : 0.7);
        p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      part(() => { poly(p, 1); });
      ell(cx, cy, 5 * g2, 5 * g2, 0); ell(cx, cy, 3.8 * g2, 3.8 * g2, 0.55); ell(cx, cy, 2.4 * g2, 2.4 * g2, 1);
      const d = (t - 18) * 0.5;
      star(36 + d, 56, 6);
      star(8, 34 - d * 0.6, 6);
      star(50 + d * 0.8, 44 + d * 0.3, 4);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return paper_popper_mono;
},
function(){
const windsurfing_mono = (() => {
  // ウインドサーフィン　1bit 12fps 48コマ
  const REF = 72, PX = 2, PY = 2, N = 48;
  const S = 156, K = S / REF, NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(NN), layer = new Uint8Array(NN);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const N8 = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1];
  const R2 = N8.concat([-2, 2, -2 * S, 2 * S]);
  const post = [];
  let g = base, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標の形を高解像度で塗る。fn の返り値は明るさ 0(黒)〜1(白)、null は塗らない
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = (OX + TX + cx * CA - cy * SA + PX + 0.5) * K, Y = (OY + TY + cx * SA + cy * CA + PY + 0.5) * K;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(1, Math.floor(a) - 1), xb = Math.min(S - 2, Math.ceil(e) + 1);
    const ya = Math.max(1, Math.floor(b) - 1), yb = Math.min(S - 2, Math.ceil(f) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) / K - PY - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5) / K - PX - 0.5 - OX - TX;
        const lx = OX + u * CA + v * SA, ly = OY - u * SA + v * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (over && !g[i]) continue;
        const t = fn(lx, ly, x, y);
        if (t === null) continue;
        g[i] = t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
        if (x < lx0) lx0 = x; if (x > lx1) lx1 = x; if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    }, over);
  }
  function poly(p, c, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(lx, ly, x, y) : c;
    }, over);
  }
  // 太さが変わる丸棒。[影, 光] を渡すと円柱の陰影
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return c[0] + (c[1] - c[0]) * clamp(0.5 - (px * 0.5 + py * 0.7) / r);
    }, over);
  }
  // w は画面上の太さ(px)
  function line(x0, y0, x1, y1, w, c, over) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c, over); }
  function path(p, w, c, over) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c, over); }
  function disc(x, y, r, c, over) { ell(x, y, r / K, r / K, c, over); }
  // 角丸の四角。[影, 光] を渡すと左上が明るい
  function box(x, y, w, h, c, r, over) {
    const a = x - 0.5, b = y - 0.5, e = a + w, f = b + h, q = r || 0;
    shape(a, b, e, f, (lx, ly, px, py) => {
      const ix = lx < a + q ? a + q - lx : lx > e - q ? lx - e + q : 0;
      const iy = ly < b + q ? b + q - ly : ly > f - q ? ly - f + q : 0;
      if (ix * ix + iy * iy > q * q) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      if (ly > f - 1.2 || lx > e - 1.2) return c[0];
      return c[1] - (c[1] - c[0]) * 0.55 * clamp(((lx - a) / w + (ly - b) / h) / 2);
    }, over);
  }
  function rim(src, dst, list, x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!src[i] || src[i] === 3 || (src[i - 1] && src[i + 1] && src[i - S] && src[i + S])) continue;
        for (let k = 0; k < list.length; k++) {
          const j = i + list[k], jx = x + (list[k] + 2 * S + 2) % S - 2;
          if (j >= 0 && j < NN && jx > 0 && jx < S - 1 && j >= S && j < NN - S && !src[j] && (!dst || dst[j])) (dst || src)[j] = dst ? 1 : 3;
        }
      }
    }
  }
  // 部品を別の層に描き、下の絵との境目に黒い主線を入れる
  function part(fn, w) {
    layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
    fn();
    g = base;
    if (lx1 < lx0) return;
    rim(layer, base, w === 1 ? N8 : R2, lx0, ly0, lx1, ly1);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) { const i = y * S + x; if (layer[i]) base[i] = layer[i]; }
  }
  // 主線の上に重ねる光や粒。halo は黒または白の縁取り幅(px)
  function fx(fn, halo, haloWhite) { post.push([fn, halo === undefined ? 1 : halo, haloWhite, [CA, SA, OX, OY, TX, TY]]); }
  function spark(x, y, r) {
    fx(() => {
      const d = r / K;
      line(x - d, y, x + d, y, 2, 1);
      line(x, y - d, x, y + d, 2, 1);
      disc(x, y, Math.max(2, r * 0.38), 1);
    }, 1);
  }
  function render(f) {
    base.fill(0); post.length = 0; g = base; xf(0);
    scene(f);
    rim(base, null, R2, 1, 1, S - 2, S - 2);
    for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
    for (const p of post) {
      [CA, SA, OX, OY, TX, TY] = p[3];
      layer.fill(0); lx0 = S; ly0 = S; lx1 = 0; ly1 = 0; g = layer;
      p[0]();
      g = base;
      if (lx1 < lx0) continue;
      const hc = p[2] ? WHITE : BLACK;
      for (let y = ly0; y <= ly1; y++) {
        for (let x = lx0; x <= lx1; x++) {
          const i = y * S + x;
          if (!layer[i]) continue;
          if (p[1] && x > 2 && y > 2 && x < S - 3 && y < S - 3) {
            const list = p[1] > 1 ? R2 : N8;
            for (let k = 0; k < list.length; k++) if (!layer[i + list[k]]) out[i + list[k]] = hc;
          }
          out[i] = layer[i] === 2 ? WHITE : BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const lean = 0.08 * Math.sin(ph * 2), bob = Math.round(Math.sin(ph * 2 + 1.2));
    part(() => {
      poly([[5, 55], [14, 52], [58, 53], [63, 57], [56, 62], [12, 62]], (x, y) => {
        const w = y + Math.sin(x * 0.45 - ph * 6) * 1.6;
        return w < 55.5 ? 0.75 : w < 59 ? 0.38 : 0.12;
      });
    });
    xf(lean, 36, 52, 0, bob);
    part(() => {
      poly([[35, 5], [45, 9], [55, 20], [60, 34], [56, 44], [37, 47]], (x, y) => {
        const s = y + (x - 36) * 0.35;
        if (s < 18) return 0.16;
        if (s < 28) return x < 47 ? 0.9 : 0.72;
        if (s < 38) return x < 50 ? 1 : 0.85;
        if (s < 46) return 0.48;
        return 0.14;
      });
    });
    for (const s of [18, 28, 38, 46]) line(36, s, 58, s - 7.7, 1.8, 0, true);
    path([[41, 8], [50, 16], [55, 25]], 2, 1, true);
    part(() => { seg(34, 4, 38, 52, 1.2, 1.4, [0.3, 1]); });
    const WET = [0, 0.34], SK = [0.45, 0.95];
    part(() => { seg(27, 52, 20, 45, 2.6, 3, SK); seg(20, 45, 18, 38, 3, 3.6, WET); });
    part(() => { seg(31, 51, 24, 44, 2.8, 3.2, SK); seg(24, 44, 19, 38, 3.4, 4, WET); });
    part(() => { seg(19, 37, 15, 25, 4.6, 4.6, WET); });
    part(() => { ell(17, 31, 4.5, 5.5, [0.5, 1]); });
    line(15, 29, 16, 35, 2, 0);
    part(() => { ell(15, 17, 6, 6, SK); });
    part(() => { ell(14, 15, 6.2, 4.6, [0, 0.4]); });
    path([[10, 14], [13, 11.8], [17, 12]], 1.6, 1);
    line(18, 18, 18, 19.2, 2.6, 0);
    line(18, 21, 20, 21, 1.5, 0);
    part(() => { seg(24, 30, 57, 31, 1.4, 1.4, [0, 0.35]); });
    part(() => { seg(17, 25, 23, 31, 2.4, 2, SK); seg(23, 31, 33, 30, 1.9, 1.7, SK); ell(34, 30, 2, 2.2, SK); });
    part(() => { poly([[9, 51], [20, 50], [52, 50], [63, 48], [59, 53], [50, 56], [14, 56]], (x, y) => y < 52 ? 1 : y < 53 ? 0.75 : y < 55 ? 0.22 : 0.02); });
    xf(0);
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 16) % 48) / 48;
      const n = Math.round(4 + t * 8);
      fx(() => line(20 - t * 14, 57 + k * 2, 20 - t * 14 + n, 57 + k * 2, 1.8, 1), 1);
    }
    for (let k = 0; k < 6; k++) {
      const t = ((f * 3 + k * 8) % 24) / 24;
      fx(() => line(57 + t * 7 - k, 52 - Math.sin(t * Math.PI) * (5 + k % 3 * 2), 57.7 + t * 7 - k, 51.3 - Math.sin(t * Math.PI) * (5 + k % 3 * 2), 1.8, 1), 1);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return windsurfing_mono;
}
]);
