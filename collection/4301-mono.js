window.pixelBatch("4301-mono",[
function(){
const mentaiko_rice_mono = (() => {
  // 明太子ご飯
  const G = 68, OX = -1, OY = -1;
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
  // 藍の茶碗の口
  part(() => ell(34, 36, 27, 7, 1));
  ell(34, 36, 24, 5, 0.25);
  // ご飯（白地に米粒の影）
  part(() => {
    ell(34, 34, 23, 12, (x, y, sx, sy, nx, ny) => (ny + nx * 0.5 > 0.55 ? 0.7 : 1));
    for (let k = 0; k < 40; k++) {
      const x = 14 + (k * 17) % 41, y = 25 + (k * 11) % 16;
      path([[x, y], [x + 0.8, y + 0.7], [x + 1.6, y + 0.5]], 0, 1, true);
    }
  });
  // 茶碗の胴（藍は濃い網点、青海波を白抜き）
  part(() => {
    const body = cyl(7, 61, 0.2, 0.3);
    poly([[7, 36], [61, 36], [59, 45], [52, 54], [44, 59], [24, 59], [16, 54], [9, 45]], (x, y) => {
      const lip = 36 + 7 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 27.5) ** 2));
      if (y < lip - 0.8) return -1;
      if (y < lip + 1.2) return 1;
      if (y < lip + 2) return 0;
      return body(x);
    });
    for (let x = 10; x < 56; x += 10) {
      const y = 50 + (x > 16 && x < 46 ? 2 : -1);
      path([[x, y], [x + 1.5, y - 2.5], [x + 4, y - 3.2], [x + 6.5, y - 2.5], [x + 8, y]], 1, 2, true);
      path([[x + 2.5, y], [x + 4, y - 1.3], [x + 5.5, y]], 1, 1, true);
    }
  });
  part(() => rect(25, 60, 19, 3.4, cyl(25, 43, 0.3, 0.5)));
  // 明太子（中間の網点と黒い粒）
  part(() => {
    seg(20, 30, 33, 25, 4.5, 7, 0.45);
    seg(33, 25, 47, 27, 7, 3.5, 0.45);
    seg(21, 28, 33, 23, 2.5, 4, 0.7, true);
    seg(33, 23, 44, 25, 4, 1.5, 0.7, true);
    path([[24, 25], [31, 20.5], [38, 21]], 1, 2, true);
    path([[19, 33], [28, 32], [35, 30], [45, 31]], 0, 2, true);
    for (let k = 0; k < 30; k++) {
      const x = 20 + (k * 7) % 27, y = 21 + (k * 13) % 11;
      const lit = (Math.floor(f / 4) + k) % 6 === 0;
      if (lit) { dot(x, y, 1, 3, true); dot(x + 1, y + 1, 0, 2, true); }
      else dot(x, y, k % 2 ? 0 : 1, k % 2 ? 2 : 1, true);
    }
  });
  part(() => { ell(50, 31, 3.5, 3, sph(0.55, 0.6)); dot(49, 30, 1, 3, true); });
  part(() => ell(54.5, 34.5, 1.5, 1.5, 0.5));
  part(() => ell(16.5, 34.5, 1.5, 1.5, 0.5));
}
function top(f) {
  steam(23, 17, f, 0, 12); steam(36, 14, f, 9, 9); steam(47, 17, f, 16, 11);
  if (f % 12 < 6) spark(30, 23, 3);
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
return mentaiko_rice_mono;
},
function(){
const kiritanpo_hotpot_mono = (() => {
  // きりたんぽ鍋
  const G = 76, OX = 3, OY = 4;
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
  const bob = k => Math.round(wob(f, 4, k));
  part(() => ell(7, 39, 5, 4, 0.2)); part(() => ell(61, 39, 5, 4, 0.2));
  part(() => ell(34, 37, 28, 12, (x, y) => (y < 30 ? 0.55 : 0.25)));
  part(() => ell(34, 37, 24, 9, (x, y, sx, sy) => ((sx + 2 * sy) % 9 === 0 ? 1 : 0.35)));
  // 舞茸（扇形のひだ）
  part(() => {
    const d = bob(0);
    for (const [x, y, rx] of [[18, 30, 6], [24, 26, 5], [15, 35, 5]]) {
      ell(x, y + d, rx, 4.5, 0.3);
      for (let a = -2; a <= 2; a++) line(x, y + d + 3, x + a * 2.2, y + d - 3 + Math.abs(a), 1, 1, true);
    }
  });
  const tube = (x0, y0, x1, y1, d) => part(() => {
    seg(x0, y0 + d, x1, y1 + d, 4.6, 4.6, (x, y, sx, sy, nx, ny) => (nx + ny > 0.5 ? 0.55 : 1));
    for (const t of [0.22, 0.52, 0.8]) {
      const x = x0 + (x1 - x0) * t, y = y0 + d + (y1 - y0) * t;
      seg(x - 2, y + 0.5, x + 3, y - 1.5, 1.6, 1.6, 0.2, true);
      line(x - 1, y, x + 2, y - 1, 0, 2, true);
    }
    ell(x1, y1 + d, 4.4, 4.4, 1); ell(x1, y1 + d, 2.8, 2.8, 0); ell(x1, y1 + d, 1.5, 1.5, 0.3);
  });
  tube(30, 39, 38, 18, bob(1));
  tube(41, 40, 52, 24, bob(2.5));
  // 芹
  part(() => {
    const d = bob(4);
    for (const [x, y] of [[45, 40], [50, 37], [55, 39], [52, 42], [23, 42]]) {
      line(x, y + d + 4, x + 1, y + d, 0, 3);
      ell(x - 1.5, y + d - 1, 3, 2.3, 0.75); ell(x + 3, y + d, 2.6, 2.1, 0.55);
      line(x - 3, y + d - 1, x, y + d - 0.5, 0, 1, true);
    }
  });
  part(() => { const d = bob(3); ell(19, 40 + d, 6, 4.5, sph(0.8, 0.5)); path([[16, 41 + d], [19, 42 + d], [22, 40 + d]], 0, 1, true); dot(17, 39 + d, 1, 2); });
  part(() => { const d = bob(5); ell(32, 42 + d, 6, 4, sph(0.8, 0.5)); path([[29, 43 + d], [33, 42 + d], [35, 43 + d]], 0, 1, true); });
  // 土鍋の手前（黒くつやのある胴）
  part(() => {
    const body = cyl(6, 62, 0.08, 0.3);
    poly([[6, 38], [62, 38], [60, 48], [53, 58], [45, 62], [23, 62], [15, 58], [8, 48]], (x, y) => {
      const lip = 37 + 11 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 28.5) ** 2));
      if (y < lip - 2) return -1;
      if (y < lip) return 0.8;
      if (y < lip + 1) return 0;
      return body(x);
    });
    for (let x = 14; x < 52; x += 1) line(x, 55 + Math.sin(x * 0.7) * 1.2, x + 1, 55 + Math.sin((x + 1) * 0.7) * 1.2, 1, 2, true);
    path([[13, 48], [17, 55], [22, 58]], 1, 2, true);
  });
}
function top(f) {
  for (let k = 0; k < 7; k++) {
    const t = (f + k * 5) % 16;
    const x = [13, 27, 39, 56, 25, 47, 37][k], y = [39, 44, 45, 39, 34, 44, 34][k];
    if (t < 10) part(() => { ell(x, y, 1 + t * 0.14, 1 + t * 0.14, 1); dot(x, y, t > 4 ? 0 : 1, 2); });
  }
  steam(15, 22, f, 3, 14); steam(29, 14, f, 12, 9); steam(58, 24, f, 19, 14);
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
return kiritanpo_hotpot_mono;
},
function(){
const hoto_noodles_mono = (() => {
  // ほうとう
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

function scene(f) {
  const bob = k => Math.round(wob(f, 4, k));
  // 立てた木の蓋
  part(() => {
    ell(56, 38, 7, 19, 0.45);
    ell(55, 38, 5, 17, (x, y) => (Math.sin(x * 2.2 + Math.sin(y * 0.2) * 2) > 0.75 ? 0.15 : 0.82));
    seg(59, 30, 59, 46, 2, 2, 0.3);
    line(58, 30, 58, 45, 1, 1);
  });
  part(() => seg(8, 37, 6, 29, 2, 2, 0.2)); part(() => seg(48, 37, 50, 29, 2, 2, 0.1));
  part(() => ell(28, 37, 23, 10, 0.2));
  part(() => ell(28, 37, 20, 8, (x, y, sx, sy) => ((sx * 3 + sy * 5) % 17 === 0 ? 1 : 0.42)));
  const noodle = (x0, y0, len, amp, ph) => part(() => {
    for (let k = 0; k <= len; k++) {
      const y = y0 + amp * Math.sin(k * 0.35 + ph) + bob(ph);
      rect(x0 + k, y, 1.2, 4, 1);
      line(x0 + k, y + 2.6, x0 + k + 1, y + 2.6, 0.55, 2, true);
    }
  });
  noodle(12, 33, 24, 2, 0);
  part(() => {
    const d = bob(2);
    ell(19, 30 + d, 7, 4, 0.3); ell(19, 33 + d, 3, 3, 1);
    path([[14, 29 + d], [19, 27.5 + d], [24, 29 + d]], 1, 1, true);
  });
  const squash = (x, y, d) => part(() => {
    poly([[x - 7, y + d + 3], [x - 3, y + d - 5], [x + 6, y + d - 2], [x + 5, y + d + 5]], 0.7);
    poly([[x - 5, y + d + 2], [x - 2, y + d - 3], [x + 4, y + d - 1], [x + 1, y + d + 2]], 0.95, true);
    seg(x - 3, y + d - 5, x + 6, y + d - 2, 1.4, 1.4, 0.1, true);
  });
  squash(33, 30, bob(1));
  squash(41, 37, bob(3));
  part(() => {
    const d = bob(5);
    for (const [x, y] of [[12, 34], [18, 37]]) { ell(x, y + d, 3.4, 2.8, 0.35); ell(x, y + d, 1.7, 1.4, 1); dot(x, y + d, 0, 2); }
  });
  noodle(20, 39, 22, 2, 2.4);
  noodle(8, 40, 18, 1.6, 4.2);
  // 箸ですくい上げた麺
  const lift = bob(1.5);
  for (const x of [17, 24]) {
    part(() => {
      for (let y = 22; y <= 40; y += 0.5) {
        const w = Math.sin(y * 0.45 + x) * 1.6;
        rect(x + w + lift, y + lift, 4.2, 1, 1);
        dot(x + w + 3 + lift, y + lift, 0.5, 2, true);
      }
    });
  }
  part(() => seg(7 + lift, 15 + lift, 30 + lift, 25 + lift, 0.8, 1.2, 0.3));
  part(() => seg(8 + lift, 20 + lift, 30 + lift, 28 + lift, 0.8, 1.2, 0.3));
  // 鉄鍋
  part(() => {
    const body = cyl(5, 51, 0.08, 0.25);
    poly([[5, 38], [51, 38], [50, 49], [43, 58], [36, 61], [20, 61], [13, 58], [6, 49]], (x, y) => {
      const lip = 37 + 9.5 * Math.sqrt(Math.max(0, 1 - ((x - 28) / 23.5) ** 2));
      if (y < lip - 2) return -1;
      if (y < lip) return 1;
      if (y < lip + 1) return 0;
      return body(x);
    });
    for (let x = 10; x <= 46; x += 6) { dot(x, 52, 1, 3, true); }
    path([[10, 48], [14, 56], [19, 58]], 1, 2, true);
  });
  part(() => rect(16, 61, 4, 2, 0.2)); part(() => rect(36, 61, 4, 2, 0.2));
}
function top(f) {
  steam(14, 23, f, 0, 16); steam(27, 20, f, 8, 15); steam(40, 23, f, 16, 16);
  steam(21, 19, f, 13, 13); steam(34, 16, f, 2, 10);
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
return hoto_noodles_mono;
},
function(){
const imo_kenpi_mono = (() => {
  // 芋けんぴ
  const G = 68, OX = -2, OY = -1;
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

let gloss = 0;
const stick = (x0, y0, x1, y1) => part(() => {
  seg(x0, y0, x1, y1, 2.3, 2.3, (x, y, sx, sy, nx, ny) => (nx + ny > 0.3 ? 0.3 : 0.68));
  line(x0 - 0.9, y0 - 0.3, x1 - 0.9, y1 - 0.3, 1, 2, true);
  dot(x1, y1, 1, 3, true);
  // 飴のつや
  for (let y = 7; y < 30; y += 0.5) ell(gloss - (y - 7), y, 1.2, 0.8, 1, true);
});
function scene(f) {
  gloss = (f % 24) * 3 + 8;
  stick(25, 36, 14, 14); stick(31, 36, 27, 9); stick(41, 36, 52, 13);
  stick(36, 36, 41, 8); stick(22, 36, 9, 24); stick(46, 36, 59, 25);
  stick(28, 36, 19, 10); stick(39, 36, 34, 12); stick(43, 36, 47, 18);
  stick(33, 36, 35, 17); stick(23, 36, 22, 18);
  // 紙袋
  part(() => {
    const body = cyl(13, 55, 0.55, 0.35);
    poly([[13, 31], [17, 28], [21, 32], [26, 28], [31, 32], [36, 28], [41, 32], [46, 28], [51, 32], [55, 29], [52, 63], [16, 63]], x => body(x));
    line(16, 37, 53, 37, 0, 2, true); line(16, 39, 53, 39, 1, 2, true);
    line(21, 39, 19, 61, 0, 1, true); line(48, 39, 50, 61, 0, 1, true);
  });
  // 丸い芋の印
  part(() => {
    ell(34, 50, 10, 9, 1);
    seg(29, 53, 39, 47, 2.6, 3.4, 0.3);
    line(29, 52, 37, 47, 1, 2, true);
    ell(41, 45, 2.8, 1.9, 0); dot(28, 54.5, 0, 3);
  });
}
function top(f) {
  const t = f % 24, up = t < 16 ? Math.sin(t / 16 * Math.PI) : 0;
  const cx = 51 + up * 4, cy = 27 - up * 18;
  const ang = -1.1 + (t < 16 ? t / 16 * Math.PI : 0);
  stick(cx - Math.cos(ang) * 6, cy - Math.sin(ang) * 6 + 2, cx + Math.cos(ang) * 6, cy + Math.sin(ang) * 6 + 2);
  if (f % 24 >= 16) spark(11, 10, 3.5);
  if (f % 24 < 8) spark(59, 41, 3.5);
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
return imo_kenpi_mono;
},
function(){
const yatsuhashi_mono = (() => {
  // 生八ツ橋
  const G = 72, OX = 1, OY = 0;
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
  part(() => ell(34, 47, 31, 16, 0.3));
  part(() => {
    ell(34, 45, 27, 13, 0.72);
    for (let k = 0; k < 5; k++) {
      const y = 37 + k * 4.5;
      path([[8, y], [22, y + 1], [36, y - 0.5], [60, y + 1]], 0.15, 1, true);
    }
  });
  const sweet = (cx, by, matcha, idx) => {
    const t = (f - idx * 6 + N) % 24;
    const d = t < 3 ? 2 : t < 6 ? -2 : t < 9 ? 1 : 0;
    part(() => {
      const top2 = by - 22 + d, w = 14 + (d > 0 ? 1 : 0) - (d < 0 ? 1 : 0);
      poly([[cx - w + 1, by - 1], [cx + w - 1, by - 1], [cx + w - 3, by + 4], [cx - w + 3, by + 4]], 0.05);
      dot(cx - 6, by + 2, 1, 2, true); dot(cx + 3, by + 2.5, 1, 2, true); dot(cx + 8, by + 1.5, 1, 1, true);
      poly([[cx - w - 1, by], [cx - 2, top2 + 1], [cx, top2], [cx + 2, top2 + 1], [cx + w + 1, by], [cx + w - 2, by + 1], [cx - w + 2, by + 1]], (x, y) => {
        const u = (x - cx) * 0.7 + (y - by + 11);
        return matcha ? (u < -6 ? 0.75 : u < 6 ? 0.55 : 0.35) : (u < -6 ? 1 : u < 6 ? 0.92 : 0.72);
      });
      line(cx - w + 3, by - 2, cx - 2, top2 + 3, 1, 2, true);
      line(cx - w + 2, by - 1, cx + w - 3, by - 1, 0, 1, true);
      for (let k = 0; k < 14; k++) {
        const x = cx - 8 + (k * 7) % 17, y = by - 13 + d + (k * 5) % 11;
        dot(x, y, matcha ? k % 2 : 0, matcha ? 2 : 1, true);
      }
    });
  };
  sweet(21, 33, false, 0);
  sweet(47, 33, true, 1);
  sweet(20, 52, true, 3);
  sweet(46, 52, false, 2);
}
function top(f) {
  const pos = [[21, 33, 0], [47, 33, 1], [20, 52, 3], [46, 52, 2]];
  for (const [cx, by, i] of pos) {
    const t = (f - i * 6 + N) % 24;
    if (t >= 3 && t < 8) spark(cx - 4, by - 14, 3);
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
return yatsuhashi_mono;
},
function(){
const panettone_mono = (() => {
  // パネトーネ
  const G = 68, OX = -2, OY = -2;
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

const slide = f => {
  const t = f % 48, ease = v => v * v * (3 - 2 * v);
  return 7 * (t < 8 ? 0 : t < 18 ? ease((t - 8) / 10) : t < 34 ? 1 : t < 44 ? 1 - ease((t - 34) / 10) : 0);
};
function scene(f) {
  const dx = slide(f);
  // ドーム
  part(() => {
    ell(26, 29, 20, 21, sph(0.55, 0.6));
    rect(8, 28, 37, 11, cyl(8, 44, 0.5, 0.4));
    ell(20, 17, 6, 3, 0.85);
    path([[17, 14], [22, 19], [27, 24]], 1, 3, true); path([[35, 13], [30, 18], [25, 23]], 1, 3, true);
    path([[18, 15], [28, 25]], 0, 1, true);
    for (const [x, y] of [[15, 24], [30, 14], [37, 24], [21, 32], [33, 32], [12, 33], [25, 20]]) {
      ell(x + 1, y + 0.5, 2, 1.5, 0); dot(x, y, 1, 2);
    }
    for (const [x, y] of [[23, 12], [40, 31], [28, 27], [17, 19], [36, 18], [13, 29]]) { ell(x, y, 1.6, 1.4, 1); dot(x + 0.6, y + 0.6, 0, 2); }
  });
  // 紙の型
  part(() => {
    const body = cyl(8, 44, 0.55, 0.5);
    poly([[7, 37], [45, 37], [42, 62], [10, 62]], x => (((x - 8) % 5 + 5) % 5 < 1.1 ? 0.05 : body(x)));
    line(8, 38, 45, 38, 1, 2, true);
  });
  // リボン
  part(() => rect(8, 45, 37, 6, cyl(8, 44, 0.15, 0.3)));
  line(9, 46, 43, 46, 1, 1);
  part(() => poly([[25, 47], [16, 41], [15, 52]], 0.3));
  part(() => poly([[27, 47], [36, 41], [37, 52]], 0.15));
  part(() => poly([[24, 49], [20, 59], [23, 57], [26, 60], [27, 49]], 0.2));
  part(() => ell(26, 48, 3.5, 3.5, sph(0.4, 0.7)));
  line(17, 43, 22, 46, 1, 2); line(34, 43, 30, 46, 1, 2);
  // 切り分けた一切れ
  part(() => {
    const x = 45 + dx;
    poly([[x, 16], [x + 5, 17], [x + 9, 22], [x + 11, 30], [x + 11, 57], [x, 57]], (px, py) => (py < 19 || px > x + 8 ? 0.35 : 1));
    for (const [a, b] of [[3, 24], [6, 33], [2, 41], [7, 46], [4, 52], [8, 27]]) { dot(x + a, b, 0, 1); dot(x + a + 1, b + 1, 0.4, 2); }
    for (const [a, b, c] of [[5, 27, 0], [2, 34, 0.4], [6, 40, 0], [3, 47, 0.4], [7, 52, 0], [4, 20, 0.4]]) ell(x + a + 0.5, b + 0.5, 1.5, 1.3, c);
    rect(x, 55, 12, 7, px => (((px - x) % 4) < 1 ? 0.05 : 0.55));
    line(x, 55, x + 11, 55, 1, 2);
  });
}
function top(f) {
  const t = f % 48, dx = slide(f);
  if (dx >= 6 && t % 8 < 5) spark(57, 10, 3.5);
  if (t < 8) spark(10, 13, 3.5);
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
return panettone_mono;
},
function(){
const pierogi_dumplings_mono = (() => {
  // ピエロギ
  const G = 68, OX = -1, OY = -2;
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
  part(() => ell(34, 43, 29, 19, 1));
  part(() => ell(34, 43, 26, 16, 0.15));
  part(() => ell(34, 43, 24, 14.5, (x, y, sx, sy, nx, ny) => (ny < -0.6 ? 0.45 : 0.7)));
  const piero = (cx, cy, rx, ry) => part(() => {
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI * (1.02 + k * 0.12);
      ell(cx + Math.cos(a) * (rx - 1), cy + Math.sin(a) * (ry - 1), 2.7, 2.7, 1);
    }
    area(cx - rx, cy - ry, cx + rx, cy + 3, (x, y) => {
      const nx = (x - cx) / (rx - 2), ny = (y - cy) / (y > cy ? 3 : ry - 2), q = nx * nx + ny * ny;
      if (q >= 1) return -1;
      const v = -0.45 * nx - 0.5 * ny + 0.6 * Math.sqrt(1 - q);
      return v > 0.3 ? 1 : v > -0.1 ? 0.8 : 0.6;
    });
    for (let k = 1; k < 8; k++) {
      const a = Math.PI * (1.02 + k * 0.12);
      line(cx + Math.cos(a) * (rx - 4), cy + Math.sin(a) * (ry - 4), cx + Math.cos(a) * (rx - 1), cy + Math.sin(a) * (ry - 1), 0, 1, true);
    }
    ell(cx - 2, cy - 1, 3, 2, 0.75); dot(cx + 4, cy - 3, 0.2, 2); dot(cx + 5, cy - 1, 0.2, 2);
    line(cx - rx + 4, cy + 2, cx + rx - 4, cy + 2, 0.55, 2, true);
  });
  piero(23, 34, 13, 14);
  piero(45, 33, 13, 14);
  piero(20, 50, 13, 13);
  // 炒め玉ねぎ
  for (const [x, y] of [[36, 45], [40, 42], [33, 50], [44, 45], [38, 52], [34, 40]]) {
    part(() => { seg(x - 2, y, x + 2, y - 1, 1.6, 1.6, 0.4); dot(x - 1, y - 1, 1, 2); });
  }
  // 白いクリーム
  part(() => {
    ell(47, 50, 10, 6, sph(0.95, 0.35));
    ell(47, 45, 6, 4, 1);
    seg(48, 43, 51, 39, 2, 0.6, 1);
    path([[42, 48], [46, 47], [51, 48]], 0.3, 1, true);
    path([[41, 52], [47, 54], [53, 52]], 0.3, 1, true);
  });
  // 緑の香草
  for (const [x, y] of [[47, 44], [33, 46], [41, 49], [24, 30], [46, 28], [20, 46]]) {
    part(() => { seg(x, y, x + 3, y - 2, 0.9, 0.9, 0.05); dot(x + 1, y + 1, 0, 2); });
  }
  // とろけるバター
  const drip = Math.floor((f % 24) / 3);
  part(() => {
    poly([[30, 24], [36, 21], [42, 24], [36, 27]], 1);
    poly([[30, 24], [36, 27], [36, 31], [30, 28]], 0.75);
    poly([[36, 27], [42, 24], [42, 28], [36, 31]], 0.45);
    path([[30, 24], [36, 27], [42, 24]], 0, 1, true);
    seg(33, 29, 33, 31 + drip, 1.4, 1.4, 0.8); dot(33, 32 + drip, 1, 3);
  });
}
function top(f) {
  if (f % 16 < 8) spark(35, 20, 3.5);
  else spark(53, 42, 3);
  steam(20, 17, f, 4, 9); steam(50, 17, f, 16, 9);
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
return pierogi_dumplings_mono;
},
function(){
const satay_skewers_mono = (() => {
  // サテ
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

function scene(f) {
  part(() => {
    poly([[3, 49], [10, 38], [24, 32], [44, 31], [58, 36], [65, 42], [57, 54], [42, 61], [22, 62], [10, 58]], (x, y) => (x * 0.4 + y > 64 ? 0.25 : x * 0.4 + y > 52 ? 0.55 : 0.75));
    line(3, 49, 63, 42, 0, 2, true);
    for (let x = 12; x < 58; x += 9) {
      line(x, 48, x + 7, 36, 0.1, 1, true); line(x, 49, x + 6, 60, 0.1, 1, true);
    }
  });
  const meat = (x, y) => part(() => {
    ell(x, y, 5.2, 4.6, sph(0.38, 0.6));
    line(x - 3, y + 1, x + 1, y - 3, 0, 2, true);
    line(x, y + 3, x + 3, y, 0, 2, true);
    dot(x - 2, y - 2, 1, 3, true);
  });
  const skewer = (x0, y0, x1, y1) => {
    part(() => seg(x0, y0, x1, y1, 1.2, 1.2, 0.95));
    for (const t of [0.42, 0.61, 0.8]) meat(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
  };
  skewer(6, 50, 36, 17);
  skewer(12, 57, 49, 22);
  skewer(20, 61, 60, 32);
  // ピーナッツだれの白い器
  part(() => {
    ell(50, 50, 13, 6, 1);
    ell(50, 50, 10.5, 4.2, 0.45);
    for (const [x, y] of [[46, 49], [53, 51], [50, 48], [55, 49]]) dot(x, y, 0, 2);
    path([[42, 50], [46, 48], [51, 48.5]], 1, 1, true);
  });
  part(() => {
    area(37, 50, 63, 63, (x, y) => {
      const nx = (x - 50) / 13;
      if (Math.abs(nx) > 1) return -1;
      const hi = 50 + 5.5 * Math.sqrt(1 - nx * nx), lo = 50 + 12 * Math.sqrt(1 - nx * nx * 0.7);
      return y >= hi && y <= lo ? cyl(37, 63, 0.8, 0.35)(x) : -1;
    });
    line(41, 58, 59, 58, 0.1, 2, true);
  });
  // 持ち上げた一本からたれが垂れる
  const lift = wob(f, 2);
  part(() => seg(63, 17 + lift, 41, 40 + lift, 1.2, 1.2, 0.95));
  meat(53, 26 + lift); meat(47, 32 + lift);
  part(() => {
    ell(46, 35.5 + lift, 4.5, 3.4, 0.75); ell(51, 28.5 + lift, 3, 2.4, 0.75);
    dot(45, 34 + lift, 1, 3); dot(50, 27 + lift, 1, 3);
  });
  const t = f % 16;
  if (t < 8) part(() => seg(45, 38 + lift, 45, 39 + lift + t / 2, 1.1, 1.5, 0.7));
  else if (43 + (t - 8) < 49) part(() => ell(45, 43 + (t - 8), 1.8, 2.4, 0.7));
}
function top(f) {
  const t = f % 16;
  if (t >= 14) { part(() => ell(41, 46, 1.3, 1.1, 0.8)); part(() => ell(49, 45.5, 1.3, 1.1, 0.8)); }
  steam(14, 27, f, 0, 17); steam(27, 17, f, 11, 11); steam(8, 34, f, 17, 18);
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
return satay_skewers_mono;
},
function(){
const arancini_balls_mono = (() => {
  // アランチーニ
  const G = 72, OX = 1, OY = 1;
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

const crumbs = (cx, cy, r) => {
  for (let k = 0; k < 34; k++) {
    const x = cx - r + (k * 7) % (2 * r), y = cy - r + (k * 11) % (2 * r);
    dot(x, y, 0, 1, true); dot(x - 0.6, y - 0.6, 1, 2, true);
  }
};
const lifted = f => Math.round(3 - 3 * Math.cos(f / 48 * Math.PI * 2));
function scene(f) {
  part(() => ell(34, 56, 31, 8, 0.95));
  ell(34, 57, 26, 5.5, 0.45);
  // 円錐の揚げ団子
  part(() => {
    const body = cyl(7, 37, 0.55, 0.55);
    poly([[20, 6], [23, 8], [30, 20], [37, 35], [34, 43], [22, 46], [10, 43], [7, 35], [13, 20], [18, 8]], x => body(x));
    path([[17, 12], [13, 22], [11, 31]], 1, 3, true);
    crumbs(22, 27, 15);
  });
  part(() => { ell(52, 47, 11, 11, sph(0.6, 0.65)); crumbs(52, 47, 11); ell(48, 42, 2, 1.5, 1, true); });
  const lift = lifted(f);
  const ux = 46 + lift * 0.5, uy = 24 - lift;
  // 割れた下半分と赤い具
  part(() => {
    area(10, 47, 40, 62, (x, y) => {
      const nx = (x - 25) / 14, ny = (y - 47) / 14, q = nx * nx + ny * ny;
      if (q >= 1 || y < 47) return -1;
      return 0.55 + 0.45 * (-0.45 * nx - 0.4 * ny + 0.6 * Math.sqrt(1 - q) - 0.35);
    });
    crumbs(25, 53, 9);
  });
  part(() => {
    ell(25, 47, 14, 6, 0.3);
    ell(25, 47, 12.5, 4.8, 1);
    ell(25, 47, 8, 3.4, 0.25);
    for (const [x, y] of [[21, 46], [28, 47], [24, 48], [30, 46], [23, 47]]) dot(x, y, 1, 2);
  });
  // 持ち上がった上半分
  part(() => {
    area(ux - 13, uy - 13, ux + 13, uy + 7, (x, y) => {
      const u = (x - ux) * 0.94 + (y - uy) * 0.34, v = (y - uy) * 0.94 - (x - ux) * 0.34;
      const nx = u / 12, ny = v / (v < 0 ? 12 : 4.5), q = nx * nx + ny * ny;
      if (q >= 1) return -1;
      if (v > -4 && (u / 11) ** 2 + (v / 4) ** 2 < 1) {
        const c = (u / 6.5) ** 2 + (v / 2.4) ** 2;
        return c < 0.4 ? 0.4 : c < 1 ? 0.15 : 1;
      }
      return 0.6 + 0.6 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) - 0.4);
    });
    crumbs(ux, uy - 6, 7);
  });
  // 伸びるチーズ
  part(() => {
    for (const [x0, y0, x1, y1, sag, th] of [[25, 46, ux - 5, uy, 2, 1.7], [31, 47, ux + 2, uy + 4, 5, 1.3], [21, 47, ux - 8, uy - 2, -1, 0.8]]) {
      for (let k = 0; k <= 30; k++) {
        const u = k / 30;
        const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag;
        const r = th * (1.4 - Math.sin(u * Math.PI) * 0.7);
        ell(x, y, r, r, 1);
      }
    }
  });
}
function top(f) {
  const lift = lifted(f), ux = 46 + lift * 0.5, uy = 24 - lift;
  const g = (f % 12) / 12;
  spark(25 + (ux - 30) * g, 46 + (uy - 46) * g + Math.sin(g * Math.PI) * 2, 2.6);
  steam(9, 22, f, 2, 12); steam(59, 30, f, 14, 14);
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
return arancini_balls_mono;
},
function(){
const pao_de_queijo_mono = (() => {
  // ポンデケージョ
  const G = 74, OX = 2, OY = 4;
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

const split = f => {
  const t = f % 48;
  return t < 6 ? 0 : t < 20 ? (t - 6) / 14 * 7 : t < 32 ? 7 : t < 42 ? (42 - t) / 10 * 7 : 0;
};
function scene(f) {
  part(() => ell(34, 41, 28, 8, 0.2));
  const bun = (x, y, r) => part(() => {
    ell(x, y, r, r - 1, sph(0.88, 0.55));
    dot(x - 3, y + 1, 0, 2); dot(x + 3, y - 3, 0, 2); dot(x + 2, y + 3, 0, 3); dot(x + 5, y + 1, 0, 1); dot(x - 5, y + 3, 0, 1);
  });
  bun(17, 36, 10); bun(51, 36, 10); bun(34, 33, 11); bun(25, 42, 9); bun(44, 42, 9);
  // 編み籠
  part(() => {
    poly([[6, 42], [62, 42], [53, 62], [15, 62]], (x, y) => {
      const row = Math.floor((y - 42) / 4), cell = Math.floor((x + row * 3) / 6);
      const u = ((x + row * 3) % 6 + 6) % 6, v = ((y - 42) % 4 + 4) % 4;
      if (v > 3.1 || u < 0.9) return 0;
      return (cell + row) % 2 ? (v < 1 ? 0.55 : 0.3) : (v < 1 ? 1 : u < 3 ? 0.85 : 0.6);
    });
  });
  part(() => seg(6, 42, 62, 42, 2.6, 2.6, x => ((x % 5 + 5) % 5 < 2 ? 0.25 : 0.85)));
  // 二つに割れる一個
  const sep = split(f);
  if (sep > 1) {
    part(() => {
      for (const [y, sag] of [[13, 1], [18, 3], [23, 1]]) {
        const p = [];
        for (let i = 0; i <= 10; i++) { const u = i / 5 - 1; p.push([34 + u * sep, y + sag * (1 - u * u)]); }
        path(p, 1, 3);
      }
    });
  }
  for (const dir of [-1, 1]) {
    part(() => {
      const cx = 34 + dir * sep, cy = 17;
      area(cx - 11, cy - 10, cx + 11, cy + 10, (x, y) => {
        const nx = (x - cx) / 11, ny = (y - cy) / 10, q = nx * nx + ny * ny;
        const edge = sep > 0.5 ? Math.sin(y * 1.3) * 0.8 : 0;
        if (q >= 1 || (x - cx - edge) * dir < 0) return -1;
        return 0.82 + 0.6 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q) - 0.35);
      });
      if (sep > 0.5) {
        ell(cx + dir * 2, cy, 2.4, 7.5, 1, true);
        dot(cx + dir * 2, cy - 3, 0, 2); dot(cx + dir * 1.5, cy + 2, 0, 2);
      }
      dot(cx + dir * 6, cy - 4, 0, 2); dot(cx + dir * 5, cy + 3, 0, 2); dot(cx + dir * 8, cy, 0, 2);
    });
  }
}
function top(f) {
  if (split(f) > 2) { steam(34, 8, f, 0, 5); steam(29, 9, f, 12, 6); }
  else { steam(22, 20, f, 4, 13); steam(48, 20, f, 16, 13); }
  if (f % 16 < 8) spark(11, 25, 3.5);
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
return pao_de_queijo_mono;
}
]);
