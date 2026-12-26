window.pixelBatch("5371-mono",[
function(){
const flower_footsteps_mono = (() => {
  // 足跡に咲く花道 1bit 12fps 48コマ
  const S = 156, K = 2.03, CX = 35, CY = 37, TAU = Math.PI * 2;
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
    const STEPS = [[27, 61, -0.1], [45, 51, 0.25], [36, 38, -0.35], [47, 25, 0.15], [30, 17, -0.6], [19, 29, -0.95]];
    const FLOWERS = [[15, 57, 0], [57, 54, 1], [21, 42, 2], [58, 30, 3], [41, 12, 4], [12, 20, 5]];
    const PET = [[0.55, 1.05], [0.85, 1.2], [0.2, 0.75], [0.9, 1.2], [0.4, 0.9], [0.15, 0.6]];
    STEPS.forEach(([x, y, a], i) => {
      const age = (f - i * 8 + 48) % 48;
      if (age >= 30) return;
      const c = Math.cos(a), s = Math.sin(a);
      const oval = (ox, oy, rx, ry) => {
        const wx = x + ox * c - oy * s, wy = y + ox * s + oy * c;
        area(wx - 7, wy - 7, wx + 7, wy + 7, (p, q, X, Y) => {
          const u = (p - wx) * c + (q - wy) * s, v = -(p - wx) * s + (q - wy) * c;
          const d = (u / rx) * (u / rx) + (v / ry) * (v / ry);
          if (d > 1) return null;
          if (age >= 23 && ((X >> 1) + (Y >> 1)) % 2 === 0) return null;
          if (d < 0.3) return W;
          return age < 4 ? W : age < 16 ? 0.86 : 0.55;
        });
      };
      part(() => { oval(0, -2.6, 3.8, 5); oval(0, 5.8, 2.6, 2.4); }, age < 23 ? 2 : 1);
      if (age < 23) for (let k = -1; k <= 1; k++) { const ox = k * 2.2; line(x + ox * c + 2.4 * s, y + ox * s - 2.4 * c, x + ox * c + 4.6 * s, y + ox * s - 4.6 * c, age < 16 ? 0.4 : B, 1); }
      if (age < 8) spark(x + 6, y - 6, age < 4 ? 3 : 2);
    });
    FLOWERS.forEach(([x, y, i]) => {
      const age = (f - i * 8 - 5 + 96) % 48;
      if (age >= 40) return;
      const size = age < 2 ? 0.35 : age < 4 ? 0.7 : age < 6 ? 1.15 : age < 32 ? 1 : age < 36 ? 0.75 : 0.45;
      const sway = Math.sin(f * TAU / 24 + i);
      part(() => {
        line(x + 0.4, y + 2, x + 1.4, y + 2 + 6 * size, B, 3);
        cap(x, y + 6 * size, x - 5 * size, y + 4 * size, 1.9 * size, 0.6, [0.3, 0.85]);
        cap(x + 1, y + 7 * size, x + 6 * size, y + 5 * size, 1.9 * size, 0.6, [0.3, 0.85]);
      }, 1);
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - Math.PI / 2 + i * 0.4, ca = Math.cos(a), sa = Math.sin(a);
        part(() => {
          cap(x + sway + ca * 1.8 * size, y + sa * 1.8 * size, x + sway + ca * 5.3 * size, y + sa * 5.3 * size, 1.1 * size, 2.5 * size, PET[i]);
        }, 1);
      }
      part(() => {
        ell(x + sway, y, 2.3 * size, 2.3 * size, i === 1 || i === 3 ? [0.05, 0.55] : [0.7, 1.2]);
        dot(x + sway, y, i === 1 || i === 3 ? W : B, size > 0.6 ? 3 : 1);
      }, 1);
    });
    for (let i = 0; i < 12; i++) {
      const p = ((f + i * 13) % 48) / 48;
      const src = FLOWERS[i % 6];
      const x = src[0] + Math.sin(p * TAU + i) * 4 + p * 6 * (i % 2 ? 1 : -1), y = src[1] - 3 - p * 9;
      if (p > 0.85) continue;
      part(() => ell(x, y, p < 0.55 ? 1.3 : 0.7, p < 0.55 ? 1 : 0.6, W), 1);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return flower_footsteps_mono;
},
function(){
const paver_machine_mono = (() => {
  // 舗装を敷く仕上げ機 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 35, CY = 36.5, TAU = Math.PI * 2;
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
    const shake = f % 4 < 2 ? 0 : 1;
    const body = (x0, y0, w, h) => rect(x0, y0, w, h, (x, y) => y < y0 + 1.2 ? W : y < y0 + 3 ? 0.9 : y > y0 + h - 3 ? 0.45 : 0.72);
    part(() => {
      poly([[2, 55], [22, 55], [25, 61.6], [2, 61.6]], (x, y, X, Y) => y < 56 ? 0.8 : noise(X >> 1, Y >> 1) > 0.86 ? 0.55 : y > 58 ? B : 0.14);
    });
    part(() => rect(3, 62, 63, 4.4, (x, y, X, Y) => y < 63 ? W : noise((X + f * 2) >> 1, Y >> 1) > 0.8 ? 0.2 : 0.55));
    part(() => {
      rect(17, 48, 9, 9, (x, y) => y < 50 ? 0.85 : 0.35);
      poly([[13, 54], [27, 54], [29, 59.4], [13, 59.4]], (x, y) => y < 55.2 ? W : y > 57.4 ? 0.2 : 0.62);
      line(24, 46, 18, 50, W, 2); line(25, 47.4, 19, 51.4, B, 2);
    });
    part(() => {
      poly([[46, 40], [51, 30 + shake], [67, 33 + shake], [64, 50], [48, 52]], (x, y) => y < 38 ? 0.85 : y > 47 ? 0.4 : 0.66);
      line(51, 31 + shake, 66, 34 + shake, W, 2);
      line(56, 36, 55, 50, B, 2); line(61, 37, 60, 49, B, 2);
    });
    part(() => { for (let x = 52; x <= 64; x += 3) ell(x, 30 + (x - 52) * 0.18 + shake - (x % 2), 2.7, 2.5, [0, 0.35]); }, 1);
    part(() => {
      body(23, 36, 25, 14);
      rect(27, 40, 12, 6, 0.18);
      for (let x = 28.4; x < 39; x += 2.2) line(x, 41, x, 45, W, 1);
      rect(23, 46.6, 25, 3.4, (x, y) => ((x + y) % 6) < 3 ? B : W);
      ell(43, 41, 2.2, 2.2, [0.1, 0.9]);
    });
    part(() => {
      rect(29, 16, 2, 20, 0.3); rect(45, 18, 2, 18, 0.3);
      body(25, 13, 25, 5);
    });
    part(() => {
      rect(32, 26, 6, 10, 0.3); rect(33, 30, 7, 3, W);
      ell(35, 23, 3.7, 3.7, [0.65, 1.15]);
      ell(35, 21, 4.3, 2.9, [0.3, 0.85]);
      rect(34, 22, 8, 1.2, B);
      dot(37.4, 24.4, B, 2);
      line(38, 30, 42, 32, B, 3); line(42, 30, 44, 36, B, 2);
    });
    const lamp = f % 12 < 6;
    part(() => ell(46, 10, 3.1, 3.1, lamp ? [0.85, 1.2] : [0.1, 0.6]));
    if (lamp) { line(51, 8, 54.4, 6, B, 3); line(51, 12, 54.4, 13.4, B, 3); line(41, 8, 38, 6, B, 3); }
    part(() => {
      cap(32, 55, 59, 55, 6.6, 6.6, [0, 0.3]);
      const a = f * TAU / 12;
      for (let x = 33; x <= 59; x += 8.6) {
        ell(x, 55, 3.5, 3.5, [0.6, 1.1]);
        line(x - Math.cos(a) * 2.4, 55 - Math.sin(a) * 2.4, x + Math.cos(a) * 2.4, 55 + Math.sin(a) * 2.4, B, 2);
      }
      for (let x = 27 + ((48 - f) % 4); x <= 64; x += 4) { dot(x, 49.4, W, 2); dot(x, 60.8, W, 2); }
    });
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 24) / 24;
      const x = 8 + i * 4 + Math.sin(p * TAU + i) * 1.5, y = 50 - p * 24;
      const r = 1.6 + Math.sin(p * Math.PI) * 2.4;
      if (p < 0.9) part(() => ell(x, y, r, r * 0.85, p < 0.6 ? [0.8, 1.2] : [0.65, 1]), 1);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return paver_machine_mono;
},
function(){
const tiller_mono = (() => {
  // 歩行型の耕運機 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 35, CY = 39, TAU = Math.PI * 2;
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
    const shake = f % 4 < 2 ? 0 : 1;
    const STEEL = [0.45, 1.05];
    part(() => {
      area(3, 52, 68, 67, (x, y, X, Y) => {
        if (x < 3 || x > 68) return null;
        const tilled = x < 40;
        const top = tilled ? 57 - Math.abs(Math.sin((x + f) * Math.PI / 12)) * 4 : 58 - (x > 52 && (x % 6) < 2 ? 1 : 0);
        const d = y - top;
        if (d < 0) return null;
        if (tilled) return d < 1.2 ? 0.75 : noise((X + f * 2) >> 1, Y >> 1) > 0.82 ? 0.55 : d < 5 ? 0.2 : 0.08;
        return d < 1.2 ? W : noise(X >> 1, Y >> 1) > 0.86 ? 0.35 : 0.68;
      });
    });
    for (let x = 56; x <= 66; x += 5) part(() => { cap(x, 57.4, x - 2.4, 51.6, 0.9, 0.3, 0.9); cap(x, 57.4, x + 2.4, 52.6, 0.9, 0.3, W); }, 1);
    const dy = shake;
    part(() => {
      cap(34, 36 + dy, 14, 18 + dy, 1.7, 1.7, STEEL);
      cap(14, 18 + dy, 7, 18 + dy, 1.7, 1.7, STEEL);
      cap(11, 18 + dy, 5.6, 18 + dy, 2.7, 2.7, [0, 0.4]);
      cap(32, 43 + dy, 18, 24 + dy, 1.3, 1.3, STEEL);
      line(9, 14.6 + dy, 14, 14.6 + dy, B, 2); line(14, 14.6 + dy, 19, 22 + dy, B, 2);
    });
    const a = f * TAU / 12;
    part(() => {
      for (let k = 0; k < 6; k++) {
        const b = a + k * TAU / 6;
        const mx = 40 + Math.cos(b) * 8, my = 53 + Math.sin(b) * 8;
        const ex = 40 + Math.cos(b + 0.6) * 12, ey = 53 + Math.sin(b + 0.6) * 12;
        cap(40, 53, mx, my, 1.9, 1.6, STEEL);
        cap(mx, my, ex, ey, 1.6, 0.5, STEEL);
      }
      ell(40, 53, 3.7, 3.7, STEEL);
      dot(40, 53, B, 3);
    });
    part(() => {
      poly([[28, 47 + dy], [29, 43 + dy], [37, 40 + dy], [49, 41 + dy], [53, 49 + dy], [50, 50 + dy], [45, 45 + dy], [34, 45 + dy]], (x, y) => y < 42.6 + dy ? 0.75 : 0.3);
    });
    part(() => {
      rect(34, 30 + dy, 19, 12, (x, y) => (y - dy) % 3 < 1 ? 0.15 : x < 39 ? 0.85 : 0.55);
      ell(49, 36 + dy, 5.6, 5.6, [0.05, 0.55]);
      ell(49, 36 + dy, 2.3, 2.3, W);
      const b = f * TAU / 8;
      dot(49 + Math.cos(b) * 3.8, 36 + dy + Math.sin(b) * 3.8, W, 3);
      dot(49, 36 + dy, B, 2);
    });
    part(() => {
      poly([[33, 29 + dy], [34, 22 + dy], [38, 19 + dy], [49, 19 + dy], [53, 23 + dy], [53, 29 + dy]], (x, y) => clamp(0.66 - (y - 19 - dy) / 22 - (x - 33) / 70));
      line(37, 21 + dy, 45, 21 + dy, W, 2);
      rect(36, 25 + dy, 12, 2.2, W);
      rect(40, 15 + dy, 6, 4, B); line(40, 15.4 + dy, 46, 15.4 + dy, W, 1);
    });
    part(() => {
      rect(55, 24 + dy, 5, 13, (x, y) => (y - dy) % 3 < 1 ? B : x < 57 ? 0.8 : 0.45);
      rect(52, 32 + dy, 4, 3, 0.45); rect(56, 20 + dy, 3, 4, 0.2);
    });
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 8) % 24) / 24;
      const r = 1.2 + p * 2.6;
      if (p < 0.85) part(() => ell(58 + p * 6, 17 - p * 11 + dy, r, r, [0.7, 1.15]), 1);
    }
    for (let i = 0; i < 14; i++) {
      const p = ((f + i * 7) % 12) / 12;
      const x = 30 - p * (8 + (i % 5) * 4), y = 57 - Math.sin(p * Math.PI) * (5 + (i % 4) * 3.5);
      part(() => {
        rect(x, y, i % 3 ? 2 : 3, 2, i % 2 ? 0.15 : 0.5);
        dot(x + 0.6, y + 0.6, W, 1);
      }, 1);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return tiller_mono;
},
function(){
const mars_helicopter_mono = (() => {
  // 火星探査の小型回転翼機 1bit 12fps 48コマ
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
    const t = f * TAU / 48;
    const hov = Math.round(3 * Math.sin(t * 2));
    const METAL = [0.4, 1.05];
    part(() => {
      poly([[3, 62], [9, 59], [22, 61], [36, 59], [50, 61], [61, 58], [67, 61], [67, 68], [3, 68]], (x, y, X, Y) => {
        const n = noise(X >> 1, Y >> 1);
        if (n > 0.9) return W;
        if (n < 0.08) return B;
        return y < 62 ? 0.66 : y > 65 ? 0.22 : 0.45;
      });
    });
    part(() => ell(10, 61, 4.1, 3.1, [0.05, 0.75]));
    part(() => ell(60, 62, 5.1, 3.5, [0.05, 0.75]));
    part(() => ell(52, 65, 2.6, 2.1, [0.05, 0.75]));
    ell(35, 62, 13 - hov, 2, 0.08);
    const y = hov;
    part(() => {
      for (const [x0, y0, x1, y1] of [[30, 42, 16, 55], [40, 42, 54, 55], [32, 42, 24, 58], [38, 42, 46, 58]]) {
        cap(x0, y0 + y, x1, y1 + y, 1.2, 1, METAL);
        rect(x1 - 1.6, y1 + y, 3.6, 2.2, W);
      }
    });
    part(() => rect(34, 11 + y, 3, 25, x => x < 35 ? W : 0.35));
    const rotor = (cy, phase) => {
      const c = Math.cos(f * TAU / 16 * phase + (phase > 0 ? 0 : 1.2));
      const len = 8 + Math.abs(c) * 23;
      if (Math.abs(c) < 0.75) {
        for (let x = -28; x <= 28; x += 2) {
          if (Math.abs(x) > len + 2) dot(35 + x, cy + y + (Math.abs(x) % 4 === 0 ? 1 : 0), B, 2);
        }
      }
      part(() => {
        for (const s of [-1, 1]) {
          cap(35 + s * 3, cy + y, 35 + s * len * 0.6, cy + y - s * 0.6, 1.1, 2.3, [0, 0.55]);
          cap(35 + s * len * 0.6, cy + y - s * 0.6, 35 + s * len, cy + y, 2.3, 0.8, [0, 0.55]);
          line(35 + s * 4, cy + y - 0.8, 35 + s * len * 0.7, cy + y - s * 0.6 - 0.8, W, 1);
          dot(35 + s * (len - 1), cy + y, W, 3);
        }
      });
      part(() => ell(35, cy + y, 3.1, 2.1, METAL));
    };
    rotor(29, -1);
    rotor(19, 1);
    part(() => {
      poly([[24, 6 + y], [49, 6 + y], [45, 12 + y], [20, 12 + y]], (x, yy) => {
        if (yy < 7 + y) return W;
        const u = x + (yy - y - 6) * 0.67;
        if (u % 4.2 < 0.8 || (yy > 8.8 + y && yy < 9.6 + y)) return 0.8;
        return yy < 9 + y ? 0.3 : 0.08;
      });
    });
    part(() => {
      rect(26, 35 + y, 19, 13, (x, yy, X, Y) => {
        if (yy < 37 + y) return W;
        if (x > 40) return (x + yy) % 4 < 1 ? 0.2 : 0.45;
        return noise(X >> 1, (Y - Math.round(y * K)) >> 1) > 0.86 ? W : x < 30 ? 0.85 : 0.68;
      });
      ell(33, 42 + y, 4.2, 4.2, METAL);
      ell(33, 42 + y, 2.4, 2.4, B);
      dot(32.2, 41.2 + y, W, 2);
      ell(42.4, 40 + y, 1.5, 1.5, B);
      if (f % 12 < 6) dot(42.4, 40 + y, W, 3);
    });
    for (let i = 0; i < 26; i++) {
      const p = ((f + i * 5) % 16) / 16;
      const s = i % 2 ? 1 : -1;
      const x = 35 + s * (7 + p * (18 + (i % 4) * 3)), yy = 60 - Math.sin(p * Math.PI * 0.8) * (2 + (i % 5) * 2.4);
      const r = p < 0.6 ? 0.95 : 0.55;
      part(() => ell(x, yy, r, r, i % 3 === 0 ? 0.9 : i % 3 === 1 ? 0.5 : B), 1);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return mars_helicopter_mono;
},
function(){
const party_status_frames_mono = (() => {
  // 仲間の状態一覧枠 1bit 12fps 48コマ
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

  function scene(f) {
    let hp = 1, hurt = false, heal = false;
    if (f >= 10 && f < 18) { hp = 1 - (f - 9) / 8 * 0.78; hurt = true; }
    else if (f >= 18 && f < 30) { hp = 0.22; hurt = true; }
    else if (f >= 30 && f < 40) { hp = 0.22 + (f - 29) / 10 * 0.78; heal = true; }
    const flash = hurt && f % 6 < 3;
    const SKIN = [0.72, 1.15];
    [3, 25, 47].forEach((y, i) => {
      const sel = i === 1;
      part(() => {
        rect(3, y, 20, 20, (x, yy) => x < 4.4 || yy < y + 1.4 ? W : x > 21.4 || yy > y + 18.4 ? 0.4 : 0.75);
        rect(4.8, y + 1.8, 16.4, 16.4, B);
        rect(5.4, y + 2.4, 15.2, 15.2, (x, yy, X, Y) => {
          if (sel && flash) return 0.75;
          if (sel && heal) return (X + Y) % 6 < 2 ? W : 0.4;
          return yy < y + 9 ? [0.42, 0.22, 0.6][i] : [0.2, 0.08, 0.34][i];
        });
      });
      const hy = y + 11 + (sel && hurt && f % 4 < 2 ? 1 : 0);
      const eye = x => ell(x, hy + 1, 1, 1.25, B);
      part(() => {
        if (i === 0) {
          ell(13, hy - 2, 7, 7, [0.4, 1.15]);
          rect(9, hy - 1, 9, 6, 0.95);
          rect(8, hy - 2.2, 11, 1.4, B);
          rect(12.4, hy - 1, 1.4, 3, 0.45);
          line(13, y + 2.4, 16.4, y + 2.4, 0.3, 3); line(11.4, y + 3.4, 14, y + 3.4, 0.3, 2);
          eye(10.8); eye(15.6);
        } else if (i === 1) {
          ell(13, hy + 1, 6, 5.5, SKIN);
          rect(6, hy - 1, 2, 7, 0.55); rect(18.6, hy - 1, 2, 7, 0.35);
          poly([[5, hy - 1.6], [11, hy - 3], [13, y + 1], [17, hy - 3], [21.4, hy - 1.6], [18, hy - 4], [8, hy - 4]], 0.2);
          poly([[8, hy - 4], [13, y + 1], [18, hy - 4]], x => x < 13 ? 0.45 : 0.15);
          rect(7, hy - 3.2, 13, 2.2, B);
          dot(13, hy - 6, W, 3);
          if (hurt) {
            line(9.4, hy, 11.4, hy + 1.2, B, 2); line(9.4, hy + 2.4, 11.4, hy + 1.2, B, 2);
            line(17, hy, 15, hy + 1.2, B, 2); line(17, hy + 2.4, 15, hy + 1.2, B, 2);
          } else { eye(10.6); eye(15.6); }
        } else {
          ell(13, hy - 1, 7.6, 7.6, [0.4, 0.95]);
          ell(13, hy + 1, 5.5, 5, SKIN);
          poly([[7, hy - 1], [9, hy - 5], [17, hy - 5], [19, hy - 1], [15, hy - 3], [13, hy - 1], [11, hy - 3]], 0.55);
          line(9.6, hy - 5.4, 16.4, hy - 5.4, B, 1); dot(13, hy - 5.4, W, 3);
          eye(10.8); eye(15.6);
        }
        if (!(sel && hurt)) line(12, hy + 4.2, 14.2, hy + 4.2, B, 2);
        else { rect(11.8, hy + 3.4, 3, 2.2, B); }
        dot(9, hy + 3, 0.5, 3); dot(17.2, hy + 3, 0.5, 3);
      });
      const v = sel ? hp : [0.92, 1, 0.78][i];
      part(() => {
        rect(25, y + 6.6, 43, 10.8, sel && flash ? W : 0.72);
        rect(26.4, y + 8, 40.2, 8, B);
        rect(27.4, y + 9, 38.2, 6, (x, yy) => (x + yy) % 3 < 1 ? 0.14 : B);
        const w = Math.max(1, 38.2 * v);
        rect(27.4, y + 9, w, 6, (x, yy, X, Y) => {
          if (sel && hurt) return flash ? W : ((X + Y) % 6 < 3 ? W : B);
          return yy < y + 11 ? W : yy > y + 13 ? 0.55 : 0.86;
        });
        for (let x = 34; x < 66; x += 8) line(x, y + 13, x, y + 15, B, 1);
      });
      part(() => rect(26, y + 1.6, 26 - i * 4, 3, (x, yy, X) => X % 6 < 4 ? W : 0.4), 2);
      for (let k = 0; k < 3; k++) part(() => rect(55 + k * 4, y + 1.6, 3, 3, (k + i) % 3 === 2 ? 0.2 : [W, 0.65, 0.88][k]), 1);
    });
    if (heal || (f >= 40 && f < 43)) {
      for (let i = 0; i < 7; i++) {
        const p = ((f + i * 3) % 10) / 10;
        const x = 8 + i * 9, y = 45 - p * 18 - (i % 3) * 2;
        const r = i % 2 ? 3 : 2;
        part(() => { rect(x - 0.8, y - r, 1.6, r * 2, W); rect(x - r, y - 0.8, r * 2, 1.6, W); }, 2);
      }
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return party_status_frames_mono;
},
function(){
const recipe_card_mono = (() => {
  // 調理レシピの札 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const k = (f + 40) % N;
    part(() => {
      poly([[9, 10], [57, 10], [56, 24], [58, 34], [56, 46], [57, 57], [9, 57], [10, 44], [8, 33], [10, 21]], [0.72, 1]);
      for (let i = 0; i < 70; i++) rect(11 + (i * 17) % 45, 13 + (i * 29) % 42, 0.8, 0.4, 0.3, true);
      line(12, 14, 12, 52, 0.35, true, 1); line(54, 14, 54, 52, 0.35, true, 1);
    });
    for (const y of [8, 58]) {
      part(() => { seg(9, y, 57, y, 3, 3, [0, 0.62]); line(11, y - 1.3, 55, y - 1.3, 0.95, true); });
      part(() => { ell(8, y, 3, 3.6, [0.3, 1]); ell(58, y, 3, 3.6, [0.3, 1]); });
    }
    const icons = [
      (x, y) => { part(() => { ell(x, y, 4.3, 5.4, [0.55, 1]); }); ell(x - 1.6, y - 2.2, 1, 1.4, 1); },
      (x, y) => {
        part(() => { ell(x, y + 1, 5.3, 4.6, [0.05, 0.55]); });
        part(() => { poly([[x - 4.5, y - 4], [x, y - 2.6], [x + 4.5, y - 4], [x + 1, y - 4.5], [x, y - 7], [x - 1, y - 4.5]], 0); }, 1);
        ell(x - 2.2, y - 0.6, 1.1, 1.3, 1);
      },
      (x, y) => {
        part(() => { poly([[x - 5, y + 6], [x - 0.5, y - 4], [x + 4, y - 0.5]], [0.35, 0.9]); });
        seg(x + 2, y - 3, x + 3, y - 7, 1.2, 0.8, 0); seg(x + 2, y - 3, x + 6, y - 5, 1.2, 0.8, 0.15);
        line(x - 2, y + 2, x, y + 2.5, 0); line(x, y - 1, x + 2, y, 0);
      }
    ];
    icons.forEach((draw, n) => {
      const x = 18 + n * 15, on = k >= n * 8 && k < n * 8 + 8;
      part(() => {
        ell(x, 22, 7.2, 7.8, on ? 0 : 0.3);
        ell(x, 22, 5.9, 6.5, 1);
      });
      if (on) {
        for (let i = 0; i < 12; i++) {
          const q = i * TAU / 12 + k * 0.1;
          line(x + Math.cos(q) * 8.2, 22 + Math.sin(q) * 8.8, x + Math.cos(q) * 9.8, 22 + Math.sin(q) * 10.4, 0, true);
        }
      }
      draw(x, on ? 21 : 22);
      if (on) spark(x + 6, 15.5, 2.4);
    });
    part(() => { poly([[30, 32], [36, 32], [36, 35.5], [40.5, 35.5], [33, 41.5], [25.5, 35.5], [30, 35.5]], k >= 24 ? 0 : [0.35, 0.6]); });
    if (k >= 24) line(31.5, 33, 31.5, 36, 1, true);
    ell(33, 52, 17, 4, 0.55);
    if (k < 24) {
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * TAU + f / N * TAU * 2 / 14;
        ell(33 + Math.cos(a) * 11, 49 + Math.sin(a) * 6, 1, 1, 0);
      }
      line(31, 47, 31, 45.5, 0); line(31, 45.5, 35, 45.5, 0); line(35, 45.5, 35, 48, 0); line(33, 49, 33, 50.5, 0); line(33, 52, 33, 52.5, 0);
    } else {
      const s = k === 24 ? 0.45 : k === 25 ? 0.8 : k === 26 ? 1.18 : k === 27 ? 1.08 : 1;
      part(() => {
        ell(33, 50, 16 * s, 5.2 * s, [0.6, 1]);
        ell(33, 49.5, 12 * s, 3.4 * s, 0.75);
        part(() => { ell(33, 47, 10 * s, 5.5 * s, [0.45, 1]); });
      });
      if (s >= 1) {
        part(() => { path([[25, 46], [29, 44], [33, 48], [37, 44], [41, 47]], 1.3, 1.3, 0.12); }, 1);
        part(() => { seg(34, 43, 38.5, 40.5, 1.7, 0.6, 0.4); seg(34, 43, 29.5, 41.5, 1.7, 0.6, 0.7); }, 1);
        ell(28, 48, 0.8, 0.6, 0); ell(38, 49, 0.8, 0.6, 0);
      }
      if (k < 36) {
        const r = 12 + (k - 24);
        for (let i = 0; i < 7; i++) {
          const a = Math.PI + i * Math.PI / 6;
          spark(33 + Math.cos(a) * Math.min(r + 4, 23), 49 + Math.sin(a) * Math.min(r, 17) * 0.8, k < 30 ? 2.4 : 1.4);
        }
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return recipe_card_mono;
},
function(){
const qte_prompt_mono = (() => {
  // 瞬発入力の丸ボタン 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function ring(cx, cy, r0, r1, c) {
    const fn = typeof c === "function" ? c : null, k = fn ? 0 : c;
    for (let y = Math.max(LO, Math.ceil((cy - r1 + 0.5) * U - 0.5)); y <= Math.min(HI, Math.floor((cy + r1 + 0.5) * U - 0.5)); y++) {
      const v = (y + 0.5) / U - 0.5 - cy, o = Math.sqrt(Math.max(0, r1 * r1 - v * v)), n = r0 * r0 - v * v;
      const at = u => (cx + u + 0.5) * U - 0.5;
      if (n <= 0) span(y, Math.ceil(at(-o)), Math.floor(at(o)), k, fn);
      else {
        span(y, Math.ceil(at(-o)), Math.floor(at(-Math.sqrt(n))), k, fn);
        span(y, Math.ceil(at(Math.sqrt(n))), Math.floor(at(o)), k, fn);
      }
    }
  }
  function scene(f) {
    const k = (f + 14) % N, hit = k >= 32, h = k - 32, d = hit && h < 5 ? 2 : 0;
    const metal = (x, y) => 0.45 - (x + y - 66) / 40 + 0.2 * Math.sin((x - y) * 0.35);
    part(() => { ell(33, 33, 21, 21, metal); ring(33, 33, 17.6, 18.6, 0); ell(33, 33, 17.6, 17.6, 0.12); });
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2;
      part(() => { ell(33 + Math.cos(a) * 19.5, 33 + Math.sin(a) * 19.5, 1.1, 1.1, hit ? 1 : 0.6); }, 1);
    }
    part(() => { ell(33, 34, 16, 15.5, 0.15); });
    part(() => { ell(33, 32 + d, 16, 15, hit ? [0.7, 1.15] : [0.1, 0.72]); });
    ring(33, 32 + d, 12.4, 13.4, hit ? 0.35 : 0.85);
    part(() => { poly([[36, 20 + d], [25.5, 34 + d], [32, 34 + d], [28.5, 45 + d], [41.5, 29 + d], [35, 29 + d], [39.5, 20 + d]], 1); }, 3);
    path(bez([22.5, 29 + d], [23, 24 + d], [26, 22 + d], [28.5, 21 + d], 8), 0.9, 0.9, 1);
    ell(22, 32 + d, 0.8, 0.8, 1);
    if (!hit) {
      const r = 28.5 - 11 * (k / 32);
      part(() => { ring(33, 33, r - 1.3, r + 1, k > 26 ? 1 : (x, y) => 0.7 - (x + y - 66) / 90); });
    } else {
      if (h < 8) {
        const r = 19 + h * 1.5;
        part(() => { ring(33, 33, r - (h < 4 ? 2.2 : 0.9), r, h < 4 ? 1 : 0.7); });
      }
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + i * TAU / 6 + 0.45, r = 17 + Math.min(h, 9) * 1.1;
        const x = 33 + Math.cos(a) * r, y = 33 + Math.sin(a) * r;
        if (h < 11) part(() => { star(x, y, h < 7 ? 4.8 : 3.2, h * 0.2, 1); ell(x, y, 0.8, 0.8, 0.4); });
        else spark(x, y, h < 14 ? 2.2 : 1.3);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return qte_prompt_mono;
},
function(){
const siheyuan_mono = (() => {
  // 中庭を囲む四合院 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const a = f / N * TAU;
    function roof(p, step, vert) {
      part(() => {
        poly(p, [0.12, 0.5]);
        const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        for (let v = 6; v < 62; v += step) {
          if (vert) { if (v >= x0 && v <= x1) { line(v, y0, v, y1, 0, true); line(v + 1, y0, v + 1, y1, 0.75, true, 1); } }
          else if (v >= y0 && v <= y1) { line(x0, v, x1, v, 0, true); line(x0, v + 1, x1, v + 1, 0.75, true, 1); }
        }
      });
    }
    part(() => {
      rect(14, 20, 39, 32, 0.88);
      for (let y = 26; y < 48; y += 4) for (let x = 15 + (y % 8) / 2; x < 52; x += 7) line(x, y, x + 2.5, y, 0.2, true, 1);
    });
    part(() => {
      rect(14, 14, 39, 11, [0.85, 1]);
      for (const x of [17, 23, 41, 47]) { part(() => { rect(x, 17, 3.5, 5, 0); }, 1); line(x + 1.3, 17.5, x + 1.3, 21, 0.9); line(x, 19, x + 3, 19, 0.9, false, 1); }
      part(() => { rect(29, 17, 9, 8, 0.35); }, 2); line(33.5, 17, 33.5, 24, 0);
    });
    roof([[18, 6], [48, 6], [55, 16], [11, 16]], 3, true);
    part(() => { seg(18, 6, 48, 6, 1.4, 1.4, 0.15); seg(18, 6, 14.5, 4.5, 1.2, 0.6, 0.15); seg(48, 6, 51.5, 4.5, 1.2, 0.6, 0.15); line(19, 5.3, 47, 5.3, 1); });
    for (const m of [1, -1]) {
      const X = x => 33 + (x - 33) * m;
      part(() => {
        poly([[X(13), 23], [X(18), 25], [X(18), 45], [X(13), 48]], 0.95);
        for (const y of [28, 37]) seg(X(16), y, X(16), y + 4, 1.1, 1.1, 0.15);
      });
      roof([[X(7), 18], [X(13), 21], [X(14), 49], [X(5), 49]], 3, false);
      part(() => { seg(X(9), 20, X(8), 47, 1.1, 1.1, [0.25, 0.8]); });
    }
    ell(36, 43, 9, 2.4, 0.4, true);
    part(() => { seg(34, 43, 33, 33, 2.2, 1.5, [0, 0.55]); seg(33, 37, 28, 32, 1.2, 0.8, 0.2); });
    part(() => {
      [[27, 32, 5.5, 0], [40, 31, 5.5, 1], [33, 28, 7, 2], [34, 34, 4.5, 3]].forEach(l => {
        const x = l[0] + Math.sin(a + l[3]) * 0.9;
        part(() => {
          ell(x, l[1], l[2], l[2] * 0.82, [0, 0.55]);
          for (let i = 0; i < 9; i++) {
            const u = x + Math.cos(i * 2.4) * l[2] * 0.7, v = l[1] + Math.sin(i * 2.4) * l[2] * 0.55 + Math.sin(a * 2 + i) * 0.6;
            line(u - 1, v, u, v - 1, i % 3 ? 1 : 0, true); line(u, v - 1, u + 1, v, i % 3 ? 1 : 0, true);
          }
        }, 1);
      });
    });
    part(() => {
      rect(6, 52, 55, 8, [0.55, 0.85]);
      for (let y = 54; y < 60; y += 3) for (let x = 8 + (y % 2) * 3; x < 59; x += 6) line(x, y, x + 3, y, 0, true, 1);
      for (const x of [11, 51]) { part(() => { rect(x, 54, 5, 3.5, 0); }, 1); line(x + 2, 54, x + 2, 57, 1); }
    });
    roof([[7, 48], [59, 48], [62, 53], [4, 53]], 3, true);
    part(() => {
      rect(25, 49, 17, 11, 0.22);
      part(() => { rect(28, 51, 11, 9, 0.45); }, 2);
      line(33.5, 51, 33.5, 59, 0);
      for (const x of [31, 36]) for (const y of [54, 57]) ell(x, y, 0.7, 0.7, 1);
      part(() => { rect(24, 60, 19, 2, 0.9); }, 1);
    });
    roof([[27, 43], [39, 43], [45, 50], [21, 50]], 3, true);
    part(() => { seg(27, 43, 39, 43, 1.2, 1.2, 0.15); seg(27, 43, 23.5, 40.5, 1.1, 0.6, 0.15); seg(39, 43, 42.5, 40.5, 1.1, 0.6, 0.15); line(28, 42.4, 38, 42.4, 1); });
    for (const [x, ph] of [[20, 0], [47, 1.2]]) {
      const dx = Math.sin(a * 2 + ph) * 1.6;
      line(x, 50, x + dx, 52, 0);
      part(() => {
        ell(x + dx, 55, 3.4, 3.4, [0.55, 1.1]);
        line(x + dx - 1.6, 52.5, x + dx - 1.6, 57.5, 0.25, true, 1); line(x + dx + 1.6, 52.5, x + dx + 1.6, 57.5, 0.25, true, 1);
        rect(x + dx - 1.5, 51.5, 3.5, 1.3, 0); rect(x + dx - 1.5, 58, 3.5, 1.3, 0);
      });
      line(x + dx, 59.5, x + dx * 1.4, 61, 0);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return siheyuan_mono;
},
function(){
const opera_shell_house_mono = (() => {
  // 貝殻屋根の歌劇場 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const a = f / N * TAU;
    const sweep = -10 + (f / N) * 90;
    function shell(bx0, bx1, tipx, tipy, by) {
      const left = bez([bx0, by], [bx0 + 2, (by + tipy) / 2], [(bx0 + tipx) / 2, tipy + 3], [tipx, tipy], 14);
      const right = bez([tipx, tipy], [tipx + (bx1 - tipx) * 0.45, tipy + (by - tipy) * 0.3], [bx1, by - (by - tipy) * 0.35], [bx1, by], 14);
      const edge = y => bx0 + (tipx - bx0) * Math.min(1, (by - y) / (by - tipy));
      part(() => {
        poly(left.concat(right), (x, y) => {
          const v = x + y * 0.5 - sweep;
          if (v >= 0 && v < 6) return v >= 5 || v < 1 ? 0.8 : 1;
          const u = (x - edge(y)) / (bx1 - bx0);
          return 1.02 - Math.max(0, u) * 0.75 - (y - tipy) / 160;
        });
        for (let i = 1; i < 4; i++) {
          const bx = bx0 + (bx1 - bx0) * i / 4;
          path(bez([bx, by], [bx, (by + tipy) / 2], [(bx + tipx) / 2, tipy + 5], [tipx, tipy], 10), 0.3, 0.3, 0.3, true);
        }
      }, 2);
    }
    shell(31, 57, 50, 13, 45);
    shell(21, 49, 40, 8, 45);
    shell(12, 39, 29, 14, 45);
    shell(6, 25, 16, 26, 45);
    shell(42, 60, 56, 28, 45);
    part(() => {
      rect(6, 44, 55, 4, 0.8);
      part(() => { rect(8, 48, 51, 4, 0.2); }, 1);
    });
    for (let i = 0; i < 9; i++) {
      const on = (f + i * 5) % N > 6;
      const x = 10 + i * 6;
      part(() => { rect(x, 44.8, 2.4, 2.4, on ? 1 : 0); }, 1);
      if (on && (f + i * 11) % N < 5) spark(x + 0.7, 45.5, 1.8);
    }
    part(() => {
      poly([[5, 51], [61, 51], [59, 57], [52, 60], [14, 60], [7, 57]], (x, y) => 0.5 - (y - 51) / 28);
      for (let r = 0; r < 3; r++) {
        for (let x = 4; x < 62; x += 2) {
          const w = q => 52.5 + r * 3 + Math.sin(q * 0.55 + (r % 2 ? -a : a) * 2 + r * 2) * 0.9;
          line(x, w(x), x + 2, w(x + 2), 1, true);
          line(x, w(x) + 1, x + 2, w(x + 2) + 1, 0, true, 1);
        }
      }
    });
    for (let i = 0; i < 4; i++) {
      const x = 18 + i * 10 + Math.sin(a * 2 + i) * 1.5;
      rect(x, 54 + (i % 2) * 3, 2.5, 0.8, 1, true);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return opera_shell_house_mono;
},
function(){
const anemone_bloom_mono = (() => {
  // 風のアネモネ 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const a = f / N * TAU;
    const s1 = Math.sin(a) * 2.4, s2 = Math.sin(a - 1.1) * 2;
    const A = [24 + s1, 22 + Math.abs(s1) * 0.3], B = [46 + s2, 36];
    part(() => { path(bez([31, 61], [30, 46], [24, 36], [A[0], A[1] + 6], 14), 1.5, 1.3, [0.2, 0.85]); });
    part(() => { path(bez([33, 61], [38, 52], [45, 48], [B[0], B[1] + 5], 12), 1.4, 1.1, [0.2, 0.85]); });
    for (const [x, y, x2, y2] of [[31, 57, 10, 50], [32, 58, 55, 53], [30, 54, 16, 41]]) {
      part(() => {
        seg(x, y, x2, y2, 1.4, 0.9, 0.45);
        for (let i = 1; i <= 3; i++) {
          const t = 0.3 + i * 0.2, mx = x + (x2 - x) * t, my = y + (y2 - y) * t;
          const sd = x2 < x ? -1 : 1;
          seg(mx, my, mx + sd * 4, my - 5 + (i === 3 ? 2 : 0), 1.8, 0.4, [0.25, 0.95]);
          seg(mx, my, mx + sd * 4, my + 3, 1.7, 0.4, [0.1, 0.7]);
        }
        line(x, y, x2, y2, 0.05, true, 1);
      });
    }
    function bloom(c, R, lo, hi, tilt, vein) {
      const [cx, cy] = c;
      for (const i of [4, 3, 5, 2, 6, 1, 0]) {
        const q = Math.PI / 2 + i * TAU / 7 + tilt;
        const x = cx + Math.cos(q) * R * 0.52, y = cy + Math.sin(q) * R * 0.4;
        part(() => {
          ell(x, y, R * 0.52, R * 0.46, (u, v) => hi - (hi - lo) * Math.max(0, 1 - Math.sqrt((u - cx) * (u - cx) + (v - cy) * (v - cy) * 1.32) / (R * 0.85)) - (v - cy) / (R * 6));
          for (const d of [-0.18, 0, 0.18]) line(cx + Math.cos(q + d) * R * 0.3, cy + Math.sin(q + d) * R * 0.24, cx + Math.cos(q + d * 1.6) * R * (d ? 0.66 : 0.8), cy + Math.sin(q + d * 1.6) * R * (d ? 0.52 : 0.64), vein, true, 1);
        }, 2);
      }
      part(() => { ell(cx, cy, R * 0.29, R * 0.25, [0, 0.45]); }, 1);
      for (let i = 0; i < 12; i++) {
        const q = i * TAU / 12 + tilt, d = i % 2 ? 0.34 : 0.42;
        const X = cx + Math.cos(q) * R * d, Y = cy + Math.sin(q) * R * d * 0.85;
        line(cx + Math.cos(q) * R * 0.25, cy + Math.sin(q) * R * 0.22, X, Y, 0, false, 1);
        part(() => { ell(X, Y, 0.7, 0.7, 0); }, vein > 0.5 ? 1 : 0);
      }
      ell(cx - R * 0.08, cy - R * 0.1, 1, 0.8, 1);
    }
    bloom(A, 17, 0.05, 0.62, s1 * 0.05, 0.95);
    bloom(B, 13.5, 0.75, 1.1, s2 * 0.06 + 0.4, 0.2);
    const t = f / N;
    const x = 37 + t * 20 + Math.sin(a * 2) * 3, y = 14 + t * 38;
    const q = a * 2;
    if (t < 0.92) part(() => { seg(x - Math.cos(q) * 2.5, y - Math.sin(q) * 2, x + Math.cos(q) * 2.5, y + Math.sin(q) * 2, 2.4, 1.2, [0.25, 0.7]); });
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return anemone_bloom_mono;
}
]);
