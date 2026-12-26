window.pixelBatch("5351-mono",[
function(){
const papel_picado_mono = (() => {
  // 切り抜き紙の万国旗風飾り 1bit 12fps 48コマ
  const S = 156, K = 2.07, CX = 34.5, CY = 33, TAU = Math.PI * 2;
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

  function flower(u, v) {
    const x = u - 8.5, y = v - 17, r = Math.hypot(x, y);
    if (r < 1.3) return true;
    if (r > 2.7 && r < 3.6 + 3.3 * Math.abs(Math.cos(Math.atan2(y, x) * 3))) return true;
    return false;
  }
  function bird(u, v) {
    const x = u - 8.5, y = v - 17;
    if (((x + 0.5) / 5) ** 2 + ((y - 1.5) / 3.2) ** 2 < 1) return !(Math.hypot(x, y - 1.2) < 1.1);
    if (Math.hypot(x - 3.6, y + 2) < 2.6) return Math.hypot(x - 4.2, y + 2.4) > 0.8;
    return inPoly([[5.6, -2.8], [8, -1.6], [5.6, -0.8]], x, y) || inPoly([[-3, 0], [-6, -7], [2, -0.5]], x, y) ||
      inPoly([[-4, 2], [-8, -1], [-8, 4.5]], x, y) || (Math.abs(x + 0.5) > 0.8 && Math.abs(x + 0.5) < 1.9 && y > 4 && y < 7);
  }
  // 模様は起動時に0.25刻みの表へ焼き込む
  function bake(fn) {
    const m = new Uint8Array(68 * 144);
    for (let j = 0; j < 144; j++) for (let i = 0; i < 68; i++) m[j * 68 + i] = fn(i / 4, j / 4) ? 1 : 0;
    return (u, v) => u >= 0 && u < 17 && v >= 0 && v < 36 ? m[(v * 4 | 0) * 68 + (u * 4 | 0)] === 1 : false;
  }
  const FLOWER = bake(flower), BIRD = bake(bird);
  function flag(x0, y0, pat, paper, ink, phase, f) {
    const t = f * TAU / 48;
    const sway = 3 * Math.sin(t * 2 - phase);
    const WW = 17, H = 36;
    part(() => {
      area(x0 - 5, y0, x0 + WW + 5, y0 + H, (x, y) => {
        const v = y - y0, q = v / H;
        if (v < 0 || v > H) return null;
        const u = x - x0 - (sway * q * q * 1.2 + Math.sin(v / 6 - t * 3 + phase) * q);
        if (u < 0 || u >= WW) return null;
        const sc = v - (H - 3.6);
        if (sc > 0 && Math.hypot((u % 5.67) - 2.83, sc) > 3.3) return null;
        const hole = pat(u, v);
        if (hole) return Math.sin(t * 3 - (u + v) / 4 - phase) > 0.3 ? W : 0.93;
        if (pat(u + 0.6, v) || pat(u - 0.6, v) || pat(u, v + 0.6) || pat(u, v - 0.6)) return B;
        if (v < 2.6) return v > 1.8 ? B : W;
        if (v > 4.5 && v < 6.7) { const a = (u % 3.4) - 1.7, b = v - 5.6; if (a * a + b * b < 1.1) return W; }
        if (v > 27.9 && v < 30.1) { const a = ((u + 1.4) % 3.4) - 1.7, b = v - 29; if (a * a + b * b < 1.1) return W; }
        const fold = Math.sin(u / 3.2 + v / 9 - t * 2 + phase);
        return clamp(paper + (fold > 0.45 ? ink : fold < -0.5 ? -ink : 0));
      });
    });
  }
  function scene(f) {
    const sag = x => 11 + 5 * Math.sin((x - 4) / 62 * Math.PI);
    part(() => { for (let x = 5; x < 64; x += 3) line(x, sag(x), x + 3, sag(x + 3), W, 3); for (let x = 6; x < 64; x += 2.4) dot(x, sag(x), B, 2); }, 2);
    flag(6, sag(14) + 1, FLOWER, 0.28, 0.14, 0, f);
    flag(26, sag(34) + 1, BIRD, 0.8, 0.18, 1.6, f);
    flag(46, sag(54) + 1, FLOWER, 0.52, 0.16, 3.2, f);
    part(() => ell(5, sag(5), 2.4, 2.4, [0.3, 1]));
    part(() => ell(64, sag(64), 2.4, 2.4, [0.3, 1]));
    const k = Math.floor(f / 4) % 6;
    const pts = [[14, 30], [57, 24], [35, 40], [20, 44], [58, 44], [30, 24]];
    if (f % 4 < 3) spark(pts[k][0], pts[k][1], f % 4 === 1 ? 3 : 2);
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return papel_picado_mono;
},
function(){
const moai_statue_mono = (() => {
  // 海を見つめるモアイ像 1bit 12fps 48コマ
  const S = 156, K = 2.07, CX = 35, CY = 35, TAU = Math.PI * 2;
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
    const cloud = -18 + f * 2.2;
    const stone = k => (x, y, X, Y) => {
      const a = (x - cloud) / 11, b = (y - 26 - 0.3 * (x - 34)) / 30, d = a * a + b * b;
      let v = k;
      if (d < 1) v -= 0.3; else if (d < 1.44) v -= 0.14;
      const n = noise(X >> 1, Y >> 1);
      if (n < 0.07) v -= 0.3; else if (n > 0.94) v += 0.25;
      return clamp(v);
    };
    part(() => {
      poly([[14, 59], [18, 47], [24, 44], [47, 47], [53, 54], [55, 62], [13, 62]], (x, y, X, Y) => stone(x < 22 ? 0.82 : x > 44 ? 0.32 : 0.56)(x, y, X, Y));
      path([[20, 50], [26, 48], [31, 52]], B, 2); path([[42, 50], [46, 54], [45, 60]], B, 2);
    });
    part(() => {
      poly([[22, 8], [27, 5], [45, 5], [50, 9], [52, 19], [47, 21], [48, 30], [46, 40], [49, 44], [46, 46], [49, 49], [45, 52], [45, 56], [38, 58], [26, 54], [21, 40], [20, 20]],
        (x, y, X, Y) => stone(x < 25 ? 0.86 : x < 36 ? 0.62 : x < 43 ? 0.8 : 0.52)(x, y, X, Y));
      poly([[24, 6], [46, 6], [49, 10], [23, 10]], stone(0.88));
      line(23, 10.5, 49, 10.5, B, 2);
      poly([[29, 16.4], [52, 16.4], [52.5, 20], [30, 20]], stone(0.95));
      line(29, 16.2, 52, 16.2, B, 2);
      poly([[30, 20], [47, 20], [47, 29], [43, 30], [33, 27]], (x, y) => y < 23 ? B : 0.16);
      poly([[43, 21], [47, 21], [52, 36], [55, 39], [53, 41], [45, 40], [43, 37]], stone(0.78));
      path([[43, 21], [43, 37], [45, 40], [53, 41], [55, 39], [47, 22]], B, 2);
      line(44.6, 23, 44.6, 37, W, 2);
      poly([[45, 40.5], [52, 41.2], [45, 43]], B);
      line(38, 45, 49, 45, B, 3); line(37, 42.8, 47, 42.4, W, 2); line(39, 47.6, 48, 47.6, W, 2);
      line(39, 49.6, 46, 49.6, B, 2); line(38, 53.4, 45, 53.4, B, 2);
      line(29, 33, 36, 42, B, 2); line(36, 42, 37, 44, B, 2);
      line(22.5, 10, 24, 6.6, W, 2);
    });
    part(() => {
      poly([[25, 18], [29, 19], [30, 41], [27, 45], [23, 42], [22, 21]], stone(0.8));
      path([[25, 22], [26, 38], [28, 39]], B, 2);
      line(23.6, 22, 24.6, 39, W, 2);
      ell(26.5, 41.5, 1.6, 2.2, [0.2, 0.7]);
    });
    part(() => {
      ell(39, 24, 4.6, 2.9, W);
      ell(40, 24, 1.9, 2.3, B);
      dot(39.4, 23, W, 2);
    }, 2);
    const blink = f % 24;
    if (blink < 6) spark(38, 23, blink < 2 || blink > 3 ? 2 : 4.5);
    part(() => {
      poly([[5, 60], [13, 58], [24, 59], [40, 58], [57, 59], [65, 61], [62, 65.5], [8, 65.5]], (x, y, X, Y) => y < 60.6 ? 0.85 : y > 63.4 ? 0.12 : noise(X >> 1, Y >> 1) > 0.7 ? 0.8 : 0.34);
    });
    part(() => {
      for (let i = 0; i < 9; i++) {
        const x = 8 + i * 7 + (i % 2);
        const lean = Math.sin(t * 2 - i * 0.7) * 1.4;
        cap(x, 61.5, x - 2.4 + lean, 57, 1, 0.3, 0.9);
        cap(x + 1, 61.5, x + 1 + lean, 54.5 + (i % 3), 1.1, 0.3, W);
        cap(x + 2, 61.5, x + 4.4 + lean, 58, 1, 0.3, 0.7);
      }
    });
    dot(12, 62.6, W, 3); dot(52, 63.4, W, 3); dot(33, 62.4, W, 3);
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return moai_statue_mono;
},
function(){
const terracotta_warrior_mono = (() => {
  // 兵士の陶像 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 35, CY = 34.5, TAU = Math.PI * 2;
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
    const by = Math.sin(t * 2) > 0.5 ? 0.6 : 0;
    const lit16 = Math.floor(f / 2) % 24;
    const clay = k => (x, y, X, Y) => {
      const n = noise(X, Y);
      return clamp(k + (n < 0.06 ? -0.35 : n > 0.95 ? 0.2 : 0));
    };
    const vol = (x0, x1) => (x, y, X, Y) => clay(0.9 - 0.65 * clamp((x - x0) / (x1 - x0)))(x, y, X, Y);
    part(() => {
      poly([[26, 49], [33, 49], [32, 59.5], [26, 59.5]], vol(25, 34));
      poly([[37, 49], [44, 49], [44, 59.5], [38, 59.5]], vol(36, 45));
      for (const y of [53, 56]) { line(26, y, 32, y, B, 2); line(38, y, 44, y, B, 2); }
    });
    part(() => poly([[24, 59], [32, 59], [33, 64.5], [20, 64.5], [21, 61]], (x, y) => y < 61 ? 0.8 : y > 63 ? 0.18 : 0.45));
    part(() => poly([[38, 59], [46, 59], [49, 61], [50, 64.5], [37, 64.5]], (x, y) => y < 61 ? 0.8 : y > 63 ? 0.18 : 0.45));
    part(() => {
      poly([[24, 41], [46, 41], [49.5, 52.5], [20.5, 52.5]], vol(20, 50));
      for (let i = 0; i < 4; i++) line(27 + i * 5.4, 46, 25.5 + i * 6.4, 52, B, 2);
      line(22, 49.6, 48, 49.6, B, 2); line(22, 50.8, 48, 50.8, W, 2);
    });
    part(() => {
      poly([[23, 25 + by], [31, 22 + by], [39, 22 + by], [47, 25 + by], [45, 45], [39, 47], [31, 47], [25, 45]], 0.14);
      let i = 0;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++, i++) {
          const x = 25.4 + col * 5, y = 26 + row * 4.8 + by;
          const on = i === lit16 % 16;
          rect(x, y, 4.2, 4, (a, b) => on ? W : b < y + 1 ? 0.95 : clamp((col < 2 ? 0.72 : 0.48) - (b - y) * 0.07));
          dot(x + 2.1, y + 2.4, B, on ? 3 : 2);
        }
      }
      line(25, 45.6, 45, 45.6, B, 3); line(26, 46.8, 44, 46.8, 0.6, 2);
    });
    part(() => { cap(21, 30 + by, 17, 40, 4, 3.5, [0.2, 0.85]); cap(17, 40, 22, 46, 3.5, 2.8, [0.2, 0.85]); line(16, 38, 19.5, 41.5, B, 2); });
    part(() => { cap(49, 30 + by, 53, 40, 4, 3.5, [0.12, 0.7]); cap(53, 40, 52, 46, 3.5, 2.8, [0.12, 0.7]); line(54, 38, 50.5, 41.5, B, 2); });
    for (const [hx, hy] of [[23, 47.5], [52, 49]]) part(() => { ell(hx, hy, 3.1, 3.1, [0.45, 1]); line(hx - 1.5, hy, hx + 1.5, hy, B, 2); line(hx - 1, hy + 1.5, hx + 1.5, hy + 1.5, B, 1); });
    for (const [x0, s] of [[17, 0], [43, 1]]) {
      part(() => {
        poly([[x0 + 1, 24 + by], [x0 + 9, 24 + by], [x0 + 11 - s, 33.5 + by], [x0 - 1 + s, 33.5 + by]], (x, y) => (y - by) % 3 < 0.7 ? B : ((x - x0) % 4 < 0.6 ? B : s ? 0.55 : 0.82));
        line(x0 + 1.6, 24.6 + by, x0 + 8.4, 24.6 + by, W, 2);
        if (lit16 >= 16 && lit16 % 2 === s) rect(x0 + 3, 27.5 + by, 3.5, 2.4, W);
      });
    }
    part(() => { rect(31, 19.5 + by, 8, 4.5, 0.4); line(31, 23 + by, 39, 23 + by, B, 2); });
    part(() => {
      ell(35, 14 + by, 8.3, 8.8, [0.55, 1]);
      ell(27, 15 + by, 1.6, 2.6, 0.75);
      ell(43, 15 + by, 1.6, 2.6, 0.45);
    });
    part(() => {
      poly([[26.5, 13 + by], [26.5, 9 + by], [31, 5.5 + by], [39, 5.5 + by], [43.5, 9 + by], [43.5, 13 + by], [40, 10 + by], [30, 10 + by]], (x, y) => (x + 100) % 2.4 < 0.8 ? 0.75 : 0.08);
    }, 1);
    part(() => {
      ell(40, 5 + by, 4.2, 3.2, (x, y) => (x + y * 0.5 + 100) % 2.4 < 0.7 ? 0.8 : 0.1);
      line(36, 7.4 + by, 44, 7.4 + by, W, 2);
    });
    const y = by;
    line(29.6, 12 + y, 33.4, 11.6 + y, B, 2); line(36.6, 11.6 + y, 40.4, 12 + y, B, 2);
    ell(32, 14.8 + y, 1.3, 1.4, B); ell(38.6, 14.8 + y, 1.3, 1.4, B);
    dot(31.6, 14.4 + y, W, 1); dot(38.2, 14.4 + y, W, 1);
    line(35.3, 14 + y, 35.6, 17.2 + y, B, 1); line(34, 17.6 + y, 36, 17.6 + y, B, 2);
    path([[31, 19.6 + y], [33, 18.6 + y], [35, 19 + y], [37, 18.6 + y], [39, 19.6 + y]], B, 2);
    line(33.5, 20.8 + y, 36.5, 20.8 + y, B, 1);
    for (let i = 0; i < 14; i++) {
      const p = ((f + i * 11) % 24) / 24;
      const side = i % 2 ? 1 : -1;
      const x = 35 + side * (15 + (i % 4) * 2 + p * 9), yy = 64 - p * (6 + (i % 5) * 2);
      const r = p < 0.55 ? 1.5 : 0.8;
      part(() => ell(x, yy, r, r, p < 0.55 ? W : 0.6), 1);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return terracotta_warrior_mono;
},
function(){
const xmas_stocking_mono = (() => {
  // 暖炉の贈り物靴下 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 35, CY = 34.5, TAU = Math.PI * 2;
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
    const by = Math.round(2.5 * Math.sin(t * 2) - 0.5);
    const tilt = Math.sin(t * 2 - 1);
    part(() => {
      const cx = 44 + tilt;
      const pts = [[cx, 30], [cx, 11], [cx + 1, 8], [cx + 4, 6], [cx + 8, 6], [cx + 11, 9], [cx + 11, 14]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        cap(a[0], a[1], b[0], b[1], 2.8, 2.8, (x, y) => ((x + y + 200) % 5.6) < 2.6 ? B : W);
      }
    });
    part(() => { ell(22, 11 + by, 4.6, 4.6, [0.3, 0.8]); ell(22, 11 + by, 2.1, 2.1, 0.92); });
    part(() => { ell(39, 11 + by, 4.6, 4.6, [0.3, 0.8]); ell(39, 11 + by, 2.1, 2.1, 0.8); });
    part(() => {
      ell(30.5, 20 + by, 11, 10, [0.34, 0.88]);
      ell(30.5, 24 + by, 5.8, 4.2, [0.85, 1]);
      ell(30.5, 22 + by, 2.3, 1.6, B); dot(29.6, 21.4 + by, W, 1);
      line(30.5, 23.4 + by, 30.5, 25 + by, B, 1);
      path([[28, 25.6 + by], [30.5, 25.2 + by], [33, 25.6 + by]], B, 2);
      const blink = f % 24 >= 20 && f % 24 < 22;
      for (const ex of [25.2, 36]) {
        if (blink) line(ex - 1.5, 19 + by, ex + 1.5, 19 + by, B, 2);
        else { ell(ex, 19 + by, 1.6, 2.1, B); dot(ex - 0.5, 18.2 + by, W, 2); }
      }
      for (const ex of [23, 38]) { line(ex - 1, 24 + by, ex, 22.6 + by, B, 1); line(ex + 0.4, 24 + by, ex + 1.4, 22.6 + by, B, 1); }
    });
    const leg = [[21, 30], [50, 30], [49, 47], [48, 57], [43, 63], [34, 65], [18, 65], [11, 62], [9, 57], [11, 52], [17, 49], [23, 47], [22, 39]];
    part(() => {
      poly(leg, (x, y, X, Y) => {
        let v = 0.4 - (x - 30) / 80 - (y - 50) / 110;
        if ((X + Y * 2) % 6 === 0) v += 0.22;
        return clamp(v);
      });
      path([[24, 40], [25, 46], [19, 51], [13, 54]], W, 1);
      poly([[11, 55], [16, 52], [20, 56], [20, 65.5], [13, 63], [9, 58]], (x, y, X, Y) => (X + Y) % 4 === 0 ? B : 0.8);
      poly([[50, 49], [42, 50], [39, 55], [41, 63.5], [46, 61], [49, 55]], (x, y, X, Y) => (X - Y + 400) % 4 === 0 ? B : 0.74);
      for (let y = 56; y < 64; y += 2.4) line(19.4, y, 21.8, y, W, 2);
      for (let i = 0; i < 4; i++) line(38.6 + i * 0.6, 55.4 + i * 2.2, 40.8 + i * 0.6, 54.8 + i * 2.2, W, 2);
    });
    const flake = (x, y, on) => {
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), r = on ? 4.4 : 3.6;
        line(x, y, x + c * r, y + s * r, W, on ? 3 : 2);
        line(x + c * 2.2, y + s * 2.2, x + Math.cos(a + 0.6) * 3.8, y + Math.sin(a + 0.6) * 3.8, W, 1);
      }
    };
    const s = Math.floor(f / 8) % 3;
    flake(34, 45, s === 0);
    flake(29, 57, s === 1);
    flake(43, 42, s === 2);
    for (const [x, y] of [[27, 39], [44, 52], [36, 55], [27, 49]]) dot(x, y, W, 3);
    part(() => {
      for (let x = 21; x <= 50; x += 4.1) { ell(x, 30, 3.1, 3.1, [0.75, 1.1]); ell(x, 37, 3.1, 2.8, [0.62, 1.1]); }
      rect(19, 30, 33, 7.4, (x, y, X, Y) => noise(X >> 1, Y >> 1) > 0.9 ? 0.6 : 0.96);
    });
    for (const x of [25, 35.5, 46]) {
      part(() => {
        poly([[x - 4, 32.4], [x - 0.5, 33.4], [x - 2.6, 35.6]], 0.25);
        poly([[x + 4, 32.4], [x + 0.5, 33.4], [x + 2.6, 35.6]], 0.25);
        ell(x, 34, 1.4, 1.4, B); dot(x - 0.4, 33.6, W, 1);
      }, 1);
    }
    part(() => { cap(49, 29, 55, 27, 1.2, 1.2, 0.85); cap(55, 27, 55, 35, 1.2, 1.2, 0.6); }, 2);
    part(() => { ell(20, 27 + by, 3.1, 2.7, [0.5, 1]); line(19, 27.6 + by, 19, 29.4 + by, B, 1); line(21, 27.6 + by, 21, 29.4 + by, B, 1); });
    part(() => { ell(42, 27.6 + by, 3.1, 2.7, [0.5, 1]); line(41, 28.2 + by, 41, 30 + by, B, 1); line(43, 28.2 + by, 43, 30 + by, B, 1); });
    const sp = [[12, 16], [60, 42], [10, 36], [62, 23]];
    const k = Math.floor(f / 6) % 4;
    if (f % 6 < 4) spark(sp[k][0], sp[k][1], f % 6 === 1 || f % 6 === 2 ? 3.4 : 1.4);
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return xmas_stocking_mono;
},
function(){
const sarangi_mono = (() => {
  // 弓弾きサーランギ 1bit 12fps 48コマ
  const S = 156, K = 2.12, CX = 35, CY = 35.5, TAU = Math.PI * 2;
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
    const bow = Math.round(6 * Math.sin(t * 2));
    const moving = Math.abs(Math.cos(t * 2)) > 0.3;
    const wood = k => (x, y, X, Y) => {
      const grain = Math.sin(x * 1.5 + Math.sin(y * 0.22) * 3);
      return clamp(k - (x - 17) / 90 + (grain > 0.82 ? -0.3 : 0));
    };
    part(() => {
      poly([[28, 5], [40, 5], [42, 8], [42, 24], [26, 24], [26, 8]], wood(0.72));
      rect(30, 9, 8, 12, 0.12);
      line(29, 6.4, 39, 6.4, W, 2);
    });
    for (let i = 0; i < 4; i++) {
      const y = 8.4 + i * 4;
      part(() => { cap(26, y, 22, y, 0.8, 0.8, 0.5); ell(21, y, 2.4, 1.7, [0.5, 1.1]); });
      part(() => { cap(42, y + 2, 46, y + 2, 0.8, 0.8, 0.35); ell(47, y + 2, 2.4, 1.7, [0.4, 1.05]); });
    }
    part(() => {
      poly([[22, 22], [47, 22], [50, 27], [50, 33], [45, 38], [45, 43], [52, 48], [52, 62], [49, 65], [20, 65], [17, 62], [17, 48], [24, 43], [24, 38], [19, 33], [19, 27]], wood(0.66));
      path([[20.5, 27.5], [23, 23.8], [30, 23.6]], W, 2);
      path([[19, 60], [19, 49], [25, 44]], W, 2);
      poly([[30, 24], [39, 24], [38, 44], [31, 44]], (x) => x < 33 ? 0.14 : B);
      for (let y = 26; y < 43; y += 3) { dot(31.6, y, W, 2); dot(37.4, y + 1, W, 2); }
    });
    part(() => {
      poly([[22, 47], [47, 47], [48, 61.4], [21, 61.4]], (x, y) => clamp(1.12 - (x - 22) / 60 - (y - 47) / 70));
      rect(21, 45.4, 28, 2.4, 0.3);
      for (let x = 23; x < 48; x += 4) dot(x, 46.4, W, 2);
    });
    part(() => { rect(28, 55, 13, 3, W); rect(30, 58, 2, 2.4, 0.4); rect(37, 58, 2, 2.4, 0.4); }, 1);
    const amp = moving ? 1 : 0;
    [31.4, 34.5, 37.6].forEach((x, i) => {
      const phase = (f + i) % 2 ? 1 : -1;
      let prev = null;
      for (let y = 9; y <= 62; y += 2) {
        const env = y > 24 && y < 55 ? Math.sin((y - 24) / 31 * Math.PI) : 0;
        const p = [x + env * amp * phase * 1.1, y];
        if (prev) { line(prev[0] + 0.55, prev[1], p[0] + 0.55, p[1], B, 1); line(prev[0], prev[1], p[0], p[1], W, 1); }
        prev = p;
      }
    });
    for (let y = 27; y < 55; y += 2) { dot(29, y, 0.8, 1); dot(40.4, y, 0.8, 1); }
    part(() => {
      for (let i = 0; i < 46; i++) {
        const q = i / 46, x = 11 + bow + i, y = 56 - q * 14;
        const q2 = (i + 1) / 46, y2 = 56 - q2 * 14;
        line(x, y - 1.4 - Math.sin(q * Math.PI) * 6, x + 1, y2 - 1.4 - Math.sin(q2 * Math.PI) * 6, q < 0.5 ? 0.65 : 0.4, 4);
        line(x, y + 2, x + 1, y2 + 2, i % 5 === 0 ? 0.7 : W, 3);
      }
      rect(9 + bow, 53.6, 4.4, 5.4, 0.85);
      rect(55.6 + bow, 40, 4.4, 5.4, 0.15);
      dot(57.8 + bow, 42, W, 3);
    }, 2);
    if (moving) {
      const k = f % 8;
      note(10, 34 - k);
      note(56, 27 - (k + 4) % 8);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sarangi_mono;
},
function(){
const claves_mono = (() => {
  // 拍子を刻むクラベス 1bit 12fps 48コマ
  const S = 156, K = 2.08, CX = 35, CY = 35, TAU = Math.PI * 2;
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

  function stick(x0, y0, x1, y1) {
    part(() => {
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
      cap(x0, y0, x1, y1, 3.7, 3.7, [0.05, 0.66]);
      let nx = -dy / len, ny = dx / len;
      if (ny > 0) { nx = -nx; ny = -ny; }
      line(x0 + nx * 1.7, y0 + ny * 1.7, x0 + dx * 0.55 + nx * 1.7, y0 + dy * 0.55 + ny * 1.7, W, 2);
      line(x0 + dx * 0.66 + nx * 1.7, y0 + dy * 0.66 + ny * 1.7, x0 + dx * 0.76 + nx * 1.7, y0 + dy * 0.76 + ny * 1.7, W, 2);
      line(x0 + dx * 0.3 - nx, y0 + dy * 0.3 - ny, x0 + dx * 0.8 - nx, y0 + dy * 0.8 - ny, B, 1);
      ell(x1, y1, 2.8, 2.8, [0.55, 1]);
      ell(x1, y1, 1.6, 1.6, B);
      ell(x1, y1, 0.8, 0.8, 0.7);
    });
  }
  function hand(x, y, s, cloth) {
    part(() => { cap(x - s * 4, y + 4, x - s * 6, y + 7, 4.8, 5, cloth); });
    part(() => {
      cap(x - s * 5, y + 5, x - s * 1, y + 1, 4.5, 5, [0.55, 1.05]);
      ell(x, y, 5.6, 5.1, [0.62, 1.1]);
    });
    for (let i = 0; i < 3; i++) part(() => { cap(x + s * (i * 2.6 - 3), y + i * 1.2 - 1, x + s * (i * 2.6 - 1), y + i * 1.2 + 4, 1.7, 1.7, [0.65, 1.15]); }, 1);
    part(() => { cap(x - s * 3, y - 4, x + s * 3, y - 3, 2, 1.8, [0.65, 1.15]); }, 1);
  }
  function scene(f) {
    const k = f % 24;
    const lift = [0, 0, 1, 2, 4, 6, 8, 9, 10, 11, 11, 11, 11, 11, 11, 10, 10, 10, 11, 12, 11, 8, 4, 1][k];
    stick(17 - lift * 0.3, 52 + lift * 0.3, 48 - lift * 0.3, 25 + lift * 0.3);
    stick(53 + lift * 0.3, 52 - lift, 22 + lift * 0.3, 25 - lift);
    hand(20 - lift * 0.3, 50 + lift * 0.3, 1, (x, y, t, X, Y) => (X + Y) % 5 < 2 ? 0.75 : 0.12);
    hand(50 + lift * 0.3, 50 - lift, -1, (x, y, t, X, Y) => X % 4 === 0 && Y % 4 === 0 ? B : 0.78);
    if (k < 6) {
      const r = 5 + k * 2.4, cx = 35, cy = 36;
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * 0.85;
        const x = cx + Math.cos(a) * r * 1.6, y = cy - 6 + Math.sin(a) * r * 1.25;
        const s = k < 4 ? 4.2 : 2.8;
        part(() => {
          const p = [];
          for (let j = 0; j < 10; j++) {
            const b = -Math.PI / 2 + j * TAU / 10, rr = j % 2 ? s * 0.45 : s;
            p.push([x + Math.cos(b) * rr, y + Math.sin(b) * rr]);
          }
          poly(p, i % 2 ? W : 0.7);
        }, 2);
      }
      if (k < 3) spark(cx, cy, 6 - k);
    } else {
      const q = (f % 12) / 12;
      spark(12, 21 - q * 4, 1.6);
      spark(60, 27 - q * 4, 1.6);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return claves_mono;
},
function(){
const ocean_drum_mono = (() => {
  // 波音のオーシャンドラム 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 35, CY = 35, TAU = Math.PI * 2;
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

  // 胴と枠は傾き0で一度だけ描き、毎コマは列ごとに上下へずらす
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  part(() => {
    area(3, 26, 67, 62, (x, y) => {
      const side = inEll(x, y, 35, 40, 31, 21) || (y >= 31 && y <= 40 && x >= 4 && x <= 66);
      if (!side || inEll(x, y, 35, 31, 31, 21)) return null;
      if (x % 12 < 0.7) return B;
      return clamp(0.72 - (x - 4) / 100 + (Math.sin(y * 2.4 + Math.sin(x / 5) * 2) > 0.85 ? -0.28 : 0));
    });
    for (let x = 10; x < 66; x += 9) {
      const y = 31 + 21 * Math.sqrt(1 - ((x - 35) / 31) ** 2) + 5;
      ell(x + 1, y, 1.5, 1.5, W); dot(x + 1.4, y + 0.4, B, 2);
    }
  });
  part(() => {
    area(3, 9, 67, 53, (x, y) => {
      if (!inEll(x, y, 35, 31, 31, 21)) return null;
      if (!inEll(x, y, 35, 31, 26.5, 17)) {
        if (inEll(x, y, 35, 31, 27.7, 18.2) || !inEll(x, y, 35, 31, 30, 20.2)) return y < 31 ? W : 0.7;
        return clamp(0.55 - (x - 35) / 90 - (y - 31) / 55);
      }
      return B;
    });
  });
  const drum = base.slice();
  function scene(f) {
    const t = f * TAU / 48;
    const tilt = 5 * Math.sin(t);
    const sh = x => tilt * (x - 35) / 31;
    for (let X = 1; X < S - 1; X++) {
      const x = (X + 0.5 - 78) / K + CX, off = sh(x), dy = Math.round(off * K);
      for (let Y = 1; Y < S - 1; Y++) {
        const src = Y - dy;
        if (src > 0 && src < S && drum[src * S + X]) base[Y * S + X] = drum[src * S + X];
      }
      // 透明な皮と水面
      const q = 1 - ((x - 35) / 25.5) ** 2;
      if (q <= 0) continue;
      const half = 16 * Math.sqrt(q), level = 34 + 2 * Math.sin(x / 6 + t * 2);
      const Y1 = Math.floor(DY(31 + half + off) - 0.5);
      for (let Y = Math.ceil(DY(31 - half + off) - 0.5); Y <= Y1; Y++) {
        const y = (Y + 0.5 - 78) / K + CY, yy = y - off;
        const wave = Math.sin(x / 4 + yy / 2.5 - t * 2);
        set(X, Y, yy > level ? (yy < level + 1.2 ? B : wave > 0.6 ? 0.82 : 0.56) : wave > 0.85 ? W : 0.94);
      }
    }
    const slosh = -Math.sin(t);
    for (let i = 0; i < 40; i++) {
      const a = (i * 2.39996) % TAU, r = Math.sqrt((i + 0.5) / 40);
      const qx = Math.cos(a) * r, qy = Math.sin(a) * r;
      const x = 35 + slosh * 8 + qx * (19 - 4 * Math.abs(slosh)) + Math.sin(t * 3 + i) * 0.6;
      const crest = Math.sin(x / 5 - t * 3) * 2.2 * Math.abs(Math.cos(t));
      let y = 34 + qy * 11 + crest - (qx * slosh) * 2;
      const nx = (x - 35) / 24, ny = (y - 31) / 14.5, d = Math.sqrt(nx * nx + ny * ny);
      if (d > 1) y = 31 + ny / d * 14.5;
      const yy = y + sh(x);
      part(() => ell(x, yy, 1.35, 1.35, i % 3 ? [0.05, 0.55] : B), 1);
      dot(x - 0.45, yy - 0.45, W, 1);
    }
    for (let i = 0; i < 9; i++) {
      dot(16 + i, 24 - i * 0.55 + sh(16 + i), W, 2);
      if (i < 5) dot(19 + i, 27 - i * 0.55 + sh(19 + i), W, 2);
    }
    const dir = Math.cos(t) > 0 ? -1 : 1;
    if (Math.abs(Math.cos(t)) > 0.55) {
      for (let k = 0; k < 2; k++) {
        const x = 35 + dir * (20 + k * 5);
        path([[x - 3, 8.5 + k * 2], [x, 6.5 + k * 3], [x + 3, 8.5 + k * 2]], B, 3);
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
return ocean_drum_mono;
},
function(){
const reed_organ_mono = (() => {
  // 足踏みオルガン 1bit 12fps 48コマ
  const S = 156, K = 2.07, CX = 35.5, CY = 36, TAU = Math.PI * 2;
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
    const wood = (x0, w, k = 0.7) => (x, y) => clamp(k - (x - x0) / w * 0.3 + (Math.sin(y * 2.6 + Math.sin(x / 6) * 2.4) > 0.86 ? -0.3 : 0));
    const beat = Math.floor(f / 6) % 8;
    const left = Math.floor(f / 6) % 2 === 0;
    part(() => {
      poly([[14, 13], [18, 9], [28, 8], [35, 4.6], [42, 8], [52, 9], [56, 13]], wood(14, 42, 0.62));
      rect(10, 13, 51, 3, (x, y) => y < 14 ? W : 0.45);
      rect(30, 8, 11, 3, 0.1);
      dot(35.5, 9.5, W, 3); dot(32.5, 9.5, W, 2); dot(38.5, 9.5, W, 2);
    });
    part(() => {
      rect(11, 16.6, 49, 11.4, wood(11, 49, 0.5));
      for (let i = 0; i < 6; i++) {
        const x = 16 + i * 8;
        const pulled = (i + beat) % 5 === 0;
        ell(x, 22, 3.4, 3.4, B);
        ell(x, 22 + (pulled ? 0.8 : 0), 2.6, 2.6, [0.65, 1.15]);
        ell(x, 22 + (pulled ? 0.8 : 0), pulled ? 1.2 : 0.7, pulled ? 1.2 : 0.7, B);
      }
    });
    const down = [[1, 4], [2, 6], [0, 5], [3, 7], [1, 6], [4, 8], [2, 5], [0, 4]][beat];
    part(() => {
      rect(6, 29, 59, 10, 0.1);
      for (let i = 0; i < 11; i++) {
        const x = 8 + i * 5, d = down.includes(i);
        rect(x, 30 + (d ? 1 : 0), 4.4, 8, (a, b) => d ? 0.6 : b > 36 ? 0.8 : W);
        line(x + 4.6, 30, x + 4.6, 38.5, B, 1);
      }
      for (let i = 0; i < 10; i++) {
        if (i % 7 === 2 || i % 7 === 6) continue;
        rect(11.2 + i * 5, 29.6, 3, 5.2, B);
        line(11.9 + i * 5, 30.2, 11.9 + i * 5, 33.4, W, 1);
      }
      rect(4.6, 29, 2.4, 11, 0.7); rect(64, 29, 2.4, 11, 0.3);
    });
    part(() => {
      rect(7, 40, 57, 3, (x, y) => y < 41 ? W : 0.42);
      rect(10, 43, 51, 19, wood(10, 51, 0.6));
      rect(8, 62, 8, 4, wood(8, 8, 0.3)); rect(55, 62, 8, 4, wood(55, 8, 0.25));
    });
    part(() => {
      for (const x0 of [15, 39]) {
        rect(x0, 45, 17, 10, (x, y, X, Y) => (X + Y) % 7 === 0 || (X - Y + 700) % 7 === 0 ? W : 0.08);
        rect(x0, 45, 17, 1.2, W);
      }
    });
    [[21, left], [39, !left]].forEach(([x, on]) => {
      const d = on ? 3 : 0;
      part(() => {
        poly([[x + 1, 57 + d], [x + 11, 57 + d], [x + 13, 65.5 + d / 3], [x - 1, 65.5 + d / 3]], (xx, y) => y < 59 + d ? W : (xx + 100) % 2.6 < 0.8 ? B : on ? 0.4 : 0.65);
      });
    });
    const k = f % 24;
    note(8 - Math.sin(k / 4), 15 - k * 0.35);
    note(60 + Math.sin(k / 4), 15 - ((k + 12) % 24) * 0.35);
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return reed_organ_mono;
},
function(){
const transform_robot_mono = (() => {
  // 変形する車ロボ玩具 1bit 12fps 48コマ
  const S = 156, K = 2.1, CX = 36, CY = 35.5, TAU = Math.PI * 2;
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
    let p = 1;
    if (f >= 18 && f < 26) p = 1 - (f - 17) / 8;
    else if (f >= 26 && f < 38) p = 0;
    else if (f >= 38) p = (f - 37) / 11;
    p = Math.round(p * 6) / 6;
    const L = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * p));
    const moving = p > 0 && p < 1;
    const BLUE = 0.36, RED = 0.14, SIL = 0.82;
    const block = (r, v, deco) => part(() => {
      const [x, y, w, h] = r;
      rect(x, y, w, h, (i, j) => {
        if (j < y + 1 || i < x + 1) return clamp(v + 0.55);
        if (j > y + h - 1.6 || i > x + w - 1.6) return clamp(v - 0.3);
        return j < y + h / 2 ? clamp(v + 0.1) : v;
      });
      if (deco) deco(x, y, w, h);
    });
    const wheel = c => part(() => {
      const [x, y] = c;
      ell(x, y, 5.6, 5.6, [0, 0.3]);
      ell(x, y, 3, 3, [0.6, 1.1]);
      const a = f * TAU / 24;
      for (let i = 0; i < 3; i++) line(x, y, x + Math.cos(a + i * TAU / 3) * 2.6, y + Math.sin(a + i * TAU / 3) * 2.6, B, 1);
      dot(x, y, W, 2);
    });
    const hover = p === 1 && f % 24 < 12 ? 1 : 0;
    const wheels = () => { wheel(L([18, 50], [17, 22 + hover])); wheel(L([52, 50], [53, 22 + hover])); };
    if (p >= 0.5) wheels();
    block(L([19, 38, 16, 11], [23, 46, 10, 17]), BLUE, (x, y, w, h) => { rect(x + 2, y + h - 6, w - 4, 2, SIL); });
    block(L([35, 38, 16, 11], [37, 46, 10, 17]), BLUE, (x, y, w, h) => { rect(x + 2, y + h - 6, w - 4, 2, SIL); });
    block(L([20, 46, 14, 4], [19, 60, 14, 6]), RED);
    block(L([36, 46, 14, 4], [37, 60, 14, 6]), RED);
    block(L([29, 34, 12, 10], [28, 9 + hover, 14, 13]), BLUE, (x, y, w, h) => {
      rect(x + 3, y + 4, w - 6, h - 4, 0.96);
      rect(x + 2.6, y + 5.6, w - 5.2, 3, B);
      rect(x + 4, y + 6.4, 2, 1.4, W); rect(x + w - 6, y + 6.4, 2, 1.4, W);
      line(x + 5, y + h - 2, x + w - 5, y + h - 2, B, 2);
      rect(x + w / 2 - 1, y, 2, 3.4, W);
    });
    if (p > 0.5) part(() => {
      cap(29, 11 + hover, 25, 5 + hover, 1.2, 0.5, W);
      cap(41, 11 + hover, 45, 5 + hover, 1.2, 0.5, W);
    });
    block(L([22, 30, 26, 15], [23, 23 + hover, 24, 18]), BLUE, (x, y, w, h) => {
      if (p < 0.5) {
        rect(x + 2, y + 2, w - 4, 7, 0.9);
        rect(x + w / 2 - 1, y + 2, 2, 7, BLUE);
        line(x + 4, y + 7, x + 8, y + 3, W, 2); line(x + 15, y + 7, x + 19, y + 3, W, 2);
        line(x + 2, y + 2, x + w - 2, y + 2, B, 2); line(x + 2, y + 9, x + w - 2, y + 9, B, 2);
        line(x + 2, y + 11.5, x + w - 2, y + 11.5, B, 2);
      } else {
        for (const wx of [x + 3, x + w - 10]) {
          rect(wx, y + 3, 7, 6, 0.9);
          line(wx + 1, y + 6.5, wx + 4, y + 3.8, W, 2);
          path([[wx, y + 3], [wx + 7, y + 3], [wx + 7, y + 9], [wx, y + 9], [wx, y + 3]], B, 1);
        }
        for (let j = 0; j < 3; j++) rect(x + 6, y + 11 + j * 2, w - 12, 1, W);
        ell(x + w / 2, y + 5, 2.4, 2.4, W); ell(x + w / 2, y + 5, 1, 1, B);
      }
    });
    block(L([24, 45, 22, 5], [27, 41 + hover, 16, 6]), RED, (x, y, w) => { rect(x + w / 2 - 2, y + 1, 4, 2.4, W); });
    const pose = p === 1 && f % 24 >= 6 && f % 24 < 18 ? 1 : 0;
    block(L([8, 39, 12, 10], [9, 27 + hover, 9, 16]), BLUE, (x, y, w, h) => {
      if (p < 0.5) rect(x + 1, y + 3, 4, 3, W);
      else rect(x + 1, y + h - 4, w - 2, 3, SIL);
    });
    block(L([50, 39, 12, 10], pose ? [53, 10, 9, 16] : [52, 27 + hover, 9, 16]), BLUE, (x, y, w) => {
      if (p < 0.5) rect(x + w - 5, y + 3, 4, 3, W);
      else rect(x + 1, y + (pose ? 1 : 12), w - 2, 3, SIL);
    });
    if (pose) block([47, 24, 9, 7], BLUE);
    for (const [a, b] of [[[9, 47, 5, 3], [10, 42, 7, 6]], [[56, 47, 5, 3], pose ? [54, 5, 7, 6] : [53, 42, 7, 6]]]) block(L(a, b), 0.74);
    if (p < 0.5) wheels();
    if (moving) {
      const s = f % 2 ? 3 : 2;
      spark(13, 18, s); spark(58, 34, 5 - s); spark(33, 58, s);
      line(5, 30, 10, 33, B, 3); line(65, 20, 60, 24, B, 3);
    }
    if (pose) spark(64, 7, f % 6 < 3 ? 3 : 2);
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return transform_robot_mono;
},
function(){
const stacking_cups_mono = (() => {
  // 入れ子の積みコップ 1bit 12fps 48コマ
  const S = 156, K = 2.06, CX = 35, CY = 34.5, TAU = Math.PI * 2;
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
    const W5 = [38, 33, 28, 23, 18], H = [12, 11, 10, 9, 9], TONE = [0.2, 0.88, 0.5, 0.72, 0.34];
    const BASE = 65;
    const tower = [];
    let top = BASE;
    for (let i = 0; i < 5; i++) { top -= H[i] - 1; tower.push(top); }
    const nest = [BASE - 11, BASE - 14, BASE - 17, BASE - 20, BASE - 23];
    const prog = [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) {
      let q = 0;
      if (f >= 16 && f < 32) q = Math.min(1, Math.max(0, (f - 16 - (4 - i)) / 7));
      else if (f >= 32 && f < 38) q = 1;
      else if (f >= 38) q = 1 - Math.min(1, Math.max(0, (f - 38 - i) / 6));
      prog[i] = q;
    }
    const cupY = i => tower[i] + (nest[i] - tower[i]) * prog[i] * prog[i];
    const wob = i => Math.sin(prog[i] * Math.PI) * (i % 2 ? 7 : -7);
    const cup = i => part(() => {
      const y = Math.round(cupY(i)), h = H[i], cx = 35 + wob(i), w = W5[i], v = TONE[i];
      area(cx - w / 2 - 1, y - 0.5, cx + w / 2 + 1, y + h - 0.5, (x, yy) => {
        const j = yy - y + 0.5;
        const hw = w / 2 - (h - j) * 0.28;
        if (j < 0 || j > h || Math.abs(x - cx) > hw) return null;
        const u = (x - cx + hw) / (2 * hw);
        if (j < 1.6) return u < 0.7 ? W : 0.7;
        if (j < 2.4) return B;
        if (j > h - 1.2) return clamp(v - 0.2);
        if (u > 0.1 && u < 0.2) return W;
        const shade = v + (u < 0.32 ? 0.16 : u < 0.62 ? 0 : u < 0.85 ? -0.18 : -0.34);
        if (i % 2 === 1 && j > h - 3.4 && j < h - 2.2) return B;
        return clamp(shade);
      });
      const sy = y + h / 2 + 0.4;
      const star = [];
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * TAU / 10, r = k % 2 ? 1.4 : 3.2;
        star.push([cx + Math.cos(a) * r, sy + Math.sin(a) * r]);
      }
      poly(star, v > 0.6 ? B : W);
    });
    for (let i = 4; i >= 0; i--) if (prog[i] > 0.98 && i > 0) cup(i);
    cup(0);
    for (let i = 1; i < 5; i++) if (prog[i] <= 0.98) cup(i);
    const hop = f < 16 ? Math.abs(Math.sin(f * Math.PI / 8)) * 4 : 0;
    let by = cupY(4) - 6 - hop;
    if (f >= 16 && f < 30) by -= Math.sin((f - 16) / 14 * Math.PI) * 7;
    const flap = (f % 4 < 2) && (hop > 1 || (f >= 16 && f < 30) || f >= 38);
    part(() => {
      ell(35, by, 6.5, 5.5, [0.7, 1.1]);
      ell(37, by - 4, 4.5, 4, [0.78, 1.15]);
      poly([[30, by - 1], [24, by - 4], [27, by + 2.4]], 0.6);
      ell(37.4, by - 5, 1.1, 1.3, B); dot(37, by - 5.5, W, 1);
      poly([[40.6, by - 5], [46.4, by - 3], [40.6, by - 1.6]], 0.2);
      line(41, by - 3.2, 45, by - 3, W, 1);
      dot(38.6, by - 2, 0.4, 3);
    });
    part(() => {
      if (flap) poly([[32, by], [27, by - 8], [37, by - 2]], 0.55);
      else ell(32, by + 1, 4.2, 2.8, [0.35, 0.8]);
    }, 1);
    if (f < 16) line(37, by - 10, 37, by - 8.4, B, 3);
    if (f >= 30 && f < 36) { spark(12, 40, 2); spark(58, 36, 3); spark(16, 54, 1.4); }
  }

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return stacking_cups_mono;
}
]);
