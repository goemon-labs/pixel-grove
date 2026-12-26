window.pixelBatch("5011-mono",[
function(){
const heart_eyes_mono = (() => {
  // ハートになった両目　1bit 12fps 48コマ
  const K = 2.069, CX = 33.5, CY = 34.71;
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
    const beat = [2, 3, 2, 1, 0, 1, 2, 2, 1, 0, 0, 0, 1, 2, 3, 2, 1, 0, 0, 0, 0, 0, 1, 1][t];
    const s = 5.7 + beat * 0.5;
    function heart(cx, cy, r, tone) {
      area(cx - r * 1.4, cy - r * 1.3, cx + r * 1.4, cy + r * 1.4, (x, y) => {
        const X = (x - cx) / r, Y = (cy - y) / r + 0.1;
        const q = X * X + Y * Y - 1;
        return q * q * q - X * X * Y * Y * Y <= 0;
      }, tone);
    }
    for (const side of [-1, 1]) {
      const cx = 33.5 + side * 14.5;
      // 眉
      part(() => curve(cx + 11 * side, 14 - beat * 0.5, cx, 8 - beat * 0.5, cx - 10 * side, 15 - beat * 0.5, 1.2, 2, 0));
      // 白目
      const top = x => 33 - 12.5 * Math.pow(Math.max(0, 1 - Math.pow((x - cx) / 13.5, 2)), 0.6);
      const bottom = x => 33 + 11.5 * Math.pow(Math.max(0, 1 - Math.pow((x - cx) / 13.5, 2)), 0.7);
      part(() => area(cx - 13, 20, cx + 13, 45, (x, y) => y >= top(x) && y <= bottom(x), (x, y) => (y < top(x) + 4 ? 0.75 : 1)));
      part(() => heart(cx, 33.5, s, lin(0, 0.45, cx - 4, 28, cx + 3, 42)), 1);
      heart(cx, 33.5, s * 0.55, 0);
      ell(cx - 3.4, 30, 2, 1.9, 1); dot(cx - 0.8, 33, 1); ell(cx + 3.4, 36.4, 1.2, 1.2, 1);
      // まつ毛
      part(() => {
        for (let x = cx - 13; x < cx + 13; x += 2) seg(x, top(x), x + 2, top(x + 2), 1, 1, 0);
        seg(cx + side * 12, 29, cx + side * 17, 25, 1.4, 0.45, 0);
        seg(cx + side * 10, 24, cx + side * 14, 19, 1.3, 0.45, 0);
        seg(cx + side * 6, 22, cx + side * 8, 17, 1.1, 0.45, 0);
      }, 1);
      qc(cx - 9, 45, cx, 49, cx + 9, 45, 0, 2);
      for (let i = 0; i < 4; i++) {
        seg(cx - 6 + i * 4, 51, cx - 8.4 + i * 4, 55, beat > 1 ? 1 : 0.7, beat > 1 ? 1 : 0.7, 0.3);
      }
    }
    for (let k = 0; k < 6; k++) {
      const u = (f + k * 8) % 24;
      const x = [8, 58, 30, 38, 16, 52][k] + Math.round(Math.sin(u / 4 + k) * 2);
      const y = [18, 20, 14, 52, 62, 62][k] - u * 0.45;
      if (u < 8) spark(x, y, 1.2);
      else if (u < 18) {
        fx(x, y); fx(x + 2, y); fx(x, y + 1); fx(x + 1, y + 1); fx(x + 2, y + 1); fx(x + 1, y + 2);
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
return heart_eyes_mono;
},
function(){
const crookes_tube_mono = (() => {
  // クルックス管の陰極線　1bit 12fps 48コマ
  const K = 2.092, CX = 33.14, CY = 34.36;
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
    const fl = [0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0][f % 12];
    // 台
    part(() => {
      seg(21, 36, 24, 55, 2.2, 2.2, lin(0.35, 1, 27, 46, 20, 45));
      seg(48, 40, 45, 55, 2.2, 2.2, lin(0.35, 1, 50, 47, 44, 45));
    });
    part(() => {
      poly([[14, 55], [54, 55], [58, 62], [10, 62]], lin(0.2, 0.65, 48, 63, 24, 54));
      qc(17, 58, 30, 56.6, 50, 58.4, 0);
      qc(14, 60.4, 36, 59, 54, 60.6, 0);
    });
    part(() => rect(10, 62, 49, 3, 0.12));
    // ガラス管
    const outline = [[5, 24], [14, 23], [26, 20], [38, 11], [48, 8], [57, 11], [62, 19], [63, 28], [60, 38], [52, 44], [42, 44], [28, 36], [14, 33], [5, 32]];
    part(() => poly(outline, (x, y) => {
      const d = Math.hypot(x - 54, y - 26);
      const v = 0.92 - d * 0.026 + (fl ? 0.1 : 0);
      return Math.max(0.06, Math.min(1, v));
    }));
    // 陰極線
    for (const [ex, ey] of [[53, 12], [61, 22], [61, 33], [52, 41]]) {
      for (let k = 0; k < 40; k++) {
        const u = k / 40, x = 12 + (ex - 12) * u, y = 28 + (ey - 28) * u;
        const m = (k - f + 60) % 6;
        if (m < 3) dot(x, y, 1, m === 0 ? 2 : 1);
      }
    }
    // 十字の影
    poly([[52, 17], [57, 16], [57, 23], [61, 23], [61, 30], [57, 30], [57, 37], [52, 38], [52, 30], [48, 30], [48, 23], [52, 23]], fl ? 0.12 : 0);
    // 十字の金属板
    part(() => {
      poly([[35, 20], [39, 20], [39, 25], [43, 25], [43, 30], [39, 30], [39, 35], [35, 35], [35, 30], [31, 30], [31, 25], [35, 25]], lin(0.45, 1.1, 42, 36, 33, 21));
      seg(37, 34, 37, 40, 0.8, 0.8, 0.75);
      ln(37, 22, 37, 33, 0); ln(33, 27.5, 41, 27.5, 0);
    });
    // ガラスの反射
    qc(40, 13, 49, 8.6, 57, 14, 1, 2);
    qc(7, 25.6, 18, 25, 30, 19.6, 1);
    qc(30, 35, 37, 40, 43, 42.4, 1);
    dot(59, 17, 1, 3); dot(60.4, 20, 1);
    part(() => { rect(3, 23, 6, 11, lin(0.2, 1, 6, 35, 6, 23)); ln(5, 23, 5, 33, 0); });
    part(() => ell(12, 28, 2.4, 4, [0.4, 1.1]));
    part(() => curve(3, 28, 0, 46, 14, 57, 1, 1, 0.7));
    part(() => curve(37, 40, 38, 50, 34, 57, 1, 1, 0.25));
    if (fl) { spark(12, 28, 2.4); fx(46, 4); fx(62, 10); fx(65, 40); }
    else spark(12, 28, 1.2);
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
return crookes_tube_mono;
},
function(){
const leyden_jar_mono = (() => {
  // ライデン瓶　1bit 12fps 48コマ
  const K = 2.116, CX = 33.86, CY = 33.29;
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
    const t = f % 16;
    const zap = t < 6;
    // ガラス瓶
    part(() => {
      rect(17, 26, 34, 36, cyl(0.62, 1.15, 16, 51));
      ell(33.5, 26, 16.5, 5, 0.9);
      ell(33.5, 61, 16.5, 4, 0.75);
      ring(33.5, 26, 16.5, 5, 0, 1, 0, Math.PI);
    });
    // 金属箔
    part(() => {
      rect(17, 36, 34, 25, cyl(0.04, 0.68, 16, 51));
      ell(33.5, 60, 16.5, 3.5, cyl(0.04, 0.55, 16, 51));
      ln(17, 36.2, 50, 36.2, 0, 2);
      ln(20.4, 39, 20.4, 57, 1, 2);
      for (let k = 0; k < 14; k++) {
        const x = 20 + (k * 11) % 29, y = 39 + (k * 7) % 19;
        ln(x, y, x + 3, y - 1.6, k % 2 ? 1 : 0);
      }
      qc(18, 36, 33, 40, 50, 36, 0);
    }, 1);
    ln(22, 29, 22, 33, 0);
    qc(18, 37, 33, 41, 50, 37, t < 8 ? 1 : 0.75);
    // 木の蓋
    part(() => {
      rect(21, 19, 26, 7, cyl(0.08, 0.6, 21, 46));
      ell(33.5, 25, 12.5, 2.2, cyl(0.08, 0.5, 21, 46));
      for (let x = 24; x < 46; x += 4) ln(x, 21.4, x + 0.6, 26, 0);
    });
    part(() => { ell(33.5, 19, 12.5, 3, 0.55); ring(33.5, 19, 8, 1.8, 0); });
    // 真鍮の棒と端子
    part(() => rect(32, 10, 4, 10, cyl(0.2, 1.1, 31.5, 35.5)));
    part(() => ell(33.5, 16, 4, 2, [0.3, 1]));
    part(() => ell(33.5, 8, 6.5, 6.5, [0.08, 1.2]));
    ell(31.4, 5.8, 1.5, 1.4, 1);
    // 火花
    if (zap) {
      for (const s of [-1, 1]) {
        let x = 33.5 + s * 8, y = 8;
        for (let k = 0; k < 4; k++) {
          const nx = x + s * (4 + (k % 2)), ny = y + ((k + (f >> 1)) % 2 ? -3 : 4) + k;
          fline(x, y, nx, ny, k < 2 ? 2 : 1);
          x = nx; y = ny;
        }
        spark(x, y, 2);
      }
      for (let y = 30; y < 60; y += 4) { fx(13.6, y + (t % 3)); fx(53.6, y + 2 - (t % 3)); }
    } else {
      spark(44, 4, t % 4 < 2 ? 2 : 1.2);
      spark(20, 12, t % 4 < 2 ? 1.2 : 2);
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
return leyden_jar_mono;
},
function(){
const voltaic_pile_mono = (() => {
  // ボルタの電堆　1bit 12fps 48コマ
  const K = 2.165, CX = 35.29, CY = 34;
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
    const lit = Math.floor(f / 3) % 8;
    // 導線（後ろ）
    part(() => {
      curve(30, 7, 58, -1, 58, 25, 1.3, 1.3, 0.8);
      seg(58, 25, 55, 31, 1.3, 1.3, 0.8);
    });
    part(() => curve(38, 55, 62, 62, 56, 41, 1.3, 1.3, 0.35));
    // 台座
    part(() => {
      rect(9, 57, 40, 5, cyl(0.1, 0.6, 9, 48));
      ell(28.5, 62, 20, 2.6, cyl(0.1, 0.5, 9, 48));
      ell(28.5, 57, 20, 3.4, 0.65);
    });
    // 円板の層（銅・亜鉛・湿った布）
    for (let k = 0; k < 11; k++) {
      const y = 52 - k * 4;
      const type = k % 3;
      const on = Math.floor(k * 8 / 11) === lit;
      const r = type === 2 ? 14 : 16;
      let side, top;
      if (on) { side = 1; top = 1; }
      else if (type === 0) { side = cyl(0.02, 0.5, 28 - r, 28 + r); top = 0.45; }
      else if (type === 1) { side = cyl(0.45, 1.1, 28 - r, 28 + r); top = 0.9; }
      else { side = (x, yy, X, Y) => ((X % 3 === 0 && Y % 2) || (X % 3 === 1 && !(Y % 2)) ? 0 : 1); top = 0.8; }
      part(() => {
        rect(29 - r, y, r * 2, 3, side);
        ell(28.5, y + 3, r - 0.3, 2.2, side);
        ell(28.5, y, r - 0.3, 2.6, top);
      });
      if (on) { fline(8, y + 1.4, 10.4, y + 1.4); fline(46.6, y + 1.4, 49, y + 1.4); }
    }
    // 支柱と上の蓋
    part(() => {
      rect(10, 9, 3, 48, cyl(0.1, 0.8, 9.5, 12.5));
      rect(45, 9, 3, 48, cyl(0.05, 0.6, 44.5, 47.5));
    });
    part(() => {
      rect(9, 8, 40, 3, cyl(0.1, 0.6, 9, 48));
      ell(28.5, 8, 20, 3, 0.6);
      qc(14, 8, 28, 6, 43, 8, 0);
    });
    part(() => ell(29, 6, 4, 2.4, [0.3, 1.15]));
    // 火花ギャップ
    part(() => { ell(55, 31, 2.8, 2.8, [0.2, 1.15]); ell(56, 41, 2.8, 2.8, [0.2, 1.15]); });
    if (f % 12 < 6) {
      const pts = [[55, 34], [57.6, 35.4], [53.6, 37], [56, 39]];
      for (let k = 0; k < 3; k++) fline(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
      spark(56, 36, f % 12 < 3 ? 5.4 : 3.6);
    } else spark(56, 36, 1);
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
return voltaic_pile_mono;
},
function(){
const chladni_plate_mono = (() => {
  // クラドニ図形の振動板　1bit 12fps 48コマ
  const K = 2.002, CX = 35.29, CY = 31.5;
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
    const stroke = Math.round(Math.sin(f / N * TAU * 6) * 6);
    // 支柱
    part(() => {
      rect(26, 53, 7, 8, cyl(0.15, 0.95, 25.5, 32.5));
      ell(29.5, 61, 13, 3.4, [0.15, 0.85]);
    });
    // 板
    part(() => {
      rect(5, 52, 50, 3, 0.55);
      rect(5, 4, 50, 48, 0);
    });
    ln(6, 4.6, 53, 4.6, 0.6); ln(5.6, 5, 5.6, 50, 0.6);
    const A = [3, 5], B = [1, 4];
    let mix = 0, jump = 0;
    if (f >= 20 && f < 28) { jump = Math.sin((f - 20) / 8 * Math.PI); mix = f < 24 ? 0 : 1; }
    else if (f >= 28 && f < 44) mix = 1;
    else if (f >= 44) { jump = Math.sin((f - 44) / 4 * Math.PI) || 0.2; mix = f < 46 ? 1 : 0; }
    const [n, m] = mix ? B : A;
    const val = (u, v) => Math.cos(n * Math.PI * u) * Math.cos(m * Math.PI * v) - Math.cos(m * Math.PI * u) * Math.cos(n * Math.PI * v);
    // 砂粒
    for (let y = 8; y <= 48; y += 0.75) {
      for (let x = 9; x <= 50; x += 0.75) {
        const u = (x - 8) / 43, v = (y - 7) / 43;
        const w = val(u, v);
        const gx = (val(u + 0.01, v) - w) / 0.01, gy = (val(u, v + 0.01) - w) / 0.01;
        const dist = Math.abs(w) / (Math.hypot(gx, gy) + 0.6) * 43;
        if (dist >= 2.2) continue;
        const ix = Math.round(x * 4 / 3), iy = Math.round(y * 4 / 3);
        const h = ((ix * 73 + iy * 151 + ((ix * iy) % 7) * 31) >>> 0) % 100;
        if (dist < 0.85) {
          if (jump > 0.3) {
            const ox = ((h + f * 3) % 7) - 3, oy = ((h * 3 + f * 5) % 7) - 3;
            if (h % 3 === 0) dot(x + ox * jump, y + oy * jump - jump * 2, 1, 1);
          } else if (h < 85) dot(x, y, 1, h < 30 ? 2 : 1);
        } else if ((h + f) % 29 === 0) dot(x, y - (f % 2), 1, 1);
      }
    }
    // 弓
    const by = 30 + stroke;
    part(() => curve(62, by - 24, 68, by, 62, by + 24, 1.4, 1.4, lin(0.15, 0.85, 68, by, 58, by)));
    part(() => seg(57, by - 23, 57, by + 23, 1, 1, (x, y, X, Y) => (Y % 4 === 0 ? 0.4 : 1)), 1);
    part(() => { seg(57, by - 23, 62, by - 24, 1.3, 1.3, 0.5); rect(56, by + 20, 8, 5, 0.3); });
    dot(59, by + 22, 1, 3);
    if (Math.abs(stroke) < 5) {
      fline(54.4, by - 5, 52.6, by - 7); fline(53.6, by, 51.6, by); fline(54.4, by + 5, 52.6, by + 7);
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
return chladni_plate_mono;
},
function(){
const stirling_engine_mono = (() => {
  // スターリングエンジン　1bit 12fps 48コマ
  const K = 1.981, CX = 34.93, CY = 33.64;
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
    const a = f / N * TAU * 3;
    const fl = Math.round(Math.sin(f / N * TAU * 8) * 1.4);
    // 木の台
    part(() => {
      poly([[5, 55], [63, 55], [66, 58], [2, 58]], 0.7);
      rect(2, 58, 65, 6, lin(0.1, 0.45, 60, 63, 10, 58));
      qc(4, 60, 30, 59, 64, 60.6, 0);
      qc(3, 62, 40, 63, 65, 61.6, 0);
    });
    // 支え
    part(() => {
      rect(33, 33, 5, 23, cyl(0.1, 0.8, 32.5, 37.5));
      rect(48, 28, 5, 28, cyl(0.2, 1, 47.5, 52.5));
    });
    // アルコールランプ
    part(() => {
      ell(16, 52, 7, 4.5, [0.55, 1.2]);
      ln(10, 53, 22, 53, 0);
    });
    part(() => { rect(13, 45, 7, 4, cyl(0.15, 1, 12.5, 19.5)); });
    dot(12, 50.6, 1); dot(13.4, 49.6, 1);
    part(() => {
      poly([[13, 45], [19, 45], [21, 41], [18.6, 41.6], [19, 37], [16.4 + fl, 33], [15.4, 38.6], [13, 37.4], [11.6, 41.6]], 1);
      poly([[14.6, 45], [17.8, 45], [18.4, 42], [16 + fl * 0.6, 38.6], [14, 42.4]], 0.25);
      ell(16.2, 43.6, 0.9, 1.1, 1);
    });
    // ガラス筒と置換ピストン
    const dp = Math.round(Math.sin(a) * 4);
    part(() => {
      rect(5, 23, 30, 11, (x, y) => (y < 26 ? 1 : y < 31 ? 0.88 : 0.6));
      ell(6, 28, 3, 5.5, 0.85);
    });
    part(() => {
      rect(13 + dp, 25, 12, 7, lin(0.1, 0.7, 18, 33, 18, 24));
      for (let x = 16; x < 24; x += 3) ln(x + dp, 25, x + dp, 31.4, 0);
    });
    seg(25 + dp, 28, 34, 28, 0.8, 0.8, 0);
    ln(8, 24, 30, 24, 1, 2);
    part(() => rect(32, 21, 6, 15, cyl(0.15, 1, 31.5, 37.5)));
    // 動力ピストン
    const pp = Math.round(Math.cos(a) * 3);
    part(() => seg(38, 16 + pp, 36, 13, 1, 1, 0.6));
    // 弾み車
    const cx = 50, cy = 24, R = 15;
    part(() => {
      area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        return d <= R && d >= R - 4.2;
      }, lin(0.12, 1.1, cx + 11, cy + 12, cx - 10, cy - 11));
      ring(cx, cy, R - 2.1, R - 2.1, 0, 1, 0.3, 2.3);
      ring(cx, cy, R - 2.1, R - 2.1, 1, 1, 3.4, 5);
    });
    part(() => {
      for (let k = 0; k < 5; k++) {
        const b = a + k * TAU / 5;
        seg(cx, cy, cx + Math.cos(b) * (R - 3.4), cy + Math.sin(b) * (R - 3.4), 1.2, 1.2, k === 0 ? 1 : 0.5);
      }
    }, 1);
    const px1 = cx + Math.cos(a) * 6, py1 = cy + Math.sin(a) * 6;
    part(() => { ell(cx, cy, 3.6, 3.6, [0.2, 1.1]); ell(cx, cy, 1.2, 1.2, 0); });
    // クランクと連接棒
    part(() => rect(24, 8 + pp, 10, 9, cyl(0.2, 1.1, 23.5, 33.5)));
    part(() => { rect(23, 13, 12, 8, cyl(0.1, 0.75, 22.5, 34.5)); ln(23, 15, 34, 15, 0); ln(23, 19, 34, 19, 0); });
    part(() => seg(30, 9 + pp, px1, py1, 1.2, 1.2, 0.85));
    part(() => { ell(px1, py1, 2.1, 2.1, [0.4, 1.2]); ell(30, 9 + pp, 2.1, 2.1, [0.4, 1.2]); });
    dot(px1, py1, 0); dot(30, 9 + pp, 0);
    for (let k = 0; k < 2; k++) {
      const b = a - 0.35 - k * 0.3;
      if (k < 1) ring(cx, cy, R + 2.6, R + 2.6, 0, 2, b, b + 0.22);
      fline(cx + Math.cos(b + Math.PI) * (R + 2.6), cy + Math.sin(b + Math.PI) * (R + 2.6),
        cx + Math.cos(b + Math.PI + 0.2) * (R + 2.6), cy + Math.sin(b + Math.PI + 0.2) * (R + 2.6), 1);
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
return stirling_engine_mono;
},
function(){
const stone_skipping_mono = (() => {
  // 水切り遊び　1bit 12fps 48コマ
  const K = 2.002, CX = 31, CY = 38.64;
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
    const t = f / N, g = (f + 28) % N;
    // 池
    part(() => {
      ell(33.5, 46, 31, 16, (x, y) => {
        const d = Math.hypot((x - 33.5) / 31, (y - 46) / 16);
        if (d > 0.9) return 0.12;
        return y < 38 ? 0.25 : y < 52 ? 0.4 : 0.55;
      });
      ring(33.5, 46, 28.4, 14.4, 0);
      for (let k = 0; k < 16; k++) {
        const x = 9 + (k * 17) % 46 + Math.round(Math.sin(t * TAU * 2 + k) * 2), y = 34 + (k * 7) % 25;
        ln(x, y, x + 2.4 + k % 3, y, k % 4 ? 0.9 : 0);
      }
    });
    const hits = [[52, 47], [35, 43], [20, 39]];
    const times = [8, 22, 34];
    // 波紋
    hits.forEach(([hx, hy], k) => {
      const age = (g - times[k] + N) % N;
      if (age < 26) {
        const rx = 3 + age * 0.3;
        for (const m of [1, 0.55]) {
          if (m < 1 && age < 5) continue;
          const rr = rx * m;
          if (age > 18) {
            for (let q = 0; q < TAU; q += TAU / 8) ring(hx, hy, rr, rr * 0.45, 1, 1, q, q + 0.45);
          } else {
            ring(hx, hy + 0.7, rr, rr * 0.45, 0, 1);
            ring(hx, hy, rr, rr * 0.45, 1, m === 1 && age < 14 ? 2 : 1);
          }
        }
      }
      if (age < 6) {
        const h = [4, 7, 8, 7, 5, 3][age];
        for (let s = -2; s <= 2; s++) {
          const x = hx + s * (2 + age * 0.6), y = hy - h + Math.abs(s) * 2;
          fline(x, y, x - s * 0.4, y + (s % 2 ? 1 : 2.4));
        }
      }
    });
    // 石
    const path = [[0, 55, 22], [8, 52, 45], [22, 35, 41], [34, 20, 37], [48, 5, 30]];
    function pos(u) {
      u = ((u % N) + N) % N;
      let k = 0;
      while (k < 3 && u >= path[k + 1][0]) k++;
      const p = path[k], q = path[k + 1], s = (u - p[0]) / (q[0] - p[0]);
      const h = [0, 22, 17, 12][k];
      let x = p[1] + (q[1] - p[1]) * s, y = p[2] + (q[2] - p[2]) * s - Math.sin(s * Math.PI) * h;
      if (k === 0) { x = 55 - 3 * s; y = 20 + 25 * s * s; }
      return [x, y];
    }
    const [x, y] = pos(g);
    for (let k = 1; k <= 5; k++) {
      const [qx, qy] = pos(g - k * 1.2);
      if (Math.abs(qx - x) < 25) fx(qx + 2, qy, k < 3 ? 3 : 2);
    }
    part(() => {
      ell(x, y, 8, 4.6, [0.08, 0.98]);
      dot(x + 2, y + 1, 0); dot(x - 1, y + 2, 0, 1); dot(x + 4, y - 1, 0, 1);
    });
    ln(x - 4.4, y - 2, x - 2, y - 2.8, 1, 2);
    // 草と小石
    part(() => {
      curve(9, 56, 7, 47, 5, 43, 1.5, 0.5, 0.75);
      curve(11, 57, 11, 48, 13, 41, 1.5, 0.5, 1);
      curve(13, 58, 16, 52, 19, 50, 1.4, 0.5, 0.5);
    });
    part(() => { ell(12, 58, 7, 3.6, [0.25, 1.1]); });
    part(() => { ell(56, 57, 5, 3, [0.15, 0.95]); });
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
return stone_skipping_mono;
},
function(){
const hopscotch_mono = (() => {
  // けんけんぱの輪　1bit 12fps 48コマ
  const K = 2.116, CX = 33.5, CY = 34.71;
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
    part(() => poly([[13, 3], [54, 3], [62, 63], [5, 63]], (x, y, X, Y) => {
      const h = ((X * 37 + Y * 91 + (X * Y) % 13 * 7) >>> 0) % 31;
      if (h === 0) return 1;
      if (h < 3) return 0;
      return y < 24 ? 0.14 : 0.24;
    }));
    part(() => poly([[5, 63], [62, 63], [62, 66], [5, 66]], 0.65));
    const step = Math.floor(f / 8) % 6;
    function chalk(cx, cy, rx, ry, on) {
      if (on) {
        ring(cx, cy, rx + 1.1, ry + 1.1, 0, 2);
        ring(cx, cy, rx, ry, 1, 2);
        ring(cx, cy, rx - 0.8, ry - 0.8, 1, 2);
        ring(cx, cy, rx - 2, ry - 2, 0, 1);
      } else {
        ring(cx, cy, rx + 0.5, ry + 0.5, 0, 2);
        for (let q = 0; q < TAU; q += TAU / 9) ring(cx, cy, rx, ry, 1, 2, q, q + 0.56);
      }
    }
    function foot(cx, cy, on) {
      part(() => {
        ell(cx, cy + 2, 3.1, 4.1, on ? 1 : 0.65);
        ell(cx - 2.2, cy - 3.8, 1.3, 1.4, on ? 1 : 0.65);
        ell(cx + 0.2, cy - 4.6, 1, 1.1, on ? 1 : 0.65);
        ell(cx + 2.2, cy - 3.8, 0.9, 1, on ? 1 : 0.65);
        ell(cx + 3.8, cy - 2, 0.9, 0.9, on ? 1 : 0.65);
        if (!on) qc(cx - 1.6, cy, cx - 2.4, cy + 2, cx - 1, cy + 4, 1);
      }, 1);
    }
    // 下から けん、けん、ぱ、けん
    const rings = [[[33.5, 54]], [[33.5, 40]], [[24, 26], [43, 26]], [[33.5, 13]]];
    rings.forEach((group, k) => group.forEach(([cx, cy]) => chalk(cx, cy, 8.8, k === 3 ? 6.4 : 7.2, step === k)));
    // 置いた石
    part(() => { ell(40, 14, 3.6, 2.8, [0.35, 1.2]); });
    rings.forEach((group, k) => {
      if (step < k) return;
      const now = step === k;
      if (k === 2) { foot(24, 26, now); foot(43, 26, now); }
      else foot(k === 3 ? 30 : 33.5, group[0][1] - 1, now);
      if (now && f % 8 < 4) {
        for (const [cx, cy] of group) { spark(cx - 9.4, cy - 6, 2); spark(cx + 9.4, cy + 5, 1.2); }
      }
    });
    // チョーク
    part(() => {
      seg(50, 56, 56, 52, 1.9, 1.9, lin(0.75, 1.1, 54, 57, 52, 52));
      ln(52, 53.4, 53.8, 56, 0);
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
return hopscotch_mono;
},
function(){
const tug_of_war_mono = (() => {
  // 綱引きの大綱　1bit 12fps 48コマ
  const K = 2.116, CX = 33.5, CY = 39.36;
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
    const dx = Math.round(Math.sin(ph * 2) * 6);
    const strain = Math.sin(ph * 4);
    const sag = x => Math.round(Math.sin(x / 67 * Math.PI) * (2 - Math.abs(strain) * 2));
    // 地面
    part(() => {
      ell(33.5, 57, 29, 5, lin(0.3, 0.85, 42, 63, 26, 52));
      for (let k = 0; k < 14; k++) dot(9 + (k * 13) % 50, 54.6 + (k * 3) % 6, 0, 1);
    });
    ln(33.5, 53, 33.5, 61, 1, 2);
    // 大綱
    part(() => {
      area(5.5, 23, 61.5, 38, (x, y) => Math.abs(y - 30 - sag(x)) <= 5.2, (x, y) => {
        const j = y - 30 - sag(x);
        const u = (((x - dx + j * 0.9) % 6) + 6) % 6;
        if (u < 1.1) return 0;
        if (u < 2) return j < 0 ? 0.5 : 0.25;
        return j < -2 ? 1 : j < 2 ? 0.85 : 0.5;
      });
    });
    // 赤いリボン
    const rx = 33 + dx, ry = 30 + sag(33 + dx);
    const wave = Math.round(Math.sin(ph * 6) * 2);
    part(() => {
      poly([[rx - 2, ry + 3], [rx - 8 - wave, ry + 20], [rx - 4 - wave, ry + 18], [rx - 2 - wave, ry + 22], [rx + 2, ry + 4]], lin(0.05, 0.4, rx + 2, ry + 18, rx - 6, ry + 6));
      poly([[rx, ry + 3], [rx + 8 - wave, ry + 19], [rx + 4 - wave, ry + 18], [rx + 3 - wave, ry + 22], [rx - 2, ry + 4]], lin(0.05, 0.35, rx + 8, ry + 18, rx - 2, ry + 6));
      qc(rx - 1, ry + 6, rx - 3, ry + 12, rx - 5 - wave, ry + 17, 1);
      qc(rx + 1, ry + 6, rx + 3, ry + 12, rx + 5 - wave, ry + 17, 1);
    });
    part(() => { rect(rx - 3, ry - 6, 7, 13, cyl(0.02, 0.55, rx - 3.5, rx + 3.5)); ln(rx - 1.6, ry - 5.6, rx - 1.6, ry + 6, 1); });
    part(() => ell(rx, ry, 3.4, 3.4, [0.05, 0.6]));
    dot(rx - 1.2, ry - 1.2, 1);
    // 手と袖
    for (const s of [-1, 1]) {
      const X = v => 33.5 + s * v;
      const hx = X(19) + Math.round(dx * 0.4), hy = 30 + sag(hx);
      part(() => seg(hx + s * 2, hy + 3, X(26), 45, 4, 4.6, lin(0.6, 1.1, X(18), 48, X(28), 34)));
      part(() => {
        seg(X(24), 42, X(26), 48, 5.4, 5.6, s < 0 ? 0.1 : 0.45);
        if (s < 0) { ln(X(20), 45, X(29), 43, 1); ln(X(21), 48, X(30), 46, 1); }
        else for (let k = 0; k < 4; k++) ln(X(21) + s * k * 2.6, 40, X(23) + s * k * 2.6, 52, 0);
      });
      part(() => ell(hx, hy + 1, 7, 8, [0.62, 1.15]));
      for (let k = 0; k < 4; k++) {
        part(() => seg(hx - 5 + k * 3.4, hy - 7, hx - 5 + k * 3.4, hy - 1, 1.7, 1.7, lin(0.7, 1.1, hx, hy, hx, hy - 7)), 1);
      }
      part(() => seg(hx - s * 4, hy + 6, hx + s * 2, hy + 3, 2.4, 2.2, 0.85));
      if (Math.abs(strain) > 0.7) {
        fline(hx - 3, hy - 13.4, hx - 3, hy - 11.4); fline(hx + s * 4, hy - 12.4, hx + s * 5, hy - 10.6);
      }
    }
    // 砂ぼこり
    for (let k = 0; k < 12; k++) {
      const t = (f + k * 5) % 16, s = k % 2 ? 1 : -1;
      const x = 33.5 + s * (12 + (k % 3) * 4 + t * 0.6), y = 56 - Math.sin(t / 16 * Math.PI) * (5 + k % 4);
      fx(x, y, t < 8 ? 3 : 2);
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
return tug_of_war_mono;
},
function(){
const beetle_wrestling_mono = (() => {
  // 虫相撲の丸太土俵　1bit 12fps 48コマ
  const K = 2.116, CX = 33.5, CY = 37.21;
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
    const push = Math.round(Math.sin(ph * 4) * 1.5);
    const up = f >= 16 && f < 36 ? Math.round(Math.sin((f - 16) / 20 * Math.PI) * 10) : 0;
    // 丸太
    part(() => {
      rect(8, 42, 50, 18, (x, y) => Math.max(0.06, 0.66 - Math.abs((y - 42) / 17 - 0.28) * 0.9));
      ell(58, 51, 4, 8.6, 0.35);
      for (let k = 0; k < 16; k++) {
        const x = 14 + (k * 17) % 40, y = 45 + (k * 5) % 13;
        ln(x, y, x + 3 + k % 3, y, 0);
        ln(x + 1, y + 0.8, x + 3, y + 0.8, 1);
      }
    });
    part(() => {
      ell(9, 51, 6.6, 9, 0.92);
      for (const r of [0.68, 0.36]) ring(9, 51, 6.6 * r, 9 * r, 0);
      dot(9, 51, 0, 3);
      ln(9, 44, 10, 48, 0);
    });
    part(() => curve(44, 59, 46, 63, 50, 62, 1.4, 1, 0.3));
    part(() => { ell(48, 63, 3.2, 2, 0.75); ln(45.4, 63, 50.6, 63, 0); });
    // カブトムシ（左）
    const lx = 17 + push, ly = 35;
    part(() => {
      for (const [a, b] of [[-7, -10], [0, -1], [7, 9]]) curve(lx + a, ly + 2, lx + b, ly + 3, lx + b, 43, 1.2, 0.9, 0.25);
    });
    part(() => {
      ell(lx - 2, ly - 2, 9, 8, [0.12, 0.85]);
      ln(lx - 2, ly - 9, lx + 1, ly + 5, 0);
    });
    qc(lx - 9, ly - 3, lx - 7, ly - 8, lx - 2, ly - 8.4, 1, 2);
    part(() => ell(lx + 7, ly, 4.4, 5, [0.08, 0.65]));
    ell(lx + 8, ly - 0.6, 1.4, 1.4, 1); dot(lx + 8.3, ly - 0.4, 0, 1);
    const hy = ly - 12 - up * 0.3;
    part(() => {
      curve(lx + 9, ly - 1, lx + 15, ly - 2, lx + 13, hy, 2.1, 1.3, lin(0.15, 0.8, lx + 16, ly, lx + 9, ly - 8));
      seg(lx + 13, hy, lx + 10, hy - 4, 1.3, 0.8, 0.65);
      seg(lx + 13, hy, lx + 16, hy - 4, 1.3, 0.8, 0.4);
    });
    // クワガタ（右）
    const rx = 50 + push, ry = 35 - up;
    const tilt = Math.round(up * 0.35);
    part(() => {
      for (const [a, b] of [[-6, -9], [1, 2], [7, 10]]) {
        curve(rx + a, ry + 2, rx + b, ry + 2 - (up ? 2 : 0), rx + b + (up ? 2 : 0), up ? ry + 9 : 43, 1.2, 0.9, 0);
      }
    });
    part(() => ell(rx + 3, ry - 1 + tilt * 0.5, 8, 7.6, 0));
    qc(rx + 1, ry - 7 + tilt * 0.5, rx + 6, ry - 7 + tilt * 0.5, rx + 9, ry - 2 + tilt * 0.5, 1, 2);
    qc(rx + 4, ry + 4 + tilt * 0.5, rx + 8, ry + 3 + tilt * 0.5, rx + 9.6, ry + tilt * 0.5, 0.5);
    ln(rx + 4, ry - 7 + tilt, rx + 1, ry + 5, 0.5);
    part(() => { ell(rx - 6, ry - tilt * 0.3, 4.4, 4.8, 0); qc(rx - 8.6, ry - 2.6, rx - 6, ry - 4.4, rx - 3.6, ry - 3, 0.75); });
    ell(rx - 6.8, ry - 1.6, 1.4, 1.4, 1); dot(rx - 7.1, ry - 1.4, 0, 1);
    part(() => {
      curve(rx - 9, ry - 3, rx - 14, ry - 12, rx - 18, ry - 4, 1.7, 0.7, 0);
      seg(rx - 14, ry - 8, rx - 14, ry - 4, 0.8, 0.5, 0);
      qc(rx - 10, ry - 5, rx - 14, ry - 10, rx - 16.6, ry - 6, 0.75);
    });
    part(() => curve(rx - 9, ry + 2, rx - 14, ry + 8, rx - 18, ry + 1, 1.7, 0.7, 0));
    if (up > 6) {
      spark(34, 12, 3); spark(20, 18, 1.2);
      for (const x of [44, 49, 54]) fline(x, 39.6 - (f % 2), x, 41.4);
    } else if (Math.abs(push) > 0) {
      spark(34, 33, 2); fline(31, 13.6, 31.6, 15.4); fline(36.6, 14.4, 35.6, 16.4);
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
return beetle_wrestling_mono;
}
]);
