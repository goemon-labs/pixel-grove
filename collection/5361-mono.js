window.pixelBatch("5361-mono",[
function(){
const ski_moguls_mono = (() => {
  // こぶ斜面のモーグル 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 35, CY = 37, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = -2, W = -3;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 0=透明 1=黒 2=白
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = x => (x - CX) * K + 78, DY = y => (y - CY) * K + 78;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v === B ? 1 : v === W ? 2 : v * 64 > BM[(Y & 7) * 8 + (X & 7)] + 0.5 ? 2 : 1;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // fn(x, y, X, Y) は明るさ 0..1 / B / W / null を返す（x,y は設計座標）
  function area(x0, y0, x1, y1, fn) {
    const X0 = Math.max(1, Math.floor(DX(x0))), X1 = Math.min(S - 2, Math.ceil(DX(x1)));
    const Y0 = Math.max(1, Math.floor(DY(y0))), Y1 = Math.min(S - 2, Math.ceil(DY(y1)));
    for (let Y = Y0; Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = fn((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 球面・円柱の陰影。[暗, 明]
  function lit(c, nx, ny, d) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((l + 0.3) / 1.15);
  }
  function ell(cx, cy, rx, ry, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(cy + ry)));
    for (let Y = Math.max(1, Math.floor(DY(cy - ry))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY, ny = (y - cy) / ry, q = 1 - ny * ny;
      if (q < 0) continue;
      const half = rx * Math.sqrt(q);
      const X0 = Math.max(1, Math.ceil(DX(cx - half) - 0.5)), X1 = Math.min(S - 2, Math.floor(DX(cx + half) - 0.5));
      for (let X = X0; X <= X1; X++) {
        if (typeof c === "number") { set(X, Y, c); continue; }
        const x = (X + 0.5 - 78) / K + CX, nx = (x - cx) / rx;
        const v = typeof c === "function" ? c(x, y, X, Y) : lit(c, nx, ny, nx * nx + ny * ny);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return typeof c === "number" ? c : typeof c === "function" ? c(x, y, t, X, Y) : lit(c, ox / r, oy / r, d);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  // 走査線で塗る
  function span(Y, xa, xb, c) {
    const X0 = Math.max(1, Math.ceil(DX(xa) - 0.5)), X1 = Math.min(S - 2, Math.ceil(DX(xb) - 0.5) - 1);
    if (typeof c === "function") {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = c((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    } else for (let X = X0; X <= X1; X++) set(X, Y, c);
  }
  function poly(p, c) {
    let top = 1e9, bottom = -1e9;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    const Y1 = Math.min(S - 2, Math.ceil(DY(bottom))), xs = [];
    for (let Y = Math.max(1, Math.floor(DY(top))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      let n = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) === (b[1] > y)) continue;
        const x = (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0];
        let k = n++;
        while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
        xs[k] = x;
      }
      for (let i = 0; i + 1 < n; i += 2) span(Y, xs[i], xs[i + 1], c);
    }
  }
  function rect(x, y, w, h, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(y + h) - 0.5) - 1);
    for (let Y = Math.max(1, Math.ceil(DY(y) - 0.5)); Y <= Y1; Y++) span(Y, x, x + w, c);
  }
  // th はデバイスpx
  function line(x0, y0, x1, y1, c, th = 2) {
    const ax = DX(x0), ay = DY(y0), ex = DX(x1) - ax, ey = DY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    const o = (th - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - o - 0.5), Y = Math.round(ay + ey * i / n - o - 0.5);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) set(X + k, Y + j, c);
    }
  }
  function path(p, c, th) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, th);
  }
  const rings = [1, 2].map(e => {
    const r = [];
    for (let j = -e; j <= e; j++) for (let k = -e; k <= e; k++) if ((j || k) && j * j + k * k <= e * e + 1) r.push(j * S + k);
    return r;
  });
  // 描いたまとまりの外周に黒い輪郭(edge px)を付けて重ねる
  function part(draw, edge = 2) {
    const l = bx0, u = by0, r = bx1, d = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = base;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    if (edge) {
      const ring = rings[edge - 1];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let n = 0; n < ring.length; n++) {
          const q = i + ring[n], X = q % S;
          if (q >= S && q < S * S - S && X > 0 && X < S - 1 && !layer[q]) base[q] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
    }
    bx0 = l; by0 = u; bx1 = r; by1 = d;
  }
  function dot(x, y, c, n = 2) {
    const X = Math.round(DX(x) - n / 2), Y = Math.round(DY(y) - n / 2);
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) set(X + k, Y + j, c);
  }
  // 黒縁つきの白い十字の輝き
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let k = -2; k <= 2; k++) { set(X + i, Y + k, B); set(X + k, Y + i, B); }
    for (let i = -n; i <= n; i++) { set(X + i, Y, W); set(X, Y + i, W); }
    const m = Math.max(1, n >> 2);
    for (let j = -m; j <= m; j++) for (let k = -m; k <= m; k++) set(X + k, Y + j, W);
  }
  // 音符
  function note(x, y) {
    part(() => { ell(x, y, 2.3, 1.8, B); line(x + 1.8, y, x + 1.8, y - 7, B, 2); line(x + 1.8, y - 7, x + 4.5, y - 4.5, B, 3); ell(x - 0.6, y - 0.5, 0.7, 0.5, W); }, 0);
  }
  function flush() {
    for (let i = 0; i < base.length; i++) out[i] = base[i] === 0 ? 0 : base[i] === 1 ? INK : PAPER;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const scroll = f * 2;
    const air = f >= 32;
    const bumpAt = x => 3.6 * Math.cos((x + scroll) * TAU / 16);
    const surf = x => 49 + (x - 35) * 0.28 - bumpAt(x);
    // 斜面の高さと傾きは列ごとに一度だけ計算
    const top = new Float32Array(S), slope = new Float32Array(S);
    for (let X = 0; X < S; X++) {
      const x = (X + 0.5 - 78) / K + CX;
      top[X] = surf(x); slope[X] = bumpAt(x + 2) - bumpAt(x);
    }
    part(() => {
      area(4, 38, 66, 68, (x, y, X) => {
        const s = top[X], slopeUp = slope[X];
        const bottom = Math.min(68, 64 + (x - 4) / 10);
        const d = y - s;
        if (d < 0 || y > bottom) return null;
        if (y > bottom - 2.4) return 0.3;
        if (d < 1.6) return W;
        if (d > 11) return 0.5;
        if (slopeUp > 1.2 && d < 8) return 0.62;
        if (slopeUp < -1.2 && d < 6) return W;
        return (x + scroll + y * 5) % 23 < 1 ? 0.45 : 0.9;
      });
    });
    const bend = air ? 0 : 3 + 3 * Math.cos((35 + scroll) * TAU / 16);
    const u = (f - 32) / 16;
    const lift = air ? Math.sin(u * Math.PI) * 6 : 0;
    const foot = surf(35) - lift - 3;
    const spread = air ? Math.sin(u * Math.PI) : 0;
    const hipX = 33, hipY = foot - 12 + bend;
    const shX = 36, shY = hipY - 9;
    const skis = spread > 0.25
      ? [[35 - 11 * spread - 9, foot - 9 * spread, 35 - 11 * spread + 9, foot + 3 * spread], [35 + 11 * spread - 9, foot, 35 + 11 * spread + 9, foot - 12 * spread]]
      : [[22, foot - 1, 48, foot + 4], [25, foot + 1.6, 51, foot + 6.6]];
    const feet = spread > 0.25 ? [[35 - 11 * spread, foot - 4 * spread], [35 + 11 * spread, foot - 4 * spread]] : [[34, foot], [38, foot + 2]];
    part(() => {
      cap(shX - 3, shY + 3, shX - 10, shY + 8, 1.9, 1.9, 0.3);
      line(shX - 10, shY + 8, shX - 17 - spread * 3, shY + 17 - spread * 6, B, 2);
      ell(shX - 16 - spread * 3, shY + 15 - spread * 6, 2.2, 1.1, W);
    });
    feet.forEach(([fx, fy], i) => {
      part(() => {
        const kx = spread > 0.25 ? (hipX + fx) / 2 + (i ? 3 : -3) : hipX + 4 + bend * 0.7 + i * 2;
        const ky = spread > 0.25 ? (hipY + fy) / 2 : (hipY + fy) / 2 + 1;
        cap(hipX + i * 2, hipY, kx, ky, 3.1, 2.7, i ? [0.02, 0.5] : [0, 0.3]);
        cap(kx, ky, fx, fy - 2, 2.7, 2.3, i ? [0.02, 0.5] : [0, 0.3]);
        rect(fx - 2.4, fy - 3.4, 5.4, 3.4, W);
        line(fx - 1.6, fy - 1.8, fx + 2, fy - 1.8, B, 1);
      }, 2);
    });
    skis.forEach(([x0, y0, x1, y1]) => part(() => {
      cap(x0, y0, x1, y1, 1.5, 1.5, (x, y, q) => q < 0.15 || q > 0.85 ? W : 0.12);
      line(x0 + (x1 - x0) * 0.2, y0 + (y1 - y0) * 0.2 - 0.6, x0 + (x1 - x0) * 0.75, y0 + (y1 - y0) * 0.75 - 0.6, W, 1);
      line(x1, y1, x1 + 2.4, y1 - 2.2, W, 3);
    }));
    part(() => {
      cap(hipX + 1, hipY - 1, shX, shY + 2, 4.6, 5.6, [0.3, 0.95]);
      line(shX - 3.6, shY + 4, shX + 3.4, shY + 5.4, B, 4);
      line(shX - 3.4, shY + 4.2, shX + 3, shY + 5.4, W, 1);
    });
    const hx = shX + 2, hy = shY - 6;
    part(() => {
      ell(hx, hy, 6.2, 6.2, [0.08, 0.8]);
      rect(hx - 1, hy + 1, 7, 5, 0.95);
      rect(hx - 1.4, hy - 1.6, 8.6, 3.4, B);
      line(hx + 1, hy - 0.4, hx + 5, hy - 0.4, W, 3);
      line(hx + 2, hy + 4, hx + 5, hy + 4, B, 1);
      line(hx - 4, hy - 3.4, hx - 1, hy - 5, W, 2);
    });
    part(() => {
      cap(shX + 3, shY + 3, shX + 10, shY + 7 - spread * 7, 2.1, 2.1, [0.25, 0.85]);
      ell(shX + 11, shY + 8 - spread * 8, 2.1, 2.1, B);
      line(shX + 11, shY + 8 - spread * 8, shX + 6 + spread * 13, shY + 20 - spread * 17, B, 2);
    });
    if (!air || u > 0.9) {
      for (let i = 0; i < 9; i++) {
        const q = ((f + i * 5) % 8) / 8;
        const x = 24 - q * 14 - (i % 3) * 2, y = surf(26) - 2 - Math.sin(q * Math.PI) * (3 + i % 4 * 2);
        const r = q < 0.6 ? 1.3 : 0.7;
        part(() => ell(x, y, r, r, W), 1);
      }
    } else if (u > 0.3 && u < 0.7) {
      spark(10, 22, 3); spark(61, 14, 2);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return ski_moguls_mono;
},
function(){
const muay_thai_headband_mono = (() => {
  // ムエタイの輪冠と腕飾り 1bit 12fps 48コマ
  const S = 156, K = 2.06, CX = 35.5, CY = 38, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = -2, W = -3;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 0=透明 1=黒 2=白
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = x => (x - CX) * K + 78, DY = y => (y - CY) * K + 78;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v === B ? 1 : v === W ? 2 : v * 64 > BM[(Y & 7) * 8 + (X & 7)] + 0.5 ? 2 : 1;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // fn(x, y, X, Y) は明るさ 0..1 / B / W / null を返す（x,y は設計座標）
  function area(x0, y0, x1, y1, fn) {
    const X0 = Math.max(1, Math.floor(DX(x0))), X1 = Math.min(S - 2, Math.ceil(DX(x1)));
    const Y0 = Math.max(1, Math.floor(DY(y0))), Y1 = Math.min(S - 2, Math.ceil(DY(y1)));
    for (let Y = Y0; Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = fn((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 球面・円柱の陰影。[暗, 明]
  function lit(c, nx, ny, d) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((l + 0.3) / 1.15);
  }
  function ell(cx, cy, rx, ry, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(cy + ry)));
    for (let Y = Math.max(1, Math.floor(DY(cy - ry))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY, ny = (y - cy) / ry, q = 1 - ny * ny;
      if (q < 0) continue;
      const half = rx * Math.sqrt(q);
      const X0 = Math.max(1, Math.ceil(DX(cx - half) - 0.5)), X1 = Math.min(S - 2, Math.floor(DX(cx + half) - 0.5));
      for (let X = X0; X <= X1; X++) {
        if (typeof c === "number") { set(X, Y, c); continue; }
        const x = (X + 0.5 - 78) / K + CX, nx = (x - cx) / rx;
        const v = typeof c === "function" ? c(x, y, X, Y) : lit(c, nx, ny, nx * nx + ny * ny);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return typeof c === "number" ? c : typeof c === "function" ? c(x, y, t, X, Y) : lit(c, ox / r, oy / r, d);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  // 走査線で塗る
  function span(Y, xa, xb, c) {
    const X0 = Math.max(1, Math.ceil(DX(xa) - 0.5)), X1 = Math.min(S - 2, Math.ceil(DX(xb) - 0.5) - 1);
    if (typeof c === "function") {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = c((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    } else for (let X = X0; X <= X1; X++) set(X, Y, c);
  }
  function poly(p, c) {
    let top = 1e9, bottom = -1e9;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    const Y1 = Math.min(S - 2, Math.ceil(DY(bottom))), xs = [];
    for (let Y = Math.max(1, Math.floor(DY(top))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      let n = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) === (b[1] > y)) continue;
        const x = (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0];
        let k = n++;
        while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
        xs[k] = x;
      }
      for (let i = 0; i + 1 < n; i += 2) span(Y, xs[i], xs[i + 1], c);
    }
  }
  function rect(x, y, w, h, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(y + h) - 0.5) - 1);
    for (let Y = Math.max(1, Math.ceil(DY(y) - 0.5)); Y <= Y1; Y++) span(Y, x, x + w, c);
  }
  // th はデバイスpx
  function line(x0, y0, x1, y1, c, th = 2) {
    const ax = DX(x0), ay = DY(y0), ex = DX(x1) - ax, ey = DY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    const o = (th - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - o - 0.5), Y = Math.round(ay + ey * i / n - o - 0.5);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) set(X + k, Y + j, c);
    }
  }
  function path(p, c, th) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, th);
  }
  const rings = [1, 2].map(e => {
    const r = [];
    for (let j = -e; j <= e; j++) for (let k = -e; k <= e; k++) if ((j || k) && j * j + k * k <= e * e + 1) r.push(j * S + k);
    return r;
  });
  // 描いたまとまりの外周に黒い輪郭(edge px)を付けて重ねる
  function part(draw, edge = 2) {
    const l = bx0, u = by0, r = bx1, d = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = base;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    if (edge) {
      const ring = rings[edge - 1];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let n = 0; n < ring.length; n++) {
          const q = i + ring[n], X = q % S;
          if (q >= S && q < S * S - S && X > 0 && X < S - 1 && !layer[q]) base[q] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
    }
    bx0 = l; by0 = u; bx1 = r; by1 = d;
  }
  function dot(x, y, c, n = 2) {
    const X = Math.round(DX(x) - n / 2), Y = Math.round(DY(y) - n / 2);
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) set(X + k, Y + j, c);
  }
  // 黒縁つきの白い十字の輝き
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let k = -2; k <= 2; k++) { set(X + i, Y + k, B); set(X + k, Y + i, B); }
    for (let i = -n; i <= n; i++) { set(X + i, Y, W); set(X, Y + i, W); }
    const m = Math.max(1, n >> 2);
    for (let j = -m; j <= m; j++) for (let k = -m; k <= m; k++) set(X + k, Y + j, W);
  }
  // 音符
  function note(x, y) {
    part(() => { ell(x, y, 2.3, 1.8, B); line(x + 1.8, y, x + 1.8, y - 7, B, 2); line(x + 1.8, y - 7, x + 4.5, y - 4.5, B, 3); ell(x - 0.6, y - 0.5, 0.7, 0.5, W); }, 0);
  }
  function flush() {
    for (let i = 0; i < base.length; i++) out[i] = base[i] === 0 ? 0 : base[i] === 1 ? INK : PAPER;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 48;
    const bob = Math.round(3 * Math.sin(t * 2));
    const THREAD = [[0.02, 0.5], [0.75, 1.15], [0.2, 0.7], [0.5, 1.05]];
    const ring = (cx, cy, rx, ry, r, cols, front) => {
      for (let i = 0; i < 72; i += 2) {
        const a = i / 72 * TAU, s = Math.sin(a);
        if ((s >= 0) !== front) continue;
        ell(cx + Math.cos(a) * rx, cy + s * ry, r, r, cols[Math.floor((i + 2) / 6) % cols.length]);
      }
    };
    const tassel = (x, y, sway, v, len) => part(() => {
      for (let k = -3; k <= 3; k++) {
        line(x, y, x + k * 1.25 + sway, y + len - Math.abs(k) * 0.6, k % 2 ? B : v, 2);
      }
      ell(x, y + 1, 2.5, 2.1, [0.4, 1.1]);
      line(x - 2, y + 2, x + 2, y + 2, B, 1);
    }, 1);
    const cy = 24 + bob;
    const sw = Math.sin(t * 2 - 1.2) * 2.5;
    const flick = 0.65 + 0.35 * Math.sin(t * 4);
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI + (k + 0.5) / 9 * Math.PI;
      const r1 = 27 + 4.5 * flick;
      if (k % 2 === Math.floor(f / 6) % 2) line(34 + Math.cos(a) * 26.5, cy + 3 + Math.sin(a) * 18, 34 + Math.cos(a) * r1, cy + 3 + Math.sin(a) * r1 * 0.68, B, 3);
    }
    part(() => {
      cap(50, cy - 2, 58, cy + 5, 3, 2.4, THREAD[0]);
      cap(58, cy + 5, 62 + sw * 0.4, cy + 14, 2.4, 2, THREAD[2]);
      for (let i = 0; i < 3; i++) line(52 + i * 3, cy + 3 + i * 2.6, 56 + i * 3, cy - 1 + i * 2.6, W, 1);
    });
    tassel(62 + sw * 0.4, cy + 15, sw, 0.6, 10);
    part(() => ring(32, cy, 22, 10, 3.3, THREAD, false));
    part(() => {
      ring(32, cy, 22, 10, 3.7, THREAD, true);
      for (let i = 3; i < 36; i += 6) {
        const a = i / 72 * TAU;
        line(32 + Math.cos(a) * 22 - 1.2, cy + Math.sin(a) * 10 - 3.2, 32 + Math.cos(a) * 22 + 1.2, cy + Math.sin(a) * 10 + 3.2, W, 3);
        line(32 + Math.cos(a) * 22 - 0.2, cy + Math.sin(a) * 10 - 3.2, 32 + Math.cos(a) * 22 + 2.2, cy + Math.sin(a) * 10 + 3.2, B, 1);
      }
    });
    part(() => { ell(52, cy - 1, 3.6, 4.1, [0.4, 1.1]); line(50, cy + 0.5, 54, cy - 2.5, B, 1); });
    const band = (cx, v, phase) => {
      const yy = 52 + Math.round(Math.sin(t * 2 + phase));
      const cols = [v, v, THREAD[3]];
      part(() => ring(cx, yy, 10, 4.5, 2.4, cols, false));
      part(() => ring(cx, yy, 10, 4.5, 2.9, cols, true));
      tassel(cx + (cx < 35 ? -9 : 9), yy + 2, Math.sin(t * 2 + phase - 1) * 2, v[1], 11);
    };
    band(19, THREAD[0], 1.5);
    band(47, THREAD[2], 3.5);
    const k = Math.floor(f / 4) % 4;
    const p = [[10, 12], [58, 9], [33, 44], [13, 36]][k];
    spark(p[0], p[1], f % 4 === 1 || f % 4 === 2 ? 3 : 1.4);
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return muay_thai_headband_mono;
},
function(){
const breakdance_mono = (() => {
  // ブレイクダンスの背回り 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 35, CY = 37, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = -2, W = -3;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 0=透明 1=黒 2=白
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = x => (x - CX) * K + 78, DY = y => (y - CY) * K + 78;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v === B ? 1 : v === W ? 2 : v * 64 > BM[(Y & 7) * 8 + (X & 7)] + 0.5 ? 2 : 1;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // fn(x, y, X, Y) は明るさ 0..1 / B / W / null を返す（x,y は設計座標）
  function area(x0, y0, x1, y1, fn) {
    const X0 = Math.max(1, Math.floor(DX(x0))), X1 = Math.min(S - 2, Math.ceil(DX(x1)));
    const Y0 = Math.max(1, Math.floor(DY(y0))), Y1 = Math.min(S - 2, Math.ceil(DY(y1)));
    for (let Y = Y0; Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = fn((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 球面・円柱の陰影。[暗, 明]
  function lit(c, nx, ny, d) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((l + 0.3) / 1.15);
  }
  function ell(cx, cy, rx, ry, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(cy + ry)));
    for (let Y = Math.max(1, Math.floor(DY(cy - ry))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY, ny = (y - cy) / ry, q = 1 - ny * ny;
      if (q < 0) continue;
      const half = rx * Math.sqrt(q);
      const X0 = Math.max(1, Math.ceil(DX(cx - half) - 0.5)), X1 = Math.min(S - 2, Math.floor(DX(cx + half) - 0.5));
      for (let X = X0; X <= X1; X++) {
        if (typeof c === "number") { set(X, Y, c); continue; }
        const x = (X + 0.5 - 78) / K + CX, nx = (x - cx) / rx;
        const v = typeof c === "function" ? c(x, y, X, Y) : lit(c, nx, ny, nx * nx + ny * ny);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return typeof c === "number" ? c : typeof c === "function" ? c(x, y, t, X, Y) : lit(c, ox / r, oy / r, d);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  // 走査線で塗る
  function span(Y, xa, xb, c) {
    const X0 = Math.max(1, Math.ceil(DX(xa) - 0.5)), X1 = Math.min(S - 2, Math.ceil(DX(xb) - 0.5) - 1);
    if (typeof c === "function") {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = c((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    } else for (let X = X0; X <= X1; X++) set(X, Y, c);
  }
  function poly(p, c) {
    let top = 1e9, bottom = -1e9;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    const Y1 = Math.min(S - 2, Math.ceil(DY(bottom))), xs = [];
    for (let Y = Math.max(1, Math.floor(DY(top))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      let n = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) === (b[1] > y)) continue;
        const x = (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0];
        let k = n++;
        while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
        xs[k] = x;
      }
      for (let i = 0; i + 1 < n; i += 2) span(Y, xs[i], xs[i + 1], c);
    }
  }
  function rect(x, y, w, h, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(y + h) - 0.5) - 1);
    for (let Y = Math.max(1, Math.ceil(DY(y) - 0.5)); Y <= Y1; Y++) span(Y, x, x + w, c);
  }
  // th はデバイスpx
  function line(x0, y0, x1, y1, c, th = 2) {
    const ax = DX(x0), ay = DY(y0), ex = DX(x1) - ax, ey = DY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    const o = (th - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - o - 0.5), Y = Math.round(ay + ey * i / n - o - 0.5);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) set(X + k, Y + j, c);
    }
  }
  function path(p, c, th) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, th);
  }
  const rings = [1, 2].map(e => {
    const r = [];
    for (let j = -e; j <= e; j++) for (let k = -e; k <= e; k++) if ((j || k) && j * j + k * k <= e * e + 1) r.push(j * S + k);
    return r;
  });
  // 描いたまとまりの外周に黒い輪郭(edge px)を付けて重ねる
  function part(draw, edge = 2) {
    const l = bx0, u = by0, r = bx1, d = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = base;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    if (edge) {
      const ring = rings[edge - 1];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let n = 0; n < ring.length; n++) {
          const q = i + ring[n], X = q % S;
          if (q >= S && q < S * S - S && X > 0 && X < S - 1 && !layer[q]) base[q] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
    }
    bx0 = l; by0 = u; bx1 = r; by1 = d;
  }
  function dot(x, y, c, n = 2) {
    const X = Math.round(DX(x) - n / 2), Y = Math.round(DY(y) - n / 2);
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) set(X + k, Y + j, c);
  }
  // 黒縁つきの白い十字の輝き
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let k = -2; k <= 2; k++) { set(X + i, Y + k, B); set(X + k, Y + i, B); }
    for (let i = -n; i <= n; i++) { set(X + i, Y, W); set(X, Y + i, W); }
    const m = Math.max(1, n >> 2);
    for (let j = -m; j <= m; j++) for (let k = -m; k <= m; k++) set(X + k, Y + j, W);
  }
  // 音符
  function note(x, y) {
    part(() => { ell(x, y, 2.3, 1.8, B); line(x + 1.8, y, x + 1.8, y - 7, B, 2); line(x + 1.8, y - 7, x + 4.5, y - 4.5, B, 3); ell(x - 0.6, y - 0.5, 0.7, 0.5, W); }, 0);
  }
  function flush() {
    for (let i = 0; i < base.length; i++) out[i] = base[i] === 0 ? 0 : base[i] === 1 ? INK : PAPER;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f * TAU / 24;
    const c = Math.cos(a), s = Math.sin(a);
    const PANT = [0.02, 0.55], PANT2 = [0, 0.3], SHIRT = [0.62, 1.1], SKIN = [0.55, 1.08];
    part(() => { ell(35, 62, 26, 4, 0.72); ell(35, 62, 18, 2.5, 0.38); }, 0);
    const hip = [35 + 2 * s, 41 + c];
    const sh = [35 + 10 * c, 52 + 3 * s];
    const head = [35 + 18 * c, 52 + 4 * s];
    const spread = 22 + 2 * Math.cos(2 * a);
    const footA = [35 - spread, 21 + 9 * s], footB = [35 + spread, 21 - 9 * s];
    const leg = (foot, front, dir) => part(() => {
      const kx = (hip[0] + foot[0]) / 2 + dir, ky = (hip[1] + foot[1]) / 2 - 1;
      const r = front ? PANT : PANT2;
      cap(hip[0], hip[1], kx, ky, 4.7, 3.9, r);
      cap(kx, ky, foot[0], foot[1], 3.9, 2.9, r);
      line(hip[0], hip[1] - 2.4, kx, ky - 1.8, W, 1);
      line(kx, ky - 1.8, foot[0], foot[1] - 1, W, 1);
      const tx = foot[0] - kx, ty = foot[1] - ky, n = Math.sqrt(tx * tx + ty * ty);
      cap(foot[0] + tx / n, foot[1] + ty / n, foot[0] + tx / n * 4 - ty / n * 3 * dir, foot[1] + ty / n * 4 + tx / n * 3 * dir, 3.3, 2.7, [0.8, 1.15]);
      line(foot[0] - 1.4, foot[1] - 0.6, foot[0] + 1.4, foot[1] + 1, B, 2);
    });
    const arm = dir => part(() => {
      const hx = sh[0] - 9 * s * dir, hy = Math.min(62, sh[1] + 7 + 2 * c * dir);
      const ex = (sh[0] + hx) / 2 - 2 * dir, ey = (sh[1] + hy) / 2;
      cap(sh[0], sh[1], ex, ey, 2.9, 2.5, SHIRT);
      cap(ex, ey, hx, hy, 2.3, 2, SKIN);
      ell(hx, hy, 2.5, 2.1, SKIN);
    });
    for (let k = 0; k < 2; k++) {
      const foot = k ? footB : footA;
      let prev = null;
      for (let j = 3; j < 22; j++) {
        const b = a + k * Math.PI - j * 0.085;
        const x = 35 - Math.cos(k ? b + Math.PI : b) * 27 * (k ? -1 : 1);
        const y = 21 + (k ? -9 : 9) * Math.sin(b - k * Math.PI) - 7;
        if (prev) line(prev[0], prev[1], x, y, B, j < 9 ? 4 : j < 15 ? 3 : 1);
        prev = [x, y];
      }
      path([[foot[0] - 3, foot[1] + 7.4], [foot[0], foot[1] + 9], [foot[0] + 3, foot[1] + 7.4]], B, 2);
    }
    const aFront = s > 0;
    if (s < 0) arm(1);
    leg(aFront ? footB : footA, false, aFront ? 1 : -1);
    const headBehind = s < -0.3;
    const drawHead = () => {
      const [x, y] = head;
      part(() => {
        ell(x, y, 7, 6.5, SKIN);
        if (s > -0.3) {
          const fx = x - c;
          ell(fx - 2.4, y + 2, 1.1, 1.3, B); ell(fx + 2.6, y + 2, 1.1, 1.3, B);
          line(fx - 1, y + 4.6, fx + 1.2, y + 4.6, B, 2);
        }
      });
      part(() => {
        ell(x, y - 3, 7.6, 4.6, [0.05, 0.6]);
        rect(x - 7, y - 2, 15, 2.2, B);
        line(x - 6, y - 1.6, x + 6, y - 1.6, W, 1);
        const bx = c >= 0 ? 1 : -1;
        cap(x + bx * 5, y - 1, x + bx * 10.4, y - 1, 1.5, 1.1, 0.25);
        dot(x, y - 6, W, 3);
      });
    };
    if (headBehind) drawHead();
    part(() => {
      cap(hip[0], hip[1] + 2, sh[0], sh[1], 5.6, 7.1, SHIRT);
      ell(hip[0], hip[1], 6.1, 5.1, PANT);
      line((hip[0] + sh[0]) / 2 - 3.4, (hip[1] + sh[1]) / 2 + 1, (hip[0] + sh[0]) / 2 + 3.4, (hip[1] + sh[1]) / 2 + 1, B, 3);
    });
    leg(aFront ? footA : footB, true, aFront ? -1 : 1);
    if (!headBehind) drawHead();
    if (s >= 0) arm(1);
    arm(-1);
    if (f % 12 < 6) { spark(10, 46, f % 12 < 3 ? 2 : 1.4); spark(61, 40, f % 12 < 3 ? 1.4 : 2); }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return breakdance_mono;
},
function(){
const horse_racing_mono = (() => {
  // 競走馬と騎手 1bit 12fps 48コマ
  const S = 156, K = 2.01, CX = 36, CY = 40, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = -2, W = -3;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 0=透明 1=黒 2=白
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = x => (x - CX) * K + 78, DY = y => (y - CY) * K + 78;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v === B ? 1 : v === W ? 2 : v * 64 > BM[(Y & 7) * 8 + (X & 7)] + 0.5 ? 2 : 1;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // fn(x, y, X, Y) は明るさ 0..1 / B / W / null を返す（x,y は設計座標）
  function area(x0, y0, x1, y1, fn) {
    const X0 = Math.max(1, Math.floor(DX(x0))), X1 = Math.min(S - 2, Math.ceil(DX(x1)));
    const Y0 = Math.max(1, Math.floor(DY(y0))), Y1 = Math.min(S - 2, Math.ceil(DY(y1)));
    for (let Y = Y0; Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = fn((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 球面・円柱の陰影。[暗, 明]
  function lit(c, nx, ny, d) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((l + 0.3) / 1.15);
  }
  function ell(cx, cy, rx, ry, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(cy + ry)));
    for (let Y = Math.max(1, Math.floor(DY(cy - ry))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY, ny = (y - cy) / ry, q = 1 - ny * ny;
      if (q < 0) continue;
      const half = rx * Math.sqrt(q);
      const X0 = Math.max(1, Math.ceil(DX(cx - half) - 0.5)), X1 = Math.min(S - 2, Math.floor(DX(cx + half) - 0.5));
      for (let X = X0; X <= X1; X++) {
        if (typeof c === "number") { set(X, Y, c); continue; }
        const x = (X + 0.5 - 78) / K + CX, nx = (x - cx) / rx;
        const v = typeof c === "function" ? c(x, y, X, Y) : lit(c, nx, ny, nx * nx + ny * ny);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return typeof c === "number" ? c : typeof c === "function" ? c(x, y, t, X, Y) : lit(c, ox / r, oy / r, d);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  // 走査線で塗る
  function span(Y, xa, xb, c) {
    const X0 = Math.max(1, Math.ceil(DX(xa) - 0.5)), X1 = Math.min(S - 2, Math.ceil(DX(xb) - 0.5) - 1);
    if (typeof c === "function") {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = c((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    } else for (let X = X0; X <= X1; X++) set(X, Y, c);
  }
  function poly(p, c) {
    let top = 1e9, bottom = -1e9;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    const Y1 = Math.min(S - 2, Math.ceil(DY(bottom))), xs = [];
    for (let Y = Math.max(1, Math.floor(DY(top))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      let n = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) === (b[1] > y)) continue;
        const x = (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0];
        let k = n++;
        while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
        xs[k] = x;
      }
      for (let i = 0; i + 1 < n; i += 2) span(Y, xs[i], xs[i + 1], c);
    }
  }
  function rect(x, y, w, h, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(y + h) - 0.5) - 1);
    for (let Y = Math.max(1, Math.ceil(DY(y) - 0.5)); Y <= Y1; Y++) span(Y, x, x + w, c);
  }
  // th はデバイスpx
  function line(x0, y0, x1, y1, c, th = 2) {
    const ax = DX(x0), ay = DY(y0), ex = DX(x1) - ax, ey = DY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    const o = (th - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - o - 0.5), Y = Math.round(ay + ey * i / n - o - 0.5);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) set(X + k, Y + j, c);
    }
  }
  function path(p, c, th) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, th);
  }
  const rings = [1, 2].map(e => {
    const r = [];
    for (let j = -e; j <= e; j++) for (let k = -e; k <= e; k++) if ((j || k) && j * j + k * k <= e * e + 1) r.push(j * S + k);
    return r;
  });
  // 描いたまとまりの外周に黒い輪郭(edge px)を付けて重ねる
  function part(draw, edge = 2) {
    const l = bx0, u = by0, r = bx1, d = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = base;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    if (edge) {
      const ring = rings[edge - 1];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let n = 0; n < ring.length; n++) {
          const q = i + ring[n], X = q % S;
          if (q >= S && q < S * S - S && X > 0 && X < S - 1 && !layer[q]) base[q] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
    }
    bx0 = l; by0 = u; bx1 = r; by1 = d;
  }
  function dot(x, y, c, n = 2) {
    const X = Math.round(DX(x) - n / 2), Y = Math.round(DY(y) - n / 2);
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) set(X + k, Y + j, c);
  }
  // 黒縁つきの白い十字の輝き
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let k = -2; k <= 2; k++) { set(X + i, Y + k, B); set(X + k, Y + i, B); }
    for (let i = -n; i <= n; i++) { set(X + i, Y, W); set(X, Y + i, W); }
    const m = Math.max(1, n >> 2);
    for (let j = -m; j <= m; j++) for (let k = -m; k <= m; k++) set(X + k, Y + j, W);
  }
  // 音符
  function note(x, y) {
    part(() => { ell(x, y, 2.3, 1.8, B); line(x + 1.8, y, x + 1.8, y - 7, B, 2); line(x + 1.8, y - 7, x + 4.5, y - 4.5, B, 3); ell(x - 0.6, y - 0.5, 0.7, 0.5, W); }, 0);
  }
  function flush() {
    for (let i = 0; i < base.length; i++) out[i] = base[i] === 0 ? 0 : base[i] === 1 ? INK : PAPER;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 12;
    const HORSE = [0.06, 0.66], FAR = [0, 0.3];
    const bob = 1.6 * Math.sin(t);
    const leg = (hx, hy, phase, hind, tone) => part(() => {
      const s = Math.sin(t + phase), c = Math.cos(t + phase);
      const a1 = s * 0.85 + (hind ? -0.1 : 0.15);
      const kx = hx + Math.sin(a1) * 11, ky = hy + Math.cos(a1) * 10;
      const bend = Math.max(0, c) * 1.3;
      const a2 = hind ? a1 + 0.45 - bend * 0.2 - Math.max(0, -s) * 0.3 : a1 - bend;
      const fx = kx + Math.sin(a2) * 10, fy = ky + Math.cos(a2) * 9;
      cap(hx, hy, kx, ky, 4.1, 2.1, tone);
      cap(kx, ky, fx, fy, 1.9, 1.7, tone);
      cap(fx - Math.sin(a2) * 1.4, fy - Math.cos(a2) * 1.4, fx, fy, 1.8, 1.8, W);
      cap(fx, fy, fx + Math.sin(a2) * 2, fy + Math.cos(a2) * 2, 2.2, 2.5, B);
    });
    part(() => {
      for (let k = 0; k < 5; k++) {
        const w = Math.sin(t - k * 0.6) * 2.5;
        cap(16, 33 + bob + k * 0.7, 11, 33 + bob + k * 2 + w * 0.5, 2.4, 2, B);
        cap(11, 33 + bob + k * 2 + w * 0.5, 6 + k * 0.8, 35 + bob + k * 3 + w, 2, 0.6, B);
      }
      for (let k = 1; k < 5; k += 2) {
        const w = Math.sin(t - k * 0.6) * 2.5;
        path([[15, 33 + bob + k * 0.7], [11, 33 + bob + k * 2 + w * 0.5], [7 + k * 0.8, 35 + bob + k * 3 + w]], W, 1);
      }
    });
    leg(22, 43 + bob, 2.4, true, FAR);
    leg(45, 43 + bob, 5.3, false, FAR);
    part(() => {
      ell(25, 39 + bob, 12, 10, HORSE);
      ell(41, 40 + bob, 11, 9.5, HORSE);
      cap(25, 38 + bob, 42, 39 + bob, 8.5, 8.5, HORSE);
      path([[17, 38 + bob], [20, 33 + bob], [26, 31.4 + bob]], 0.9, 2);
      path([[34, 45 + bob], [37, 48 + bob], [43, 48 + bob]], B, 1);
    });
    const hb = Math.round(1.5 * Math.sin(t + 1));
    part(() => {
      cap(44, 37 + bob, 55, 25 + hb, 7.5, 4.5, HORSE);
      poly([[53, 21 + hb], [59, 20 + hb], [69, 31 + hb], [68, 35 + hb], [64, 36 + hb], [57, 30 + hb], [52, 29 + hb]], (x, y) => clamp(0.82 - (y - 20 - hb) / 26));
      poly([[53, 22 + hb], [53, 14.6 + hb], [58, 21 + hb]], 0.45);
      path([[58, 22 + hb], [62, 26 + hb], [66.6, 30.6 + hb]], W, 3);
      ell(58.6, 26 + hb, 1.4, 1.4, B); dot(58.2, 25.5 + hb, W, 1);
      dot(66.8, 33 + hb, B, 3);
      line(60, 34 + hb, 64.4, 28 + hb, B, 2);
    });
    part(() => {
      for (let k = 0; k < 6; k++) {
        const x = 54 - k * 2.6, y = 21 + k * 3 + hb * (1 - k / 6) + bob * (k / 6);
        cap(x, y, x - 6, y - 1 + Math.sin(t - k) * 2, 2.1, 0.6, B);
      }
      cap(55, 20 + hb, 60, 22 + hb, 1.5, 1, B);
      for (let k = 1; k < 6; k += 2) {
        const x = 54 - k * 2.6, y = 21 + k * 3 + hb * (1 - k / 6) + bob * (k / 6);
        line(x, y, x - 4, y - 0.6 + Math.sin(t - k) * 1.3, W, 1);
      }
    }, 1);
    leg(21, 44 + bob, 3.1, true, HORSE);
    leg(45, 44 + bob, 0, false, HORSE);
    const jb = 1.2 * Math.sin(t - 1.2) + bob;
    part(() => {
      rect(29, 30 + bob, 14, 9, (x, y) => y > 36 + bob ? 0.7 : W);
      poly([[36, 31.6 + bob], [39, 34.6 + bob], [36, 37.6 + bob], [33, 34.6 + bob]], B);
      dot(36, 34.6 + bob, W, 3);
    });
    part(() => {
      cap(29, 24 + jb, 40, 29 + jb, 3.3, 2.9, [0.8, 1.15]);
      cap(40, 29 + jb, 36, 37 + jb, 2.5, 2.1, [0, 0.35]);
      line(35, 38.2 + jb, 39.4, 38.2 + jb, W, 2);
    });
    part(() => {
      cap(29, 23 + jb, 41, 17 + jb, 5.1, 5.1, (x, y) => (x + y) % 8 < 4 ? (y < 19 + jb ? 0.45 : 0.1) : (y < 19 + jb ? W : 0.75));
    });
    part(() => {
      ell(46, 12 + jb, 5.1, 5.1, [0.6, 1.1]);
      ell(46, 10 + jb, 5.6, 3.7, [0.05, 0.6]);
      rect(45, 13 + jb, 7, 4, 0.96);
      rect(47.6, 11.8 + jb, 4.8, 1.4, B);
      dot(49.6, 14.4 + jb, B, 3);
      dot(44, 8.4 + jb, W, 3);
    });
    part(() => {
      cap(39, 19 + jb, 47, 23 + jb, 2.7, 2.1, [0.25, 0.9]);
      cap(47, 23 + jb, 52, 25 + jb, 1.7, 1.7, W);
    });
    line(52, 25 + jb, 62, 32 + hb, B, 2);
    for (let i = 0; i < 14; i++) {
      const p = ((f + i * 5) % 12) / 12;
      const x = 27 - p * 16 - (i % 4) * 2, y = 65 - Math.sin(p * Math.PI) * (3 + (i % 5) * 2);
      const r = p < 0.5 ? 1.2 : 0.7;
      part(() => ell(x, y, r, r, i % 3 === 0 ? B : 0.55), 1);
    }
    for (let i = 0; i < 6; i++) {
      const x = 62 - ((f * 3 + i * 10) % 56);
      line(x, 68, x + 4, 68, B, 2);
    }
    if (f % 12 < 6) { line(6, 20, 16, 20, B, 2); line(9, 25, 20, 25, B, 2); }
    else { line(5, 18, 13, 18, B, 2); line(8, 27, 17, 27, B, 2); }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return horse_racing_mono;
},
function(){
const granite_block_mono = (() => {
  // 御影石の切り石 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 36.5, CY = 37, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = -2, W = -3;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 0=透明 1=黒 2=白
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = x => (x - CX) * K + 78, DY = y => (y - CY) * K + 78;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v === B ? 1 : v === W ? 2 : v * 64 > BM[(Y & 7) * 8 + (X & 7)] + 0.5 ? 2 : 1;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // fn(x, y, X, Y) は明るさ 0..1 / B / W / null を返す（x,y は設計座標）
  function area(x0, y0, x1, y1, fn) {
    const X0 = Math.max(1, Math.floor(DX(x0))), X1 = Math.min(S - 2, Math.ceil(DX(x1)));
    const Y0 = Math.max(1, Math.floor(DY(y0))), Y1 = Math.min(S - 2, Math.ceil(DY(y1)));
    for (let Y = Y0; Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = fn((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 球面・円柱の陰影。[暗, 明]
  function lit(c, nx, ny, d) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((l + 0.3) / 1.15);
  }
  function ell(cx, cy, rx, ry, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(cy + ry)));
    for (let Y = Math.max(1, Math.floor(DY(cy - ry))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY, ny = (y - cy) / ry, q = 1 - ny * ny;
      if (q < 0) continue;
      const half = rx * Math.sqrt(q);
      const X0 = Math.max(1, Math.ceil(DX(cx - half) - 0.5)), X1 = Math.min(S - 2, Math.floor(DX(cx + half) - 0.5));
      for (let X = X0; X <= X1; X++) {
        if (typeof c === "number") { set(X, Y, c); continue; }
        const x = (X + 0.5 - 78) / K + CX, nx = (x - cx) / rx;
        const v = typeof c === "function" ? c(x, y, X, Y) : lit(c, nx, ny, nx * nx + ny * ny);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return typeof c === "number" ? c : typeof c === "function" ? c(x, y, t, X, Y) : lit(c, ox / r, oy / r, d);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  // 走査線で塗る
  function span(Y, xa, xb, c) {
    const X0 = Math.max(1, Math.ceil(DX(xa) - 0.5)), X1 = Math.min(S - 2, Math.ceil(DX(xb) - 0.5) - 1);
    if (typeof c === "function") {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = c((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    } else for (let X = X0; X <= X1; X++) set(X, Y, c);
  }
  function poly(p, c) {
    let top = 1e9, bottom = -1e9;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    const Y1 = Math.min(S - 2, Math.ceil(DY(bottom))), xs = [];
    for (let Y = Math.max(1, Math.floor(DY(top))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      let n = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) === (b[1] > y)) continue;
        const x = (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0];
        let k = n++;
        while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
        xs[k] = x;
      }
      for (let i = 0; i + 1 < n; i += 2) span(Y, xs[i], xs[i + 1], c);
    }
  }
  function rect(x, y, w, h, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(y + h) - 0.5) - 1);
    for (let Y = Math.max(1, Math.ceil(DY(y) - 0.5)); Y <= Y1; Y++) span(Y, x, x + w, c);
  }
  // th はデバイスpx
  function line(x0, y0, x1, y1, c, th = 2) {
    const ax = DX(x0), ay = DY(y0), ex = DX(x1) - ax, ey = DY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    const o = (th - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - o - 0.5), Y = Math.round(ay + ey * i / n - o - 0.5);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) set(X + k, Y + j, c);
    }
  }
  function path(p, c, th) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, th);
  }
  const rings = [1, 2].map(e => {
    const r = [];
    for (let j = -e; j <= e; j++) for (let k = -e; k <= e; k++) if ((j || k) && j * j + k * k <= e * e + 1) r.push(j * S + k);
    return r;
  });
  // 描いたまとまりの外周に黒い輪郭(edge px)を付けて重ねる
  function part(draw, edge = 2) {
    const l = bx0, u = by0, r = bx1, d = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = base;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    if (edge) {
      const ring = rings[edge - 1];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let n = 0; n < ring.length; n++) {
          const q = i + ring[n], X = q % S;
          if (q >= S && q < S * S - S && X > 0 && X < S - 1 && !layer[q]) base[q] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
    }
    bx0 = l; by0 = u; bx1 = r; by1 = d;
  }
  function dot(x, y, c, n = 2) {
    const X = Math.round(DX(x) - n / 2), Y = Math.round(DY(y) - n / 2);
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) set(X + k, Y + j, c);
  }
  // 黒縁つきの白い十字の輝き
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let k = -2; k <= 2; k++) { set(X + i, Y + k, B); set(X + k, Y + i, B); }
    for (let i = -n; i <= n; i++) { set(X + i, Y, W); set(X, Y + i, W); }
    const m = Math.max(1, n >> 2);
    for (let j = -m; j <= m; j++) for (let k = -m; k <= m; k++) set(X + k, Y + j, W);
  }
  // 音符
  function note(x, y) {
    part(() => { ell(x, y, 2.3, 1.8, B); line(x + 1.8, y, x + 1.8, y - 7, B, 2); line(x + 1.8, y - 7, x + 4.5, y - 4.5, B, 3); ell(x - 0.6, y - 0.5, 0.7, 0.5, W); }, 0);
  }
  function flush() {
    for (let i = 0; i < base.length; i++) out[i] = base[i] === 0 ? 0 : base[i] === 1 ? INK : PAPER;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const sweep = -10 + f * 2.3;
    const stone = base => (x, y, X, Y) => {
      const n = noise(X >> 1, Y >> 1);
      const d = x + y * 0.8 - sweep - 12;
      const glow = d > 0 && d < 7 || d > 10 && d < 13 ? 0.3 : 0;
      if (n < 0.1) return B;
      if (n < 0.2) return clamp(base - 0.3 + glow);
      if (n > 0.88) return W;
      return clamp(base + glow);
    };
    part(() => poly([[5, 24], [22, 9], [66, 11], [49, 27]], stone(0.8)));
    part(() => poly([[5, 25], [48, 28], [48, 62], [6, 58]], stone(0.5)));
    const rough = [[50, 28], [57, 22], [61, 22], [66, 13], [68, 25], [65, 33], [68, 42], [64, 49], [66, 55], [58, 56], [55, 61], [49, 63]];
    part(() => {
      poly(rough, stone(0.24));
      poly([[50, 29], [59, 25], [57, 39], [50, 44]], stone(0.42));
      poly([[59, 25], [66, 16], [66, 30], [57, 39]], stone(0.14));
      poly([[50, 45], [60, 41], [55, 53], [50, 52]], stone(0.1));
      poly([[60, 41], [66, 43], [63, 50], [55, 54]], stone(0.36));
      line(50, 44, 57, 39, W, 2); line(57, 39, 59, 25, W, 2); line(57, 39, 66, 31, B, 2);
      line(60, 41, 55, 53, B, 2); line(50, 53, 57, 58, W, 1);
    });
    line(6, 25, 48, 28, W, 2);
    line(48.4, 29, 48.4, 61, W, 2);
    line(49, 27, 65, 12, W, 2);
    for (const [x, y, p] of [[18, 16, 0], [40, 40, 16], [15, 48, 32]]) {
      const k = (f + p) % 48;
      if (k < 9) spark(x + Math.floor(k / 3), y, k < 3 || k > 5 ? 2 : 4);
    }
    part(() => ell(9, 64, 3.6, 2.6, [0.1, 0.9]));
    part(() => ell(60, 65, 4.1, 2.7, [0.05, 0.85]));
    part(() => ell(66.4, 62, 2.1, 1.7, [0.2, 0.9]));
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return granite_block_mono;
},
function(){
const labradorite_mono = (() => {
  // 虹光る曹灰長石 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 35.5, CY = 35.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = -2, W = -3;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 0=透明 1=黒 2=白
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = x => (x - CX) * K + 78, DY = y => (y - CY) * K + 78;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v === B ? 1 : v === W ? 2 : v * 64 > BM[(Y & 7) * 8 + (X & 7)] + 0.5 ? 2 : 1;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // fn(x, y, X, Y) は明るさ 0..1 / B / W / null を返す（x,y は設計座標）
  function area(x0, y0, x1, y1, fn) {
    const X0 = Math.max(1, Math.floor(DX(x0))), X1 = Math.min(S - 2, Math.ceil(DX(x1)));
    const Y0 = Math.max(1, Math.floor(DY(y0))), Y1 = Math.min(S - 2, Math.ceil(DY(y1)));
    for (let Y = Y0; Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = fn((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 球面・円柱の陰影。[暗, 明]
  function lit(c, nx, ny, d) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((l + 0.3) / 1.15);
  }
  function ell(cx, cy, rx, ry, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(cy + ry)));
    for (let Y = Math.max(1, Math.floor(DY(cy - ry))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY, ny = (y - cy) / ry, q = 1 - ny * ny;
      if (q < 0) continue;
      const half = rx * Math.sqrt(q);
      const X0 = Math.max(1, Math.ceil(DX(cx - half) - 0.5)), X1 = Math.min(S - 2, Math.floor(DX(cx + half) - 0.5));
      for (let X = X0; X <= X1; X++) {
        if (typeof c === "number") { set(X, Y, c); continue; }
        const x = (X + 0.5 - 78) / K + CX, nx = (x - cx) / rx;
        const v = typeof c === "function" ? c(x, y, X, Y) : lit(c, nx, ny, nx * nx + ny * ny);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return typeof c === "number" ? c : typeof c === "function" ? c(x, y, t, X, Y) : lit(c, ox / r, oy / r, d);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  // 走査線で塗る
  function span(Y, xa, xb, c) {
    const X0 = Math.max(1, Math.ceil(DX(xa) - 0.5)), X1 = Math.min(S - 2, Math.ceil(DX(xb) - 0.5) - 1);
    if (typeof c === "function") {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = c((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    } else for (let X = X0; X <= X1; X++) set(X, Y, c);
  }
  function poly(p, c) {
    let top = 1e9, bottom = -1e9;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    const Y1 = Math.min(S - 2, Math.ceil(DY(bottom))), xs = [];
    for (let Y = Math.max(1, Math.floor(DY(top))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      let n = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) === (b[1] > y)) continue;
        const x = (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0];
        let k = n++;
        while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
        xs[k] = x;
      }
      for (let i = 0; i + 1 < n; i += 2) span(Y, xs[i], xs[i + 1], c);
    }
  }
  function rect(x, y, w, h, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(y + h) - 0.5) - 1);
    for (let Y = Math.max(1, Math.ceil(DY(y) - 0.5)); Y <= Y1; Y++) span(Y, x, x + w, c);
  }
  // th はデバイスpx
  function line(x0, y0, x1, y1, c, th = 2) {
    const ax = DX(x0), ay = DY(y0), ex = DX(x1) - ax, ey = DY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    const o = (th - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - o - 0.5), Y = Math.round(ay + ey * i / n - o - 0.5);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) set(X + k, Y + j, c);
    }
  }
  function path(p, c, th) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, th);
  }
  const rings = [1, 2].map(e => {
    const r = [];
    for (let j = -e; j <= e; j++) for (let k = -e; k <= e; k++) if ((j || k) && j * j + k * k <= e * e + 1) r.push(j * S + k);
    return r;
  });
  // 描いたまとまりの外周に黒い輪郭(edge px)を付けて重ねる
  function part(draw, edge = 2) {
    const l = bx0, u = by0, r = bx1, d = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = base;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    if (edge) {
      const ring = rings[edge - 1];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let n = 0; n < ring.length; n++) {
          const q = i + ring[n], X = q % S;
          if (q >= S && q < S * S - S && X > 0 && X < S - 1 && !layer[q]) base[q] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
    }
    bx0 = l; by0 = u; bx1 = r; by1 = d;
  }
  function dot(x, y, c, n = 2) {
    const X = Math.round(DX(x) - n / 2), Y = Math.round(DY(y) - n / 2);
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) set(X + k, Y + j, c);
  }
  // 黒縁つきの白い十字の輝き
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let k = -2; k <= 2; k++) { set(X + i, Y + k, B); set(X + k, Y + i, B); }
    for (let i = -n; i <= n; i++) { set(X + i, Y, W); set(X, Y + i, W); }
    const m = Math.max(1, n >> 2);
    for (let j = -m; j <= m; j++) for (let k = -m; k <= m; k++) set(X + k, Y + j, W);
  }
  // 音符
  function note(x, y) {
    part(() => { ell(x, y, 2.3, 1.8, B); line(x + 1.8, y, x + 1.8, y - 7, B, 2); line(x + 1.8, y - 7, x + 4.5, y - 4.5, B, 3); ell(x - 0.6, y - 0.5, 0.7, 0.5, W); }, 0);
  }
  function flush() {
    for (let i = 0; i < base.length; i++) out[i] = base[i] === 0 ? 0 : base[i] === 1 ? INK : PAPER;
    ctx.putImageData(img, 0, 0);
  }

  // 石の地肌と縞は動かないので起動時に計算する
  const wavy = new Float32Array(S * S), stripes = new Float32Array(S * S), rock = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) {
    const x = (i % S + 0.5 - 78) / K + CX, y = (((i / S) | 0) + 0.5 - 78) / K + CY;
    const nx = (x - 35) / 31, ny = (y - 35) / 31, d = Math.min(1, nx * nx + ny * ny);
    const u = x * 0.8 - y * 0.6, v = x * 0.6 + y * 0.8;
    const vein = Math.sin(x * 0.35 + y * 0.18 + Math.sin(y * 0.3) * 2);
    wavy[i] = Math.sin(v * 0.55 + u * 0.2) * 0.1 + (noise(x * 1.3, y * 1.3) - 0.5) * 0.12;
    stripes[i] = Math.sin(v * 1.9 + Math.sin(u * 0.11) * 1.6);
    rock[i] = clamp(-0.12 * nx - 0.18 * ny + 0.16 * Math.sqrt(1 - d) + (vein > 0.82 ? 0.22 : 0));
  }
  function scene(f) {
    const t = f * TAU / 48;
    const outline = [[18, 9], [32, 5], [49, 8], [61, 18], [66, 33], [62, 50], [52, 62], [35, 66], [18, 61], [8, 49], [5, 33], [9, 18]];
    // 閃きの4領域: 中心, 半径, 位相, 明るさの底上げ, 縞の向き
    const zones = [[28, 27, 22, 10, 0, 1], [44, 45, 18, 9, 2.4, 0.9], [48, 23, 11, 6, 4.2, 0.72], [22, 49, 12, 6, 3.5, 0.8]];
    const st = zones.map(z => [Math.cos(t + z[4]) * 3 + z[0], Math.sin(t + z[4]) * 2 + z[1], 0.55 + 0.45 * Math.sin(t + z[4] + (z === zones[0] ? 1.2 : 0))]);
    part(() => {
      poly(outline, (x, y) => {
        const at = (((y - CY) * K + 78) | 0) * S + (((x - CX) * K + 78) | 0);
        for (let i = 0; i < 4; i++) {
          const z = zones[i], power = st[i][2];
          if (power < 0.15) continue;
          const ox = x - st[i][0], oy = y - st[i][1];
          const a = (ox * 0.77 - oy * 0.64) / z[2], b = (ox * 0.64 + oy * 0.77) / z[3];
          const k = 1 - Math.sqrt(a * a + b * b) + wavy[at];
          if (k <= 0) continue;
          const stripe = stripes[at];
          const lv = (k * 0.9 + power * 0.55 - 0.25) * z[5];
          if (stripe < -0.82) return lv > 0.6 ? 0.5 : 0.1;
          return lv > 0.74 ? W : clamp(lv * 1.15 + 0.06);
        }
        return rock[at];
      });
      path([[19, 11], [30, 7]], W, 2); path([[10.6, 20], [16.6, 12.4]], W, 2); path([[8, 31], [9.6, 23]], W, 1);
      path([[13, 24], [17.6, 16.6]], W, 2); dot(20, 14, W, 3); dot(13, 27, W, 2);
      path([[52, 59], [60, 50], [63, 42]], 0.6, 2);
      path([[32, 5.6], [40, 16], [58, 20], [61, 18]], 0.55, 1);
      path([[40, 16], [18, 22], [9, 18]], 0.45, 1);
      path([[58, 20], [56, 46], [62, 50]], 0.45, 1);
      path([[56, 46], [36, 56], [35, 65]], 0.45, 1);
      path([[36, 56], [16, 46], [8, 49]], 0.4, 1);
      path([[16, 46], [18, 22]], 0.4, 1);
    });
    for (const [x, y, p] of [[26, 24, 0], [46, 46, 20], [50, 20, 34]]) {
      const k = (f + p) % 48;
      if (k < 12) spark(x, y, k < 3 || k > 8 ? 2 : 4);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return labradorite_mono;
},
function(){
const zoukin_mono = (() => {
  // 絞った雑巾とバケツの端 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 35, CY = 37.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = -2, W = -3;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 0=透明 1=黒 2=白
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = x => (x - CX) * K + 78, DY = y => (y - CY) * K + 78;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v === B ? 1 : v === W ? 2 : v * 64 > BM[(Y & 7) * 8 + (X & 7)] + 0.5 ? 2 : 1;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // fn(x, y, X, Y) は明るさ 0..1 / B / W / null を返す（x,y は設計座標）
  function area(x0, y0, x1, y1, fn) {
    const X0 = Math.max(1, Math.floor(DX(x0))), X1 = Math.min(S - 2, Math.ceil(DX(x1)));
    const Y0 = Math.max(1, Math.floor(DY(y0))), Y1 = Math.min(S - 2, Math.ceil(DY(y1)));
    for (let Y = Y0; Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = fn((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 球面・円柱の陰影。[暗, 明]
  function lit(c, nx, ny, d) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((l + 0.3) / 1.15);
  }
  function ell(cx, cy, rx, ry, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(cy + ry)));
    for (let Y = Math.max(1, Math.floor(DY(cy - ry))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY, ny = (y - cy) / ry, q = 1 - ny * ny;
      if (q < 0) continue;
      const half = rx * Math.sqrt(q);
      const X0 = Math.max(1, Math.ceil(DX(cx - half) - 0.5)), X1 = Math.min(S - 2, Math.floor(DX(cx + half) - 0.5));
      for (let X = X0; X <= X1; X++) {
        if (typeof c === "number") { set(X, Y, c); continue; }
        const x = (X + 0.5 - 78) / K + CX, nx = (x - cx) / rx;
        const v = typeof c === "function" ? c(x, y, X, Y) : lit(c, nx, ny, nx * nx + ny * ny);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return typeof c === "number" ? c : typeof c === "function" ? c(x, y, t, X, Y) : lit(c, ox / r, oy / r, d);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  // 走査線で塗る
  function span(Y, xa, xb, c) {
    const X0 = Math.max(1, Math.ceil(DX(xa) - 0.5)), X1 = Math.min(S - 2, Math.ceil(DX(xb) - 0.5) - 1);
    if (typeof c === "function") {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = c((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    } else for (let X = X0; X <= X1; X++) set(X, Y, c);
  }
  function poly(p, c) {
    let top = 1e9, bottom = -1e9;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    const Y1 = Math.min(S - 2, Math.ceil(DY(bottom))), xs = [];
    for (let Y = Math.max(1, Math.floor(DY(top))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      let n = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) === (b[1] > y)) continue;
        const x = (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0];
        let k = n++;
        while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
        xs[k] = x;
      }
      for (let i = 0; i + 1 < n; i += 2) span(Y, xs[i], xs[i + 1], c);
    }
  }
  function rect(x, y, w, h, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(y + h) - 0.5) - 1);
    for (let Y = Math.max(1, Math.ceil(DY(y) - 0.5)); Y <= Y1; Y++) span(Y, x, x + w, c);
  }
  // th はデバイスpx
  function line(x0, y0, x1, y1, c, th = 2) {
    const ax = DX(x0), ay = DY(y0), ex = DX(x1) - ax, ey = DY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    const o = (th - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - o - 0.5), Y = Math.round(ay + ey * i / n - o - 0.5);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) set(X + k, Y + j, c);
    }
  }
  function path(p, c, th) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, th);
  }
  const rings = [1, 2].map(e => {
    const r = [];
    for (let j = -e; j <= e; j++) for (let k = -e; k <= e; k++) if ((j || k) && j * j + k * k <= e * e + 1) r.push(j * S + k);
    return r;
  });
  // 描いたまとまりの外周に黒い輪郭(edge px)を付けて重ねる
  function part(draw, edge = 2) {
    const l = bx0, u = by0, r = bx1, d = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = base;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    if (edge) {
      const ring = rings[edge - 1];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let n = 0; n < ring.length; n++) {
          const q = i + ring[n], X = q % S;
          if (q >= S && q < S * S - S && X > 0 && X < S - 1 && !layer[q]) base[q] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
    }
    bx0 = l; by0 = u; bx1 = r; by1 = d;
  }
  function dot(x, y, c, n = 2) {
    const X = Math.round(DX(x) - n / 2), Y = Math.round(DY(y) - n / 2);
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) set(X + k, Y + j, c);
  }
  // 黒縁つきの白い十字の輝き
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let k = -2; k <= 2; k++) { set(X + i, Y + k, B); set(X + k, Y + i, B); }
    for (let i = -n; i <= n; i++) { set(X + i, Y, W); set(X, Y + i, W); }
    const m = Math.max(1, n >> 2);
    for (let j = -m; j <= m; j++) for (let k = -m; k <= m; k++) set(X + k, Y + j, W);
  }
  // 音符
  function note(x, y) {
    part(() => { ell(x, y, 2.3, 1.8, B); line(x + 1.8, y, x + 1.8, y - 7, B, 2); line(x + 1.8, y - 7, x + 4.5, y - 4.5, B, 3); ell(x - 0.6, y - 0.5, 0.7, 0.5, W); }, 0);
  }
  function flush() {
    for (let i = 0; i < base.length; i++) out[i] = base[i] === 0 ? 0 : base[i] === 1 ? INK : PAPER;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 48;
    const flat = f >= 30 && f < 46;
    part(() => {
      ell(35, 60, 29, 7, [0.35, 0.9]);
      ell(35, 59, 26, 5, (x, y) => y < 55.4 ? B : Math.sin(x / 3 + y - t * 3) > 0.75 ? W : y < 58 ? 0.22 : 0.5);
      poly([[6, 61], [12, 65], [24, 67], [46, 67], [58, 65], [64, 61], [62, 68], [8, 68]], x => clamp(1 - (x - 6) / 66));
    });
    const hand = (x, y, s, rot) => {
      part(() => { cap(x - s * 3, y + 1 + rot, x - s * 6, y + 3 + rot * 2, 4.4, 4.6, (a, b, tt, X, Y) => (X + Y) % 5 < 2 ? 0.55 : 0.1); });
      part(() => {
        ell(x, y + rot, 5.6, 6.1, [0.55, 1.08]);
        cap(x - s * 5, y + 1 + rot, x, y + rot, 3.9, 5.1, [0.55, 1.08]);
      });
      for (let i = 0; i < 4; i++) part(() => { cap(x - 1 + s, y - 4.5 + i * 3 + rot, x + s * 5, y - 4 + i * 3 + rot, 1.6, 1.6, [0.62, 1.15]); }, 1);
      part(() => { cap(x - s * 3, y - 5 + rot, x + s * 2, y - 7 + rot, 2.1, 1.7, [0.62, 1.15]); }, 1);
    };
    if (!flat) {
      const tw = f < 30 ? f * 0.9 : 0;
      const rot = f < 30 ? 2 * Math.sin(t * 4) : 0;
      part(() => {
        area(12, 15, 58, 43, (x, y) => {
          if (x < 12 || x > 58) return null;
          const q = (x - 12) / 46;
          const mid = 29 + Math.sin(q * Math.PI) * 4 + rot * (1 - 2 * q);
          const hw = 8 - Math.sin(q * Math.PI) * 2 + Math.sin(x / 2.6 + tw * 0.7) * 1.2;
          const d = (y - mid) / hw;
          if (Math.abs(d) > 1) return null;
          const twist = (((x * 0.9 + (y - mid) * 1.3 + tw * 2) % 11) + 11) % 11;
          if (twist < 0.9) return B;
          if (twist < 3) return 0.5;
          if (twist > 6.4 && twist < 7.4 && (x % 2.6) < 1.5) return B;
          return clamp(0.98 - Math.max(0, d) * 0.45);
        });
      });
      hand(16, 29, 1, rot);
      hand(54, 29, -1, -rot);
      for (let i = 0; i < 9; i++) {
        const p = ((f + i * 7) % 16) / 16;
        const x = 24 + (i * 11) % 24, y = 40 + p * p * 18;
        part(() => { ell(x, y + 1, 1.4, 1.6, W); poly([[x - 1.1, y + 0.4], [x, y - 2], [x + 1.1, y + 0.4]], W); }, 2);
        dot(x + 0.4, y + 1.4, 0.4, 2);
      }
      if (f % 8 < 4) { line(26, 14, 24, 10, B, 3); line(35, 13, 35, 9, B, 3); line(44, 14, 46, 10, B, 3); }
    } else {
      const k = f - 30;
      const snap = [3, -2, 1, -1][k] || 0;
      part(() => {
        area(13, 13, 57, 50, (x, y) => {
          const wave = Math.sin((x - 13) / 44 * Math.PI) * (snap + Math.sin(x / 5 - k) * 0.7);
          const v = y - 17 - wave;
          if (v < 0 || v > 28 || x < 14 || x > 56) return null;
          const u = x - 14, w = v;
          if (u < 2 || u > 40 || w < 2 || w > 26) return u < 1 || u > 41 || w < 1 || w > 27 ? 0.55 : 0.8;
          if ((w % 7 > 3 && w % 7 < 3.8 && u % 2.6 < 1.7) || (u % 7 < 0.8 && w % 2.6 < 1.7)) return B;
          const a = (u % 14) - 3.9, b = (w % 7) - 6.4;
          if (a * a + b * b < 1.2) return B;
          return clamp(1.04 - u / 200 - w / 220);
        });
      });
      hand(16, 25, 1, 0);
      hand(54, 25, -1, 0);
      if (k < 8) {
        spark(12, 10, k < 4 ? 3 : 2); spark(58, 9, k < 4 ? 2 : 3);
        for (let i = 0; i < 6; i++) {
          const x = 18 + i * 7, y = 48 + k * 1.3 + (i % 2) * 3;
          part(() => ell(x, y, 0.9, 1.4, W), 1);
        }
      } else spark(49, 22, k % 4 < 2 ? 3 : 2);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return zoukin_mono;
},
function(){
const sleep_mask_mono = (() => {
  // 安眠アイマスク 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 35, CY = 35.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = -2, W = -3;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 0=透明 1=黒 2=白
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = x => (x - CX) * K + 78, DY = y => (y - CY) * K + 78;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v === B ? 1 : v === W ? 2 : v * 64 > BM[(Y & 7) * 8 + (X & 7)] + 0.5 ? 2 : 1;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // fn(x, y, X, Y) は明るさ 0..1 / B / W / null を返す（x,y は設計座標）
  function area(x0, y0, x1, y1, fn) {
    const X0 = Math.max(1, Math.floor(DX(x0))), X1 = Math.min(S - 2, Math.ceil(DX(x1)));
    const Y0 = Math.max(1, Math.floor(DY(y0))), Y1 = Math.min(S - 2, Math.ceil(DY(y1)));
    for (let Y = Y0; Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = fn((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 球面・円柱の陰影。[暗, 明]
  function lit(c, nx, ny, d) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((l + 0.3) / 1.15);
  }
  function ell(cx, cy, rx, ry, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(cy + ry)));
    for (let Y = Math.max(1, Math.floor(DY(cy - ry))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY, ny = (y - cy) / ry, q = 1 - ny * ny;
      if (q < 0) continue;
      const half = rx * Math.sqrt(q);
      const X0 = Math.max(1, Math.ceil(DX(cx - half) - 0.5)), X1 = Math.min(S - 2, Math.floor(DX(cx + half) - 0.5));
      for (let X = X0; X <= X1; X++) {
        if (typeof c === "number") { set(X, Y, c); continue; }
        const x = (X + 0.5 - 78) / K + CX, nx = (x - cx) / rx;
        const v = typeof c === "function" ? c(x, y, X, Y) : lit(c, nx, ny, nx * nx + ny * ny);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return typeof c === "number" ? c : typeof c === "function" ? c(x, y, t, X, Y) : lit(c, ox / r, oy / r, d);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  // 走査線で塗る
  function span(Y, xa, xb, c) {
    const X0 = Math.max(1, Math.ceil(DX(xa) - 0.5)), X1 = Math.min(S - 2, Math.ceil(DX(xb) - 0.5) - 1);
    if (typeof c === "function") {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = c((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    } else for (let X = X0; X <= X1; X++) set(X, Y, c);
  }
  function poly(p, c) {
    let top = 1e9, bottom = -1e9;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    const Y1 = Math.min(S - 2, Math.ceil(DY(bottom))), xs = [];
    for (let Y = Math.max(1, Math.floor(DY(top))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      let n = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) === (b[1] > y)) continue;
        const x = (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0];
        let k = n++;
        while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
        xs[k] = x;
      }
      for (let i = 0; i + 1 < n; i += 2) span(Y, xs[i], xs[i + 1], c);
    }
  }
  function rect(x, y, w, h, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(y + h) - 0.5) - 1);
    for (let Y = Math.max(1, Math.ceil(DY(y) - 0.5)); Y <= Y1; Y++) span(Y, x, x + w, c);
  }
  // th はデバイスpx
  function line(x0, y0, x1, y1, c, th = 2) {
    const ax = DX(x0), ay = DY(y0), ex = DX(x1) - ax, ey = DY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    const o = (th - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - o - 0.5), Y = Math.round(ay + ey * i / n - o - 0.5);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) set(X + k, Y + j, c);
    }
  }
  function path(p, c, th) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, th);
  }
  const rings = [1, 2].map(e => {
    const r = [];
    for (let j = -e; j <= e; j++) for (let k = -e; k <= e; k++) if ((j || k) && j * j + k * k <= e * e + 1) r.push(j * S + k);
    return r;
  });
  // 描いたまとまりの外周に黒い輪郭(edge px)を付けて重ねる
  function part(draw, edge = 2) {
    const l = bx0, u = by0, r = bx1, d = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = base;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    if (edge) {
      const ring = rings[edge - 1];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let n = 0; n < ring.length; n++) {
          const q = i + ring[n], X = q % S;
          if (q >= S && q < S * S - S && X > 0 && X < S - 1 && !layer[q]) base[q] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
    }
    bx0 = l; by0 = u; bx1 = r; by1 = d;
  }
  function dot(x, y, c, n = 2) {
    const X = Math.round(DX(x) - n / 2), Y = Math.round(DY(y) - n / 2);
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) set(X + k, Y + j, c);
  }
  // 黒縁つきの白い十字の輝き
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let k = -2; k <= 2; k++) { set(X + i, Y + k, B); set(X + k, Y + i, B); }
    for (let i = -n; i <= n; i++) { set(X + i, Y, W); set(X, Y + i, W); }
    const m = Math.max(1, n >> 2);
    for (let j = -m; j <= m; j++) for (let k = -m; k <= m; k++) set(X + k, Y + j, W);
  }
  // 音符
  function note(x, y) {
    part(() => { ell(x, y, 2.3, 1.8, B); line(x + 1.8, y, x + 1.8, y - 7, B, 2); line(x + 1.8, y - 7, x + 4.5, y - 4.5, B, 3); ell(x - 0.6, y - 0.5, 0.7, 0.5, W); }, 0);
  }
  function flush() {
    for (let i = 0; i < base.length; i++) out[i] = base[i] === 0 ? 0 : base[i] === 1 ? INK : PAPER;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 48;
    const bob = 1.5 * Math.sin(t);
    const cy = Math.round(43 + bob);
    part(() => {
      let prev = null;
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI + i / 24 * Math.PI;
        const p = [35 + Math.cos(a) * 29, cy - 2 + Math.sin(a) * 22];
        if (prev) cap(prev[0], prev[1], p[0], p[1], 1.7, 1.7, 0.55);
        prev = p;
      }
      for (let i = 1; i < 24; i += 2) {
        const a = Math.PI + i / 24 * Math.PI;
        dot(35 + Math.cos(a) * 29.6, cy - 2 + Math.sin(a) * 22.6, W, 2);
      }
    });
    const lobes = (x, y, m) => {
      const ax = (x - 20) / (17 - m), bx = (x - 50) / (17 - m), yy = (y - cy) / (14 - m);
      if (ax * ax + yy * yy <= 1 || bx * bx + yy * yy <= 1) return true;
      return x > 24 && x < 46 && y > cy - 11 + m && y < cy + 6 - m - Math.max(0, 5 - Math.abs(x - 35) * 0.8);
    };
    part(() => {
      area(2, cy - 15, 68, cy + 15, (x, y) => {
        if (!lobes(x, y, 0)) return null;
        if (!lobes(x, y, 1.5)) return y < cy ? W : 0.75;
        if (!lobes(x, y, 2.3)) return B;
        const lx = x < 35 ? 20 : 50;
        const nx = (x - lx) / 17, ny = (y - cy) / 14, d = Math.min(1, nx * nx + ny * ny);
        return clamp(-0.14 * nx - 0.3 * ny + 0.26 * Math.sqrt(1 - d));
      });
    });
    for (const ex of [20, 50]) {
      const lash = x => cy + 1 + 3.5 * (1 - (x / 7) ** 2);
      for (let x = -7; x < 7; x++) line(ex + x, lash(x), ex + x + 1, lash(x + 1), W, 3);
      for (const x of [-6, -3, 0, 3, 6]) line(ex + x, lash(x) + 1, ex + x + Math.sign(x) * 2, lash(x) + 4.4, W, 2);
      for (const bx of [ex - 9, ex + 7]) for (let i = 0; i < 3; i++) line(bx + i, cy + 6, bx + i + 1, cy + 4, 0.75, 1);
    }
    const mx = 35 + 2 * Math.sin(t), my = cy - 6;
    part(() => {
      area(mx - 6, my - 6, mx + 6, my + 6, (x, y) => {
        const a = x - mx, b = y - my;
        if (a * a + b * b > 29 || (a - 3) * (a - 3) + (b + 2) * (b + 2) < 19) return null;
        return y > my + 2 ? 0.82 : W;
      });
    }, 1);
    for (const [x, y, p] of [[12, -6, 0], [22, -9, 12], [47, -8, 24], [58, -5, 36]]) {
      const on = Math.sin(t * 2 + p) > 0.3;
      dot(x, cy + y, W, on ? 3 : 2);
      if (on) { line(x - 1.8, cy + y, x + 1.8, cy + y, W, 1); line(x, cy + y - 1.8, x, cy + y + 1.8, W, 1); }
    }
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const r = 2 + p * 3.5, x = 42 + p * 18 + Math.sin(p * TAU) * 3, y = 32 - p * 22;
      part(() => {
        area(x - r, y - r, x + r, y + r, (a, b) => {
          const d = (a - x) * (a - x) + (b - y) * (b - y);
          return d <= r * r && d > (r - 1.2) * (r - 1.2) ? (b < y ? W : 0.65) : null;
        });
        dot(x - r * 0.4, y - r * 0.4, W, 2);
      }, 2);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sleep_mask_mono;
},
function(){
const pedometer_mono = (() => {
  // 腰につける歩数計 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 35.5, CY = 35, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = -2, W = -3;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 0=透明 1=黒 2=白
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = x => (x - CX) * K + 78, DY = y => (y - CY) * K + 78;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v === B ? 1 : v === W ? 2 : v * 64 > BM[(Y & 7) * 8 + (X & 7)] + 0.5 ? 2 : 1;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // fn(x, y, X, Y) は明るさ 0..1 / B / W / null を返す（x,y は設計座標）
  function area(x0, y0, x1, y1, fn) {
    const X0 = Math.max(1, Math.floor(DX(x0))), X1 = Math.min(S - 2, Math.ceil(DX(x1)));
    const Y0 = Math.max(1, Math.floor(DY(y0))), Y1 = Math.min(S - 2, Math.ceil(DY(y1)));
    for (let Y = Y0; Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = fn((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 球面・円柱の陰影。[暗, 明]
  function lit(c, nx, ny, d) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((l + 0.3) / 1.15);
  }
  function ell(cx, cy, rx, ry, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(cy + ry)));
    for (let Y = Math.max(1, Math.floor(DY(cy - ry))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY, ny = (y - cy) / ry, q = 1 - ny * ny;
      if (q < 0) continue;
      const half = rx * Math.sqrt(q);
      const X0 = Math.max(1, Math.ceil(DX(cx - half) - 0.5)), X1 = Math.min(S - 2, Math.floor(DX(cx + half) - 0.5));
      for (let X = X0; X <= X1; X++) {
        if (typeof c === "number") { set(X, Y, c); continue; }
        const x = (X + 0.5 - 78) / K + CX, nx = (x - cx) / rx;
        const v = typeof c === "function" ? c(x, y, X, Y) : lit(c, nx, ny, nx * nx + ny * ny);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return typeof c === "number" ? c : typeof c === "function" ? c(x, y, t, X, Y) : lit(c, ox / r, oy / r, d);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  // 走査線で塗る
  function span(Y, xa, xb, c) {
    const X0 = Math.max(1, Math.ceil(DX(xa) - 0.5)), X1 = Math.min(S - 2, Math.ceil(DX(xb) - 0.5) - 1);
    if (typeof c === "function") {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = c((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    } else for (let X = X0; X <= X1; X++) set(X, Y, c);
  }
  function poly(p, c) {
    let top = 1e9, bottom = -1e9;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    const Y1 = Math.min(S - 2, Math.ceil(DY(bottom))), xs = [];
    for (let Y = Math.max(1, Math.floor(DY(top))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      let n = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) === (b[1] > y)) continue;
        const x = (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0];
        let k = n++;
        while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
        xs[k] = x;
      }
      for (let i = 0; i + 1 < n; i += 2) span(Y, xs[i], xs[i + 1], c);
    }
  }
  function rect(x, y, w, h, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(y + h) - 0.5) - 1);
    for (let Y = Math.max(1, Math.ceil(DY(y) - 0.5)); Y <= Y1; Y++) span(Y, x, x + w, c);
  }
  // th はデバイスpx
  function line(x0, y0, x1, y1, c, th = 2) {
    const ax = DX(x0), ay = DY(y0), ex = DX(x1) - ax, ey = DY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    const o = (th - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - o - 0.5), Y = Math.round(ay + ey * i / n - o - 0.5);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) set(X + k, Y + j, c);
    }
  }
  function path(p, c, th) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, th);
  }
  const rings = [1, 2].map(e => {
    const r = [];
    for (let j = -e; j <= e; j++) for (let k = -e; k <= e; k++) if ((j || k) && j * j + k * k <= e * e + 1) r.push(j * S + k);
    return r;
  });
  // 描いたまとまりの外周に黒い輪郭(edge px)を付けて重ねる
  function part(draw, edge = 2) {
    const l = bx0, u = by0, r = bx1, d = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = base;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    if (edge) {
      const ring = rings[edge - 1];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let n = 0; n < ring.length; n++) {
          const q = i + ring[n], X = q % S;
          if (q >= S && q < S * S - S && X > 0 && X < S - 1 && !layer[q]) base[q] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
    }
    bx0 = l; by0 = u; bx1 = r; by1 = d;
  }
  function dot(x, y, c, n = 2) {
    const X = Math.round(DX(x) - n / 2), Y = Math.round(DY(y) - n / 2);
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) set(X + k, Y + j, c);
  }
  // 黒縁つきの白い十字の輝き
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let k = -2; k <= 2; k++) { set(X + i, Y + k, B); set(X + k, Y + i, B); }
    for (let i = -n; i <= n; i++) { set(X + i, Y, W); set(X, Y + i, W); }
    const m = Math.max(1, n >> 2);
    for (let j = -m; j <= m; j++) for (let k = -m; k <= m; k++) set(X + k, Y + j, W);
  }
  // 音符
  function note(x, y) {
    part(() => { ell(x, y, 2.3, 1.8, B); line(x + 1.8, y, x + 1.8, y - 7, B, 2); line(x + 1.8, y - 7, x + 4.5, y - 4.5, B, 3); ell(x - 0.6, y - 0.5, 0.7, 0.5, W); }, 0);
  }
  function flush() {
    for (let i = 0; i < base.length; i++) out[i] = base[i] === 0 ? 0 : base[i] === 1 ? INK : PAPER;
    ctx.putImageData(img, 0, 0);
  }

  const LEFT = [".###..", "#####.", "#####.", "#####.", ".###..", "......", ".###..", ".###.."];
  function scene(f) {
    const steps = Math.floor(f / 6);
    const swing = Math.sin(f * TAU / 12);
    part(() => {
      rect(27, 2, 17, 12, x => clamp(1.1 - (x - 27) / 24));
      rect(31, 5, 9, 4, 0.12);
    });
    part(() => {
      ell(35, 38, 28, 29, [0.1, 0.86]);
      area(7, 9, 63, 67, (x, y) => {
        const a = (x - 35) / 25.6, b = (y - 38) / 26.6, d = a * a + b * b;
        return d < 1 && d > 0.9 ? (x + y < 66 ? W : B) : null;
      });
    });
    part(() => { rect(60, 30, 5, 7, 0.45); rect(60, 30, 5, 2, W); });
    part(() => {
      rect(17, 17, 37, 23, (x, y) => x < 18.4 || y < 18.4 ? W : 0.7);
      rect(19, 19, 33, 19, (x, y) => (x + y > 45 && x + y < 52) || (x + y > 55 && x + y < 57) ? W : 0.9);
      rect(19, 19, 33, 1.4, B);
      rect(19, 19, 1.2, 19, B);
    });
    const step = steps % 2;
    const print = (x0, y0, v) => LEFT.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "#") rect(x0 + i, y0 + j, 1, 1, v);
    });
    print(22, 22 - (step ? 0 : 1), step ? 0.45 : B);
    print(29, 22 - (step ? 1 : 0), step ? B : 0.45);
    for (let i = 0; i < 4; i++) {
      const h = 2 + ((i + steps) % 4) * 2;
      rect(38 + i * 3, 30 - h, 2, h, B);
    }
    for (let i = 0; i < 8; i++) {
      const on = i <= steps % 8;
      rect(21 + i * 4, 32, 3, 4, on ? B : 0.7);
      if (on && i > 5) dot(22.5 + i * 4, 34, W, 2);
      line(22 + i * 4, 37, 23 + i * 4, 37, B, 1);
    }
    part(() => {
      ell(35, 53, 14, 10.5, [0.6, 1.1]);
      ell(35, 53, 12, 8.8, (x, y) => (x - 35) + (y - 53) < -9 ? 0.4 : 0.08);
    });
    const a = swing * 0.75;
    const bx = 35 + Math.sin(a) * 9, by = 47 + Math.cos(a) * 9;
    for (let i = -4; i <= 4; i++) dot(35 + Math.sin(i * 0.19) * 12, 47 + Math.cos(i * 0.19) * 12, W, 2);
    line(35, 47, bx, by, W, 3);
    part(() => { ell(bx, by, 3.7, 3.7, [0.45, 1.1]); ell(bx, by, 1.2, 1.2, B); }, 2);
    part(() => { ell(35, 46, 2.1, 2.1, W); dot(35, 46, B, 2); }, 1);
    path([[12, 30], [14, 24], [19, 17]], W, 3); line(11, 33, 11, 35, W, 3);
    if (Math.abs(swing) > 0.85) {
      const s = swing > 0 ? 1 : -1;
      line(35 + s * 16, 52, 35 + s * 18.4, 56.4, W, 3);
      line(35 + s * 18, 49, 35 + s * 21.4, 51.2, W, 3);
    }
    for (let i = 0; i < 2; i++) {
      if ((steps + i) % 2) spark(i ? 64 : 6, i ? 16 : 56, f % 6 < 3 ? 3 : 2);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return pedometer_mono;
},
function(){
const gravity_orb_mono = (() => {
  // 吸い込む重力球 1bit 12fps 48コマ
  const S = 156, K = 2.12, CX = 35, CY = 35, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const B = -2, W = -3;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 0=透明 1=黒 2=白
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = x => (x - CX) * K + 78, DY = y => (y - CY) * K + 78;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const noise = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function set(X, Y, v) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = v === B ? 1 : v === W ? 2 : v * 64 > BM[(Y & 7) * 8 + (X & 7)] + 0.5 ? 2 : 1;
    if (X < bx0) bx0 = X; if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
  }
  // fn(x, y, X, Y) は明るさ 0..1 / B / W / null を返す（x,y は設計座標）
  function area(x0, y0, x1, y1, fn) {
    const X0 = Math.max(1, Math.floor(DX(x0))), X1 = Math.min(S - 2, Math.ceil(DX(x1)));
    const Y0 = Math.max(1, Math.floor(DY(y0))), Y1 = Math.min(S - 2, Math.ceil(DY(y1)));
    for (let Y = Y0; Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = fn((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  // 球面・円柱の陰影。[暗, 明]
  function lit(c, nx, ny, d) {
    const l = -0.42 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((l + 0.3) / 1.15);
  }
  function ell(cx, cy, rx, ry, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(cy + ry)));
    for (let Y = Math.max(1, Math.floor(DY(cy - ry))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY, ny = (y - cy) / ry, q = 1 - ny * ny;
      if (q < 0) continue;
      const half = rx * Math.sqrt(q);
      const X0 = Math.max(1, Math.ceil(DX(cx - half) - 0.5)), X1 = Math.min(S - 2, Math.floor(DX(cx + half) - 0.5));
      for (let X = X0; X <= X1; X++) {
        if (typeof c === "number") { set(X, Y, c); continue; }
        const x = (X + 0.5 - 78) / K + CX, nx = (x - cx) / rx;
        const v = typeof c === "function" ? c(x, y, X, Y) : lit(c, nx, ny, nx * nx + ny * ny);
        if (v !== null) set(X, Y, v);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = (ox * ox + oy * oy) / (r * r);
      if (d > 1) return null;
      return typeof c === "number" ? c : typeof c === "function" ? c(x, y, t, X, Y) : lit(c, ox / r, oy / r, d);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  // 走査線で塗る
  function span(Y, xa, xb, c) {
    const X0 = Math.max(1, Math.ceil(DX(xa) - 0.5)), X1 = Math.min(S - 2, Math.ceil(DX(xb) - 0.5) - 1);
    if (typeof c === "function") {
      const y = (Y + 0.5 - 78) / K + CY;
      for (let X = X0; X <= X1; X++) {
        const v = c((X + 0.5 - 78) / K + CX, y, X, Y);
        if (v !== null) set(X, Y, v);
      }
    } else for (let X = X0; X <= X1; X++) set(X, Y, c);
  }
  function poly(p, c) {
    let top = 1e9, bottom = -1e9;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    const Y1 = Math.min(S - 2, Math.ceil(DY(bottom))), xs = [];
    for (let Y = Math.max(1, Math.floor(DY(top))); Y <= Y1; Y++) {
      const y = (Y + 0.5 - 78) / K + CY;
      let n = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) === (b[1] > y)) continue;
        const x = (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0];
        let k = n++;
        while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
        xs[k] = x;
      }
      for (let i = 0; i + 1 < n; i += 2) span(Y, xs[i], xs[i + 1], c);
    }
  }
  function rect(x, y, w, h, c) {
    const Y1 = Math.min(S - 2, Math.ceil(DY(y + h) - 0.5) - 1);
    for (let Y = Math.max(1, Math.ceil(DY(y) - 0.5)); Y <= Y1; Y++) span(Y, x, x + w, c);
  }
  // th はデバイスpx
  function line(x0, y0, x1, y1, c, th = 2) {
    const ax = DX(x0), ay = DY(y0), ex = DX(x1) - ax, ey = DY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    const o = (th - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - o - 0.5), Y = Math.round(ay + ey * i / n - o - 0.5);
      for (let j = 0; j < th; j++) for (let k = 0; k < th; k++) set(X + k, Y + j, c);
    }
  }
  function path(p, c, th) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, th);
  }
  const rings = [1, 2].map(e => {
    const r = [];
    for (let j = -e; j <= e; j++) for (let k = -e; k <= e; k++) if ((j || k) && j * j + k * k <= e * e + 1) r.push(j * S + k);
    return r;
  });
  // 描いたまとまりの外周に黒い輪郭(edge px)を付けて重ねる
  function part(draw, edge = 2) {
    const l = bx0, u = by0, r = bx1, d = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    g = base;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    if (edge) {
      const ring = rings[edge - 1];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let n = 0; n < ring.length; n++) {
          const q = i + ring[n], X = q % S;
          if (q >= S && q < S * S - S && X > 0 && X < S - 1 && !layer[q]) base[q] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
    }
    bx0 = l; by0 = u; bx1 = r; by1 = d;
  }
  function dot(x, y, c, n = 2) {
    const X = Math.round(DX(x) - n / 2), Y = Math.round(DY(y) - n / 2);
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) set(X + k, Y + j, c);
  }
  // 黒縁つきの白い十字の輝き
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let k = -2; k <= 2; k++) { set(X + i, Y + k, B); set(X + k, Y + i, B); }
    for (let i = -n; i <= n; i++) { set(X + i, Y, W); set(X, Y + i, W); }
    const m = Math.max(1, n >> 2);
    for (let j = -m; j <= m; j++) for (let k = -m; k <= m; k++) set(X + k, Y + j, W);
  }
  // 音符
  function note(x, y) {
    part(() => { ell(x, y, 2.3, 1.8, B); line(x + 1.8, y, x + 1.8, y - 7, B, 2); line(x + 1.8, y - 7, x + 4.5, y - 4.5, B, 3); ell(x - 0.6, y - 0.5, 0.7, 0.5, W); }, 0);
  }
  function flush() {
    for (let i = 0; i < base.length; i++) out[i] = base[i] === 0 ? 0 : base[i] === 1 ? INK : PAPER;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * TAU / 48;
    const cx = 35, cy = 35;
    const pulse = Math.sin(t * 4);
    const ring = front => {
      const tilt = -0.35, ct = Math.cos(tilt), sn = Math.sin(tilt);
      for (let i = 0; i < 120; i++) {
        const a = i / 120 * TAU;
        if ((Math.sin(a) >= 0) !== front) continue;
        const warp = 1 + 0.07 * Math.sin(a * 3 + t * 4);
        const ex = Math.cos(a) * 27 * warp, ey = Math.sin(a) * 9 * warp;
        const x = cx + ex * ct - ey * sn, y = cy + ex * sn + ey * ct;
        const k = (((i / 120 - f / 24) % 0.5) + 0.5) % 0.5 * 2;
        const r = k > 0.8 ? 1.6 : k > 0.55 ? 1.3 : k > 0.3 ? 0.95 : 0.55;
        ell(x, y, r, r, k > 0.55 ? W : k > 0.3 ? 0.6 : 0.3);
      }
    };
    for (let i = 0; i < 40; i++) {
      const p = (i / 40 + f / 48) % 1;
      const a = i % 4 * TAU / 4 + p * 4.5 + i * 0.03;
      const r = 31 - p * 17;
      dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.95, B, p > 0.6 ? 3 : 2);
    }
    area(cx - 19, cy - 19, cx + 19, cy + 19, (x, y) => {
      const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
      if (d > 17 + pulse) return null;
      if (d > 15.6) return B;
      if (d > 13.5) return 0.55;
      return null;
    });
    part(() => ring(false), 2);
    part(() => {
      ell(cx, cy, 13.5, 13.5, (x, y) => {
        const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
        const swirl = Math.sin(Math.atan2(dy, dx) * 2 + d * 0.7 - t * 4);
        if (d < 3.5) return B;
        if (d > 12.3) return 0.7;
        if (d > 11) return swirl > 0 ? 0.5 : 0.25;
        return swirl > 0.6 ? 0.45 : swirl > -0.2 ? 0.14 : B;
      });
      path([[cx - 9.4, cy - 3], [cx - 8, cy - 7], [cx - 5, cy - 9.6]], W, 2); dot(cx - 9.6, cy + 0.6, W, 2);
    });
    part(() => ring(true), 2);
    for (let i = 0; i < 9; i++) {
      const p = (i * 0.444 + f / 48) % 1;
      const a = i * TAU / 9 * 4 + p * p * 4;
      const r = 29 * (1 - p * p * 0.93);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      const size = p < 0.55 ? 1 : p < 0.8 ? 0.75 : 0.45;
      if (p > 0.93) { spark(x, y, 2); continue; }
      part(() => {
        if (i % 2) {
          const u = Math.cos(a + 2), v = Math.sin(a + 2);
          cap(x - u * 3 * size, y - v * 3 * size, x, y, 0.6, 3 * size, [0.45, 1.05]);
          cap(x, y, x + u * 3 * size, y + v * 3 * size, 3 * size, 0.5, [0.45, 1.05]);
          line(x - u * 3.6 * size, y - v * 3.6 * size, x + u * 2 * size, y + v * 2 * size, B, 1);
        } else {
          ell(x, y, 3.6 * size, 3 * size, [0.05, 0.8]);
          dot(x - size, y - size, W, 2);
        }
      });
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return gravity_orb_mono;
}
]);
