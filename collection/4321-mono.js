window.pixelBatch("4321-mono",[
function(){
const fireworks_artisan_mono = (() => {
  // 花火職人
  const G = 76, OX = 4, OY = 4;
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
  const b = wob(f, 2) * 0.6 + 0.4;
  for (const x of [23, 37]) {
    part(() => rect(x, 52, 9, 8, cyl(x, x + 8, 0.2, 0.3)));
    part(() => { ell(x + 4, 61, 6, 2.6, 1); line(x + 4, 60, x + 4, 63, 0, 1, true); });
  }
  // 紺の半纏
  part(() => {
    poly([[20, 30], [48, 30], [53, 55], [15, 55]], x => cyl(15, 53, 0.15, 0.3)(x));
    poly([[27, 30], [41, 30], [36, 44], [32, 44]], 1);
    seg(26.5, 31, 31.5, 55, 1.4, 1.4, 1); seg(41.5, 31, 36.5, 55, 1.4, 1.4, 1);
    for (let x = 17; x <= 49; x += 4.5) rect(x, 50.5, 2.2, 2.4, 1);
  });
  // 頭
  part(() => ell(34, 19 + b, 15, 14, 0.05));
  for (const x of [20, 48]) part(() => ell(x, 23 + b, 2.6, 3, 0.85));
  part(() => {
    ell(34, 22 + b, 13, 11.5, 1);
    poly([[20, 17 + b], [25, 11 + b], [43, 11 + b], [48, 17 + b], [40, 16 + b], [34, 18 + b], [28, 16 + b]], 0.05);
    path([[23, 14 + b], [29, 13 + b]], 0.6, 1, true);
  });
  for (const x of [27.5, 40]) {
    ell(x + 0.5, 23.5 + b, 1.8, 2.4, 0); dot(x, 22.6 + b, 1, 2);
    line(x - 1.5, 19 + b + (x < 34 ? 0 : 1), x + 2.5, 19 + b + (x < 34 ? 1 : 0), 0, 3);
  }
  ell(24.5, 27.5 + b, 2.4, 1.4, 0.6); ell(43.5, 27.5 + b, 2.4, 1.4, 0.6);
  path([[30.5, 28 + b], [34, 31 + b], [37.5, 28 + b], [30.5, 28 + b]], 0, 2);
  // 鉢巻き
  part(() => {
    seg(21, 14 + b, 34, 10 + b, 2.4, 2.4, 1); seg(34, 10 + b, 47, 14 + b, 2.4, 2.4, 1);
    for (let x = 23; x < 47; x += 4) { const y = 10 + b + Math.abs(x - 34) * 0.3; line(x, y + 1.3, x + 1.3, y - 1.3, 0, 2, true); }
    ell(48, 12 + b, 2.8, 2.6, 1);
  });
  const w = wob(f, 4);
  part(() => poly([[49, 11 + b], [57, 5 + b + w], [56, 11 + b + w]], 1));
  part(() => poly([[49, 13 + b], [58, 16 + b - w], [53, 19 + b - w]], 0.85));
  // 花火玉（和紙の貼り目と帯）
  part(() => {
    ell(34, 46, 13.5, 13, sph(0.72, 0.75));
    for (const k of [-6, 7]) {
      const p = [];
      for (let y = 33; y <= 59; y += 3.25) { const u = (y - 46) / 13; p.push([34 + k * Math.sqrt(Math.max(0, 1 - u * u)), y]); }
      path(p, 0.1, 1, true);
    }
    const band = [];
    for (let x = 20; x <= 48; x += 3.5) { const u = (x - 34) / 13.5; band.push([x, 48 + 3 * Math.sqrt(Math.max(0, 1 - u * u))]); }
    path(band, 0, 5, true); path(band, 1, 1, true);
  });
  for (const d of [-1, 1]) {
    part(() => { seg(34 + d * 13, 33, 34 + d * 19, 42, 4.6, 4.6, 0.25); seg(34 + d * 19, 42, 34 + d * 16, 50, 4.6, 3.8, 0.25); line(34 + d * 14, 31, 34 + d * 21, 40, 1, 1, true); });
    part(() => { ell(34 + d * 13, 50, 4.2, 4.6, 0.95); line(34 + d * 9, 49, 34 + d * 13, 49, 0, 1, true); line(34 + d * 9, 51.5, 34 + d * 13, 51.5, 0, 1, true); });
  }
  // 導火線
  part(() => rect(35, 32.5, 6, 3, 0.15));
  part(() => path([[39, 33], [43, 30], [48, 32], [49, 35]], 1, 2));
}
function top(f) {
  behind = true;
  for (const [x, y, off] of [[9, 13, 0], [59, 10, 16], [60, 35, 32], [8, 39, 40]]) {
    const t = (f + off) % 48;
    if (t < 24) {
      const r = 1.5 + Math.min(6, t * 0.45);
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI / 5, cx = Math.cos(a), cy = Math.sin(a);
        line(x + cx * r * 0.55, y + cy * r * 0.55, x + cx * r, y + cy * r, 0, t > 16 ? 2 : 3);
        if (t < 18) dot(x + cx * (r + 1.2), y + cy * (r + 1.2), 0, 2);
      }
    }
  }
  behind = false;
  spark(50, 36, 3.6 + (f % 4 < 2 ? 1.2 : 0));
  for (let k = 0; k < 4; k++) {
    const t = (f + k * 3) % 8, a = k * 1.7 + Math.floor((f + k * 3) / 8);
    part(() => dot(50 + Math.cos(a) * (3 + t * 0.7), 36 + Math.sin(a) * (3 + t * 0.7), 1, 2));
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
return fireworks_artisan_mono;
},
function(){
const lighthouse_keeper_mono = (() => {
  // 灯台守
  const G = 74, OX = -2, OY = 3;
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
  const turn = wob(f, 1), sway = wob(f, 3);
  for (const x of [15, 29]) {
    part(() => rect(x, 52, 9, 8, cyl(x, x + 8, 0.45, 0.35)));
    part(() => { ell(x + 3, 61, 6, 2.8, 0.1); line(x, 60, x + 3, 59.5, 1, 1, true); });
  }
  // 紺の上着
  part(() => {
    poly([[15, 31], [38, 31], [44, 56], [8, 56]], x => cyl(8, 44, 0.15, 0.3)(x));
    line(26.5, 36, 26.5, 55, 1, 1, true);
    for (const y of [44, 50]) { ell(23, y, 1.8, 1.8, 1); ell(31, y, 1.8, 1.8, 1); }
    line(11, 49, 17, 49, 1, 2, true); line(35, 49, 41, 49, 1, 2, true);
  });
  part(() => { seg(15, 33, 11, 46, 4.6, 3.8, 0.2); line(12, 35, 9, 45, 1, 1, true); });
  part(() => ell(11, 49, 3.6, 3.6, 0.9));
  // 顔
  for (const x of [14, 38]) part(() => ell(x, 23, 2.6, 3.4, 0.85));
  part(() => ell(26, 22, 12, 11, 0.95));
  for (const x of [15, 37]) part(() => { ell(x, 19, 3, 4, 1); line(x - 1, 17, x - 1, 22, 0.3, 1, true); });
  for (const x of [20.5, 30.5]) {
    ell(x + 0.3, 21, 1.4, 1.9, 0); dot(x, 20.3, 1, 1);
    part(() => seg(x - 2.5, 17, x + 2.5, 17 + (x < 25 ? -1 : 1) * 0.6, 1.4, 1.4, 1));
  }
  // 白ひげ
  part(() => {
    const s = sway * 3;
    poly([[14, 24], [20, 27], [26, 26], [32, 27], [38, 24], [39, 33], [36 + s * 0.5, 39], [33 + s, 37], [30 + s, 45], [26 + s * 0.8, 40], [22 + s, 43], [19 + s * 0.5, 37], [15 + s * 0.3, 38], [13, 31]], 1);
    for (const [a, b, c, d] of [[17, 29, 18 + s * 0.6, 36], [23, 31, 23 + s * 0.8, 40], [30, 31, 30 + s * 0.8, 41], [35, 29, 35 + s * 0.4, 36]]) path([[a, b], [a - 0.8, (b + d) / 2], [c, d]], 0.2, 1, true);
  });
  part(() => { seg(26, 27, 19, 30, 2.6, 1, 1); seg(26, 27, 33, 30, 2.6, 1, 1); });
  part(() => { ell(26, 25, 3.2, 2.8, 0.7); dot(25, 24, 1, 3); });
  // 帽子
  part(() => {
    poly([[13, 14], [14, 7], [20, 4], [32, 4], [38, 7], [39, 14]], x => cyl(13, 39, 0.22, 0.4)(x));
    rect(13, 12, 27, 3, 0.05);
    line(15, 12, 37, 12, 1, 1, true);
    ell(26, 8.5, 3, 2.8, 1); dot(26, 8.5, 0, 3);
  });
  part(() => seg(14, 15.5, 38, 15.5, 1.4, 1.4, 0));
  // 灯を掲げる腕
  part(() => { seg(37, 34, 47, 34, 4.6, 4, 0.2); seg(47, 34, 52, 23, 4, 3.4, 0.2); path([[38, 31], [45, 30], [49, 23]], 1, 1, true); });
  // 手提げ灯
  part(() => {
    path([[48, 25], [53, 17], [58, 25]], 0.55, 3);
    poly([[47, 26], [50, 22], [56, 22], [59, 26]], 0.45);
    rect(47, 26, 13, 14, 0.2);
    rect(49, 27, 9, 12, 1);
    const fx = 53 + turn * 2;
    ell(fx, 33.5, 2.8, 4.6, 0); poly([[fx - 1.8, 35], [fx, 29.5], [fx + 1.8, 35], [fx, 37]], 1);
    line(53.5, 27, 53.5, 29, 0, 1);
    rect(46, 39, 15, 3, cyl(46, 60, 0.55, 0.6)); rect(48, 42, 11, 2, 0.2);
    line(47, 26, 59, 26, 1, 1);
  });
  part(() => { ell(52, 19, 3.8, 3.8, 0.9); line(50, 20, 54, 20, 0, 1, true); });
}
function top(f) {
  const turn = wob(f, 1), dir = Math.cos(f * Math.PI * 2 / N);
  behind = true;
  for (const side of [-1, 1]) {
    const power = Math.max(0, side * turn + 0.45);
    const len = 3 + power * 5;
    for (const tilt of [-0.55, 0, 0.55]) {
      const a = tilt + dir * 0.18, c = side * Math.cos(a), s = Math.sin(a);
      for (let r = 9; r < 8 + len; r += 4) line(53 + c * r, 30 + s * r, 53 + c * (r + 2), 30 + s * (r + 2), 0, 2);
    }
  }
  behind = false;
  if (Math.abs(turn) > 0.85) spark(53 + turn * 2, 30, 4);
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
return lighthouse_keeper_mono;
},
function(){
const nursery_teacher_mono = (() => {
  // 保育士
  const G = 72, OX = 2, OY = 1;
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

const bowOf = f => { const t = f % 24; return t < 6 ? 0 : t < 18 ? Math.sin((t - 6) / 12 * Math.PI) : 0; };
function scene(f) {
  const bow = bowOf(f);
  const b = wob(f, 2) * 0.5 + 0.5;
  for (const x of [17, 29]) {
    part(() => rect(x, 53, 7, 7, cyl(x, x + 6, 0.25, 0.3)));
    part(() => ell(x + 3, 61, 5, 2.6, 0.8));
  }
  // 後ろ髪
  part(() => ell(26, 20 + b, 18, 16, 0.08));
  part(() => { ell(9, 26 + b + wob(f, 2, 1), 5, 8, 0.08); path([[8, 21 + b], [7, 27 + b], [9, 32 + b]], 0.7, 1, true); });
  part(() => poly([[18, 33], [34, 33], [39, 55], [13, 55]], x => cyl(13, 39, 0.85, 0.3)(x)));
  part(() => seg(18, 35, 12, 48, 4, 3.2, 0.85));
  part(() => ell(12, 50, 3.2, 3.2, 1));
  // 花の前掛け（中間の網点）
  part(() => {
    poly([[20, 36], [32, 36], [33, 42], [37, 56], [15, 56], [19, 42]], x => cyl(15, 37, 0.45, 0.3)(x));
    line(20, 36, 19, 32, 0.3, 3); line(32, 36, 33, 32, 0.3, 3);
    line(19, 43, 33, 43, 0, 2, true);
    line(16, 54, 36, 54, 1, 2, true);
  });
  part(() => {
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 - Math.PI / 2;
      ell(26 + Math.cos(a) * 3, 49 + Math.sin(a) * 3, 2.2, 2.2, 1);
    }
  });
  part(() => ell(26, 49, 1.8, 1.8, 0.1));
  // 顔
  part(() => ell(26, 22 + b, 13.5, 12, 1));
  part(() => {
    poly([[11, 22 + b], [13, 10 + b], [22, 5 + b], [34, 6 + b], [41, 14 + b], [41, 23 + b], [36, 15 + b], [30, 13 + b], [28, 17 + b], [24, 13 + b], [17, 15 + b], [13, 27 + b]], 0.15);
    path([[16, 12 + b], [20, 9 + b], [25, 8 + b]], 1, 1, true); path([[29, 8 + b], [33, 9 + b], [37, 13 + b]], 1, 1, true);
  });
  part(() => { ell(37, 11 + b, 3, 2.6, 0.75); dot(37, 11 + b, 0, 2); });
  for (const x of [20, 32]) path([[x - 2, 23 + b], [x, 21 + b], [x + 2, 23 + b]], 0, 3);
  ell(17, 27 + b, 2.6, 1.6, 0.6); ell(35, 27 + b, 2.6, 1.6, 0.6);
  poly([[22.5, 27 + b], [29.5, 27 + b], [28.5, 30.5 + b], [26, 32 + b], [23.5, 30.5 + b]], 0);
  ell(26, 30.8 + b, 2.2, 1.1, 0.6);
  // 指人形の腕
  part(() => { seg(34, 36, 43, 46, 4.4, 3.4, 0.85); seg(43, 46, 51, 43, 3.4, 3, 0.85); line(35, 33, 43, 42, 1, 1, true); });
  part(() => ell(52, 42, 4.2, 4, 1));
  // うさぎの指人形
  const dx = -bow * 6, dy = bow * 6;
  part(() => { poly([[49, 30], [56, 30], [57, 41], [48, 41]], 0.3); line(50, 32, 50, 40, 1, 1, true); line(48, 39.5, 57, 39.5, 1, 2, true); });
  for (const [ox, lean] of [[-4, -2], [4, 3]]) {
    part(() => {
      const bx = 53 + ox * 0.8 + dx, by = 20 + dy;
      const ex = bx + lean - bow * 6, ey = by - 11 + bow * 8;
      seg(bx, by, ex, ey, 2.6, 2.2, 1);
      seg(bx + (ex - bx) * 0.25, by + (ey - by) * 0.25, ex, ey + 1, 1, 0.8, 0.45);
    });
  }
  part(() => {
    const x = 53 + dx, y = 24 + dy;
    ell(x, y, 8, 7, 1);
    if (bow > 0.5) { line(x - 5, y, x - 2, y, 0, 2); line(x + 1.5, y, x + 4.5, y, 0, 2); }
    else { ell(x - 3, y - 1, 1.2, 1.7, 0); ell(x + 2.5, y - 1, 1.2, 1.7, 0); }
    dot(x - 0.3, y + 2, 0, 3);
    path([[x - 2, y + 4], [x - 0.3, y + 3], [x + 1.4, y + 4]], 0, 1);
    ell(x - 5.3, y + 2.5, 1.5, 1, 0.55); ell(x + 4.8, y + 2.5, 1.5, 1, 0.55);
  });
}
function top(f) {
  if (bowOf(f) > 0.4) { spark(62, 14, 3.5); spark(44, 9, 2.8); }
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
return nursery_teacher_mono;
},
function(){
const manga_artist_mono = (() => {
  // 漫画家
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
  const b = Math.abs(wob(f, 8));
  part(() => {
    poly([[19, 33], [43, 33], [50, 50], [13, 50]], x => cyl(13, 50, 0.45, 0.35)(x));
    path([[26, 34], [31, 40], [36, 34]], 0, 2, true);
  });
  // 頭
  part(() => {
    ell(30, 19 + b, 16, 14, 0.05);
    for (const [x, y, ex, ey] of [[18, 12, 11, 9], [23, 8, 20, 3], [33, 7, 36, 3], [42, 11, 49, 9], [45, 18, 50, 21]]) seg(x, y + b, ex, ey + b, 3, 0.6, 0.05);
    path([[20, 10 + b], [25, 7 + b], [30, 6.5 + b]], 0.8, 2, true);
  });
  part(() => {
    ell(30, 23 + b, 12.5, 11, 1);
    poly([[17, 18 + b], [43, 18 + b], [39, 20 + b], [35, 17 + b], [31, 21 + b], [27, 17 + b], [22, 20 + b]], 0.05);
  });
  // 鉢巻き
  part(() => {
    rect(16, 13 + b, 29, 4, cyl(16, 44, 0.85, 0.3));
    for (let x = 20; x < 44; x += 5) line(x, 16.5 + b, x + 2, 13 + b, 0.1, 2, true);
    ell(16, 15 + b, 2.6, 2.6, 0.8);
  });
  part(() => poly([[15, 16 + b], [7, 20 + b + wob(f, 4)], [11, 23 + b]], 0.8));
  // 丸眼鏡
  for (const x of [24, 36]) {
    ell(x, 24 + b, 5.8, 5.2, 0); ell(x, 24 + b, 4.4, 3.8, 1);
    ell(x, 24.3 + b, 1.5, 1.8, 0); dot(x - 0.5, 23.5 + b, 1, 1);
    const g = (f % 24) - 4;
    if (g > -4 && g < 4) line(x + g - 1.5, 27 + b, x + g + 2, 21.5 + b, 0.5, 2);
  }
  line(29, 23 + b, 31, 23 + b, 0, 3);
  ell(19, 31 + b, 2, 1.3, 0.6); ell(41, 31 + b, 2, 1.3, 0.6);
  path([[27, 31.5 + b], [29, 30.3 + b], [31, 31.5 + b], [33, 30.3 + b]], 0, 2);
  // 机
  part(() => {
    poly([[8, 44], [58, 44], [65, 55], [3, 55]], (x, y, sx, sy) => ((sy % 7 === 0 && (sx >> 3) % 3) ? 0.2 : y > 52 ? 0.55 : 0.72));
  });
  part(() => { rect(3, 55.5, 63, 4, 0.3); line(3, 55.5, 65, 55.5, 1, 1, true); });
  part(() => rect(6, 60, 5, 4, 0.15)); part(() => rect(57, 60, 5, 4, 0.15));
  // 原稿（コマ割り）
  part(() => {
    poly([[17, 45], [40, 45], [43, 55], [14, 55]], 1);
    path([[20, 47], [27, 47], [27, 50], [19, 50], [20, 47]], 0, 1, true);
    path([[30, 47], [38, 47], [39, 50], [30, 50], [30, 47]], 0, 1, true);
    line(19, 52.5, 34, 52.5, 0.2, 1, true); ell(23, 48.7, 1.4, 1, 0.3);
  });
  const t = f % 24;
  part(() => poly([[46, 47], [58, 47], [60, 54], [46, 54]], 0.5));
  part(() => { poly([[46, 46], [57, 46], [59, 52], [46, 52]], 1); line(48, 48, 55, 48, 0.2, 1, true); line(48, 50, 56, 50, 0.2, 1, true); });
  if (t < 14) {
    const a = t / 14 * Math.PI;
    part(() => {
      const ex = 52 + Math.cos(a) * 9, ey = 46 - Math.sin(a) * 22;
      poly([[50, 47], [ex, ey], [ex + 4, ey + 7], [55, 52]], 1);
      line(51, 47, ex, ey + 2, 0.25, 1, true); line(53, 49, ex + 2, ey + 5, 0.25, 1, true);
    });
  }
  // ペンを走らせる手
  const hx = 34 + wob(f, 8) * 4, hy = 46 + wob(f, 16);
  part(() => { seg(44, 36, 49, 44, 4.4, 3.6, 0.55); seg(49, 44, hx + 4, hy + 1, 3.6, 2.8, 0.55); line(45, 33, 51, 42, 1, 1, true); });
  part(() => { seg(hx - 4, hy + 5, hx + 2, hy - 10, 1.3, 1.3, 0.1); line(hx - 1, hy - 3, hx + 2, hy - 10, 1, 1, true); dot(hx - 4, hy + 6, 0, 2); });
  part(() => { ell(hx + 1, hy, 4.4, 3.8, 0.95); line(hx - 2, hy - 1, hx + 1, hy - 2, 0, 1, true); line(hx - 2, hy + 2, hx + 1, hy + 2, 0, 1, true); });
  part(() => seg(18, 36, 13, 47, 4.2, 3.4, 0.55));
  part(() => ell(16, 48, 4.2, 3, 0.95));
}
function top(f) {
  for (const off of [0, 12]) {
    const s = (f + off) % 24;
    if (s < 14) {
      const d = off ? 1 : -1;
      const x = 30 + d * (19 + s * 0.6), y = 16 - Math.sin(s / 14 * Math.PI) * 6 + s * 0.4;
      part(() => { ell(x, y, 2, 2, 1); poly([[x - 1.8, y - 0.8], [x, y - 4.5], [x + 1.8, y - 0.8]], 1); });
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
return manga_artist_mono;
},
function(){
const zashiki_warashi_mono = (() => {
  // 座敷童子
  const G = 72, OX = 2, OY = 3;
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
  const pale = f % 24 >= 14 && f % 24 < 22;
  const Y0 = wob(f, 2) * 1.2;
  const t = f % 24;
  const bounce = Math.sin(t / 24 * Math.PI) * 9;
  const squash = t < 2 || t > 22 ? 1 : 0;
  // 明滅は網点の薄さで表す
  const red = pale ? 0.75 : 0.28;
  const hair = pale ? 0.3 : 0.04;
  for (const [x, y, ph] of [[9, 14, 0], [58, 22, 3]]) {
    const by = y + wob(f, 2, ph) * 3;
    part(() => { ell(x, by, 3.4, 3.4, 1); seg(x, by - 2, x + wob(f, 4, ph) * 2, by - 8, 2.2, 0.5, 1); ell(x, by + 0.5, 1.4, 1.4, 0.55); });
  }
  for (const x of [25, 39]) {
    part(() => rect(x - 2, 52 + Y0, 5, 6, 0.9));
    part(() => ell(x, 59 + Y0, 4.5, 2.6, 1));
  }
  part(() => {
    poly([[23, 34 + Y0], [41, 34 + Y0], [47, 55 + Y0], [17, 55 + Y0]], x => cyl(17, 47, pale ? 0.85 : 0.6, 0.3)(x));
    line(19, 51 + Y0, 45, 51 + Y0, 0, 1, true); for (let x = 22; x < 45; x += 6) dot(x, 53 + Y0, 0, 2, true);
  });
  // 赤いちゃんちゃんこ
  part(() => {
    poly([[22, 33 + Y0], [29, 33 + Y0], [31, 40 + Y0], [31, 49 + Y0], [17, 49 + Y0]], x => cyl(17, 47, red, 0.3)(x));
    poly([[35, 33 + Y0], [42, 33 + Y0], [47, 49 + Y0], [33, 49 + Y0], [33, 40 + Y0]], x => cyl(17, 47, red, 0.3)(x));
    path([[29, 34 + Y0], [31, 40 + Y0], [31, 49 + Y0]], 1, 2, true); path([[35, 34 + Y0], [33, 40 + Y0], [33, 49 + Y0]], 1, 2, true);
    for (const [x, y] of [[22, 45], [26, 38], [40, 40], [42, 46]]) { dot(x, y + Y0, 1, 3, true); dot(x + 1.3, y + 0.5 + Y0, 1, 2, true); }
  });
  // おかっぱ頭と顔
  part(() => { ell(32, 19 + Y0, 17, 15, hair); rect(15, 19 + Y0, 35, 13, hair); });
  part(() => ell(32, 23 + Y0, 13, 11.5, pale ? 0.92 : 1));
  part(() => {
    poly([[18, 16 + Y0], [22, 9 + Y0], [42, 9 + Y0], [47, 16 + Y0], [47, 19 + Y0], [18, 19 + Y0]], hair);
    rect(15, 17 + Y0, 5, 15, hair); rect(45, 17 + Y0, 5, 15, hair);
    for (let x = 23; x <= 43; x += 5) line(x, 16.5 + Y0, x, 19 + Y0, 0.7, 1, true);
    path([[21, 13 + Y0], [27, 10 + Y0], [32, 9.5 + Y0]], 1, 2, true);
    line(16.5, 20 + Y0, 16.5, 28 + Y0, 0.7, 1, true);
  });
  part(() => { ell(45, 11 + Y0, 3, 2.6, red); dot(45, 11 + Y0, 1, 2); });
  const look = bounce > 5;
  for (const x of [26.5, 37.5]) {
    ell(x, 24 + Y0, 2.2, 2.8, 0); dot(x - 0.5, 23 + Y0 + (look ? 0 : 1), 1, 2);
  }
  ell(22.5, 29 + Y0, 2.6, 1.6, 0.6); ell(42.5, 29 + Y0, 2.6, 1.6, 0.6);
  path([[30, 29 + Y0], [32, 31 + Y0], [34, 29 + Y0]], 0, 2);
  // 毬
  const my = 45 + Y0 - bounce + squash;
  part(() => {
    const rx = 9 + squash, ry = 9 - squash;
    ell(32, my, rx, ry, sph(0.8, 0.6));
    for (const s of [-1, 1]) {
      const h = [], v = [];
      for (let k = -9; k <= 9; k += 2.25) {
        const w = Math.sqrt(Math.max(0, 1 - (k / 9) ** 2));
        h.push([32 + k, my + s * 3.5 * w]); v.push([32 + s * 4.5 * w, my + k]);
      }
      path(h, 0, 2, true); path(v, 0, 2, true);
    }
    ell(32, my, 2.4, 2.4, 0.1); dot(32, my, 1, 2);
  });
  const hy = 47 + Y0 - bounce * 0.35;
  for (const d of [-1, 1]) {
    part(() => { seg(32 + d * 11, 36 + Y0, 32 + d * 14, hy - 2, 3.8, 4.2, red); line(32 + d * 12, 36 + Y0, 32 + d * 15, hy - 4, 1, 1, true); });
    part(() => ell(32 + d * 11, hy + 2, 3.4, 3.2, 1));
  }
}
function top(f) {
  behind = true;
  for (let k = 0; k < 18; k++) {
    const a = k * Math.PI / 9 + f * Math.PI * 2 / N;
    if ((k + Math.floor(f / 3)) % 3 === 0) dot(32 + Math.cos(a) * 27, 34 + Math.sin(a) * 28, 0, 3);
  }
  behind = false;
  if (f % 24 >= 14 && f % 24 < 22) { spark(53, 45, 3.5); spark(10, 39, 2.8); }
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
return zashiki_warashi_mono;
},
function(){
const genbu_tortoise_mono = (() => {
  // 玄武 1bit 12fps 48コマ
  const K = 156 / 68, OX = 0, OY = -1;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    const w = sin(ph * 2);
    const scales = (lo, hi) => (x, y, s) => (mod(x + (R(y / 2) % 2) * 1.5, 3) < 0.6 || mod(y, 2.4) < 0.5) ? lo * s : lo + (hi - lo) * s + 0.15;
    part([C(24, 48, 22, 56, 4, 3.5), C(49, 47, 52, 54, 4, 3.5)], [0, 0.45]);
    const neck = [[50, 40], [57, 31], [53 + w, 22], [42 - w, 21], [35 + w, 16], [31 + w, 13]];
    part(CH(neck, 3.6, 3), scales(0.35, 0.85));
    const hx = 28 + w, hy = 12;
    part([E(hx, hy, 6.5, 4.8), E(hx - 4, hy + 1, 3.5, 2.6)], [0.45, 1.1]);
    dot(hx - 1.2, hy - 1, 1.9, 1.9, 0); dot(hx - 1.6, hy - 1.6, 0.7, 0.7, 1);
    ln([[hx - 7, hy + 2], [hx - 2, hy + 2.4], [hx, hy + 1.4]], 2, 0);
    dot(hx - 6, hy - 0.5, 0.5, 0.5, 0);
    if (t % 12 < 6) {
      const len = t % 12 < 2 || t % 12 > 3 ? 3 : 5;
      ln([[hx - 7.5, hy + 2], [hx - 8 - len, hy + 2], [hx - 9.5 - len, hy + 0.5]], 2, 0);
      ln([[hx - 8 - len, hy + 2], [hx - 9.5 - len, hy + 3.5]], 2, 0);
    }
    // dome shell with hex plates
    const dome = { x0: 14, y0: 25, x1: 56, y1: 47, f: (x, y) => (y > 47 ? -1 : lit((x - 35) / 21, (y - 47) / 22)) };
    part(dome, (x, y, s) => 0.02 + s * s * 0.42);
    const seams = [[[28, 33], [39, 33], [43, 39], [37, 44], [28, 44], [23, 39], [28, 33]], [[28, 33], [24, 27]], [[39, 33], [43, 28]], [[43, 39], [54, 39]], [[23, 39], [15, 40]], [[33.5, 33], [33.5, 25]], [[37, 44], [38, 47]], [[28, 44], [27, 47]]];
    for (const p of seams) ln(p, 4, 0);
    for (const p of seams) ln(p.map(q => [q[0] - 0.5, q[1] - 0.6]), 1.4, 0.85);
    ln([[27, 36], [31, 35], [36, 35.5]], 1.5, 1);
    ln([[19, 36], [22, 31]], 1.5, 1);
    part(C(16, 47, 54, 47, 2.6), [0.5, 1]);
    for (let x = 20; x < 54; x += 5) ln([[x, 45.5], [x - 0.8, 49]], 2, 0);
    // coiling serpent
    part(CH([[57, 33], [50, 39 + w], [40, 38], [31, 36 - w], [22, 31], [17, 33]], 2.6, 3.5), scales(0.45, 0.95), { h: 1 });
    part(CH([[55, 46], [60, 50], [59, 56], [55 + w * 2, 58]], 2.4, 1), scales(0.45, 0.95));
    // front legs
    part([C(19, 49, 17, 56, 4.5, 4)], [0.05, 0.7]);
    part([C(43, 50, 45, 57, 4.5, 4)], [0.05, 0.7]);
    for (const x of [14.5, 17.5, 20.5, 42, 45, 48]) dot(x, x > 30 ? 60 : 59, 1.1, 1.3, 1);
    // tortoise head
    part([C(19, 45, 13, 42, 4), E(12, 41, 7, 6)], [0.25, 0.95]);
    if (t % 24 > 20) ln([[8, 39], [11.5, 39.4]], 2, 0);
    else { dot(9.6, 39, 1.8, 1.8, 0); dot(9, 38.4, 0.7, 0.7, 1); }
    ln([[7.5, 37], [12, 36.5]], 2, 0);
    ln([[5.6, 43], [9, 44.6], [13, 44]], 2, 0);
    dot(6.6, 40.5, 0.6, 0.6, 0);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return genbu_tortoise_mono;
},
function(){
const quetzalcoatl_mono = (() => {
  // ケツァルコアトル 1bit 12fps 48コマ
  const K = 156 / 75, OX = 5, OY = 2;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    const bob = R(1.6 * sin(ph)), flap = sin(ph * 2), lift = R(flap * 5);
    const y = v => v + bob;
    const scales = (x, yy, s) => (mod(x + (Math.floor(yy / 2.2) % 2) * 1.6, 3.2) < 0.55 || mod(yy, 2.2) < 0.45) ? s * 0.25 : 0.2 + s * 0.75;
    for (const [sx, dir] of [[36, 1], [28, -1]]) {
      const X = v => sx + dir * v;
      for (let k = 4; k >= 0; k--) {
        const ex = X(25 - k * 3.6), ey = y(13 - lift + k * 7);
        part(C(X(7), y(27 - lift * 0.4 + k * 1.5), ex, ey, 4, 2), k % 2 ? [0.05, 0.55] : [0.5, 1.1]);
        ln([[X(9), y(27 - lift * 0.4 + k * 1.5)], [ex - dir * 2, ey + 0.6]], 1.3, k % 2 ? 0.9 : 0);
      }
      part(G([X(1), y(33)], [X(5), y(21 - lift * 0.5)], [X(17), y(15 - lift)], [X(26), y(11 - lift)], [X(18), y(23 - lift * 0.6)], [X(11), y(32)]), 0.85);
      part(C(X(4), y(23 - lift * 0.5), X(24), y(12 - lift), 2, 1), [0.3, 0.9]);
      for (let k = 0; k < 3; k++) ln([[X(6 + k * 4), y(27 - k * 3 - lift * 0.5)], [X(10 + k * 4), y(22 - k * 3 - lift * 0.7)]], 1.6, 0);
    }
    part(CH([[14, y(53)], [22, y(59)], [42, y(60)], [52, y(54)], [46, y(48)]], 2.2, 5), scales);
    for (let k = 0; k < 6; k++) ln([[22 + k * 4, y(61)], [24 + k * 4, y(62.4)]], 2, 1);
    part(CH([[46, y(48)], [30, y(52)], [19, y(47)], [24, y(41)], [36, y(41)]], 5), scales);
    for (let k = 0; k < 5; k++) ln([[21 + k * 5, y(50)], [24 + k * 5, y(53)]], 2.4, 1);
    part(C(14, y(53), 7, y(46 + flap * 2), 2.5, 1.2), [0.1, 0.6]);
    part(C(14, y(53), 6, y(53 + flap), 2.5, 1.2), [0.7, 1.1]);
    part(C(14, y(53), 9, y(59), 2.2, 1.2), [0.3, 0.8]);
    part(CH([[36, y(41)], [41, y(34)], [35, y(28)], [30, y(22)]], 5, 4.2), scales);
    const belly = [[33, y(41)], [38, y(34)], [32, y(28)], [28, y(24)]];
    part(CH(belly, 2.2), 1);
    for (const [bx, by] of [[34, 39], [36.5, 37], [37.5, 34], [36, 31.5], [33.5, 29.5], [31, 27]]) ln([[bx - 1.8, y(by) - 1], [bx + 1.8, y(by) + 1]], 1.3, 0);
    for (let k = 0; k < 7; k++) {
      const a = -1.9 + k * 0.52 + 0.08 * sin(ph * 3 + k);
      const ex = 30 + cos(a) * 14, ey = y(20 + sin(a) * 13);
      part(C(30, y(20), ex, ey, 3, 1.4), k % 2 ? [0.75, 1.1] : [0.1, 0.55]);
      ln([[30 + cos(a) * 8, y(20 + sin(a) * 7.5)], [ex - cos(a), ey - sin(a)]], 1.2, k % 2 ? 0 : 0.9);
    }
    part([E(27, y(19), 8, 7), E(19, y(21), 6.5, 4.5)], [0.4, 1.05], { h: 1 });
    if (t % 24 < 8) {
      part(C(25, y(26), 15, y(28), 2.6, 1.6), [0.3, 0.8]);
      ln([[14, y(25)], [25, y(24)]], 3, 0);
      dot(16.5, y(24.6), 0.7, 1.3, 1); dot(20.5, y(24.4), 0.7, 1.3, 1);
    } else ln([[13, y(23)], [20, y(24)], [26, y(22.6)]], 2, 0);
    dot(25.6, y(17.6), 2.8, 2.6, 0); dot(25.6, y(17.6), 1.9, 1.8, 1); dot(25.2, y(17.8), 0.8, 1.5, 0);
    ln([[21.5, y(15)], [26, y(13.4)], [30, y(15)]], 2.4, 0);
    dot(14.5, y(19.6), 0.8, 0.8, 0);
    spark(52, y(56), t % 24 < 12 ? 6 : 3);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return quetzalcoatl_mono;
},
function(){
const gnome_fairy_mono = (() => {
  // 大地の小人ノーム 1bit 12fps 48コマ
  const K = 156 / 74, OX = 4, OY = 4;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    const hop = t % 24 < 12 ? R(sin((t % 12) * PI / 12) * 2) : 0;
    const tip = 3 * sin(ph * 2);
    const y = v => v - hop;
    // pickaxe
    part(C(19, y(50), 52, y(19), 1.8), [0.2, 0.75]);
    part([CH([[52, y(19)], [45, y(12)], [36, y(10)]], 3, 0.8), CH([[52, y(19)], [59, y(26)], [61, y(36)]], 3, 0.8), E(52, y(19), 3.6, 3.6)], [0.25, 1.15]);
    dot(52, y(19), 1, 1, 0);
    part([E(25, 59, 7, 3.8), E(40, 59, 7, 3.8)], [0, 0.45]);
    dot(22, 57.6, 2, 0.8, 1); dot(37, 57.6, 2, 0.8, 1);
    // tunic
    part(G([22, y(37)], [43, y(37)], [47, 57 - hop], [18, 57 - hop]), (x, yy) => x < 25 ? 0.65 : x > 39 ? 0.2 : 0.4);
    part(Q(19, y(51), 28, 3), 0);
    part(Q(30, y(50), 5, 5), 1); dot(32, y(52), 0.9, 0.9, 0);
    part([E(20, y(30), 3.5, 4), E(44, y(30), 3.5, 4)], [0.6, 1]);
    part(E(32, y(29), 12, 9), [0.7, 1.15]);
    // beard
    part([G([20, y(32)], [44, y(32)], [44, y(41)], [39, y(47)], [35, y(46)], [32, y(52)], [28, y(46)], [24, y(47)], [20, y(40)]), E(22, y(37), 4, 4), E(42, y(37), 4, 4)], (x, yy) => x > 40 ? 0.8 : 1);
    for (const p of [[[25, 38], [26, 42], [28, 45]], [[31, 41], [33, 45], [32, 49]], [[39, 38], [38, 42], [36, 44.5]], [[22, 38], [23, 42]], [[42, 38], [41, 43]]]) ln(p.map(q => [q[0], y(q[1])]), 1.3, 0);
    part([E(26, y(34), 6.5, 3, 0.2), E(38, y(34), 6.5, 3, -0.2)], [0.85, 1.2]);
    part(E(32, y(31), 4, 3.6), [0.35, 1]);
    for (const ex of [26.5, 37.5]) {
      if (t % 24 > 20) ln([[ex - 2, y(26.6)], [ex + 2, y(26.6)]], 2, 0);
      else { dot(ex, y(26.4), 1.7, 2.2, 0); dot(ex - 0.5, y(25.6), 0.7, 0.7, 1); }
    }
    // pointed hat
    part(G([18, y(20)], [23, y(13)], [28, y(8)], [34 + tip, y(5)], [34, y(9)], [40, y(12)], [46, y(20)]), (x, yy) => x < 25 ? 0.65 : x > 37 ? 0.12 : 0.35, { h: 1 });
    part(C(34, y(7), 36 + tip * 1.6, y(5), 2.6, 1.8), [0.15, 0.7]);
    part(C(18, y(19), 46, y(19), 2), [0.05, 0.55]);
    ln([[25, y(15)], [30, y(10)]], 2, 1);
    part(E(20, y(46), 4, 4), [0.55, 1.1]);
    part(E(44, y(45), 3.5, 3.5), [0.5, 1]);
    function shroom(x, base, rx, grow) {
      part(C(x, base - 1, x, base - 4 - grow, 2, 1.8), [0.75, 1.1]);
      const cy = base - 6 - grow;
      part(E(x, cy, rx, 3.6), [0, 0.5], { h: 1 });
      dot(x - 2, cy - 1, 1.2, 1, 1); dot(x + 1.4, cy - 1.8, 0.9, 0.8, 1); dot(x + 2.2, cy + 0.8, 0.8, 0.8, 1);
    }
    shroom(10, 62, 6, R(1 + sin(ph)));
    shroom(55, 62, 6.5, R(1 - sin(ph)) * 2);
    shroom(49, 62, 3.5, -1);
    ln([[5, 62], [60, 62]], 2, 0);
    for (let x = 7; x < 60; x += 5) ln([[x, 62], [x + 1, 60.4]], 1.6, 0);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return gnome_fairy_mono;
},
function(){
const greenhouse_vinyl_mono = (() => {
  // ビニールハウス 1bit 12fps 48コマ
  const K = 156 / 71, OX = 2, OY = -5;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    const fl = x => sin(ph * 2 + x * 0.3) * 0.9;
    part(G([5, 52], [26, 63], [64, 49], [42, 40]), (x, y) => mod(x + y * 2, 7) < 2 ? 0.1 : 0.45);
    // side membrane
    const top = x => { const k = (x - 20) / 41; return 28 - k * 9 + (k > 0.05 && k < 0.95 ? fl(x) : 0); };
    const base = x => 56 - (x - 20) / 41 * 9;
    const side = [];
    for (let x = 20; x <= 61; x += 3.4167) side.push([x, top(x)]);
    for (let x = 61; x >= 20; x -= 41) side.push([x, base(x)]);
    part(G(...side), (x, y) => {
      const q = (y - top(x)) / (base(x) - top(x));
      if (q < 0.16) return 1;
      if (mod(x - y * 0.6, 13) < 1.3) return 1;
      return q > 0.82 ? 0.55 : q < 0.34 ? 0.9 : 0.75;
    });
    // strawberry: tapered body, pale seeds, leaf crown
    function berry(x, y, k) {
      part([E(x, y + 1.2 * k, 2.3 * k, 1.8 * k), G([x - 2.3 * k, y + 1.4 * k], [x + 2.3 * k, y + 1.4 * k], [x, y + 5.2 * k])], 0.28, { o: 1, h: 1 });
      for (const [dx, dy] of [[-1, 1.2], [0.9, 1.6], [-0.1, 3]]) dot(x + dx * k, y + dy * k, 0.45, 0.45, 1);
      ln([[x - 2.2 * k, y - 0.6 * k], [x, y + 0.4 * k], [x + 2.2 * k, y - 0.6 * k]], 2, 0);
      ln([[x, y + 0.4 * k], [x, y - 1.6 * k]], 2, 0);
    }
    for (let row = 0; row < 2; row++) {
      for (let x = 37 + row * 2; x < 59; x += 6.4) berry(x, 48.6 - (x - 20) * 0.22 - row * 7.6, 0.95);
    }
    for (const k of [0.34, 0.67, 1]) {
      const x = 20 + k * 41;
      ln([[x, top(x) + 0.5], [x + 1, top(x) + 8], [x + 1, base(x)]], 2.4, 0);
    }
    ln([[21, 33], [60, 24]], 1.4, 0);
    // front arch and doorway
    part(G([5, 55], [5, 43], [8, 35], [13, 30], [20, 28], [27, 30], [32, 35], [35, 43], [35, 55]), (x, y) => y < 37 ? 1 : 0.82);
    part(G([9, 55], [9, 43], [13, 36], [20, 33], [27, 36], [31, 43], [31, 55]), (x, y) => y > 48 ? 0.3 : 0.08);
    for (const [x, y] of [[13.4, 41], [26.6, 41], [13, 49], [27, 49]]) berry(x, y, 1);
    ln([[20, 33], [20, 55]], 2.6, 1);
    const arc = [];
    for (let k = 0; k <= 12; k++) arc.push([20 + cos(k * PI / 12) * 15, 55 - sin(k * PI / 12) * 27]);
    part(CH(arc, 1.6), [0.7, 1.15]);
    ln([[4, 55.6], [36, 55.6]], 3, 0);
    const dew = [[26, 31], [45, 26], [55, 31], [10, 36]];
    const n = Math.floor(t / 12);
    spark(dew[n][0], dew[n][1], t % 12 < 3 || t % 12 > 8 ? 3 : 7);
    spark(dew[(n + 2) % 4][0], dew[(n + 2) % 4][1], 2);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return greenhouse_vinyl_mono;
},
function(){
const thatched_tea_stall_mono = (() => {
  // 峠の茶屋 1bit 12fps 48コマ
  const K = 156 / 76, OX = 0, OY = 3;
  // ---- 1bit kit: tone buffer + 4x4 ordered dither + inner rim lines ----
  const S = 156, NN = S * S, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const T = new Float32Array(NN), M = new Uint8Array(NN), V = new Float32Array(NN);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, R = Math.round;
  const mod = (a, n) => ((a % n) + n) % n;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (a, b) => {
    let h = Math.imul(R(a), 374761393) + Math.imul(R(b), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const DISC = [[], [-1, 1, -S, S], [-1, 1, -S, S, -S - 1, -S + 1, S - 1, S + 1, -2, 2, -2 * S, 2 * S]];
  const DX = x => (x + OX + 0.5) * K, DY = y => (y + OY + 0.5) * K;
  const post = [];
  // ---- primitives (design coords): f returns shade 0..1 inside, -1 outside ----
  function lit(nx, ny) {
    const d = nx * nx + ny * ny;
    return d > 1 ? -1 : lim((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.6) / 1.7);
  }
  function E(cx, cy, rx, ry, a = 0) {
    const c = cos(a), s = sin(a), bx = a ? Math.max(rx, ry) : rx, by = a ? bx : ry;
    return { x0: cx - bx, y0: cy - by, x1: cx + bx, y1: cy + by, f: (x, y) => {
      const dx = x - cx, dy = y - cy;
      return lit((dx * c + dy * s) / rx, (dy * c - dx * s) / ry);
    } };
  }
  function C(ax, ay, bx, by, r0, r1 = r0) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    return { x0: Math.min(ax, bx) - m, y0: Math.min(ay, by) - m, x1: Math.max(ax, bx) + m, y1: Math.max(ay, by) + m, f: (x, y) => {
      let t = ((x - ax) * dx + (y - ay) * dy) / L;
      t = lim(t);
      const r = r0 + (r1 - r0) * t;
      return lit((x - ax - dx * t) / r, (y - ay - dy * t) / r);
    } };
  }
  function CH(p, r0, r1 = r0) {
    const n = p.length - 1, a = [];
    for (let k = 0; k < n; k++) a.push(C(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n));
    return a;
  }
  function G(...p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return { x0: a, y0: b, x1: c, y1: d, f: (x, y) => {
      let ins = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? lim(0.98 - 0.65 * (y - b) / (d - b || 1) - 0.3 * (x - a) / (c - a || 1)) : -1;
    } };
  }
  // pixel-block rectangle: covers the cells x..x+w-1, y..y+h-1
  function Q(x, y, w, h, r = 0) {
    const a = x - 0.5, b = y - 0.5, c = a + w, d = b + h;
    return { x0: a, y0: b, x1: c, y1: d, f: (px, py) => {
      if (px < a || px > c || py < b || py > d) return -1;
      if (r) {
        const qx = px < a + r ? a + r : px > c - r ? c - r : px, qy = py < b + r ? b + r : py > d - r ? d - r : py;
        if ((px - qx) * (px - qx) + (py - qy) * (py - qy) > r * r) return -1;
      }
      return lim(0.98 - 0.65 * (py - b) / (d - b) - 0.3 * (px - a) / (c - a));
    } };
  }
  // paint a union of primitives. tone: number | [lo, hi] | fn(x, y, shade) (null keeps the pixel)
  // o: rim px (0..2), h: white halo, clip: only over painted pixels
  function part(g, tone, opt = {}) {
    const list = Array.isArray(g) ? g.flat(3) : [g];
    let ax = S, ay = S, bx = -1, by = -1;
    for (const p of list) {
      const x0 = Math.max(1, Math.floor(DX(p.x0)) - 1), x1 = Math.min(S - 2, Math.ceil(DX(p.x1)) + 1);
      const y0 = Math.max(1, Math.floor(DY(p.y0)) - 1), y1 = Math.min(S - 2, Math.ceil(DY(p.y1)) + 1);
      for (let Y = y0; Y <= y1; Y++) {
        const y = (Y + 0.5) / K - OY - 0.5;
        for (let X = x0; X <= x1; X++) {
          const s = p.f((X + 0.5) / K - OX - 0.5, y);
          if (s < 0) continue;
          const i = Y * S + X;
          if (!M[i] || s > V[i]) V[i] = s;
          M[i] = 1;
        }
      }
      if (x0 < ax) ax = x0;
      if (y0 < ay) ay = y0;
      if (x1 > bx) bx = x1;
      if (y1 > by) by = y1;
    }
    const off = DISC[opt.o === undefined ? 2 : opt.o], kind = typeof tone;
    for (let Y = ay; Y <= by; Y++) {
      for (let X = ax; X <= bx; X++) {
        const i = Y * S + X;
        if (!M[i] || (opt.clip && T[i] < 0)) continue;
        let edge = false;
        for (let k = 0; k < off.length; k++) if (!M[i + off[k]]) { edge = true; break; }
        let v;
        if (edge) {
          v = 0;
          if (opt.h) for (let k = 0; k < DISC[2].length; k++) { const j = i + DISC[2][k]; if (!M[j] && T[j] >= 0) T[j] = 1; }
        } else if (kind === "number") v = tone;
        else if (kind === "function") v = tone((X + 0.5) / K - OX - 0.5, (Y + 0.5) / K - OY - 0.5, V[i]);
        else v = tone[0] + (tone[1] - tone[0]) * V[i];
        if (v !== null) T[i] = lim(v);
      }
    }
    for (let Y = ay; Y <= by; Y++) M.fill(0, Y * S + ax, Y * S + bx + 1);
  }
  // polyline of device width w (no rim)
  function ln(p, w, v) {
    const r = w / 2;
    for (let k = 0; k < p.length - 1; k++) {
      const ax = DX(p[k][0]), ay = DY(p[k][1]), dx = DX(p[k + 1][0]) - ax, dy = DY(p[k + 1][1]) - ay, L = dx * dx + dy * dy || 1;
      const x0 = Math.max(1, Math.floor(Math.min(ax, ax + dx) - r)), x1 = Math.min(S - 2, Math.ceil(Math.max(ax, ax + dx) + r));
      const y0 = Math.max(1, Math.floor(Math.min(ay, ay + dy) - r)), y1 = Math.min(S - 2, Math.ceil(Math.max(ay, ay + dy) + r));
      for (let Y = y0; Y <= y1; Y++) {
        for (let X = x0; X <= x1; X++) {
          const t = lim(((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L);
          const ex = X + 0.5 - ax - dx * t, ey = Y + 0.5 - ay - dy * t;
          if (ex * ex + ey * ey <= r * r + 0.05) T[Y * S + X] = v;
        }
      }
    }
  }
  const dot = (x, y, rx, ry, v) => part(E(x, y, rx, ry), v, { o: 0 });
  // twinkle drawn above everything; r = arm length in device px
  function spark(x, y, r) { post.push([R(DX(x)), R(DY(y)), R(r)]); }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) out[Y * S + X] = c; }
  function clear() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let Y = 1; Y < S - 1; Y++) {
      for (let X = 1; X < S - 1; X++) {
        const i = Y * S + X, v = T[i];
        if (v >= 0) out[i] = v > THR[(Y & 3) * 4 + (X & 3)] ? WHITE : BLACK;
        else if (T[i - 1] >= 0 || T[i + 1] >= 0 || T[i - S] >= 0 || T[i + S] >= 0) out[i] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const a = Math.abs(k) > r;
        if (!a) { set(X + k, Y - 1, BLACK); set(X + k, Y + 1, BLACK); set(X - 1, Y + k, BLACK); set(X + 1, Y + k, BLACK); }
      }
      set(X - r - 1, Y, BLACK); set(X + r + 1, Y, BLACK); set(X, Y - r - 1, BLACK); set(X, Y + r + 1, BLACK);
      for (let k = -r; k <= r; k++) { set(X + k, Y, WHITE); set(X, Y + k, WHITE); }
      set(X - 1, Y - 1, WHITE); set(X + 1, Y + 1, WHITE); set(X + 1, Y - 1, WHITE); set(X - 1, Y + 1, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function scene(t, ph) {
    const wave = x => sin(ph * 2 - x * 0.7) * 1.4;
    part(Q(12, 26, 30, 28), (x, y) => y < 32 ? 0.05 : mod(x, 8) < 0.8 ? 0 : 0.2);
    part(Q(19, 33, 24, 10), (x, y) => mod(y, 5) > 4 ? 0.8 : 0.08);
    for (const x of [22, 30, 38]) part(Q(x, 34, 4, 4, 1), [0.8, 1.1], { o: 1 });
    part([Q(14, 25, 3, 34)], (x) => x < 14.4 ? 1 : 0.55);
    part([Q(39, 25, 3, 34)], (x) => x < 39.4 ? 1 : 0.45);
    // thatched roof
    part(G([5, 29.5], [12, 10], [38, 10], [46, 29.5]), (x, y) => {
      const skew = x + (x - 25) * (29 - y) * 0.035;
      if (mod(y + rnd(x * 1.3, 3) * 1.6, 6.2) < 1) return 0.1;
      if (mod(skew, 2.2) < 0.55) return 0.15;
      return y < 20 && x < 24 ? 0.95 : y > 25 ? 0.6 : 0.78;
    });
    for (let x = 6.5; x < 45; x += 2.6) ln([[x, 29], [x - 0.3, 31 + rnd(x * 3, 1)]], 2, 0);
    part(C(13, 10, 37, 10, 3), [0, 0.6]);
    for (let x = 16; x < 37; x += 7) ln([[x, 7.4], [x, 12.6]], 3, 1);
    // banner
    part(Q(5, 31, 2, 30), [0.2, 0.8]);
    const up = [], dn = [];
    for (let x = 7; x <= 15; x += 1) {
      const d = wave(x) * (x - 7) / 6;
      up.push([x - 0.5, 31.5 + d]); dn.unshift([x - 0.5, 48 + d]);
    }
    part(G(...up, ...dn), (x, y) => {
      const q = y - wave(x) * (x - 7) / 6;
      if (q < 35 || q > 45) return 1;
      return Math.abs(x - 10.5) < 1.5 && Math.abs(q - 40) < 1.6 ? 1 : 0.18;
    });
    // red felt bench
    part(Q(17, 51, 30, 3), 0.9);
    part(Q(17, 54, 30, 5), (x) => mod(x, 6) < 0.8 ? 0 : 0.3);
    part([Q(19, 59, 3, 4), Q(43, 59, 3, 4)], [0, 0.4]);
    // kettle and cup
    part(E(26, 47.6, 5.2, 4), [0, 0.6], { h: 1 });
    part(C(30, 47, 34, 45, 1.4, 1), 0.2, { o: 1 });
    part(Q(24, 42, 4, 2), 0, { o: 0 });
    dot(23.6, 46, 1.2, 0.9, 1);
    part(Q(36, 46, 5, 5, 1), 1);
    ln([[36.4, 47.4], [40, 47.4]], 2, 0);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24;
      const x = 34 + sin(u * 6 + k) * 2, y = 43 - u * 11;
      part(E(x, y, 1.5 - u * 0.6, 1.7 - u * 0.6), 1, { o: 0 });
      ln([[x + 0.8, y + 1.2], [x + 1.4, y - 0.4]], 1.4, 0);
    }
    // field umbrella
    part(Q(51, 22, 2, 41), [0.3, 0.9]);
    part(G([33, 34], [38, 24], [45, 18], [52, 16], [59, 18], [66, 24], [71, 34]), (x, y) => {
      const s = (x - 52) / (y - 13);
      const odd = mod(Math.floor(s * 2.6 + 30), 2);
      return odd ? (x < 52 ? 0.5 : 0.3) : (x < 52 ? 0.14 : 0.04);
    }, { h: 1 });
    for (const ex of [35, 41, 47, 57, 63, 69]) ln([[52, 16], [(ex + 52) / 2, 22], [ex, 33]], 1.3, 1);
    ln([[33.5, 33], [70.5, 33]], 2.4, 0);
    for (let x = 36; x < 70; x += 4) { ln([[x, 34], [x, 36]], 3.6, 0); dot(x, 35, 0.6, 0.9, 1); }
    part(Q(50, 13, 4, 4, 1.5), [0.6, 1.2]);
  }
  return function(frame = 0) {
    const t = mod(frame, 48);
    clear();
    scene(t, t * PI / 24);
    return flush();
  };
})();
return thatched_tea_stall_mono;
}
]);
