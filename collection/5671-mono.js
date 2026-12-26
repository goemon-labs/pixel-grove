window.pixelBatch("5671-mono",[
function(){
const submarine_porthole_mono = (() => {
  // 潜水艦の丸窓 1bit 12fps 48コマ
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
    part(() => {
      rrect(5, 4, 58, 59, 4, (lx, ly) => (lx < 8 || ly < 7) ? 0.65 : (lx > 59 || ly > 59) ? 0.05 : 0.27);
      line([[8, 50], [60, 50]], 2, 0);
      line([[8, 51], [60, 51]], 1, 1);
      for (let i = 0; i < 7; i++) for (const y of [8, 46]) { dot(10 + i * 8.1, y + 0.7, 2, 0); dot(9.6 + i * 8.1, y + 0.3, 1.2, 1); }
      for (const y of [17, 27, 37]) for (const x of [8.5, 59]) { dot(x + 0.4, y + 0.4, 2, 0); dot(x, y, 1.2, 1); }
    }, 2.5);
    part(() => {
      ell(34, 27, 23, 22, [0.1, 1.15]);
      ring(34, 27, 19.6, 19, 1, 0);
    }, 2.5);
    part(() => {
      ell(34, 27, 18, 17.5, (lx, ly) => clamp(0.82 - (ly - 10) * 0.022));
      for (const x of [22, 36]) poly([[x, 10], [x + 4, 10], [x - 3, 32], [x - 7, 32]], (lx, ly) => clamp(1.02 - (ly - 10) * 0.02), true);
      shape(16, 36, 52, 45, (lx, ly) => {
        const top = 39 + Math.sin(lx * 0.45) * 2;
        return ly < top ? null : ly < top + 1.2 ? 1 : (Math.floor(lx * 1.5) % 3 ? 0 : 0.35);
      }, true);
      const fish = (x, y, t, k) => {
        const tw = Math.sin(ph * 4 + k);
        poly([[x - 4, y], [x - 8.5, y - 3.2 + tw], [x - 8.5, y + 3.2 + tw]], 0, true);
        ell(x, y, 5.6, 3.6, 0, true);
        ell(x, y, 4.6, 2.6, t, true);
        poly([[x - 4.5, y], [x - 7.5, y - 1.8 + tw], [x - 7.5, y + 1.8 + tw]], t, true);
        dot(x + 2.4, y - 0.6, 1.5, t > 0.5 ? 0 : 1, true);
      };
      const swim = (off, y, t, k) => {
        const x = ((f + off) % 48) / 48 * 54 + 8;
        fish(x, y + Math.sin(ph * 2 + k), t, k);
      };
      swim(14, 18, 1, 0);
      swim(27, 24, 1, 2);
      swim(1, 29, 1, 4);
      swim(20, 21, 0, 1);
      swim(34, 33, 0, 3);
      for (let i = 0; i < 7; i++) {
        const t = ((f + i * 7) % 24) / 24;
        const x = 21 + i * 4.5 + Math.sin(t * 6 + i) * 1.5, y = 43 - t * 32;
        const r = i % 3 ? 1 : 1.6;
        ell(x, y, r + 0.5, r + 0.5, 0, true);
        ell(x, y, r - 0.1, r - 0.1, 1, true);
      }
      line([[20.5, 18], [23, 14.5], [27.5, 12.5]], 2.5, 1, true);
    }, 2.5);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.39;
      const x = 34 + Math.cos(a) * 20.8, y = 27 + Math.sin(a) * 20;
      part(() => { ell(x, y, 1.8, 1.8, [0.3, 1.2]); }, 1.5);
    }
    for (let i = 0; i < 2; i++) {
      const cx = 13 + i * 12;
      part(() => {
        ell(cx, 56, 4.8, 4.8, [0.15, 0.8]);
        ell(cx, 56, 3.5, 3.5, 1);
        const a = -1.57 + Math.sin(ph * (i + 1) + i * 2) * 1.1;
        line([[cx, 56], [cx + Math.cos(a) * 3, 56 + Math.sin(a) * 3]], 2, 0);
        dot(cx, 56, 1.5, 0);
      }, 2.5);
    }
    part(() => {
      rrect(35, 53, 24, 7, 2, 0);
      const on = Math.floor(f / 6) % 4;
      for (let i = 0; i < 4; i++) {
        const lit = i === on || i === (on + 2) % 4;
        ell(38.6 + i * 5.4, 56.5, 2, 2, lit ? 1 : 0.25);
      }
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
return submarine_porthole_mono;
},
function(){
const yardang_field_mono = (() => {
  // ヤルダン群 1bit 12fps 48コマ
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
    const rock = (x, y, w, h) => {
      part(() => {
        ell(x + 2, y + 1.5, w + 4, 3.6, (lx, ly, X, Y) => (X * 5 + Y * 11 + X * Y) % 17 < 2 ? 0 : 0.75);
      }, 1.5);
      part(() => {
        const ridge = [[x - w * 1.02, y - h * 0.5], [x - w * 0.82, y - h], [x - w * 0.45, y - h * 0.74], [x - w * 0.12, y - h * 0.9], [x + w * 0.28, y - h * 0.48], [x + w * 0.6, y - h * 0.46], [x + w * 1.2, y + 1]];
        const strata = (a, b) => (lx, ly) => Math.floor((ly + Math.sin((lx + x) * 0.5) * 0.7) / 2.4) % 2 ? a : b;
        poly([[x - w * 0.8, y + 1]].concat(ridge), strata(0.55, 0.78));
        const mid = [[x - w * 0.8, y - h * 0.62], [x - w * 0.45, y - h * 0.45], [x - w * 0.1, y - h * 0.58], [x + w * 0.3, y - h * 0.22], [x + w * 0.65, y - h * 0.24], [x + w * 1.15, y + 1]];
        poly(ridge.concat(mid.slice().reverse()), strata(0.82, 1));
        poly([[x - w * 0.8, y + 1], [x - w * 1.02, y - h * 0.5], [x - w * 0.82, y - h], [x - w * 0.55, y - h * 0.5], [x - w * 0.42, y + 1]], strata(0.1, 0.3));
        poly([[x - w * 0.5, y + 1], [x - w * 0.3, y - h * 0.22], [x + w * 0.3, y - h * 0.14], [x + w * 1.15, y + 1]], 0.38, true);
        line(ridge, 1.2, 1, true);
        line([[x - w * 0.12, y - h * 0.58], [x - w * 0.02, y - h * 0.25], [x - w * 0.14, y + 1]], 1.6, 0, true);
        line([[x + w * 0.34, y - h * 0.22], [x + w * 0.46, y + 1]], 1.2, 0, true);
      }, 2.5);
    };
    rock(19, 23, 10, 11);
    rock(46, 27, 11, 10);
    rock(30, 42, 17, 15);
    rock(17, 57, 9, 9);
    rock(44, 57, 13, 13);
    for (let i = 0; i < 9; i++) {
      const u = ((f * 2 + i * 32) % 96) / 96;
      const at = 10 + (i * 11) % 48;
      const x = 4 + u * 49, len = 8 + i % 3 * 2;
      const pts = [];
      for (let k = 0; k <= 5; k++) {
        const xx = x + len * k / 5;
        pts.push([xx, at + Math.sin(xx * 0.22 + i) * 2.2]);
      }
      line(pts, 2, 0);
      grain(x + len + 3, at + 2 + (i % 3), 1.2, 0);
      grain(x - 2, at - 2 + (i % 2), 0.8, 0);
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
return yardang_field_mono;
},
function(){
const mani_wheel_mono = (() => {
  // マニ車 1bit 12fps 48コマ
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

  const SC = 0.93, VX = 1, VY = 0;
  function scene(f) {
    const ph = f * TAU / N;
    const a = ph * 2;
    const cx = 31;
    const bx = cx + Math.cos(a) * 25, by = 34 + Math.sin(a) * 7;
    const weight = () => {
      for (let i = 1; i <= 8; i++) {
        const u = i / 9, lag = a - (1 - u) * 0.35;
        const x = cx + Math.cos(lag) * (16 + 9 * u), y = 27 + u * 7 + Math.sin(lag) * (4 + 3 * u);
        part(() => ell(x, y, 1.3, 1.3, i % 2 ? 1 : 0.4), 1.5);
      }
      part(() => {
        ell(bx, by + 1, 4, 4, [0.1, 1]);
        dot(bx - 1.2, by - 0.2, 1.5, 1);
      }, 2.5);
    };
    if (Math.sin(a) < 0) weight();
    part(() => {
      seg(cx, 43, cx, 62, 3, 2.8, (lx) => lx < cx - 1 ? 0.95 : lx < cx + 1.5 ? 0.55 : 0.2);
      ell(cx, 62, 4, 2.5, [0.2, 1]);
      ell(cx, 46, 5, 2.5, [0.2, 1]);
      for (const y of [52, 55]) line([[cx - 2.6, y], [cx + 2.6, y]], 2, 0, true);
    }, 2.5);
    const body = lx => {
      const u = (lx - cx) / 16.5;
      return clamp(0.85 - u * u * 0.55 - u * 0.3 + (Math.abs(u + 0.55) < 0.1 ? 0.3 : 0));
    };
    part(() => {
      rect(cx - 16, 18, 33, 23, body);
      ell(cx, 40, 16.5, 4.5, 0.4);
    }, 2.5);
    const roll = f * (TAU / 48);
    for (let i = 0; i < 14; i++) {
      const t = i * TAU / 14 + roll * 2;
      if (Math.cos(t) < 0.12) continue;
      const x = cx + Math.sin(t) * 15.5, c = Math.cos(t);
      const dip = c * 2.5;
      for (const y of [21, 38]) {
        ell(x, y + dip, Math.max(0.8, 2 * c), 2, 0);
        ell(x, y + dip, Math.max(0.4, 1.3 * c), 1.3, 1);
      }
      line([[x, 26 + dip], [x, 33 + dip]], c > 0.6 ? 2 : 1, 0);
      line([[x - 2 * c, 29.5 + dip], [x + 2 * c, 29.5 + dip]], 2, 0);
      dot(x, 29.5 + dip, 1, 1);
    }
    for (const y of [24, 35]) {
      const p = [];
      for (let k = -8; k <= 8; k++) p.push([cx + k * 2, y + Math.sqrt(1 - k * k / 70) * 2.5]);
      line(p, 2, 0, true);
    }
    part(() => {
      ell(cx, 18, 18.5, 5.5, [0.25, 1]);
      ring(cx, 18, 16, 4.4, 0.8, 0);
    }, 2.5);
    part(() => { ell(cx, 14.5, 11, 4.5, [0.25, 1.1]); }, 2.5);
    part(() => {
      ell(cx, 10, 4, 4, [0, 0.75]);
      dot(cx - 1.3, 8.8, 1.2, 1);
      seg(cx, 7, cx, 4, 1.6, 0.6, 1);
    }, 2.5);
    if (Math.sin(a) >= 0) weight();
    for (let i = 0; i < 7; i++) {
      const t = ((f + i * 7) % 24) / 24;
      const ang = i * 2.4 + 0.4;
      const x = cx + 2 + Math.cos(ang) * (19 + t * 8), y = 28 + Math.sin(ang) * (17 + t * 8);
      if (t < 0.25 || t > 0.75) grain(x, y, 1.2, 0);
      else sparkle(x, y, t > 0.4 && t < 0.6 ? 1.6 : 1);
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
return mani_wheel_mono;
},
function(){
const bullroarer_mono = (() => {
  // うなり板 1bit 12fps 48コマ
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

  const SC = 0.92, VX = 0, VY = -0.5;
  function scene(f) {
    const ph = f * TAU / N;
    const a = ph * 2;
    const px0 = 34 + Math.cos(a) * 20, py0 = 23 + Math.sin(a) * 9;
    const depth = Math.sin(a);
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const rx = 12 + t * 18, ry = 7 + t * 10;
      shape(34 - rx, 23 - ry, 34 + rx, 23 + ry, (lx, ly) => {
        const d = Math.hypot((lx - 34) / rx, (ly - 23) / ry);
        if (d > 1 || d < 1 - 1.15 / ry) return null;
        const q = Math.atan2(ly - 23, lx - 34) + t * 3 + i;
        if (Math.sin(q * 2) < -0.6) return null;
        return t > 0.7 && Math.sin(q * 14) < 0 ? null : 0;
      });
    }
    const hx = 34 + Math.cos(a) * 3.5, hy = 44 + Math.sin(a) * 1.5;
    const board = () => {
      const dir = Math.atan2(py0 - hy, px0 - hx);
      const scale = 1 + depth * 0.18;
      const w = (2 + 5 * Math.abs(Math.cos(ph * 6))) * scale;
      const flip = Math.cos(ph * 6) < 0;
      const L = 12 * scale;
      const c = Math.cos(dir), s = Math.sin(dir);
      const P = (d, o) => [px0 + c * d - s * o, py0 + s * d + c * o];
      line([[hx, hy], P(-L + 1, 0)], 3.6, 0);
      line([[hx, hy], P(-L + 1, 0)], 1.4, 1);
      part(() => {
        const pts = [P(-L, 0), P(-L * 0.55, -w * 0.85), P(0, -w), P(L * 0.55, -w * 0.75), P(L, 0), P(L * 0.55, w * 0.75), P(0, w), P(-L * 0.55, w * 0.85)];
        poly(pts, (lx, ly) => {
          const o = -(lx - px0) * s + (ly - py0) * c;
          if (flip) return o < -w * 0.35 ? 0.55 : o < w * 0.4 ? 0.3 : 0.1;
          return o < -w * 0.35 ? 1 : o < w * 0.4 ? 0.75 : 0.45;
        });
        for (const d of [-0.5, 0, 0.5]) line([P(d * L, -w * 0.55), P(d * L + 2.5, 0), P(d * L, w * 0.55)], 1.8, flip ? 1 : 0, true);
        const hole = P(-L + 3, 0);
        dot(hole[0], hole[1], 2, 0);
      }, 2.5);
    };
    if (depth < 0) board();
    part(() => { seg(34, 60, 34, 55, 5.5, 5, [0.5, 1.05]); }, 2.5);
    part(() => {
      rrect(27, 55, 15, 5, 1, (lx, ly) => ly < 57 ? 0.35 : 0.12);
      for (let x = 29; x < 41; x += 4) dot(x, 57, 1.5, 1);
    });
    part(() => { ell(hx, hy + 7, 7.5, 6.5, [0.55, 1.1]); }, 2.5);
    for (let i = 0; i < 3; i++) {
      part(() => { seg(hx + 1, hy + 5 + i * 3, hx + 8, hy + 5 + i * 3, 1.7, 1.6, [0.7, 1.1]); }, 1.5);
    }
    part(() => { seg(hx - 6, hy + 8, hx - 1, hy + 1, 2.6, 2, [0.65, 1.1]); }, 1.5);
    part(() => { ell(hx, hy + 0.5, 1.9, 1.9, [0.3, 1.1]); }, 1.5);
    if (depth >= 0) board();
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
return bullroarer_mono;
},
function(){
const compass_strip_mono = (() => {
  // 画面上の方位帯 1bit 12fps 48コマ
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
    const scroll = f * 2;
    const at = b => ((b - scroll) % 96 + 96) % 96 - 14;
    const goal = at(48);
    const hit = Math.abs(goal - 34) < 9;
    part(() => {
      rrect(5, 29, 59, 19, 4, (lx, ly) => ly < 31 ? 1 : ly > 45 ? 0.3 : 0.7);
    }, 2.5);
    part(() => {
      rrect(8, 32, 53, 13, 1, (lx) => (lx < 13 || lx > 55) ? 0 : 0.06);
      rect(14, 34, 41, 9, (lx, ly) => ly < 35 ? 0 : 0.2);
      for (let i = 0; i < 16; i++) {
        const x = at(i * 6);
        if (x < 9 || x > 59) continue;
        const big = i % 4 === 0;
        line([[x, big ? 35 : 38], [x, big ? 43 : 42]], big ? 2 : 1, 1, true);
      }
      const marks = [[2, 0], [30, 1], [66, 2]];
      for (const m of marks) {
        const x = at(m[0]);
        if (x < 12 || x > 56) continue;
        poly([[x, 32.6], [x + 5.2, 39], [x, 45.4], [x - 5.2, 39]], 0);
        poly([[x, 34], [x + 4, 39], [x, 44], [x - 4, 39]], [1, 0.55, 1][m[1]]);
        if (m[1] === 0) poly([[x, 36.5], [x + 2, 39], [x, 41.5], [x - 2, 39]], 0.35);
        if (m[1] === 2) dot(x, 39, 2.5, 0);
      }
    }, 1.5);
    for (const x of [6, 62]) {
      part(() => {
        ell(x, 38.5, 3, 9.5, [0.15, 1.1]);
        ell(x, 38.5, 1.3, 2.6, 0);
      }, 2.5);
    }
    part(() => {
      poly([[28, 50], [40.5, 50], [34.2, 42]], (lx) => lx < 34 ? 1 : (hit ? 0.85 : 0.45));
      rrect(30, 50, 9, 6, 2, hit ? 1 : 0.6);
      rect(33, 52, 3, 2, hit ? 0 : 0.2);
    }, 2.5);
    if (goal >= 9 && goal <= 49) {
      const gx = goal, lift = hit ? 2 : 0;
      part(() => {
        seg(gx, 14 - lift, gx, 33, 1, 1, 0.85);
        ell(gx, 13 - lift, 1.8, 1.8, [0.3, 1.1]);
        const w = Math.sin(f * TAU / 8);
        poly([[gx + 1, 15 - lift], [gx + 7, 16 - lift + w], [gx + 13, 15 - lift + w], [gx + 11, 19 - lift + w], [gx + 13, 24 - lift + w], [gx + 7, 23 - lift + w], [gx + 1, 24 - lift]], (lx, ly) => ly < 18 - lift ? 0.55 : ly < 21 - lift ? 0.3 : 0.12);
        ell(gx + 6, 20 - lift, 2.2, 2.2, 1);
      }, 2.5);
    }
    if (hit) {
      const r = f % 4 < 2 ? 1 : 0;
      sparkle(18, 20, 1.6 + r);
      sparkle(52, 14, 2.6 - r);
      sparkle(22, 55, 1);
      sparkle(48, 56, 1.8);
      for (const s of [-1, 1]) line([[34 + s * 8, 27], [34 + s * 13, 22]], 2.5, 0);
    } else {
      part(() => { poly([[31, 23], [38, 23], [34.5, 27]], 1); }, 2.5);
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
return compass_strip_mono;
},
function(){
const crested_helm_mono = (() => {
  // 赤い飾り毛の古代兜　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 馬毛飾り
    const top = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, a = PI * (1.13 - u * 1.02);
      const w = sin(ph * 2 - u * 7) * (0.5 + u * 1.6);
      top.push([36 + cos(a) * 25 + (u > 0.7 ? w : 0), 37 - sin(a) * 30 + (u <= 0.7 ? w : 0) + (i % 2) * 1.6]);
    }
    const t = sin(ph * 2 - 2) * 2;
    part(() => poly(top.concat([[63 + t, 46], [65 + t, 58], [61 + t, 52], [58 + t, 56], [55, 42], [50, 28], [40, 21], [30, 21], [20, 27], [15, 34]]), (x, y) => {
      const r = hypot((x - 36) / 25, (y - 37) / 30);
      const s = mod(atan2(y - 37, x - 36) * 22 + sin(ph * 2 - x * 0.2) * 1.3 + r * 3, 3);
      const v = r > 0.9 ? 0.55 : r > 0.72 ? 0.38 : 0.2;
      return s < 0.8 ? 0 : s > 2.35 ? v + 0.35 : v;
    }), 2);
    stamp("helm", () => {
      part(() => chain([[19, 31], [27, 24], [36, 22], [46, 24], [53, 32]], 2.2, 2.2, [0.35, 1]));
      part(() => poly([[46, 42], [54, 44], [60, 58], [54, 60], [43, 55]], [0.2, 0.75]), 2);
      // 鉢
      part(() => {
        ell(36, 41, 19, 17, [0.12, 1]);
        poly([[17, 40], [55, 40], [52, 54], [40, 57], [32, 52], [17, 50]], (x, y) => clamp(1.05 - (x - 17) / 40 - (y - 40) / 50, 0.15, 0.95));
      });
      part(() => poly([[17, 43], [26, 41], [30, 45], [27, 49], [28, 66], [22, 66], [18, 52]], (x, y) => (y > 58 && x > 24 ? 0.2 : 0)), 1);
      part(() => poly([[15, 40], [20, 40], [20, 53], [17, 55], [15, 50]], [0.6, 1]), 2);
      part(() => poly([[29, 43], [42, 45], [43, 56], [36, 65], [26, 66], [26, 56], [30, 50]], [0.3, 1]), 2);
      part(() => chain([[16, 40], [28, 37], [44, 39], [55, 43]], 1.6, 1.6, [0.6, 1]), 2);
      path([[30, 47], [40, 48], [41, 55], [35, 63], [28, 63]], 1, 1);
      for (const q of [[22, 38.4], [33, 37.6], [45, 39.6], [38, 49], [38, 59], [30, 62], [50, 50], [53, 55]]) { fill(q[0], q[1], 1.2, 1); fill(q[0] - 0.3, q[1] - 0.3, 0.55, 2); }
    });
    // 光の走り
    const s = f % 24;
    if (s < 12) {
      const x = 20 + s * 3;
      beam([[x, 27 + abs(x - 36) * 0.25], [x - 3.6, 34 + abs(x - 36) * 0.25]], 2);
    } else if (s < 17) glint(28, 30, 9 - abs(s - 14) * 2.5);
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crested_helm_mono;
},
function(){
const frilled_shark_mono = (() => {
  // 深海の古代鮫ラブカ　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const wav = (x) => sin(ph * 2 - x * 0.19) * (1.5 + max(0, x - 28) * 0.17);
    const open = 3.5 + 3 * (0.5 + 0.5 * sin(ph));
    const sp = [];
    for (let x = 24; x <= 62; x += 2) sp.push([x, 33 + wav(x) + (x - 24) * 0.04]);
    const e = sp[sp.length - 1], by = wav(20);
    part(() => {
      poly([[44, 35 + wav(44)], [52, 45 + wav(50)], [61, 43 + wav(58)], [68, e[1] + 2], [e[0], e[1]]], 0.2);
      poly([[46, 31 + wav(46)], [52, 26 + wav(52)], [57, 31 + wav(56)]], 0.35);
      poly([[33, 39 + wav(33)], [36, 48 + wav(36)], [42, 48 + wav(40)], [42, 39 + wav(42)]], 0.22);
    });
    part(() => chain(sp, 7.5, 1.8, (x, y) => {
      const d = y - (33 + wav(x) + (x - 24) * 0.04), w = 7.5 - (x - 24) * 0.15;
      if (d > w * 0.45) return 0.85;
      if (d < -w * 0.62) return 0.72;
      return rnd(x * 1.1, (y - wav(x)) * 1.1) > 0.86 ? 0 : 0.34 - d / w * 0.25;
    }));
    // 口の中と下あご
    part(() => poly([[7, 35 + by], [27, 37 + by], [24, 40 + by], [8, 38 + by + open]], (x, y) => (y > 38 + by + open * 0.45 ? 0.25 : 0)), 1);
    part(() => poly([[8, 38 + by + open], [20, 40 + by + open * 0.5], [29, 37 + by], [30, 43 + by], [20, 45 + by + open * 0.6], [11, 43 + by + open]], [0.45, 0.95]));
    // 頭
    part(() => {
      poly([[5, 33 + by], [8, 28 + by], [16, 24 + by], [28, 24 + by], [31, 32 + by], [27, 37 + by], [7, 36 + by]], (x, y) => clamp(0.95 - (y - by - 24) / 17, 0.15, 0.9));
      ell(21, 31 + by, 9, 7, [0.15, 0.8]);
    });
    // 三又の歯
    for (let i = 0; i < 6; i++) {
      const x = 8 + i * 3, uy = 36.6 + by, ly = 38 + by + open * (1 - i / 6.5);
      part(() => poly([[x - 0.9, uy - 0.6], [x + 1.9, uy - 0.6], [x + 0.6, uy + 2.6]], 1), 1);
      part(() => poly([[x, ly + 0.6], [x + 2.8, ly + 0.6], [x + 1.4, ly - 2.4]], 1), 1);
    }
    part(() => ell(15, 29.5 + by, 3.2, 2.8, 1), 2);
    fill(14.6, 29.8 + by, 1.6, 1); fill(14, 29 + by, 0.6, 2);
    fill(8, 31 + by, 0.6, 1);
    // ひだ状のえら
    for (let k = 0; k < 4; k++) {
      const x = 26 + k * 3.5, p = sin(ph * 3 - k), y = 33 + wav(x);
      const pts = [];
      for (let j = -7 + k; j <= 9 - k; j += 2) pts.push([x + (mod(j + 20, 4) < 2 ? 1 : -0.4) + p * (j > 0 ? 1 : 0), y + j]);
      part(() => chain(pts, 1.2, 1.2, (x, y) => (mod(y * 1.3, 2) < 1.1 ? 1 : 0.55)), 1);
    }
    const b = f % 24;
    bead(5, 26 - b * 0.5, 1.2);
    if (b < 14) bead(9, 20 - b * 0.6, 1.8);
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return frilled_shark_mono;
},
function(){
const bone_marrow_mono = (() => {
  // 骨の断面と骨髄　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    still("bone", () => {
      part(() => {
        ell(12, 41, 8, 8, [0.55, 1]); ell(12, 56, 8, 8, [0.5, 1]);
        ell(60, 41, 8, 8, [0.55, 1]); ell(60, 56, 8, 8, [0.45, 1]);
        poly([[12, 37], [24, 41], [48, 41], [60, 37], [62, 60], [48, 56], [24, 56], [12, 60]], (x, y) => (y < 46 ? 1 : y > 54 ? 0.6 : 0.85));
      });
      // 網目の骨
      part(() => {
        ell(14, 48.5, 9, 10, 1); ell(58, 48.5, 9, 10, 1);
        box(16, 44, 41, 10, 1);
      }, 1);
      for (let y = 40; y < 59; y += 3.4) for (let x = 7; x < 66; x += 4) {
        const xx = x + (mod(floor(y / 3.4), 2) * 2) + (rnd(x, y) - 0.5);
        if (hypot((xx - 14) / 7.6, (y - 48.5) / 8.8) < 1 || hypot((xx - 58) / 7.6, (y - 48.5) / 8.8) < 1 || (xx > 18 && xx < 54 && y > 44 && y < 54)) ell(xx, y, 1.5 + rnd(y, x) * 0.6, 1.2, 0.12);
      }
      part(() => ell(36, 49, 18.5, 5.8, (x, y) => (rnd(x * 1.3, y * 1.3) > 0.8 ? 0.8 : 0.22)));
    });
    for (let i = 0; i < 9; i++) {
      const x = 22 + i * 3.5, y = 48 + ((i * 7) % 4) + sin(ph * 2 + i);
      fill(x + sin(ph + i), y, (i + floor(f / 4)) % 3 === 0 ? 1.1 : 0.7, 2);
    }
    // 生まれる血球
    const cells = [[36, 16, 8, 0, 1], [28, 8, 20, 8, 0], [45, 12, 16, 16, 0], [33, 30, 30, 24, 1], [22, 22, 30, 32, 0], [50, 22, 24, 40, 1]];
    for (const c of cells) {
      const t = mod(f + c[3], 48) / 48;
      const x = 36 + (c[0] - 36) * min(1, t * 1.6) + sin(t * 9 + c[3]) * 1.5;
      const y = 47 - t * 36;
      const r = t < 0.2 ? 1.5 + t * 12 : t > 0.88 ? 2.4 : 4;
      if (c[4]) {
        part(() => ell(x, y, r, r, [0.7, 1]));
        if (r > 3) { fill(x - 0.6, y + 0.4, 1.3, 1); fill(x + 1.4, y - 0.4, 1, 1); }
      } else {
        part(() => ell(x, y, r + 0.8, r * 0.85, [0, 0.55]));
        if (r > 3) { part(() => ell(x, y, 2.2, 1.5, 0), 0); pen(x - 2, y + 1.3, x + 2, y + 1.3, 1, 2); }
      }
      if (t < 0.12) { ink([[x - 5, y - 3], [x - 3.6, y - 2]], 1); ink([[x + 5, y - 3], [x + 3.6, y - 2]], 1); ink([[x, y - 6], [x, y - 4]], 1); }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bone_marrow_mono;
},
function(){
const red_light_game_mono = (() => {
  // だるまさんがころんだ　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const turned = f >= 26 && f < 44;
    part(() => ell(36, 64, 31, 3.5, (x, y) => (rnd(x * 1.4, y * 1.4) > 0.72 ? 0.2 : 0.75)));
    part(() => poly([[9, 20], [18, 20], [19, 56], [24, 65], [15, 63], [5, 65], [9, 56]], (x, y) => {
      const g = mod(x * 1.5 + sin(y * 0.22) * 1.2, 4);
      return g < 1 ? 0 : x < 12.5 ? 0.7 : 0.35;
    }));
    part(() => ell(14, 50, 1.6, 3, 0), 0);
    for (const q of [[14, 14, 10, 9], [24, 19, 8, 6], [9, 22, 6, 5]]) part(() => ell(q[0], q[1], q[2], q[3], (x, y, u, v) => {
      const leaf = mod(x + floor(y / 2.4) * 1.7 + sin(ph * 2 + y) * 0.5, 3.6) < 1.6 && mod(y, 2.4) < 1.3;
      const l = 0.5 - 0.3 * u - 0.45 * v;
      return leaf ? l + 0.3 : l - 0.22;
    }));
    // 鬼の子
    part(() => { cap(24, 52, 23, 63, 2.3, 2, 0.25); cap(28, 52, 29, 63, 2.3, 2, 0.25); });
    part(() => { ell(22, 64, 3, 1.8, 0); ell(30, 64, 3, 1.8, 0); }, 1);
    part(() => poly([[22, 39], [29, 38], [32, 53], [21, 53]], [0.3, 0.7]), 2, 1);
    pen(22, 49, 31, 49, 2, 1);
    if (!turned) {
      part(() => ell(24, 33, 7, 7, (x, y, u, v) => (hypot(u + 0.3, v + 0.45) < 0.35 ? 0.65 : 0)), 2, 1);
      part(() => { chain([[27, 41], [24, 44], [19, 36]], 2, 1.8, [0.4, 0.8]); ell(19, 34, 2.2, 2.2, 1); });
      if (f % 8 < 4) { ink([[32, 25], [34, 22]], 2); ink([[34, 29], [37, 28]], 2); }
    } else {
      part(() => ell(26, 32, 7.5, 7.5, [0.85, 1]), 2, 1);
      part(() => poly([[18, 33], [19, 26], [25, 23], [32, 26], [34, 30], [28, 28], [23, 30], [21, 37]], 0), 1);
      fill(27.4, 32.4, 1.1, 1); fill(31.4, 32.4, 1.1, 1); fill(27, 32, 0.4, 2); fill(31, 32, 0.4, 2);
      part(() => ell(29.8, 36.4, 1.4, 1.6, 0), 0);
      part(() => { chain([[27, 41], [30, 47]], 2, 1.8, [0.4, 0.8]); ell(31, 49, 2.2, 2.2, 1); });
      const b = f < 29 ? 1.2 : 0;
      part(() => { poly([[39, 12 - b], [44, 12 - b], [42.5, 22 - b], [40.5, 22 - b]], 1); ell(41.5, 26 - b, 2, 2, 1); });
    }
    // 忍び足の子
    const step = f < 26 ? sin(f * TAU / 13) : 0;
    const x = f < 26 ? 58 - f * 0.35 : f < 44 ? 49 : 49 + (f - 43) * 1.8;
    const bob = f < 26 ? abs(step) * 1.5 : 0;
    part(() => {
      if (turned) {
        cap(x, 52, x - 1, 63, 2.3, 2, 0); ell(x - 2, 64, 3, 1.8, 0.5);
        chain([[x + 2, 51], [x + 9, 50], [x + 9, 57]], 2.3, 2, 0); ell(x + 9, 59, 2.4, 2, 0.5);
      } else {
        const s = step * 5;
        chain([[x, 51], [x - 2 - s, 56], [x - 1 - s, 63 - max(0, s) * 0.8]], 2.3, 2, 0);
        chain([[x + 1, 51], [x + 1 + s * 0.6, 57], [x + 3 + s, 63 - max(0, -s) * 0.8]], 2.3, 2, 0);
        ell(x - 2 - s, 64 - max(0, s) * 0.8, 3, 1.7, 0.5); ell(x + 2 + s, 64 - max(0, -s) * 0.8, 3, 1.7, 0.5);
      }
    }, 2, 1);
    const lean = turned ? 0 : -2;
    part(() => poly([[x - 4.5 + lean, 39 - bob], [x + 4.5 + lean, 39 - bob], [x + 4.5, 53 - bob], [x - 4.5, 53 - bob]], (i, j) => (mod(j - bob, 4) < 1.4 ? 0.4 : 1)));
    part(() => {
      if (turned) {
        chain([[x - 3, 42], [x - 9, 38], [x - 13, 33]], 1.9, 1.5, 0.95); ell(x - 13, 32, 2, 2, 0.9);
        chain([[x + 3, 42], [x + 9, 43], [x + 13, 39]], 1.9, 1.5, 0.95); ell(x + 13, 38, 2, 2, 0.9);
      } else {
        chain([[x - 2, 42 - bob], [x - 7, 45 - bob], [x - 9, 41 - bob]], 1.9, 1.5, 0.95); ell(x - 9, 40 - bob, 2, 2, 0.9);
      }
    });
    const hx = x + lean, hy = 32 - bob;
    part(() => ell(hx, hy, 7, 7, [0.85, 1]));
    part(() => poly([[hx - 7, hy], [hx - 6, hy - 6], [hx, hy - 8], [hx + 6, hy - 6], [hx + 8, hy], [hx + 7, hy + 4], [hx + 3, hy - 2], [hx - 2, hy - 3]], (i, j) => (j < hy - 5 && i < hx + 2 ? 0.45 : 0)), 1);
    fill(hx - 3.8, hy + 0.8, 1, 1); fill(hx + 0.4, hy + 0.8, 1, 1);
    if (turned) {
      pen(hx - 3, hy + 4.4, hx - 0.5, hy + 4.4, 2, 1);
      part(() => { ell(hx + 10.5, hy - 1.5, 1.5, 1.8, 1); poly([[hx + 9.4, hy - 2.2], [hx + 11, hy - 5], [hx + 11.8, hy - 2]], 1); }, 1);
    } else pen(hx - 3, hy + 4, hx - 1.5, hy + 4, 1, 1);
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return red_light_game_mono;
},
function(){
const kneeling_chair_mono = (() => {
  // ひざ掛けバランスチェア　1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  let K = S / 76, OF = 2;
  // 中心を保ったまま全体の大きさを調整
  const zoom = (z) => { K = S / 76 * z; OF = 38 / z - 36; };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;
  // 0:透明 1:黒 2:白
  const buf = new Uint8Array(S * S), lay = new Uint8Array(S * S);
  let tgt = buf, lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const D = (v) => (v + OF) * K;
  const mod = (a, b) => ((a % b) + b) % b;
  function rnd(x, y) {
    let h = Math.imul(floor(x), 374761393) + Math.imul(floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    tgt[y * S + x] = c;
    if (tgt === lay) {
      if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
    }
  }
  // 設計座標の範囲を画素ごとに塗る。fn は濃度(0黒〜1白)か null を返す
  function raster(x0, y0, x1, y1, fn) {
    const ax = max(1, floor(D(x0))), bx = min(S - 2, ceil(D(x1)));
    const ay = max(1, floor(D(y0))), by = min(S - 2, ceil(D(y1)));
    for (let y = ay; y <= by; y++) {
      const Y = (y + 0.5) / K - OF;
      for (let x = ax; x <= bx; x++) {
        const t = fn((x + 0.5) / K - OF, Y);
        if (t !== null) set(x, y, t > THR[((y & 3) << 2) | (x & 3)] ? 2 : 1);
      }
    }
  }
  // tn: 数値=均一 / [暗,明]=立体陰影 / 関数=任意
  function ell(cx, cy, rx, ry, tn, ang = 0) {
    const c = cos(ang), s = sin(ang), R = ang ? max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    raster(cx - ex, cy - ey, cx + ex, cy + ey, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, u, v);
      const l = -0.5 * dx / rx - 0.62 * dy / ry + 0.6 * sqrt(1 - d);
      return tn[0] + (tn[1] - tn[0]) * clamp((l + 0.45) / 1.35, 0, 1);
    });
  }
  function poly(p, tn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    raster(x0, y0, x1, y1, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
      }
      if (!hit) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y);
      const l = 1 - ((x - x0) / (x1 - x0 || 1) * 0.5 + (y - y0) / (y1 - y0 || 1) * 0.5);
      return tn[0] + (tn[1] - tn[0]) * clamp(l * 1.4 - 0.2, 0, 1);
    });
  }
  const box = (x, y, w, h, tn) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tn);
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, tn) {
    const R = max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(min(x0, x1) - R, min(y0, y1) - R, max(x0, x1) + R, max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      if (typeof tn === "number") return tn;
      if (typeof tn === "function") return tn(x, y, t);
      return tn[0] + (tn[1] - tn[0]) * clamp(0.5 + (-0.6 * ex - 0.8 * ey) / (r || 1) * 0.75, 0, 1);
    });
  }
  function chain(p, r0, r1, tn) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tn);
  }
  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 1) o.push(i, j);
      discs[r] = o;
    }
    return discs[r];
  }
  // 部品: まわりに太さ w 画素の黒い主線を付けて重ねる。gap は主線の外の白い縁
  function part(fn, w = 2, gap = 0) {
    lx0 = ly0 = S; lx1 = ly1 = 0;
    tgt = lay; fn(); tgt = buf;
    if (lx1 < lx0) return;
    const ring = (r, c, over) => {
      const off = disc(r);
      for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (!lay[i] || (lay[i - 1] && lay[i + 1] && lay[i - S] && lay[i + S])) continue;
        const inner = x > 5 && y > 5 && x < S - 6 && y < S - 6;
        for (let n = 0; n < off.length; n += 2) {
          const X = x + off[n], Y = y + off[n + 1];
          if (!inner && (X < 1 || Y < 1 || X > S - 2 || Y > S - 2)) continue;
          const o = Y * S + X;
          if (!lay[o] && (!over || buf[o])) buf[o] = c;
        }
      }
    };
    if (gap) ring(w + gap, 2, true);
    if (w) ring(w, 1, false);
    for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) {
      const i = y * S + x;
      if (lay[i]) { buf[i] = lay[i]; lay[i] = 0; }
    }
  }
  // 動かない部分は一度だけ描いて再利用
  const memo = {};
  function still(id, fn) {
    if (!memo[id]) { fn(); memo[id] = buf.slice(); } else buf.set(memo[id]);
  }
  // 別の下敷きに一度だけ描いた部品を重ねる
  function stamp(id, fn) {
    if (!memo[id]) { const keep = buf.slice(); buf.fill(0); fn(); memo[id] = buf.slice(); buf.set(keep); }
    const m = memo[id];
    for (let i = 0; i < m.length; i++) if (m[i]) buf[i] = m[i];
  }
  function blot(x, y, w, c) {
    const a = w >> 1;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x - a + i, y - a + j, c);
  }
  // 設計座標の直線。w は画素幅
  function pen(x0, y0, x1, y1, w = 1, c = 1) {
    const ax = D(x0), ay = D(y0), bx = D(x1), by = D(y1);
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let i = 0; i <= n; i++) blot(floor(ax + (bx - ax) * i / n), floor(ay + (by - ay) * i / n), w, c);
  }
  function path(p, w, c) {
    for (let i = 0; i < p.length - 1; i++) pen(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  function arcPts(cx, cy, r, a0, a1, ry = r) {
    const n = max(3, ceil(abs(a1 - a0) * r));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + cos(a) * r, cy + sin(a) * ry]);
    }
    return p;
  }
  // 白縁つき黒線(効果線) と 黒縁つき白線(光)
  const ink = (p, w = 2) => { path(p, w + 2, 2); path(p, w, 1); };
  const beam = (p, w = 2) => { path(p, w + 2, 1); path(p, w, 2); };
  function glint(x, y, r) {
    if (r < 1) return;
    const X = floor(D(x)), Y = floor(D(y)), n = round(r);
    for (let pass = 0; pass < 2; pass++) for (let i = -n; i <= n; i++) {
      const w = abs(i) <= n / 3 ? 2 : 1;
      if (!pass) { blot(X + i, Y, w + 2, 1); blot(X, Y + i, w + 2, 1); }
      else { blot(X + i, Y, w, 2); blot(X, Y + i, w, 2); }
    }
  }
  // 小さな白点と黒点
  const bead = (x, y, r, t = 1, w = 1) => part(() => ell(x, y, r, r, t), w);
  const fill = (x, y, r, c) => {
    const X = D(x), Y = D(y), R = r * K;
    for (let j = floor(Y - R); j <= Y + R; j++) for (let i = floor(X - R); i <= X + R; i++) {
      if ((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2 <= R * R) set(i, j, c);
    }
  };
  function flush() {
    for (let i = 0; i < buf.length; i++) px32[i] = buf[i] === 1 ? BLACK : buf[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const a = 0.13 * sin(ph);
    const T = (x, y) => {
      const dx = x - 36, dy = y - 20;
      return [36 + (dx * cos(a) - dy * sin(a)) * 0.95, 21 + (dx * sin(a) + dy * cos(a)) * 0.95];
    };
    const P = (p) => p.map((q) => T(q[0], q[1]));
    const wood = (x, y) => (mod(x * 0.5 + y * 1.7 + sin(x * 0.4), 3.2) < 0.9 ? 0.2 : 0.8);
    const draw = (ox, oy, far) => {
      const tn = far ? 0.3 : wood;
      part(() => {
        const run = [];
        for (let x = 11; x <= 61.5; x += 4.2) run.push(T(x + ox, 63 + oy - ((x - 36) / 27) ** 2 * 9));
        chain(run, 2.4, 2.4, tn);
      }, 2, far ? 0 : 1);
      part(() => chain(P([[18 + ox, 58 + oy], [27 + ox, 52 + oy], [45 + ox, 33 + oy], [49 + ox, 26 + oy]]), 2.3, 2.3, tn), 2, far ? 0 : 1);
      part(() => chain(P([[50 + ox, 59 + oy], [44 + ox, 48 + oy], [34 + ox, 45 + oy]]), 2.3, 2.3, tn), 2, far ? 0 : 1);
    };
    draw(5, -5, true);
    part(() => chain(P([[20, 56], [27, 50]]), 1.6, 1.6, 0.25));
    part(() => { chain(P([[50, 24], [57, 18]]), 1.9, 1.9, 0.55); chain(P([[34, 46], [41, 40]]), 1.9, 1.9, 0.3); });
    draw(0, 0, false);
    // 座面
    const cloth = (base) => (x, y) => base + (mod(floor(x * 1.4) + floor(y * 1.4), 3) === 0 ? -0.18 : 0);
    part(() => poly(P([[34, 27], [44, 31], [44, 36], [34, 32]]), 0.3));
    part(() => poly(P([[44, 31], [63, 22], [63, 27], [44, 36]]), 0.12));
    part(() => poly(P([[34, 27], [53, 18], [63, 22], [44, 31]]), cloth(0.72)));
    part(() => poly(P([[11, 46], [25, 52], [25, 58], [11, 52]]), 0.3));
    part(() => poly(P([[25, 52], [35, 47], [35, 53], [25, 58]]), 0.12));
    part(() => poly(P([[11, 46], [21, 41], [35, 47], [25, 52]]), cloth(0.72)));
    path(P([[36, 27], [53, 19.4], [60, 22]]), 1, 2);
    path(P([[13, 46], [21, 42.4], [32, 47]]), 1, 2);
    for (const q of [[45, 34], [27, 52], [44, 48]]) { const p = T(q[0], q[1]); bead(p[0], p[1], 1.2, 1); }
    if (abs(a) > 0.09) {
      const s = a > 0 ? 1 : -1;
      for (let k = 0; k < 2; k++) ink(arcPts(36 + s * 20, 58 - k * 4, 9 + k * 2, s > 0 ? -0.4 : PI - 0.1, s > 0 ? 0.1 : PI + 0.4), 1);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kneeling_chair_mono;
}
]);
