window.pixelBatch("5661-mono",[
function(){
const passion_flower_mono = (() => {
  // トケイソウ 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, U = S / 68;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [];
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dith = (t, x, y) => t > BAYER[(y & 3) * 4 + (x & 3)] ? 2 : 1;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標（68マス）から画素座標へ
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [
      S / 2 + ((OX + TX + dx * CA - dy * SA - 34) * SC + VX) * U,
      S / 2 + ((OY + TY + dx * SA + dy * CA - 34) * SC + VY) * U
    ];
  }
  // fn は明るさ 0(黒)～1(白) を返す。null なら塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(e));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const isFn = typeof fn === "function", inv = 1 / (U * SC);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - S / 2) * inv - VY / SC + 34 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - S / 2) * inv - VX / SC + 34 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const t = isFn ? fn(lx, ly, x, y) : fn;
        if (t !== null) g[i] = dith(t, x, y);
      }
    }
  }
  // t に [暗, 明] を渡すと左上から光を当てた球面の陰影になる
  function ell(cx, cy, rx, ry, t, clip) {
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (isFn) return t(lx, ly, x, y);
      if (!arr) return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.25);
    }, clip);
  }
  function ring(cx, cy, rx, ry, w, t, clip) {
    const isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const qx = (lx - cx) / (rx - w), qy = (ly - cy) / (ry - w);
      if (qx * qx + qy * qy <= 1) return null;
      return isFn ? t(lx, ly, x, y) : t;
    }, clip);
  }
  // 太さの変わる線分。t が関数なら (lx, ly, x, y, 長さ方向, 幅方向) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, len = Math.hypot(ddx, ddy) || 1;
    let nx = -ddy / len, ny = ddx / len;
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / (len * len));
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (isFn) return t(lx, ly, x, y, u, (qx * nx + qy * ny) / r);
      if (!arr) return t;
      return t[0] + (t[1] - t[0]) * clamp(0.55 + (qx * nx + qy * ny) / r * 0.75);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const isFn = typeof t === "function";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (isFn ? t(lx, ly, x, y) : t) : null;
    }, clip);
  }
  function rect(x, y, w, h, t, clip) { shape(x, y, x + w, y + h, t, clip); }
  function rrect(x, y, w, h, r, t, clip) {
    const isFn = typeof t === "function";
    shape(x, y, x + w, y + h, (lx, ly, X, Y) => {
      const cx = lx < x + r ? x + r : lx > x + w - r ? x + w - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - r ? y + h - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r) return null;
      return isFn ? t(lx, ly, X, Y) : t;
    }, clip);
  }
  // 画素単位の丸い点
  function stamp(X, Y, r, col, clip) {
    const two = r >= 0.4 && r < 0.9, n = two ? 1 : r < 0.4 ? 0 : Math.ceil(r);
    for (let j = two ? 0 : -n; j <= n; j++) for (let i = two ? 0 : -n; i <= n; i++) {
      if (!two && i * i + j * j > r * r + 0.25) continue;
      const x = X + i, y = Y + j;
      if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
      const k = y * S + x;
      if (clip && !g[k]) continue;
      g[k] = col ? 2 : 1;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  // 太さを画素で指定する折れ線（col 0=黒 1=白）
  function line(pts, w, col, clip) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = dev(pts[s][0], pts[s][1]), b = dev(pts[s + 1][0], pts[s + 1][1]);
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let i = 0; i <= n; i++) stamp(Math.floor(a[0] + (b[0] - a[0]) * i / n), Math.floor(a[1] + (b[1] - a[1]) * i / n), (w - 1) / 2, col, clip);
    }
  }
  function dot(x, y, r, col, clip) { const p = dev(x, y); stamp(Math.floor(p[0]), Math.floor(p[1]), r, col, clip); }
  // 黒い主線で縁取った部品を重ねる
  const discs = {};
  function disc(w) {
    if (!discs[w]) {
      const n = Math.ceil(w), off = discs[w] = [];
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= w * w + 0.5) off.push(j * S + i);
    }
    return discs[w];
  }
  function part(fn, ow) {
    const off = disc(Math.min(ow || 2, 2.4));
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer;
    fn();
    g = base;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x, v = layer[i];
        if (!v) continue;
        base[i] = v;
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (!layer[j]) base[j] = 1; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function put(x, y, v) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base[y * S + x] = v;
  }
  // 十字のきらめき（黒ふち付き）
  function sparkle(x, y, r) {
    if (r > 0) { const p = dev(x, y); post.push([0, Math.floor(p[0]), Math.floor(p[1]), Math.round(r * 2.4) + 1]); }
  }
  // 粒（col 1=黒ふちの白粒 0=黒粒）
  function grain(x, y, r, col) {
    const p = dev(x, y); post.push([col ? 2 : 1, Math.floor(p[0]), Math.floor(p[1]), r]);
  }
  function drawPost() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
        }
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, 1);
        for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 2);
      } else {
        const R = q[0] === 2 ? r + 1.5 : r, n = Math.ceil(R);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = i * i + j * j;
          if (d <= R * R + 0.25) put(X + i, Y + j, q[0] === 2 && d <= r * r + 0.25 ? 2 : 1);
        }
      }
    }
  }

  const SC = 1, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const leaf = a => part(() => {
      xf(a, 34, 34);
      poly([[34, 30], [41, 17], [39, 8], [34, 2], [29, 8], [27, 17]], (lx, ly) => lx < 34 ? 0.45 : 0.18);
      line([[34, 28], [34, 6]], 2, 1, true);
      for (const y of [11, 17]) line([[34, y + 5], [30, y]], 1.2, 1, true), line([[34, y + 5], [38, y]], 1.2, 1, true);
      xf(0);
    });
    leaf(-0.78); leaf(2.36); leaf(0.78 + Math.PI / 2);
    const petal = (a, len, w, inner, tip) => part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      const P = (d, o) => [34 + c * d - s * o, 34 + s * d + c * o];
      poly([P(4, -3), P(len * 0.55, -w), P(len - 3, -w * 0.75), P(len, 0), P(len - 3, w * 0.75), P(len * 0.55, w), P(4, 3)], (lx, ly) => {
        const d = Math.hypot(lx - 34, ly - 34);
        return d > len - 5 ? tip : clamp(inner + (d - 14) * 0.05);
      });
      line([P(17, 0), P(len - 4, 0)], 1.2, 0, true);
    });
    for (let i = 0; i < 5; i++) petal(-Math.PI / 2 + (i + 0.5) * TAU / 5, 26, 6.5, 0.4, 0.75);
    for (let i = 0; i < 5; i++) petal(-Math.PI / 2 + i * TAU / 5, 27, 7, 0.8, 1);
    for (let i = 0; i < 30; i++) {
      const a = i * TAU / 30, sw = Math.sin(ph + i * 0.7) * 0.11;
      const at = d => [34 + Math.cos(a + sw * d / 18) * d, 34 + Math.sin(a + sw * d / 18) * d];
      const p0 = at(6), p1 = at(10.5), p2 = at(13.5), p3 = at(i % 2 ? 19.5 : 17);
      line([p0, p1], 2.4, 0);
      line([p2, p3], 2.4, 0);
      line([p1, p2], 2.4, 1);
    }
    part(() => {
      ell(34, 34, 7, 7, (lx, ly) => Math.hypot(lx - 34, ly - 34) > 5.6 ? 0 : clamp(0.62 - (lx + ly - 68) * 0.05));
    }, 1.5);
    for (let i = 0; i < 5; i++) {
      const a = ph + i * TAU / 5;
      part(() => {
        const x = 34 + Math.cos(a) * 9, y = 34 + Math.sin(a) * 9;
        seg(34, 34, x, y, 1, 1, 0.9);
        seg(x + Math.sin(a) * 2.4, y - Math.cos(a) * 2.4, x - Math.sin(a) * 2.4, y + Math.cos(a) * 2.4, 1.4, 1.4, 1);
        dot(x, y, 1, 0);
      }, 1.5);
    }
    part(() => {
      for (let i = 0; i < 3; i++) {
        const a = -ph + i * TAU / 3;
        const x = 34 + Math.cos(a) * 7, y = 34 + Math.sin(a) * 7;
        seg(34, 34, x, y, 0.9, 0.9, 0.15);
        ell(x, y, 2.3, 2.3, [0, 0.55]);
        dot(x - 0.7, y - 0.7, 1, 1);
      }
      ell(34, 34, 2.9, 2.9, [0.6, 1.1]);
    }, 1.5);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    drawPost();
    for (let i = 0; i < base.length; i++) px[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return passion_flower_mono;
},
function(){
const led_ceiling_light_mono = (() => {
  // 調色シーリングライト 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, U = S / 68;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [];
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dith = (t, x, y) => t > BAYER[(y & 3) * 4 + (x & 3)] ? 2 : 1;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標（68マス）から画素座標へ
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [
      S / 2 + ((OX + TX + dx * CA - dy * SA - 34) * SC + VX) * U,
      S / 2 + ((OY + TY + dx * SA + dy * CA - 34) * SC + VY) * U
    ];
  }
  // fn は明るさ 0(黒)～1(白) を返す。null なら塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(e));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const isFn = typeof fn === "function", inv = 1 / (U * SC);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - S / 2) * inv - VY / SC + 34 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - S / 2) * inv - VX / SC + 34 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const t = isFn ? fn(lx, ly, x, y) : fn;
        if (t !== null) g[i] = dith(t, x, y);
      }
    }
  }
  // t に [暗, 明] を渡すと左上から光を当てた球面の陰影になる
  function ell(cx, cy, rx, ry, t, clip) {
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (isFn) return t(lx, ly, x, y);
      if (!arr) return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.25);
    }, clip);
  }
  function ring(cx, cy, rx, ry, w, t, clip) {
    const isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const qx = (lx - cx) / (rx - w), qy = (ly - cy) / (ry - w);
      if (qx * qx + qy * qy <= 1) return null;
      return isFn ? t(lx, ly, x, y) : t;
    }, clip);
  }
  // 太さの変わる線分。t が関数なら (lx, ly, x, y, 長さ方向, 幅方向) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, len = Math.hypot(ddx, ddy) || 1;
    let nx = -ddy / len, ny = ddx / len;
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / (len * len));
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (isFn) return t(lx, ly, x, y, u, (qx * nx + qy * ny) / r);
      if (!arr) return t;
      return t[0] + (t[1] - t[0]) * clamp(0.55 + (qx * nx + qy * ny) / r * 0.75);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const isFn = typeof t === "function";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (isFn ? t(lx, ly, x, y) : t) : null;
    }, clip);
  }
  function rect(x, y, w, h, t, clip) { shape(x, y, x + w, y + h, t, clip); }
  function rrect(x, y, w, h, r, t, clip) {
    const isFn = typeof t === "function";
    shape(x, y, x + w, y + h, (lx, ly, X, Y) => {
      const cx = lx < x + r ? x + r : lx > x + w - r ? x + w - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - r ? y + h - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r) return null;
      return isFn ? t(lx, ly, X, Y) : t;
    }, clip);
  }
  // 画素単位の丸い点
  function stamp(X, Y, r, col, clip) {
    const two = r >= 0.4 && r < 0.9, n = two ? 1 : r < 0.4 ? 0 : Math.ceil(r);
    for (let j = two ? 0 : -n; j <= n; j++) for (let i = two ? 0 : -n; i <= n; i++) {
      if (!two && i * i + j * j > r * r + 0.25) continue;
      const x = X + i, y = Y + j;
      if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
      const k = y * S + x;
      if (clip && !g[k]) continue;
      g[k] = col ? 2 : 1;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  // 太さを画素で指定する折れ線（col 0=黒 1=白）
  function line(pts, w, col, clip) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = dev(pts[s][0], pts[s][1]), b = dev(pts[s + 1][0], pts[s + 1][1]);
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let i = 0; i <= n; i++) stamp(Math.floor(a[0] + (b[0] - a[0]) * i / n), Math.floor(a[1] + (b[1] - a[1]) * i / n), (w - 1) / 2, col, clip);
    }
  }
  function dot(x, y, r, col, clip) { const p = dev(x, y); stamp(Math.floor(p[0]), Math.floor(p[1]), r, col, clip); }
  // 黒い主線で縁取った部品を重ねる
  const discs = {};
  function disc(w) {
    if (!discs[w]) {
      const n = Math.ceil(w), off = discs[w] = [];
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= w * w + 0.5) off.push(j * S + i);
    }
    return discs[w];
  }
  function part(fn, ow) {
    const off = disc(Math.min(ow || 2, 2.4));
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer;
    fn();
    g = base;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x, v = layer[i];
        if (!v) continue;
        base[i] = v;
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (!layer[j]) base[j] = 1; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function put(x, y, v) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base[y * S + x] = v;
  }
  // 十字のきらめき（黒ふち付き）
  function sparkle(x, y, r) {
    if (r > 0) { const p = dev(x, y); post.push([0, Math.floor(p[0]), Math.floor(p[1]), Math.round(r * 2.4) + 1]); }
  }
  // 粒（col 1=黒ふちの白粒 0=黒粒）
  function grain(x, y, r, col) {
    const p = dev(x, y); post.push([col ? 2 : 1, Math.floor(p[0]), Math.floor(p[1]), r]);
  }
  function drawPost() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
        }
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, 1);
        for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 2);
      } else {
        const R = q[0] === 2 ? r + 1.5 : r, n = Math.ceil(R);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = i * i + j * j;
          if (d <= R * R + 0.25) put(X + i, Y + j, q[0] === 2 && d <= r * r + 0.25 ? 2 : 1);
        }
      }
    }
  }

  const SC = 1, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const w = 0.5 - 0.5 * Math.cos(ph);
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const rx = 14 + t * 16, ry = 5 + t * 9, cy = 33 + t * 17;
      shape(34 - rx, cy, 34 + rx, cy + ry, (lx, ly) => {
        const d = Math.hypot((lx - 34) / rx, (ly - cy) / ry);
        if (d > 1 || d < 1 - (t < 0.4 ? 1.2 : 0.85) / ry) return null;
        return Math.floor(lx / (t < 0.4 ? 3.5 : 2)) % (t < 0.4 ? 4 : 2) ? 0 : null;
      });
    }
    part(() => {
      ell(34, 11, 17, 6, [0.3, 0.9]);
      rrect(17, 8, 35, 6, 2, (lx) => lx < 24 ? 0.95 : lx > 44 ? 0.25 : 0.6);
    });
    part(() => { ell(34, 24, 29, 14, [0.05, 0.75]); }, 2.5);
    part(() => {
      ell(34, 21, 29, 12.5, 0.75);
      ell(34, 20.5, 27, 11, 0.95);
    }, 1.5);
    part(() => {
      ell(34, 24, 24, 10.5, 0.2 + w * 0.65);
      ell(34, 23.5, 22, 9, 0.42 + w * 0.56);
      ell(32, 22.5, 18, 7, 0.62 + w * 0.4);
      ell(29, 21, 10, 4, 0.82 + w * 0.2);
      line([[18, 22], [20.5, 19], [26, 16.8]], 2, 1, true);
    }, 2);
    const rays = [[10, 39, -1, 1], [19, 42, -0.5, 1], [34, 44, 0, 1], [49, 42, 0.5, 1], [58, 39, 1, 1]];
    for (const r of rays) {
      const s = 3 + w * 2.5 + ((f / 4 | 0) + r[0]) % 2;
      for (let k = 0; k < s; k += 2) grain(r[0] + r[2] * k * 0.8, r[1] + r[3] * k, k < 2 ? 1.8 : 1.1, 0);
    }
    sparkle(8, 9, f % 24 < 12 ? 2 : 1);
    sparkle(60, 8, f % 24 < 12 ? 1 : 2);
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48;
      grain(9 + i * 10, 49 + t * 11, i % 2 ? 1.8 : 1.2, i % 2);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    drawPost();
    for (let i = 0; i < base.length; i++) px[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return led_ceiling_light_mono;
},
function(){
const airbrush_mono = (() => {
  // エアブラシ 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, U = S / 68;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [];
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dith = (t, x, y) => t > BAYER[(y & 3) * 4 + (x & 3)] ? 2 : 1;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標（68マス）から画素座標へ
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [
      S / 2 + ((OX + TX + dx * CA - dy * SA - 34) * SC + VX) * U,
      S / 2 + ((OY + TY + dx * SA + dy * CA - 34) * SC + VY) * U
    ];
  }
  // fn は明るさ 0(黒)～1(白) を返す。null なら塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(e));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const isFn = typeof fn === "function", inv = 1 / (U * SC);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - S / 2) * inv - VY / SC + 34 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - S / 2) * inv - VX / SC + 34 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const t = isFn ? fn(lx, ly, x, y) : fn;
        if (t !== null) g[i] = dith(t, x, y);
      }
    }
  }
  // t に [暗, 明] を渡すと左上から光を当てた球面の陰影になる
  function ell(cx, cy, rx, ry, t, clip) {
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (isFn) return t(lx, ly, x, y);
      if (!arr) return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.25);
    }, clip);
  }
  function ring(cx, cy, rx, ry, w, t, clip) {
    const isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const qx = (lx - cx) / (rx - w), qy = (ly - cy) / (ry - w);
      if (qx * qx + qy * qy <= 1) return null;
      return isFn ? t(lx, ly, x, y) : t;
    }, clip);
  }
  // 太さの変わる線分。t が関数なら (lx, ly, x, y, 長さ方向, 幅方向) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, len = Math.hypot(ddx, ddy) || 1;
    let nx = -ddy / len, ny = ddx / len;
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / (len * len));
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (isFn) return t(lx, ly, x, y, u, (qx * nx + qy * ny) / r);
      if (!arr) return t;
      return t[0] + (t[1] - t[0]) * clamp(0.55 + (qx * nx + qy * ny) / r * 0.75);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const isFn = typeof t === "function";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (isFn ? t(lx, ly, x, y) : t) : null;
    }, clip);
  }
  function rect(x, y, w, h, t, clip) { shape(x, y, x + w, y + h, t, clip); }
  function rrect(x, y, w, h, r, t, clip) {
    const isFn = typeof t === "function";
    shape(x, y, x + w, y + h, (lx, ly, X, Y) => {
      const cx = lx < x + r ? x + r : lx > x + w - r ? x + w - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - r ? y + h - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r) return null;
      return isFn ? t(lx, ly, X, Y) : t;
    }, clip);
  }
  // 画素単位の丸い点
  function stamp(X, Y, r, col, clip) {
    const two = r >= 0.4 && r < 0.9, n = two ? 1 : r < 0.4 ? 0 : Math.ceil(r);
    for (let j = two ? 0 : -n; j <= n; j++) for (let i = two ? 0 : -n; i <= n; i++) {
      if (!two && i * i + j * j > r * r + 0.25) continue;
      const x = X + i, y = Y + j;
      if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
      const k = y * S + x;
      if (clip && !g[k]) continue;
      g[k] = col ? 2 : 1;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  // 太さを画素で指定する折れ線（col 0=黒 1=白）
  function line(pts, w, col, clip) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = dev(pts[s][0], pts[s][1]), b = dev(pts[s + 1][0], pts[s + 1][1]);
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let i = 0; i <= n; i++) stamp(Math.floor(a[0] + (b[0] - a[0]) * i / n), Math.floor(a[1] + (b[1] - a[1]) * i / n), (w - 1) / 2, col, clip);
    }
  }
  function dot(x, y, r, col, clip) { const p = dev(x, y); stamp(Math.floor(p[0]), Math.floor(p[1]), r, col, clip); }
  // 黒い主線で縁取った部品を重ねる
  const discs = {};
  function disc(w) {
    if (!discs[w]) {
      const n = Math.ceil(w), off = discs[w] = [];
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= w * w + 0.5) off.push(j * S + i);
    }
    return discs[w];
  }
  function part(fn, ow) {
    const off = disc(Math.min(ow || 2, 2.4));
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer;
    fn();
    g = base;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x, v = layer[i];
        if (!v) continue;
        base[i] = v;
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (!layer[j]) base[j] = 1; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function put(x, y, v) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base[y * S + x] = v;
  }
  // 十字のきらめき（黒ふち付き）
  function sparkle(x, y, r) {
    if (r > 0) { const p = dev(x, y); post.push([0, Math.floor(p[0]), Math.floor(p[1]), Math.round(r * 2.4) + 1]); }
  }
  // 粒（col 1=黒ふちの白粒 0=黒粒）
  function grain(x, y, r, col) {
    const p = dev(x, y); post.push([col ? 2 : 1, Math.floor(p[0]), Math.floor(p[1]), r]);
  }
  function drawPost() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
        }
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, 1);
        for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 2);
      } else {
        const R = q[0] === 2 ? r + 1.5 : r, n = Math.ceil(R);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = i * i + j * j;
          if (d <= R * R + 0.25) put(X + i, Y + j, q[0] === 2 && d <= r * r + 0.25 ? 2 : 1);
        }
      }
    }
  }

  const SC = 0.86, VX = 2, VY = 0;
  function scene(f) {
    const pull = f < 6 ? 0 : f < 10 ? (f - 5) / 4 : f < 40 ? 1 : f < 44 ? (44 - f) / 4 : 0;
    const spraying = f >= 8 && f < 42;
    part(() => {
      const p = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        p.push([44 + Math.sin(t * 3.4) * 14 + t * 2, 40 + t * 22]);
      }
      line(p, 6, 0);
      line(p.map(q => [q[0] - 0.4, q[1] - 0.4]), 1.5, 1, true);
    });
    part(() => {
      seg(37, 36, 42, 50, 3.6, 3.2, [0.15, 1]);
      seg(40, 45, 41, 48, 4, 4, (lx, ly) => Math.floor(ly * 1.3) % 2 ? 0.25 : 0.9);
    });
    part(() => {
      const tx = 34 + pull * 3;
      seg(tx, 36, tx - 1, 44, 1.5, 1.5, 0.45);
      ell(tx - 1, 45, 2.8, 2.1, [0.25, 1]);
    });
    part(() => {
      rrect(21, 27, 35, 11, 4, (lx, ly) => ly < 29 ? 0.75 : ly < 31 ? 1 : ly < 34 ? 0.7 : ly < 36 ? 0.4 : 0.15);
      for (const x of [43, 46, 49]) line([[x, 28], [x, 37]], 2, 0, true), line([[x + 1, 28], [x + 1, 37]], 1, 1, true);
    }, 2.5);
    part(() => {
      poly([[22, 28], [14, 31], [14, 34], [22, 37]], (lx, ly) => ly < 31 ? 0.95 : ly < 34 ? 0.65 : 0.2);
      seg(10, 32.5, 15, 32.5, 1.3, 1.8, 0.35);
    });
    part(() => {
      seg(55, 32, 61, 32, 4, 4, (lx, ly) => ly < 30 ? 0.9 : ly < 34 ? 0.5 : 0.15);
      line([[58, 28], [58, 36]], 2, 0, true);
    });
    part(() => { rrect(26, 24, 10, 5, 1, 0.35); });
    part(() => {
      poly([[21, 9], [41, 9], [39, 19], [35, 24], [27, 24], [23, 19]], (lx) => lx < 25 ? 0.55 : lx < 28 ? 1 : lx < 33 ? 0.85 : lx < 37 ? 0.55 : 0.3);
    }, 2.5);
    part(() => {
      ell(31, 10, 10.5, 4, 1);
      ell(31, 10, 8.5, 2.8, 0.2);
      const s = Math.sin(f * TAU / 16) * 2;
      line([[27 + s, 10.4], [32 + s, 9.4]], 2, 1, true);
    });
    if (spraying) {
      const grow = Math.min(1, (f - 7) / 7), fade = f > 36 ? (f - 36) / 6 : 0;
      for (let i = 0; i < 70; i++) {
        const t = ((i * 0.137 + f / 12) % 1);
        if (t > grow || t < fade) continue;
        const a = ((i * 0.618) % 1 - 0.5) * 1.5;
        const d = 2 + t * 11;
        const x = 9 - Math.cos(a) * d, y = 32.5 + Math.sin(a) * d * 1.8;
        grain(x, y, t > 0.55 && i % 3 === 0 ? 2 : t < 0.3 ? 0.8 : 1.3, 0);
      }
      line([[7, 31], [1, 25]], 1.2, 0);
      line([[7, 34], [1, 40]], 1.2, 0);
      line([[8.5, 32.5], [5.5, 31]], 1.4, 0);
      line([[8.5, 32.5], [5.5, 34]], 1.4, 0);
    }
    sparkle(48, 23, f % 24 < 6 ? 2 : 0);
    for (let i = 0; i < 6; i++) {
      part(() => ell(9 + i * 4.3 - (i % 2), 55 + (i % 3) * 3, 2 + (i % 2), 1.6, [0, 1, 0.5][i % 3]), 1.5);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    drawPost();
    for (let i = 0; i < base.length; i++) px[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return airbrush_mono;
},
function(){
const rail_buffer_stop_mono = (() => {
  // 緩衝車止め 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, U = S / 68;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [];
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dith = (t, x, y) => t > BAYER[(y & 3) * 4 + (x & 3)] ? 2 : 1;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標（68マス）から画素座標へ
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [
      S / 2 + ((OX + TX + dx * CA - dy * SA - 34) * SC + VX) * U,
      S / 2 + ((OY + TY + dx * SA + dy * CA - 34) * SC + VY) * U
    ];
  }
  // fn は明るさ 0(黒)～1(白) を返す。null なら塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(e));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const isFn = typeof fn === "function", inv = 1 / (U * SC);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - S / 2) * inv - VY / SC + 34 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - S / 2) * inv - VX / SC + 34 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const t = isFn ? fn(lx, ly, x, y) : fn;
        if (t !== null) g[i] = dith(t, x, y);
      }
    }
  }
  // t に [暗, 明] を渡すと左上から光を当てた球面の陰影になる
  function ell(cx, cy, rx, ry, t, clip) {
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (isFn) return t(lx, ly, x, y);
      if (!arr) return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.25);
    }, clip);
  }
  function ring(cx, cy, rx, ry, w, t, clip) {
    const isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const qx = (lx - cx) / (rx - w), qy = (ly - cy) / (ry - w);
      if (qx * qx + qy * qy <= 1) return null;
      return isFn ? t(lx, ly, x, y) : t;
    }, clip);
  }
  // 太さの変わる線分。t が関数なら (lx, ly, x, y, 長さ方向, 幅方向) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, len = Math.hypot(ddx, ddy) || 1;
    let nx = -ddy / len, ny = ddx / len;
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / (len * len));
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (isFn) return t(lx, ly, x, y, u, (qx * nx + qy * ny) / r);
      if (!arr) return t;
      return t[0] + (t[1] - t[0]) * clamp(0.55 + (qx * nx + qy * ny) / r * 0.75);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const isFn = typeof t === "function";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (isFn ? t(lx, ly, x, y) : t) : null;
    }, clip);
  }
  function rect(x, y, w, h, t, clip) { shape(x, y, x + w, y + h, t, clip); }
  function rrect(x, y, w, h, r, t, clip) {
    const isFn = typeof t === "function";
    shape(x, y, x + w, y + h, (lx, ly, X, Y) => {
      const cx = lx < x + r ? x + r : lx > x + w - r ? x + w - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - r ? y + h - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r) return null;
      return isFn ? t(lx, ly, X, Y) : t;
    }, clip);
  }
  // 画素単位の丸い点
  function stamp(X, Y, r, col, clip) {
    const two = r >= 0.4 && r < 0.9, n = two ? 1 : r < 0.4 ? 0 : Math.ceil(r);
    for (let j = two ? 0 : -n; j <= n; j++) for (let i = two ? 0 : -n; i <= n; i++) {
      if (!two && i * i + j * j > r * r + 0.25) continue;
      const x = X + i, y = Y + j;
      if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
      const k = y * S + x;
      if (clip && !g[k]) continue;
      g[k] = col ? 2 : 1;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  // 太さを画素で指定する折れ線（col 0=黒 1=白）
  function line(pts, w, col, clip) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = dev(pts[s][0], pts[s][1]), b = dev(pts[s + 1][0], pts[s + 1][1]);
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let i = 0; i <= n; i++) stamp(Math.floor(a[0] + (b[0] - a[0]) * i / n), Math.floor(a[1] + (b[1] - a[1]) * i / n), (w - 1) / 2, col, clip);
    }
  }
  function dot(x, y, r, col, clip) { const p = dev(x, y); stamp(Math.floor(p[0]), Math.floor(p[1]), r, col, clip); }
  // 黒い主線で縁取った部品を重ねる
  const discs = {};
  function disc(w) {
    if (!discs[w]) {
      const n = Math.ceil(w), off = discs[w] = [];
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= w * w + 0.5) off.push(j * S + i);
    }
    return discs[w];
  }
  function part(fn, ow) {
    const off = disc(Math.min(ow || 2, 2.4));
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer;
    fn();
    g = base;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x, v = layer[i];
        if (!v) continue;
        base[i] = v;
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (!layer[j]) base[j] = 1; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function put(x, y, v) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base[y * S + x] = v;
  }
  // 十字のきらめき（黒ふち付き）
  function sparkle(x, y, r) {
    if (r > 0) { const p = dev(x, y); post.push([0, Math.floor(p[0]), Math.floor(p[1]), Math.round(r * 2.4) + 1]); }
  }
  // 粒（col 1=黒ふちの白粒 0=黒粒）
  function grain(x, y, r, col) {
    const p = dev(x, y); post.push([col ? 2 : 1, Math.floor(p[0]), Math.floor(p[1]), r]);
  }
  function drawPost() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
        }
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, 1);
        for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 2);
      } else {
        const R = q[0] === 2 ? r + 1.5 : r, n = Math.ceil(R);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = i * i + j * j;
          if (d <= R * R + 0.25) put(X + i, Y + j, q[0] === 2 && d <= r * r + 0.25 ? 2 : 1);
        }
      }
    }
  }

  const SC = 0.94, VX = 0, VY = 0;
  function scene(f) {
    const hit = f < 14 ? 0 : f < 19 ? (f - 13) / 5 : f < 24 ? 1 : f < 34 ? 1 - (f - 23) / 10 : f < 40 ? -0.2 * Math.sin((f - 34) / 6 * Math.PI) : 0;
    const push = hit * 6;
    const lamp = f % 16 < 8;
    part(() => {
      for (let i = 0; i < 6; i++) {
        const x = 7 + i * 10;
        poly([[x, 51], [x + 5, 51], [x + 1, 63], [x - 4, 63]], (lx, ly) => ly < 53 ? 0.6 : 0.3);
        line([[x + 1.5, 53], [x - 1.5, 61]], 1.2, 0, true);
      }
    });
    const rail = y => part(() => {
      rect(3, y, 60, 2, 1);
      rect(3, y + 2, 60, 2, 0.45);
      rect(3, y + 4, 60, 1, 0.1);
    });
    rail(48);
    part(() => {
      seg(50, 18, 61, 48, 2.2, 2.2, [0.1, 0.55]);
      seg(44, 34, 58, 48, 1.6, 1.6, [0, 0.4]);
    });
    part(() => {
      seg(48, 17, 48, 50, 3, 3, (lx) => lx < 47 ? 0.75 : lx < 49 ? 0.4 : 0.15);
      seg(41, 23, 41, 56, 3, 3, (lx) => lx < 40 ? 0.95 : lx < 42 ? 0.6 : 0.3);
      for (const y of [40, 45, 52]) dot(41, y, 1.5, 0);
    });
    rail(56);
    part(() => {
      poly([[37, 24], [47, 16], [54, 16], [54, 24], [45, 33], [37, 33]], 0.4);
      poly([[37, 24], [47, 16], [54, 16], [45, 24]], 0.9);
      poly([[45, 24], [54, 16], [54, 24], [45, 33]], 0.15);
      shape(37.5, 24.5, 45, 33, (lx, ly) => Math.floor((lx + ly) / 2.6) % 2 ? 0 : 1);
      for (const p of [[39, 26], [43, 26], [39, 31], [43, 31]]) dot(p[0], p[1], 1.5, 1);
    }, 2.5);
    const buffer = (bx, by) => {
      part(() => {
        const x0 = bx + push, x1 = 39 + (by < 27 ? 6 : 0);
        seg(x0, by, x1, by, 2, 2, 0.35);
        for (let i = 0; i < 5; i++) {
          const x = x0 + 2 + (x1 - x0 - 3) * (i + 0.5) / 5;
          line([[x + 1, by - 4], [x - 1, by + 4]], 5, 0);
          line([[x + 1, by - 4], [x - 1, by + 4]], 2, 1);
        }
      });
      part(() => {
        ell(bx + push + 2, by, 4.6, 8.6, [0, 0.5]);
        ell(bx + push, by, 4.5, 8.5, 0.45);
        ring(bx + push, by, 4.5, 8.5, 0.8, 0);
        ell(bx + push - 0.5, by, 3, 6.5, [0.45, 1.1]);
        ell(bx + push - 1, by - 1, 1.2, 2.4, 1);
      }, 2.5);
    };
    buffer(21, 19);
    buffer(15, 34);
    part(() => {
      rect(48, 10, 4, 7, 0.3);
      rrect(44, 4, 12, 9, 4, lamp ? 0.9 : 0.12);
      ell(48.5, 7.5, 3, 2.4, lamp ? 1 : 0.45);
      rect(44, 13, 12, 2, 0);
    }, 2.5);
    if (lamp) {
      for (const p of [[42, 8, 38, 8], [58, 8, 62, 8], [43, 3.5, 40, 1.5], [57, 3.5, 60, 1.5], [43, 12, 40, 14], [57, 12, 60, 14]]) line([[p[0], p[1]], [p[2], p[3]]], 2.5, 0);
    }
    if (f >= 18 && f < 26) {
      sparkle(9, 9, f < 22 ? 2 : 1);
      sparkle(7, 44, f < 22 ? 1 : 2);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    drawPost();
    for (let i = 0; i < base.length; i++) px[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rail_buffer_stop_mono;
},
function(){
const sunakake_baba_mono = (() => {
  // 砂かけばばあ 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, U = S / 68;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [];
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dith = (t, x, y) => t > BAYER[(y & 3) * 4 + (x & 3)] ? 2 : 1;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標（68マス）から画素座標へ
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [
      S / 2 + ((OX + TX + dx * CA - dy * SA - 34) * SC + VX) * U,
      S / 2 + ((OY + TY + dx * SA + dy * CA - 34) * SC + VY) * U
    ];
  }
  // fn は明るさ 0(黒)～1(白) を返す。null なら塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(e));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const isFn = typeof fn === "function", inv = 1 / (U * SC);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - S / 2) * inv - VY / SC + 34 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - S / 2) * inv - VX / SC + 34 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const t = isFn ? fn(lx, ly, x, y) : fn;
        if (t !== null) g[i] = dith(t, x, y);
      }
    }
  }
  // t に [暗, 明] を渡すと左上から光を当てた球面の陰影になる
  function ell(cx, cy, rx, ry, t, clip) {
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (isFn) return t(lx, ly, x, y);
      if (!arr) return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.25);
    }, clip);
  }
  function ring(cx, cy, rx, ry, w, t, clip) {
    const isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const qx = (lx - cx) / (rx - w), qy = (ly - cy) / (ry - w);
      if (qx * qx + qy * qy <= 1) return null;
      return isFn ? t(lx, ly, x, y) : t;
    }, clip);
  }
  // 太さの変わる線分。t が関数なら (lx, ly, x, y, 長さ方向, 幅方向) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, len = Math.hypot(ddx, ddy) || 1;
    let nx = -ddy / len, ny = ddx / len;
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / (len * len));
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (isFn) return t(lx, ly, x, y, u, (qx * nx + qy * ny) / r);
      if (!arr) return t;
      return t[0] + (t[1] - t[0]) * clamp(0.55 + (qx * nx + qy * ny) / r * 0.75);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const isFn = typeof t === "function";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (isFn ? t(lx, ly, x, y) : t) : null;
    }, clip);
  }
  function rect(x, y, w, h, t, clip) { shape(x, y, x + w, y + h, t, clip); }
  function rrect(x, y, w, h, r, t, clip) {
    const isFn = typeof t === "function";
    shape(x, y, x + w, y + h, (lx, ly, X, Y) => {
      const cx = lx < x + r ? x + r : lx > x + w - r ? x + w - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - r ? y + h - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r) return null;
      return isFn ? t(lx, ly, X, Y) : t;
    }, clip);
  }
  // 画素単位の丸い点
  function stamp(X, Y, r, col, clip) {
    const two = r >= 0.4 && r < 0.9, n = two ? 1 : r < 0.4 ? 0 : Math.ceil(r);
    for (let j = two ? 0 : -n; j <= n; j++) for (let i = two ? 0 : -n; i <= n; i++) {
      if (!two && i * i + j * j > r * r + 0.25) continue;
      const x = X + i, y = Y + j;
      if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
      const k = y * S + x;
      if (clip && !g[k]) continue;
      g[k] = col ? 2 : 1;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  // 太さを画素で指定する折れ線（col 0=黒 1=白）
  function line(pts, w, col, clip) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = dev(pts[s][0], pts[s][1]), b = dev(pts[s + 1][0], pts[s + 1][1]);
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let i = 0; i <= n; i++) stamp(Math.floor(a[0] + (b[0] - a[0]) * i / n), Math.floor(a[1] + (b[1] - a[1]) * i / n), (w - 1) / 2, col, clip);
    }
  }
  function dot(x, y, r, col, clip) { const p = dev(x, y); stamp(Math.floor(p[0]), Math.floor(p[1]), r, col, clip); }
  // 黒い主線で縁取った部品を重ねる
  const discs = {};
  function disc(w) {
    if (!discs[w]) {
      const n = Math.ceil(w), off = discs[w] = [];
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= w * w + 0.5) off.push(j * S + i);
    }
    return discs[w];
  }
  function part(fn, ow) {
    const off = disc(Math.min(ow || 2, 2.4));
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer;
    fn();
    g = base;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x, v = layer[i];
        if (!v) continue;
        base[i] = v;
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (!layer[j]) base[j] = 1; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function put(x, y, v) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base[y * S + x] = v;
  }
  // 十字のきらめき（黒ふち付き）
  function sparkle(x, y, r) {
    if (r > 0) { const p = dev(x, y); post.push([0, Math.floor(p[0]), Math.floor(p[1]), Math.round(r * 2.4) + 1]); }
  }
  // 粒（col 1=黒ふちの白粒 0=黒粒）
  function grain(x, y, r, col) {
    const p = dev(x, y); post.push([col ? 2 : 1, Math.floor(p[0]), Math.floor(p[1]), r]);
  }
  function drawPost() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
        }
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, 1);
        for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 2);
      } else {
        const R = q[0] === 2 ? r + 1.5 : r, n = Math.ceil(R);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = i * i + j * j;
          if (d <= R * R + 0.25) put(X + i, Y + j, q[0] === 2 && d <= r * r + 0.25 ? 2 : 1);
        }
      }
    }
  }

  const SC = 0.95, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const swing = f < 10 ? -(f / 10) : f < 16 ? -1 + (f - 10) / 6 * 2 : f < 34 ? 1 : 1 - (f - 34) / 14;
    const bob = Math.sin(ph * 2);
    const hair = (lx, ly) => (Math.floor(lx * 0.9 + ly * 0.55) % 4 === 0 ? 0.25 : 0.95);
    part(() => {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.78 + i * 0.18);
        const wig = Math.sin(ph * 2 + i * 1.7) * 2;
        const ex = 26 + Math.cos(a) * 17 + wig * 0.6, ey = 21 + Math.sin(a) * 15 + wig + bob;
        seg(26, 22 + bob, ex, ey, 6, 0.8, hair);
      }
      seg(18, 23 + bob, 8 + Math.sin(ph) * 2, 44, 4.5, 0.8, hair);
    }, 2.5);
    part(() => {
      poly([[18, 34 + bob], [36, 33 + bob], [43, 46], [46, 63], [9, 63], [12, 46]], (lx, ly) => {
        const check = (Math.floor(lx / 5) + Math.floor(ly / 5)) % 2;
        return lx > 36 ? (check ? 0.2 : 0) : (check ? 0.45 : 0.12);
      });
      for (const p of [[17, 52], [27, 57], [37, 50], [15, 60], [40, 60]]) {
        for (let i = 0; i < 4; i++) dot(p[0] + [1.2, -1.2, 0, 0][i], p[1] + [0, 0, 1.2, -1.2][i], 1.5, 1);
      }
    }, 2.5);
    part(() => {
      poly([[20, 34 + bob], [27, 46], [34, 34 + bob], [31, 34 + bob], [27, 41], [23, 34 + bob]], 1);
      rrect(13, 46, 30, 6, 1, (lx, ly) => ly < 48 ? 0.95 : 0.6);
      line([[14, 49], [42, 49]], 1.2, 0, true);
    });
    part(() => { ell(28, 24 + bob, 11, 11.5, [0.6, 1.1]); });
    part(() => {
      seg(18, 17 + bob, 25, 13 + bob, 4, 3, hair);
      seg(25, 13 + bob, 38, 16 + bob, 3.5, 2, hair);
      ell(21, 10 + bob, 5.5, 4.5, (lx, ly) => Math.floor((lx + ly) * 0.8) % 3 === 0 ? 0.3 : 1);
      seg(17, 13 + bob, 26, 9 + bob, 0.9, 0.9, 0);
    });
    line([[24, 19.5 + bob], [29.5, 22 + bob]], 2.5, 0);
    line([[39, 19.5 + bob], [33.5, 22 + bob]], 2.5, 0);
    for (const ex of [27, 35.5]) {
      ell(ex, 24.3 + bob, 2.4, 2, 0);
      ell(ex, 24.3 + bob, 1.7, 1.3, 1);
      dot(ex + 0.3, 24.4 + bob, 1.5, 0);
    }
    line([[31.5, 23.5 + bob], [33.5, 28 + bob], [31, 28.6 + bob]], 1.6, 0);
    poly([[25.5, 30 + bob], [36.5, 30 + bob], [33, 34 + bob], [28, 34 + bob]], 0);
    rect(27.5, 30 + bob, 2, 1.8, 1); rect(33.5, 30 + bob, 1.4, 1.3, 1);
    line([[21.5, 27 + bob], [24, 29.5 + bob]], 1, 0);
    line([[40, 27 + bob], [38, 29.5 + bob]], 1, 0);
    part(() => {
      ell(14, 45, 8.5, 9, [0, 0.7]);
      rrect(9, 34, 11, 4, 1, (lx, ly) => ly < 36 ? 0.55 : 0.2);
      ell(14.5, 35, 4, 1.4, 0.9);
      line([[7, 43], [14, 45.5], [21, 44]], 2, 1, true);
      line([[9, 39.5], [8, 43]], 2, 1, true);
    }, 2.5);
    part(() => {
      seg(21, 37 + bob, 18, 46, 4, 3.5, 0.5);
      ell(20, 48, 3.5, 3, [0.55, 1]);
    });
    const a = -0.15 - swing * 0.7;
    const hx = 40 + Math.cos(a) * 11, hy = 39 + bob + Math.sin(a) * 11;
    part(() => { seg(35, 37 + bob, hx - 2, hy, 4.5, 3, [0.15, 0.75]); });
    part(() => {
      ell(hx + 1, hy, 3.4, 3, [0.6, 1.1]);
      for (let i = -1; i <= 1; i++) seg(hx + 2, hy + i, hx + 5.5, hy + i * 2.6 - 1, 0.9, 0.9, 1);
    });
    if (f >= 13 && f < 45) {
      const u = (f - 13) / 32;
      const reach = 7 + Math.min(1, u * 2.4) * 17;
      if (u < 0.7) {
        shape(46, 8, 66, 58, (lx, ly, x, y) => {
          const dx = lx - 46, dy = ly - 32, r = Math.sqrt(dx * dx + dy * dy), q = Math.atan2(dy, dx);
          if (r > reach || r < 4 + u * 14 || q < -1.15 || q > 0.75) return null;
          const h = (x * 3 + y * 7 + (x * y) % 5) % 9;
          return h < 2 ? 0 : h === 4 ? 1 : null;
        });
      }
      for (let i = 0; i < 80; i++) {
        const q = (i * 0.618) % 1, s = (i * 0.377) % 1;
        const ang = -1.2 + q * 1.95;
        const d = Math.min(1, u * 2.4) * (6 + s * 19);
        const x = 46 + Math.cos(ang) * d * 0.85, y = 32 + Math.sin(ang) * d + u * u * 26 * s;
        if (u > 0.55 && (i % 5) / 5 < (u - 0.55) * 2.2) continue;
        if (x > 65 || y > 63) continue;
        grain(x, y, i % 3 === 0 ? 1.8 : 1.1, i % 6 === 0);
      }
    } else {
      for (let i = 0; i < 5; i++) grain(45 + i * 1.6, 34 + (i % 2) * 2 + swing * 3, 1, 0);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    drawPost();
    for (let i = 0; i < base.length; i++) px[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sunakake_baba_mono;
},
function(){
const fishmonger_mono = (() => {
  // 威勢のいい魚屋 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, U = S / 68;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [];
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dith = (t, x, y) => t > BAYER[(y & 3) * 4 + (x & 3)] ? 2 : 1;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標（68マス）から画素座標へ
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [
      S / 2 + ((OX + TX + dx * CA - dy * SA - 34) * SC + VX) * U,
      S / 2 + ((OY + TY + dx * SA + dy * CA - 34) * SC + VY) * U
    ];
  }
  // fn は明るさ 0(黒)～1(白) を返す。null なら塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(e));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const isFn = typeof fn === "function", inv = 1 / (U * SC);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - S / 2) * inv - VY / SC + 34 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - S / 2) * inv - VX / SC + 34 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const t = isFn ? fn(lx, ly, x, y) : fn;
        if (t !== null) g[i] = dith(t, x, y);
      }
    }
  }
  // t に [暗, 明] を渡すと左上から光を当てた球面の陰影になる
  function ell(cx, cy, rx, ry, t, clip) {
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (isFn) return t(lx, ly, x, y);
      if (!arr) return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.25);
    }, clip);
  }
  function ring(cx, cy, rx, ry, w, t, clip) {
    const isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const qx = (lx - cx) / (rx - w), qy = (ly - cy) / (ry - w);
      if (qx * qx + qy * qy <= 1) return null;
      return isFn ? t(lx, ly, x, y) : t;
    }, clip);
  }
  // 太さの変わる線分。t が関数なら (lx, ly, x, y, 長さ方向, 幅方向) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, len = Math.hypot(ddx, ddy) || 1;
    let nx = -ddy / len, ny = ddx / len;
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / (len * len));
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (isFn) return t(lx, ly, x, y, u, (qx * nx + qy * ny) / r);
      if (!arr) return t;
      return t[0] + (t[1] - t[0]) * clamp(0.55 + (qx * nx + qy * ny) / r * 0.75);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const isFn = typeof t === "function";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (isFn ? t(lx, ly, x, y) : t) : null;
    }, clip);
  }
  function rect(x, y, w, h, t, clip) { shape(x, y, x + w, y + h, t, clip); }
  function rrect(x, y, w, h, r, t, clip) {
    const isFn = typeof t === "function";
    shape(x, y, x + w, y + h, (lx, ly, X, Y) => {
      const cx = lx < x + r ? x + r : lx > x + w - r ? x + w - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - r ? y + h - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r) return null;
      return isFn ? t(lx, ly, X, Y) : t;
    }, clip);
  }
  // 画素単位の丸い点
  function stamp(X, Y, r, col, clip) {
    const two = r >= 0.4 && r < 0.9, n = two ? 1 : r < 0.4 ? 0 : Math.ceil(r);
    for (let j = two ? 0 : -n; j <= n; j++) for (let i = two ? 0 : -n; i <= n; i++) {
      if (!two && i * i + j * j > r * r + 0.25) continue;
      const x = X + i, y = Y + j;
      if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
      const k = y * S + x;
      if (clip && !g[k]) continue;
      g[k] = col ? 2 : 1;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  // 太さを画素で指定する折れ線（col 0=黒 1=白）
  function line(pts, w, col, clip) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = dev(pts[s][0], pts[s][1]), b = dev(pts[s + 1][0], pts[s + 1][1]);
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let i = 0; i <= n; i++) stamp(Math.floor(a[0] + (b[0] - a[0]) * i / n), Math.floor(a[1] + (b[1] - a[1]) * i / n), (w - 1) / 2, col, clip);
    }
  }
  function dot(x, y, r, col, clip) { const p = dev(x, y); stamp(Math.floor(p[0]), Math.floor(p[1]), r, col, clip); }
  // 黒い主線で縁取った部品を重ねる
  const discs = {};
  function disc(w) {
    if (!discs[w]) {
      const n = Math.ceil(w), off = discs[w] = [];
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= w * w + 0.5) off.push(j * S + i);
    }
    return discs[w];
  }
  function part(fn, ow) {
    const off = disc(Math.min(ow || 2, 2.4));
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer;
    fn();
    g = base;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x, v = layer[i];
        if (!v) continue;
        base[i] = v;
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (!layer[j]) base[j] = 1; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function put(x, y, v) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base[y * S + x] = v;
  }
  // 十字のきらめき（黒ふち付き）
  function sparkle(x, y, r) {
    if (r > 0) { const p = dev(x, y); post.push([0, Math.floor(p[0]), Math.floor(p[1]), Math.round(r * 2.4) + 1]); }
  }
  // 粒（col 1=黒ふちの白粒 0=黒粒）
  function grain(x, y, r, col) {
    const p = dev(x, y); post.push([col ? 2 : 1, Math.floor(p[0]), Math.floor(p[1]), r]);
  }
  function drawPost() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
        }
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, 1);
        for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 2);
      } else {
        const R = q[0] === 2 ? r + 1.5 : r, n = Math.ceil(R);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = i * i + j * j;
          if (d <= R * R + 0.25) put(X + i, Y + j, q[0] === 2 && d <= r * r + 0.25 ? 2 : 1);
        }
      }
    }
  }

  const SC = 0.92, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.sin(ph * 2);
    const sway = Math.sin(ph * 2 - 0.8) * 0.14 + Math.sin(ph * 6) * 0.04;
    part(() => {
      seg(17, 50, 15, 60, 4, 3.5, [0.1, 0.5]);
      seg(29, 50, 32, 60, 4, 3.5, [0.1, 0.5]);
      rrect(8, 58, 12, 6, 2, 0.1);
      rrect(27, 58, 12, 6, 2, 0.1);
      line([[10, 59.5], [15, 59.5]], 1.4, 1, true);
      line([[29, 59.5], [34, 59.5]], 1.4, 1, true);
    });
    part(() => {
      poly([[14, 31 + bob], [32, 31 + bob], [35, 52], [11, 52]], (lx, ly) => (Math.floor(ly / 2.6) % 2 ? 1 : 0.35));
    });
    part(() => {
      poly([[17, 37 + bob], [29, 37 + bob], [34, 55], [12, 55]], (lx, ly) => lx < 17 ? 0.45 : lx > 28 ? 0.08 : 0.22);
      line([[18, 37 + bob], [17, 30 + bob]], 4, 0);
      line([[28, 37 + bob], [29, 30 + bob]], 4, 0);
      rrect(17, 44, 12, 6, 2, 0.55);
      line([[17, 44], [29, 44]], 1.4, 1, true);
      line([[15, 43], [14, 52]], 1.6, 1, true);
    }, 2.5);
    part(() => { ell(23, 22 + bob, 10.5, 10.5, [0.65, 1.1]); });
    part(() => {
      shape(12, 9 + bob, 34, 19 + bob, (lx, ly) => {
        const nx = (lx - 23) / 11, ny = (ly - 21 - bob) / 11;
        return nx * nx + ny * ny <= 1.04 ? ((Math.floor(lx * 1.4) % 3) ? 0 : 0.35) : null;
      });
    });
    part(() => {
      const twist = (lx) => (lx % 3.4) < 1.6 ? 0.2 : 1;
      seg(13, 17 + bob, 23, 14 + bob, 2.1, 2.1, twist);
      seg(23, 14 + bob, 33, 17 + bob, 2.1, 2.1, twist);
      ell(32, 14 + bob, 3, 2.5, [0.5, 1]);
      seg(33, 13 + bob, 37, 9 + bob, 1.4, 0.6, 0.9);
      seg(33, 15 + bob, 38, 15 + bob, 1.4, 0.6, 0.6);
    });
    line([[16.5, 20 + bob], [21, 19 + bob]], 2.5, 0);
    line([[26, 19 + bob], [30.5, 20 + bob]], 2.5, 0);
    for (const ex of [19, 28]) {
      ell(ex, 23.3 + bob, 1.3, 1.8, 0);
      dot(ex - 0.3, 22.7 + bob, 1, 1);
    }
    for (const x of [14.8, 16.4, 29.6, 31.2]) dot(x, 26.5 + bob, 1, 0);
    const open = f % 12 < 8 ? 3.2 : 1.6;
    ell(23, 28.5 + bob, 3.8, open, 0);
    rect(21, 27 + bob - (open > 2 ? 1 : 0), 5, 1, 1);
    part(() => {
      seg(15, 34 + bob, 7, 34, 3.5, 3, (lx, ly) => (Math.floor(ly / 2.6) % 2 ? 1 : 0.35));
      seg(7, 34, 9, 24 + bob, 2.8, 2.4, [0.55, 1]);
      ell(10, 22 + bob, 3.2, 3.2, [0.6, 1.1]);
    });
    xf(sway, 49, 13);
    part(() => {
      poly([[48, 17], [40, 6], [45, 8], [49, 10], [53, 7], [59, 6], [51, 17]], 0.3);
      line([[47, 15], [43, 9]], 1.4, 1, true); line([[51, 15], [55, 9]], 1.4, 1, true);
    });
    part(() => {
      poly([[53, 30], [62, 36], [55, 40]], 0.3);
      poly([[45, 31], [38, 38], [45, 40]], 0.3);
    });
    part(() => {
      shape(40, 14, 58, 60, (lx, ly, x, y) => {
        const u = (ly - 14) / 46;
        const hw = u < 0.12 ? 2.4 + u * 18 : u < 0.62 ? 4.6 + Math.sin((u - 0.12) / 0.5 * 1.6) * 3.8 : 8.4 - (u - 0.62) * 17;
        const d = lx - 49;
        if (Math.abs(d) > hw) return null;
        const q = d / hw;
        if (q < -0.45) return 0.08;
        if (q < -0.1) return 0.35;
        if (q > 0.55) return 0.8;
        const row = Math.floor(ly / 2.4), cx = ((lx + (row % 2) * 1.5) % 3) - 1.5, cy = (ly % 2.4) - 0.6;
        const rr = Math.hypot(cx, cy);
        return rr > 1.15 && rr < 1.7 && cy > 0 ? 0.1 : 1;
      });
      line([[44, 46], [49, 47.5], [54, 46]], 1.4, 0, true);
      ell(46, 50.5, 2.7, 2.7, 1);
      ring(46, 50.5, 2.7, 2.7, 0.6, 0);
      ell(46, 50.8, 1.3, 1.5, 0);
      line([[47, 57], [52, 55]], 2, 0, true);
    }, 2.5);
    part(() => { poly([[52, 36], [60, 41], [55, 47], [53, 43]], 0.4); });
    xf(0);
    part(() => {
      seg(31, 34 + bob, 38, 27, 3.8, 3.2, (lx, ly) => (Math.floor(ly / 2.6) % 2 ? 1 : 0.35));
      seg(38, 27, 46, 16, 3, 2.4, [0.55, 1]);
    });
    part(() => {
      ell(48, 14, 4.2, 3.8, [0.65, 1.1]);
      for (let i = 0; i < 3; i++) line([[46 + i * 2, 13.5], [46 + i * 2, 17]], 1, 0, true);
    });
    for (let i = 0; i < 7; i++) {
      const t = ((f + i * 7) % 24) / 24;
      const dir = i % 2 ? 1 : -1;
      const x = (dir > 0 ? 56 : 41) + dir * t * 7, y = 26 + (i % 4) * 8 - Math.sin(t * 3.14) * 5 + t * 8;
      grain(x, y, i % 3 === 0 ? 2 : 1.2, 1);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    drawPost();
    for (let i = 0; i < base.length; i++) px[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fishmonger_mono;
},
function(){
const microneedle_patch_mono = (() => {
  // 極細針の貼るシート 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, U = S / 68;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [];
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dith = (t, x, y) => t > BAYER[(y & 3) * 4 + (x & 3)] ? 2 : 1;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標（68マス）から画素座標へ
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [
      S / 2 + ((OX + TX + dx * CA - dy * SA - 34) * SC + VX) * U,
      S / 2 + ((OY + TY + dx * SA + dy * CA - 34) * SC + VY) * U
    ];
  }
  // fn は明るさ 0(黒)～1(白) を返す。null なら塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(e));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const isFn = typeof fn === "function", inv = 1 / (U * SC);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - S / 2) * inv - VY / SC + 34 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - S / 2) * inv - VX / SC + 34 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const t = isFn ? fn(lx, ly, x, y) : fn;
        if (t !== null) g[i] = dith(t, x, y);
      }
    }
  }
  // t に [暗, 明] を渡すと左上から光を当てた球面の陰影になる
  function ell(cx, cy, rx, ry, t, clip) {
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (isFn) return t(lx, ly, x, y);
      if (!arr) return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.25);
    }, clip);
  }
  function ring(cx, cy, rx, ry, w, t, clip) {
    const isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const qx = (lx - cx) / (rx - w), qy = (ly - cy) / (ry - w);
      if (qx * qx + qy * qy <= 1) return null;
      return isFn ? t(lx, ly, x, y) : t;
    }, clip);
  }
  // 太さの変わる線分。t が関数なら (lx, ly, x, y, 長さ方向, 幅方向) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, len = Math.hypot(ddx, ddy) || 1;
    let nx = -ddy / len, ny = ddx / len;
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / (len * len));
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (isFn) return t(lx, ly, x, y, u, (qx * nx + qy * ny) / r);
      if (!arr) return t;
      return t[0] + (t[1] - t[0]) * clamp(0.55 + (qx * nx + qy * ny) / r * 0.75);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const isFn = typeof t === "function";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (isFn ? t(lx, ly, x, y) : t) : null;
    }, clip);
  }
  function rect(x, y, w, h, t, clip) { shape(x, y, x + w, y + h, t, clip); }
  function rrect(x, y, w, h, r, t, clip) {
    const isFn = typeof t === "function";
    shape(x, y, x + w, y + h, (lx, ly, X, Y) => {
      const cx = lx < x + r ? x + r : lx > x + w - r ? x + w - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - r ? y + h - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r) return null;
      return isFn ? t(lx, ly, X, Y) : t;
    }, clip);
  }
  // 画素単位の丸い点
  function stamp(X, Y, r, col, clip) {
    const two = r >= 0.4 && r < 0.9, n = two ? 1 : r < 0.4 ? 0 : Math.ceil(r);
    for (let j = two ? 0 : -n; j <= n; j++) for (let i = two ? 0 : -n; i <= n; i++) {
      if (!two && i * i + j * j > r * r + 0.25) continue;
      const x = X + i, y = Y + j;
      if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
      const k = y * S + x;
      if (clip && !g[k]) continue;
      g[k] = col ? 2 : 1;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  // 太さを画素で指定する折れ線（col 0=黒 1=白）
  function line(pts, w, col, clip) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = dev(pts[s][0], pts[s][1]), b = dev(pts[s + 1][0], pts[s + 1][1]);
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let i = 0; i <= n; i++) stamp(Math.floor(a[0] + (b[0] - a[0]) * i / n), Math.floor(a[1] + (b[1] - a[1]) * i / n), (w - 1) / 2, col, clip);
    }
  }
  function dot(x, y, r, col, clip) { const p = dev(x, y); stamp(Math.floor(p[0]), Math.floor(p[1]), r, col, clip); }
  // 黒い主線で縁取った部品を重ねる
  const discs = {};
  function disc(w) {
    if (!discs[w]) {
      const n = Math.ceil(w), off = discs[w] = [];
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= w * w + 0.5) off.push(j * S + i);
    }
    return discs[w];
  }
  function part(fn, ow) {
    const off = disc(Math.min(ow || 2, 2.4));
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer;
    fn();
    g = base;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x, v = layer[i];
        if (!v) continue;
        base[i] = v;
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (!layer[j]) base[j] = 1; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function put(x, y, v) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base[y * S + x] = v;
  }
  // 十字のきらめき（黒ふち付き）
  function sparkle(x, y, r) {
    if (r > 0) { const p = dev(x, y); post.push([0, Math.floor(p[0]), Math.floor(p[1]), Math.round(r * 2.4) + 1]); }
  }
  // 粒（col 1=黒ふちの白粒 0=黒粒）
  function grain(x, y, r, col) {
    const p = dev(x, y); post.push([col ? 2 : 1, Math.floor(p[0]), Math.floor(p[1]), r]);
  }
  function drawPost() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
        }
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, 1);
        for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 2);
      } else {
        const R = q[0] === 2 ? r + 1.5 : r, n = Math.ceil(R);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = i * i + j * j;
          if (d <= R * R + 0.25) put(X + i, Y + j, q[0] === 2 && d <= r * r + 0.25 ? 2 : 1);
        }
      }
    }
  }

  const SC = 0.93, VX = 0, VY = 0;
  function scene(f) {
    const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    const down = f < 36 ? ease((f - 3) / 11) : 1 - ease((f - 36) / 10);
    const stuck = f >= 14 && f < 36;
    const y = 9 + down * 22;
    part(() => {
      poly([[5, 40], [17, 33], [63, 33], [51, 40]], (lx, ly, X, Y) => (X * 7 + Y * 13 + X * Y) % 29 < 2 ? 0 : 1);
      poly([[5, 40], [51, 40], [51, 46], [5, 46]], 0.75);
      poly([[5, 46], [51, 46], [51, 63], [5, 63]], (lx, ly) => {
        if (ly > 57) return ((Math.floor(lx / 4) + Math.floor(ly / 3)) % 2) ? 0.7 : 1;
        const cx = (lx % 6) - 3, cy = ((ly + (Math.floor(lx / 6) % 2) * 3) % 6) - 3;
        return cx * cx + cy * cy < 3.2 ? 0.75 : 0.4;
      });
      poly([[51, 40], [63, 33], [63, 39], [51, 46]], 0.45);
      poly([[51, 46], [63, 39], [63, 56], [51, 63]], (lx, ly) => ly + (lx - 51) * 0.6 > 58 ? 0.35 : 0.18);
      line([[5, 46], [51, 46], [63, 39]], 2, 0, true);
      line([[51, 40], [51, 63]], 2, 0, true);
    }, 2.5);
    for (let i = 0; i < 5; i++) {
      const x = 17 + i * 8 + (i % 2), t = (f - 15 - i * 4) / 12;
      if (t >= 0 && t < 1) {
        const dy = 40 + t * 16;
        const r = t < 0.7 ? 2.8 : 1.8;
        part(() => {
          poly([[x - r, dy], [x, dy - r * 2.2], [x + r, dy]], 1);
          ell(x, dy, r, r, [0.6, 1.2]);
        }, 2.5);
      }
    }
    part(() => {
      for (let i = 0; i < 6; i++) {
        const x = 15 + i * 7;
        if (y + 9 < 44) seg(x, y + 1, x, y + 8.5, 1.6, 0.4, (lx) => lx < x ? 1 : 0.35);
      }
      if (y + 6 < 40) for (let i = 0; i < 5; i++) {
        const x = 22 + i * 7;
        seg(x, y - 2, x, y + 4.5, 1.3, 0.4, 0.25);
      }
    }, 1.5);
    part(() => {
      const top = y - 9;
      poly([[6, y + 2], [18, top + 2], [62, top + 2], [50, y + 2]], (lx, ly) => {
        const s = (lx + ly * 1.4) % 26;
        return s < 4 ? 1 : s < 6 ? 1 : 0.82;
      });
      poly([[6, y + 2], [50, y + 2], [50, y + 5], [6, y + 5]], 0.55);
      poly([[50, y + 2], [62, top + 2], [62, top + 5], [50, y + 5]], 0.25);
      line([[16, y - 1], [23, top + 4], [52, top + 4], [45, y - 1], [16, y - 1]], 1.2, 0, true);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
        const x = 22 + i * 6 - r * 4, py = top + 6 + r * 3;
        dot(x, py, 1.5, 0); dot(x, py - 0.9, 1, 1);
      }
    }, 2.5);
    if (stuck && f < 20) {
      for (const p of [[3, 28, 7, 32], [3, 36, 7, 36], [65, 46, 61, 43], [64, 27, 60, 30]]) line([[p[0], p[1]], [p[2], p[3]]], 2.5, 0);
    }
    if (f >= 18 && f < 36) {
      sparkle(9, 18 - (f % 6 < 3 ? 1 : 0), 2);
      sparkle(57, 13, f % 8 < 4 ? 1 : 2);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    drawPost();
    for (let i = 0; i < base.length; i++) px[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return microneedle_patch_mono;
},
function(){
const desiccator_mono = (() => {
  // デシケーター 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, U = S / 68;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [];
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dith = (t, x, y) => t > BAYER[(y & 3) * 4 + (x & 3)] ? 2 : 1;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標（68マス）から画素座標へ
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [
      S / 2 + ((OX + TX + dx * CA - dy * SA - 34) * SC + VX) * U,
      S / 2 + ((OY + TY + dx * SA + dy * CA - 34) * SC + VY) * U
    ];
  }
  // fn は明るさ 0(黒)～1(白) を返す。null なら塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(e));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const isFn = typeof fn === "function", inv = 1 / (U * SC);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - S / 2) * inv - VY / SC + 34 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - S / 2) * inv - VX / SC + 34 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const t = isFn ? fn(lx, ly, x, y) : fn;
        if (t !== null) g[i] = dith(t, x, y);
      }
    }
  }
  // t に [暗, 明] を渡すと左上から光を当てた球面の陰影になる
  function ell(cx, cy, rx, ry, t, clip) {
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (isFn) return t(lx, ly, x, y);
      if (!arr) return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.25);
    }, clip);
  }
  function ring(cx, cy, rx, ry, w, t, clip) {
    const isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const qx = (lx - cx) / (rx - w), qy = (ly - cy) / (ry - w);
      if (qx * qx + qy * qy <= 1) return null;
      return isFn ? t(lx, ly, x, y) : t;
    }, clip);
  }
  // 太さの変わる線分。t が関数なら (lx, ly, x, y, 長さ方向, 幅方向) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, len = Math.hypot(ddx, ddy) || 1;
    let nx = -ddy / len, ny = ddx / len;
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / (len * len));
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (isFn) return t(lx, ly, x, y, u, (qx * nx + qy * ny) / r);
      if (!arr) return t;
      return t[0] + (t[1] - t[0]) * clamp(0.55 + (qx * nx + qy * ny) / r * 0.75);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const isFn = typeof t === "function";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (isFn ? t(lx, ly, x, y) : t) : null;
    }, clip);
  }
  function rect(x, y, w, h, t, clip) { shape(x, y, x + w, y + h, t, clip); }
  function rrect(x, y, w, h, r, t, clip) {
    const isFn = typeof t === "function";
    shape(x, y, x + w, y + h, (lx, ly, X, Y) => {
      const cx = lx < x + r ? x + r : lx > x + w - r ? x + w - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - r ? y + h - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r) return null;
      return isFn ? t(lx, ly, X, Y) : t;
    }, clip);
  }
  // 画素単位の丸い点
  function stamp(X, Y, r, col, clip) {
    const two = r >= 0.4 && r < 0.9, n = two ? 1 : r < 0.4 ? 0 : Math.ceil(r);
    for (let j = two ? 0 : -n; j <= n; j++) for (let i = two ? 0 : -n; i <= n; i++) {
      if (!two && i * i + j * j > r * r + 0.25) continue;
      const x = X + i, y = Y + j;
      if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
      const k = y * S + x;
      if (clip && !g[k]) continue;
      g[k] = col ? 2 : 1;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  // 太さを画素で指定する折れ線（col 0=黒 1=白）
  function line(pts, w, col, clip) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = dev(pts[s][0], pts[s][1]), b = dev(pts[s + 1][0], pts[s + 1][1]);
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let i = 0; i <= n; i++) stamp(Math.floor(a[0] + (b[0] - a[0]) * i / n), Math.floor(a[1] + (b[1] - a[1]) * i / n), (w - 1) / 2, col, clip);
    }
  }
  function dot(x, y, r, col, clip) { const p = dev(x, y); stamp(Math.floor(p[0]), Math.floor(p[1]), r, col, clip); }
  // 黒い主線で縁取った部品を重ねる
  const discs = {};
  function disc(w) {
    if (!discs[w]) {
      const n = Math.ceil(w), off = discs[w] = [];
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= w * w + 0.5) off.push(j * S + i);
    }
    return discs[w];
  }
  function part(fn, ow) {
    const off = disc(Math.min(ow || 2, 2.4));
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer;
    fn();
    g = base;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x, v = layer[i];
        if (!v) continue;
        base[i] = v;
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (!layer[j]) base[j] = 1; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function put(x, y, v) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base[y * S + x] = v;
  }
  // 十字のきらめき（黒ふち付き）
  function sparkle(x, y, r) {
    if (r > 0) { const p = dev(x, y); post.push([0, Math.floor(p[0]), Math.floor(p[1]), Math.round(r * 2.4) + 1]); }
  }
  // 粒（col 1=黒ふちの白粒 0=黒粒）
  function grain(x, y, r, col) {
    const p = dev(x, y); post.push([col ? 2 : 1, Math.floor(p[0]), Math.floor(p[1]), r]);
  }
  function drawPost() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
        }
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, 1);
        for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 2);
      } else {
        const R = q[0] === 2 ? r + 1.5 : r, n = Math.ceil(R);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = i * i + j * j;
          if (d <= R * R + 0.25) put(X + i, Y + j, q[0] === 2 && d <= r * r + 0.25 ? 2 : 1);
        }
      }
    }
  }

  const SC = 0.94, VX = 0, VY = 0;
  function scene(f) {
    const t = 0.5 - 0.5 * Math.cos(f * TAU / N);
    const pane = (lx, ly) => {
      const s = lx - (ly < 44 ? 0 : 1);
      if ((s >= 13 && s <= 15.4) || (s >= 18 && s <= 19)) return 1;
      if (lx > 53) return 0.45;
      return clamp(0.98 - Math.max(0, lx - 40) * 0.015);
    };
    part(() => { ell(34, 58, 21, 6, [0.25, 0.95]); }, 2.5);
    part(() => {
      ell(34, 45, 27, 15, 0.3);
      ell(34, 45, 25, 13.5, 0.9);
      shape(9, 32, 59, 58, pane, true);
      ell(34, 45, 27, 15, (lx, ly) => {
        const nx = (lx - 34) / 25, ny = (ly - 45) / 13.5;
        return nx * nx + ny * ny > 1 ? 0.3 : null;
      });
    }, 2.5);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 10; i++) {
        const x = 14 + i * 4.5 + (row % 2) * 2.2, y = 49 + row * 3.4;
        const nx = (x - 34) / 24, ny = (y - 45) / 13;
        if (nx * nx + ny * ny > 1) continue;
        const thr = ((i * 7 + row * 3) % 11) / 11 * 0.8 + (2 - row) * 0.08;
        const pink = t > thr + 0.05, mid = !pink && t > thr - 0.08;
        part(() => {
          ell(x, y, 2.4, 2.2, pink ? [0.7, 1.15] : mid ? 0.5 : [0, 0.3]);
          dot(x - 0.9, y - 0.8, 1, 1);
        }, 1.5);
      }
    }
    part(() => {
      ell(34, 44, 22, 5, 0.3);
      ell(34, 43, 22, 4.5, 0.85);
      for (let i = -3; i <= 3; i++) ell(34 + i * 6, 43 + (i % 2 ? 2 : -2), 1.4, 0.9, 0);
    });
    part(() => {
      ell(34, 40, 12, 4.5, [0.35, 0.9]);
      ell(34, 39, 10, 3, 1);
      ell(30, 38, 3.5, 2.2, [0, 0.8]);
      ell(36, 38, 4, 2.5, [0, 0.8]);
      ell(33, 36, 3, 2.2, [0.2, 0.95]);
    }, 1.5);
    part(() => {
      rect(5, 30, 59, 4, (lx, ly) => ly < 31 ? 1 : lx > 50 ? 0.35 : ly > 32 ? 0.5 : 0.85);
    }, 2.5);
    part(() => {
      shape(7, 14, 61, 30, (lx, ly) => {
        const nx = (lx - 34) / 27, ny = (ly - 30) / 15;
        if (nx * nx + ny * ny > 1) return null;
        if (ly > 27) return 0.45;
        const s = lx + ly * 0.8;
        if ((s > 30 && s < 34.5) || (s > 37 && s < 39.5)) return 1;
        return clamp(0.95 - Math.max(0, lx - 36) * 0.022);
      });
      line([[8, 27], [60, 27]], 1.4, 0, true);
    }, 2.5);
    part(() => {
      rrect(30, 9, 9, 8, 2, (lx) => lx < 33 ? 0.95 : lx < 36 ? 0.55 : 0.25);
      ell(34, 9, 8, 4.5, [0.3, 1.1]);
    }, 2.5);
    line([[11, 40], [11.5, 46], [13.5, 50]], 2, 1, true);
    line([[56, 38], [57.5, 45]], 2, 1, true);
    if (f % 24 < 10) sparkle(17, 21, f % 24 < 5 ? 2 : 1);
    if ((f + 12) % 24 < 10) sparkle(58, 14, 2);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    drawPost();
    for (let i = 0; i < base.length; i++) px[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desiccator_mono;
},
function(){
const muumuu_dress_mono = (() => {
  // 南国のムームー 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, U = S / 68;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [];
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dith = (t, x, y) => t > BAYER[(y & 3) * 4 + (x & 3)] ? 2 : 1;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標（68マス）から画素座標へ
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [
      S / 2 + ((OX + TX + dx * CA - dy * SA - 34) * SC + VX) * U,
      S / 2 + ((OY + TY + dx * SA + dy * CA - 34) * SC + VY) * U
    ];
  }
  // fn は明るさ 0(黒)～1(白) を返す。null なら塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(e));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const isFn = typeof fn === "function", inv = 1 / (U * SC);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - S / 2) * inv - VY / SC + 34 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - S / 2) * inv - VX / SC + 34 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const t = isFn ? fn(lx, ly, x, y) : fn;
        if (t !== null) g[i] = dith(t, x, y);
      }
    }
  }
  // t に [暗, 明] を渡すと左上から光を当てた球面の陰影になる
  function ell(cx, cy, rx, ry, t, clip) {
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (isFn) return t(lx, ly, x, y);
      if (!arr) return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.25);
    }, clip);
  }
  function ring(cx, cy, rx, ry, w, t, clip) {
    const isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const qx = (lx - cx) / (rx - w), qy = (ly - cy) / (ry - w);
      if (qx * qx + qy * qy <= 1) return null;
      return isFn ? t(lx, ly, x, y) : t;
    }, clip);
  }
  // 太さの変わる線分。t が関数なら (lx, ly, x, y, 長さ方向, 幅方向) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, len = Math.hypot(ddx, ddy) || 1;
    let nx = -ddy / len, ny = ddx / len;
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / (len * len));
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (isFn) return t(lx, ly, x, y, u, (qx * nx + qy * ny) / r);
      if (!arr) return t;
      return t[0] + (t[1] - t[0]) * clamp(0.55 + (qx * nx + qy * ny) / r * 0.75);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const isFn = typeof t === "function";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (isFn ? t(lx, ly, x, y) : t) : null;
    }, clip);
  }
  function rect(x, y, w, h, t, clip) { shape(x, y, x + w, y + h, t, clip); }
  function rrect(x, y, w, h, r, t, clip) {
    const isFn = typeof t === "function";
    shape(x, y, x + w, y + h, (lx, ly, X, Y) => {
      const cx = lx < x + r ? x + r : lx > x + w - r ? x + w - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - r ? y + h - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r) return null;
      return isFn ? t(lx, ly, X, Y) : t;
    }, clip);
  }
  // 画素単位の丸い点
  function stamp(X, Y, r, col, clip) {
    const two = r >= 0.4 && r < 0.9, n = two ? 1 : r < 0.4 ? 0 : Math.ceil(r);
    for (let j = two ? 0 : -n; j <= n; j++) for (let i = two ? 0 : -n; i <= n; i++) {
      if (!two && i * i + j * j > r * r + 0.25) continue;
      const x = X + i, y = Y + j;
      if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
      const k = y * S + x;
      if (clip && !g[k]) continue;
      g[k] = col ? 2 : 1;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  // 太さを画素で指定する折れ線（col 0=黒 1=白）
  function line(pts, w, col, clip) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = dev(pts[s][0], pts[s][1]), b = dev(pts[s + 1][0], pts[s + 1][1]);
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let i = 0; i <= n; i++) stamp(Math.floor(a[0] + (b[0] - a[0]) * i / n), Math.floor(a[1] + (b[1] - a[1]) * i / n), (w - 1) / 2, col, clip);
    }
  }
  function dot(x, y, r, col, clip) { const p = dev(x, y); stamp(Math.floor(p[0]), Math.floor(p[1]), r, col, clip); }
  // 黒い主線で縁取った部品を重ねる
  const discs = {};
  function disc(w) {
    if (!discs[w]) {
      const n = Math.ceil(w), off = discs[w] = [];
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= w * w + 0.5) off.push(j * S + i);
    }
    return discs[w];
  }
  function part(fn, ow) {
    const off = disc(Math.min(ow || 2, 2.4));
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer;
    fn();
    g = base;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x, v = layer[i];
        if (!v) continue;
        base[i] = v;
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (!layer[j]) base[j] = 1; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function put(x, y, v) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base[y * S + x] = v;
  }
  // 十字のきらめき（黒ふち付き）
  function sparkle(x, y, r) {
    if (r > 0) { const p = dev(x, y); post.push([0, Math.floor(p[0]), Math.floor(p[1]), Math.round(r * 2.4) + 1]); }
  }
  // 粒（col 1=黒ふちの白粒 0=黒粒）
  function grain(x, y, r, col) {
    const p = dev(x, y); post.push([col ? 2 : 1, Math.floor(p[0]), Math.floor(p[1]), r]);
  }
  function drawPost() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
        }
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, 1);
        for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 2);
      } else {
        const R = q[0] === 2 ? r + 1.5 : r, n = Math.ceil(R);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = i * i + j * j;
          if (d <= R * R + 0.25) put(X + i, Y + j, q[0] === 2 && d <= r * r + 0.25 ? 2 : 1);
        }
      }
    }
  }

  const SC = 0.93, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const puff = Math.sin(ph * 2);
    const sw = Math.sin(ph) * 3;
    const flower = (x, y, r, petal, core) => {
      for (let i = 0; i < 5; i++) {
        const a = -1.57 + i * TAU / 5;
        ell(x + Math.cos(a) * r * 0.64, y + Math.sin(a) * r * 0.64, r * 0.58, r * 0.58, 0, true);
        ell(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.47, r * 0.47, petal, true);
      }
      ell(x, y, r * 0.36, r * 0.36, core, true);
      line([[x, y], [x + r * 0.65, y - r * 0.65]], 1.4, 0, true);
      dot(x + r * 0.65, y - r * 0.65, 1.5, 1, true);
    };
    const L = 9 - puff * 2 + sw, R = 59 + puff * 2 + sw;
    const cloth = (lx, ly) => {
      const fold = Math.sin((lx - 34) / (6 + (ly - 10) * 0.12) * 2.4 + ph + (ly > 40 ? 0.4 : 0));
      if (lx < 20) return 0.45;
      return fold > 0.75 ? 0.45 : fold < -0.6 ? 0.02 : 0.2;
    };
    part(() => {
      poly([[23, 11], [16, 13], [6, 26], [13, 30], [22, 21]], (lx) => lx < 13 ? 0.45 : 0.25);
      poly([[45, 11], [52, 13], [62, 26], [55, 30], [46, 21]], (lx) => lx > 55 ? 0.05 : 0.18);
      flower(12.5, 23, 4, 1, 0.2);
      flower(55.5, 23, 4, 0.75, 0.1);
    }, 2.5);
    part(() => {
      const pts = [[23, 10], [45, 10], [47, 24], [52, 40], [R, 58]];
      for (let i = 1; i < 6; i++) {
        const u = i / 6;
        pts.push([R + (L - R) * u, 59 + Math.sin(ph * 3 + u * 11) * 2 + (i % 2 ? 3 : 0)]);
      }
      pts.push([L, 58], [16, 40], [21, 24]);
      poly(pts, cloth);
      flower(25 + sw * 0.4, 36, 7.5, 1, 0.3);
      flower(42 + sw * 0.7, 47, 8.5, 1, 0.3);
      flower(19 + sw, 52, 6, 0.75, 0.05);
      flower(44 + sw * 0.3, 27, 5.5, 0.75, 0.05);
      flower(31 + sw, 56, 5.5, 1, 0.45);
      flower(53 + sw, 56, 5, 0.75, 0.05);
    }, 2.5);
    part(() => {
      seg(25, 10, 34, 13, 1.4, 1.4, 1);
      seg(34, 13, 43, 10, 1.4, 1.4, 1);
    }, 1.5);
    const swing = Math.sin(ph * 2) * 2;
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, s = Math.sin(u * Math.PI);
      const x = 23 + u * 22 + s * swing, y = 10 + s * 19 + (1 - s) * 0.5;
      part(() => {
        ell(x, y, 3, 3, [[0.7, 1.15], [0.35, 0.9], 1][i % 3]);
        dot(x, y, 1.5, 0);
      }, 1.5);
    }
    part(() => {
      seg(28, 7, 34, 10, 0.8, 0.8, 0.2);
      seg(34, 10, 40, 7, 0.8, 0.8, 0.2);
      ell(34, 5, 5, 2.2, [0.2, 0.9]);
    });
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 3 + u * 9, y = 36 + i * 7 + Math.sin(u * 6) * 2;
      line([[x, y], [x + 2, y - 0.6], [x + 4, y - 1.2]], 2, 0);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    drawPost();
    for (let i = 0; i < base.length; i++) px[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return muumuu_dress_mono;
},
function(){
const music_player_mono = (() => {
  // 携帯音楽プレーヤー 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, U = S / 68;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [];
  let g = base, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dith = (t, x, y) => t > BAYER[(y & 3) * 4 + (x & 3)] ? 2 : 1;

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標（68マス）から画素座標へ
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [
      S / 2 + ((OX + TX + dx * CA - dy * SA - 34) * SC + VX) * U,
      S / 2 + ((OY + TY + dx * SA + dy * CA - 34) * SC + VY) * U
    ];
  }
  // fn は明るさ 0(黒)～1(白) を返す。null なら塗らない
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(S - 4, Math.ceil(e));
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(S - 4, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const isFn = typeof fn === "function", inv = 1 / (U * SC);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5 - S / 2) * inv - VY / SC + 34 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5 - S / 2) * inv - VX / SC + 34 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const t = isFn ? fn(lx, ly, x, y) : fn;
        if (t !== null) g[i] = dith(t, x, y);
      }
    }
  }
  // t に [暗, 明] を渡すと左上から光を当てた球面の陰影になる
  function ell(cx, cy, rx, ry, t, clip) {
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (isFn) return t(lx, ly, x, y);
      if (!arr) return t;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.25);
    }, clip);
  }
  function ring(cx, cy, rx, ry, w, t, clip) {
    const isFn = typeof t === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const ax = (lx - cx) / rx, ay = (ly - cy) / ry;
      if (ax * ax + ay * ay > 1) return null;
      const qx = (lx - cx) / (rx - w), qy = (ly - cy) / (ry - w);
      if (qx * qx + qy * qy <= 1) return null;
      return isFn ? t(lx, ly, x, y) : t;
    }, clip);
  }
  // 太さの変わる線分。t が関数なら (lx, ly, x, y, 長さ方向, 幅方向) を受け取る
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, len = Math.hypot(ddx, ddy) || 1;
    let nx = -ddy / len, ny = ddx / len;
    if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
    const arr = Array.isArray(t), isFn = typeof t === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / (len * len));
      const qx = lx - x0 - u * ddx, qy = ly - y0 - u * ddy, r = r0 + (r1 - r0) * u;
      if (qx * qx + qy * qy > r * r) return null;
      if (isFn) return t(lx, ly, x, y, u, (qx * nx + qy * ny) / r);
      if (!arr) return t;
      return t[0] + (t[1] - t[0]) * clamp(0.55 + (qx * nx + qy * ny) / r * 0.75);
    }, clip);
  }
  function poly(p, t, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const isFn = typeof t === "function";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (isFn ? t(lx, ly, x, y) : t) : null;
    }, clip);
  }
  function rect(x, y, w, h, t, clip) { shape(x, y, x + w, y + h, t, clip); }
  function rrect(x, y, w, h, r, t, clip) {
    const isFn = typeof t === "function";
    shape(x, y, x + w, y + h, (lx, ly, X, Y) => {
      const cx = lx < x + r ? x + r : lx > x + w - r ? x + w - r : lx;
      const cy = ly < y + r ? y + r : ly > y + h - r ? y + h - r : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r) return null;
      return isFn ? t(lx, ly, X, Y) : t;
    }, clip);
  }
  // 画素単位の丸い点
  function stamp(X, Y, r, col, clip) {
    const two = r >= 0.4 && r < 0.9, n = two ? 1 : r < 0.4 ? 0 : Math.ceil(r);
    for (let j = two ? 0 : -n; j <= n; j++) for (let i = two ? 0 : -n; i <= n; i++) {
      if (!two && i * i + j * j > r * r + 0.25) continue;
      const x = X + i, y = Y + j;
      if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
      const k = y * S + x;
      if (clip && !g[k]) continue;
      g[k] = col ? 2 : 1;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  // 太さを画素で指定する折れ線（col 0=黒 1=白）
  function line(pts, w, col, clip) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = dev(pts[s][0], pts[s][1]), b = dev(pts[s + 1][0], pts[s + 1][1]);
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let i = 0; i <= n; i++) stamp(Math.floor(a[0] + (b[0] - a[0]) * i / n), Math.floor(a[1] + (b[1] - a[1]) * i / n), (w - 1) / 2, col, clip);
    }
  }
  function dot(x, y, r, col, clip) { const p = dev(x, y); stamp(Math.floor(p[0]), Math.floor(p[1]), r, col, clip); }
  // 黒い主線で縁取った部品を重ねる
  const discs = {};
  function disc(w) {
    if (!discs[w]) {
      const n = Math.ceil(w), off = discs[w] = [];
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= w * w + 0.5) off.push(j * S + i);
    }
    return discs[w];
  }
  function part(fn, ow) {
    const off = disc(Math.min(ow || 2, 2.4));
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer;
    fn();
    g = base;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x, v = layer[i];
        if (!v) continue;
        base[i] = v;
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (!layer[j]) base[j] = 1; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function put(x, y, v) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base[y * S + x] = v;
  }
  // 十字のきらめき（黒ふち付き）
  function sparkle(x, y, r) {
    if (r > 0) { const p = dev(x, y); post.push([0, Math.floor(p[0]), Math.floor(p[1]), Math.round(r * 2.4) + 1]); }
  }
  // 粒（col 1=黒ふちの白粒 0=黒粒）
  function grain(x, y, r, col) {
    const p = dev(x, y); post.push([col ? 2 : 1, Math.floor(p[0]), Math.floor(p[1]), r]);
  }
  function drawPost() {
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { put(X + i, Y + k, 1); put(X + k, Y + i, 1); }
        }
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) put(X + i, Y + j, 1);
        for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 2);
      } else {
        const R = q[0] === 2 ? r + 1.5 : r, n = Math.ceil(R);
        for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
          const d = i * i + j * j;
          if (d <= R * R + 0.25) put(X + i, Y + j, q[0] === 2 && d <= r * r + 0.25 ? 2 : 1);
        }
      }
    }
  }

  const SC = 0.93, VX = 0, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      line([[39, 58], [44, 63], [52, 62], [53, 54], [50, 46], [50, 38]], 4, 0);
      line([[52, 54], [58, 50], [59, 44], [58, 38]], 4, 0);
      line([[39, 58], [44, 63], [52, 62], [53, 54], [50, 46], [50, 38]], 1.5, 1);
      line([[52, 54], [58, 50], [59, 44], [58, 38]], 1.5, 1);
    }, 1.5);
    part(() => {
      rrect(9, 5, 33, 56, 7, (lx, ly) => lx < 12 ? 1 : lx > 38 || ly > 57 ? 0.2 : lx > 35 ? 0.5 : 0.78);
      line([[13, 10], [13, 54]], 1.5, 1, true);
    }, 2.5);
    part(() => {
      rrect(13, 9, 25, 19, 2, 0);
      rect(15, 11, 21, 15, (lx, ly) => ly < 17 ? 0 : 0.15);
      rect(17, 13, 7, 7, 0.65);
      ell(20.5, 16.5, 2.5, 2.5, 1);
      dot(20.5, 16.5, 1.5, 0);
      line([[26, 14], [34, 14]], 1.5, 1);
      line([[26, 17], [32, 17]], 1.5, 1);
      for (let i = 0; i < 4; i++) {
        const h = 1 + 2.5 * Math.abs(Math.sin(ph * 2 + i * 1.3));
        rect(26 + i * 2.2, 22 - h, 1.3, h, 1);
      }
      line([[17, 23.5], [34, 23.5]], 1, 1);
      dot(17 + f / N * 17, 23.5, 2, 1);
    }, 1.5);
    part(() => {
      ell(25.5, 44, 13.5, 13.5, 0.85);
      ring(25.5, 44, 12.5, 12.5, 5, 1);
      const a = ph * 2;
      shape(12, 31, 39, 57, (lx, ly) => {
        const dx = lx - 25.5, dy = ly - 44, r = Math.hypot(dx, dy);
        if (r < 7.5 || r > 12.5) return null;
        let d = (a - Math.atan2(dy, dx)) % TAU;
        if (d < 0) d += TAU;
        return d < 0.5 ? 0 : d < 1.1 ? 0.3 : d < 1.9 ? 0.65 : null;
      });
      ring(25.5, 44, 7.7, 7.7, 0.9, 0);
      ell(25.5, 44, 6.6, 6.6, [0.4, 1]);
      rect(24, 33, 4, 1.2, 0);
      poly([[22, 54], [25, 52], [25, 56]], 0); poly([[29, 54], [26, 52], [26, 56]], 0);
      poly([[14, 44], [17, 42], [17, 46]], 0); poly([[37, 44], [34, 42], [34, 46]], 0);
    }, 2.5);
    const bud = (x, y, d) => part(() => {
      seg(x, y + 1, x, y + 9, 2, 1.8, [0.45, 1.1]);
      ell(x + d, y, 4.6, 4.8, [0.55, 1.15]);
      ell(x + d * 3, y, 1.8, 3, 0.15);
    }, 2.5);
    bud(49, 33, -1);
    bud(58, 33, -1);
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const x = 48 + Math.sin(t * 7 + i) * 4 + i * 2, y = 23 - t * 16;
      const c = [0, 1, 0.45][i];
      part(() => {
        ell(x, y + 4, 2.6, 1.9, c);
        seg(x + 2, y + 4, x + 2, y - 3, 0.7, 0.7, 0);
        seg(x + 2, y - 3, x + 5, y - 1, 0.9, 0.7, 0);
      }, 1.5);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    xf(0);
    scene(((Math.floor(frame) % N) + N) % N);
    drawPost();
    for (let i = 0; i < base.length; i++) px[i] = base[i] === 0 ? 0 : base[i] === 1 ? BLACK : WHITE;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return music_player_mono;
}
]);
