window.pixelBatch("5261-mono",[
function(){
const croquet_set_mono = (() => {
  // 芝生のクロッケー　1bit 12fps 48コマ
  const REF = 76, PX = 6, PY = 4, N = 48;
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
    part(() => {
      poly([[5, 49], [10, 45], [59, 45], [63, 49], [63, 58], [58, 62], [9, 62], [5, 58]], (x, y) => {
        if (y > 58) return 0.12;
        if (y > 57) return 0;
        return Math.floor((x + y * 0.6) / 7) % 2 ? 0.45 : 0.68;
      });
    });
    for (let i = 0; i < 16; i++) {
      const x = 8 + (i * 19) % 52, y = 47.5 + (i * 7) % 9;
      path([[x - 1, y - 0.6], [x, y + 1], [x + 1, y - 0.6]], 1.5, 0, true);
      disc(x, y - 0.8, 1.8, 1, true);
    }
    line(7, 60, 61, 60, 1, 0.5);
    let a;
    if (f < 10) a = 0.25 * Math.sin(f / 10 * Math.PI / 2);
    else if (f < 13) a = 0.25 - (f - 9) / 3 * 0.45;
    else if (f < 24) a = -0.2;
    else if (f < 36) a = -0.2 * (36 - f) / 12;
    else a = 0;
    let b1 = 27, b2 = 54;
    if (f >= 12 && f < 28) b1 = 27 + (f - 12) / 16 * 14;
    else if (f >= 28 && f < 40) { b1 = 41; b2 = 54 + Math.sin((f - 28) / 12 * Math.PI / 2) * 4; }
    else if (f >= 40) { const u = (f - 40) / 8; b1 = 41 - 14 * u; b2 = 58 - 4 * u; }
    part(() => {
      seg(33, 48, 33, 35, 1.2, 1.2, 0.75); seg(33, 35, 36, 30, 1.2, 1.2, 0.9); seg(36, 30, 41, 29, 1.2, 1.2, 0.9);
    });
    const ball = (x, c, dist, stripe) => {
      part(() => { ell(x, 50, 5, 5, c); });
      const r = dist / 4;
      if (stripe) line(x + Math.cos(r) * 4, 50 + Math.sin(r) * 4, x - Math.cos(r) * 4, 50 - Math.sin(r) * 4, 2.6, 1, true);
      disc(x + Math.cos(r - 1) * 2.5, 50 + Math.sin(r - 1) * 2.5, 3.2, 1);
    };
    ball(b1, [0, 0.38], b1 - 27, false);
    ball(b2, [0.2, 0.95], b2 - 54, true);
    part(() => { seg(41, 29, 46, 32, 1.4, 1.4, 1); seg(46, 32, 48, 38, 1.4, 1.4, 1); seg(48, 38, 48, 57, 1.4, 1.4, 1); });
    line(48.8, 39, 48.8, 55, 1.2, 0.5, true);
    xf(a, 13, 9);
    part(() => { seg(13, 9, 13, 46, 1.6, 1.6, [0.3, 0.95]); });
    part(() => { seg(13, 9, 13, 16, 2.4, 2.4, [0, 0.4]); });
    for (let y = 10.5; y < 16; y += 2) line(11.5, y, 14.5, y + 0.8, 1, 1);
    part(() => { box(7, 44, 14, 9, [0.35, 1], 2); });
    for (const x of [9, 17]) box(x, 44, 2, 9, 0.12);
    line(11.5, 47, 15.5, 47, 1.3, 0.3); line(11.5, 50, 15.5, 50, 1.3, 0.3);
    xf(0);
    if (f >= 12 && f < 16) spark(21, 45, 8);
    if (f >= 28 && f < 32) spark(47, 43, 8);
    if (f >= 14 && f < 28) fx(() => { line(b1 - 13, 51, b1 - 7, 51, 2, 1); line(b1 - 11, 53.5, b1 - 7, 53.5, 2, 1); }, 1);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return croquet_set_mono;
},
function(){
const artistic_swim_mono = (() => {
  // 水面の脚技演技　1bit 12fps 48コマ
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
    const open = 0.5 - 0.5 * Math.cos(ph * 2 + 1.6);
    const sink = Math.round(4 - 4 * Math.cos(ph));
    const twist = Math.cos(ph * 2);
    const SK = [0.42, 1.05];
    const swimmer = (cx, hipY, o) => {
      const spread = 0.5 + o * 7 * (0.55 + 0.45 * Math.abs(twist));
      for (const s of [-1, 1]) {
        const kx = cx + s * (2 + spread * 0.5), ky = hipY - 17 + o * 4;
        const fx0 = cx + s * (1.8 + spread), fy = hipY - 34 + o * 11;
        part(() => {
          seg(cx + s * 2, hipY, kx, ky, 4.4, 2.8, SK);
          seg(kx, ky, fx0, fy, 3, 1.6, SK);
          seg(fx0, fy, fx0 + s * o * 3, fy - 6 + o * 2, 1.7, 0.8, SK);
        });
        line(kx - 1.6, ky, kx + 0.2, ky + 0.8, 1.3, 0);
      }
      part(() => { ell(cx, hipY + 2, 7, 6, [0, 0.45]); });
      disc(cx - 2, hipY - 1, 3.4, 1); disc(cx + 1, hipY, 2.6, 1); disc(cx - 1, hipY + 2, 2.6, 1); disc(cx + 3, hipY - 2, 2, 1);
    };
    swimmer(22, 47 + sink, open);
    swimmer(46, 47 + sink, open);
    part(() => {
      poly([[5, 50], [11, 47], [22, 48], [34, 47], [46, 48], [57, 47], [63, 50], [61, 57], [52, 62], [16, 62], [7, 57]], (x, y) => {
        const w = y + Math.sin(x * 0.4 + ph * 3) * 1.4;
        return w < 49.5 ? 0.85 : w < 53 ? 0.55 : w < 58 ? 0.3 : 0.1;
      });
    });
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const rx = 9 + t * 18, ry = 2 + t * 6;
      for (let i = 0; i < 100; i += 3) {
        if (i % 20 < 6) continue;
        const a = i * TAU / 100, b = (i + 3) * TAU / 100;
        line(34 + Math.cos(a) * (rx + 2), 53 + Math.sin(a) * ry, 34 + Math.cos(b) * (rx + 2), 53 + Math.sin(b) * ry, t < 0.55 ? 2.2 : 1.3, 1, true);
      }
    }
    for (let k = 0; k < 8; k++) {
      const t = ((f * 2 + k * 6) % 24) / 24;
      const s = k % 2 ? 1 : -1;
      fx(() => line(34 + s * (8 + t * (8 + k)), 47 - Math.sin(t * Math.PI) * (6 + k % 3 * 3), 34 + s * (8.4 + t * (8 + k)), 47.8 - Math.sin(t * Math.PI) * (6 + k % 3 * 3), 1.6, 1), 1);
    }
    if (open > 0.9) { spark(9, 18, 6); spark(59, 18, 6); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return artistic_swim_mono;
},
function(){
const garnet_crystals_mono = (() => {
  // 柘榴石の結晶　1bit 12fps 48コマ
  const REF = 73.5, PX = 2.7, PY = 2.7, N = 48;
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
    part(() => {
      poly([[5, 50], [11, 37], [22, 33], [34, 38], [48, 31], [58, 38], [63, 50], [57, 60], [42, 62], [18, 61], [8, 58]], 0.5);
      poly([[5, 50], [11, 37], [22, 33], [20, 46]], 0.86);
      poly([[22, 33], [34, 38], [20, 46]], 0.68);
      poly([[48, 31], [58, 38], [46, 45], [34, 38]], 0.66);
      poly([[58, 38], [63, 50], [57, 60], [50, 50]], 0.28);
      poly([[8, 58], [20, 52], [42, 55], [57, 60], [42, 62], [18, 61]], 0.24);
    });
    for (let i = 0; i < 40; i++) {
      const x = 9 + (i * 23) % 50, y = 40 + (i * 13) % 20;
      disc(x, y, i % 4 ? 2 : 3, i % 3 ? 0 : 1, true);
    }
    path([[11, 37], [20, 46], [22, 33]], 1.5, 0, true);
    path([[20, 46], [34, 38], [46, 45], [58, 38]], 1.5, 0, true);
    const gems = [[20, 30, 10], [45, 23, 13], [33, 45, 11], [52, 46, 7], [13, 47, 6]];
    const order = [1, 0, 2, 3, 4];
    const now = Math.floor(f / 9.6);
    gems.forEach(([cx, cy, r], i) => {
      const on = order[now] === i;
      const out2 = [], inn = [];
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 - Math.PI / 2 + (i % 2 ? 0.18 : -0.12);
        out2.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.05]);
        inn.push([cx + Math.cos(a + 0.35) * r * 0.55, cy + Math.sin(a + 0.35) * r * 0.55]);
      }
      const tone = [0.36, 0.2, 0.02, 0.06, 0.24, 0.72];
      part(() => {
        for (let k = 0; k < 6; k++) {
          const n = (k + 1) % 6;
          let c = tone[k];
          if (on && (Math.floor(f / 2) % 6 === k)) c = Math.min(1, c + 0.5);
          poly([out2[k], out2[n], inn[n], inn[k]], c);
        }
        poly(out2, (x, y) => null);
        poly(inn, (x, y) => (on ? 0.55 : 0.18) - (x - cx + y - cy) / (r * 6));
      });
      for (let k = 0; k < 6; k++) {
        const n = (k + 1) % 6;
        line(inn[k][0], inn[k][1], inn[n][0], inn[n][1], 1.6, k > 3 || k === 0 ? 1 : 0, true);
        line(inn[k][0], inn[k][1], out2[k][0], out2[k][1], 1.4, k === 0 || k === 5 ? 1 : 0, true);
      }
      path([[cx - r * 0.45, cy - r * 0.1], [cx - r * 0.35, cy - r * 0.32], [cx - r * 0.1, cy - r * 0.42]], 2.4, 1, true);
      if (on) {
        const u = f - Math.ceil(now * 9.6);
        spark(cx - r * 0.3, cy - r * 0.4, u < 2 ? 5 : u < 6 ? 11 : 4);
      }
    });
    const t = (f % 24) / 24;
    const sx = 6 + t * 54, sy = 16 - Math.sin(t * Math.PI) * 9;
    spark(sx, sy, 5);
    for (let k = 1; k < 5; k++) {
      const u = t - k * 0.035;
      fx(() => disc(6 + u * 54, 16 - Math.sin(u * Math.PI) * 9, k < 3 ? 3.4 : 2.4, 0), 1, true);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return garnet_crystals_mono;
},
function(){
const velvet_bolt_mono = (() => {
  // 深紅のベルベット巻き　1bit 12fps 48コマ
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
    const sheen = (f / N) * 76 - 14;
    const lit = (base0, s) => {
      const d = Math.abs(s - sheen);
      return base0 + (d < 3 ? 0.55 : d < 5 ? 0.32 : d < 8 ? 0.14 : 0);
    };
    part(() => {
      poly([[9, 27], [40, 40], [42, 55], [46, 60], [37, 58], [30, 62], [23, 58], [15, 61], [8, 56], [10, 42]], (x, y) => {
        const w = Math.sin((x - (y - 30) * 0.12) * 0.62);
        const b = w > 0.8 ? 0.55 : w > 0.45 ? 0.34 : w > -0.2 ? 0.2 : w > -0.7 ? 0.07 : 0;
        return lit(b, x + (y - 40) * 0.3);
      });
    });
    path([[8.5, 56], [15, 60.5], [23, 57.6], [30, 61.4], [37, 57.6], [45, 59.4]], 2, 1, true);
    const ax = 14, ay = 20, bx = 50, by = 34, R = 13;
    const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    const corner = (t, v) => [ax + ux * t - uy * v, ay + uy * t + ux * v];
    part(() => {
      poly([corner(0, -R), corner(L, -R), corner(L, R), corner(0, R)], (x, y) => {
        const t = (x - ax) * ux + (y - ay) * uy, v = (-(x - ax) * uy + (y - ay) * ux) / R;
        const b = v < -0.86 ? 0.22 : v < -0.45 ? 0.62 - Math.abs(v + 0.62) * 0.9 : v < 0.1 ? 0.3 : v < 0.55 ? 0.14 : v < 0.82 ? 0.04 : 0.2;
        return lit(b, t * 1.3 + v * 4);
      });
      ell(ax, ay, 6, R - 0.6, 0.12);
    });
    for (let i = 0; i < 70; i++) {
      const q = corner((i * 29) % 37, ((i * 17) % 23) - 11);
      disc(q[0], q[1], 1.3, i % 5 ? 0 : 0.6, true);
    }
    const ang = Math.atan2(uy, ux);
    xf(ang, bx, by);
    part(() => {
      ell(bx, by, 7, R, 0.3);
      ell(bx, by, 5.9, R - 1.8, 0);
      ell(bx, by, 4.9, R - 3.6, 0.42);
      ell(bx, by, 3.9, R - 5.6, 0);
      ell(bx, by, 2.9, 5, 0.85);
      ell(bx, by, 1.6, 2.8, 0);
    });
    path([[bx - 5.6, by - 6], [bx - 4, by - 10], [bx - 1, by - 12.2]], 1.6, 1, true);
    xf(0);
    part(() => { poly([[9, 27], [16, 30], [17, 45], [13, 52], [9, 46]], (x, y) => lit(x < 12 ? 0.6 : x < 14 ? 0.3 : 0.08, x + (y - 40) * 0.3)); });
    const q = corner(Math.max(2, Math.min(L - 3, sheen / 1.3 + 4)), -8);
    if (sheen > 0 && sheen < 46) spark(q[0], q[1], f % 6 < 3 ? 8 : 5);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return velvet_bolt_mono;
},
function(){
const plastic_pellets_mono = (() => {
  // 樹脂の成形ペレット　1bit 12fps 48コマ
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

  const TONES = [0.12, 0.55, 1, 0.82, 0.3, 1];
  function pellet(x, y, k) {
    const c = TONES[k % TONES.length];
    ell(x + 1, y + 0.5, 1.95, 1.55, 0);
    ell(x + 0.9, y + 0.4, 1.3, 0.95, c);
    disc(x + 0.4, y, 1.6, c > 0.9 ? 0.5 : 1);
  }
  function scene(f) {
    const ph = f * TAU / N;
    const grow = Math.round(2 + 2 * Math.sin(ph));
    const peak = 40 - grow;
    part(() => {
      poly([[11, 8], [57, 8], [41, 23], [41, 29], [27, 29], [27, 23]], (x) => x < 19 ? 0.95 : x < 30 ? 0.72 : x < 34 ? 0.9 : x > 45 ? 0.2 : 0.48);
    });
    part(() => { ell(34, 8, 23, 4, [0.6, 1]); });
    ell(34, 8, 20, 2.8, 0);
    for (let i = 0; i < 22; i++) {
      const x = 17 + (i * 11) % 32, y = 7 + (i * 3) % 3;
      pellet(x, y - ((i + Math.floor(f / 4)) % 5 === 0 ? 1 : 0), i * 5 + 1);
    }
    line(27, 24, 41, 24, 3, 0); line(27, 25.5, 41, 25.5, 2, 1);
    for (const x of [23, 44]) { disc(x, 15, 4, 0); disc(x - 0.3, 14.6, 2, 1); }
    part(() => { poly([[5, 62], [8, 57], [20, 50], [29, peak + 1], [34, peak - 1], [40, peak + 2], [49, 51], [60, 57], [63, 62]], 0.15); });
    const inHill = (x, y) => {
      const p = [[5, 62], [8, 57], [20, 50], [29, peak + 1], [34, peak - 1], [40, peak + 2], [49, 51], [60, 57], [63, 62]];
      for (let i = 1; i < p.length; i++) if (x >= p[i - 1][0] && x <= p[i][0]) return y >= p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]) - 0.3;
      return false;
    };
    for (let row = 13; row >= 0; row--) {
      const y = 60 - row * 2;
      for (let col = 0; col < 20; col++) {
        const x = 5 + col * 3 + (row % 2) * 1.5;
        if (inHill(x, y) && inHill(x + 2, y)) pellet(x, y, row * 7 + col * 5 + ((row * col) % 3));
      }
    }
    for (let i = 0; i < 16; i++) {
      const t = ((f * 3 + i * 9) % 48) / 48;
      const y = 29 + t * t * (peak - 28);
      const x = 32 + ((i * 7) % 9) - 4 + ((i % 3) - 1) * t * 3;
      if (y < peak) pellet(x, y, i);
    }
    for (let i = 0; i < 4; i++) {
      const t = ((f * 2 + i * 12) % 24) / 24;
      const s = i % 2 ? 1 : -1;
      fx(() => disc(35 + s * (5 + t * 14), peak - Math.sin(t * Math.PI) * 6 + t * 8, 4, i % 2 ? 1 : 0), 1, i % 2 === 0);
    }
    const spots = [[18, 53], [46, 50], [32, 45], [55, 57]];
    const sp = spots[Math.floor(f / 12) % 4];
    if (f % 12 < 6) spark(sp[0], sp[1], f % 12 === 3 ? 9 : 6);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return plastic_pellets_mono;
},
function(){
const body_pillow_mono = (() => {
  // 猫形の抱き枕　1bit 12fps 48コマ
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
    const t = (f + 30) % 48;
    const squeeze = t < 20 ? 0 : t < 28 ? (t - 20) / 8 : t < 36 ? 1 : t < 42 ? 1 - (t - 36) / 6 * 1.2 : -0.2 * (48 - t) / 6;
    const puff = Math.max(0, squeeze);
    const FUR = [0.18, 0.82];
    const A = [21, 23], B = [50, 48];
    const wag = Math.sin(f * TAU / N * 2) * 2;
    part(() => { seg(51, 50, 58, 45, 4, 3.4, FUR); seg(58, 45, 58 + wag, 34, 3.4, 3, FUR); });
    line(56.5 + wag, 36.5, 60 + wag, 37, 3, 0, true); line(55.5, 41, 60, 42, 3, 0, true);
    const balls = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20, d = (u - 0.55) / 0.17;
      const r = 11.5 - squeeze * 5 * Math.exp(-d * d) + puff * 1.2 * (Math.exp(-(u - 0.2) * (u - 0.2) / 0.02) + Math.exp(-(u - 0.92) * (u - 0.92) / 0.02));
      balls.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, r]);
    }
    part(() => {
      for (let i = 1; i < balls.length; i++) {
        const [x0, y0, r0] = balls[i - 1], [x1, y1, r1] = balls[i];
        seg(x0, y0, x1, y1, r0, r1, (x, y) => 0.58 - ((x - (x0 + x1) / 2) * -0.65 + (y - (y0 + y1) / 2) * 0.76) / (r0 * 2.2));
      }
    });
    line(27, 36, 34, 43, 13, 1, true); line(34, 43, 45, 51, 13, 1, true);
    for (let k = 0; k < 4; k++) {
      const x = 33 + k * 5, y = 29 + k * 4.3, s = k === 2 ? squeeze * 2.5 : 0;
      seg(x + 7 - s, y - 4 + s, x + 2, y + 1, 1.6, 0.8, 0.04, true);
    }
    if (puff > 0.3) { line(33, 40, 37, 36, 1.6, 0); line(38, 46, 43, 40, 1.6, 0); }
    part(() => { ell(22, 43, 4.5, 4, [0.55, 1]); });
    part(() => { ell(42, 56, 5, 4, [0.55, 1]); });
    for (const [x, y] of [[20.5, 44], [23, 45], [40.5, 57], [43, 58]]) line(x, y, x + 0.4, y + 2, 1.6, 0, true);
    part(() => {
      poly([[7, 16], [8, 4], [18, 10]], 0.45);
      poly([[24, 9], [35, 6], [34, 19]], 0.45);
      ell(21, 21, 15.5, 13.5, [0.42, 1]);
    });
    poly([[9.5, 12.5], [9.8, 6.5], [15, 10]], 0.2);
    poly([[27, 10], [32.6, 8.5], [32, 15.5]], 0.2);
    ell(21, 27.5, 7.8, 5.6, 1);
    for (let k = -1; k <= 1; k++) seg(21 + k * 4, 8, 21 + k * 3.4, 13.5 - (k ? 1 : 0), 1.2, 0.5, 0.02);
    for (const x of [13.5, 28.5]) {
      if (puff > 0.5) path([[x - 2, 19], [x + 1.4, 21], [x - 2, 23]], 2.6, 0);
      else path([[x - 3, 21], [x - 1.2, 23], [x + 1.2, 23], [x + 3, 21]], 2.6, 0);
    }
    poly([[19.3, 24], [22.7, 24], [21, 26]], 0);
    path([[21, 26], [21, 27.5], [19, 29.3], [17.2, 28]], 1.8, 0);
    path([[21, 27.5], [23, 29.3], [24.8, 28]], 1.8, 0);
    for (const x of [10.5, 31.5]) for (let k = -1; k <= 1; k++) line(x + k * 1.4 - 0.5, 26.2, x + k * 1.4 + 0.3, 27.6, 1.4, 0);
    for (const s of [-1, 1]) {
      fx(() => { line(21 + s * 12, 25, 21 + s * 17.5, 23.8, 1.4, 0); line(21 + s * 12, 28.5, 21 + s * 17.5, 30.3, 1.4, 0); }, 1, true);
    }
    if (puff > 0.5) {
      const up = (t - 28) * 0.4;
      for (const [hx, hy] of [[47, 17 - up], [56, 26 - up * 0.6]]) {
        fx(() => {
          ell(hx - 1.7, hy, 2.2, 2.1, 0); ell(hx + 1.7, hy, 2.2, 2.1, 0);
          poly([[hx - 3.9, hy + 0.5], [hx + 3.9, hy + 0.5], [hx, hy + 5]], 0);
          line(hx - 2.4, hy - 0.2, hx - 1.6, hy - 0.9, 2.2, 1);
        }, 1, true);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return body_pillow_mono;
},
function(){
const toothpick_holder_mono = (() => {
  // 小鳥の爪楊枝入れ　1bit 12fps 48コマ
  const REF = 72, PX = 6, PY = 2, N = 48;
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
    let bow = 0, lift = 0;
    const smooth = u => u * u * (3 - 2 * u);
    const t = (f + 28) % 48;
    if (t < 8) bow = 0;
    else if (t < 16) bow = smooth((t - 8) / 8);
    else if (t < 24) { bow = 1 - smooth((t - 16) / 8); lift = 1; }
    else if (t < 36) { lift = 1; bow = -0.25; }
    else if (t < 44) { bow = smooth((t - 36) / 8) * 1.25 - 0.25; lift = 1; }
    else { bow = 1 - smooth((t - 44) / 4); }
    part(() => { ell(46, 37.5, 12.8, 4, 0.06); });
    const picks = [[39, 24, 42, 38], [44, 19, 45, 38], [50, 22, 48, 38], [56, 27, 52, 38], [47, 26, 50, 38]];
    picks.forEach((p, i) => {
      if (i === 0 && lift) return;
      part(() => { seg(p[0], p[1], p[2], p[3], 0.8, 1.2, [0.55, 1]); });
    });
    part(() => {
      poly([[33.5, 38], [39, 40.5], [46, 41], [53, 40.5], [58.5, 38], [57, 59], [52, 62], [40, 62], [35, 59]], (x, y) => {
        const b = x < 38 ? 0.55 : x < 41 ? 0.82 : x < 50 ? 0.55 : x < 55 ? 0.34 : 0.14;
        return Math.abs(((x - 46) * (1 + (y - 40) * -0.002) + 30) % 5.5) < 0.6 ? 0 : b;
      });
    });
    for (const off of [1, 6, 17]) {
      const p = [];
      for (let x = 34; x <= 58; x += 2) { const d = (x - 46) / 12.5; p.push([x, Math.min(60, 38 + 3 * Math.sqrt(Math.max(0, 1 - d * d)) + off)]); }
      if (off === 1) path(p, 2.4, 1, true); else { path(p, 4, 0, true); path(p, 1.4, 1, true); }
    }
    for (let k = 0; k < 3; k++) {
      const x = 39 + k * 7;
      poly([[x, 49.5], [x + 2.4, 52.5], [x, 55.5], [x - 2.4, 52.5]], 0);
      poly([[x, 50.6], [x + 1.4, 52.5], [x, 54.4], [x - 1.4, 52.5]], 1);
    }
    part(() => { box(9, 56, 5, 6, [0.08, 0.45]); });
    part(() => { box(4, 50, 30, 6, [0.18, 0.8], 2); });
    line(8, 53, 29, 53, 1.3, 0.2);
    for (const [a, b] of [[19, 18], [25, 26]]) { line(a, 43, b, 49.5, 4, 0); line(a, 43, b, 49.5, 1.8, 1); }
    line(15.5, 49.4, 20.5, 49.4, 3, 1); line(24, 49.4, 29, 49.4, 3, 1);
    xf(bow * 0.75, 22, 44);
    part(() => { poly([[13, 34], [3, 24], [5, 35], [13, 43]], 0.22); });
    path([[5, 27], [13, 37]], 2, 1, true); path([[5, 32], [11, 39]], 1.4, 0.7, true);
    part(() => { ell(21, 36, 11, 10, [0.06, 0.72]); ell(27, 25, 9, 8.5, [0.08, 0.78]); });
    ell(26.5, 38, 6.2, 7.2, (x, y) => 1.05 - Math.max(0, x - 26) / 14 - Math.max(0, y - 40) / 16, true);
    part(() => { ell(17, 36, 7, 5, [0, 0.5]); }, 1);
    line(13, 37.5, 21, 39.5, 1.5, 1); line(12, 35.5, 18, 37.5, 1.3, 0); line(14, 33, 21, 34.5, 1.8, 1);
    ell(30, 23, 3.2, 3.6, 1); ell(30.3, 23.2, 2.2, 2.6, 0); disc(29.6, 22.1, 2.8, 1);
    ell(27.5, 29, 2.4, 1.6, (x, y, px, py) => (px + py) % 3 ? 1 : 0);
    path([[25, 17], [22, 12.6]], 3, 0); path([[27, 17], [27, 12.6]], 3, 0);
    part(() => { poly([[35, 23], [44, 27], [35, 30.5]], (x, y) => y < 26.6 ? 1 : 0.62); });
    line(36, 27, 41, 27, 1.5, 0);
    if (lift) part(() => { seg(36, 33, 46, 20, 0.9, 1.2, [0.55, 1]); });
    xf(0);
    if (t >= 26 && t < 36) spark(56, 12, t % 4 < 2 ? 8 : 5);
    if (t >= 28 && t < 34) spark(8, 14, 5);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return toothpick_holder_mono;
},
function(){
const rewind_clock_fx_mono = (() => {
  // 時の巻き戻し　1bit 12fps 48コマ
  const REF = 73.5, PX = 2.7, PY = 2.7, N = 48;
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
    const ph = f * TAU / N, cx = 34, cy = 34;
    part(() => { box(31, 5, 7, 6, [0.2, 0.95], 1.5); });
    line(33, 6, 33, 9, 1.5, 0); line(35.5, 6, 35.5, 9, 1.5, 0);
    part(() => { ell(cx, cy, 24, 24, [0.08, 0.92]); });
    part(() => { ell(cx, cy, 20, 20, 1); });
    ell(cx, cy, 18.8, 18.8, (x, y) => Math.hypot(x - cx + 1.4, y - cy + 1.4) > 17.6 ? 0.55 : null);
    for (let k = 0; k < 3; k++) {
      const p = [];
      for (let i = 0; i < 26; i += 2) {
        const a = k * TAU / 3 - ph * 2 + i * 0.075, r = 5 + i * 0.5;
        p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      path(p, 4, 0.66);
    }
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.39;
      disc(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 4.6, 0); disc(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 2.4, 1);
    }
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12, big = k % 3 === 0;
      line(cx + Math.cos(a) * (big ? 14 : 16), cy + Math.sin(a) * (big ? 14 : 16), cx + Math.cos(a) * 18, cy + Math.sin(a) * 18, big ? 4 : 2, 0);
    }
    for (let k = 3; k >= 1; k--) {
      const a = -Math.PI / 2 - ph * 4 + k * 0.22;
      line(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, k === 1 ? 2.4 : 1.4, k === 1 ? 0.2 : 0.45);
    }
    const hand = (a, len, w) => { part(() => { seg(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len, w, 0.7, 0); }, 1); };
    hand(-Math.PI / 2 - ph * 4, 16, 1.6);
    hand(Math.PI - 0.5 - ph, 11, 2.2);
    part(() => { ell(cx, cy, 3, 3, [0.3, 1]); });
    disc(cx, cy, 3, 0);
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 16) % 48) / 48, r = 30.6 - t * 5.6;
      const w = t < 0.35 ? 3 : t < 0.7 ? 2.2 : 1.4;
      for (let s = 0; s < 3; s++) {
        const p = [];
        for (let i = 22; i < 50; i += 4) { const a = (s * 50 + i) * TAU / 150 - ph + k; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
        fx(() => path(p, w, 0), 1, true);
      }
    }
    for (let i = 0; i < 16; i++) {
      const t = ((f + i * 11) % 24) / 24, s = i % 2 ? 1 : -1;
      const x = cx + s * (19 + (i * 5) % 12) + Math.sin(t * TAU + i) * 1.5;
      const y = 63 - t * 56 - (i % 4);
      fx(() => disc(x, y, i % 4 === 0 ? 4.4 : 3, i % 3 ? 1 : 0), 1, i % 3 === 0);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rewind_clock_fx_mono;
},
function(){
const ofuda_storm_mono = (() => {
  // 舞い飛ぶ護符の嵐　1bit 12fps 48コマ
  const REF = 76, PX = 4, PY = 4, N = 48;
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
    const ph = f * TAU / N, cx = 34, cy = 34;
    let aim = 0, red = 0, rad = 21;
    if (f >= 24 && f < 30) aim = (f - 24) / 6;
    else if (f >= 30 && f < 36) { aim = 1; red = 1; rad = 21 - (f - 29) * 0.7; }
    else if (f >= 36 && f < 40) { aim = 1; red = 1; rad = 17 + (f - 35) * 1.6; }
    else if (f >= 40) { const u = (48 - f) / 8; aim = u; rad = 21 + 2.4 * u; }
    for (let k = 0; k < 4; k++) {
      const p = [];
      for (let i = 0; i < 30; i += 3) {
        const a = k * TAU / 4 + ph * 2 + i * 0.07, r = 5 + i * 0.34;
        p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      fx(() => path(p, red ? 3 : 2, 0), 1, true);
    }
    for (let k = 0; k < 7; k++) {
      const a = k * TAU / 7 + ph;
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      const swirl = a + 0.5 + 0.3 * Math.sin(ph * 3 + k * 2);
      let d = a + Math.PI / 2 - swirl;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      xf(swirl + d * aim, x, y);
      part(() => {
        poly([[x - 4.4, y - 8.4], [x + 4.4, y - 8.4], [x + 4.4, y + 8.4], [x - 4.4, y + 8.4]], (px) => px > x + 2.8 ? 0.55 : red ? 0.86 : 1);
      });
      const w = red ? 2.8 : 1.8;
      line(x - 2.4, y - 6, x + 2.4, y - 6, w, 0);
      line(x, y - 6, x, y + 6, w, 0);
      line(x - 2.4, y - 3, x + 2.4, y - 3, w, 0);
      line(x - 2.4, y - 3, x - 2.4, y - 0.8, w, 0);
      line(x + 2.4, y - 0.8, x - 2.4, y + 2, w, 0);
      line(x - 2.4, y + 4, x + 2.4, y + 4, w, 0);
      disc(x - 2.2, y + 6.2, 3, 0); disc(x + 2.2, y + 6.2, 3, 0);
      xf(0);
    }
    if (red) {
      const r = 3 + (f - 30) * 0.35;
      part(() => { ell(cx, cy, r, r, 0.15); });
      ell(cx, cy, r * 0.72, r * 0.72, 0.6);
      ell(cx, cy, r * 0.4, r * 0.4, 1);
      for (let k = 0; k < 7; k++) {
        const a = k * TAU / 7 + ph + TAU / 14;
        fx(() => line(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, 3, k % 2 ? 1 : 0), 1, k % 2 === 0);
      }
    } else {
      part(() => { ell(cx, cy, 3.4, 3.4, [0, 0.9]); });
      disc(cx - 1, cy - 1, 3, 1);
    }
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 - ph * 2;
      if ((f + i * 3) % 12 < 6) spark(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30, red ? 5 : 3);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ofuda_storm_mono;
},
function(){
const car_carrier_mono = (() => {
  // 車を積むキャリアカー　1bit 12fps 48コマ
  const REF = 74, PX = 3, PY = 3, N = 48;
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

  function car(x, y, c) {
    part(() => {
      poly([[x + 4, y], [x + 13, y], [x + 16, y + 4], [x + 18.3, y + 5], [x + 18.3, y + 9], [x - 0.3, y + 9], [x - 0.3, y + 5], [x + 2, y + 4]], (px, py) => py < y + 1.2 ? Math.min(1, c + 0.4) : py > y + 7.3 ? c * 0.35 : c);
    });
    for (const u of [4, 10]) {
      box(x + u, y + 2, 4, 3, 0);
      box(x + u + 0.5, y + 2.4, 3, 2.2, c > 0.7 ? 0.4 : 1);
    }
    disc(x + 17.2, y + 6, 3, c > 0.7 ? 0 : 1);
    part(() => { ell(x + 4, y + 9, 2.5, 2.5, 0); ell(x + 14, y + 9, 2.5, 2.5, 0); }, 1);
    disc(x + 4, y + 9, 4, 1); disc(x + 14, y + 9, 4, 1);
  }
  function scene(f) {
    const spin = f * TAU / 12;
    const STEEL = [0.2, 0.85];
    const j = k => Math.floor((f + k * 5) / 4) % 2 ? -1 : 0;
    part(() => {
      for (const x of [5, 25, 45]) seg(x, 26, x, 47, 1.2, 1.2, STEEL);
      seg(25, 30, 35, 46, 0.8, 0.8, STEEL);
    });
    car(6, 36 + j(0), 0.82);
    car(26, 36 + j(1), 0.32);
    part(() => { box(3, 29, 44, 3, [0.3, 0.95]); });
    car(5, 17 + j(2), 0.1);
    car(26, 17 + j(3), 0.56);
    part(() => { box(3, 47, 46, 5, [0.15, 0.75], 1); });
    for (let x = 6; x < 46; x += 5) line(x, 49.3, x + 1.6, 49.3, 2.4, 0);
    part(() => {
      poly([[48, 26], [58, 26], [63, 36], [63, 53], [47, 53], [47, 27]], (x, y) => y < 28.4 ? 0.9 : y > 49 ? 0.14 : x > 59 ? 0.3 : 0.55);
    });
    part(() => { poly([[50, 30], [57, 30], [60, 37], [50, 37]], (x, y) => x + y < 87 ? 1 : 0.7); }, 1);
    line(51.5, 35, 54.5, 31.5, 1.6, 0.4);
    line(48, 40.3, 62, 40.3, 2.4, 1);
    line(52, 39, 52, 49, 1.5, 0); line(60, 41, 60, 49, 1.5, 0);
    line(54, 43.5, 56, 43.5, 2.4, 0);
    box(61, 45, 2, 3, 1);
    part(() => { box(58, 50, 6, 3, [0.3, 1]); });
    part(() => { seg(46, 25, 46, 45, 1.2, 1.2, STEEL); });
    for (const x of [11, 22, 39, 55]) {
      part(() => { ell(x, 55, 5.6, 5.6, [0, 0.22]); });
      ell(x, 55, 3.6, 3.6, 1);
      for (let k = 0; k < 3; k++) line(x, 55, x + Math.cos(spin + k * TAU / 3) * 3, 55 + Math.sin(spin + k * TAU / 3) * 3, 2, 0);
      disc(x, 55, 4.4, 0); disc(x, 55, 2, 1);
    }
    for (let k = 0; k < 6; k++) {
      const x = 62 - ((f * 3 + k * 12) % 60);
      fx(() => line(x, 63, x + 3.5, 63, 2, 0), 1, true);
    }
    if (f % 24 < 8) spark(52, 31, f % 24 < 4 ? 6 : 3);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return car_carrier_mono;
}
]);
