window.pixelBatch("5271-mono",[
function(){
const articulated_bus_mono = (() => {
  // 蛇腹でつながる連節バス　1bit 12fps 48コマ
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

  function scene(f) {
    const ph = f * TAU / N;
    const stretch = Math.round(2 * Math.sin(ph * 2)), bend = Math.round(2 * Math.sin(ph * 2 + 1.4));
    const spin = f * TAU / 12;
    const bounce = k => Math.floor((f + k * 6) / 6) % 2 ? -1 : 0;
    const rearX = 4 + Math.round(-stretch / 2), rearY = 19 + bounce(0) + bend;
    const frontX = 38 + Math.round(stretch / 2), frontY = 19 + bounce(1);
    const x0 = rearX + 23, x1 = frontX + 1;
    part(() => {
      const n = 5, w = (x1 - x0) / n;
      for (let i = 0; i < n; i++) {
        const a = x0 + i * w, m = a + w / 2, b = a + w;
        const y = rearY + (frontY - rearY) * (i + 0.5) / n;
        poly([[a - 0.1, y + 3], [m, y + 1], [m, y + 30], [a - 0.1, y + 28]], 0.34);
        poly([[m, y + 1], [b + 0.1, y + 3], [b + 0.1, y + 28], [m, y + 30]], 0.04);
        line(m, y + 2, m, y + 29, 1.4, 1);
      }
    });
    const body = (x, y, w, front) => {
      part(() => {
        const nose = front ? 4 : 0;
        poly([[x + 2, y], [x + w - nose, y], [x + w, y + 7], [x + w, y + 32], [x, y + 32], [x, y + 2]], (px, py) => {
          if (py < y + 2.5) return 1;
          if (py < y + 4.5) return 0.7;
          if (py < y + 18) return 0.4;
          if (py < y + 21) return 1;
          if (py < y + 28) return 0.22;
          return 0.06;
        });
      });
      line(x + 1, y + 18, x + w - 1, y + 18, 1.6, 0);
      line(x + 1, y + 21, x + w - 1, y + 21, 1.6, 0);
      for (let i = 0; i < (front ? 2 : 3); i++) {
        const wx = x + 2 + i * 7;
        part(() => { box(wx, y + 7, 6, 9, (px, py) => py < y + 11 ? 1 : 0.82, 1.5); });
        line(wx + 1, y + 13, wx + 3.4, y + 8.5, 2, 0.35, true);
      }
      if (front) {
        part(() => { box(x + 17, y + 7, 7, 22, 0.04); });
        for (const u of [18, 21]) { box(x + u, y + 8, 2, 14, 0.8); line(x + u + 0.2, y + 12, x + u + 1, y + 9, 1.4, 1); }
        box(x + w - 1, y + 9, 2, 8, 1);
        box(x + w - 1, y + 25, 2, 3, 1);
      } else {
        box(x, y + 24, 2, 4, 0.9);
      }
      line(x + 2, y + 30, x + w - 2, y + 30, 1.5, 0.6);
    };
    body(rearX, rearY, 23, false);
    body(frontX, frontY, 25, true);
    part(() => { box(rearX + 5, rearY - 4, 12, 4, [0.25, 0.9], 1.5); });
    part(() => { box(frontX + 6, frontY - 4, 10, 4, [0.25, 0.9], 1.5); });
    for (const [x, y] of [[rearX + 7, rearY + 32], [frontX + 7, frontY + 32], [frontX + 20, frontY + 32]]) {
      part(() => { ell(x, y, 5.6, 5.6, [0, 0.22]); });
      ell(x, y, 3.6, 3.6, 1);
      for (let k = 0; k < 3; k++) line(x, y, x + Math.cos(spin + k * TAU / 3) * 3, y + Math.sin(spin + k * TAU / 3) * 3, 2, 0);
      disc(x, y, 4.4, 0); disc(x, y, 2, 1);
    }
    part(() => { box(4, 59, 60, 4, (x, y) => y < 59.6 ? 0.85 : 0.2, 1); });
    for (let x = 4; x < 64; x++) if ((x + f * 2) % 12 < 6) box(x, 61, 1, 1, 1);
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 8) % 24) / 24;
      fx(() => line(14 - t * 10, 8 + k * 3, 18 - t * 10, 8 + k * 3, 2, 0), 1, true);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return articulated_bus_mono;
},
function(){
const solar_car_mono = (() => {
  // 太陽電池カー　1bit 12fps 48コマ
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
    const bob = Math.floor(f / 6) % 2 ? -1 : 0;
    const spin = f * TAU / 12;
    const wheel = (x, y, r) => {
      part(() => { ell(x, y, r, r, [0, 0.22]); });
      ell(x, y, r * 0.62, r * 0.62, 1);
      for (let k = 0; k < 3; k++) line(x, y, x + Math.cos(spin + k * TAU / 3) * r * 0.55, y + Math.sin(spin + k * TAU / 3) * r * 0.55, 2, 0);
      disc(x, y, 4.4, 0); disc(x, y, 2, 1);
    };
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + ph;
      fx(() => line(13 + Math.cos(a) * 7.8, 13 + Math.sin(a) * 7.8, 13 + Math.cos(a) * (k % 2 ? 9.4 : 10.6), 13 + Math.sin(a) * (k % 2 ? 9.4 : 10.6), 2.4, 1), 1);
    }
    part(() => { ell(13, 13, 5.5, 5.5, [0.6, 1.1]); });
    wheel(40, 51, 5);
    xf(0, 0, 0, 0, bob);
    part(() => {
      poly([[4, 44], [12, 41], [52, 36], [61, 39], [64, 44], [60, 50], [50, 52], [14, 51], [6, 48]], (x, y) => {
        if (y < 45) return 1;
        if (y < 47) return 0.42;
        if (y < 49) return 0.82;
        return 0.3;
      });
    });
    line(6, 45, 62, 45, 1.5, 0); line(6, 47, 62, 47, 1.5, 0);
    part(() => { poly([[5, 41], [19, 25], [33, 21], [50, 24], [61, 37], [62, 40], [50, 42], [8, 45]], (x, y) => y > 41 ? 0.75 : 1); });
    const panel = [[9, 40], [20, 27], [33, 24], [48, 26], [58, 38], [48, 40], [10, 42]];
    const sweep = ((f * 2) % 48) / 48 * 90 - 10;
    part(() => {
      poly(panel, (x, y) => {
        const sk = x + (y - 30) * 0.9;
        const gx = ((sk % 8) + 8) % 8 < 0.75;
        const gy = (((y - (x - 34) * -0.06) % 5) + 5) % 5 < 0.6;
        const d = Math.abs(sk - sweep);
        if (gx || gy) return d < 4 ? 1 : 0.9;
        if (d < 2.5) return 0.85;
        if (d < 5) return 0.45;
        return y < 31 ? 0.2 : 0.06;
      });
    }, 1);
    part(() => { ell(40, 24, 9, 7, [0.3, 1.05]); });
    part(() => { box(31, 27, 19, 2.4, 1, 1); });
    path([[33.5, 23], [35, 20], [38, 18.4]], 2.6, 1);
    box(55, 43, 4, 2, 0.15);
    box(5, 45, 3, 2, 0);
    line(16, 50, 46, 50, 1.5, 0.8);
    xf(0);
    wheel(18, 52, 6);
    wheel(51, 52, 6);
    if (sweep > 8 && sweep < 56) spark(sweep, 29 + bob, f % 4 < 2 ? 8 : 5);
    for (let k = 0; k < 5; k++) {
      const t = ((f * 3 + k * 10) % 24) / 24;
      const y = [30, 56, 61, 35, 59][k];
      const x = [14, 34, 52, 10, 14][k] - t * 9;
      const w = y > 55 ? 4.5 : Math.min(4.5, 9 - x);
      if (w > 0.5) fx(() => line(x, y, x + w, y, 1.8, 0), 1, true);
    }
    for (let x = 8; x < 60; x += 1) if ((x + f * 3) % 16 === 0) { const x0 = x; fx(() => line(x0, 61, Math.min(60, x0 + 7), 61, 2, 0), 1, true); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return solar_car_mono;
},
function(){
const photo_mode_frame_mono = (() => {
  // 写真撮影モードの枠　1bit 12fps 48コマ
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
    let inset = 0, flash = 0, press = 0;
    if (f >= 16 && f < 28) inset = Math.round((f - 15) / 12 * 6);
    else if (f >= 28 && f < 36) { inset = 6; flash = f >= 30 ? 36 - f : 0; press = f < 33 ? 1 : 0; }
    else if (f >= 36 && f < 44) inset = Math.round((44 - f) / 8 * 6);
    const x0 = 5 + inset, x1 = 62 - inset, y0 = 5 + inset, y1 = 48 - Math.round(inset * 0.5);
    for (let k = 1; k <= 2; k++) {
      const x = x0 + (x1 - x0) * k / 3, y = y0 + (y1 - y0) * k / 3;
      fx(() => {
        for (let v = y0 + 2; v <= y1 - 4; v += 4) line(x, v, x, v + 2, 1.6, 0);
        for (let u = x0 + 2; u <= x1 - 4; u += 4) line(u, y, u + 2, y, 1.6, 0);
      }, 1, true);
    }
    const corner = (x, y, sx, sy) => {
      part(() => {
        const hx = Math.min(x, x + sx * 12), vy = Math.min(y, y + sy * 12);
        box(hx, Math.min(y, y + sy * 3), 13, 4, 1, 1);
        box(Math.min(x, x + sx * 3), vy, 4, 13, 1, 1);
      });
      const ex = x + sx * 2.4, ey = y + sy * 2.4;
      path([[x + sx * 11, ey], [ex, ey], [ex, y + sy * 11]], 2.4, 0.6, true);
    };
    corner(x0, y0, 1, 1); corner(x1, y0, -1, 1); corner(x0, y1, 1, -1); corner(x1, y1, -1, -1);
    const lock = inset >= 6;
    const mx = 34, my = Math.round((y0 + y1) / 2), s = 8 - Math.round(inset / 3);
    part(() => {
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) {
          line(mx + a * s, my + b * s, mx + a * (s - 3), my + b * s, lock ? 6 : 4, lock ? 0 : 1);
          line(mx + a * s, my + b * s, mx + a * s, my + b * (s - 3), lock ? 6 : 4, lock ? 0 : 1);
        }
      }
    });
    fx(() => { line(mx - 1.4, my, mx + 1.4, my, 2.4, 0); line(mx, my - 1.4, mx, my + 1.4, 2.4, 0); }, 1, true);
    part(() => { ell(14, 14 + Math.round(inset * 0.6), 2.4, 2.4, f % 24 < 16 ? [0, 0.4] : 0.75); });
    if (f % 24 < 16) disc(13.3, 13.3 + Math.round(inset * 0.6), 2.6, 1);
    const by = 12 + Math.round(inset * 0.6);
    part(() => { box(49, by, 8, 5, 1, 0.8); box(57, by + 1, 1.4, 3, 1); });
    box(50, by + 1, 6, 3, 0); box(50.5, by + 1.5, 3.5, 2, 0.75);
    const R = press ? 6 : 8;
    part(() => { ell(34, 54, 9, 9, [0.55, 1.1]); });
    part(() => { ell(34, 54, R - 2, R - 2, press ? 0.02 : [0, 0.6]); });
    if (!press) path([[30.6, 53], [31.6, 51.4], [33.2, 50.6]], 2.6, 1);
    if (flash > 0) {
      const r = flash * 3.6 - 1;
      const p = [];
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16, rr = i % 2 ? r * 0.45 : r * (i % 4 ? 0.75 : 1);
        p.push([mx + Math.cos(a) * rr, my + Math.sin(a) * rr]);
      }
      if (flash > 3) {
        fx(() => {
          for (let x = x0 + 5; x <= x1 - 5; x += 3) for (let y = y0 + 5; y <= y1 - 5; y += 3) disc(x + (y % 2), y, 2.4, 1);
        }, 1);
      }
      fx(() => { poly(p, 1); }, 2);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return photo_mode_frame_mono;
},
function(){
const damage_direction_mono = (() => {
  // 被弾方向の赤い弧　1bit 12fps 48コマ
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
    const cx = 34, cy = 34;
    const arc = (dir, age) => {
      if (age >= 30) return;
      const pop = age < 3 ? 3 - age : 0;
      const R = 28 - (age < 3 ? age - 1 : 0) * 0.6 + pop * 0.3;
      const half = 0.82;
      const thick = age < 3 ? 8.6 : age < 14 ? 7.6 : 6.6;
      const tones = age < 3 ? [0.3, 0.65, 1] : age < 14 ? [0.06, 0.28, 0.85] : [0, 0.14, 0.55];
      const fn = (x, y, px, py) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        const outer = Math.min(30.5, R + 2);
        if (r > outer || r < outer - thick - 0.5) return null;
        let d = Math.atan2(dy, dx) - dir;
        d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
        if (d > half) return null;
        const w = thick * (1 - Math.pow(d / half, 2));
        if (r < outer - w - 0.5) return null;
        if (age >= 22) {
          const cell = ((px >> 1) + (py >> 1)) % 2;
          if (cell || (age >= 26 && (px >> 1) % 2)) return null;
          return 0;
        }
        const k = (outer - r) / Math.max(1, w);
        return k < 0.2 ? tones[2] : k < 0.3 ? 0 : k < 0.65 ? tones[1] : tones[0];
      };
      if (age < 22) part(() => { shape(3, 3, 65, 65, fn); });
      else fx(() => shape(3, 3, 65, 65, fn), 0);
      if (age < 8) {
        for (let k = -2; k <= 2; k++) {
          const a = dir + k * 0.22, len = 4 - Math.abs(k);
          const r0 = 15 - age * 0.5;
          fx(() => line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * (r0 - len), cy + Math.sin(a) * (r0 - len), age < 3 ? 3 : 2, 0), 1, true);
        }
      }
    };
    [0, Math.PI, Math.PI / 2].forEach((d, i) => arc(d, (f - i * 16 + N) % N));
    const hit = f % 16 < 3;
    part(() => { ell(cx, cy, 4.2, 4.2, hit ? [0, 0.6] : [0.55, 1.1]); });
    disc(cx - 1.4, cy - 1.4, 4, 1);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const g0 = hit ? 9 : 7;
      part(() => { line(cx + a * g0, cy + b * g0, cx + a * (g0 + 3), cy + b * (g0 + 3), 4.4, 1); });
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return damage_direction_mono;
},
function(){
const department_store_mono = (() => {
  // 百貨店の本館　1bit 12fps 48コマ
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

  function stone(x, y, w, h) {
    part(() => {
      box(x, y, w, h, (px, py) => {
        if (px > x + w - 2) return 0.45;
        const row = Math.floor((py - y) / 4);
        const joint = (py - y) % 4 < 0.6 || (px + (row % 2) * 3.5) % 7 < 0.55;
        return joint ? 0.3 : 0.86;
      });
    });
  }
  function scene(f) {
    const order = Math.floor(f / 4) % 12;
    const pane = (x, y, w, h, idx) => {
      const on = idx <= order && order < 11;
      part(() => {
        box(x, y + 1, w, h - 1, on ? 1 : 0.06);
        box(x + 1, y, w - 2, 1.4, on ? 1 : 0.06);
      });
      if (on) box(x, y + h - 2.4, w, 2.4, 0.7);
      else line(x + 0.2, y + 4, x + 2, y + 1.6, 1.6, 1);
      line(x + w / 2 - 0.5, y, x + w / 2 - 0.5, y + h - 0.5, 1.5, 0);
      if (on) line(x, y + h * 0.45, x + w - 1, y + h * 0.45, 1.2, 0);
    };
    const wv = Math.round(Math.sin(f * TAU / 16));
    part(() => { seg(34, 3, 34, 10, 0.7, 0.7, 0.8); });
    part(() => { poly([[35, 2.6], [41, 3 + wv], [45, 4 - wv], [44, 8 - wv], [40, 7 + wv], [35, 8.4]], (x) => x > 39 && x < 42 ? 0.45 : 0.16); });
    stone(5, 24, 19, 38);
    stone(44, 24, 19, 38);
    stone(21, 16, 26, 46);
    part(() => { poly([[20, 16], [34, 8], [48, 16]], 0.62); });
    path([[23, 15], [34, 9], [45, 15]], 2, 1, true);
    for (const [x, y, w] of [[4, 22, 20], [44, 22, 20], [19, 16, 30]]) {
      part(() => { box(x, y, w, 3, (px, py) => py < y + 1.2 ? 1 : 0.3); });
    }
    for (let x = 6; x < 24; x += 3) { box(x, 25, 1.4, 1.6, 0); box(x + 39, 25, 1.4, 1.6, 0); }
    part(() => { ell(34, 24, 6.8, 6.8, [0.1, 0.85]); });
    ell(34, 24, 5.1, 5.1, 0); ell(34, 24, 4.5, 4.5, 1);
    for (const [a, b] of [[0, -3.6], [3.6, 0], [0, 3.6], [-3.6, 0]]) disc(34 + a, 24 + b, 2.4, 0);
    const m = f * TAU / N - Math.PI / 2;
    line(34, 24, 34 + Math.cos(m) * 3.6, 24 + Math.sin(m) * 3.6, 2, 0);
    line(34, 24, 32, 22.6, 2.6, 0);
    let i = 0;
    for (const x of [8, 16]) pane(x, 28, 5, 10, i++);
    for (const x of [24, 31, 39]) pane(x, 33, 5, 10, i++);
    for (const x of [47, 55]) pane(x, 28, 5, 10, i++);
    for (const x of [8, 16]) pane(x, 40, 5, 7, i++);
    for (const x of [47, 55]) pane(x, 40, 5, 7, i++);
    const show = (x, c) => {
      part(() => { box(x, 52, 14, 8, 0.92); });
      box(x, 58, 14, 2, 0.25);
      box(x + 3, 54.4, 3, 3.8, c); ell(x + 4, 53.4, 1.4, 1.4, 0);
      box(x + 9, 55, 3, 3, 0.1); disc(x + 10, 54, 3, 0);
    };
    show(7, 0.08);
    show(47, 0.45);
    part(() => { box(27, 50, 14, 12, 0.2); box(28, 49, 12, 1.4, 0.2); });
    for (const x of [29, 35]) { box(x, 51, 4, 10, (px, py) => py < 53 ? 1 : 0.78); line(x + 0.5, 57, x + 2.5, 52, 1.2, 1); }
    disc(32.2, 56, 2.6, 0); disc(35.2, 56, 2.6, 0);
    for (const [x, w] of [[5, 18], [45, 18], [24, 20]]) {
      part(() => {
        const st = px => Math.floor((px - x) / 3) % 2 ? 1 : 0.12;
        poly([[x + 2, 47], [x + w - 2, 47], [x + w, 52], [x, 52]], st);
        for (let k = 0; k < w - 1; k += 3) ell(x + k + 1.4, 52, 1.5, 1.6, Math.floor(k / 3) % 2 ? 1 : 0.12);
      });
    }
    part(() => { box(3, 61, 62, 2.4, (px, py) => py < 61.6 ? 0.9 : 0.35); });
    if (order >= 9 && order < 11) { spark(10, 13, 6); spark(58, 15, f % 4 < 2 ? 8 : 5); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return department_store_mono;
},
function(){
const gerbera_mono = (() => {
  const S = 68;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // 大輪のガーベラ
  function scene(f) {
    const ph = f * TAU / N, sway = Math.round(1.4 * Math.sin(ph));
    const cx = 34 + sway, cy = 26;
    part(() => curve([33, 60], [37, 47], [cx, cy + 6], 3, 2.4, [0.2, 0.85]));
    for (const d of [-1, 1]) {
      const b = [34 + d * 2, 55], tip = [34 + d * 21, 46 + d * 2 + Math.round(Math.sin(ph + d))];
      part(() => {
        poly([b, [34 + d * 8, 46], [34 + d * 16, 44 + d], tip, [34 + d * 14, 56], [34 + d * 6, 58]], [0.3, 0.8]);
        line(b[0], b[1], tip[0] - d * 3, tip[1] + 1, 0, 2);
        for (let i = 1; i < 4; i++) {
          const x = b[0] + (tip[0] - b[0]) * i / 4, y = b[1] + (tip[1] - b[1]) * i / 4;
          line(x, y, x + d * 3, y - 3.5, 1, 1);
          line(x, y, x + d * 4, y + 2.5, 1, 1);
        }
      });
    }
    const ring = (n, len, off, mat, wide, lag) => {
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n + off;
        const l = len * (0.86 + 0.14 * Math.sin(ph - i * TAU / n + lag)), ca = Math.cos(a), sa = Math.sin(a) * 0.86;
        part(() => {
          seg(cx + ca * 4, cy + sa * 4, cx + ca * l * 0.72, cy + sa * l * 0.72, 1, wide, mat);
          seg(cx + ca * l * 0.72, cy + sa * l * 0.72, cx + ca * l, cy + sa * l, wide, 0.9, mat);
          line(cx + ca * 6, cy + sa * 6, cx + ca * l * 0.68, cy + sa * l * 0.68, 0.75, 1);
        });
      }
    };
    ring(18, 21, 0.1, [0.06, 0.6], 2.5, 0);
    ring(14, 16, 0.32, [0, 0.45], 2.2, 1.6);
    ring(11, 11.5, 0.05, [0.1, 0.55], 1.7, 3.2);
    const r = 6.4 + 1.2 * Math.sin(ph);
    part(() => {
      ell(cx, cy, r, r * 0.9, [0.35, 0.9]);
      for (let i = 0; i < 30; i++) {
        const rr = r * 0.84 * Math.sqrt((i + 0.5) / 30), a = i * 2.4;
        dot(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9, 1, i % 2 ? 0 : 1);
      }
      ell(cx, cy, 2, 1.7, 1);
      dot(cx - 0.8, cy - 0.8, 1, 0);
    });
    if (f % 24 < 6) spark(cx - 17, cy - 17, f % 24 < 3 ? 1 : 2);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gerbera_mono;
},
function(){
const bougainvillea_mono = (() => {
  const S = 70;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // 白壁のブーゲンビリア
  const CL = [[18,17],[26,11],[36,12],[46,10],[54,15],[22,23],[33,19],[43,18],[15,28],[23,32],[32,27],[13,39],[21,42],[15,49],[20,54],[52,23]];
  const LX = [22,30,41,50,58,28,38,18,27,37,17,25,11,19,13,23,56,48];
  const LY = [13,16,7,15,21,18,23,22,37,16,34,47,44,57,32,27,27,21];
  function bract(x, y, s, rot) {
    part(() => {
      for (let j = 0; j < 3; j++) {
        const a = rot + j * TAU / 3;
        ell(x + Math.cos(a) * s * 0.75, y + Math.sin(a) * s * 0.75, s, s * 0.72, [0.12, 0.7], a);
        line(x, y, x + Math.cos(a) * s * 1.2, y + Math.sin(a) * s * 1.2, 0.85, 1);
      }
      dot(x, y, 2, 1); dot(x, y, 1, 0);
    });
  }
  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      rect(24, 16, 26, 45, (x, y, X, Y) => {
        // 漆喰とレンガ目地
        if (y > 55) return 0.12;
        return hash(X >> 1, Y >> 1) > 0.965 ? 0.8 : 0;
      });
      poly([[50, 16], [61, 20], [61, 58], [50, 61]], (x, y, X, Y) => y < 25 + (x - 50) / 3 ? 0.7 : hash(X >> 1, Y >> 1) > 0.94 ? 0.7 : 0.3);
    });
    part(() => {
      rect(36, 36, 9, 13, [0.65, 0.95]);
      ell(40, 36, 4.4, 4, 0.75);
      line(40, 33, 40, 48, 0, 2);
      line(36, 42, 44, 42, 0, 2);
      line(37, 37, 38, 35, 0, 1);
    });
    part(() => rect(34, 49, 13, 3, [0.1, 0.7]));
    part(() => curve([56, 16], [20, 6], [18, 30], 1.6, 1.2, [0.6, 1]));
    part(() => curve([18, 28], [10, 40], [18, 56], 1.2, 0.8, [0.6, 1]));
    for (let i = 0; i < 18; i++) {
      const x = LX[i], y = LY[i], dx = Math.round(Math.sin(ph + y * 0.14) * 1.1);
      const lx = 34 + (x - 34) * 0.93 + dx, ly = 34 + (y - 34) * 0.93;
      part(() => {
        ell(lx, ly, 4, 2.4, [0.5, 0.95], i * 1.3);
        line(lx - Math.cos(i * 1.3) * 3, ly - Math.sin(i * 1.3) * 3, lx + Math.cos(i * 1.3) * 3, ly + Math.sin(i * 1.3) * 3, 0, 1);
      });
    }
    CL.forEach((c, i) => {
      const dx = Math.sin(ph + c[1] * 0.14) * 1.6, dy = Math.sin(ph * 2 + i) * 0.5;
      bract(34 + (c[0] - 34) * 0.93 + dx, 34 + (c[1] - 34) * 0.93 + dy, i % 3 === 0 ? 3.6 : 3.1, i * 1.7 + Math.sin(ph + i) * 0.18);
    });
    for (let j = 0; j < 4; j++) {
      const q = ((f + j * 13) % N) / N;
      const x = [30, 24, 48, 16][j] - q * 6 + Math.sin(q * TAU * 2) * 3, y = [28, 36, 24, 46][j] + q * [34, 25, 36, 17][j];
      part(() => ell(x, y, 2.2, 1.3, [0.1, 0.6], q * 9 + j));
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bougainvillea_mono;
},
function(){
const chestnut_burr_mono = (() => {
  const S = 68;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // はじける栗のいが
  function nut(x, y, rx, ry, a) {
    part(() => {
      ell(x, y, rx, ry, [0.5, 1], a);
      ell(x - Math.sin(a) * ry * 0.62, y + Math.cos(a) * ry * 0.62, rx * 0.72, ry * 0.34, [0, 0.4], a);
      line(x - 2.2, y - 3.5, x - 2.8, y - 0.5, 0, 3);
      dot(x - 1, y - 4.2, 1.2, 0);
      line(x + 2, y - 3, x + 2.6, y + 1, 0.6, 1);
      line(x, y - ry - 1.4, x, y - ry + 0.4, 1, 2);
    });
  }
  function scene(f) {
    const q = (f + 24) % N;
    const ripe = q < 8 ? 0 : q < 18 ? (q - 8) / 10 : q < 40 ? 1 : 1 - (q - 40) / 8;
    const open = q < 12 ? 0 : q < 20 ? (q - 12) / 8 : q < 40 ? 1 : 1 - (q - 40) / 8;
    const lo = 0.04 + ripe * 0.24, hi = 0.55 + ripe * 0.35;
    const col = [lo, hi];
    const cx = 34, cy = 30, sh = Math.round(Math.sin(q * TAU / 8) * (q >= 8 && q < 14 ? 1 : 0));
    part(() => curve([34, 15], [37, 9], [47, 7], 1.8, 1.4, [0.4, 0.95]));
    part(() => {
      poly([[38, 12], [45, 9], [54, 10], [63, 16], [54, 18], [46, 16]], [0.15, 0.75]);
      line(39, 12, 60, 15, 1, 1);
      for (let x = 43; x < 56; x += 4) { line(x, 13, x + 3, 10.5, 1, 1); line(x, 13, x + 3, 16, 1, 1); }
    });
    const inside = (x, y) => {
      const v = (y - cy - 1) / 17;
      return Math.abs(x - cx - sh) < open * 15 * Math.sqrt(Math.max(0, 1 - v * v * 0.8)) * clamp((y - cy + 15) / 17, 0, 1);
    };
    const spread = open * 2.5;
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40 + 0.04, ca = Math.cos(a), sa = Math.sin(a), side = ca < 0 ? -1 : 1;
      const x = cx + sh + side * spread + ca * 15.5, y = cy + sa * 15.5, len = 6 + (i % 3);
      line(x, y, x + ca * len, y + sa * len, 1, 2);
    }
    if (open > 0) part(() => ell(cx + sh, cy + 1, 14, 15, [0.02, 0.5]));
    part(() => {
      for (const side of [-1, 1]) {
        ell(cx + sh + side * spread, cy, 17, 16.5, (x, y, X, Y, light) => {
          if ((x - cx - sh - side * spread) * side < 0 || inside(x, y)) return null;
          return lo + (hi - lo) * clamp((0.7 - light) * 1.5, 0, 1);
        });
      }
    });
    // とげ（外皮の上）
    for (let i = 0; i < 56; i++) {
      const a = i * 2.399, rr = 15.5 * Math.sqrt((i + 0.5) / 56);
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      const ca = Math.cos(a), sa = Math.sin(a) - 0.15;
      if (inside(x, y) || inside(x + ca * 4, y + sa * 4)) continue;
      const sx = x + sh + (ca < 0 ? -spread : spread);
      line(sx, y, sx + ca * 3.4, y + sa * 3.4, 1, 2);
      line(sx - 0.5, y - 0.5, sx + ca * 2 - 0.5, y + sa * 2 - 0.5, 0, 1);
    }
    if (open > 0.3) {
      nut(cx - 7, cy - 1, 5, 7, 0.35);
      nut(cx + 7, cy - 1, 5, 7, -0.35);
      let dy = 0, tilt = 0;
      if (q >= 24 && q < 34) { const m = (q - 24) / 10; dy = Math.round(m * m * 24); tilt = m * 0.7; }
      else if (q >= 34 && q < 40) { dy = 24 - [0, 3, 4, 3, 1, 0][q - 34]; tilt = 0.7; }
      if (q < 40) nut(cx + sh + Math.round(tilt * 6), cy + 6 + Math.round(dy * 0.88), 5, 6.5, tilt);
    }
    if (q >= 34 && q < 37) for (const d of [-1, 1]) spark(cx + 4 + d * (9 + q - 34), 61, 1);
    if (q >= 20 && q < 26) spark(cx - 8, cy - 4, q % 2 + 1);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chestnut_burr_mono;
},
function(){
const gladius_sword_mono = (() => {
  const S = 68;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // 剣闘の短剣グラディウス
  const R2 = Math.SQRT1_2;
  const P = (u, v) => [13 + u * R2 + v * R2, 55 - u * R2 + v * R2];
  const UV = (x, y) => [((x - 13) - (y - 55)) * R2, ((x - 13) + (y - 55)) * R2];
  function scene(f) {
    const q = (f + 10) % N;
    const sweep = q < 24 ? 20 + q * 2.4 : -99;
    const tight = f % 24 < 5 ? [0, 0.6, 0.8, 0.5, 0.2][f % 24] : 0;
    part(() => {
      poly([P(23, -5), P(27, -7), P(48, -5.4), P(56, -6), P(68, 0), P(56, 6), P(48, 5.4), P(27, 7), P(23, 5)], (x, y, X, Y) => {
        const [u, v] = UV(x, y);
        const s = u - sweep + v * 0.6;
        if (Math.abs(s) < 2) return 0;
        if (Math.abs(s) < 3.2) return 1;
        if (Math.abs(v) < 0.7 && u < 61) return 1;
        if (v >= 0.7 && v < 1.8 && u < 59) return 0;
        if (v < -0.7) return Math.abs(v) > 4.4 ? 0 : v > -2 ? 0.3 : 0.08;
        return v > 4.6 ? 0.15 : v < 2.6 ? 0.8 : 0.55;
      });
    });
    part(() => {
      const r = 3.2 - tight * 0.7, a = P(8, 0), b = P(21, 0);
      seg(a[0], a[1], b[0], b[1], r, r, [0.45, 0.95]);
      for (let j = 10; j <= 19; j += 3) {
        const c = P(j - 1, -r), d = P(j + 1, r);
        line(c[0], c[1], d[0], d[1], 1, 3);
        const e = P(j, -r), g = P(j + 2, r);
        line(e[0], e[1], g[0], g[1], tight > 0.4 ? 0 : 0.3, 1);
      }
    });
    part(() => {
      const a = P(22, -8), b = P(22, 8);
      seg(a[0], a[1], b[0], b[1], 3.4, 3.4, [0.1, 0.75]);
      for (const s of [-1, 1]) { const c = P(21, s * 4), d = P(23, s * 7); line(c[0], c[1], d[0], d[1], 0.9, 1); }
      const m = P(22, 0);
      ell(m[0], m[1], 2.4, 2.4, [0, 0.8]);
      dot(m[0], m[1], 1, 1);
    });
    part(() => {
      const c = P(4, 0);
      ell(c[0], c[1], 6.4, 6.4, [0.1, 0.85]);
      line(c[0] - 4, c[1] + 0.5, c[0] + 1, c[1] + 3.5, 0.9, 1);
      line(c[0] - 1.5, c[1] - 3.5, c[0] + 3.5, c[1] - 0.5, 0.9, 1);
      dot(c[0] - 2.5, c[1] - 3, 2, 0);
      const e = P(-1.5, 0);
      ell(e[0], e[1], 1.8, 1.8, [0, 0.7]);
    });
    if (q >= 17 && q < 25) {
      const t = P(65, 0);
      spark(t[0] - 1, t[1] + 1, [1, 2, 3, 4, 3, 3, 2, 1][q - 17]);
    }
    if (q >= 30 && q < 36) { const m = P(36, -4); spark(m[0], m[1], 1); }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gladius_sword_mono;
},
function(){
const sasumata_mono = (() => {
  const S = 74;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // 捕り物のさすまた
  const R2 = Math.SQRT1_2;
  function scene(f) {
    const q = f % 24;
    const d = [3, 3, 3, 3, 3, 2.5, 2, 1.5, 1, 0.5, 0, -0.5, -1, -1.5, -2, -2.5, -3, -3, -3, -3, -2, 0, 1.5, 2.5][q];
    const P = (u, v) => [14 + (u + d) * R2 + v * R2, 58 - (u + d) * R2 + v * R2];
    const sg = (a, b, r0, r1, c) => seg(a[0], a[1], b[0], b[1], r0, r1, c);
    const ln = (a, b, c, w) => line(a[0], a[1], b[0], b[1], c, w);
    const IRON = [0.1, 0.9];
    part(() => {
      sg(P(-2, 0), P(43, 0), 2.3, 2.3, [0.15, 0.8]);
      for (let u = 3; u < 34; u += 7) ln(P(u, 0.2), P(u + 4, 0.8), 0.9, 1);
      for (const u of [1, 13, 16, 19]) { sg(P(u, -2), P(u + 1, 2), 1.2, 1.2, 0); }
    });
    part(() => sg(P(-3, 0), P(0, 0), 3, 3, IRON));
    part(() => {
      const pts = [P(61, -11), P(51, -11), P(45, -8), P(43, 0), P(45, 8), P(51, 11), P(61, 11)];
      for (let i = 0; i < pts.length - 1; i++) sg(pts[i], pts[i + 1], 2.3, 2.3, IRON);
      sg(P(61, -11), P(65, -10), 2.3, 0.6, IRON);
      sg(P(61, 11), P(65, 10), 2.3, 0.6, IRON);
      for (const [u, v, du, dv] of [[53, -12, -3, -4], [53, 12, -3, 4]]) sg(P(u, v), P(u + du, v + dv), 1.4, 0.4, [0, 0.5]);
      sg(P(36, 0), P(44, 0), 3.2, 3.2, IRON);
      ln(P(38, -3), P(38, 3), 1, 2);
      ln(P(41, -3), P(41, 3), 1, 2);
      ln(P(48, -10.5), P(60, -11.8), 0, 2);
      for (const u of [48, 56]) { const a = P(u, -10.6), b = P(u, 10.6); dot(a[0], a[1], 1.2, 1); dot(b[0], b[1], 1.2, 1); }
    });
    const fast = q >= 20 || q < 5;
    part(() => {
      for (let i = 0; i < 4; i++) {
        const w = Math.sin(f * TAU / 8 + i * 1.7) * (fast ? 1.4 : 2.4);
        const a = P(38, 1 + i * 0.5), b = P(29 - i, 6 + i * 2 + w), c = P((fast ? 17 : 26) + i * 2, (fast ? 5 : 13) + i * 2 - w);
        part(() => {
          curve(a, b, c, 1.8, 0.7, [0.45, 0.95]);
          ln(a, [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4], 0.1, 1);
        }, true);
      }
    });
    part(() => { const c = P(38, 1); ell(c[0], c[1], 3.2, 3.2, [0, 0.8]); dot(c[0], c[1], 1, 1); });
    if (q < 7) {
      const t = P(q < 4 ? 63 : 56, q < 4 ? -10 : 11), m = P(46, -7);
      spark(t[0] - 1, t[1] + 1, [3, 4, 3, 2, 2, 1, 1][q]);
      if (q < 4) spark(m[0], m[1], 1);
    }
    if (q >= 22 || q < 3) {
      for (const [u, v] of [[14, -7], [24, -9], [4, -6]]) stroke([P(u, v), P(u - 6, v)], 1, true);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sasumata_mono;
}
]);
