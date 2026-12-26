window.pixelBatch("5021-mono",[
function(){
const mochi_maker_mono = (() => {
  // 自動もちつき機　1bit 12fps 48コマ
  const K = 2.271, CX = 33.5, CY = 35.43;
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
    const spin = ph * 3;
    const stretch = Math.max(0, Math.sin(ph * 2));
    // 本体
    part(() => {
      poly([[11, 37], [57, 37], [54, 60], [14, 60]], cyl(0.55, 1.2, 10, 58));
      ell(34, 60, 20, 3.4, cyl(0.45, 1, 10, 58));
      qc(14, 57, 34, 62, 54, 57, 0);
    });
    part(() => { rect(16, 62, 7, 3, 0.2); rect(45, 62, 7, 3, 0.2); });
    part(() => rect(22, 47, 24, 10, 0.65), 1);
    rect(23.6, 48.6, 11.6, 6.8, 0);
    for (let k = 0; k < 4; k++) if (k <= Math.floor(f / 12)) rect(25.2 + k * 2.3, 50.4, 1.2, 3, 1);
    part(() => { ell(40, 52, 2.9, 2.9, [0, 0.55]); dot(39, 51, 1); }, 1);
    // 透明なふた
    part(() => {
      area(12, 8, 56, 37, (x, y) => {
        const nx = (x - 34) / 21, ny = (y - 37) / 27;
        return nx * nx + ny * ny <= 1;
      }, (x, y) => {
        const nx = (x - 34) / 21, ny = (y - 37) / 27;
        return nx * nx + ny * ny > 0.82 ? 0.78 : 1;
      });
    });
    part(() => { ell(34, 9, 7, 3, [0.15, 0.85]); ln(29, 8, 36, 7.6, 1); });
    // 臼の中
    part(() => ell(34, 36, 19, 3.6, 0.3));
    // 回る餅
    const h = Math.round(stretch * 9);
    const sx = Math.cos(spin) * 4;
    part(() => {
      ell(34, 33, 14 - h * 0.35, 6, [0.55, 1.2]);
    }, 1);
    part(() => {
      ell(34 + sx, 29 - h * 0.3, 9 - h * 0.25, 6, [0.68, 1.25]);
      if (h > 1) {
        seg(34 + sx, 29, 34 - sx * 0.8, 27 - h, 4.5 - h * 0.2, 2, lin(0.75, 1.1, 40, 30, 30, 22));
        ell(34 - sx * 0.8, 26 - h, 4, 3.4, [0.68, 1.25]);
      }
    }, 1);
    for (let k = 0; k < 3; k++) {
      const a = spin + k * TAU / 3;
      const x = 34 + Math.cos(a) * 9, y = 33 + Math.sin(a) * 2.4;
      qc(x - 1, y, x + 1, y + 1.4, x + 3, y + (Math.cos(a) > 0 ? 0.4 : -0.4), 0);
    }
    part(() => {
      ell(34, 37.5, 23.5, 2.8, cyl(0.15, 1.1, 10, 58));
    });
    // ふたの反射
    qc(16, 28, 17, 16, 27, 12.4, 0.5, 2);
    dot(16, 31.4, 0.5); dot(31, 11.4, 0.5);
    qc(52, 27, 51, 19, 45, 15, 0);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      const x0 = [8, 58, 52][k], y0 = 28 - t * 0.3;
      for (let j = 0; j < 8; j++) {
        const x = x0 + Math.sin((j + t) / 2.2) * 2, y = y0 - j;
        if (t < 36 || j % 2) fline(x, y, x0 + Math.sin((j + 1 + t) / 2.2) * 2, y - 0.8, t < 24 ? 2 : 1);
      }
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
return mochi_maker_mono;
},
function(){
const soft_serve_machine_mono = (() => {
  // ソフトクリーム製造機　1bit 12fps 48コマ
  const K = 2.116, CX = 34.21, CY = 33.29;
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
    const g = (f + 34) % N;
    const grow = g < 36 ? g / 36 : 1;
    const down = g < 36;
    // 本体
    part(() => rect(27, 5, 34, 56, cyl(0.25, 1.1, 24, 62)));
    part(() => {
      rect(25, 3, 38, 6, cyl(0.05, 0.75, 24, 62));
      rect(25, 59, 38, 5, cyl(0.05, 0.6, 24, 62));
      ln(26, 4.6, 61, 4.6, 1);
    });
    part(() => rect(33, 13, 22, 15, lin(0, 0.3, 54, 28, 36, 13)));
    ln(35, 15, 39, 15, 1); ln(35, 15, 35, 19, 1);
    // 窓の中のアイス
    part(() => {
      poly([[40, 22], [48, 22], [44, 27]], 0.5);
      ln(42, 22, 45, 26, 0); ln(46, 22, 43, 26, 0);
      ell(44, 21, 5, 2.4, 1);
      ell(44, 18.5, 3.6, 2.2, 1);
      ell(44, 16.5, 2, 1.8, 1);
      qc(40, 21, 44, 22.6, 48, 20.6, 0);
      qc(41.6, 18.6, 44, 19.8, 46.6, 18, 0);
    }, 1);
    for (let k = 0; k < 3; k++) {
      part(() => { ell(36 + k * 8, 34, 2.5, 2.5, [[0, 0.5], [0.5, 1.2], [0.2, 0.8]][k]); });
      dot(35.2 + k * 8, 33.2, 1);
    }
    part(() => rect(33, 42, 22, 12, 0.45));
    for (let y = 45; y < 53; y += 3) { ln(35, y, 52, y, 0, 2); ln(35, y + 1.2, 52, y + 1.2, 1); }
    ln(58, 12, 58, 55, 1, 2);
    // 注ぎ口
    part(() => {
      rect(12, 14, 16, 9, cyl(0.15, 1.1, 11, 28));
      ln(12, 16, 27, 16, 0);
    });
    part(() => rect(15, 23, 9, 4, cyl(0.1, 0.9, 14.5, 23.5)));
    // レバー
    const ang = down ? Math.min(1, g / 4) : Math.max(0, 1 - (g - 36) / 4);
    const lx = 27 - ang * 8, ly = 4 + ang * 3;
    part(() => seg(27, 17, lx, ly + 2, 1.4, 1.4, 0.85));
    part(() => ell(lx, ly + 1, 3.5, 3.5, [0, 0.55]));
    dot(lx - 1.2, ly - 0.2, 1);
    // コーン
    part(() => {
      poly([[10, 47], [29, 47], [20, 65], [19, 65]], lin(0.4, 0.95, 28, 56, 12, 50));
      for (let k = -3; k <= 4; k++) {
        for (const dir of [1, -1]) {
          for (let y = 48; y < 64; y += 0.5) {
            const x = 19.5 + k * 4.6 + dir * (y - 55) * 0.6;
            if (Math.abs(x - 19.5) < (65 - y) * 0.5 - 0.5) dot(x, y, 0, 1);
          }
        }
      }
    });
    part(() => rect(9, 45, 22, 3, cyl(0.45, 1.1, 8, 31)));
    // 白い渦
    const tiers = [[19.5, 43, 11.5, 3.8], [20, 38.5, 9, 3.4], [19, 34.5, 6.4, 3]];
    tiers.forEach(([x, y, rx, ry], k) => {
      const a = Math.min(1, Math.max(0, grow * 3 - k));
      if (a <= 0.1) return;
      const w = rx * (0.4 + 0.6 * a);
      part(() => {
        ell(x, y, w, ry, [0.62, 1.3]);
        qc(x - w * 0.7, y + ry * 0.35, x, y + ry * 0.85, x + w * 0.8, y - ry * 0.2, 0);
      });
    });
    if (grow >= 1) {
      part(() => curve(19, 33, 17, 28, 23, 28, 2.6, 0.7, lin(0.7, 1.2, 22, 33, 17, 28)));
      const s = f % 12 < 6 ? 2 : 1;
      spark(27.6, 29, s + 1); spark(7.4, 37, s);
    }
    if (down) {
      const tip = grow < 0.33 ? 43 : grow < 0.66 ? 38 : grow < 1 ? 33 : 29;
      part(() => seg(19.5, 28, 19.5 + Math.sin(f) * 0.6, tip, 2, 2, 1));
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
return soft_serve_machine_mono;
},
function(){
const hand_dryer_mono = (() => {
  // ハンドドライヤー　1bit 12fps 48コマ
  const K = 2.069, CX = 32.79, CY = 35.43;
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
    const flip = Math.floor(f / 12) % 2;
    const sway = Math.round(Math.sin(f / N * TAU * 4) * 2);
    // 本体
    part(() => {
      poly([[14, 3], [53, 3], [57, 7], [57, 22], [52, 26], [15, 26], [10, 22], [10, 7]], lin(0.6, 1.2, 56, 28, 24, 6));
    });
    part(() => { rect(12, 22, 44, 3, 0.45); });
    part(() => rect(21, 25, 26, 3, 0.1));
    ln(14, 8, 14, 18, 1, 2); ln(16, 5.4, 36, 5.4, 1, 2);
    part(() => { rect(25, 10, 17, 7, 0.75); ln(28, 12.4, 39, 12.4, 0); ln(28, 14.6, 39, 14.6, 0); }, 1);
    const green = f % 24 >= 8;
    part(() => {
      ell(50, 16, 2.8, 2.8, green ? 1 : 0.12);
      if (green) ell(50, 16, 1, 1, 0.5);
    });
    if (green) { fline(45, 16, 46, 16, 1); fline(54, 16, 55, 16, 1); fline(50, 11, 50, 12, 1); fline(50, 20, 50, 21, 1); }
    // 風
    for (let k = 0; k < 6; k++) {
      const x = 20 + k * 5.6;
      const wx = y => x + (k - 2.5) * (y - 30) * 0.14 + Math.sin((y + f) / 3) * 0.7;
      for (let y = 30; y < 45; y++) {
        const u = (y - f * 2 + k * 5 + 960) % 10;
        if (u < 5) fline(wx(y), y, wx(y + 1), y + 1, u < 2 ? 1 : 2);
      }
    }
    // 手
    const hx = 33 + sway, s = flip ? -1 : 1;
    part(() => {
      seg(hx + s * 13, 60, hx + s * 23, 62, 5.6, 5.6, lin(0.05, 0.45, hx + s * 20, 68, hx + s * 20, 55));
      ln(hx + s * 17, 55, hx + s * 15, 65, 1);
      ln(hx + s * 19.6, 56, hx + s * 17.6, 66, 1);
    });
    part(() => {
      seg(hx + s * 4, 55, hx + s * 15, 60, 7.5, 5, 0.82);
      ell(hx + s * 3, 54, 10, 8.4, flip ? [0.55, 1] : [0.65, 1.15]);
    });
    for (let k = 0; k < 4; k++) {
      const y = 48 + k * 4.4, len = [14, 17, 16, 12][k];
      part(() => seg(hx - s * 3, y + 1, hx - s * (len + 3), y - 1, 2.4, 2, lin(0.65, 1.12, hx, y + 3, hx, y - 3)));
      if (flip) { ell(hx - s * (len + 1.6), y - 1, 1.9, 1.3, 1); ring(hx - s * (len + 1.6), y - 1, 1.9, 1.3, 0); }
      else ln(hx - s * (len - 3), y - 2.4, hx - s * (len - 3.4), y + 0.8, 0);
    }
    part(() => curve(hx + s * 6, 52, hx + s * 2, 43, hx - s * 6, 43, 3, 2.3, lin(0.75, 1.15, hx, 50, hx, 41)));
    if (!flip) { qc(hx - 1, 51, hx + 4, 54, hx + 3, 60, 0); qc(hx - 2, 56, hx + 2, 57, hx + 4, 55, 0); }
    else { dot(hx - 2, 50, 1); dot(hx - 2, 55, 1); dot(hx - 2, 59, 1); qc(hx - 5, 52, hx - 1, 53, hx + 3, 51, 0); }
    // 飛ぶ水滴
    for (let k = 0; k < 8; k++) {
      const t = (f + k * 3) % 12, d = k % 2 ? 1 : -1;
      const x = 33.5 + d * (12 + (k % 4) * 2 + t * 0.9), y = 46 - (k % 3) * 4 + t * t * 0.09 - t * 0.8;
      fx(x, y, 1); fx(x, y + 0.9, 3);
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
return hand_dryer_mono;
},
function(){
const butsudan_mono = (() => {
  // 金箔の仏壇　1bit 12fps 48コマ
  const K = 2.217, CX = 33.5, CY = 33.29;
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
    const fl = [0, 1, 1, 0, -1, -1, 0, 0][f % 8];
    // 外箱
    part(() => {
      poly([[17, 9], [24, 4], [43, 4], [50, 9]], lin(0, 0.5, 46, 10, 24, 3));
      rect(17, 9, 34, 50, 0.08);
    });
    part(() => { rect(15, 8, 38, 4, cyl(0.05, 0.45, 14, 53)); ln(16, 9, 51, 9, 1); });
    // 金の内陣
    part(() => rect(20, 14, 28, 36, (x, y, X) => {
      const v = 1.08 - Math.hypot((x - 33.5) / 22, (y - 27) / 30) * 0.55;
      return X % 7 === 0 ? v - 0.45 : v;
    }));
    part(() => {
      poly([[20, 14], [48, 14], [48, 19], [44, 18], [39, 21], [34, 18], [29, 21], [24, 18], [20, 19]], 0.35);
      ln(21, 15.4, 47, 15.4, 1);
    }, 1);
    // 光背と仏像
    part(() => {
      ell(33.5, 27, 7.4, 8.4, 1);
      for (let q = 0; q < TAU; q += TAU / 14) ln(33.5 + Math.cos(q) * 3.6, 27 + Math.sin(q) * 4, 33.5 + Math.cos(q) * 6.6, 27 + Math.sin(q) * 7.6, 0);
    });
    part(() => {
      ell(33.5, 24.5, 3, 3.2, [0.45, 1]);
      ring(33.5, 24.5, 3, 3.2, 0);
      ell(33.5, 21.6, 1.8, 1.5, 0);
      poly([[30, 28], [37, 28], [41, 35.6], [26, 35.6]], lin(0, 0.3, 40, 36, 30, 28));
      qc(31, 29, 33.5, 33, 36, 29, 1);
      ln(32, 24.6, 33, 24.6, 0); ln(34.6, 24.6, 35.6, 24.6, 0);
    }, 1);
    part(() => { ell(33.5, 36.5, 7.8, 2.1, 0.85); for (let x = 28; x < 40; x += 2.4) ln(x, 35.6, x, 38, 0); }, 1);
    // 段
    part(() => { rect(23, 39, 22, 3, cyl(0, 0.45, 23, 45)); ln(23, 39.2, 44, 39.2, 1); });
    part(() => { rect(20, 46, 28, 4, cyl(0, 0.45, 20, 48)); ln(20, 46.2, 47, 46.2, 1); });
    // 灯明
    for (const x of [23, 44]) {
      part(() => { rect(x, 34, 2, 5, 1); rect(x - 1, 38, 4, 2, 0.5); }, 1);
      part(() => {
        ell(x + 0.5 + fl * 0.4, 30.5, 1.9, 3.1 + fl * 0.4, 1);
        ell(x + 0.5 + fl * 0.2, 31.4, 0.8, 1.2, 0.3);
      });
      fline(x - 3.4, 30 - fl * 0.6, x - 2.4, 30.6, 1); fline(x + 3.4, 30.6, x + 4.4, 30 + fl * 0.6, 1);
    }
    // 花
    for (const [x, v] of [[25, 1], [42, 0.8]]) {
      part(() => rect(x - 2, 44, 5, 3, cyl(0.2, 1, x - 2.5, x + 2.5)), 1);
      part(() => { ell(x - 2, 43, 2.1, 1.4, 0.25); ell(x + 3, 43, 2.1, 1.4, 0.4); }, 1);
      for (const [ox, oy] of [[-2, 41], [0, 39.8], [2, 41.6]]) {
        part(() => { ell(x + ox, oy, 1.4, 1.4, v); dot(x + ox, oy, 0, 1); }, 1);
      }
    }
    // 香炉と線香
    part(() => { rect(29, 45, 10, 4, cyl(0.2, 1.1, 28.5, 39)); ell(33.5, 45, 5, 1.6, 0.85); ring(33.5, 45, 3.4, 0.9, 0); });
    ln(33.5, 39.4, 33.5, 44.6, 0, 2); dot(33.8, 39.2, 1);
    for (let j = 0; j < 25; j++) {
      const x = 33.5 + Math.sin(j / 3.2 - f / N * TAU * 3) * (0.6 + j * 0.12);
      const x2 = 33.5 + Math.sin((j + 1) / 3.2 - f / N * TAU * 3) * (0.6 + (j + 1) * 0.12);
      if (j < 17 || (j + f) % 3) fline(x, 38 - j, x2, 37 - j, 1);
    }
    // 引き出し
    part(() => rect(20, 52, 28, 6, 0.15));
    ln(21, 52.6, 46, 52.6, 1); ln(21, 57, 46, 57, 0.75); rect(31.4, 54, 5, 2, 1);
    // 開いた扉
    for (const s of [-1, 1]) {
      const X = v => 33.5 + s * v;
      part(() => poly([[X(17), 11], [X(30), 6], [X(30), 62], [X(17), 57]], lin(0, 0.3, X(32), 62, X(16), 14)));
      part(() => poly([[X(19), 15], [X(28), 12], [X(28), 55], [X(19), 52]], 0.85), 1);
      part(() => poly([[X(20.5), 18], [X(26.5), 16], [X(26.5), 51], [X(20.5), 49]], 0.05), 1);
      part(() => { ell(X(23.5), 33, 2.5, 3.5, 0.9); ring(X(23.5), 33, 1.2, 1.8, 0); }, 1);
      qc(X(23.5), 20, X(21), 24, X(23.5), 28, 0.75);
      qc(X(23.5), 39, X(26), 43, X(23.5), 47, 0.75);
      dot(X(18), 34, 1); dot(X(18), 35.6, 1);
    }
    part(() => { rect(14, 59, 40, 4, cyl(0.05, 0.45, 13, 54)); ln(15, 59.4, 52, 59.4, 1); });
    spark(f % 24 < 12 ? 40 : 27, f % 24 < 12 ? 20 : 29, f % 6 < 3 ? 2 : 1);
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
return butsudan_mono;
},
function(){
const wingback_chair_mono = (() => {
  // 耳付きの安楽椅子　1bit 12fps 48コマ
  const K = 2.165, CX = 34.93, CY = 34;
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
    const green = (x0, y0, x1, y1) => lin(0.06, 0.55, x0, y0, x1, y1);
    // 脚
    part(() => {
      for (const [x, s] of [[15, -1], [52, 1]]) {
        curve(x, 52, x + s * 3, 57, x + s * 1, 63, 2.7, 1.4, 0.2);
        qc(x - 1, 54, x + s * 2 - 1, 57, x + s * 0.6 - 0.6, 62, 0.85);
      }
      seg(21, 53, 21, 59, 1.4, 1, 0); seg(46, 53, 46, 59, 1.4, 1, 0);
    });
    // 背もたれと耳
    part(() => poly([[17, 8], [23, 4], [34, 3], [45, 4], [51, 8], [50, 42], [18, 42]], green(52, 42, 20, 4)));
    for (const [x, y] of [[26, 12], [34, 12], [42, 12], [30, 19], [38, 19], [26, 26], [34, 26], [42, 26]]) {
      qc(x - 3.6, y - 3.2, x - 1.6, y - 2, x - 0.6, y - 0.6, 0);
      qc(x + 3.6, y - 3.2, x + 1.6, y - 2, x + 0.6, y - 0.6, 0);
      qc(x - 3.6, y + 3.2, x - 1.6, y + 2, x - 0.6, y + 0.6, 0);
      qc(x + 3.6, y + 3.2, x + 1.6, y + 2, x + 0.6, y + 0.6, 0);
      ell(x, y, 1.4, 1.4, 0); dot(x - 0.2, y - 0.2, 1);
    }
    for (const s of [-1, 1]) {
      const X = v => 33.5 + s * v;
      part(() => {
        poly([[X(15), 7], [X(23), 8], [X(26), 14], [X(25), 24], [X(20), 30], [X(19), 40], [X(15), 40], [X(14), 22]], green(X(14) + 14, 40, X(14) - 6, 4));
        qc(X(17), 10, X(23), 12, X(21), 24, 1);
        for (let y = 11; y < 40; y += 3) dot(X(15.4), y, 0.85, 1);
      });
    }
    // 座面
    part(() => {
      rect(15, 42, 38, 12, cyl(0.05, 0.5, 14, 53));
      for (let x = 18; x < 51; x += 4) dot(x, 51, 1);
    });
    part(() => ell(33.5, 41, 17, 4.6, [0.25, 0.75]));
    qc(17, 44.4, 33.5, 48, 50, 44.4, 1);
    // 肘掛け
    for (const s of [-1, 1]) {
      const X = v => 33.5 + s * v;
      part(() => poly([[X(15), 37], [X(26), 35], [X(26), 55], [X(17), 55]], green(X(20) + 9, 56, X(20) - 8, 34)));
      part(() => ell(X(22), 35.5, 7.4, 4.8, [0.15, 0.8]));
      part(() => {
        ell(X(23), 37, 3.6, 3.6, [0.08, 0.5]);
        ring(X(23), 37, 2.2, 2.2, 1, 1, 2, 5.6);
        dot(X(23), 37, 1);
      }, 1);
      for (let y = 43; y < 54; y += 2.6) dot(X(17.6), y, 1);
    }
    // 肘掛けの本
    part(() => poly([[43, 30], [55, 27], [66, 30], [66, 33], [55, 35], [43, 33]], 0.3));
    ln(44, 32.4, 54.6, 34.2, 1); ln(55.4, 34.2, 65.4, 32.4, 1);
    part(() => {
      poly([[44, 28], [50, 25], [55, 28], [55, 32], [44, 31]], 1);
      poly([[55, 28], [60, 25], [65, 28], [65, 31], [55, 32]], 0.88);
      ln(55, 28, 55, 32, 0);
    }, 1);
    for (let k = 0; k < 2; k++) {
      ln(46.6, 28 + k * 2, 53, 29 + k * 2, 0);
      ln(57, 29 + k * 2, 63, 28 + k * 2, 0);
    }
    const t = f % 24;
    if (t >= 6 && t < 18) {
      const a = (t - 6) / 11 * Math.PI;
      const ex = 55 + Math.cos(a) * 10, ey = 27 - Math.sin(a) * 9;
      part(() => {
        poly([[55, 28], [(55 + ex) / 2, ey - 2], [ex, ey], [ex, ey + 3], [(55 + ex) / 2, ey + 2], [55, 32]], lin(0.8, 1.1, 55, 32, ex, ey));
        qc(54.6, 29.6, (55 + ex) / 2, ey, ex, ey + 1.4, 0);
      }, 1);
    }
    if (f % 48 < 8) spark(10, 8, f % 4 < 2 ? 2 : 1.2);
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
return wingback_chair_mono;
},
function(){
const spiral_stair_mono = (() => {
  // 鉄の螺旋階段　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function spark(x, y, r) {
    const i = dev(x), j = dev(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) post.push([i + k, j - 1, BK], [i + k, j + 1, BK], [i - 1, j + k, BK], [i + 1, j + k, BK]);
    post.push([i - r - 1, j, BK], [i + r + 1, j, BK], [i, j - r - 1, BK], [i, j + r + 1, BK]);
    for (let k = -r; k <= r; k++) post.push([i + k, j, WH], [i, j + k, WH]);
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const steps = [];
  for (let i = 0; i < 14; i++) {
    const a = 1.2 - (13 - i) * 0.54, y = 58 - i * 3.1;
    steps.push({ i, a, y, front: Math.sin(a) > 0, x: 36 + Math.cos(a) * 21, z: y + Math.sin(a) * 6 });
  }
  function scene(f) {
    const lit = Math.floor(((f + 12) % 48) / 3) - 1;
    const tread = (s) => {
      const on = s.i === lit, near = s.i === lit - 1;
      const pt = (da, r) => [36 + Math.cos(s.a + da) * r, s.y + Math.sin(s.a + da) * r * 0.3];
      const l = pt(-0.29, 25), m = pt(0, 26), r = pt(0.29, 25), c = [36, s.y];
      part(() => {
        for (let k = 3; k >= 1; k--) poly([[c[0], c[1] + k], [l[0], l[1] + k], [m[0], m[1] + k], [r[0], r[1] + k]], on ? 0.6 : s.front ? 0.22 : 0.1);
        const tone = on ? W : near ? 0.9 : s.front ? 0.8 : 0.52;
        poly([c, l, m, r], (x, y) => {
          const g = Math.sin((x - 36) * Math.sin(s.a) * 1.9 - (y - s.y) * Math.cos(s.a) * 6 + s.i);
          return g > 0.9 && !on ? tone * 0.45 : tone;
        });
        line(l[0], l[1], m[0], m[1], W);
        line(m[0], m[1], r[0], r[1], W);
        line(c[0], c[1] + 1, l[0], l[1] + 1, B);
      }, 2);
    };
    const rail = (s) => {
      part(() => {
        if (s.i % 2 === 1) line(s.x, s.z, s.x, s.z - 9, B, 2);
        if (s.i < 13 && steps[s.i + 1].front === s.front) {
          const n = steps[s.i + 1];
          seg(s.x, s.z - 9, n.x, n.z - 9, 0.8, 0.8, B);
          
        }
        ell(s.x, s.z - 10, 1.3, 1.3, s.i === lit ? W : [0.2, 1]);
      }, s.front ? 2 : 1);
    };
    part(() => { ell(36, 62, 14, 4, [0.05, 0.6]); line(27, 60.5, 40, 59, W); });
    for (const s of steps) if (!s.front) { tread(s); rail(s); }
    part(() => {
      rect(32.5, 10, 7, 52, (x) => (Math.abs(x - 34.3) < 0.7 ? W : x < 36 ? 0.3 : 0.08));
      for (let y = 16; y < 60; y += 11) { rect(31.6, y, 8.8, 2.2, (x) => (x < 37 ? 0.75 : 0.2)); }
      ell(36, 9, 4.6, 4.6, [0.05, 0.75]);
      ell(34.5, 7.5, 1.2, 1.2, W);
    });
    for (const s of steps) if (s.front) { tread(s); rail(s); }
    if (lit >= 0 && lit < 14) {
      const s = steps[lit];
      const x = 36 + Math.cos(s.a) * 17, y = s.y + Math.sin(s.a) * 5 - 3;
      spark(x, y, 5);
      spark(x + 5, y - 4, 2);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return spiral_stair_mono;
},
function(){
const lectern_stand_mono = (() => {
  // 革表紙を開く書見台　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const cover = [[11, 15], [33, 18], [36, 20], [39, 18], [61, 15], [65, 40], [39, 41], [36, 43], [33, 41], [7, 40]];
  const desk = bake(() => {
    part(() => {
      poly([[22, 60], [50, 60], [56, 65], [16, 65]], (x, y) => (y < 61.5 ? 0.75 : x < 30 ? 0.45 : 0.28));
      rect(16, 64, 41, 1.8, 0.1);
    });
    part(() => {
      rect(31, 42, 11, 19, (x) => (Math.abs(x - 34) < 0.8 ? 0.9 : x < 37 ? 0.45 : 0.18));
      ell(36, 49, 7.5, 3.8, [0.08, 0.85]);
      rect(29, 58, 15, 2.4, (x) => (x < 36 ? 0.7 : 0.25));
      rect(29, 43, 15, 2.4, (x) => (x < 36 ? 0.7 : 0.25));
    });
    part(() => {
      poly([[9, 13], [63, 13], [66, 40], [6, 40]], (x, y) => (Math.sin(y * 1.9 + Math.sin(x * 0.2) * 2) > 0.75 ? 0.08 : 0.34));
      poly([[6, 40], [66, 40], [66, 45], [6, 45]], 0.16);
      line(6, 40.4, 66, 40.4, W);
      line(10, 13.6, 62, 13.6, W);
    });
    part(() => {
      poly(cover, 0.08);
      line(12, 16, 33, 19, W); line(39, 19, 60, 16, W);
      for (const q of [[9, 37.5], [61, 37.5], [12.5, 16.5], [57.5, 16.5]]) {
        rect(q[0], q[1], 2.4, 2, W);
      }
    });
    part(() => {
      poly([[13, 16], [22, 14], [31, 16], [36, 20], [36, 39], [30, 36], [21, 35], [10, 37]], (x) => (x > 32 ? 0.7 : x > 29 ? 0.86 : W));
      poly([[36, 20], [41, 16], [50, 14], [59, 16], [62, 37], [51, 35], [42, 36], [36, 39]], (x) => (x < 40 ? 0.68 : x < 43 ? 0.86 : W));
      for (let k = 0; k < 4; k++) {
        path([[16 - k / 2, 21 + k * 4], [23, 19 + k * 4], [31, 21 + k * 4]], B, 1);
        path([[41, 21 + k * 4], [49, 19 + k * 4], [56, 21 + k * 4]], B, 1);
      }
      rect(42, 19, 5, 5, 0.3);
      line(43, 20, 45.5, 22.5, W, 2);
      line(36, 20, 36, 39, B, 2);
      path([[10, 37.6], [21, 36.4], [30, 37.4], [36, 40]], B);
      path([[36, 40], [42, 37.4], [51, 36.4], [62, 37.6]], B);
    }, 1);
  });
  function scene(f) {
    base.set(desk);
    const p = (f + 40) % 48;
    if (p < 30) {
      const a = p / 30 * Math.PI, c = Math.cos(a), h = Math.sin(a);
      const ex = 36 + 24 * c, lift = 10 * h;
      const mx = 36 + 14 * c, mt = 16 - lift * 1.05;
      part(() => {
        poly([[36, 20], [mx, mt], [ex, 16 - lift * 0.6], [ex + 2 * c, 37 - lift * 0.6], [mx, 37 - lift], [36, 39]], (x) => {
          const u = Math.abs(x - 36) / (Math.abs(ex - 36) + 1);
          return c > 0.2 ? (u < 0.25 ? 0.75 : W) : c > -0.4 ? 0.82 : (u < 0.25 ? 0.6 : 0.9);
        });
        if (Math.abs(c) > 0.5) for (let k = 0; k < 3; k++) line(36 + 5 * c, 24 + k * 4 - lift * 0.4, 36 + 19 * c, 22 + k * 4 - lift * 0.7, B);
      }, 2);
    }
    const sw = Math.sin(f * TAU / 24);
    part(() => {
      seg(36, 38, 36, 45, 1.5, 1.5, 0.3);
      seg(36, 45, 37 + sw * 3, 56, 1.5, 1.7, 0.3);
      line(35.4, 39, 35.4, 45, W);
      line(35.4, 45, 36.3 + sw * 3, 55, W);
      poly([[35 + sw * 3, 55], [40 + sw * 3, 55], [41 + sw * 3.6, 61], [38 + sw * 3.3, 58.6], [35 + sw * 3.6, 61]], 0.16);
    }, 2);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return lectern_stand_mono;
},
function(){
const french_curve_mono = (() => {
  // 雲形定規　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  function spark(x, y, r) {
    const i = dev(x), j = dev(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) post.push([i + k, j - 1, BK], [i + k, j + 1, BK], [i - 1, j + k, BK], [i + 1, j + k, BK]);
    post.push([i - r - 1, j, BK], [i + r + 1, j, BK], [i, j - r - 1, BK], [i, j + r + 1, BK]);
    for (let k = -r; k <= r; k++) post.push([i + k, j, WH], [i, j + k, WH]);
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const fit = (p) => p.map((q) => [35 + (q[0] - 36) * 0.88, 34 + (q[1] - 34) * 0.92]);
  const ruler = bake(() => {
    const shape = fit(spline([[8, 14], [18, 7], [33, 8], [46, 13], [58, 10], [65, 18], [61, 27], [50, 26], [43, 30], [42, 37], [48, 44], [44, 52], [34, 50], [28, 39], [18, 34], [8, 26]], true, 6));
    part(() => {
      poly(shape, (x, y) => {
        const v = (x + y) % 27;
        if (v < 2.4) return W;
        if (v > 4 && v < 5.2) return W;
        return clamp(1.05 - (x * 0.4 + y) / 100, 0.42, 0.9);
      });
      path(shape.concat([shape[0]]), B, 2);
      path(shape.slice(0, 40).map((q) => [q[0], q[1] + 1.5]), W, 2, true);
      const hole = (pts) => {
        const h = fit(spline(pts, true, 6));
        path(h.concat([h[0]]).map((q) => [q[0] + 1.2, q[1] + 1.2]), W, 2, true);
        poly(h, -1);
        path(h.concat([h[0]]), B, 3);
      };
      hole([[16, 18], [25, 13], [34, 17], [32, 24], [26, 23], [20, 27], [15, 24]]);
      hole([[41, 19], [50, 16], [56, 19], [50, 22], [44, 23]]);
      hole([[33, 34], [36, 31], [37, 39], [40, 46], [35, 45]]);
      line(14, 15, 18, 12, W, 2); line(20, 11, 23, 11, W, 2); line(54, 15, 58, 18, W, 2);
    });
  });
  const route = fit(spline([[6, 34], [13, 39], [22, 43], [27, 52], [33, 58], [43, 60], [51, 53], [52, 46], [47, 39], [48, 33], [53, 31], [57, 33]], false, 10));
  function scene(f) {
    base.set(ruler);
    const t = Math.min(1, ((f + 22) % 48) / 40);
    const n = Math.max(1, Math.round(t * (route.length - 1)));
    path(route.slice(0, n + 1), B, 2);
    const tx = route[n][0], ty = route[n][1];
    part(() => {
      poly([[tx, ty], [tx + 2, ty - 6], [tx + 6, ty - 2]], 0.75);
      poly([[tx, ty], [tx + 0.8, ty - 2.4], [tx + 2.4, ty - 0.8]], B);
      poly([[tx + 2, ty - 6], [tx + 8, ty - 12], [tx + 12, ty - 8], [tx + 6, ty - 2]], (x, y) => {
        const u = (x - tx) + (y - ty);
        return u < -1.5 ? W : u < 1.5 ? 0.55 : 0.25;
      });
      line(tx + 4, ty - 4, tx + 10, ty - 10, B);
      poly([[tx + 8, ty - 12], [tx + 9.4, ty - 13.4], [tx + 13.4, ty - 9.4], [tx + 12, ty - 8]], 0.5);
      line(tx + 8, ty - 12, tx + 12, ty - 8, B, 2);
    }, 2);
    if (t >= 1) spark(59, 41, 4 + (f % 2) * 2);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return french_curve_mono;
},
function(){
const braille_slate_mono = (() => {
  // 点字盤と点筆　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function tube(x0, y0, x1, y1, r0, r1, lo, hi) {
    const flip = (y1 - y0) - (x1 - x0) > 0 ? 1 : -1;
    seg(x0, y0, x1, y1, r0, r1, (x, y, i, j, u, s) => lo + (hi - lo) * clamp(1 - Math.abs(s * flip - 0.4) / 1.1, 0, 1));
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const bump = (x, y) => {
    ell(x + 1.3, y + 1.3, 2.2, 2.2, B);
    ell(x + 1, y + 1, 1.3, 1.3, W);
    line(x + 1.8, y + 1.8, x + 2.2, y + 1.4, 0.5);
  };
  const slate = bake(() => {
    part(() => {
      poly([[10, 21], [61, 21], [63, 65], [9, 65]], (x, y) => (x < 13 || y < 24 ? W : y > 61 ? 0.72 : 0.93));
    });
    for (const x of [15, 22, 28, 41, 48, 55]) bump(x, 23.5);
    part(() => {
      rect(7, 29, 58, 29, (x, y) => (y < 31 ? W : y > 55.5 ? 0.12 : y > 53 ? 0.3 : x < 9 ? 0.8 : (x + y) % 23 < 4 ? 0.82 : 0.52));
      rect(5, 33, 3, 6, 0.3); rect(5, 48, 3, 6, 0.3);
      for (const x of [10, 61]) for (const y of [33, 51]) {
        ell(x, y, 1.5, 1.5, W);
        line(x - 0.8, y + 0.8, x + 0.8, y - 0.8, B);
      }
      for (let c = 0; c < 4; c++) for (let r = 0; r < 2; r++) {
        const x = 13 + c * 12, y = 32 + r * 12;
        rect(x - 0.8, y - 0.8, 11.6, 11.6, B);
        rect(x, y, 10, 10, W);
        rect(x, y, 10, 1.4, 0.4);
        rect(x, y, 1.4, 10, 0.4);
        for (const d of [[3, 3], [7, 3], [3, 5.5], [7, 5.5], [3, 8], [7, 8]]) dotAt(x + d[0], y + d[1]);
      }
    });
  });
  function dotAt(x, y) { line(x, y, x, y, 0.3); }
  const spot = (c, d) => [15 + c * 12 + (d % 2) * 4, 45 + Math.floor(d / 2) * 3 - 1.4];
  const topDots = [[0, 0], [0, 2], [0, 3], [1, 0], [1, 1], [1, 4], [2, 0], [2, 3], [2, 4], [3, 1], [3, 2], [3, 4]];
  const seq = [[0, 0], [0, 2], [0, 4], [0, 1], [1, 0], [1, 3], [1, 2], [2, 1], [2, 2], [2, 4], [3, 0], [3, 3]];
  function scene(f) {
    base.set(slate);
    for (const q of topDots) { const p = spot(q[0], q[1]); bump(p[0], p[1] - 11); }
    const step = Math.floor(f / 4), phase = f % 4;
    const count = step + (phase >= 1 ? 1 : 0);
    for (let k = 0; k < count; k++) { const p = spot(seq[k][0], seq[k][1]); bump(p[0], p[1]); }
    const target = spot(seq[step][0], seq[step][1]);
    const lift = [3, 0, 1, 4][phase];
    const tx = target[0] + 1 + lift * 0.4, ty = target[1] + 1 - lift;
    part(() => {
      tube(tx, ty, tx + 2, ty - 11, 0.6, 1.5, 0.2, 1);
      tube(tx + 2, ty - 11, tx + 3, ty - 16, 2.1, 2.1, 0.1, 0.95);
      ell(tx + 4, ty - 22, 6.6, 6.9, [0.03, 0.72]);
      ell(tx + 2, ty - 24.5, 1.5, 1.8, W);
      path(spline([[tx - 0.5, ty - 19.5], [tx + 4, ty - 18], [tx + 9, ty - 20.5]], false, 8), 0.1, 1);
    }, 2);
    if (phase === 1) {
      for (const d of [[-4, -1], [-3, -4], [5, 1]]) line(target[0] + d[0], target[1] + d[1], target[0] + d[0] * 1.5, target[1] + d[1] * 1.5 - 0.5, B, 2);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return braille_slate_mono;
},
function(){
const slide_rule_mono = (() => {
  // 計算尺　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function spark(x, y, r) {
    const i = dev(x), j = dev(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) post.push([i + k, j - 1, BK], [i + k, j + 1, BK], [i - 1, j + k, BK], [i + 1, j + k, BK]);
    post.push([i - r - 1, j, BK], [i + r + 1, j, BK], [i, j - r - 1, BK], [i, j + r + 1, BK]);
    for (let k = -r; k <= r; k++) post.push([i + k, j, WH], [i, j + k, WH]);
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  function scene(f) {
    const ph = f * TAU / 48;
    const off = Math.round(4 * Math.sin(ph));
    const ticks = (x0, x1, y, dir, gap, long) => {
      let n = 0;
      for (let x = x0; x <= x1; x += gap, n++) line(x, y, x, y + dir * (n % long === 0 ? 4.4 : n % 2 === 0 ? 2.6 : 1.6), B);
    };
    const stick = (x, y, w, h, tone) => {
      rect(x, y, w, h, (px, py) => (py < y + 1 ? W : py > y + h - 2 ? 0.5 : tone));
    };
    part(() => {
      stick(10, 19, 52, 12.5, 0.92);
      ticks(16, 56, 30.5, -1, 2, 5);
      for (let x = 17; x < 56; x += 7) rect(x, 21.8, 2.2, 1.6, B);
      line(16, 25, 56, 25, 0.4);
    });
    part(() => {
      stick(10 + off, 32, 52, 11.5, W);
      ticks(14 + off, 58 + off, 32.5, 1, 3, 4);
      ticks(15 + off, 57 + off, 42, -1, 2, 5);
      for (let x = 19; x < 54; x += 9) rect(x + off, 36.6, 2.4, 1.6, 0.2);
    }, 2);
    part(() => {
      stick(10, 44, 52, 13, 0.92);
      ticks(16, 56, 44.5, 1, 3, 3);
      for (let x = 18; x < 56; x += 8) { rect(x, 51, 1.6, 2.6, B); rect(x + 2.2, 51, 1, 2.6, 0.35); }
      rect(10, 56.5, 52, 2.5, 0.25);
    });
    for (const x of [8, 60]) {
      part(() => {
        const metal = (px) => (px < x + 1.2 ? W : px > x + 3.4 ? 0.2 : 0.55);
        rect(x, 19, 4.6, 12.5, metal);
        rect(x, 44, 4.6, 15, metal);
        for (const y of [22.5, 27.5, 47.5, 54.5]) { ell(x + 2.3, y, 1.4, 1.4, B); ell(x + 2, y - 0.4, 0.6, 0.6, W); }
      });
    }
    const cx = 36 + Math.round(15 * Math.sin(ph + 1.7));
    const gy = 20 + (f * 3) % 38;
    area(cx - 8, 18, cx + 8, 60, (x, y, i, j) => {
      const v = G[j * S + i];
      if (v === -1) return (i + j * 2) % 5 === 0 ? 0.2 : W;
      const d = y + (x - cx) - gy;
      if (d > -1 && d < 1.2) return W;
      if (d > 2.4 && d < 3.4) return W;
      return null;
    });
    part(() => {
      for (const y of [14, 58.5]) {
        rect(cx - 9.5, y, 19, 5.5, (px, py) => (py < y + 1.2 ? W : py > y + 3.6 ? 0.18 : 0.5));
        ell(cx - 6.5, y + 2.8, 1.1, 1.1, B); ell(cx + 6.5, y + 2.8, 1.1, 1.1, B);
      }
    });
    for (const s of [-1, 1]) {
      line(cx + s * 9, 19, cx + s * 9, 58.5, B, 2);
      line(cx + s * 7.8, 19, cx + s * 7.8, 58.5, W, 2);
    }
    line(cx, 19, cx, 58.5, B, 2);
    if (f % 24 < 6) spark(cx + 7, 15.5, 4);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return slide_rule_mono;
}
]);
