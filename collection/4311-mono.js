window.pixelBatch("4311-mono",[
function(){
const musk_ox_mono = (() => {
  // ジャコウウシ
  const G = 76, OX = 4, OY = 0;
  const S = 156, K = 148 / G, PAD = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  let L = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, behind = false, free = false;
  const SX = x => (x + OX + 0.5) * K + PAD;
  const SY = y => (y + OY + 0.5) * K + PAD;

  function put(sx, sy, b, on) {
    if (sx < 3 || sy < 3 || sx > S - 4 || sy > S - 4) return;
    const k = sy * S + sx;
    if (on && !L[k]) return;
    if (behind && L[k]) return;
    L[k] = b > BAYER[(sy & 3) * 4 + (sx & 3)] ? 2 : 1;
    if (L === layer) {
      if (sx < bx0) bx0 = sx;
      if (sx > bx1) bx1 = sx;
      if (sy < by0) by0 = sy;
      if (sy > by1) by1 = sy;
    }
  }
  // 明るさ: 0 が黒、1 が白。関数なら模様や陰影を返し、負の値は塗らない
  function area(x0, y0, x1, y1, test, on) {
    const a = Math.floor(SX(x0)), b = Math.ceil(SX(x1)), c = Math.floor(SY(y0)), d = Math.ceil(SY(y1));
    for (let sy = c; sy <= d; sy++) {
      const y = (sy + 0.5 - PAD) / K - OY - 0.5;
      for (let sx = a; sx <= b; sx++) {
        const v = test((sx + 0.5 - PAD) / K - OX - 0.5, y, sx, sy);
        if (v >= 0) put(sx, sy, v, on);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, on) {
    const fn = typeof fill === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny >= 1) return -1;
      return fn ? fill(x, y, sx, sy, nx, ny) : fill;
    }, on);
  }
  function poly(p, fill, on) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const fn = typeof fill === "function";
    area(a, b, c, d, (x, y, sx, sy) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return -1;
      return fn ? fill(x, y, sx, sy, 0, 0) : fill;
    }, on);
  }
  function seg(x0, y0, x1, y1, r0, r1, fill, on) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const fn = typeof fill === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, sx, sy) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return -1;
      return fn ? fill(x, y, sx, sy, px / r, py / r) : fill;
    }, on);
  }
  function rect(x, y, w, h, fill, on) {
    const fn = typeof fill === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py, sx, sy) => {
      if (px < x - 0.5 || py < y - 0.5 || px >= x + w - 0.5 || py >= y + h - 0.5) return -1;
      return fn ? fill(px, py, sx, sy, 0, 0) : fill;
    }, on);
  }
  // 太さ w（画面ピクセル）の線
  function line(x0, y0, x1, y1, v, w, on) {
    const ax = SX(x0), ay = SY(y0), dx = SX(x1) - ax, dy = SY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - w / 2), py = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) put(px + m, py + j, v, on);
    }
  }
  function path(p, v, w, on) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w, on);
  }
  function dot(x, y, v, w, on) { line(x, y, x, y, v, w || 2, on); }
  function sph(base, amp) {
    return (x, y, sx, sy, nx, ny) => base + amp * (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) - 0.35);
  }
  function cyl(x0, x1, base, amp) {
    return x => base + amp * (Math.cos(((x - x0) / (x1 - x0) - 0.33) * 2.6) - 0.35);
  }
  // 下の絵との境目に太い輪郭を引きながら重ねる
  function part(draw) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    L = layer; draw(); L = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (!layer[k] || (layer[k - 1] && layer[k + 1] && layer[k - S] && layer[k + S])) continue;
        for (let i = 0; i < RING.length; i++) {
          const n = k + RING[i];
          if (!layer[n] && (main[n] || free)) main[n] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (layer[k]) { main[k] = layer[k]; layer[k] = 0; }
      }
    }
  }
  function silhouette() {
    for (let k = 2 * S; k < S * S - 2 * S; k++) {
      const c = main[k];
      if (!c || c === 3 || (main[k - 1] && main[k + 1] && main[k - S] && main[k + S])) continue;
      for (let i = 0; i < RING.length; i++) if (!main[k + RING[i]]) main[k + RING[i]] = 3;
    }
  }
  function puff(cx, cy, r) {
    part(() => ell(cx, cy, r, r, (x, y, sx, sy, nx, ny) => (nx + ny > 0.55 ? 0.6 : 1)));
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1.2 + Math.sin(t * Math.PI) * 1.6);
  }
  function spark(x, y, r) {
    part(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

function scene(f) {
  const wind = k => 1.6 * wob(f, 3, k);
  // 脚
  for (const [x, v] of [[25, 0.8], [34, 0.55], [48, 0.8], [56, 0.55]]) {
    part(() => rect(x, 50, 5, 11, cyl(x, x + 4, v, 0.35)));
    part(() => rect(x - 1, 60, 6, 3, 0.1));
  }
  // 胴と長い毛
  part(() => {
    ell(40, 32, 23, 19, 0.2);
    ell(31, 26, 14, 15, 0.25);
    for (let x = 19; x <= 61; x += 3) {
      const len = 52 + ((x * 7) % 5);
      seg(x + 1, 34, x + wind(x * 0.2), len, 2.6, 0.7, x % 2 ? 0.2 : 0.05);
    }
    for (let x = 21; x <= 60; x += 4) {
      path([[x + 1, 34 + (x % 3)], [x, 43], [x - 1 + wind(x * 0.2), 49 + (x % 4)]], 1, 1, true);
    }
    ell(46, 22, 12, 6, 0.55, true);
    for (let k = 0; k < 22; k++) {
      const x = 22 + (k * 13) % 37, y = 17 + (k * 7) % 18;
      line(x, y, x + 2, y + 3, k % 2 ? 0 : 1, 1, true);
    }
  });
  part(() => seg(61, 29, 63 + wind(2) * 0.5, 42, 2.4, 0.8, 0.25));
  const nod = wob(f, 1);
  // 頭
  part(() => {
    ell(19, 32 + nod, 11, 13, 0.18);
    for (let x = 11; x <= 27; x += 3) {
      seg(x, 38 + nod, x + wind(x) * 0.6, 50 + nod + (x % 4), 2, 0.6, 0.05);
      line(x + 1, 40 + nod, x + 1 + wind(x) * 0.6, 48 + nod, 1, 1, true);
    }
  });
  part(() => {
    ell(17, 39 + nod, 6.5, 6.5, 0.55);
    ell(17, 42 + nod, 5.5, 3.5, 0.85);
    dot(14.5, 42 + nod, 0, 3); dot(19.5, 42 + nod, 0, 3);
    line(14, 45 + nod, 20, 45 + nod, 0, 1);
  });
  for (const ex of [12.5, 21.5]) {
    part(() => { ell(ex, 32 + nod, 2.3, 2.1, 1); ell(ex, 32.3 + nod, 1.4, 1.4, 0); dot(ex - 0.4, 31.6 + nod, 1, 1); });
  }
  // 曲がった角
  for (const dir of [-1, 1]) {
    part(() => {
      const X = v => 17 + dir * v;
      seg(X(1), 22 + nod, X(9), 26 + nod, 3.8, 3.2, 1);
      seg(X(9), 26 + nod, X(12), 34 + nod, 3.2, 2.2, 1);
      seg(X(12), 34 + nod, X(14), 34 + nod, 2.2, 1.6, 1);
      seg(X(14), 34 + nod, X(14), 27 + nod, 1.6, 0.6, 1);
      line(X(3), 20 + nod, X(3), 26 + nod, 0.3, 1, true); line(X(6), 21 + nod, X(5), 28 + nod, 0.3, 1, true);
      path([[X(2), 25 + nod], [X(9), 29 + nod], [X(11), 35 + nod]], 0.5, 2, true);
    });
  }
  part(() => { ell(17, 22 + nod, 4.5, 3.6, 0.8); line(17, 19 + nod, 17, 25 + nod, 0, 1); });
}
function top(f) {
  const nod = wob(f, 1), t = f % 24;
  if (t < 16) {
    puff(11 - t * 0.35, 48 + nod + t * 0.35, 2.2 + t * 0.14);
    if (t > 5) puff(12 - (t - 6) * 0.4, 44 + nod, 2);
  }
}

  return function(frame = 0) {
    main.fill(0);
    L = main;
    behind = false;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f);
    silhouette();
    free = true;
    top(f);
    for (let k = 0; k < S * S; k++) out[k] = main[k] === 0 ? 0 : main[k] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return musk_ox_mono;
},
function(){
const japanese_pika_mono = (() => {
  // エゾナキウサギ
  const G = 74, OX = 4, OY = 4;
  const S = 156, K = 148 / G, PAD = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  let L = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, behind = false, free = false;
  const SX = x => (x + OX + 0.5) * K + PAD;
  const SY = y => (y + OY + 0.5) * K + PAD;

  function put(sx, sy, b, on) {
    if (sx < 3 || sy < 3 || sx > S - 4 || sy > S - 4) return;
    const k = sy * S + sx;
    if (on && !L[k]) return;
    if (behind && L[k]) return;
    L[k] = b > BAYER[(sy & 3) * 4 + (sx & 3)] ? 2 : 1;
    if (L === layer) {
      if (sx < bx0) bx0 = sx;
      if (sx > bx1) bx1 = sx;
      if (sy < by0) by0 = sy;
      if (sy > by1) by1 = sy;
    }
  }
  // 明るさ: 0 が黒、1 が白。関数なら模様や陰影を返し、負の値は塗らない
  function area(x0, y0, x1, y1, test, on) {
    const a = Math.floor(SX(x0)), b = Math.ceil(SX(x1)), c = Math.floor(SY(y0)), d = Math.ceil(SY(y1));
    for (let sy = c; sy <= d; sy++) {
      const y = (sy + 0.5 - PAD) / K - OY - 0.5;
      for (let sx = a; sx <= b; sx++) {
        const v = test((sx + 0.5 - PAD) / K - OX - 0.5, y, sx, sy);
        if (v >= 0) put(sx, sy, v, on);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, on) {
    const fn = typeof fill === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny >= 1) return -1;
      return fn ? fill(x, y, sx, sy, nx, ny) : fill;
    }, on);
  }
  function poly(p, fill, on) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const fn = typeof fill === "function";
    area(a, b, c, d, (x, y, sx, sy) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return -1;
      return fn ? fill(x, y, sx, sy, 0, 0) : fill;
    }, on);
  }
  function seg(x0, y0, x1, y1, r0, r1, fill, on) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const fn = typeof fill === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, sx, sy) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return -1;
      return fn ? fill(x, y, sx, sy, px / r, py / r) : fill;
    }, on);
  }
  function rect(x, y, w, h, fill, on) {
    const fn = typeof fill === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py, sx, sy) => {
      if (px < x - 0.5 || py < y - 0.5 || px >= x + w - 0.5 || py >= y + h - 0.5) return -1;
      return fn ? fill(px, py, sx, sy, 0, 0) : fill;
    }, on);
  }
  // 太さ w（画面ピクセル）の線
  function line(x0, y0, x1, y1, v, w, on) {
    const ax = SX(x0), ay = SY(y0), dx = SX(x1) - ax, dy = SY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - w / 2), py = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) put(px + m, py + j, v, on);
    }
  }
  function path(p, v, w, on) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w, on);
  }
  function dot(x, y, v, w, on) { line(x, y, x, y, v, w || 2, on); }
  function sph(base, amp) {
    return (x, y, sx, sy, nx, ny) => base + amp * (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) - 0.35);
  }
  function cyl(x0, x1, base, amp) {
    return x => base + amp * (Math.cos(((x - x0) / (x1 - x0) - 0.33) * 2.6) - 0.35);
  }
  // 下の絵との境目に太い輪郭を引きながら重ねる
  function part(draw) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    L = layer; draw(); L = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (!layer[k] || (layer[k - 1] && layer[k + 1] && layer[k - S] && layer[k + S])) continue;
        for (let i = 0; i < RING.length; i++) {
          const n = k + RING[i];
          if (!layer[n] && (main[n] || free)) main[n] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (layer[k]) { main[k] = layer[k]; layer[k] = 0; }
      }
    }
  }
  function silhouette() {
    for (let k = 2 * S; k < S * S - 2 * S; k++) {
      const c = main[k];
      if (!c || c === 3 || (main[k - 1] && main[k + 1] && main[k - S] && main[k + S])) continue;
      for (let i = 0; i < RING.length; i++) if (!main[k + RING[i]]) main[k + RING[i]] = 3;
    }
  }
  function puff(cx, cy, r) {
    part(() => ell(cx, cy, r, r, (x, y, sx, sy, nx, ny) => (nx + ny > 0.55 ? 0.6 : 1)));
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1.2 + Math.sin(t * Math.PI) * 1.6);
  }
  function spark(x, y, r) {
    part(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

function scene(f) {
  // 岩
  part(() => {
    poly([[4, 56], [9, 48], [20, 45], [40, 46], [55, 44], [63, 52], [61, 62], [8, 63]], 0.45);
    poly([[9, 48], [20, 45], [40, 46], [55, 44], [58, 49], [38, 52], [18, 51]], 0.85);
    poly([[44, 52], [63, 52], [61, 62], [40, 63]], 0.2);
    path([[18, 51], [24, 62]], 0, 2, true); path([[38, 52], [44, 63]], 0, 2, true); line(24, 57, 32, 56, 0, 1, true);
    for (const [x, y] of [[8, 55], [11, 58], [53, 45], [56, 47], [30, 60], [50, 57]]) {
      ell(x, y, 3, 2, (a, b, sx, sy) => ((sx + sy) % 3 === 0 ? 1 : 0), true);
    }
  });
  const t = f % 24;
  const Y0 = t < 12 ? -5 * Math.sin(t / 12 * Math.PI) : 0;
  const call = t >= 2 && t < 11;
  part(() => {
    ell(41, 36 + Y0, 18, 14, sph(0.42, 0.55));
    ell(36, 42 + Y0, 11, 8, 0.8, true);
    for (let k = 0; k < 24; k++) {
      const x = 32 + (k * 7) % 24, y = 25 + (k * 5) % 18 + Y0;
      line(x, y, x + 1.5, y + 1.5, k % 2 ? 0 : 1, 1, true);
    }
  });
  part(() => ell(50, 46 + Y0, 8, 4, 0.45));
  part(() => ell(56, 47 + Y0, 3, 2, 0.9));
  // 耳
  for (const [x, y] of [[17, 14], [35, 13]]) {
    part(() => {
      ell(x, y + Y0, 7, 7, 0.35);
      ell(x, y + Y0, 5.2, 5.2, 1, true);
      ell(x, y + 1 + Y0, 3.6, 3.6, 0.3);
    });
  }
  part(() => {
    ell(26, 27 + Y0, 15, 13, sph(0.65, 0.5));
    ell(22, 34 + Y0, 9, 6, 1, true);
    for (const [a, b] of [[24, 17], [28, 18], [32, 19], [36, 24], [38, 28]]) line(a, b + Y0, a + 1.5, b + 2 + Y0, 0, 1, true);
  });
  for (const x of [18, 32]) {
    if (call) path([[x - 2.5, 25 + Y0], [x, 22.5 + Y0], [x + 2.5, 25 + Y0]], 0, 3);
    else part(() => { ell(x, 24 + Y0, 3, 3.4, 0); dot(x - 0.8, 22.8 + Y0, 1, 3); });
  }
  for (const x of [13.5, 36.5]) ell(x, 31 + Y0, 2.4, 1.6, 0.45);
  ell(25, 29.6 + Y0, 2.2, 1.3, 0); line(25, 30 + Y0, 25, 32 + Y0, 0, 1);
  if (call) {
    part(() => { ell(25, 36 + Y0, 4, 4.5, 0); ell(25, 38 + Y0, 2.6, 2, 0.65); dot(24, 33 + Y0, 1, 2); dot(26, 33 + Y0, 1, 2); });
  } else {
    path([[21.5, 33 + Y0], [23.3, 34 + Y0], [25, 32 + Y0], [26.7, 34 + Y0], [28.5, 33 + Y0]], 0, 2);
  }
  for (const [a, b, c, d] of [[14, 31, 5, 29], [14, 33, 6, 35], [36, 33, 44, 36]]) line(a, b + Y0, c, d + Y0, 0, 1);
  for (const x of [22, 36]) part(() => { ell(x, 46 + Y0, 4, 3, 0.85); line(x - 1, 46 + Y0, x - 1, 49 + Y0, 0, 1, true); line(x + 1, 46 + Y0, x + 1, 49 + Y0, 0, 1, true); });
}
function top(f) {
  const t = f % 24;
  const Y0 = t < 12 ? -5 * Math.sin(t / 12 * Math.PI) : 0;
  if (t >= 2 && t < 11) {
    const r = t % 4 < 2 ? 0 : 1;
    for (const [a, b, c, d] of [[8, 19, 3, 15], [8, 25, 1, 25], [11, 13, 8, 7]]) part(() => seg(a - r, b + Y0, c - r, d + Y0, 0.9, 1.2, 1));
    part(() => { ell(50, 14, 2.8, 2.3, 1); seg(52.5, 14, 52.5, 5, 0.9, 0.9, 1); seg(52.5, 5, 58, 9, 1.1, 0.8, 1); });
  }
}

  return function(frame = 0) {
    main.fill(0);
    L = main;
    behind = false;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f);
    silhouette();
    free = true;
    top(f);
    for (let k = 0; k < S * S; k++) out[k] = main[k] === 0 ? 0 : main[k] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_pika_mono;
},
function(){
const horned_frog_mono = (() => {
  // ベルツノガエル
  const G = 76, OX = 3, OY = 5;
  const S = 156, K = 148 / G, PAD = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  let L = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, behind = false, free = false;
  const SX = x => (x + OX + 0.5) * K + PAD;
  const SY = y => (y + OY + 0.5) * K + PAD;

  function put(sx, sy, b, on) {
    if (sx < 3 || sy < 3 || sx > S - 4 || sy > S - 4) return;
    const k = sy * S + sx;
    if (on && !L[k]) return;
    if (behind && L[k]) return;
    L[k] = b > BAYER[(sy & 3) * 4 + (sx & 3)] ? 2 : 1;
    if (L === layer) {
      if (sx < bx0) bx0 = sx;
      if (sx > bx1) bx1 = sx;
      if (sy < by0) by0 = sy;
      if (sy > by1) by1 = sy;
    }
  }
  // 明るさ: 0 が黒、1 が白。関数なら模様や陰影を返し、負の値は塗らない
  function area(x0, y0, x1, y1, test, on) {
    const a = Math.floor(SX(x0)), b = Math.ceil(SX(x1)), c = Math.floor(SY(y0)), d = Math.ceil(SY(y1));
    for (let sy = c; sy <= d; sy++) {
      const y = (sy + 0.5 - PAD) / K - OY - 0.5;
      for (let sx = a; sx <= b; sx++) {
        const v = test((sx + 0.5 - PAD) / K - OX - 0.5, y, sx, sy);
        if (v >= 0) put(sx, sy, v, on);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, on) {
    const fn = typeof fill === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny >= 1) return -1;
      return fn ? fill(x, y, sx, sy, nx, ny) : fill;
    }, on);
  }
  function poly(p, fill, on) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const fn = typeof fill === "function";
    area(a, b, c, d, (x, y, sx, sy) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return -1;
      return fn ? fill(x, y, sx, sy, 0, 0) : fill;
    }, on);
  }
  function seg(x0, y0, x1, y1, r0, r1, fill, on) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const fn = typeof fill === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, sx, sy) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return -1;
      return fn ? fill(x, y, sx, sy, px / r, py / r) : fill;
    }, on);
  }
  function rect(x, y, w, h, fill, on) {
    const fn = typeof fill === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py, sx, sy) => {
      if (px < x - 0.5 || py < y - 0.5 || px >= x + w - 0.5 || py >= y + h - 0.5) return -1;
      return fn ? fill(px, py, sx, sy, 0, 0) : fill;
    }, on);
  }
  // 太さ w（画面ピクセル）の線
  function line(x0, y0, x1, y1, v, w, on) {
    const ax = SX(x0), ay = SY(y0), dx = SX(x1) - ax, dy = SY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - w / 2), py = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) put(px + m, py + j, v, on);
    }
  }
  function path(p, v, w, on) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w, on);
  }
  function dot(x, y, v, w, on) { line(x, y, x, y, v, w || 2, on); }
  function sph(base, amp) {
    return (x, y, sx, sy, nx, ny) => base + amp * (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) - 0.35);
  }
  function cyl(x0, x1, base, amp) {
    return x => base + amp * (Math.cos(((x - x0) / (x1 - x0) - 0.33) * 2.6) - 0.35);
  }
  // 下の絵との境目に太い輪郭を引きながら重ねる
  function part(draw) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    L = layer; draw(); L = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (!layer[k] || (layer[k - 1] && layer[k + 1] && layer[k - S] && layer[k + S])) continue;
        for (let i = 0; i < RING.length; i++) {
          const n = k + RING[i];
          if (!layer[n] && (main[n] || free)) main[n] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (layer[k]) { main[k] = layer[k]; layer[k] = 0; }
      }
    }
  }
  function silhouette() {
    for (let k = 2 * S; k < S * S - 2 * S; k++) {
      const c = main[k];
      if (!c || c === 3 || (main[k - 1] && main[k + 1] && main[k - S] && main[k + S])) continue;
      for (let i = 0; i < RING.length; i++) if (!main[k + RING[i]]) main[k + RING[i]] = 3;
    }
  }
  function puff(cx, cy, r) {
    part(() => ell(cx, cy, r, r, (x, y, sx, sy, nx, ny) => (nx + ny > 0.55 ? 0.6 : 1)));
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1.2 + Math.sin(t * Math.PI) * 1.6);
  }
  function spark(x, y, r) {
    part(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

function scene(f) {
  const t = f % 48;
  const open = t >= 20 && t < 36 ? 11 * Math.sin((t - 20) / 16 * Math.PI) : 0;
  const puffT = t < 20 ? 3 * Math.abs(wob(f, 4)) : 0;
  const up = open * 0.5;
  // 後ろ足
  for (const [x, d] of [[11, -1], [57, 1]]) {
    part(() => { ell(x, 52, 8, 8, sph(0.45, 0.5)); ell(x + d * 2, 59, 7, 3, 0.6); ell(x - 2, 50, 2.5, 2, 0.05); ell(x + 2, 54, 1.5, 1.5, 0.05); });
  }
  part(() => ell(34, 41, 27, 19, sph(0.6, 0.55)));
  // 模様（黒斑に白い縁）
  for (const [x, y, rx, ry] of [[34, 27, 4, 8], [13, 36, 6, 4], [55, 36, 6, 4], [24, 32, 4, 3], [45, 31, 4, 4]]) {
    ell(x, y - up, rx + 1.2, ry + 1.2, 1, true);
    ell(x, y - up, rx, ry, 0.12, true);
  }
  for (const [x, y] of [[29, 20], [40, 21], [9, 43], [59, 43], [20, 30], [49, 28], [27, 36], [42, 37]]) dot(x, y - up, 0, 3, true);
  // 角と目
  for (const [cx, d] of [[18, -1], [50, 1]]) {
    part(() => {
      const y = 23 - up;
      poly([[cx - 5, y - 4], [cx + d * 7, y - 16], [cx + 5, y - 4]], 0.2);
      line(cx + d * 6, y - 14, cx - d, y - 6, 1, 2, true);
      ell(cx, y, 9, 8.5, 0.55);
      ell(cx, y, 6, 5.5, 1);
      rect(cx - 3, y - 1, 7, 3, 0); ell(cx, y, 1.8, 3.6, 0);
      dot(cx - 2.5, y - 2.5, 1, 3);
    });
  }
  dot(31, 33 - up, 0, 3); dot(37, 33 - up, 0, 3);
  // のどと腹
  part(() => {
    ell(34, 52, 17 + puffT, 7 + puffT * 0.7, sph(0.95, 0.4));
    for (const [x, y] of [[27, 53], [40, 54], [33, 56], [23, 50], [45, 51], [36, 51]]) dot(x, y, 0.1, 2, true);
  });
  // 大きな口
  if (open > 1) {
    part(() => {
      ell(34, 42, 22, open + 1, 0);
      ell(34, 42 + open * 0.45, 13, Math.max(1, open * 0.5), 0.65);
      line(34, 42 + open * 0.2, 34, 42 + open * 0.8, 0, 1, true);
      for (let x = 16; x <= 52; x += 4) dot(x, 42 - open * Math.sqrt(Math.max(0, 1 - ((x - 34) / 22) ** 2)) + 1, 1, 2, true);
    });
    const p = [];
    for (let x = 12; x <= 56; x += 2) p.push([x, 42 - (open + 1) * Math.sqrt(Math.max(0, 1 - ((x - 34) / 22.5) ** 2)) - 1.5]);
    path(p, 1, 2, true);
  } else {
    const p = [];
    for (let x = 9; x <= 59; x += 2) p.push([x, 45 - ((x - 34) / 25) ** 2 * 7]);
    path(p.map(q => [q[0], q[1] - 1.2]), 1, 2, true);
    path(p, 0, 3);
  }
  // 前足
  for (const x of [17, 51]) {
    part(() => {
      seg(x, 49, x, 59, 4.5, 3.5, 0.55);
      line(x - 2, 51, x - 2, 57, 1, 2, true);
      for (const d of [-4, 0, 4]) ell(x + d, 61, 2.4, 2, 0.75);
      line(x - 2, 60, x - 2, 63, 0, 1, true); line(x + 2, 60, x + 2, 63, 0, 1, true);
    });
  }
}
function top(f) {}

  return function(frame = 0) {
    main.fill(0);
    L = main;
    behind = false;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f);
    silhouette();
    free = true;
    top(f);
    for (let k = 0; k < S * S; k++) out[k] = main[k] === 0 ? 0 : main[k] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return horned_frog_mono;
},
function(){
const blue_footed_booby_mono = (() => {
  // アオアシカツオドリ
  const G = 70, OX = -2, OY = 0;
  const S = 156, K = 148 / G, PAD = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  let L = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, behind = false, free = false;
  const SX = x => (x + OX + 0.5) * K + PAD;
  const SY = y => (y + OY + 0.5) * K + PAD;

  function put(sx, sy, b, on) {
    if (sx < 3 || sy < 3 || sx > S - 4 || sy > S - 4) return;
    const k = sy * S + sx;
    if (on && !L[k]) return;
    if (behind && L[k]) return;
    L[k] = b > BAYER[(sy & 3) * 4 + (sx & 3)] ? 2 : 1;
    if (L === layer) {
      if (sx < bx0) bx0 = sx;
      if (sx > bx1) bx1 = sx;
      if (sy < by0) by0 = sy;
      if (sy > by1) by1 = sy;
    }
  }
  // 明るさ: 0 が黒、1 が白。関数なら模様や陰影を返し、負の値は塗らない
  function area(x0, y0, x1, y1, test, on) {
    const a = Math.floor(SX(x0)), b = Math.ceil(SX(x1)), c = Math.floor(SY(y0)), d = Math.ceil(SY(y1));
    for (let sy = c; sy <= d; sy++) {
      const y = (sy + 0.5 - PAD) / K - OY - 0.5;
      for (let sx = a; sx <= b; sx++) {
        const v = test((sx + 0.5 - PAD) / K - OX - 0.5, y, sx, sy);
        if (v >= 0) put(sx, sy, v, on);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, on) {
    const fn = typeof fill === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny >= 1) return -1;
      return fn ? fill(x, y, sx, sy, nx, ny) : fill;
    }, on);
  }
  function poly(p, fill, on) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const fn = typeof fill === "function";
    area(a, b, c, d, (x, y, sx, sy) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return -1;
      return fn ? fill(x, y, sx, sy, 0, 0) : fill;
    }, on);
  }
  function seg(x0, y0, x1, y1, r0, r1, fill, on) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const fn = typeof fill === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, sx, sy) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return -1;
      return fn ? fill(x, y, sx, sy, px / r, py / r) : fill;
    }, on);
  }
  function rect(x, y, w, h, fill, on) {
    const fn = typeof fill === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py, sx, sy) => {
      if (px < x - 0.5 || py < y - 0.5 || px >= x + w - 0.5 || py >= y + h - 0.5) return -1;
      return fn ? fill(px, py, sx, sy, 0, 0) : fill;
    }, on);
  }
  // 太さ w（画面ピクセル）の線
  function line(x0, y0, x1, y1, v, w, on) {
    const ax = SX(x0), ay = SY(y0), dx = SX(x1) - ax, dy = SY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - w / 2), py = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) put(px + m, py + j, v, on);
    }
  }
  function path(p, v, w, on) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w, on);
  }
  function dot(x, y, v, w, on) { line(x, y, x, y, v, w || 2, on); }
  function sph(base, amp) {
    return (x, y, sx, sy, nx, ny) => base + amp * (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) - 0.35);
  }
  function cyl(x0, x1, base, amp) {
    return x => base + amp * (Math.cos(((x - x0) / (x1 - x0) - 0.33) * 2.6) - 0.35);
  }
  // 下の絵との境目に太い輪郭を引きながら重ねる
  function part(draw) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    L = layer; draw(); L = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (!layer[k] || (layer[k - 1] && layer[k + 1] && layer[k - S] && layer[k + S])) continue;
        for (let i = 0; i < RING.length; i++) {
          const n = k + RING[i];
          if (!layer[n] && (main[n] || free)) main[n] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (layer[k]) { main[k] = layer[k]; layer[k] = 0; }
      }
    }
  }
  function silhouette() {
    for (let k = 2 * S; k < S * S - 2 * S; k++) {
      const c = main[k];
      if (!c || c === 3 || (main[k - 1] && main[k + 1] && main[k - S] && main[k + S])) continue;
      for (let i = 0; i < RING.length; i++) if (!main[k + RING[i]]) main[k + RING[i]] = 3;
    }
  }
  function puff(cx, cy, r) {
    part(() => ell(cx, cy, r, r, (x, y, sx, sy, nx, ny) => (nx + ny > 0.55 ? 0.6 : 1)));
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1.2 + Math.sin(t * Math.PI) * 1.6);
  }
  function spark(x, y, r) {
    part(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

function scene(f) {
  const s = wob(f, 3);
  const lL = Math.max(0, s) * 9, lR = Math.max(0, -s) * 9;
  const sway = s * 1.4;
  part(() => { poly([[40, 36], [63, 49], [58, 50], [55, 47], [54, 51], [38, 45]], 0.25); line(43, 40, 60, 48, 1, 1, true); });
  for (const [x0, lift, d] of [[25, lL, -1], [43, lR, 1]]) {
    part(() => {
      seg(x0, 43, x0 + d * lift * 0.4, 52 - lift * 0.5, 2.2, 1.8, 0.5);
      seg(x0 + d * lift * 0.4, 52 - lift * 0.5, x0 + d, 58 - lift, 1.8, 1.8, 0.5);
    });
    part(() => {
      const y = 57 - lift, cx = x0 + d;
      const tilt = lift > 2 ? 2 : 0;
      // 水色の大足は細かい市松で目立たせる
      poly([[cx - 2, y - 1], [cx + 2, y - 1], [cx + 11, y + 6 - tilt], [cx + 6, y + 4.5], [cx + 3, y + 7.5], [cx, y + 4.5], [cx - 3, y + 7.5], [cx - 6, y + 4.5], [cx - 11, y + 6 - tilt], [cx - 7, y + 2]], (a, b, sx, sy) => (((sx >> 1) + (sy >> 1)) % 2 ? 0.75 : 0.5));
      line(cx - 1, y, cx - 9, y + 5 - tilt * 0.6, 0, 2, true); line(cx, y, cx, y + 4, 0, 2, true); line(cx + 1, y, cx + 9, y + 5 - tilt * 0.6, 0, 2, true);
    });
  }
  part(() => {
    ell(34 + sway, 33, 13, 16, (x, y, sx, sy, nx, ny) => (nx + ny * 0.3 > 0.5 ? 0.75 : 1));
    ell(34 + sway, 24, 8, 10, 1);
  });
  for (const d of [-1, 1]) {
    part(() => {
      const X = v => 34 + sway + d * v;
      const flap = Math.abs(s) * 4;
      poly([[X(9), 23], [X(15), 28], [X(18 + flap), 45 - flap], [X(14 + flap), 43 - flap], [X(12), 48 - flap], [X(10), 36]], 0.18);
      path([[X(10), 24], [X(15), 32], [X(17 + flap), 43 - flap]], 1, 1, true);
      line(X(12), 34, X(13), 45 - flap, 1, 1, true);
      dot(X(12), 28, 1, 3, true); dot(X(13), 31, 1, 2, true); dot(X(11), 33, 1, 2, true);
    });
  }
  const hx = 34 + sway * 2;
  part(() => {
    ell(hx, 14, 9, 9, 1);
    for (let k = 0; k < 16; k++) {
      const x = hx - 6 + (k * 5) % 13, y = 6 + (k * 3) % 9;
      line(x, y, x, y + 2, 0.1, 1, true);
    }
  });
  for (const d of [-1, 1]) {
    part(() => { ell(hx + d * 5, 13, 2.8, 2.8, 1); ell(hx + d * 5, 13.3, 1.3, 1.7, 0); dot(hx + d * 5 - 0.5, 12.3, 1, 1); });
  }
  part(() => {
    poly([[hx - 3, 14], [hx + 3, 14], [hx + 2, 22], [hx, 30], [hx - 2, 22]], 0.25);
    poly([[hx - 3, 14], [hx, 14], [hx, 29], [hx - 2, 22]], 0.6);
    line(hx - 1, 15, hx - 1, 21, 1, 1, true); line(hx + 0.3, 19, hx + 0.3, 28, 0, 1, true);
  });
}
function top(f) {
  if (f % 16 < 8) spark(10, 12, 4);
  else spark(58, 17, 4);
}

  return function(frame = 0) {
    main.fill(0);
    L = main;
    behind = false;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f);
    silhouette();
    free = true;
    top(f);
    for (let k = 0; k < S * S; k++) out[k] = main[k] === 0 ? 0 : main[k] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_footed_booby_mono;
},
function(){
const oriental_stork_mono = (() => {
  // コウノトリ
  const G = 76, OX = 4, OY = 7;
  const S = 156, K = 148 / G, PAD = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  let L = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, behind = false, free = false;
  const SX = x => (x + OX + 0.5) * K + PAD;
  const SY = y => (y + OY + 0.5) * K + PAD;

  function put(sx, sy, b, on) {
    if (sx < 3 || sy < 3 || sx > S - 4 || sy > S - 4) return;
    const k = sy * S + sx;
    if (on && !L[k]) return;
    if (behind && L[k]) return;
    L[k] = b > BAYER[(sy & 3) * 4 + (sx & 3)] ? 2 : 1;
    if (L === layer) {
      if (sx < bx0) bx0 = sx;
      if (sx > bx1) bx1 = sx;
      if (sy < by0) by0 = sy;
      if (sy > by1) by1 = sy;
    }
  }
  // 明るさ: 0 が黒、1 が白。関数なら模様や陰影を返し、負の値は塗らない
  function area(x0, y0, x1, y1, test, on) {
    const a = Math.floor(SX(x0)), b = Math.ceil(SX(x1)), c = Math.floor(SY(y0)), d = Math.ceil(SY(y1));
    for (let sy = c; sy <= d; sy++) {
      const y = (sy + 0.5 - PAD) / K - OY - 0.5;
      for (let sx = a; sx <= b; sx++) {
        const v = test((sx + 0.5 - PAD) / K - OX - 0.5, y, sx, sy);
        if (v >= 0) put(sx, sy, v, on);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, on) {
    const fn = typeof fill === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny >= 1) return -1;
      return fn ? fill(x, y, sx, sy, nx, ny) : fill;
    }, on);
  }
  function poly(p, fill, on) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const fn = typeof fill === "function";
    area(a, b, c, d, (x, y, sx, sy) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return -1;
      return fn ? fill(x, y, sx, sy, 0, 0) : fill;
    }, on);
  }
  function seg(x0, y0, x1, y1, r0, r1, fill, on) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const fn = typeof fill === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, sx, sy) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return -1;
      return fn ? fill(x, y, sx, sy, px / r, py / r) : fill;
    }, on);
  }
  function rect(x, y, w, h, fill, on) {
    const fn = typeof fill === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py, sx, sy) => {
      if (px < x - 0.5 || py < y - 0.5 || px >= x + w - 0.5 || py >= y + h - 0.5) return -1;
      return fn ? fill(px, py, sx, sy, 0, 0) : fill;
    }, on);
  }
  // 太さ w（画面ピクセル）の線
  function line(x0, y0, x1, y1, v, w, on) {
    const ax = SX(x0), ay = SY(y0), dx = SX(x1) - ax, dy = SY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - w / 2), py = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) put(px + m, py + j, v, on);
    }
  }
  function path(p, v, w, on) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w, on);
  }
  function dot(x, y, v, w, on) { line(x, y, x, y, v, w || 2, on); }
  function sph(base, amp) {
    return (x, y, sx, sy, nx, ny) => base + amp * (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) - 0.35);
  }
  function cyl(x0, x1, base, amp) {
    return x => base + amp * (Math.cos(((x - x0) / (x1 - x0) - 0.33) * 2.6) - 0.35);
  }
  // 下の絵との境目に太い輪郭を引きながら重ねる
  function part(draw) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    L = layer; draw(); L = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (!layer[k] || (layer[k - 1] && layer[k + 1] && layer[k - S] && layer[k + S])) continue;
        for (let i = 0; i < RING.length; i++) {
          const n = k + RING[i];
          if (!layer[n] && (main[n] || free)) main[n] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (layer[k]) { main[k] = layer[k]; layer[k] = 0; }
      }
    }
  }
  function silhouette() {
    for (let k = 2 * S; k < S * S - 2 * S; k++) {
      const c = main[k];
      if (!c || c === 3 || (main[k - 1] && main[k + 1] && main[k - S] && main[k + S])) continue;
      for (let i = 0; i < RING.length; i++) if (!main[k + RING[i]]) main[k + RING[i]] = 3;
    }
  }
  function puff(cx, cy, r) {
    part(() => ell(cx, cy, r, r, (x, y, sx, sy, nx, ny) => (nx + ny > 0.55 ? 0.6 : 1)));
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1.2 + Math.sin(t * Math.PI) * 1.6);
  }
  function spark(x, y, r) {
    part(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

const pose = f => {
  const t = f % 48, ease = v => v * v * (3 - 2 * v);
  const bend = t < 10 ? 0 : t < 20 ? ease((t - 10) / 10) : t < 36 ? 1 : t < 46 ? 1 - ease((t - 36) / 10) : 0;
  const clack = (t >= 20 && t < 36 && t % 4 < 2) || (t < 8 && t % 4 < 2);
  const mix = (a, b) => a + (b - a) * bend;
  const hx = mix(21, 33), hy = mix(14, 12), ang = mix(Math.PI * 0.9, -Math.PI * 0.16);
  return { clack, mx: mix(20, 25), my: mix(27, 18), hx, hy, ang, bx: Math.cos(ang), by: Math.sin(ang) };
};
function scene(f) {
  const p = pose(f);
  part(() => ell(34, 56, 27, 7, 0.2));
  // 赤い脚は中間の網点
  for (const x of [37, 45]) {
    part(() => {
      seg(x, 40, x - 2, 48, 1.5, 1.5, 0.5); seg(x - 2, 48, x - 1, 55, 1.5, 1.5, 0.5);
      ell(x - 2, 48, 2, 2, 0.5);
    });
  }
  part(() => {
    poly([[42, 29], [55, 32], [64, 42], [58, 42], [59, 46], [52, 44], [44, 42]], 0.02);
    path([[46, 33], [61, 41]], 1, 1, true); path([[46, 37], [56, 43]], 1, 1, true); path([[48, 31], [56, 34]], 1, 1, true);
  });
  part(() => {
    ell(39, 33, 16, 11, (x, y, sx, sy, nx, ny) => (ny > 0.55 ? 0.7 : 1));
    seg(31, 34, p.mx, p.my, 5, 3.2, 1);
    path([[34, 34], [41, 37], [48, 38]], 0.2, 1, true); path([[37, 37], [46, 41]], 0.2, 1, true);
    line(30, 36, 33, 38, 0, 1, true);
  });
  part(() => {
    seg(29, 33, p.mx, p.my, 5.5, 3.2, 1);
    seg(p.mx, p.my, p.hx, p.hy, 3.2, 3.2, 1);
    ell(p.hx, p.hy, 5, 4.6, 1);
  });
  const open = p.clack ? 0.2 : 0.03;
  for (const [turn, len, th] of [[-open, 17, 2.2], [open, 15, 1.4]]) {
    part(() => {
      const a = p.ang + turn;
      seg(p.hx + p.bx * 4, p.hy + p.by * 4, p.hx + Math.cos(a) * len, p.hy + Math.sin(a) * len, th, 0.6, 0.02);
    });
  }
  line(p.hx + p.bx * 6, p.hy + p.by * 6 - 1, p.hx + p.bx * 12, p.hy + p.by * 12 - 0.8, 1, 1, true);
  ell(p.hx + p.bx * 2, p.hy - 1, 3, 2.6, 0.45);
  dot(p.hx + p.bx * 2, p.hy - 1, 0, 3);
  // 小枝の巣
  part(() => ell(34, 57, 26, 5, 0.3));
  for (let k = 0; k < 24; k++) {
    part(() => {
      const x = 10 + (k * 17) % 45, y = 53 + (k * 7) % 9;
      const dx = 5 + (k % 4) * 2, dy = (k % 5) - 2;
      seg(x - dx / 2, y - dy / 2, x + dx, y + dy, 1.1, 1.1, [0.9, 0.55, 0.2, 0.75, 0.4][k % 5]);
    });
  }
  line(5, 53, 14, 57, 0, 3); line(54, 58, 62, 52, 0, 3);
}
function top(f) {
  const p = pose(f);
  if (p.clack) {
    const x = p.hx + p.bx * 17, y = p.hy + p.by * 17;
    for (const s of [-1, 1]) {
      const px = -p.by * s, py = p.bx * s;
      for (const k of [-2, 2]) part(() => seg(x + px * 4 + p.bx * k, y + py * 4 + p.by * k, x + px * 7 + p.bx * k * 1.8, y + py * 7 + p.by * k * 1.8, 0.7, 0.9, 1));
    }
  }
}

  return function(frame = 0) {
    main.fill(0);
    L = main;
    behind = false;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f);
    silhouette();
    free = true;
    top(f);
    for (let k = 0; k < S * S; k++) out[k] = main[k] === 0 ? 0 : main[k] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oriental_stork_mono;
},
function(){
const japanese_bell_cricket_mono = (() => {
  // スズムシ
  const G = 74, OX = 2, OY = 3;
  const S = 156, K = 148 / G, PAD = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  let L = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, behind = false, free = false;
  const SX = x => (x + OX + 0.5) * K + PAD;
  const SY = y => (y + OY + 0.5) * K + PAD;

  function put(sx, sy, b, on) {
    if (sx < 3 || sy < 3 || sx > S - 4 || sy > S - 4) return;
    const k = sy * S + sx;
    if (on && !L[k]) return;
    if (behind && L[k]) return;
    L[k] = b > BAYER[(sy & 3) * 4 + (sx & 3)] ? 2 : 1;
    if (L === layer) {
      if (sx < bx0) bx0 = sx;
      if (sx > bx1) bx1 = sx;
      if (sy < by0) by0 = sy;
      if (sy > by1) by1 = sy;
    }
  }
  // 明るさ: 0 が黒、1 が白。関数なら模様や陰影を返し、負の値は塗らない
  function area(x0, y0, x1, y1, test, on) {
    const a = Math.floor(SX(x0)), b = Math.ceil(SX(x1)), c = Math.floor(SY(y0)), d = Math.ceil(SY(y1));
    for (let sy = c; sy <= d; sy++) {
      const y = (sy + 0.5 - PAD) / K - OY - 0.5;
      for (let sx = a; sx <= b; sx++) {
        const v = test((sx + 0.5 - PAD) / K - OX - 0.5, y, sx, sy);
        if (v >= 0) put(sx, sy, v, on);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, on) {
    const fn = typeof fill === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny >= 1) return -1;
      return fn ? fill(x, y, sx, sy, nx, ny) : fill;
    }, on);
  }
  function poly(p, fill, on) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const fn = typeof fill === "function";
    area(a, b, c, d, (x, y, sx, sy) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return -1;
      return fn ? fill(x, y, sx, sy, 0, 0) : fill;
    }, on);
  }
  function seg(x0, y0, x1, y1, r0, r1, fill, on) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const fn = typeof fill === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, sx, sy) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return -1;
      return fn ? fill(x, y, sx, sy, px / r, py / r) : fill;
    }, on);
  }
  function rect(x, y, w, h, fill, on) {
    const fn = typeof fill === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py, sx, sy) => {
      if (px < x - 0.5 || py < y - 0.5 || px >= x + w - 0.5 || py >= y + h - 0.5) return -1;
      return fn ? fill(px, py, sx, sy, 0, 0) : fill;
    }, on);
  }
  // 太さ w（画面ピクセル）の線
  function line(x0, y0, x1, y1, v, w, on) {
    const ax = SX(x0), ay = SY(y0), dx = SX(x1) - ax, dy = SY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - w / 2), py = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) put(px + m, py + j, v, on);
    }
  }
  function path(p, v, w, on) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w, on);
  }
  function dot(x, y, v, w, on) { line(x, y, x, y, v, w || 2, on); }
  function sph(base, amp) {
    return (x, y, sx, sy, nx, ny) => base + amp * (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) - 0.35);
  }
  function cyl(x0, x1, base, amp) {
    return x => base + amp * (Math.cos(((x - x0) / (x1 - x0) - 0.33) * 2.6) - 0.35);
  }
  // 下の絵との境目に太い輪郭を引きながら重ねる
  function part(draw) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    L = layer; draw(); L = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (!layer[k] || (layer[k - 1] && layer[k + 1] && layer[k - S] && layer[k + S])) continue;
        for (let i = 0; i < RING.length; i++) {
          const n = k + RING[i];
          if (!layer[n] && (main[n] || free)) main[n] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (layer[k]) { main[k] = layer[k]; layer[k] = 0; }
      }
    }
  }
  function silhouette() {
    for (let k = 2 * S; k < S * S - 2 * S; k++) {
      const c = main[k];
      if (!c || c === 3 || (main[k - 1] && main[k + 1] && main[k - S] && main[k + S])) continue;
      for (let i = 0; i < RING.length; i++) if (!main[k + RING[i]]) main[k + RING[i]] = 3;
    }
  }
  function puff(cx, cy, r) {
    part(() => ell(cx, cy, r, r, (x, y, sx, sy, nx, ny) => (nx + ny > 0.55 ? 0.6 : 1)));
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1.2 + Math.sin(t * Math.PI) * 1.6);
  }
  function spark(x, y, r) {
    part(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

function scene(f) {
  const chirp = f % 24 < 18;
  const q = chirp ? (f % 2 ? 1 : -1) : 0;
  const raise = chirp ? 0 : 3;
  const legs = (dy, v) => {
    part(() => {
      seg(38, 46 + dy, 52, 34 + dy, 3.4, 2, v);
      seg(52, 34 + dy, 60, 57 + dy, 1.4, 1.1, v);
      seg(60, 57 + dy, 64, 59 + dy, 0.9, 0.9, v);
      line(40, 44 + dy, 50, 35 + dy, 1, 1, true);
    });
    part(() => { seg(27, 47 + dy, 21, 53 + dy, 1.4, 1.2, v); seg(21, 53 + dy, 16, 59 + dy, 1.2, 1, v); seg(16, 59 + dy, 12, 59 + dy, 0.9, 0.9, v); });
    part(() => { seg(33, 49 + dy, 33, 55 + dy, 1.4, 1.2, v); seg(33, 55 + dy, 38, 61 + dy, 1.2, 1, v); seg(38, 61 + dy, 42, 61 + dy, 0.9, 0.9, v); });
  };
  legs(-3, 0.05);
  // 立てた翅（薄い膜に黒い翅脈）
  const wing = (cx, cy, rx, ry, v) => part(() => {
    ell(cx, cy, rx, ry, sph(v, 0.3));
    poly([[31, 43], [cx - rx + 2, cy + 3], [cx + rx - 4, cy + 7]], v);
    for (let k = 0; k < 5; k++) {
      const a = Math.PI * (1.12 + k * 0.19);
      line(32, 41, cx + Math.cos(a) * (rx - 1.5), cy + Math.sin(a) * (ry - 1.5), 0, 1, true);
    }
    ell(cx + 3, cy - 1, 5, 4, 0, true);
    ell(cx + 3, cy - 1, 3.8, 3, 1, true);
    const p = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 + i / 12); p.push([cx + Math.cos(a) * (rx - 2.5), cy + Math.sin(a) * (ry - 2.5)]); }
    path(p, 0, 1, true);
  });
  wing(47 + q, 27 + raise - q, 15, 14, 0.65);
  wing(36 - q, 23 + raise + q, 14, 16, 0.88);
  part(() => {
    ell(41, 46, 18, 9, 0.08);
    for (const x of [38, 44, 50, 55]) path([[x, 40], [x - 1, 47], [x - 3, 53]], 1, 1, true);
  });
  part(() => { seg(55, 49, 64, 47, 1.2, 0.8, 0.2); });
  part(() => { seg(54, 51, 62, 55, 1.2, 0.8, 0.2); });
  part(() => { ell(26, 44, 8, 8, sph(0.2, 0.5)); line(22, 39, 28, 38, 1, 2, true); });
  part(() => {
    ell(16, 44, 7, 7.5, sph(0.2, 0.5));
    ell(14, 42, 3, 3, 1); ell(14, 42.3, 2, 2, 0); dot(13, 41, 1, 2);
  });
  part(() => { seg(12, 49, 9, 53, 1.1, 0.7, 0.9); });
  legs(0, 0.25);
  // 白い長い触角
  const sw = wob(f, 2);
  for (const pts of [[[14, 37], [8, 27], [5 + sw, 17], [7 + sw * 2, 8], [13 + sw * 2, 4]], [[18, 37], [17, 24], [20 + sw, 12], [27 + sw * 2, 5]]]) {
    part(() => path(pts, 1, 2));
  }
}
function top(f) {
  if (f % 24 < 18) {
    const r = Math.floor((f % 6) / 2);
    for (const [x, y, d] of [[55, 13, 1], [6, 33, -1]]) {
      for (let k = 0; k <= r; k++) {
        const R = 3 + k * 2.8, p = [];
        for (let a = -0.7; a <= 0.71; a += 0.2) p.push([x + d * Math.cos(a) * R, y + Math.sin(a) * R - (d > 0 ? k : 0)]);
        part(() => path(p, 1, 2));
      }
    }
    part(() => { const y = 27 - (f % 12) / 3; ell(58, y, 2.6, 2.1, 1); seg(60.3, y, 60.3, y - 7, 0.8, 0.8, 1); });
  }
}

  return function(frame = 0) {
    main.fill(0);
    L = main;
    behind = false;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f);
    silhouette();
    free = true;
    top(f);
    for (let k = 0; k < S * S; k++) out[k] = main[k] === 0 ? 0 : main[k] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_bell_cricket_mono;
},
function(){
const weevil_mono = (() => {
  // ゾウムシ
  const G = 76, OX = 4, OY = 5;
  const S = 156, K = 148 / G, PAD = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  let L = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, behind = false, free = false;
  const SX = x => (x + OX + 0.5) * K + PAD;
  const SY = y => (y + OY + 0.5) * K + PAD;

  function put(sx, sy, b, on) {
    if (sx < 3 || sy < 3 || sx > S - 4 || sy > S - 4) return;
    const k = sy * S + sx;
    if (on && !L[k]) return;
    if (behind && L[k]) return;
    L[k] = b > BAYER[(sy & 3) * 4 + (sx & 3)] ? 2 : 1;
    if (L === layer) {
      if (sx < bx0) bx0 = sx;
      if (sx > bx1) bx1 = sx;
      if (sy < by0) by0 = sy;
      if (sy > by1) by1 = sy;
    }
  }
  // 明るさ: 0 が黒、1 が白。関数なら模様や陰影を返し、負の値は塗らない
  function area(x0, y0, x1, y1, test, on) {
    const a = Math.floor(SX(x0)), b = Math.ceil(SX(x1)), c = Math.floor(SY(y0)), d = Math.ceil(SY(y1));
    for (let sy = c; sy <= d; sy++) {
      const y = (sy + 0.5 - PAD) / K - OY - 0.5;
      for (let sx = a; sx <= b; sx++) {
        const v = test((sx + 0.5 - PAD) / K - OX - 0.5, y, sx, sy);
        if (v >= 0) put(sx, sy, v, on);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, on) {
    const fn = typeof fill === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny >= 1) return -1;
      return fn ? fill(x, y, sx, sy, nx, ny) : fill;
    }, on);
  }
  function poly(p, fill, on) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const fn = typeof fill === "function";
    area(a, b, c, d, (x, y, sx, sy) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return -1;
      return fn ? fill(x, y, sx, sy, 0, 0) : fill;
    }, on);
  }
  function seg(x0, y0, x1, y1, r0, r1, fill, on) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const fn = typeof fill === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, sx, sy) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return -1;
      return fn ? fill(x, y, sx, sy, px / r, py / r) : fill;
    }, on);
  }
  function rect(x, y, w, h, fill, on) {
    const fn = typeof fill === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py, sx, sy) => {
      if (px < x - 0.5 || py < y - 0.5 || px >= x + w - 0.5 || py >= y + h - 0.5) return -1;
      return fn ? fill(px, py, sx, sy, 0, 0) : fill;
    }, on);
  }
  // 太さ w（画面ピクセル）の線
  function line(x0, y0, x1, y1, v, w, on) {
    const ax = SX(x0), ay = SY(y0), dx = SX(x1) - ax, dy = SY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - w / 2), py = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) put(px + m, py + j, v, on);
    }
  }
  function path(p, v, w, on) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w, on);
  }
  function dot(x, y, v, w, on) { line(x, y, x, y, v, w || 2, on); }
  function sph(base, amp) {
    return (x, y, sx, sy, nx, ny) => base + amp * (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) - 0.35);
  }
  function cyl(x0, x1, base, amp) {
    return x => base + amp * (Math.cos(((x - x0) / (x1 - x0) - 0.33) * 2.6) - 0.35);
  }
  // 下の絵との境目に太い輪郭を引きながら重ねる
  function part(draw) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    L = layer; draw(); L = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (!layer[k] || (layer[k - 1] && layer[k + 1] && layer[k - S] && layer[k + S])) continue;
        for (let i = 0; i < RING.length; i++) {
          const n = k + RING[i];
          if (!layer[n] && (main[n] || free)) main[n] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (layer[k]) { main[k] = layer[k]; layer[k] = 0; }
      }
    }
  }
  function silhouette() {
    for (let k = 2 * S; k < S * S - 2 * S; k++) {
      const c = main[k];
      if (!c || c === 3 || (main[k - 1] && main[k + 1] && main[k - S] && main[k + S])) continue;
      for (let i = 0; i < RING.length; i++) if (!main[k + RING[i]]) main[k + RING[i]] = 3;
    }
  }
  function puff(cx, cy, r) {
    part(() => ell(cx, cy, r, r, (x, y, sx, sy, nx, ny) => (nx + ny > 0.55 ? 0.6 : 1)));
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1.2 + Math.sin(t * Math.PI) * 1.6);
  }
  function spark(x, y, r) {
    part(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

function scene(f) {
  const nose = wob(f, 3);
  const step = wob(f, 6) * 2;
  const bob = Math.abs(wob(f, 6));
  // どんぐり
  part(() => {
    ell(31, 52, 25, 11, sph(0.75, 0.65));
    poly([[5, 50], [9, 47], [9, 56]], 0.3);
    path([[12, 56], [26, 60], [40, 60]], 0.2, 1, true);
    path([[10, 52], [30, 49], [46, 52]], 0.3, 1, true);
    path([[16, 45.5], [26, 43.5]], 1, 2, true);
  });
  part(() => {
    ell(52, 51, 10, 12, 0.5);
    area(42, 39, 62, 63, (x, y) => ((((x + y) % 5 + 5) % 5 < 1.1 || ((x - y + 60) % 5 + 5) % 5 < 1.1) ? 0 : -1), true);
    seg(60, 49, 65, 45, 1.6, 1.2, 0.3);
  });
  const leg = (x0, y0, kx, ky, fx, fy, v) => part(() => {
    seg(x0, y0, kx, ky, 2, 1.5, v); seg(kx, ky, fx, fy, 1.5, 1, v); seg(fx, fy, fx - 3, fy, 0.9, 0.9, v);
  });
  leg(28, 33, 23 - step, 31, 22 - step, 42, 0.05);
  leg(36, 35, 36 + step, 33, 33 + step, 42, 0.05);
  leg(47, 33, 56 - step, 31, 58 - step, 41, 0.05);
  // 金属光沢の丸い背
  part(() => {
    ell(43, 24 - bob, 17, 15, sph(0.38, 0.85));
    for (const off of [-9, -2, 5, 11]) {
      const p = [];
      for (let x = 27; x <= 59; x += 4) {
        const u = (x - 43) / 17;
        p.push([x, 24 - bob + off * Math.sqrt(Math.max(0, 1 - u * u)) + u * 2]);
      }
      path(p, 0, 1, true);
    }
    ell(37, 16 - bob, 3.6, 2.6, 1, true);
    for (const [x, y] of [[46, 19], [52, 25], [42, 30], [49, 33], [33, 25]]) dot(x, y - bob, 1, 2, true);
    path([[52, 33], [57, 28], [58, 21]], 0.8, 2, true);
  });
  part(() => { ell(27, 29 - bob, 8, 8.5, sph(0.38, 0.8)); dot(25, 23.5 - bob, 1, 3); });
  // 長い口先
  const tx = 5 - nose * 0.5, ty = 37 + nose * 7;
  const mx = 11, my = 28 + nose * 3;
  part(() => {
    seg(19, 29 - bob, mx, my, 3.4, 2.4, 0.3);
    seg(mx, my, tx, ty, 2.4, 1.7, 0.3);
    path([[18, 26.8 - bob], [mx, my - 1], [tx + 1, ty - 1]], 1, 1, true);
    ell(tx, ty, 1.8, 1.8, 0.05);
  });
  part(() => ell(21, 29 - bob, 6.5, 6.5, sph(0.45, 0.6)));
  part(() => { ell(20, 28 - bob, 3.4, 3.4, 1); ell(20, 28.3 - bob, 2.3, 2.3, 0); dot(19, 27 - bob, 1, 2); });
  // 折れた触角
  for (const [ex, ey, kx, ky] of [[10, 14 + nose * 2, 3 + nose, 18 + nose * 3], [17, 10 + nose * 2, 11, 6 + nose * 2]]) {
    part(() => {
      seg(mx + 2, my - 1, ex, ey, 0.9, 0.9, 0.05);
      seg(ex, ey, kx, ky, 0.9, 0.9, 0.05);
      ell(kx, ky, 2.4, 2.4, 0.4);
      dot(kx - 0.7, ky - 0.7, 1, 2);
    });
  }
  leg(29, 34, 22 + step, 39, 17 + step, 44, 0.25);
  leg(39, 37, 39 - step, 42, 34 - step, 46, 0.25);
  leg(49, 35, 54 + step, 39, 50 + step, 45, 0.25);
}
function top(f) {
  if (f % 16 < 6) spark(55, 9, 3.6);
}

  return function(frame = 0) {
    main.fill(0);
    L = main;
    behind = false;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f);
    silhouette();
    free = true;
    top(f);
    for (let k = 0; k < S * S; k++) out[k] = main[k] === 0 ? 0 : main[k] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return weevil_mono;
},
function(){
const sea_pen_mono = (() => {
  // ウミエラ
  const G = 74, OX = 3, OY = 2;
  const S = 156, K = 148 / G, PAD = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  let L = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, behind = false, free = false;
  const SX = x => (x + OX + 0.5) * K + PAD;
  const SY = y => (y + OY + 0.5) * K + PAD;

  function put(sx, sy, b, on) {
    if (sx < 3 || sy < 3 || sx > S - 4 || sy > S - 4) return;
    const k = sy * S + sx;
    if (on && !L[k]) return;
    if (behind && L[k]) return;
    L[k] = b > BAYER[(sy & 3) * 4 + (sx & 3)] ? 2 : 1;
    if (L === layer) {
      if (sx < bx0) bx0 = sx;
      if (sx > bx1) bx1 = sx;
      if (sy < by0) by0 = sy;
      if (sy > by1) by1 = sy;
    }
  }
  // 明るさ: 0 が黒、1 が白。関数なら模様や陰影を返し、負の値は塗らない
  function area(x0, y0, x1, y1, test, on) {
    const a = Math.floor(SX(x0)), b = Math.ceil(SX(x1)), c = Math.floor(SY(y0)), d = Math.ceil(SY(y1));
    for (let sy = c; sy <= d; sy++) {
      const y = (sy + 0.5 - PAD) / K - OY - 0.5;
      for (let sx = a; sx <= b; sx++) {
        const v = test((sx + 0.5 - PAD) / K - OX - 0.5, y, sx, sy);
        if (v >= 0) put(sx, sy, v, on);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, on) {
    const fn = typeof fill === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny >= 1) return -1;
      return fn ? fill(x, y, sx, sy, nx, ny) : fill;
    }, on);
  }
  function poly(p, fill, on) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const fn = typeof fill === "function";
    area(a, b, c, d, (x, y, sx, sy) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return -1;
      return fn ? fill(x, y, sx, sy, 0, 0) : fill;
    }, on);
  }
  function seg(x0, y0, x1, y1, r0, r1, fill, on) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const fn = typeof fill === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, sx, sy) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return -1;
      return fn ? fill(x, y, sx, sy, px / r, py / r) : fill;
    }, on);
  }
  function rect(x, y, w, h, fill, on) {
    const fn = typeof fill === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py, sx, sy) => {
      if (px < x - 0.5 || py < y - 0.5 || px >= x + w - 0.5 || py >= y + h - 0.5) return -1;
      return fn ? fill(px, py, sx, sy, 0, 0) : fill;
    }, on);
  }
  // 太さ w（画面ピクセル）の線
  function line(x0, y0, x1, y1, v, w, on) {
    const ax = SX(x0), ay = SY(y0), dx = SX(x1) - ax, dy = SY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - w / 2), py = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) put(px + m, py + j, v, on);
    }
  }
  function path(p, v, w, on) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w, on);
  }
  function dot(x, y, v, w, on) { line(x, y, x, y, v, w || 2, on); }
  function sph(base, amp) {
    return (x, y, sx, sy, nx, ny) => base + amp * (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) - 0.35);
  }
  function cyl(x0, x1, base, amp) {
    return x => base + amp * (Math.cos(((x - x0) / (x1 - x0) - 0.33) * 2.6) - 0.35);
  }
  // 下の絵との境目に太い輪郭を引きながら重ねる
  function part(draw) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    L = layer; draw(); L = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (!layer[k] || (layer[k - 1] && layer[k + 1] && layer[k - S] && layer[k + S])) continue;
        for (let i = 0; i < RING.length; i++) {
          const n = k + RING[i];
          if (!layer[n] && (main[n] || free)) main[n] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (layer[k]) { main[k] = layer[k]; layer[k] = 0; }
      }
    }
  }
  function silhouette() {
    for (let k = 2 * S; k < S * S - 2 * S; k++) {
      const c = main[k];
      if (!c || c === 3 || (main[k - 1] && main[k + 1] && main[k - S] && main[k + S])) continue;
      for (let i = 0; i < RING.length; i++) if (!main[k + RING[i]]) main[k + RING[i]] = 3;
    }
  }
  function puff(cx, cy, r) {
    part(() => ell(cx, cy, r, r, (x, y, sx, sy, nx, ny) => (nx + ny > 0.55 ? 0.6 : 1)));
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1.2 + Math.sin(t * Math.PI) * 1.6);
  }
  function spark(x, y, r) {
    part(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

const bend = (f, y) => { const u = (56 - y) / 50; return 34 + wob(f, 2, -u * 2.2) * 4.5 * u; };
function scene(f) {
  for (let k = 8; k >= 0; k--) {
    const y = 14 + k * 4.4;
    const len = [11, 15, 19, 21, 23, 23, 21, 17, 12][k];
    const glow = (Math.floor(f / 3) + k) % 8;
    for (const d of [-1, 1]) {
      const x0 = bend(f, y);
      const wave = wob(f, 3, -k * 0.6 + (d > 0 ? 1.2 : 0)) * 2;
      part(() => {
        const mx = x0 + d * len * 0.6, my = y - len * 0.12 + wave * 0.5;
        const ex = x0 + d * len, ey = y - len * 0.42 + wave;
        const v = glow < 2 ? 0.95 : 0.55;
        seg(x0, y + 2, mx, my, 2.7, 2.5, v);
        seg(mx, my, ex, ey, 2.5, 0.9, v);
        path([[x0 + d * 2, y + 1], [mx, my - 0.6], [ex, ey]], 1, 2, true);
        for (let n = 4; n < len - 1; n += 3.5) {
          const u = n / len;
          line(x0 + d * n, y - len * 0.42 * u * u + wave * u, x0 + d * (n - 1.5), y + 3 - len * 0.42 * u * u + wave * u, 0, 1, true);
        }
      });
    }
  }
  // 軸
  part(() => {
    for (let y = 58; y >= 9; y--) {
      const r = y > 46 ? 3.6 : 1.4 + (y - 9) / 37 * 1.8;
      seg(bend(f, y), y, bend(f, y - 1), y - 1, r, r, 1);
    }
    for (let y = 56; y >= 12; y -= 4) line(bend(f, y) - 1, y, bend(f, y) + 2, y + 1.5, 0.2, 1, true);
    ell(bend(f, 8), 9, 2.6, 3.6, 1);
  });
  // 砂地
  part(() => {
    ell(34, 61, 22, 5, 0.7);
    for (let k = 0; k < 22; k++) dot(14 + (k * 13) % 41, 58 + (k * 3) % 6, k % 2 ? 0 : 1, 2, true);
  });
  part(() => ell(17, 59, 3, 2, 0.35));
  part(() => ell(50, 60, 2.6, 2, 0.95));
}
function top(f) {
  for (let k = 8; k >= 0; k--) {
    const y = 14 + k * 4.4, len = [11, 15, 19, 21, 23, 23, 21, 17, 12][k];
    if ((Math.floor(f / 3) + k) % 8 === 0) {
      for (const d of [-1, 1]) spark(bend(f, y) + d * len, y - len * 0.42 + wob(f, 3, -k * 0.6 + (d > 0 ? 1.2 : 0)) * 2 - 1, 2.6);
    }
  }
  for (let k = 0; k < 5; k++) {
    const t = (f + k * 11) % 48;
    const x = [8, 59, 12, 55, 6][k], y = [44, 36, 20, 8, 56][k] - t / 6;
    if (t < 30) part(() => { ell(x, y, 1.5, 1.5, 1); if (t % 10 < 5) dot(x, y, 0, 2); });
  }
}

  return function(frame = 0) {
    main.fill(0);
    L = main;
    behind = false;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f);
    silhouette();
    free = true;
    top(f);
    for (let k = 0; k < S * S; k++) out[k] = main[k] === 0 ? 0 : main[k] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_pen_mono;
},
function(){
const glyptodon_mono = (() => {
  // グリプトドン
  const G = 76, OX = 4, OY = 2;
  const S = 156, K = 148 / G, PAD = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  let L = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, behind = false, free = false;
  const SX = x => (x + OX + 0.5) * K + PAD;
  const SY = y => (y + OY + 0.5) * K + PAD;

  function put(sx, sy, b, on) {
    if (sx < 3 || sy < 3 || sx > S - 4 || sy > S - 4) return;
    const k = sy * S + sx;
    if (on && !L[k]) return;
    if (behind && L[k]) return;
    L[k] = b > BAYER[(sy & 3) * 4 + (sx & 3)] ? 2 : 1;
    if (L === layer) {
      if (sx < bx0) bx0 = sx;
      if (sx > bx1) bx1 = sx;
      if (sy < by0) by0 = sy;
      if (sy > by1) by1 = sy;
    }
  }
  // 明るさ: 0 が黒、1 が白。関数なら模様や陰影を返し、負の値は塗らない
  function area(x0, y0, x1, y1, test, on) {
    const a = Math.floor(SX(x0)), b = Math.ceil(SX(x1)), c = Math.floor(SY(y0)), d = Math.ceil(SY(y1));
    for (let sy = c; sy <= d; sy++) {
      const y = (sy + 0.5 - PAD) / K - OY - 0.5;
      for (let sx = a; sx <= b; sx++) {
        const v = test((sx + 0.5 - PAD) / K - OX - 0.5, y, sx, sy);
        if (v >= 0) put(sx, sy, v, on);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, on) {
    const fn = typeof fill === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny >= 1) return -1;
      return fn ? fill(x, y, sx, sy, nx, ny) : fill;
    }, on);
  }
  function poly(p, fill, on) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const fn = typeof fill === "function";
    area(a, b, c, d, (x, y, sx, sy) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return -1;
      return fn ? fill(x, y, sx, sy, 0, 0) : fill;
    }, on);
  }
  function seg(x0, y0, x1, y1, r0, r1, fill, on) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const fn = typeof fill === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, sx, sy) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return -1;
      return fn ? fill(x, y, sx, sy, px / r, py / r) : fill;
    }, on);
  }
  function rect(x, y, w, h, fill, on) {
    const fn = typeof fill === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py, sx, sy) => {
      if (px < x - 0.5 || py < y - 0.5 || px >= x + w - 0.5 || py >= y + h - 0.5) return -1;
      return fn ? fill(px, py, sx, sy, 0, 0) : fill;
    }, on);
  }
  // 太さ w（画面ピクセル）の線
  function line(x0, y0, x1, y1, v, w, on) {
    const ax = SX(x0), ay = SY(y0), dx = SX(x1) - ax, dy = SY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - w / 2), py = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) put(px + m, py + j, v, on);
    }
  }
  function path(p, v, w, on) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w, on);
  }
  function dot(x, y, v, w, on) { line(x, y, x, y, v, w || 2, on); }
  function sph(base, amp) {
    return (x, y, sx, sy, nx, ny) => base + amp * (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) - 0.35);
  }
  function cyl(x0, x1, base, amp) {
    return x => base + amp * (Math.cos(((x - x0) / (x1 - x0) - 0.33) * 2.6) - 0.35);
  }
  // 下の絵との境目に太い輪郭を引きながら重ねる
  function part(draw) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    L = layer; draw(); L = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (!layer[k] || (layer[k - 1] && layer[k + 1] && layer[k - S] && layer[k + S])) continue;
        for (let i = 0; i < RING.length; i++) {
          const n = k + RING[i];
          if (!layer[n] && (main[n] || free)) main[n] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (layer[k]) { main[k] = layer[k]; layer[k] = 0; }
      }
    }
  }
  function silhouette() {
    for (let k = 2 * S; k < S * S - 2 * S; k++) {
      const c = main[k];
      if (!c || c === 3 || (main[k - 1] && main[k + 1] && main[k - S] && main[k + S])) continue;
      for (let i = 0; i < RING.length; i++) if (!main[k + RING[i]]) main[k + RING[i]] = 3;
    }
  }
  function puff(cx, cy, r) {
    part(() => ell(cx, cy, r, r, (x, y, sx, sy, nx, ny) => (nx + ny > 0.55 ? 0.6 : 1)));
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1.2 + Math.sin(t * Math.PI) * 1.6);
  }
  function spark(x, y, r) {
    part(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

function scene(f) {
  const tail = wob(f, 2);
  const out2 = 2.5 + 2.5 * wob(f, 1, -Math.PI / 2) + 0.5;
  const ex = 60, ey = 27 + tail * 6;
  part(() => {
    seg(46, 42, 55, 43 + tail * 2, 5.5, 4, 0.5);
    seg(55, 43 + tail * 2, ex, ey, 4, 3, 0.5);
    for (const u of [0.3, 0.7]) line(46 + u * 9 - 1, 38 + u * 2, 46 + u * 9 + 1, 48 + u * 2, 0, 2, true);
    line(56, 41 + tail * 2, 59, 30 + tail * 5, 0, 1, true);
  });
  for (const [dx, dy] of [[-5, -5], [3, -6], [5, 1], [1, 6], [-6, 3]]) {
    part(() => poly([[ex + dy * 0.4, ey - dx * 0.4], [ex + dx * 1.2, ey + dy * 1.2], [ex - dy * 0.4, ey + dx * 0.4]], 1));
  }
  part(() => { ell(ex, ey, 4.8, 4.8, sph(0.45, 0.7)); dot(ex, ey, 0, 2); });
  const leg = (x, v) => {
    part(() => { rect(x, 46, 8, 13, cyl(x, x + 7, v, 0.35)); ell(x + 3.5, 59, 5, 3, v); });
    for (const d of [0, 3, 6]) part(() => ell(x + d + 0.5, 61, 1.4, 1.2, 1));
  };
  leg(21, 0.2); leg(47, 0.2);
  // 頭
  const hx = 16 - out2;
  part(() => {
    seg(22, 42, hx, 40, 6.5, 6, 0.55);
    ell(hx, 40, 8.5, 8, sph(0.65, 0.5));
    ell(hx - 3, 44, 5, 4, 0.55);
    poly([[hx - 2, 32], [hx + 5, 30], [hx + 8, 36]], 0.25);
    for (const [a, b, c, d] of [[-4, 34, 3, 33], [-2, 32, -2, 35], [1, 32, 2, 36]]) line(hx + a, b, hx + c, d, 0, 1, true);
    ell(hx - 2, 39, 2.8, 2.8, 1); ell(hx - 2, 39.3, 1.8, 2, 0); dot(hx - 2.8, 38, 1, 1);
    dot(hx - 7, 43, 0, 2); dot(hx - 5.5, 43, 0, 2);
    line(hx - 7, 46, hx - 1, 46, 0, 2);
  });
  leg(14, 0.55); leg(39, 0.55);
  // 甲羅（六角の装甲板）
  part(() => {
    area(18, 8, 54, 52, (x, y) => {
      const u = (x - 36) / 18;
      const nx = u, ny = (y - 34) / (y < 34 ? 24 : 22), q = nx * nx + ny * ny;
      if (q >= 1 || y > 47 + 3 * (1 - u * u)) return -1;
      const lum = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
      const wx = Math.asin(nx) * 17, wy = Math.asin(ny) * 20;
      const row = Math.round(wy / 6);
      const col = Math.round((wx - (row & 1) * 3.5) / 7);
      const dx = wx - col * 7 - (row & 1) * 3.5, dy = wy - row * 6;
      const d = Math.max(Math.abs(dx), Math.abs(dy) * 0.9 + Math.abs(dx) * 0.45);
      if (d > 2.85) return 0;
      let v = 0.5 + (lum - 0.4) * 0.9;
      if (d < 1.4) v += dx + dy < 0.5 ? 0.3 : -0.15;
      return v;
    });
  });
  for (let x = 19; x <= 53; x += 5.6) {
    const u = (x - 36) / 18;
    part(() => ell(x, 46.5 + 3 * (1 - u * u), 3, 2.6, sph(0.9, 0.6)));
  }
  path([[22, 21], [24, 17], [28, 14]], 1, 2, true);
}
function top(f) {
  if (f % 24 < 8) spark(47, 9, 4);
}

  return function(frame = 0) {
    main.fill(0);
    L = main;
    behind = false;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f);
    silhouette();
    free = true;
    top(f);
    for (let k = 0; k < S * S; k++) out[k] = main[k] === 0 ? 0 : main[k] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glyptodon_mono;
},
function(){
const iguanodon_mono = (() => {
  // イグアノドン
  const G = 74, OX = 2, OY = 1;
  const S = 156, K = 148 / G, PAD = 4, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S];
  let L = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, behind = false, free = false;
  const SX = x => (x + OX + 0.5) * K + PAD;
  const SY = y => (y + OY + 0.5) * K + PAD;

  function put(sx, sy, b, on) {
    if (sx < 3 || sy < 3 || sx > S - 4 || sy > S - 4) return;
    const k = sy * S + sx;
    if (on && !L[k]) return;
    if (behind && L[k]) return;
    L[k] = b > BAYER[(sy & 3) * 4 + (sx & 3)] ? 2 : 1;
    if (L === layer) {
      if (sx < bx0) bx0 = sx;
      if (sx > bx1) bx1 = sx;
      if (sy < by0) by0 = sy;
      if (sy > by1) by1 = sy;
    }
  }
  // 明るさ: 0 が黒、1 が白。関数なら模様や陰影を返し、負の値は塗らない
  function area(x0, y0, x1, y1, test, on) {
    const a = Math.floor(SX(x0)), b = Math.ceil(SX(x1)), c = Math.floor(SY(y0)), d = Math.ceil(SY(y1));
    for (let sy = c; sy <= d; sy++) {
      const y = (sy + 0.5 - PAD) / K - OY - 0.5;
      for (let sx = a; sx <= b; sx++) {
        const v = test((sx + 0.5 - PAD) / K - OX - 0.5, y, sx, sy);
        if (v >= 0) put(sx, sy, v, on);
      }
    }
  }
  function ell(cx, cy, rx, ry, fill, on) {
    const fn = typeof fill === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny >= 1) return -1;
      return fn ? fill(x, y, sx, sy, nx, ny) : fill;
    }, on);
  }
  function poly(p, fill, on) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const fn = typeof fill === "function";
    area(a, b, c, d, (x, y, sx, sy) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return -1;
      return fn ? fill(x, y, sx, sy, 0, 0) : fill;
    }, on);
  }
  function seg(x0, y0, x1, y1, r0, r1, fill, on) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const fn = typeof fill === "function";
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, sx, sy) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return -1;
      return fn ? fill(x, y, sx, sy, px / r, py / r) : fill;
    }, on);
  }
  function rect(x, y, w, h, fill, on) {
    const fn = typeof fill === "function";
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py, sx, sy) => {
      if (px < x - 0.5 || py < y - 0.5 || px >= x + w - 0.5 || py >= y + h - 0.5) return -1;
      return fn ? fill(px, py, sx, sy, 0, 0) : fill;
    }, on);
  }
  // 太さ w（画面ピクセル）の線
  function line(x0, y0, x1, y1, v, w, on) {
    const ax = SX(x0), ay = SY(y0), dx = SX(x1) - ax, dy = SY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - w / 2), py = Math.round(ay + dy * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) put(px + m, py + j, v, on);
    }
  }
  function path(p, v, w, on) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], v, w, on);
  }
  function dot(x, y, v, w, on) { line(x, y, x, y, v, w || 2, on); }
  function sph(base, amp) {
    return (x, y, sx, sy, nx, ny) => base + amp * (-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) - 0.35);
  }
  function cyl(x0, x1, base, amp) {
    return x => base + amp * (Math.cos(((x - x0) / (x1 - x0) - 0.33) * 2.6) - 0.35);
  }
  // 下の絵との境目に太い輪郭を引きながら重ねる
  function part(draw) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    L = layer; draw(); L = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (!layer[k] || (layer[k - 1] && layer[k + 1] && layer[k - S] && layer[k + S])) continue;
        for (let i = 0; i < RING.length; i++) {
          const n = k + RING[i];
          if (!layer[n] && (main[n] || free)) main[n] = 1;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, k = y * S + bx0; x <= bx1; x++, k++) {
        if (layer[k]) { main[k] = layer[k]; layer[k] = 0; }
      }
    }
  }
  function silhouette() {
    for (let k = 2 * S; k < S * S - 2 * S; k++) {
      const c = main[k];
      if (!c || c === 3 || (main[k - 1] && main[k + 1] && main[k - S] && main[k + S])) continue;
      for (let i = 0; i < RING.length; i++) if (!main[k + RING[i]]) main[k + RING[i]] = 3;
    }
  }
  function puff(cx, cy, r) {
    part(() => ell(cx, cy, r, r, (x, y, sx, sy, nx, ny) => (nx + ny > 0.55 ? 0.6 : 1)));
  }
  function steam(x, y, f, off, rise) {
    const t = ((f + off) % 24) / 24;
    puff(x + Math.sin(t * 6.283) * 2, y - t * rise, 1.2 + Math.sin(t * Math.PI) * 1.6);
  }
  function spark(x, y, r) {
    part(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

function scene(f) {
  const tail = wob(f, 2);
  const wave = wob(f, 4);
  const breathe = wob(f, 2, 1) * 0.6;
  // 尾
  part(() => {
    seg(38, 42, 51, 48, 8, 5.5, 0.5);
    seg(51, 48, 59, 45 + tail * 2, 5.5, 3, 0.5);
    seg(59, 45 + tail * 2, 63, 34 + tail * 6, 3, 1, 0.5);
    seg(40, 47, 52, 52, 4, 2.5, 0.25, true);
    seg(52, 52, 59, 48 + tail * 2, 2.5, 1.2, 0.25, true);
    path([[41, 36], [52, 43], [59, 41 + tail * 2]], 1, 2, true);
    for (const [x, y] of [[44, 41], [50, 45], [56, 44]]) line(x, y, x + 1.5, y + 3, 0, 2, true);
  });
  const leg = (x, y, v) => {
    part(() => {
      ell(x, y, 8, 10, sph(v, 0.45));
      seg(x + 1, y + 6, x + 4, y + 13, 4, 2.8, v);
      seg(x + 4, y + 13, x + 1, y + 16, 2.8, 2.6, v);
      seg(x + 2, y + 17, x - 6, y + 17, 2.6, 2, v);
    });
    for (const d of [-7, -4, -1]) part(() => ell(x + d, y + 18.4, 1.2, 1, 1));
  };
  leg(42, 43, 0.25);
  const arm = (sx, sy, ang, v) => {
    const hx = sx - 14, hy = sy + 4 + ang * 2;
    part(() => {
      seg(sx, sy, sx - 6, sy + 8, 3.6, 2.8, v);
      seg(sx - 6, sy + 8, hx, hy, 2.8, 2.6, v);
    });
    part(() => {
      ell(hx, hy, 3.8, 3.6, v);
      seg(hx - 2, hy + 1, hx - 5, hy + 3, 1.3, 0.8, v);
      seg(hx - 1, hy + 2, hx - 3, hy + 6, 1.3, 0.8, v);
    });
    part(() => {
      const a = -2.1 + ang * 0.5;
      seg(hx + 1, hy - 1, hx + 1 + Math.cos(a) * 8.5, hy - 1 + Math.sin(a) * 8.5, 2.3, 0.6, 1);
    });
  };
  arm(34, 31, -wave, 0.25);
  // 胴と首と頭
  part(() => {
    seg(33, 29 + breathe, 39, 42, 10.5, 12, 0.55);
    seg(33, 29, 25, 17, 8, 5.5, 0.55);
    seg(29, 30, 34, 45, 6.5, 8, 0.92, true);
    seg(28, 27, 21, 19, 4, 3, 0.92, true);
    for (let y = 22; y < 54; y += 4) path([[19, y], [27, y + 2], [34, y + 1.5]], 0.15, 1, true);
    seg(37, 23, 46, 39, 2.5, 2.5, 0.8, true);
    for (const [x, y] of [[42, 33], [44, 43], [38, 28], [46, 37], [35, 22]]) ell(x, y, 1.6, 1.4, 0.05, true);
  });
  part(() => {
    ell(23, 14, 10, 8, sph(0.6, 0.5));
    seg(19, 16, 8, 18, 6, 4, 0.55);
    seg(19, 13, 9, 15, 2.5, 1.5, 0.85, true);
  });
  part(() => ell(7, 19, 3.6, 4, 0.95));
  line(5, 21, 19, 21, 0, 2, true);
  dot(10, 16, 0, 3);
  part(() => { ell(23, 12, 3.6, 3.6, 1); ell(23, 12.4, 2.2, 2.4, 0); dot(22.2, 11.2, 1, 2); });
  line(20, 7, 26, 8, 0, 2);
  leg(31, 44, 0.45);
  arm(31, 36, wave, 0.75);
}
function top(f) {
  if (f % 12 < 6) spark(9, 30, 4);
}

  return function(frame = 0) {
    main.fill(0);
    L = main;
    behind = false;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f);
    silhouette();
    free = true;
    top(f);
    for (let k = 0; k < S * S; k++) out[k] = main[k] === 0 ? 0 : main[k] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iguanodon_mono;
}
]);
