window.pixelBatch("5001-mono",[
function(){
const suzaku_bird_mono = (() => {
  // 南天の守護鳥・朱雀　1bit 12fps 48コマ
  const K = 2.069, CX = 34.57, CY = 33.29;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const halo = [], core = [];
  let target = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  // 設計座標と画面座標の変換
  const DX = x => (x - CX) * K + S / 2, DY = y => (y - CY) * K + S / 2;
  const clampX = v => (v < 3 ? 3 : v > S - 4 ? S - 4 : v);
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    target[Y * S + X] = v > BAYER[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // tone は 0(黒)〜1(白)、または (x, y, X, Y) を受け取る関数
  function area(x0, y0, x1, y1, test, tone) {
    const xa = clampX(Math.floor(DX(x0))), xb = clampX(Math.ceil(DX(x1)));
    const ya = clampX(Math.floor(DY(y0))), yb = clampX(Math.ceil(DY(y1)));
    const fn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - S / 2) / K + CY;
      for (let X = xa; X <= xb; X++) {
        const x = (X + 0.5 - S / 2) / K + CX;
        if (!test(x, y)) continue;
        const v = fn ? tone(x, y, X, Y) : tone;
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 楕円。tone に [暗, 明] を渡すと球の陰影になる
  function ell(cx, cy, rx, ry, tone) {
    let t = tone;
    if (Array.isArray(tone)) {
      t = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const l = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const u = Math.max(0, Math.min(1, (l + 0.25) / 1.05));
        return tone[0] + (tone[1] - tone[0]) * u;
      };
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t);
  }
  // 画素を (x, y) の整数座標に合わせた矩形
  function rect(x, y, w, h, tone) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    area(x0, y0, x1, y1, (a, b) => a >= x0 && a < x1 && b >= y0 && b < y1, tone);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    area(a, b, c, d, (x, y) => inPoly(x, y, p), tone);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      return dx * dx + dy * dy <= r * r;
    }, tone);
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, tone) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 12; i++) {
      const k = i / 12, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 12, r0 + (r1 - r0) * k, tone);
      lx = x; ly = y;
    }
  }
  // 画面上 w 画素の細線
  function ln(x0, y0, x1, y1, tone, w = 1) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      set(X, Y, tone);
      if (w > 1) { set(X + 1, Y, tone); set(X, Y + 1, tone); set(X + 1, Y + 1, tone); }
    }
  }
  function qc(x0, y0, mx, my, x1, y1, tone, w = 1) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 10; i++) {
      const k = i / 10, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      ln(lx, ly, x, y, tone, w);
      lx = x; ly = y;
    }
  }
  function ring(cx, cy, rx, ry, tone, w = 1, a0 = 0, a1 = TAU) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) * K / 4));
    for (let i = 0; i < n; i++) {
      const u = a0 + (a1 - a0) * i / n, v = a0 + (a1 - a0) * (i + 1) / n;
      ln(cx + Math.cos(u) * rx, cy + Math.sin(u) * ry, cx + Math.cos(v) * rx, cy + Math.sin(v) * ry, tone, w);
    }
  }
  function dot(x, y, tone, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, tone);
  }
  // 方向つきの濃淡
  function lin(v0, v1, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L2));
      return v0 + (v1 - v0) * u;
    };
  }
  // 縦向き円柱の陰影
  function cyl(lo, hi, xl, xr) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1.15 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.75));
  }
  // 重ねた部品の境目に太い輪郭線を入れる
  function part(draw, w = 2) {
    target = layer;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    target = base;
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -w; j <= w; j++) {
          for (let k = -w; k <= w; k++) {
            const o = i + j * S + k;
            if (j * j + k * k <= w * w + 1 - (w > 1) && !layer[o] && base[o]) base[o] = 1;
          }
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // 手前に浮く光や煙：白い芯と黒い縁
  function mark(X, Y, color) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    core.push(Y * S + X, color);
    halo.push(Y * S + X - 1, Y * S + X + 1, Y * S + X - S, Y * S + X + S);
  }
  function fx(x, y, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(X + i, Y + j, WHITE);
  }
  function fline(x0, y0, x1, y1, w = 2) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      mark(X, Y, WHITE);
      if (w > 1) { mark(X + 1, Y, WHITE); mark(X, Y + 1, WHITE); }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n; i <= n; i++) {
      mark(X + i, Y, WHITE);
      mark(X, Y + i, WHITE);
      if (Math.abs(i) <= n / 3) { mark(X + i, Y + i, WHITE); mark(X + i, Y - i, WHITE); }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) px[i] = base[i] === 2 ? WHITE : base[i] === 1 ? BLACK : 0;
    for (let i = 2 * S; i < S * S - 2 * S; i++) {
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (const o of [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]) {
        if (!base[i + o]) px[i + o] = BLACK;
      }
    }
    for (const i of halo) px[i] = BLACK;
    for (let k = 0; k < core.length; k += 2) px[core[k]] = core[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const flap = Math.sin(ph * 2);
    const bob = Math.round(Math.sin(ph * 2 + 1.2));
    // 三条の尾羽
    const tails = [[11, 57, -1], [34, 60, 0], [57, 57, 1]];
    const lit = Math.floor(f / 8) % 3;
    tails.forEach(([tx, ty, s], k) => {
      const sw = Math.sin(ph * 2 - k * 1.4) * 2.2;
      part(() => {
        curve(34 + s * 2, 37 + bob, 34 + s * 4 - sw, 52, tx + sw, ty - 3, 2.8, 1.8, 0.3);
        qc(34 + s * 2, 38 + bob, 34 + s * 4 - sw, 52, tx + sw, ty - 3, 1);
        qc(34 + s * 3.2, 39 + bob, 34 + s * 5.4 - sw, 52, tx + sw + 1.2, ty - 4, 0);
      });
      part(() => {
        ell(tx + sw, ty, 5, 5.2, [0.15, 0.65]);
        ell(tx + sw, ty, 3.4, 3.6, lit === k ? 1 : 0.75);
        ell(tx + sw, ty + 0.3, 2, 2.2, 0);
        if (lit === k) ell(tx + sw, ty + 0.3, 1, 1.1, 1);
        else dot(tx + sw - 0.6, ty - 0.4, 1);
      });
      if (lit === k) spark(tx + sw + 5, ty - 5, 2.4);
    });
    // 翼
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      const up = flap * 4;
      part(() => {
        poly([[X(3), 25 + bob], [X(13), 13 - up * 0.5], [X(30), 7 - up], [X(27), 14 - up], [X(31), 16 - up],
          [X(25), 21 - up * 0.7], [X(28), 25 - up * 0.7], [X(20), 28 - up * 0.4], [X(21), 33 - up * 0.4], [X(12), 34], [X(4), 36 + bob]],
          lin(0.05, 0.55, X(12), 34, X(24), 10));
        qc(X(8), 28, X(19), 19 - up * 0.6, X(28), 9 - up, 1);
        qc(X(9), 30, X(19), 24 - up * 0.5, X(28), 16 - up, 1);
        qc(X(9), 32, X(17), 29 - up * 0.4, X(24), 24 - up * 0.7, 1);
        qc(X(7), 34, X(13), 33, X(18), 30 - up * 0.4, 1);
      });
      part(() => {
        poly([[X(3), 25 + bob], [X(13), 14 - up * 0.5], [X(24), 11 - up], [X(19), 19 - up * 0.6], [X(21), 22 - up * 0.5], [X(13), 25], [X(14), 29], [X(4), 33 + bob]],
          lin(0.5, 1, X(8), 32, X(17), 15));
        qc(X(6), 26, X(13), 19 - up * 0.4, X(21), 13 - up, 0);
        qc(X(7), 28, X(12), 24, X(18), 21 - up * 0.5, 0);
      });
      part(() => {
        poly([[X(3), 24 + bob], [X(10), 18 - up * 0.3], [X(17), 16 - up * 0.6], [X(11), 23], [X(4), 29 + bob]], 1);
        qc(X(4), 26 + bob, X(9), 21, X(15), 17 - up * 0.5, 0);
      });
    }
    // 胴・首・頭
    part(() => ell(34, 32 + bob, 7, 10, [0.05, 0.6]));
    part(() => {
      ell(34, 34 + bob, 4, 6.4, [0.65, 1]);
      for (let j = 0; j < 3; j++) {
        const y = 31.5 + j * 2.6 + bob;
        qc(31, y, 32.5, y + 2, 34, y, 0);
        qc(34, y, 35.5, y + 2, 37, y, 0);
      }
    });
    part(() => {
      curve(32, 11 + bob, 25, 3 + bob, 19, 6 + bob, 1.6, 0.7, 1);
      curve(34, 11 + bob, 31, 3 + bob, 25, 3 + bob, 1.6, 0.7, 0.75);
      curve(36, 11 + bob, 37, 5 + bob, 33, 3 + bob, 1.4, 0.7, 1);
    });
    part(() => {
      seg(34, 27 + bob, 34, 17 + bob, 4, 3.4, lin(0.1, 0.6, 39, 20, 30, 18));
      ell(34.5, 16 + bob, 6, 5.5, [0.1, 0.7]);
      for (let j = 0; j < 3; j++) qc(31.5, 21.5 + j * 2.4 + bob, 34, 23.5 + j * 2.4 + bob, 36.5, 21.5 + j * 2.4 + bob, 1);
    });
    part(() => {
      poly([[39, 14.5 + bob], [47.5, 18 + bob], [42, 19.4 + bob], [44, 21.5 + bob], [38, 19 + bob]], 1);
      ln(39, 18 + bob, 46, 18.2 + bob, 0);
    });
    ell(36.8, 15.2 + bob, 2.4, 2.2, 1);
    ell(37.2, 15.4 + bob, 1.4, 1.4, 0);
    dot(36.8, 14.8 + bob, 1, 1);
    qc(33, 13 + bob, 36, 11.5 + bob, 40, 13.6 + bob, 0, 2);
    // 火の粉
    for (let k = 0; k < 9; k++) {
      const t = (f + k * 11) % 24;
      const x = 6 + (k * 23) % 56 + Math.round(Math.sin(t / 4 + k) * 2);
      const y = 52 - t * 1.6 - (k % 3) * 3;
      fx(x, y, t < 8 ? 3 : 2);
      if (t < 12) fx(x, y + 1.6, 1);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    halo.length = 0;
    core.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return suzaku_bird_mono;
},
function(){
const mothman_mono = (() => {
  // 赤い眼の蛾人モスマン　1bit 12fps 48コマ
  const K = 2.165, CX = 33.5, CY = 34;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const halo = [], core = [];
  let target = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  // 設計座標と画面座標の変換
  const DX = x => (x - CX) * K + S / 2, DY = y => (y - CY) * K + S / 2;
  const clampX = v => (v < 3 ? 3 : v > S - 4 ? S - 4 : v);
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    target[Y * S + X] = v > BAYER[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // tone は 0(黒)〜1(白)、または (x, y, X, Y) を受け取る関数
  function area(x0, y0, x1, y1, test, tone) {
    const xa = clampX(Math.floor(DX(x0))), xb = clampX(Math.ceil(DX(x1)));
    const ya = clampX(Math.floor(DY(y0))), yb = clampX(Math.ceil(DY(y1)));
    const fn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - S / 2) / K + CY;
      for (let X = xa; X <= xb; X++) {
        const x = (X + 0.5 - S / 2) / K + CX;
        if (!test(x, y)) continue;
        const v = fn ? tone(x, y, X, Y) : tone;
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 楕円。tone に [暗, 明] を渡すと球の陰影になる
  function ell(cx, cy, rx, ry, tone) {
    let t = tone;
    if (Array.isArray(tone)) {
      t = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const l = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const u = Math.max(0, Math.min(1, (l + 0.25) / 1.05));
        return tone[0] + (tone[1] - tone[0]) * u;
      };
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t);
  }
  // 画素を (x, y) の整数座標に合わせた矩形
  function rect(x, y, w, h, tone) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    area(x0, y0, x1, y1, (a, b) => a >= x0 && a < x1 && b >= y0 && b < y1, tone);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    area(a, b, c, d, (x, y) => inPoly(x, y, p), tone);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      return dx * dx + dy * dy <= r * r;
    }, tone);
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, tone) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 12; i++) {
      const k = i / 12, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 12, r0 + (r1 - r0) * k, tone);
      lx = x; ly = y;
    }
  }
  // 画面上 w 画素の細線
  function ln(x0, y0, x1, y1, tone, w = 1) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      set(X, Y, tone);
      if (w > 1) { set(X + 1, Y, tone); set(X, Y + 1, tone); set(X + 1, Y + 1, tone); }
    }
  }
  function qc(x0, y0, mx, my, x1, y1, tone, w = 1) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 10; i++) {
      const k = i / 10, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      ln(lx, ly, x, y, tone, w);
      lx = x; ly = y;
    }
  }
  function ring(cx, cy, rx, ry, tone, w = 1, a0 = 0, a1 = TAU) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) * K / 4));
    for (let i = 0; i < n; i++) {
      const u = a0 + (a1 - a0) * i / n, v = a0 + (a1 - a0) * (i + 1) / n;
      ln(cx + Math.cos(u) * rx, cy + Math.sin(u) * ry, cx + Math.cos(v) * rx, cy + Math.sin(v) * ry, tone, w);
    }
  }
  function dot(x, y, tone, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, tone);
  }
  // 方向つきの濃淡
  function lin(v0, v1, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L2));
      return v0 + (v1 - v0) * u;
    };
  }
  // 縦向き円柱の陰影
  function cyl(lo, hi, xl, xr) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1.15 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.75));
  }
  // 重ねた部品の境目に太い輪郭線を入れる
  function part(draw, w = 2) {
    target = layer;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    target = base;
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -w; j <= w; j++) {
          for (let k = -w; k <= w; k++) {
            const o = i + j * S + k;
            if (j * j + k * k <= w * w + 1 - (w > 1) && !layer[o] && base[o]) base[o] = 1;
          }
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // 手前に浮く光や煙：白い芯と黒い縁
  function mark(X, Y, color) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    core.push(Y * S + X, color);
    halo.push(Y * S + X - 1, Y * S + X + 1, Y * S + X - S, Y * S + X + S);
  }
  function fx(x, y, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(X + i, Y + j, WHITE);
  }
  function fline(x0, y0, x1, y1, w = 2) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      mark(X, Y, WHITE);
      if (w > 1) { mark(X + 1, Y, WHITE); mark(X, Y + 1, WHITE); }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n; i <= n; i++) {
      mark(X + i, Y, WHITE);
      mark(X, Y + i, WHITE);
      if (Math.abs(i) <= n / 3) { mark(X + i, Y + i, WHITE); mark(X + i, Y - i, WHITE); }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) px[i] = base[i] === 2 ? WHITE : base[i] === 1 ? BLACK : 0;
    for (let i = 2 * S; i < S * S - 2 * S; i++) {
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (const o of [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]) {
        if (!base[i + o]) px[i + o] = BLACK;
      }
    }
    for (const i of halo) px[i] = BLACK;
    for (let k = 0; k < core.length; k += 2) px[core[k]] = core[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const open = 0.5 - 0.5 * Math.cos(f / N * TAU);
    const w = 0.68 + 0.32 * open;
    const lift = Math.round((open - 0.5) * 4);
    for (const s of [-1, 1]) {
      const X = v => 33.5 + s * v * w;
      part(() => {
        poly([[X(3), 34], [X(16), 34], [X(27), 41], [X(26), 49], [X(21), 47], [X(19), 56], [X(13), 53], [X(9), 58], [X(3), 45]],
          lin(0.2, 0.65, X(5), 56, X(24), 38));
        qc(X(5), 39, X(14), 40, X(20), 50, 0);
        qc(X(5), 41, X(8), 46, X(10), 55, 0);
        qc(X(6), 37, X(17), 36, X(25), 44, 0);
        qc(X(20), 41, X(25), 43, X(24), 47, 1);
      });
      part(() => {
        poly([[X(3), 27], [X(12), 14 - lift], [X(22), 7 - lift], [X(31), 8 - lift], [X(29), 16 - lift], [X(31), 24 - lift], [X(26), 26], [X(27), 34], [X(20), 33], [X(17), 39], [X(10), 36], [X(3), 37]],
          lin(0.3, 0.88, X(6), 40, X(27), 8));
        qc(X(5), 29, X(15), 14 - lift, X(28), 10 - lift, 0, 2);
        qc(X(6), 31, X(18), 24 - lift, X(28), 22 - lift, 0, 2);
        qc(X(6), 33, X(14), 31, X(23), 31, 0);
        qc(X(12), 22 - lift, X(17), 14 - lift, X(20), 10 - lift, 0);
        qc(X(14), 27, X(23), 26, X(27), 31, 0);
        qc(X(24), 11 - lift, X(28), 14 - lift, X(29), 21 - lift, 1);
      });
      ell(X(21), 17 - lift, 3.4 * w, 3.8, 0);
      ell(X(21), 17 - lift, 2.2 * w, 2.5, 1);
      ell(X(21), 17 - lift, 1 * w, 1.2, 0);
      ell(X(16), 46, 2.6 * w, 2.8, 0);
      ell(X(16), 46, 1.2 * w, 1.3, 0.75);
    }
    part(() => {
      seg(30, 45, 28, 60, 2.8, 1.8, lin(0, 0.4, 33, 55, 25, 48));
      seg(37, 45, 39, 60, 2.8, 1.8, lin(0, 0.3, 42, 55, 35, 48));
      seg(28, 61, 25, 62, 1.3, 1, 0);
      seg(39, 61, 42, 62, 1.3, 1, 0);
      qc(28.6, 47, 27, 53, 27, 59, 0.75);
    });
    part(() => {
      poly([[23, 27], [29, 23], [38, 23], [44, 27], [41, 36], [39, 47], [28, 47], [26, 36]], lin(0, 0.45, 41, 44, 25, 24));
      qc(29, 31, 31, 34.5, 33.5, 34, 0.9);
      qc(38, 31, 36, 34.5, 33.5, 34, 0.9);
      for (let j = 0; j < 3; j++) qc(30, 37.5 + j * 3, 33.5, 39.5 + j * 3, 37, 37.5 + j * 3, 0.6);
    });
    part(() => {
      seg(24, 28, 21, 42, 2.5, 1.4, lin(0, 0.4, 27, 36, 20, 30));
      seg(43, 28, 46, 42, 2.5, 1.4, 0.12);
      qc(22.6, 29, 21, 35, 20.4, 40, 0.9);
    });
    part(() => {
      ell(33.5, 19, 9, 8, 0);
      poly([[27, 15], [23, 6], [31, 12]], 0);
      poly([[40, 15], [44, 6], [36, 12]], 0);
      ring(33.5, 19, 7.6, 6.8, 0.75, 1, 3.5, 4.5);
      qc(25, 8.6, 27, 11, 28.4, 13, 1);
    });
    const glow = open > 0.72;
    for (const ex of [29, 38]) {
      ell(ex, 20, 3.6, 3.6, glow ? 1 : 0.5);
      ell(ex, 20, 2.7, 2.7, 1);
      ell(ex, 20, 1.3, 1.3, glow ? 0.5 : 0);
      dot(ex - 0.9, 19, 1);
      if (glow) {
        fline(ex - 6.4, 20, ex - 5, 20, 1); fline(ex + 5, 20, ex + 6.4, 20, 1);
        fline(ex, 14, ex, 15.2, 1); fline(ex, 24.8, ex, 26, 1);
      }
    }
    if (open > 0.9) { spark(29, 20, 2.6); spark(38, 20, 2.6); }
  }

  return function(frame = 0) {
    base.fill(0);
    halo.length = 0;
    core.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mothman_mono;
},
function(){
const tofu_kozou_mono = (() => {
  // 豆腐小僧　1bit 12fps 48コマ
  const K = 2.217, CX = 33.5, CY = 32.57;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const halo = [], core = [];
  let target = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  // 設計座標と画面座標の変換
  const DX = x => (x - CX) * K + S / 2, DY = y => (y - CY) * K + S / 2;
  const clampX = v => (v < 3 ? 3 : v > S - 4 ? S - 4 : v);
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    target[Y * S + X] = v > BAYER[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // tone は 0(黒)〜1(白)、または (x, y, X, Y) を受け取る関数
  function area(x0, y0, x1, y1, test, tone) {
    const xa = clampX(Math.floor(DX(x0))), xb = clampX(Math.ceil(DX(x1)));
    const ya = clampX(Math.floor(DY(y0))), yb = clampX(Math.ceil(DY(y1)));
    const fn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - S / 2) / K + CY;
      for (let X = xa; X <= xb; X++) {
        const x = (X + 0.5 - S / 2) / K + CX;
        if (!test(x, y)) continue;
        const v = fn ? tone(x, y, X, Y) : tone;
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 楕円。tone に [暗, 明] を渡すと球の陰影になる
  function ell(cx, cy, rx, ry, tone) {
    let t = tone;
    if (Array.isArray(tone)) {
      t = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const l = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const u = Math.max(0, Math.min(1, (l + 0.25) / 1.05));
        return tone[0] + (tone[1] - tone[0]) * u;
      };
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t);
  }
  // 画素を (x, y) の整数座標に合わせた矩形
  function rect(x, y, w, h, tone) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    area(x0, y0, x1, y1, (a, b) => a >= x0 && a < x1 && b >= y0 && b < y1, tone);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    area(a, b, c, d, (x, y) => inPoly(x, y, p), tone);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      return dx * dx + dy * dy <= r * r;
    }, tone);
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, tone) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 12; i++) {
      const k = i / 12, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 12, r0 + (r1 - r0) * k, tone);
      lx = x; ly = y;
    }
  }
  // 画面上 w 画素の細線
  function ln(x0, y0, x1, y1, tone, w = 1) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      set(X, Y, tone);
      if (w > 1) { set(X + 1, Y, tone); set(X, Y + 1, tone); set(X + 1, Y + 1, tone); }
    }
  }
  function qc(x0, y0, mx, my, x1, y1, tone, w = 1) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 10; i++) {
      const k = i / 10, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      ln(lx, ly, x, y, tone, w);
      lx = x; ly = y;
    }
  }
  function ring(cx, cy, rx, ry, tone, w = 1, a0 = 0, a1 = TAU) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) * K / 4));
    for (let i = 0; i < n; i++) {
      const u = a0 + (a1 - a0) * i / n, v = a0 + (a1 - a0) * (i + 1) / n;
      ln(cx + Math.cos(u) * rx, cy + Math.sin(u) * ry, cx + Math.cos(v) * rx, cy + Math.sin(v) * ry, tone, w);
    }
  }
  function dot(x, y, tone, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, tone);
  }
  // 方向つきの濃淡
  function lin(v0, v1, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L2));
      return v0 + (v1 - v0) * u;
    };
  }
  // 縦向き円柱の陰影
  function cyl(lo, hi, xl, xr) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1.15 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.75));
  }
  // 重ねた部品の境目に太い輪郭線を入れる
  function part(draw, w = 2) {
    target = layer;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    target = base;
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -w; j <= w; j++) {
          for (let k = -w; k <= w; k++) {
            const o = i + j * S + k;
            if (j * j + k * k <= w * w + 1 - (w > 1) && !layer[o] && base[o]) base[o] = 1;
          }
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // 手前に浮く光や煙：白い芯と黒い縁
  function mark(X, Y, color) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    core.push(Y * S + X, color);
    halo.push(Y * S + X - 1, Y * S + X + 1, Y * S + X - S, Y * S + X + S);
  }
  function fx(x, y, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(X + i, Y + j, WHITE);
  }
  function fline(x0, y0, x1, y1, w = 2) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      mark(X, Y, WHITE);
      if (w > 1) { mark(X + 1, Y, WHITE); mark(X, Y + 1, WHITE); }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n; i <= n; i++) {
      mark(X + i, Y, WHITE);
      mark(X, Y + i, WHITE);
      if (Math.abs(i) <= n / 3) { mark(X + i, Y + i, WHITE); mark(X + i, Y - i, WHITE); }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) px[i] = base[i] === 2 ? WHITE : base[i] === 1 ? BLACK : 0;
    for (let i = 2 * S; i < S * S - 2 * S; i++) {
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (const o of [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]) {
        if (!base[i + o]) px[i + o] = BLACK;
      }
    }
    for (const i of halo) px[i] = BLACK;
    for (let k = 0; k < core.length; k += 2) px[core[k]] = core[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const duck = f >= 26 && f < 40;
    const d = duck ? (f < 29 || f >= 37 ? 1 : 3) : 0;
    const amp = f >= 20 && f < 40 ? 2 : 1;
    const wob = Math.round(Math.sin(f / N * TAU * 6) * amp);
    const step = Math.floor(f / 6) % 2;
    part(() => {
      seg(27, 55, 26, 60 - step, 2.4, 2.4, 0.8);
      seg(40, 55, 41, 59 + step, 2.4, 2.4, 0.8);
    });
    part(() => {
      rect(22, 61 - step, 9, 2.4, 0.3);
      rect(37, 60 + step, 9, 2.4, 0.3);
      ln(23, 61 - step, 30, 61 - step, 1);
      ln(38, 60 + step, 45, 60 + step, 1);
    });
    part(() => {
      poly([[25, 34], [42, 34], [49, 56], [18, 56]], lin(0.05, 0.4, 48, 52, 22, 36));
      for (let y = 39; y < 56; y += 4.6) {
        const o = Math.floor((y - 39) / 4.6) % 2 * 3;
        for (let x = 22 + o; x < 48; x += 6) {
          if (Math.abs(x - 33.5) < 8.5 + (y - 34) * 0.3) {
            ln(x - 1, y, x + 1, y, 1); ln(x, y - 1, x, y + 1, 1);
          }
        }
      }
    });
    part(() => {
      poly([[29, 34], [38, 34], [34, 42], [33, 42]], 1);
      ln(31, 34, 33.5, 40, 0); ln(36, 34, 33.5, 40, 0);
    });
    // 顔
    part(() => ell(33.5, 27 + d, 11.5, 10, [0.72, 1.15]));
    for (const ex of [28, 37]) {
      if (duck) {
        if (ex === 28) { ln(ex - 1, 26 + d, ex + 2, 28 + d, 0, 2); ln(ex - 1, 30 + d, ex + 2, 28 + d, 0, 2); }
        else { ln(ex + 2, 26 + d, ex - 1, 28 + d, 0, 2); ln(ex - 1, 28 + d, ex + 2, 30 + d, 0, 2); }
      } else {
        ell(ex + 1, 27.6 + d, 1.8, 2.4, 0);
        dot(ex + 0.6, 26.6 + d, 1);
        qc(ex - 1, 24 + d, ex + 1, 22.8 + d, ex + 3, 24 + d, 0);
      }
    }
    for (const x of [24.5, 41.5]) for (let i = 0; i < 3; i++) ln(x - 1 + i * 1.3, 30.5 + d, x - 1.8 + i * 1.3, 32.3 + d, 0);
    if (duck) { ell(33.5, 33 + d, 2, 1.8, 0); ell(33.5, 33.8 + d, 1, 0.6, 0.5); }
    else qc(31.5, 32 + d, 33.5, 35 + d, 35.5, 32 + d, 0, 2);
    // 大きな笠
    part(() => {
      poly([[33, 4 + d], [35, 4 + d], [52, 15 + d], [61, 23 + d], [6, 23 + d], [15, 15 + d]], lin(0.35, 1, 55, 26, 20, 8));
      for (const x of [9, 15, 21, 27, 33.5, 40, 46, 52, 58]) ln(33.5, 5 + d, x, 23 + d, 0);
      qc(21, 13 + d, 33.5, 17 + d, 46, 13 + d, 0, 2);
    });
    part(() => curve(6, 23 + d, 33, 27 + d, 61, 23 + d, 1.4, 1.4, 0.45));
    part(() => rect(32, 3 + d, 4, 2.4, 0.2));
    // 盆と豆腐
    part(() => {
      ell(33.5, 52, 20, 5.5, lin(0, 0.3, 45, 57, 22, 48));
      ell(33.5, 51, 16.5, 3.4, 0);
      ring(33.5, 51.4, 18.4, 4.4, 1, 1, 0.3, 2.84);
    });
    part(() => {
      poly([[27, 45], [39, 45], [39, 52], [27, 52]], lin(0.8, 1, 39, 52, 28, 45));
      poly([[27 + wob, 44], [39 + wob, 44], [39, 48], [27, 48]], 1);
      poly([[30 + wob, 41], [43 + wob, 41], [39 + wob, 45], [27 + wob, 45]], 1);
      poly([[39 + wob, 45], [43 + wob, 41], [43, 49], [39, 52]], 0.55);
      ln(27 + wob, 45, 39 + wob, 45, 0);
      ln(39 + wob, 45, 43 + wob, 41, 0);
      ln(39 + wob, 45, 39, 52, 0);
    });
    part(() => {
      for (const [x, s] of [[16, 1], [51, -1]]) {
        ell(x, 52, 3.8, 3.4, [0.65, 1]);
        ln(x + s * 1, 51, x + s * 3.4, 51, 0);
        ln(x + s * 1, 53, x + s * 3.2, 53, 0);
      }
    });
    if (duck) {
      spark(10, 31, 2); spark(57, 30, 2);
      fline(12, 36, 12, 38); fline(55, 36, 55, 38);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    halo.length = 0;
    core.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tofu_kozou_mono;
},
function(){
const suture_holder_mono = (() => {
  // 持針器と縫合糸　1bit 12fps 48コマ
  const K = 2.14, CX = 34.57, CY = 36.14;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const halo = [], core = [];
  let target = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  // 設計座標と画面座標の変換
  const DX = x => (x - CX) * K + S / 2, DY = y => (y - CY) * K + S / 2;
  const clampX = v => (v < 3 ? 3 : v > S - 4 ? S - 4 : v);
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    target[Y * S + X] = v > BAYER[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // tone は 0(黒)〜1(白)、または (x, y, X, Y) を受け取る関数
  function area(x0, y0, x1, y1, test, tone) {
    const xa = clampX(Math.floor(DX(x0))), xb = clampX(Math.ceil(DX(x1)));
    const ya = clampX(Math.floor(DY(y0))), yb = clampX(Math.ceil(DY(y1)));
    const fn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - S / 2) / K + CY;
      for (let X = xa; X <= xb; X++) {
        const x = (X + 0.5 - S / 2) / K + CX;
        if (!test(x, y)) continue;
        const v = fn ? tone(x, y, X, Y) : tone;
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 楕円。tone に [暗, 明] を渡すと球の陰影になる
  function ell(cx, cy, rx, ry, tone) {
    let t = tone;
    if (Array.isArray(tone)) {
      t = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const l = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const u = Math.max(0, Math.min(1, (l + 0.25) / 1.05));
        return tone[0] + (tone[1] - tone[0]) * u;
      };
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t);
  }
  // 画素を (x, y) の整数座標に合わせた矩形
  function rect(x, y, w, h, tone) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    area(x0, y0, x1, y1, (a, b) => a >= x0 && a < x1 && b >= y0 && b < y1, tone);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    area(a, b, c, d, (x, y) => inPoly(x, y, p), tone);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      return dx * dx + dy * dy <= r * r;
    }, tone);
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, tone) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 12; i++) {
      const k = i / 12, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 12, r0 + (r1 - r0) * k, tone);
      lx = x; ly = y;
    }
  }
  // 画面上 w 画素の細線
  function ln(x0, y0, x1, y1, tone, w = 1) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      set(X, Y, tone);
      if (w > 1) { set(X + 1, Y, tone); set(X, Y + 1, tone); set(X + 1, Y + 1, tone); }
    }
  }
  function qc(x0, y0, mx, my, x1, y1, tone, w = 1) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 10; i++) {
      const k = i / 10, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      ln(lx, ly, x, y, tone, w);
      lx = x; ly = y;
    }
  }
  function ring(cx, cy, rx, ry, tone, w = 1, a0 = 0, a1 = TAU) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) * K / 4));
    for (let i = 0; i < n; i++) {
      const u = a0 + (a1 - a0) * i / n, v = a0 + (a1 - a0) * (i + 1) / n;
      ln(cx + Math.cos(u) * rx, cy + Math.sin(u) * ry, cx + Math.cos(v) * rx, cy + Math.sin(v) * ry, tone, w);
    }
  }
  function dot(x, y, tone, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, tone);
  }
  // 方向つきの濃淡
  function lin(v0, v1, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L2));
      return v0 + (v1 - v0) * u;
    };
  }
  // 縦向き円柱の陰影
  function cyl(lo, hi, xl, xr) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1.15 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.75));
  }
  // 重ねた部品の境目に太い輪郭線を入れる
  function part(draw, w = 2) {
    target = layer;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    target = base;
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -w; j <= w; j++) {
          for (let k = -w; k <= w; k++) {
            const o = i + j * S + k;
            if (j * j + k * k <= w * w + 1 - (w > 1) && !layer[o] && base[o]) base[o] = 1;
          }
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // 手前に浮く光や煙：白い芯と黒い縁
  function mark(X, Y, color) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    core.push(Y * S + X, color);
    halo.push(Y * S + X - 1, Y * S + X + 1, Y * S + X - S, Y * S + X + S);
  }
  function fx(x, y, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(X + i, Y + j, WHITE);
  }
  function fline(x0, y0, x1, y1, w = 2) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      mark(X, Y, WHITE);
      if (w > 1) { mark(X + 1, Y, WHITE); mark(X, Y + 1, WHITE); }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n; i <= n; i++) {
      mark(X + i, Y, WHITE);
      mark(X, Y + i, WHITE);
      if (Math.abs(i) <= n / 3) { mark(X + i, Y + i, WHITE); mark(X + i, Y - i, WHITE); }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) px[i] = base[i] === 2 ? WHITE : base[i] === 1 ? BLACK : 0;
    for (let i = 2 * S; i < S * S - 2 * S; i++) {
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (const o of [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]) {
        if (!base[i + o]) px[i + o] = BLACK;
      }
    }
    for (const i of halo) px[i] = BLACK;
    for (let k = 0; k < core.length; k += 2) px[core[k]] = core[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const turn = Math.sin(ph * 2);
    const pull = 0.5 - 0.5 * Math.cos(ph * 2);
    // 持ち手の輪
    part(() => {
      for (const [cx, cy] of [[12, 45], [23, 56]]) {
        area(cx - 9, cy - 9, cx + 9, cy + 9, (x, y) => {
          const r = Math.hypot(x - cx, y - cy);
          return r <= 8.3 && r >= 4.2;
        }, lin(0.35, 1.1, cx + 6, cy + 7, cx - 5, cy - 6));
        ring(cx, cy, 6.2, 6.2, 1, 1, 3.2, 4.8);
        ring(cx, cy, 6.2, 6.2, 0, 1, 0.2, 1.4);
      }
    });
    part(() => {
      seg(18, 40, 33, 33, 2.5, 2.7, lin(0.4, 1.1, 28, 42, 23, 31));
      seg(33, 33, 45, 25, 2.7, 1.7, lin(0.4, 1.1, 42, 33, 36, 23));
      ln(19, 39, 32, 32.6, 1); ln(34, 31.6, 44, 24.4, 1);
    });
    part(() => {
      seg(27, 50, 34, 34, 2.5, 2.7, lin(0.25, 0.95, 36, 46, 27, 40));
      seg(34, 34, 43, 21, 2.7, 1.7, lin(0.25, 0.95, 42, 32, 34, 24));
      ln(26.4, 48, 32.6, 34, 1); ln(34.6, 31, 42, 21, 1);
    });
    part(() => {
      ell(33.5, 34, 4.2, 4.2, [0.35, 1.15]);
      ell(33.5, 34, 1.8, 1.8, 0);
      ln(32.6, 34.9, 34.4, 33.1, 1);
    });
    for (let i = 0; i < 4; i++) ln(37.6 + i * 1.6, 28.6 - i * 1.5, 39.4 + i * 1.6, 30 - i * 1.5, 0);
    // 弧を描く針
    const cx = 53, cy = 20, R = 10.5, a0 = 2.6 + turn * 0.22;
    const at = a => [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
    part(() => {
      for (let i = 0; i < 20; i++) {
        const p = at(a0 + i * 0.175), q = at(a0 + (i + 1) * 0.175);
        seg(p[0], p[1], q[0], q[1], 0.6 + i * 0.055, 0.66 + i * 0.055, 1);
      }
    });
    const tip = at(a0), tail = at(a0 + 3.5);
    seg(39, 29, 45, 23, 1.6, 1, 0.55);
    // 青い糸の輪
    const r = 10 - pull * 5;
    const lx = 49, ly = 46;
    const twist = (x, y, X, Y) => (((X + Y) >> 1) % 3 === 0 ? 0 : 0.85);
    part(() => {
      curve(tail[0], tail[1], 68, 30, lx + r * 0.4, ly - r, 0.95, 0.95, twist);
      for (let i = 0; i < 18; i++) {
        const u = -1.2 - i * TAU / 18, v = -1.2 - (i + 1) * TAU / 18;
        seg(lx + Math.cos(u) * r * 1.1, ly + Math.sin(u) * r * 0.85, lx + Math.cos(v) * r * 1.1, ly + Math.sin(v) * r * 0.85, 0.95, 0.95, twist);
      }
      curve(lx + r * 0.4, ly - r, 66, 56, 52, 60, 0.95, 0.95, twist);
      curve(52, 60, 44 + pull * 4, 57, 36, 63, 0.95, 0.95, twist);
    });
    if (pull > 0.85) { spark(lx, ly, 3); spark(12, 27, 2); }
    else spark(tip[0] - 3, tip[1] - 3, turn > 0 ? 2 : 1.2);
  }

  return function(frame = 0) {
    base.fill(0);
    halo.length = 0;
    core.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return suture_holder_mono;
},
function(){
const eeg_cap_mono = (() => {
  // 脳波測定の電極キャップ　1bit 12fps 48コマ
  const K = 2.191, CX = 34.57, CY = 32.21;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const halo = [], core = [];
  let target = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  // 設計座標と画面座標の変換
  const DX = x => (x - CX) * K + S / 2, DY = y => (y - CY) * K + S / 2;
  const clampX = v => (v < 3 ? 3 : v > S - 4 ? S - 4 : v);
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    target[Y * S + X] = v > BAYER[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // tone は 0(黒)〜1(白)、または (x, y, X, Y) を受け取る関数
  function area(x0, y0, x1, y1, test, tone) {
    const xa = clampX(Math.floor(DX(x0))), xb = clampX(Math.ceil(DX(x1)));
    const ya = clampX(Math.floor(DY(y0))), yb = clampX(Math.ceil(DY(y1)));
    const fn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - S / 2) / K + CY;
      for (let X = xa; X <= xb; X++) {
        const x = (X + 0.5 - S / 2) / K + CX;
        if (!test(x, y)) continue;
        const v = fn ? tone(x, y, X, Y) : tone;
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 楕円。tone に [暗, 明] を渡すと球の陰影になる
  function ell(cx, cy, rx, ry, tone) {
    let t = tone;
    if (Array.isArray(tone)) {
      t = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const l = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const u = Math.max(0, Math.min(1, (l + 0.25) / 1.05));
        return tone[0] + (tone[1] - tone[0]) * u;
      };
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t);
  }
  // 画素を (x, y) の整数座標に合わせた矩形
  function rect(x, y, w, h, tone) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    area(x0, y0, x1, y1, (a, b) => a >= x0 && a < x1 && b >= y0 && b < y1, tone);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    area(a, b, c, d, (x, y) => inPoly(x, y, p), tone);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      return dx * dx + dy * dy <= r * r;
    }, tone);
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, tone) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 12; i++) {
      const k = i / 12, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 12, r0 + (r1 - r0) * k, tone);
      lx = x; ly = y;
    }
  }
  // 画面上 w 画素の細線
  function ln(x0, y0, x1, y1, tone, w = 1) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      set(X, Y, tone);
      if (w > 1) { set(X + 1, Y, tone); set(X, Y + 1, tone); set(X + 1, Y + 1, tone); }
    }
  }
  function qc(x0, y0, mx, my, x1, y1, tone, w = 1) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 10; i++) {
      const k = i / 10, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      ln(lx, ly, x, y, tone, w);
      lx = x; ly = y;
    }
  }
  function ring(cx, cy, rx, ry, tone, w = 1, a0 = 0, a1 = TAU) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) * K / 4));
    for (let i = 0; i < n; i++) {
      const u = a0 + (a1 - a0) * i / n, v = a0 + (a1 - a0) * (i + 1) / n;
      ln(cx + Math.cos(u) * rx, cy + Math.sin(u) * ry, cx + Math.cos(v) * rx, cy + Math.sin(v) * ry, tone, w);
    }
  }
  function dot(x, y, tone, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, tone);
  }
  // 方向つきの濃淡
  function lin(v0, v1, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L2));
      return v0 + (v1 - v0) * u;
    };
  }
  // 縦向き円柱の陰影
  function cyl(lo, hi, xl, xr) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1.15 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.75));
  }
  // 重ねた部品の境目に太い輪郭線を入れる
  function part(draw, w = 2) {
    target = layer;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    target = base;
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -w; j <= w; j++) {
          for (let k = -w; k <= w; k++) {
            const o = i + j * S + k;
            if (j * j + k * k <= w * w + 1 - (w > 1) && !layer[o] && base[o]) base[o] = 1;
          }
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // 手前に浮く光や煙：白い芯と黒い縁
  function mark(X, Y, color) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    core.push(Y * S + X, color);
    halo.push(Y * S + X - 1, Y * S + X + 1, Y * S + X - S, Y * S + X + S);
  }
  function fx(x, y, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(X + i, Y + j, WHITE);
  }
  function fline(x0, y0, x1, y1, w = 2) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      mark(X, Y, WHITE);
      if (w > 1) { mark(X + 1, Y, WHITE); mark(X, Y + 1, WHITE); }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n; i <= n; i++) {
      mark(X + i, Y, WHITE);
      mark(X, Y + i, WHITE);
      if (Math.abs(i) <= n / 3) { mark(X + i, Y + i, WHITE); mark(X + i, Y - i, WHITE); }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) px[i] = base[i] === 2 ? WHITE : base[i] === 1 ? BLACK : 0;
    for (let i = 2 * S; i < S * S - 2 * S; i++) {
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (const o of [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]) {
        if (!base[i + o]) px[i + o] = BLACK;
      }
    }
    for (const i of halo) px[i] = BLACK;
    for (let k = 0; k < core.length; k += 2) px[core[k]] = core[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const nodes = [[33, 7], [22, 11], [45, 11], [14, 19], [28, 18], [40, 18], [53, 19], [20, 27], [33, 29], [47, 27], [13, 32], [54, 32]];
    part(() => {
      area(9, 3, 58, 38, (x, y) => {
        const nx = (x - 33.5) / 24.5, ny = (y - 34) / 31;
        return nx * nx + ny * ny <= 1 && y <= 36 + nx * nx * 2;
      }, (x, y) => {
        const nx = (x - 33.5) / 24.5, ny = (y - 34) / 31;
        return 0.62 + 0.55 * (-0.4 * nx - 0.45 * ny + 0.62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      });
      // 網目
      for (let k = -3; k <= 3; k++) qc(33.5 + k * 2, 4, 33.5 + k * 11, 16, 33.5 + k * 7, 35, 0);
      qc(12, 24, 33, 12, 55, 24, 0);
      qc(10, 34, 33, 22, 57, 34, 0);
      qc(17, 14, 33, 4, 50, 14, 0);
    });
    part(() => {
      curve(9, 35, 33, 41, 58, 35, 1.9, 1.9, 0.5);
      qc(10, 34.4, 33, 40.2, 57, 34.4, 1);
    });
    part(() => curve(11, 36, 12, 43, 22, 45, 1, 1, 1));
    // 束ねた細線
    for (let k = 0; k < 4; k++) qc(nodes[k * 3][0], nodes[k * 3][1] + 2, 48 + k * 2, 16 + k * 4, 54 + k, 40, 0);
    part(() => {
      for (let k = 0; k < 4; k++) curve(54 + k * 2.4, 36, 58 + k * 1.8, 46, 51 + k * 2.6, 53, 0.75, 0.75, k % 2 ? 0.45 : 1);
    });
    part(() => { rect(54, 42, 10, 3, 0.15); ln(55, 42.6, 62, 42.6, 1); });
    const on = Math.floor(f / 4) % nodes.length;
    nodes.forEach(([x, y], k) => {
      part(() => {
        ell(x, y, 3.1, 3.1, k === on ? 1 : [0.05, 0.5]);
        if (k === on) ell(x, y, 1.3, 1.3, 0);
        else { ring(x, y, 1.7, 1.7, 1); }
      });
      if (k === on) {
        spark(x, y, 0.9);
        fline(x - 5.6, y, x - 4.4, y, 1); fline(x + 4.4, y, x + 5.6, y, 1);
        fline(x, y - 5.6, x, y - 4.4, 1); fline(x, y + 4.4, x, y + 5.6, 1);
      }
    });
    // 波形モニター
    part(() => {
      rect(6, 47, 52, 16, lin(0.45, 0.95, 50, 64, 14, 46));
    });
    part(() => rect(8, 49, 48, 12, 0));
    for (let x = 12; x < 56; x += 8) for (let y = 51; y < 61; y += 4) dot(x, y, 0.45, 1);
    let py = 0;
    for (let x = 9; x < 55; x++) {
      const u = (x + f) % 24;
      let y = 55 + Math.sin((x + f) * TAU / 8) * 1.6;
      if (u === 10) y = 51; else if (u === 11) y = 59; else if (u === 12) y = 53;
      if (x > 9) ln(x - 1, py, x, y, 1, x > 48 ? 2 : 1);
      py = y;
    }
  }

  return function(frame = 0) {
    base.fill(0);
    halo.length = 0;
    core.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return eeg_cap_mono;
},
function(){
const acupuncture_set_mono = (() => {
  // 鍼灸の鍼と鍼管　1bit 12fps 48コマ
  const K = 2.024, CX = 36.36, CY = 30.43;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const halo = [], core = [];
  let target = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  // 設計座標と画面座標の変換
  const DX = x => (x - CX) * K + S / 2, DY = y => (y - CY) * K + S / 2;
  const clampX = v => (v < 3 ? 3 : v > S - 4 ? S - 4 : v);
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    target[Y * S + X] = v > BAYER[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // tone は 0(黒)〜1(白)、または (x, y, X, Y) を受け取る関数
  function area(x0, y0, x1, y1, test, tone) {
    const xa = clampX(Math.floor(DX(x0))), xb = clampX(Math.ceil(DX(x1)));
    const ya = clampX(Math.floor(DY(y0))), yb = clampX(Math.ceil(DY(y1)));
    const fn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - S / 2) / K + CY;
      for (let X = xa; X <= xb; X++) {
        const x = (X + 0.5 - S / 2) / K + CX;
        if (!test(x, y)) continue;
        const v = fn ? tone(x, y, X, Y) : tone;
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 楕円。tone に [暗, 明] を渡すと球の陰影になる
  function ell(cx, cy, rx, ry, tone) {
    let t = tone;
    if (Array.isArray(tone)) {
      t = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const l = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const u = Math.max(0, Math.min(1, (l + 0.25) / 1.05));
        return tone[0] + (tone[1] - tone[0]) * u;
      };
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t);
  }
  // 画素を (x, y) の整数座標に合わせた矩形
  function rect(x, y, w, h, tone) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    area(x0, y0, x1, y1, (a, b) => a >= x0 && a < x1 && b >= y0 && b < y1, tone);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    area(a, b, c, d, (x, y) => inPoly(x, y, p), tone);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      return dx * dx + dy * dy <= r * r;
    }, tone);
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, tone) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 12; i++) {
      const k = i / 12, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 12, r0 + (r1 - r0) * k, tone);
      lx = x; ly = y;
    }
  }
  // 画面上 w 画素の細線
  function ln(x0, y0, x1, y1, tone, w = 1) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      set(X, Y, tone);
      if (w > 1) { set(X + 1, Y, tone); set(X, Y + 1, tone); set(X + 1, Y + 1, tone); }
    }
  }
  function qc(x0, y0, mx, my, x1, y1, tone, w = 1) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 10; i++) {
      const k = i / 10, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      ln(lx, ly, x, y, tone, w);
      lx = x; ly = y;
    }
  }
  function ring(cx, cy, rx, ry, tone, w = 1, a0 = 0, a1 = TAU) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) * K / 4));
    for (let i = 0; i < n; i++) {
      const u = a0 + (a1 - a0) * i / n, v = a0 + (a1 - a0) * (i + 1) / n;
      ln(cx + Math.cos(u) * rx, cy + Math.sin(u) * ry, cx + Math.cos(v) * rx, cy + Math.sin(v) * ry, tone, w);
    }
  }
  function dot(x, y, tone, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, tone);
  }
  // 方向つきの濃淡
  function lin(v0, v1, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L2));
      return v0 + (v1 - v0) * u;
    };
  }
  // 縦向き円柱の陰影
  function cyl(lo, hi, xl, xr) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1.15 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.75));
  }
  // 重ねた部品の境目に太い輪郭線を入れる
  function part(draw, w = 2) {
    target = layer;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    target = base;
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -w; j <= w; j++) {
          for (let k = -w; k <= w; k++) {
            const o = i + j * S + k;
            if (j * j + k * k <= w * w + 1 - (w > 1) && !layer[o] && base[o]) base[o] = 1;
          }
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // 手前に浮く光や煙：白い芯と黒い縁
  function mark(X, Y, color) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    core.push(Y * S + X, color);
    halo.push(Y * S + X - 1, Y * S + X + 1, Y * S + X - S, Y * S + X + S);
  }
  function fx(x, y, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(X + i, Y + j, WHITE);
  }
  function fline(x0, y0, x1, y1, w = 2) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      mark(X, Y, WHITE);
      if (w > 1) { mark(X + 1, Y, WHITE); mark(X, Y + 1, WHITE); }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n; i <= n; i++) {
      mark(X + i, Y, WHITE);
      mark(X, Y + i, WHITE);
      if (Math.abs(i) <= n / 3) { mark(X + i, Y + i, WHITE); mark(X + i, Y - i, WHITE); }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) px[i] = base[i] === 2 ? WHITE : base[i] === 1 ? BLACK : 0;
    for (let i = 2 * S; i < S * S - 2 * S; i++) {
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (const o of [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]) {
        if (!base[i + o]) px[i + o] = BLACK;
      }
    }
    for (const i of halo) px[i] = BLACK;
    for (let k = 0; k < core.length; k += 2) px[core[k]] = core[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 布
    part(() => {
      poly([[12, 32], [61, 32], [66, 60], [6, 60]], lin(0.12, 0.45, 62, 62, 12, 32));
      for (let y = 36; y < 58; y += 4) for (let x = 10 + (y % 8) / 2; x < 62; x += 5) dot(x, y, 0.75, 1);
      for (let x = 10; x < 64; x += 4) ln(x, 57, x + 2, 57, 1);
      for (let x = 16; x < 60; x += 4) ln(x, 34.6, x + 2, 34.6, 1);
    });
    part(() => {
      rect(6, 60, 61, 4, 0.2);
      for (let x = 8; x < 66; x += 3) ln(x, 61, x, 63, 0.9);
    });
    // 寝かせた鍼
    for (let k = 0; k < 4; k++) {
      const y = 39 + k * 5, x = 12 - k;
      part(() => {
        seg(x, y, x + 7, y, 1.6, 1.6, (a, b) => (b < y ? 1 : 0.65));
        for (let i = 1; i < 7; i += 2) ln(x + i, y - 1.2, x + i, y + 1.2, 0);
        seg(x + 8, y, x + 29, y, 0.65, 0.4, 1);
      });
      if (Math.floor(f / 3) % 16 === k * 3) spark(x + 16 + k * 2, y, 2.4);
    }
    // 立つ鍼と鍼管
    const rise = f < 12 ? f / 12 : f < 40 ? 1 : 1 - (f - 40) / 8;
    const up = Math.round(rise * 8);
    const hit = (f >= 18 && f < 21) || (f >= 28 && f < 31);
    const tap = hit ? 1 : 0;
    part(() => ell(50, 53, 7, 2.5, 0));
    part(() => {
      seg(50, 53, 50, 16 - up + tap * 3, 0.6, 0.6, 1);
      const top = 14 - up + tap * 3;
      rect(48, top, 5, 9, cyl(0.3, 1.1, 48, 52));
      for (let i = 1; i < 9; i += 2) ln(48, top + i, 52, top + i, 0);
    });
    part(() => {
      rect(46, 27 + (8 - up) * 2, 9, 27 - (8 - up) * 2, cyl(0.2, 1.15, 45.5, 54.5));
      ell(50, 27 + (8 - up) * 2, 4.5, 2, 0.8);
      ell(50, 27 + (8 - up) * 2, 2.5, 1, 0);
    });
    // 指先
    const fy = f >= 12 && f < 40 ? (hit ? 9 - up + 8 : 5) : 3;
    part(() => {
      seg(34, fy - 1, 47, fy + 2, 3.6, 2.9, lin(0.6, 1.1, 40, fy + 6, 40, fy - 3));
      ell(46.6, fy + 0.8, 1.9, 1.5, 1);
      ring(46.6, fy + 0.8, 1.9, 1.5, 0);
      qc(39, fy - 3, 38, fy, 39, fy + 3, 0);
    });
    part(() => {
      rect(27, fy - 5, 8, 9.6, lin(0.05, 0.4, 30, fy + 5, 28, fy - 5));
      ln(33, fy - 4.6, 33, fy + 4, 1);
    });
    // 光の輪
    for (const start of [19, 29]) {
      const t = f - start;
      if (t < 0 || t > 9) continue;
      const rx = 5 + t * 1.4, ry = 2 + t * 0.55;
      const step = t < 4 ? 0.1 : t < 7 ? 0.22 : 0.4;
      for (let a = 0; a < TAU; a += step) fx(50 + Math.cos(a) * rx, 53 + Math.sin(a) * ry, t < 7 ? 2 : 1);
      if (t < 4) spark(50, 14, 3);
    }
    if (f < 19 || f >= 39) spark(56, 24, f % 8 < 4 ? 1.2 : 2);
  }

  return function(frame = 0) {
    base.fill(0);
    halo.length = 0;
    core.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return acupuncture_set_mono;
},
function(){
const cupping_glass_mono = (() => {
  // 吸い玉カッピング　1bit 12fps 48コマ
  const K = 2.14, CX = 33.86, CY = 34;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const halo = [], core = [];
  let target = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  // 設計座標と画面座標の変換
  const DX = x => (x - CX) * K + S / 2, DY = y => (y - CY) * K + S / 2;
  const clampX = v => (v < 3 ? 3 : v > S - 4 ? S - 4 : v);
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    target[Y * S + X] = v > BAYER[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // tone は 0(黒)〜1(白)、または (x, y, X, Y) を受け取る関数
  function area(x0, y0, x1, y1, test, tone) {
    const xa = clampX(Math.floor(DX(x0))), xb = clampX(Math.ceil(DX(x1)));
    const ya = clampX(Math.floor(DY(y0))), yb = clampX(Math.ceil(DY(y1)));
    const fn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - S / 2) / K + CY;
      for (let X = xa; X <= xb; X++) {
        const x = (X + 0.5 - S / 2) / K + CX;
        if (!test(x, y)) continue;
        const v = fn ? tone(x, y, X, Y) : tone;
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 楕円。tone に [暗, 明] を渡すと球の陰影になる
  function ell(cx, cy, rx, ry, tone) {
    let t = tone;
    if (Array.isArray(tone)) {
      t = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const l = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const u = Math.max(0, Math.min(1, (l + 0.25) / 1.05));
        return tone[0] + (tone[1] - tone[0]) * u;
      };
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t);
  }
  // 画素を (x, y) の整数座標に合わせた矩形
  function rect(x, y, w, h, tone) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    area(x0, y0, x1, y1, (a, b) => a >= x0 && a < x1 && b >= y0 && b < y1, tone);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    area(a, b, c, d, (x, y) => inPoly(x, y, p), tone);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      return dx * dx + dy * dy <= r * r;
    }, tone);
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, tone) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 12; i++) {
      const k = i / 12, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 12, r0 + (r1 - r0) * k, tone);
      lx = x; ly = y;
    }
  }
  // 画面上 w 画素の細線
  function ln(x0, y0, x1, y1, tone, w = 1) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      set(X, Y, tone);
      if (w > 1) { set(X + 1, Y, tone); set(X, Y + 1, tone); set(X + 1, Y + 1, tone); }
    }
  }
  function qc(x0, y0, mx, my, x1, y1, tone, w = 1) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 10; i++) {
      const k = i / 10, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      ln(lx, ly, x, y, tone, w);
      lx = x; ly = y;
    }
  }
  function ring(cx, cy, rx, ry, tone, w = 1, a0 = 0, a1 = TAU) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) * K / 4));
    for (let i = 0; i < n; i++) {
      const u = a0 + (a1 - a0) * i / n, v = a0 + (a1 - a0) * (i + 1) / n;
      ln(cx + Math.cos(u) * rx, cy + Math.sin(u) * ry, cx + Math.cos(v) * rx, cy + Math.sin(v) * ry, tone, w);
    }
  }
  function dot(x, y, tone, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, tone);
  }
  // 方向つきの濃淡
  function lin(v0, v1, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L2));
      return v0 + (v1 - v0) * u;
    };
  }
  // 縦向き円柱の陰影
  function cyl(lo, hi, xl, xr) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1.15 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.75));
  }
  // 重ねた部品の境目に太い輪郭線を入れる
  function part(draw, w = 2) {
    target = layer;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    target = base;
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -w; j <= w; j++) {
          for (let k = -w; k <= w; k++) {
            const o = i + j * S + k;
            if (j * j + k * k <= w * w + 1 - (w > 1) && !layer[o] && base[o]) base[o] = 1;
          }
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // 手前に浮く光や煙：白い芯と黒い縁
  function mark(X, Y, color) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    core.push(Y * S + X, color);
    halo.push(Y * S + X - 1, Y * S + X + 1, Y * S + X - S, Y * S + X + S);
  }
  function fx(x, y, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(X + i, Y + j, WHITE);
  }
  function fline(x0, y0, x1, y1, w = 2) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      mark(X, Y, WHITE);
      if (w > 1) { mark(X + 1, Y, WHITE); mark(X, Y + 1, WHITE); }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n; i <= n; i++) {
      mark(X + i, Y, WHITE);
      mark(X, Y + i, WHITE);
      if (Math.abs(i) <= n / 3) { mark(X + i, Y + i, WHITE); mark(X + i, Y - i, WHITE); }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) px[i] = base[i] === 2 ? WHITE : base[i] === 1 ? BLACK : 0;
    for (let i = 2 * S; i < S * S - 2 * S; i++) {
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (const o of [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]) {
        if (!base[i + o]) px[i + o] = BLACK;
      }
    }
    for (const i of halo) px[i] = BLACK;
    for (let k = 0; k < core.length; k += 2) px[core[k]] = core[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 肌
    part(() => {
      poly([[9, 39], [20, 36], [34, 37], [48, 36], [58, 39], [63, 46], [63, 59], [58, 63], [9, 63], [4, 59], [4, 46]], lin(0.3, 0.72, 44, 66, 30, 38));
      qc(6, 56, 33, 50, 61, 56, 0);
      qc(33.5, 56, 35, 59, 33.5, 62, 0);
    });
    [13, 33.5, 54].forEach((cx, k) => {
      const t = (f - 12 - k * 8 + N) % N;
      const lift = t < 16 ? [2, 5, 8, 10, 11, 11, 12, 12, 11, 11, 10, 8, 6, 4, 2, 0][t] : 0;
      const swell = lift ? Math.max(0, 3 - t) : 3 + Math.round(Math.sin(f / N * TAU * 3 + k * 2));
      const by = 41 - lift - (k === 1 ? 1 : 0);
      if (lift) {
        ell(cx, 41, 7.4, 2.7, 0.3);
        ring(cx, 41, 7.4, 2.7, 0);
      }
      part(() => {
        ell(cx, by - 10, 9.6, 10, [0.72, 1.2]);
        rect(cx - 7, by - 5, 15, 5, lin(0.75, 1.1, cx + 9, by, cx - 6, by - 6));
      });
      if (!lift) {
        ell(cx, by - 1, 6.8, 3.2 + swell, [0.18, 0.72]);
        ring(cx, by - 1, 6.8, 3.2 + swell, 0, 1, 3.14, TAU);
        rect(cx - 6, by, 13, 2, 0.35);
      }
      part(() => {
        area(cx - 10, by - 1, cx + 10, by + 3, (x, y) => {
          const nx = (x - cx) / 9.2, ny = (y - by) / 2.8;
          return nx * nx + ny * ny <= 1 && y >= by - 0.2;
        }, lin(0.3, 1, cx + 9, by, cx - 6, by));
      }, 1);
      part(() => ell(cx, by - 21, 2.6, 2.6, [0.4, 1.2]));
      qc(cx - 7.6, by - 9, cx - 7.6, by - 17, cx - 1, by - 18, 0);
      qc(cx - 6, by - 9, cx - 6, by - 15.4, cx - 1.6, by - 16.6, 1, 2);
      dot(cx - 5.6, by - 6, 1); dot(cx + 4, by - 15, 0);
      qc(cx + 7.4, by - 12, cx + 7.8, by - 7, cx + 6, by - 3, 0);
      if (lift && t < 6) {
        fline(cx - 9, 36 - t, cx - 10.4, 34.6 - t); fline(cx + 9, 36 - t, cx + 10.4, 34.6 - t);
        fx(cx - 6, 32 - t); fx(cx + 6, 32 - t);
      }
    });
  }

  return function(frame = 0) {
    base.fill(0);
    halo.length = 0;
    core.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cupping_glass_mono;
},
function(){
const spleen_organ_mono = (() => {
  // 脾臓　1bit 12fps 48コマ
  const K = 2.243, CX = 36, CY = 32.93;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const halo = [], core = [];
  let target = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  // 設計座標と画面座標の変換
  const DX = x => (x - CX) * K + S / 2, DY = y => (y - CY) * K + S / 2;
  const clampX = v => (v < 3 ? 3 : v > S - 4 ? S - 4 : v);
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    target[Y * S + X] = v > BAYER[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // tone は 0(黒)〜1(白)、または (x, y, X, Y) を受け取る関数
  function area(x0, y0, x1, y1, test, tone) {
    const xa = clampX(Math.floor(DX(x0))), xb = clampX(Math.ceil(DX(x1)));
    const ya = clampX(Math.floor(DY(y0))), yb = clampX(Math.ceil(DY(y1)));
    const fn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - S / 2) / K + CY;
      for (let X = xa; X <= xb; X++) {
        const x = (X + 0.5 - S / 2) / K + CX;
        if (!test(x, y)) continue;
        const v = fn ? tone(x, y, X, Y) : tone;
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 楕円。tone に [暗, 明] を渡すと球の陰影になる
  function ell(cx, cy, rx, ry, tone) {
    let t = tone;
    if (Array.isArray(tone)) {
      t = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const l = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const u = Math.max(0, Math.min(1, (l + 0.25) / 1.05));
        return tone[0] + (tone[1] - tone[0]) * u;
      };
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t);
  }
  // 画素を (x, y) の整数座標に合わせた矩形
  function rect(x, y, w, h, tone) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    area(x0, y0, x1, y1, (a, b) => a >= x0 && a < x1 && b >= y0 && b < y1, tone);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    area(a, b, c, d, (x, y) => inPoly(x, y, p), tone);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      return dx * dx + dy * dy <= r * r;
    }, tone);
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, tone) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 12; i++) {
      const k = i / 12, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 12, r0 + (r1 - r0) * k, tone);
      lx = x; ly = y;
    }
  }
  // 画面上 w 画素の細線
  function ln(x0, y0, x1, y1, tone, w = 1) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      set(X, Y, tone);
      if (w > 1) { set(X + 1, Y, tone); set(X, Y + 1, tone); set(X + 1, Y + 1, tone); }
    }
  }
  function qc(x0, y0, mx, my, x1, y1, tone, w = 1) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 10; i++) {
      const k = i / 10, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      ln(lx, ly, x, y, tone, w);
      lx = x; ly = y;
    }
  }
  function ring(cx, cy, rx, ry, tone, w = 1, a0 = 0, a1 = TAU) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) * K / 4));
    for (let i = 0; i < n; i++) {
      const u = a0 + (a1 - a0) * i / n, v = a0 + (a1 - a0) * (i + 1) / n;
      ln(cx + Math.cos(u) * rx, cy + Math.sin(u) * ry, cx + Math.cos(v) * rx, cy + Math.sin(v) * ry, tone, w);
    }
  }
  function dot(x, y, tone, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, tone);
  }
  // 方向つきの濃淡
  function lin(v0, v1, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L2));
      return v0 + (v1 - v0) * u;
    };
  }
  // 縦向き円柱の陰影
  function cyl(lo, hi, xl, xr) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1.15 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.75));
  }
  // 重ねた部品の境目に太い輪郭線を入れる
  function part(draw, w = 2) {
    target = layer;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    target = base;
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -w; j <= w; j++) {
          for (let k = -w; k <= w; k++) {
            const o = i + j * S + k;
            if (j * j + k * k <= w * w + 1 - (w > 1) && !layer[o] && base[o]) base[o] = 1;
          }
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // 手前に浮く光や煙：白い芯と黒い縁
  function mark(X, Y, color) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    core.push(Y * S + X, color);
    halo.push(Y * S + X - 1, Y * S + X + 1, Y * S + X - S, Y * S + X + S);
  }
  function fx(x, y, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(X + i, Y + j, WHITE);
  }
  function fline(x0, y0, x1, y1, w = 2) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      mark(X, Y, WHITE);
      if (w > 1) { mark(X + 1, Y, WHITE); mark(X, Y + 1, WHITE); }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n; i <= n; i++) {
      mark(X + i, Y, WHITE);
      mark(X, Y + i, WHITE);
      if (Math.abs(i) <= n / 3) { mark(X + i, Y + i, WHITE); mark(X + i, Y - i, WHITE); }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) px[i] = base[i] === 2 ? WHITE : base[i] === 1 ? BLACK : 0;
    for (let i = 2 * S; i < S * S - 2 * S; i++) {
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (const o of [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]) {
        if (!base[i + o]) px[i + o] = BLACK;
      }
    }
    for (const i of halo) px[i] = BLACK;
    for (let k = 0; k < core.length; k += 2) px[core[k]] = core[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const p = 0.5 - 0.5 * Math.cos(ph * 2);
    const s = 1 + p * 0.07;
    const P = (x, y) => [30 + (x - 30) * s, 33 + (y - 33) * s];
    part(() => {
      const pts = [[31, 6], [40, 9], [44, 17], [41, 24], [37, 30], [39, 37], [43, 43], [40, 53], [31, 60], [20, 59], [11, 50], [8, 38], [10, 25], [18, 12]];
      poly(pts.map(q => P(q[0], q[1])), (x, y) => {
        const nx = (x - 26) / 22, ny = (y - 33) / 30, d = Math.min(1, nx * nx + ny * ny);
        const l = -0.42 * nx - 0.45 * ny + 0.66 * Math.sqrt(1 - d * 0.8);
        return Math.max(0, Math.min(0.72, (l - 0.02) * 0.68));
      });
      // 表面の粒
      for (let k = 0; k < 34; k++) {
        const q = P(11 + (k * 13) % 29, 16 + (k * 19) % 42);
        if (q[0] > 25 || q[1] > 33) dot(q[0], q[1], k % 3 ? 0 : 0.8, 1);
      }
    });
    const hl = P(17, 27);
    curve(hl[0], hl[1] + 6, hl[0] - 1, hl[1] - 8, hl[0] + 11, hl[1] - 15, 1.4, 0.6, 1);
    dot(hl[0], hl[1] + 10, 1); dot(hl[0] + 1, hl[1] + 13.4, 1);
    qc(27, 56, 34, 55, 37, 49, 0, 2);
    qc(23, 40, 28, 44, 27, 50, 0);
    // 血管（明るい管と縞の管）
    part(() => {
      curve(62, 24, 48, 20, 36, 29, 3.4, 2.6, lin(0.7, 1.15, 52, 29, 48, 19));
      curve(46, 23, 39, 19, 36, 14, 1.8, 1.2, 0.95);
      curve(38, 28, 31, 30, 27, 26, 1.6, 0.9, 1);
      curve(38, 30, 32, 34, 29, 40, 1.6, 0.9, 0.9);
    });
    const vein = (x, y, X, Y) => ((X + Y) % 5 < 2 ? 0 : 0.8);
    part(() => {
      curve(62, 45, 50, 44, 37, 36, 3.4, 2.6, vein);
      curve(45, 42, 40, 46, 35, 50, 1.8, 1.1, vein);
      curve(38, 37, 31, 37, 25, 34, 1.5, 0.9, vein);
    });
    part(() => { ell(62, 24, 2.8, 3.9, 0.9); ell(62, 45, 2.8, 3.9, 0.6); });
    ell(62, 24, 1.3, 2.2, 0); ell(62, 45, 1.3, 2.2, 0);
    // 流れ込む血の粒
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 6) % 24) / 24, q = 1 - t;
      const x = q * q * 62 + 2 * q * t * 48 + t * t * 36, y = q * q * 24 + 2 * q * t * 20 + t * t * 29;
      ell(x, y, 2, 2, 0);
      ell(x, y, 1.2, 1.2, 1);
      dot(x, y, 0, 1);
      fx(57 - ((f + k * 6) % 24) * 0.5, 13 + k % 2 * 3 + t * 4);
    }
    if (p > 0.8) spark(12, 13, 2.4);
  }

  return function(frame = 0) {
    base.fill(0);
    halo.length = 0;
    core.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return spleen_organ_mono;
},
function(){
const chonmage_mono = (() => {
  // 凛々しいちょんまげ　1bit 12fps 48コマ
  const K = 2.046, CX = 36, CY = 32.21;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const halo = [], core = [];
  let target = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  // 設計座標と画面座標の変換
  const DX = x => (x - CX) * K + S / 2, DY = y => (y - CY) * K + S / 2;
  const clampX = v => (v < 3 ? 3 : v > S - 4 ? S - 4 : v);
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    target[Y * S + X] = v > BAYER[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // tone は 0(黒)〜1(白)、または (x, y, X, Y) を受け取る関数
  function area(x0, y0, x1, y1, test, tone) {
    const xa = clampX(Math.floor(DX(x0))), xb = clampX(Math.ceil(DX(x1)));
    const ya = clampX(Math.floor(DY(y0))), yb = clampX(Math.ceil(DY(y1)));
    const fn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - S / 2) / K + CY;
      for (let X = xa; X <= xb; X++) {
        const x = (X + 0.5 - S / 2) / K + CX;
        if (!test(x, y)) continue;
        const v = fn ? tone(x, y, X, Y) : tone;
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 楕円。tone に [暗, 明] を渡すと球の陰影になる
  function ell(cx, cy, rx, ry, tone) {
    let t = tone;
    if (Array.isArray(tone)) {
      t = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const l = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const u = Math.max(0, Math.min(1, (l + 0.25) / 1.05));
        return tone[0] + (tone[1] - tone[0]) * u;
      };
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t);
  }
  // 画素を (x, y) の整数座標に合わせた矩形
  function rect(x, y, w, h, tone) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    area(x0, y0, x1, y1, (a, b) => a >= x0 && a < x1 && b >= y0 && b < y1, tone);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    area(a, b, c, d, (x, y) => inPoly(x, y, p), tone);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      return dx * dx + dy * dy <= r * r;
    }, tone);
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, tone) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 12; i++) {
      const k = i / 12, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 12, r0 + (r1 - r0) * k, tone);
      lx = x; ly = y;
    }
  }
  // 画面上 w 画素の細線
  function ln(x0, y0, x1, y1, tone, w = 1) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      set(X, Y, tone);
      if (w > 1) { set(X + 1, Y, tone); set(X, Y + 1, tone); set(X + 1, Y + 1, tone); }
    }
  }
  function qc(x0, y0, mx, my, x1, y1, tone, w = 1) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 10; i++) {
      const k = i / 10, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      ln(lx, ly, x, y, tone, w);
      lx = x; ly = y;
    }
  }
  function ring(cx, cy, rx, ry, tone, w = 1, a0 = 0, a1 = TAU) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) * K / 4));
    for (let i = 0; i < n; i++) {
      const u = a0 + (a1 - a0) * i / n, v = a0 + (a1 - a0) * (i + 1) / n;
      ln(cx + Math.cos(u) * rx, cy + Math.sin(u) * ry, cx + Math.cos(v) * rx, cy + Math.sin(v) * ry, tone, w);
    }
  }
  function dot(x, y, tone, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, tone);
  }
  // 方向つきの濃淡
  function lin(v0, v1, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L2));
      return v0 + (v1 - v0) * u;
    };
  }
  // 縦向き円柱の陰影
  function cyl(lo, hi, xl, xr) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1.15 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.75));
  }
  // 重ねた部品の境目に太い輪郭線を入れる
  function part(draw, w = 2) {
    target = layer;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    target = base;
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -w; j <= w; j++) {
          for (let k = -w; k <= w; k++) {
            const o = i + j * S + k;
            if (j * j + k * k <= w * w + 1 - (w > 1) && !layer[o] && base[o]) base[o] = 1;
          }
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // 手前に浮く光や煙：白い芯と黒い縁
  function mark(X, Y, color) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    core.push(Y * S + X, color);
    halo.push(Y * S + X - 1, Y * S + X + 1, Y * S + X - S, Y * S + X + S);
  }
  function fx(x, y, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(X + i, Y + j, WHITE);
  }
  function fline(x0, y0, x1, y1, w = 2) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      mark(X, Y, WHITE);
      if (w > 1) { mark(X + 1, Y, WHITE); mark(X, Y + 1, WHITE); }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n; i <= n; i++) {
      mark(X + i, Y, WHITE);
      mark(X, Y + i, WHITE);
      if (Math.abs(i) <= n / 3) { mark(X + i, Y + i, WHITE); mark(X + i, Y - i, WHITE); }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) px[i] = base[i] === 2 ? WHITE : base[i] === 1 ? BLACK : 0;
    for (let i = 2 * S; i < S * S - 2 * S; i++) {
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (const o of [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]) {
        if (!base[i + o]) px[i + o] = BLACK;
      }
    }
    for (const i of halo) px[i] = BLACK;
    for (let k = 0; k < core.length; k += 2) px[core[k]] = core[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f % 24;
    const hop = [0, 0, 0, 0, 0, 0, 0, 0, 1, -2, -4, -5, -4, -2, 0, 1, 0, -1, 0, 0, 0, 0, 0, 0][t];
    // 首と着物
    part(() => seg(34, 46, 36, 56, 8, 9, lin(0.55, 0.95, 44, 54, 28, 46)));
    part(() => {
      poly([[20, 56], [31, 52], [38, 60], [45, 51], [55, 55], [61, 64], [13, 64]], lin(0.05, 0.35, 60, 64, 20, 54));
      for (let x = 16; x < 62; x += 4) for (let y = 57; y < 64; y += 3.4) {
        const xx = x + (y > 59 ? 2 : 0);
        if (Math.abs(xx - 38) > 7) dot(xx, y, 0.9, 1);
      }
    });
    part(() => { seg(30, 53, 39, 63, 1.7, 1.7, 1); seg(46, 52, 38, 63, 1.7, 1.7, 1); }, 1);
    // 頭（左向き）
    part(() => {
      ell(34, 33, 18, 19, [0.75, 1.15]);
      poly([[18, 30], [14, 38], [11, 42], [16, 43], [17, 49], [22, 54], [32, 54], [34, 40]], lin(0.85, 1.05, 30, 56, 14, 34));
    });
    // 青く剃った月代
    part(() => {
      area(16, 13, 52, 34, (x, y) => {
        const nx = (x - 34) / 18, ny = (y - 33) / 19;
        return nx * nx + ny * ny <= 1 && y <= 24 + (x > 40 ? (x - 40) * 0.6 : 0);
      }, (x, y, X, Y) => {
        const l = x < 30 && y < 22 ? 1 : 0.78;
        return (X + (Y >> 1) * 2) % 4 === 0 && Y % 2 === 0 ? 0 : l;
      });
    }, 1);
    // 鬢と後ろ髪
    part(() => {
      poly([[34, 22], [44, 22], [52, 28], [55, 36], [53, 45], [47, 51], [42, 48], [44, 40], [38, 34], [36, 40], [33, 40], [32, 28]], 0);
      qc(36, 24, 48, 27, 52, 40, 1);
      qc(35, 27, 44, 30, 48, 46, 0.75);
      qc(40, 23, 50, 29, 53, 36, 0.5);
      qc(34, 30, 34, 34, 35, 38, 0.75);
    });
    part(() => { ell(38, 38, 4.2, 5.5, [0.7, 1.1]); qc(39, 35, 35, 37, 38, 41.5, 0); });
    // 凛々しい眉と目
    seg(17, 29, 27, 27, 1.2, 1.8, 0);
    ell(22, 35.4, 3.2, 2.2, 1);
    qc(18.6, 34.6, 22, 32.4, 26, 34.6, 0, 2);
    ell(21.4, 35.6, 1.5, 1.8, 0);
    dot(20.9, 34.9, 1, 1);
    qc(12.6, 41.6, 13.8, 42.4, 15, 41, 0);
    ln(17, 47, 23, 46, 0, 2);
    for (let i = 0; i < 4; i++) ln(27 + i * 1.6, 40, 26 + i * 1.6, 42.4, 0);
    // 髷
    part(() => {
      seg(49, 24, 48, 13 + hop * 0.5, 3.6, 2.8, 0);
      qc(48, 22, 46.6, 18, 47, 13 + hop * 0.5, 1);
    });
    part(() => {
      curve(47, 11 + hop * 0.6, 37, 5 + hop, 25, 10 + hop, 2.8, 3.4, 0);
      ell(23, 11 + hop, 3.5, 3.7, 0);
      qc(44, 9.6 + hop * 0.8, 36, 6 + hop, 27, 9.4 + hop, 0.75);
      qc(43, 11.6 + hop * 0.8, 36, 8.6 + hop, 27, 11.6 + hop, 0.5);
      ring(23, 11 + hop, 2.2, 2.3, 0.75, 1, 3.4, 5.6);
    });
    const gl = (f * 1.5) % 40;
    for (let k = 0; k < 4; k++) {
      const u = (gl + k) / 40;
      if (u < 1) {
        const q = 1 - u;
        dot(q * q * 26 + 2 * q * u * 36 + u * u * 46, q * q * (9 + hop) + 2 * q * u * (6 + hop) + u * u * (10 + hop), 1, k === 1 || k === 2 ? 3 : 2);
      }
    }
    // 元結
    part(() => {
      seg(45, 9 + hop * 0.6, 51, 16 + hop * 0.5, 2.1, 2.1, 1);
      ln(46.6, 14 + hop * 0.55, 49.6, 11.2 + hop * 0.55, 0);
    });
    if (hop <= -4) { spark(12, 10, 3); spark(58, 9, 2.2); }
  }

  return function(frame = 0) {
    base.fill(0);
    halo.length = 0;
    core.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chonmage_mono;
},
function(){
const finger_gun_mono = (() => {
  // 指鉄砲のポーズ　1bit 12fps 48コマ
  const K = 1.9, CX = 30.64, CY = 31.86;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const halo = [], core = [];
  let target = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  // 設計座標と画面座標の変換
  const DX = x => (x - CX) * K + S / 2, DY = y => (y - CY) * K + S / 2;
  const clampX = v => (v < 3 ? 3 : v > S - 4 ? S - 4 : v);
  function set(X, Y, v) {
    if (X < 3 || Y < 3 || X > S - 4 || Y > S - 4) return;
    target[Y * S + X] = v > BAYER[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // tone は 0(黒)〜1(白)、または (x, y, X, Y) を受け取る関数
  function area(x0, y0, x1, y1, test, tone) {
    const xa = clampX(Math.floor(DX(x0))), xb = clampX(Math.ceil(DX(x1)));
    const ya = clampX(Math.floor(DY(y0))), yb = clampX(Math.ceil(DY(y1)));
    const fn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - S / 2) / K + CY;
      for (let X = xa; X <= xb; X++) {
        const x = (X + 0.5 - S / 2) / K + CX;
        if (!test(x, y)) continue;
        const v = fn ? tone(x, y, X, Y) : tone;
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 楕円。tone に [暗, 明] を渡すと球の陰影になる
  function ell(cx, cy, rx, ry, tone) {
    let t = tone;
    if (Array.isArray(tone)) {
      t = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const l = -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const u = Math.max(0, Math.min(1, (l + 0.25) / 1.05));
        return tone[0] + (tone[1] - tone[0]) * u;
      };
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t);
  }
  // 画素を (x, y) の整数座標に合わせた矩形
  function rect(x, y, w, h, tone) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    area(x0, y0, x1, y1, (a, b) => a >= x0 && a < x1 && b >= y0 && b < y1, tone);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, tone) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    area(a, b, c, d, (x, y) => inPoly(x, y, p), tone);
  }
  // 太さが変化する線分
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * ax + (y - y0) * ay) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const dx = x0 + k * ax - x, dy = y0 + k * ay - y, r = r0 + (r1 - r0) * k;
      return dx * dx + dy * dy <= r * r;
    }, tone);
  }
  function curve(x0, y0, mx, my, x1, y1, r0, r1, tone) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 12; i++) {
      const k = i / 12, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      seg(lx, ly, x, y, r0 + (r1 - r0) * (i - 1) / 12, r0 + (r1 - r0) * k, tone);
      lx = x; ly = y;
    }
  }
  // 画面上 w 画素の細線
  function ln(x0, y0, x1, y1, tone, w = 1) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      set(X, Y, tone);
      if (w > 1) { set(X + 1, Y, tone); set(X, Y + 1, tone); set(X + 1, Y + 1, tone); }
    }
  }
  function qc(x0, y0, mx, my, x1, y1, tone, w = 1) {
    let lx = x0, ly = y0;
    for (let i = 1; i <= 10; i++) {
      const k = i / 10, q = 1 - k;
      const x = q * q * x0 + 2 * q * k * mx + k * k * x1, y = q * q * y0 + 2 * q * k * my + k * k * y1;
      ln(lx, ly, x, y, tone, w);
      lx = x; ly = y;
    }
  }
  function ring(cx, cy, rx, ry, tone, w = 1, a0 = 0, a1 = TAU) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) * K / 4));
    for (let i = 0; i < n; i++) {
      const u = a0 + (a1 - a0) * i / n, v = a0 + (a1 - a0) * (i + 1) / n;
      ln(cx + Math.cos(u) * rx, cy + Math.sin(u) * ry, cx + Math.cos(v) * rx, cy + Math.sin(v) * ry, tone, w);
    }
  }
  function dot(x, y, tone, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, tone);
  }
  // 方向つきの濃淡
  function lin(v0, v1, x0, y0, x1, y1) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay;
    return (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / L2));
      return v0 + (v1 - v0) * u;
    };
  }
  // 縦向き円柱の陰影
  function cyl(lo, hi, xl, xr) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1.15 - Math.abs((x - xl) / (xr - xl) - 0.32) * 1.75));
  }
  // 重ねた部品の境目に太い輪郭線を入れる
  function part(draw, w = 2) {
    target = layer;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    target = base;
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -w; j <= w; j++) {
          for (let k = -w; k <= w; k++) {
            const o = i + j * S + k;
            if (j * j + k * k <= w * w + 1 - (w > 1) && !layer[o] && base[o]) base[o] = 1;
          }
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) {
      for (let X = bx0; X <= bx1; X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // 手前に浮く光や煙：白い芯と黒い縁
  function mark(X, Y, color) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    core.push(Y * S + X, color);
    halo.push(Y * S + X - 1, Y * S + X + 1, Y * S + X - S, Y * S + X + S);
  }
  function fx(x, y, w = 2) {
    const X = Math.round(DX(x) - w / 2), Y = Math.round(DY(y) - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(X + i, Y + j, WHITE);
  }
  function fline(x0, y0, x1, y1, w = 2) {
    const ax = DX(x0), ay = DY(y0), bx = DX(x1), by = DY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n), Y = Math.floor(ay + (by - ay) * i / n);
      mark(X, Y, WHITE);
      if (w > 1) { mark(X + 1, Y, WHITE); mark(X, Y + 1, WHITE); }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n; i <= n; i++) {
      mark(X + i, Y, WHITE);
      mark(X, Y + i, WHITE);
      if (Math.abs(i) <= n / 3) { mark(X + i, Y + i, WHITE); mark(X + i, Y - i, WHITE); }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) px[i] = base[i] === 2 ? WHITE : base[i] === 1 ? BLACK : 0;
    for (let i = 2 * S; i < S * S - 2 * S; i++) {
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (const o of [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1]) {
        if (!base[i + o]) px[i + o] = BLACK;
      }
    }
    for (const i of halo) px[i] = BLACK;
    for (let k = 0; k < core.length; k += 2) px[core[k]] = core[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f % 24;
    const kick = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -4, -7, -8, -6, -4, -3, -1, 0, 1, 0, 0, 0][t];
    const k2 = Math.round(kick * 0.4);
    const skin = (x0, y0, x1, y1) => lin(0.58, 1.12, x0, y0, x1, y1);
    // 袖
    part(() => {
      seg(53, 51, 56, 55, 9, 8, lin(0.05, 0.4, 62, 62, 52, 44));
      qc(48, 58, 56, 52, 62, 47, 0.8);
      qc(50, 62, 58, 58, 65, 52, 0.8);
    });
    part(() => {
      seg(49, 53 + k2, 55, 45 + k2, 3.4, 3.4, lin(0.8, 1.1, 55, 52, 49, 47));
      ln(50, 54 + k2, 56.4, 45.6 + k2, 0);
    });
    // 親指
    part(() => curve(42, 36 + k2, 46, 20 + k2, 40, 7 + k2, 6, 3.8, skin(52, 30, 36, 12)));
    part(() => { ell(40, 9 + k2, 2.5, 3.3, 1); ring(40, 9 + k2, 2.5, 3.3, 0); }, 1);
    qc(39, 17 + k2, 42, 18.5 + k2, 45.6, 17 + k2, 0);
    // 手の甲
    part(() => {
      ell(41, 40 + k2, 14, 12.5, [0.55, 1.12]);
      seg(44, 44 + k2, 52, 50 + k2, 8, 7, 0.75);
      qc(43, 30 + k2, 49, 34 + k2, 50, 42 + k2, 0);
    });
    // 曲げた指
    for (let i = 2; i >= 0; i--) {
      const x = 30 + i * 4, y = 44 + i * 6 + k2;
      part(() => {
        seg(x, y, x + 12, y + 1, 3.6 - i * 0.2, 3.4, skin(x + 8, y + 6, x - 1, y - 3));
        qc(x + 4, y - 3, x + 3, y, x + 4, y + 3, 0);
      });
    }
    // 人差し指（手前に向ける）
    part(() => curve(38, 35 + k2, 26, 33 + k2, 14, 40 + kick, 5, 6, skin(28, 48 + kick, 20, 30 + kick)));
    part(() => {
      ell(13, 40 + kick, 6.6, 6.6, [0.6, 1.15]);
    });
    ell(11.5, 38.5 + kick, 3.7, 3.1, 1);
    ring(11.5, 38.5 + kick, 3.7, 3.1, 0);
    qc(9.6, 38 + kick, 10, 36.8 + kick, 11.6, 36.6 + kick, 0.5);
    qc(23, 32 + kick * 0.5, 21.6, 37 + kick * 0.5, 24, 42.4 + kick * 0.5, 0);
    qc(35, 31 + k2, 33, 35 + k2, 35, 39 + k2, 0);
    if (t >= 13 && t < 21) {
      const r = t < 15 ? 5 : t < 18 ? 4 : 2.2;
      spark(11, 17 - (t - 13), r);
      if (t < 18) {
        for (const [dx, dy] of [[-7, -6], [8, -5], [-8, 6], [9, 5]]) {
          const m = 1 + (t - 13) * 0.2;
          spark(11 + dx * m, 18 + dy * m, 1);
        }
      }
    } else {
      fline(5.4, 28, 7.6, 30.6); fline(13, 25.6, 13, 28.4);
      if (t % 8 < 4) fline(2.6, 36, 5.6, 36.6);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    halo.length = 0;
    core.length = 0;
    target = base;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return finger_gun_mono;
}
]);
