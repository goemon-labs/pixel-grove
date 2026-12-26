window.pixelBatch("5651-mono",[
function(){
const muscle_fiber_mono = (() => {
  // 筋繊維の束 1bit 12fps 48コマ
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
    const s = 0.5 - 0.5 * Math.cos(f * TAU / N);
    const k = s * s * (3 - 2 * s);
    const half = 21 - 6 * k, R = 12 + 5.5 * k, L = 34 - half, Rx = 34 + half - 4;
    xf(-0.55, 34, 34);
    part(() => {
      seg(L - 11, 34, L + 5, 34, 1, 5, [0.55, 1]);
      for (const d of [-2.2, 0, 2.2]) line([[L - 8, 34 + d * 0.25], [L + 3, 34 + d]], 1.4, 0, true);
    });
    const hh = lx => {
      const u = (lx - 34) / (half + 1);
      return R * (0.45 + 0.55 * Math.sqrt(Math.max(0, 1 - u * u)));
    };
    part(() => {
      const gap = 4.2 - 1.3 * k;
      shape(L, 34 - R, Rx, 34 + R, (lx, ly) => {
        const h = hh(lx), q = (ly - 34) / h;
        if (Math.abs(q) > 1) return null;
        const band = q * 3.2 + 10.5, fr = band - Math.floor(band);
        if (fr < 0.14) return 0;
        const stripe = ((lx - L + Math.abs(q) * 3 + Math.sin(fr * 3.14) * 1.2 + 30) % gap) < gap * 0.28;
        let v = 0.74 - q * 0.36 - (fr - 0.45) * 0.75;
        if (stripe) v -= 0.42;
        return clamp(v);
      });
    }, 2.5);
    const h = hh(Rx) + 0.5;
    part(() => { ell(Rx, 34, 6.8, h, 0.18); });
    const spots = [[-2.2, -0.62], [2.2, -0.48], [-2.8, -0.02], [2.8, 0.14], [-2.2, 0.6], [1.8, 0.64], [0.2, -0.16], [-0.2, 0.3], [0, -0.82], [0, 0.84]];
    for (const p of spots) {
      const x = Rx + p[0], y = 34 + p[1] * h, r = h * 0.17;
      part(() => {
        ell(x, y, 2.5, r + 0.4, [0.7, 1]);
        dot(x, y, 1.2, 0);
      }, 1.5);
    }
    xf(0);
    if (k > 0.75) {
      for (const p of [[13, 18], [20, 12], [49, 55], [55, 49]]) {
        const dx = p[0] < 34 ? -1 : 1, dy = p[1] < 34 ? -1 : 1;
        line([[p[0], p[1]], [p[0] + dx * 3.5, p[1] + dy * 3.5]], 3, 0);
      }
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
return muscle_fiber_mono;
},
function(){
const pickup_sticks_mono = (() => {
  // 棒崩し 1bit 12fps 48コマ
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
    const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    const pull = f < 36 ? ease((f - 8) / 22) : 1 - ease((f - 36) / 11);
    const off = pull * 10;
    const wob = f >= 14 && f < 36 ? Math.sin(f * 1.9) * (1 - (f - 14) / 22) : 0;
    const fills = [
      (u) => (Math.floor(u * 16) % 2 ? 0.05 : 1),
      (u, q) => q > 0.15 ? 1 : 0.6,
      (u, q) => q > 0.35 ? 0.9 : 0.12,
      (u, q) => Math.abs(q - 0.1) < 0.28 ? 0 : 0.95,
      (u, q) => q > 0.2 ? 0.75 : 0.35,
      (u) => (Math.floor(u * 22) % 4 === 0 ? 0 : 0.92)
    ];
    const stick = (ax, ay, bx, by, kind) => part(() => {
      const x0 = 34 + (ax - 34) * 0.91, x1 = 34 + (bx - 34) * 0.91;
      seg(x0, ay, x1, by, 1.55, 1.55, (lx, ly, x, y, u, q) => u < 0.1 || u > 0.9 ? (q > 0.3 ? 0.55 : 0) : fills[kind](u, q));
    });
    stick(6, 53, 55, 45, 1);
    stick(11, 35, 50, 62, 4);
    stick(6 + wob, 45, 54 + wob, 60, 0);
    stick(19, 61, 46, 31 + wob, 2);
    stick(9, 61, 58, 52, 3);
    stick(14, 43 - wob, 61, 49, 5);
    stick(8, 57, 39, 34, 1);
    stick(33, 62, 60, 39 - wob, 4);
    stick(5, 48, 36, 62, 2);
    const tx = 40 + off * 0.65, ty = 31 - off * 0.65;
    stick(tx - 27, ty + 27, tx + 3, ty - 3, 0);
    part(() => { seg(tx + 5, ty - 12, tx + 4, ty - 4, 3.4, 2.2, [0.55, 1]); });
    part(() => {
      seg(tx + 10, ty - 13, tx + 3, ty - 14, 4.5, 4.2, [0.55, 1]);
      seg(tx + 12, ty - 6, tx + 3, ty + 2, 3.2, 2.1, [0.55, 1]);
      seg(tx + 13, ty - 10, tx + 11, ty - 6, 4.5, 4, [0.7, 1]);
      ell(tx + 10, ty - 10, 4, 4, [0.75, 1]);
      line([[tx + 11.5, ty - 5], [tx + 4, ty + 1.5]], 1.6, 0, true);
      line([[tx + 2, ty - 13], [tx + 6, ty - 10.5]], 1.6, 0, true);
    });
    part(() => { ell(tx + 4, ty + 1.8, 1.1, 1.4, 0.75); }, 1);
    part(() => {
      seg(tx + 11, ty - 13, tx + 14, ty - 15, 4.2, 4.2, (lx, ly, x, y) => ((x + y) % 5 < 2 ? 0 : 0.4));
      line([[tx + 9, ty - 16], [tx + 15, ty - 9.5]], 2, 1, true);
    });
    if (f >= 14 && f < 36) {
      const d = f % 8 < 4 ? 0 : 1;
      line([[5 - d, 38], [8 - d, 40.5]], 2, 0);
      line([[62 + d, 56], [59 + d, 58.5]], 2, 0);
    }
    if (f >= 24 && f < 34) {
      sparkle(12, 24, f < 29 ? 2 : 1);
      sparkle(57, 34, f < 29 ? 1 : 2);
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
return pickup_sticks_mono;
},
function(){
const papasan_chair_mono = (() => {
  // 籐のお椀椅子 1bit 12fps 48コマ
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
    const sink = 1.8 - 1.8 * Math.cos(ph * 2);
    const weave = (lx, ly, x, y) => {
      const a = (x + y) % 7, b = (x - y + 700) % 7;
      const over = (Math.floor((x + y) / 7) + Math.floor((x - y + 700) / 7)) % 2;
      if (over ? a < 2 : b < 2) return 0;
      return (over ? b : a) < 3 ? 1 : 0.6;
    };
    part(() => {
      ell(34, 58, 18, 6, [0.35, 1]);
      ring(34, 58, 18, 6, 1.2, 0.2);
      ell(34, 57, 13, 3, 0.12);
    });
    part(() => {
      poly([[21, 45], [47, 45], [42, 51], [46, 58], [22, 58], [26, 51]], (lx, ly, x, y) => ((x + y) % 4 < 2 ? 0 : 0.3));
      for (const p of [[21, 43, 46, 58], [47, 43, 22, 58], [28, 44, 40, 58], [40, 44, 28, 58]]) {
        line([[p[0], p[1]], [p[2], p[3]]], 6, 0);
        line([[p[0], p[1]], [p[2], p[3]]], 3, 1);
      }
      seg(23, 51, 45, 51, 2.2, 2.2, weave);
    });
    part(() => {
      ell(34, 30, 27.5, 21.5, (lx, ly, x, y) => {
        const dx = lx - 34, dy = ly - 30;
        const d = (rx, ry) => dx * dx / (rx * rx) + dy * dy / (ry * ry);
        if (d(25.9, 19.9) > 1) return ly < 26 ? 0.95 : 0.4;
        if (d(23, 17.2) > 1) return weave(lx, ly, x, y);
        if (d(22.1, 16.3) > 1) return 0;
        return null;
      });
    }, 2.5);
    part(() => {
      const cy = 27 + sink, ry = 17 - sink * 0.4;
      ell(34, cy, 23.5, ry, [0.4, 1.08]);
      ring(34, cy, 20.5, ry - 3, 0.9, (lx, ly, x, y) => ((x + y) % 6 < 3 ? 0.1 : null));
      for (let i = 0; i < 6; i++) {
        const a = ph / 3 + i * TAU / 6;
        const x = 34 + Math.cos(a) * 13, y = cy + Math.sin(a) * (ry * 0.5);
        line([[34 + Math.cos(a) * 3.5, cy + Math.sin(a) * 2.5], [34 + Math.cos(a) * 10, cy + Math.sin(a) * ry * 0.38]], 1.6, 0);
        ell(x, y, 2, 1.6, 0.1);
        dot(x - 0.6, y - 0.5, 1, 1);
      }
      ell(34, cy, 3.4, 2.5, 0.1);
      ell(33.5, cy - 0.5, 1.9, 1.3, 0.8);
      line([[17, cy - 5], [20, cy - 9], [26, cy - 11.5]], 3, 1, true);
    }, 2.5);
    if (sink >= 3) {
      line([[5, 16], [8, 19]], 2.5, 0); line([[63, 16], [60, 19]], 2.5, 0);
      line([[5, 24], [8, 24.5]], 2.5, 0); line([[63, 24], [60, 24.5]], 2.5, 0);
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
return papasan_chair_mono;
},
function(){
const sujeonggwa_mono = (() => {
  // 水正果 1bit 12fps 48コマ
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
    const bob = Math.sin(ph * 2);
    part(() => { ell(34, 57, 13, 5, [0.25, 0.95]); });
    part(() => {
      shape(5, 28, 63, 58, (lx, ly) => {
        const nx = (lx - 34) / 29, ny = (ly - 28) / 29;
        if (nx * nx + ny * ny > 1) return null;
        return clamp(0.8 - nx * 0.6 - ny * 0.35);
      });
      seg(11, 36, 17, 49, 1.3, 0.8, 1);
      for (const x of [22, 34, 46]) {
        for (let i = 0; i < 5; i++) {
          const a = -1.57 + i * TAU / 5;
          ell(x + Math.cos(a) * 2.5, 45 + Math.sin(a) * 2, 1.7, 1.4, 0);
          ell(x + Math.cos(a) * 2.5, 45 + Math.sin(a) * 2, 0.9, 0.7, 1);
        }
        dot(x, 45, 1.5, 0);
      }
      line([[9, 33], [15, 38], [14, 41]], 1, 0, true);
      line([[58, 36], [52, 41], [54, 46]], 1, 0, true);
      line([[27, 51], [31, 54], [38, 52]], 1, 0, true);
    }, 2.5);
    part(() => {
      ell(34, 28, 29, 13, 1);
      ring(34, 28, 29, 13, 2, (lx, ly) => ly < 28 ? 0.75 : 0.95);
      ell(34, 29, 25.4, 10.2, 0);
      ell(34, 29.4, 24.4, 9.4, (lx, ly) => ly < 25 ? 0.6 : 0);
      ell(34, 30.4, 23.4, 8.2, (lx, ly) => clamp(0.16 + (lx - 20) * 0.004 + (ly - 30) * 0.012));
      for (let i = 0; i < 2; i++) {
        const t = ((f + i * 24) % N) / N;
        ring(34, 31, 7 + t * 16, 3 + t * 5.5, 0.8, t < 0.6 ? 0.95 : 0.6, true);
      }
      line([[16, 28], [20, 25.5], [25, 24.5]], 2, 1, true);
    }, 2.5);
    part(() => {
      ell(29, 28 + bob, 10, 6.5, [0.3, 0.9]);
      for (let i = 0; i < 5; i++) {
        const a = -1.57 + i * TAU / 5;
        seg(29, 27 + bob, 29 + Math.cos(a) * 4.8, 27 + bob + Math.sin(a) * 3, 1.3, 0.4, 0);
      }
      dot(29, 27 + bob, 1.5, 1);
      for (const p of [[22, 27], [24, 31], [34, 31], [36, 26], [31, 33], [21, 30]]) dot(p[0], p[1] + bob, 1, 1);
    });
    const nuts = [[47, 28, 0], [43, 34, 16], [50, 33, 32], [18, 33, 8]];
    for (const n of nuts) {
      const x = n[0] + Math.cos(ph + n[2]) * 1.5, y = n[1] + Math.sin(ph + n[2]);
      part(() => { ell(x, y, 2.7, 1.7, [0.75, 1]); });
    }
    part(() => {
      seg(44, 27 - bob, 55, 21 - bob, 2.1, 2.1, (lx, ly, x, y, u, q) => Math.abs(q) < 0.18 ? 0 : q > 0 ? 0.65 : 0.3);
      ell(55, 21 - bob, 1.7, 1.9, 0.85);
      dot(55, 21 - bob, 1.3, 0);
    });
    if (f % 24 < 8) sparkle(12, 24, f % 24 < 4 ? 2 : 1);
    if ((f + 12) % 24 < 8) sparkle(56, 51, 1);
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
return sujeonggwa_mono;
},
function(){
const toy_camera_mono = (() => {
  // 子ども用トイカメラ 1bit 12fps 48コマ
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
    const press = f >= 6 && f < 13;
    const out = f < 13 ? 0 : f < 27 ? (f - 13) / 14 : f < 40 ? 1 : 1 - (f - 39) / 9;
    const h = out * 22;
    const star = (cx, cy, r, t) => {
      const p = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * 0.45 : r;
        p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
      }
      poly(p, t);
    };
    if (h > 0.5) {
      const y = 37 + h - 22;
      part(() => {
        rrect(19, y, 30, 25, 1, 1);
        rect(21.5, y + 3, 25, 17.5, (lx, ly) => clamp(0.04 + (ly - y - 9) * 0.035));
        star(34, y + 13, 7.8, 1);
        star(34, y + 13, 3.6, 0.65);
        dot(25, y + 7, 1.5, 1); dot(43, y + 17, 1.5, 1); dot(42, y + 6, 1.5, 1); dot(27, y + 17, 1, 1);
        rect(20, y + 23, 28, 0.9, 0.6);
      });
    }
    part(() => {
      rrect(43, press ? 7 : 4, 14, 10, 3, (lx, ly) => ly < (press ? 9 : 6) ? 0.6 : lx > 52 ? 0.05 : 0.22);
      line([[45.5, press ? 11 : 8], [46, press ? 9 : 6], [50, press ? 8.6 : 5.6]], 2, 1, true);
    }, 2.5);
    part(() => { rrect(9, 7, 17, 9, 3, (lx, ly) => ly < 10 ? 0.8 : 0.5); });
    part(() => {
      rrect(5, 12, 58, 32, 9, (lx, ly) => ly < 15 ? 1 : lx > 58 ? 0.6 : clamp(1.06 - Math.max(0, ly - 30) * 0.02 - Math.max(0, lx - 44) * 0.008));
    }, 2.5);
    part(() => {
      rrect(5, 35, 58, 9, 4, (lx, ly) => ly < 36.5 ? 0.85 : ly > 41 ? 0.18 : 0.4);
      rect(19, 41, 30, 1, 0);
    });
    part(() => { ell(31, 29, 14, 14, [0.25, 1]); ring(31, 29, 12.6, 12.6, 0.9, 0); }, 2.5);
    part(() => {
      ell(31, 29, 9.8, 9.8, [0.05, 0.6]);
      ring(31, 29, 8, 8, 0.8, 1);
      ell(31, 29, 6.5, 6.5, 0);
      ell(31, 29, 4.5, 4.5, [0, 0.55]);
      ell(28.6, 26.6, 2, 2, 1);
      dot(33.6, 31.6, 1.5, 1);
    });
    const lit = f >= 9 && f < 16;
    part(() => {
      rrect(48, 17, 11, 9, 2, lit ? 1 : (lx, ly, x, y) => ((x + y) % 4 < 2 ? 0.95 : 0.35));
    });
    part(() => { ell(10.5, 20, 2.6, 2.6, [0, 0.55]); dot(10, 19.3, 1, 1); });
    part(() => { ell(10, 28, 1.7, 1.7, 0.8); });
    if (lit) {
      const r = f < 11 ? 3.2 : f < 14 ? 4 : 2;
      sparkle(53.5, 21.5, r);
      for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        line([[53.5 + d[0] * 4, 21.5 + d[1] * 4], [53.5 + d[0] * 7.5, 21.5 + d[1] * 7.5]], 4, 0);
        line([[53.5 + d[0] * 4.4, 21.5 + d[1] * 4.4], [53.5 + d[0] * 7, 21.5 + d[1] * 7]], 2, 1);
      }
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
return toy_camera_mono;
},
function(){
const motocross_jump_mono = (() => {
  // モトクロス大跳躍 1bit 12fps 48コマ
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

  const SC = 0.89, VX = 0, VY = 1.2;
  function scene(f) {
    const ph = f * TAU / N;
    const lift = Math.sin(ph) * 3;
    part(() => {
      shape(5, 46, 63, 64, (lx, ly, x, y) => {
        const top = 63 - 17 * Math.exp(-Math.pow((lx - 47) / 17, 2));
        if (ly < top) return null;
        if (ly < top + 1.6) return 0.95;
        if (ly < top + 2.6) return 0;
        const h = (x * 37 + y * 91 + x * y * 7) % 23;
        if (h < 2) return 0;
        if (h === 5) return 1;
        return clamp(0.62 - (ly - top) * 0.035);
      });
    });
    for (let i = 0; i < 9; i++) {
      const t = ((f * 2 + i * 11) % N) / N;
      const x = 19 - t * 13 + (i % 3), y = 40 + lift - Math.sin(t * 3.14) * (9 + i % 4 * 3) + t * 14;
      const r = t < 0.4 ? 3.4 : t < 0.75 ? 2.4 : 1.4;
      grain(x, y, r, i % 3 === 0);
    }
    xf(-0.2 + 0.1 * Math.sin(ph), 35, 32, 1, lift - 1);
    const wheel = (cx, cy) => {
      part(() => {
        ell(cx, cy, 9.6, 9.6, 0);
        ring(cx, cy, 8.4, 8.4, 0.8, 0.45);
        ell(cx, cy, 6.3, 6.3, 1);
        ell(cx, cy, 5, 5, 0.1);
        for (let i = 0; i < 3; i++) {
          const a = f * TAU / 24 + i * TAU / 6;
          line([[cx - Math.cos(a) * 5, cy - Math.sin(a) * 5], [cx + Math.cos(a) * 5, cy + Math.sin(a) * 5]], 1.4, 1);
        }
        ell(cx, cy, 2, 2, [0.3, 1]);
        for (let i = 0; i < 8; i++) {
          const a = f * TAU / 24 + i * TAU / 8;
          dot(cx + Math.cos(a) * 9.4, cy + Math.sin(a) * 9.4, 1.5, 0);
        }
      }, 2.5);
    };
    wheel(17, 41);
    wheel(52, 41);
    part(() => {
      seg(17, 41, 31, 39, 1.6, 1.6, [0.4, 0.9]);
      seg(16, 36, 29, 37, 1.6, 2, [0.6, 1]);
    });
    part(() => {
      seg(52, 41, 45, 26, 1.8, 1.8, [0.45, 1]);
      seg(45, 27, 43, 22, 1, 1, 0.6);
      seg(40, 21, 46, 22, 1.2, 1.2, 0.1);
    });
    part(() => {
      ell(33, 39, 8, 6, [0.1, 0.75]);
      for (let y = 36; y < 44; y += 2) line([[29, y], [38, y]], 1.2, 0, true);
      ell(34, 39, 3, 3, [0.5, 1]);
    });
    part(() => {
      poly([[8, 28], [22, 29], [34, 30], [44, 27], [49, 33], [41, 40], [34, 35], [22, 34], [10, 31]], (lx, ly) => ly < 30 ? 0.55 : ly < 36 ? 0.2 : 0.05);
      poly([[20, 32], [32, 33], [29, 37], [22, 36]], 1);
      line([[10, 29], [22, 30], [33, 31]], 1.6, 1, true);
    });
    part(() => {
      poly([[46, 27], [55, 28], [63, 33], [61, 35], [53, 32], [45, 32]], (lx, ly) => ly < 30 ? 0.65 : 0.2);
      line([[48, 28.4], [55, 29], [61, 33]], 1.4, 1, true);
    });
    part(() => {
      seg(27, 27, 38, 30, 3.6, 3.2, [0.15, 0.7]);
      seg(38, 30, 37, 39, 3, 2.6, [0.15, 0.7]);
      line([[27, 27], [37, 29.6], [36.6, 36]], 1.6, 1, true);
    });
    part(() => {
      seg(37, 37, 38, 41, 2.6, 2.6, 0.55);
      seg(38, 42, 42, 42, 2, 1.6, 0.08);
      line([[36, 38], [39.5, 38]], 1.2, 1, true);
    });
    part(() => {
      seg(28, 26, 34, 16, 4.8, 5.8, [0.3, 0.8]);
      poly([[29, 14], [39, 16], [37, 25], [30, 24]], (lx, ly) => ly < 17 ? 1 : lx < 33 ? 1 : 0.7);
      line([[31, 19.5], [37, 21]], 3, 0, true);
      line([[31, 22.5], [36, 23.5]], 1.4, 0, true);
    });
    part(() => {
      seg(33, 17, 37, 23, 2.6, 2.2, [0.25, 0.75]);
      seg(37, 23, 43, 21, 2.2, 1.8, [0.5, 1]);
      ell(43, 21, 2.3, 2.3, [0, 0.5]);
    });
    part(() => {
      ell(36, 9, 7.5, 7, [0.6, 1.1]);
      poly([[39, 3], [48, 6], [46, 8], [40, 7]], 0.25);
      poly([[38, 7], [44, 8], [43, 12], [38, 12]], 0);
      line([[39.5, 8.4], [42.5, 9.2]], 1.6, 1);
      poly([[40, 12], [46, 13], [43, 16], [39, 15]], 0.7);
      seg(30, 7, 37, 3, 1.1, 1.1, 0, true);
      seg(30, 10, 36, 7, 0.6, 0.6, 0.3, true);
    }, 2.5);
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
return motocross_jump_mono;
},
function(){
const lomo_saltado_mono = (() => {
  // ロモサルタード 1bit 12fps 48コマ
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

  const SC = 0.89, VX = -0.5, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const toss = Math.abs(Math.sin(ph));
    const tilt = -0.07 * Math.sin(ph * 2);
    for (let i = 0; i < 7; i++) {
      const x = 8 + i * 7.5, t = f * TAU / 16 + i * 2.3;
      const hgt = 11 + 3 * Math.sin(t) + (i % 2) * 2;
      part(() => {
        poly([[x - 4.5, 62], [x - 3, 54], [x + Math.sin(t) * 2, 63 - hgt - 2], [x + 3, 54], [x + 4.5, 62]], (lx, ly, X, Y) => ((X + Y * 2) % 4 < 1 ? 0 : 0.5));
        poly([[x - 3, 63], [x - 1.5, 57], [x + Math.sin(t) * 1.5, 66 - hgt], [x + 2, 57], [x + 3, 63]], 0.85);
        ell(x, 60.5, 2, 3, 1);
      }, 1.5);
    }
    const flame = (x, y, r) => part(() => {
      poly([[x - r, y], [x, y - r * 2.6], [x + r, y]], 0.55);
      ell(x, y, r, r, 0.55);
      ell(x, y + 0.5, r * 0.55, r * 0.75, 1);
    });
    flame(6, 40 - toss * 3, 3);
    flame(56, 33 + toss * 2, 2.5);
    xf(tilt, 32, 45);
    part(() => {
      seg(52, 41, 63, 35, 2.4, 2.4, (lx, ly, x, y, u, q) => lx < 57 ? (q > 0 ? 0.6 : 0.2) : (x % 5 < 1 ? 0 : q > 0.2 ? 0.75 : 0.4));
    });
    part(() => {
      shape(8, 41, 56, 58, (lx, ly) => {
        const nx = (lx - 32) / 24, ny = (ly - 41) / 16;
        if (nx * nx + ny * ny > 1) return null;
        return clamp(0.22 - nx * 0.35 - ny * 0.2);
      });
      line([[12, 46], [15, 50.5], [20, 53.5]], 2, 1, true);
    }, 2.5);
    part(() => {
      ell(32, 41, 24, 7, 0.75);
      ell(32, 41.5, 22, 5.5, 0.08);
      line([[12, 39.5], [17, 37.3], [24, 36]], 1.6, 1, true);
    });
    xf(0);
    const beef = (x, y, a) => part(() => {
      xf(a, x, y);
      rrect(x - 4, y - 3, 9, 7, 2, (lx, ly) => ly < y - 1 ? 0.55 : ly < y + 2 ? 0.3 : 0.1);
      line([[x - 2.5, y - 1], [x, y - 2.3]], 1.6, 1, true);
      line([[x - 1, y + 2], [x + 3, y - 0.5]], 1.4, 0, true);
      xf(0);
    });
    const onion = (x, y, a) => part(() => {
      xf(a, x, y);
      shape(x - 6, y - 6, x + 6, y + 2, (lx, ly) => {
        const d = Math.hypot(lx - x, ly - y);
        if (d > 6 || d < 2.4 || ly > y + 1) return null;
        return d > 4.8 ? 0.45 : d > 4.2 ? 0 : 1;
      });
      xf(0);
    });
    const tomato = (x, y, a) => part(() => {
      xf(a, x, y);
      shape(x - 6, y - 1, x + 6, y + 6, (lx, ly) => {
        const d = Math.hypot(lx - x, ly - y);
        if (d > 6 || ly < y) return null;
        return d > 4.6 ? 0.15 : d > 3.6 ? 1 : 0.55;
      });
      dot(x - 2, y + 1.8, 1.2, 1); dot(x + 2, y + 1.8, 1.2, 1); dot(x, y + 2.6, 1.2, 1);
      xf(0);
    });
    const fry = (x, y, a) => part(() => {
      const dx = Math.cos(a) * 5.5, dy = Math.sin(a) * 5.5;
      seg(x - dx, y - dy, x + dx, y + dy, 1.6, 1.6, [0.6, 1.1]);
    });
    const up = k => Math.abs(Math.sin(ph + k));
    beef(21, 38 - up(0) * 22, ph * 2);
    onion(33, 37 - up(0.5) * 27, ph + 0.4);
    tomato(44, 36 - up(1) * 21, -ph * 2 + 0.5);
    fry(15, 39 - up(1.4) * 12, ph + 1);
    fry(37, 39 - up(2) * 24, -ph + 0.3);
    beef(46, 39 - up(2.3) * 10, -ph + 1);
    fry(29, 40 - up(2.8) * 14, ph * 2 + 2);
    onion(22, 42 - up(2.4) * 6, -0.5);
    tomato(33, 39 - up(2.6) * 8, ph + 2);
    beef(41, 41 - up(0.9) * 4, 0.3);
    for (let i = 0; i < 5; i++) {
      const t = ((f + i * 10) % 24) / 24;
      grain(9 + i * 12, 30 - t * 22 - (i % 2) * 3, t < 0.5 ? 2 : 1.4, t < 0.5);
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
return lomo_saltado_mono;
},
function(){
const roadrunner_mono = (() => {
  // ミチバシリ 1bit 12fps 48コマ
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

  const SC = 0.9, VX = 2, VY = 1;
  function scene(f) {
    const stop = f >= 32 && f < 45;
    const sk = stop ? Math.min(1, (f - 32) / 3, (45 - f) / 3) : 0;
    const run = f * TAU / 8;
    const bob = stop ? 0 : Math.abs(Math.sin(run));
    const speck = (lx, ly, a, b) => ((Math.floor(lx * 1.3 + ly * 0.4) * 3 + Math.floor(ly * 1.2) * 5) % 11) < 4 ? b : a;
    const leg = (hx, a, t) => part(() => {
      const rx = hx + Math.cos(a) * 9, ry = 55 + Math.min(0, Math.sin(a)) * 7 + Math.max(0, Math.sin(a));
      const fx = rx * (1 - sk) + (hx + 5) * sk, fy = ry * (1 - sk) + 56 * sk;
      const kx = (hx + fx) / 2 - 4, ky = (42 + fy) / 2;
      seg(hx, 40, kx, ky, 2, 1.3, t);
      seg(kx, ky, fx, fy, 1.2, 1, t);
      seg(fx, fy, fx + 4, fy + 1, 0.9, 0.8, t);
      seg(fx, fy, fx - 3, fy + 1, 0.9, 0.7, t);
    }, 1.5);
    leg(28, run + Math.PI, 0.25);
    xf(0, 0, 0, 0, bob);
    const ta = -0.5 - sk * 0.85 + (stop ? 0 : Math.sin(run) * 0.04);
    const tx = 24 - Math.cos(ta) * 23, ty = 35 + Math.sin(ta) * 25;
    part(() => {
      seg(26, 36, tx, ty, 4, 2.6, (lx, ly, x, y, u, q) => u > 0.9 ? 1 : Math.abs(q) < 0.14 ? 0 : Math.floor(u * 11 + Math.abs(q)) % 3 === 0 ? 0.92 : 0.12);
      seg(24, 39, tx + 4, ty + 5, 2.5, 1.2, (lx, ly, x, y, u) => Math.floor(u * 8) % 3 === 0 ? 0.8 : 0.2);
    }, 2.5);
    xf(0);
    leg(34, run, 0.6);
    xf(0, 0, 0, 0, bob);
    part(() => {
      seg(38, 33, 46, 22, 6, 4.5, (lx, ly) => lx > 43 ? speck(lx, ly, 1, 0.45) : speck(lx, ly, 0.85, 0.15));
    });
    part(() => {
      ell(32, 36, 14, 9.5, [0.6, 1]);
      shape(18, 26, 46, 36, (lx, ly) => speck(lx, ly, 0.3, 0.9), true);
      shape(18, 36, 46, 39, (lx, ly) => speck(lx, ly, 0.9, 0.2), true);
      ell(32, 36, 14, 9.5, (lx, ly) => ly > 40.5 ? 1 : null);
    }, 2.5);
    part(() => {
      poly([[22, 32], [35, 30], [41, 35], [33, 41], [18, 41], [24, 37]], (lx, ly) => speck(lx, ly, ly < 36 ? 0.25 : 0.1, 1));
      line([[24, 37], [34, 36]], 1.6, 1, true);
    });
    part(() => {
      for (let i = 0; i < 4; i++) {
        const w = stop ? 0 : Math.sin(run + i) * 0.8;
        seg(47 - i, 17, 46 - i * 3.6 + w, 7 + i * 1.6 - sk * 2, 2.2, 0.8, i % 2 ? 0.45 : 0.05);
      }
    });
    part(() => {
      ell(48, 20, 7, 6, [0.65, 1]);
      shape(40, 14, 56, 18, (lx, ly) => speck(lx, ly, 0.1, 0.8), true);
    });
    part(() => {
      poly([[53, 18], [64, 22], [63, 24], [53, 23]], (lx, ly) => ly < 21 ? 0.5 : 0.15);
      line([[54, 21], [63, 22.6]], 1.2, 0, true);
    });
    part(() => {
      seg(47, 22, 42, 21, 1.4, 1, 0.45);
      seg(43, 21, 40, 20, 1, 0.8, 0.15);
      ell(50, 19, 2.6, 2.6, 1);
      ring(50, 19, 2.8, 2.8, 0.6, 0);
      ell(50.5, 19, 1.5, 1.7, 0);
      dot(50.2, 18.3, 1, 1);
    }, 1.5);
    xf(0);
    if (!stop) {
      for (let i = 0; i < 4; i++) {
        const t = ((f + i * 2) % 8) / 8;
        const y = 45 + i * 4;
        line([[14 - t * 9, y], [19 - t * 9 - i % 2 * 2, y]], 2, 0);
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const t = (f - 32) / 13;
        const r = 2.6 - t * 1.6;
        part(() => ell(42 + i * 5 + t * 3, 59 - t * (3 + i % 2 * 4), r, r, [0.6, 1]), 1.5);
      }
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
return roadrunner_mono;
},
function(){
const tearoff_calendar_mono = (() => {
  // 日めくり暦 1bit 12fps 48コマ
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

  const SC = 0.91, VX = 0, VY = -0.5;
  function scene(f) {
    part(() => {
      rrect(13, 7, 42, 56, 3, (lx, ly) => lx < 16 ? 0.55 : lx > 51 || ly > 60 ? 0.08 : 0.28);
      rect(16, 10, 36, 1, 1);
    }, 2.5);
    part(() => { ring(34, 7, 6, 4.5, 2, 0.85); }, 1.5);
    part(() => { rect(17, 23, 34, 36, (lx, ly) => (Math.floor(ly * 1.3) % 2 < 1 ? 0.3 : 1)); });
    const mark = (ox, oy, kind, sx) => {
      if (kind) {
        ell(34 + ox, 36 + oy, 8 * sx, 8, 0.12);
        ell(37.5 + ox, 33 + oy, 6.5 * sx, 6.5, 1);
      } else {
        for (let i = 0; i < 8; i++) {
          const a = i * TAU / 8;
          seg(34 + ox + Math.cos(a) * 9 * sx, 37 + oy + Math.sin(a) * 9, 34 + ox + Math.cos(a) * 11.5 * sx, 37 + oy + Math.sin(a) * 11.5, 1, 0.6, 0);
        }
        ell(34 + ox, 37 + oy, 7.5 * sx, 7.5, 0);
        ell(34 + ox, 37 + oy, 6 * sx, 6, [0.25, 1]);
      }
      for (let i = -2; i <= 2; i++) rect(33 + ox + i * 5 * sx, 49.5 + oy, 2.6, 2.6, i === 2 ? 0 : 0.45);
    };
    part(() => {
      rect(16, 22, 36, 31, 1);
      mark(0, 0, 1, 1);
    });
    const tearing = f >= 4 && f < 12;
    if (f < 40) {
      part(() => {
        let ox = 0, oy = 0, a = 0, w = 1;
        if (f >= 12) {
          const u = (f - 12) / 28;
          ox = Math.sin(u * 9) * 8 + u * 3; oy = u * 9; a = Math.sin(u * 9 + 1) * 0.35 * Math.min(1, u * 4);
          w = 1 - 0.18 * Math.abs(Math.sin(u * 7));
        } else if (tearing) {
          a = (f - 4) * 0.025; oy = (f - 4) * 0.3;
        }
        const cx = 34 + ox, cy = 38 + oy;
        xf(a, cx, cy);
        const lf = cx - 18 * w, rt = cx + 18 * w, top = cy - 16;
        shape(lf, top - 2, rt, cy + 16, (lx, ly) => {
          const jag = f >= 7 ? Math.abs(((lx % 3.4) + 3.4) % 3.4 - 1.7) - 0.8 : 0;
          if (ly < top + jag) return null;
          return lx > rt - 3 ? 0.7 : ly > cy + 13 ? 0.7 : 1;
        });
        mark(ox, oy + 1, 0, w);
        xf(0);
      }, 2.5);
    } else {
      part(() => {
        const h = (f - 39) / 8 * 31;
        rect(16, 22, 36, h, (lx, ly) => ly > 22 + h - 3 ? 0.6 : 1);
        if (h > 29) mark(0, 0, 0, 1);
      });
    }
    part(() => {
      rrect(14, 14, 40, 10, 2, (lx, ly) => ly < 17 ? 0.95 : ly > 20 ? 0.4 : 0.7);
      for (let x = 20; x <= 48; x += 7) {
        rect(x, 17, 3.2, 3.2, 0.1);
        dot(x + 0.8, 17.6, 1, 1);
      }
    }, 2.5);
    if (f >= 7 && f < 15) {
      sparkle(9, 26, f < 11 ? 2 : 1);
      sparkle(59, 24, f < 11 ? 1 : 2);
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
return tearoff_calendar_mono;
},
function(){
const hypno_spiral_mono = (() => {
  // 催眠うずまき 1bit 12fps 48コマ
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

  const SC = 0.91, VX = 0, VY = 0;
  function scene(f) {
    const ph = f / N;
    part(() => {
      shape(6, 6, 62, 62, (lx, ly) => {
        const dx = lx - 34, dy = ly - 34, r = Math.sqrt(dx * dx + dy * dy);
        if (r > 28) return null;
        if (r > 25.6) return lx + ly < 60 ? 0.85 : 0.3;
        if (r > 24.9) return 0;
        let v = Math.atan2(dy, dx) / Math.PI + Math.sqrt(r) * 0.82 + ph * 4;
        v = ((v % 2) + 2) % 2;
        const arm = v < 1 ? 0 : 1, u = v - arm;
        if (r < 4) return 0;
        const edge = Math.sin(u * Math.PI);
        if (arm) return r < 9 ? 0.55 : clamp(0.45 + edge * 0.75);
        return r < 9 ? 0 : clamp(edge * 0.55 - 0.3);
      });
      ell(34, 34, 2.8, 2.8, 1);
    }, 2.5);
    for (let i = 0; i < 4; i++) {
      const a = ph * TAU + i * TAU / 4 + 0.3;
      const x = 34 + Math.cos(a) * 27, y = 34 + Math.sin(a) * 27;
      part(() => {
        const p = [];
        for (let k = 0; k < 10; k++) {
          const q = -Math.PI / 2 + k * Math.PI / 5 + ph * TAU * 2, d = k & 1 ? 2.4 : 5.4;
          p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
        }
        poly(p, 1);
        dot(x, y, 1.5, 0);
      }, 2.5);
    }
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const a = i * TAU / 6 + ph * TAU * 2 + t * 2, rr = 24 - t * 20;
      if (t < 0.85) {
        if (t < 0.35) sparkle(34 + Math.cos(a) * rr, 34 + Math.sin(a) * rr, 1.3);
        else grain(34 + Math.cos(a) * rr, 34 + Math.sin(a) * rr, 1.4, 1);
      }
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
return hypno_spiral_mono;
}
]);
