window.pixelBatch("4071-mono",[
function(){
const american_football_mono = (() => {
// アメフトボール（1bit・12fps・48コマ）
const S = 156, K = 2.24, O = (S - 68 * K) / 2, NN = S * S;
const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
const base = new Uint8Array(NN), layer = new Uint8Array(NN);
const DISC = [1, 2, 3].map(w => {
  const o = [];
  for (let y = -w; y <= w; y++) for (let x = -w; x <= w; x++) if (x * x + y * y <= w * w + 0.5) o.push(y * S + x);
  return o;
});
let G = base, T = null, P = [], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const dev = v => O + (v + 0.5) * K;
function noise(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
// m: tone 0(black)..1(white) or fn(x, y, px, py) returning tone / null
function shape(x0, y0, x1, y1, m) {
  let a = x0, b = y0, e = x1, h = y1;
  if (T) {
    a = b = 999; e = h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - T.ox, cy = (k & 2 ? y1 : y0) - T.oy;
      const X = T.ox + T.tx + cx * T.c - cy * T.s, Y = T.oy + T.ty + cx * T.s + cy * T.c;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
  }
  const xa = Math.max(2, Math.ceil(dev(a) - 0.5)), xb = Math.min(S - 3, Math.floor(dev(e) - 0.5));
  const ya = Math.max(2, Math.ceil(dev(b) - 0.5)), yb = Math.min(S - 3, Math.floor(dev(h) - 0.5));
  if (xb < xa || yb < ya) return;
  const fnc = typeof m === "function";
  for (let py = ya; py <= yb; py++) {
    const wy = (py + 0.5 - O) / K - 0.5, row = py * S, br = (py & 3) * 4;
    for (let px = xa; px <= xb; px++) {
      let x = (px + 0.5 - O) / K - 0.5, y = wy;
      if (T) {
        const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
        x = T.ox + dx * T.c + dy * T.s; y = T.oy - dx * T.s + dy * T.c;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      }
      const v = fnc ? m(x, y, px, py) : m;
      if (v === null) continue;
      G[row + px] = v > BAYER[br + (px & 3)] ? 2 : 1;
    }
  }
  if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya;
  if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
}
function ell(cx, cy, rx, ry, m) {
  const lit = Array.isArray(m), fnc = typeof m === "function";
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return null;
    if (lit) return m[0] + (m[1] - m[0]) * clamp((-0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d) + 0.3) / 1.15);
    return fnc ? m(x, y, px, py) : m;
  });
}
function tube(cx, y0, y1, w0, w1, m) {
  const r = Math.max(w0, w1), lit = Array.isArray(m), fnc = typeof m === "function";
  shape(cx - r, y0, cx + r, y1, (x, y, px, py) => {
    const t = clamp((y - y0) / (y1 - y0 || 1)), u = (x - cx) / (w0 + (w1 - w0) * t || 1);
    if (u > 1 || u < -1) return null;
    if (lit) return m[0] + (m[1] - m[0]) * clamp((0.82 - Math.abs(u + 0.38) * 0.8) / 0.72);
    return fnc ? m(x, y, px, py) : m;
  });
}
function rect(x, y, w, h, m) {
  shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
}
function seg(x0, y0, x1, y1, r0, r1, m) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, fnc = typeof m === "function";
  shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
    const qx = x0 + t * ax - x, qy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
    if (qx * qx + qy * qy > r * r) return null;
    return fnc ? m(x, y, px, py) : m;
  });
}
function poly(p, m) {
  let a = 999, b = 999, e = -999, h = -999;
  for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
  const fnc = typeof m === "function";
  shape(a, b, e, h, (x, y, px, py) => {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    if (!inside) return null;
    return fnc ? m(x, y, px, py) : m;
  });
}
function turn(a, ox, oy, tx, ty, fn) {
  T = { c: Math.cos(a), s: Math.sin(a), ox: ox, oy: oy, tx: tx, ty: ty };
  fn();
  T = null;
}
// draw a part and cut an outline of width w into whatever lies behind it
function part(fn, w = 2, ink = 1) {
  layer.fill(0);
  const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
  bx0 = by0 = S; bx1 = by1 = -1;
  G = layer;
  fn();
  G = base;
  const off = DISC[w - 1];
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      base[i] = layer[i];
      if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
        for (let k = 0; k < off.length; k++) {
          const j = i + off[k];
          if (!layer[j] && base[j]) base[j] = ink;
        }
      }
    }
  }
  bx0 = Math.min(bx0, sx0); by0 = Math.min(by0, sy0); bx1 = Math.max(bx1, sx1); by1 = Math.max(by1, sy1);
}
function put(x, y, c) {
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
}
function tp(x, y) {
  if (!T) return [x, y];
  const dx = x - T.ox, dy = y - T.oy;
  return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
}
// twinkle star drawn above everything (white cross with black halo)
function spark(x, y, r) {
  P.push(() => {
    const X = Math.round(dev(x)), Y = Math.round(dev(y)), n = Math.round(r * 1.9);
    for (let i = -n - 1; i <= n + 1; i++) for (let d = -1; d <= 1; d++) { put(X + i, Y + d, BLACK); put(X + d, Y + i, BLACK); }
    for (let i = -n; i <= n; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!i || !j || n > 3) put(X + i, Y + j, WHITE);
  });
}
// floating grain: white core with black ring, r in device pixels
function mote(x, y, r) {
  P.push(() => {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= r * r + 0.5) put(X + i, Y + j, WHITE);
      else if (d <= (r + 1) * (r + 1) + 0.5) put(X + i, Y + j, BLACK);
    }
  });
}
// small detail block of n x n device pixels inside the art
function dot(x, y, tone, n = 2) {
  const q = tp(x, y), X = Math.round(dev(q[0]) - n / 2), Y = Math.round(dev(q[1]) - n / 2);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = X + i, b = Y + j;
    if (a > 1 && b > 1 && a < S - 2 && b < S - 2) G[b * S + a] = tone > 0.5 ? 2 : 1;
  }
}
// engraved polyline, w = width in device pixels
function line(pts, tone, w = 1) {
  const r = Math.max(0.56, w / 2) / K;
  for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, tone);
}
function render(f) {
  base.fill(0); P = []; G = base; T = null;
  bx0 = by0 = S; bx1 = by1 = -1;
  scene(f, f * Math.PI / 24);
  for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
  const off = DISC[1];
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (!base[j]) out[j] = BLACK;
      }
    }
  }
  for (const q of P) q();
}
function scene(f, ph) {
  const bob = Math.round(Math.sin(ph * 2) * 2);
  const L = 29, W = 17, spin = ph * 2;
  turn(-0.5, 34, 34, 0, bob, () => {
    const half = x => {
      const t = (x - 34) / L;
      return W * Math.pow(Math.max(0, 1 - t * t), 0.82);
    };
    part(() => {
      shape(34 - L, 34 - W, 34 + L, 34 + W, (x, y, px, py) => {
        if (Math.abs(x - 34) > L) return null;
        const h = half(x), dy = y - 34;
        if (Math.abs(dy) > h || h < 0.8) return null;
        const ny = dy / h, nx = (x - 34) / L;
        const band = Math.abs(Math.abs(x - 34 - ny * ny * 2 * Math.sign(x - 34)) - 17);
        if (band < 1.9) return 1.12 - (ny + 0.6) * 0.34;
        if (band < 2.5) return 0;
        for (let k = 0; k < 4; k++) {
          const a = spin + k * Math.PI / 2 + Math.PI / 4;
          if (Math.cos(a) > 0.1 && Math.abs(dy - Math.sin(a) * h) < 0.5) return 0;
        }
        let v = -0.2 * nx - 0.55 * ny + 0.58 * Math.sqrt(Math.max(0, 1 - ny * ny));
        if (noise(Math.floor(x * 1.4), Math.floor(y * 1.4)) > 0.82) v -= 0.24;
        return 0.06 + v * 0.62;
      });
    });
    if (Math.cos(spin) > -0.25) {
      const sy = 34 + Math.sin(spin) * 11;
      const thick = Math.max(0.35, Math.cos(spin));
      part(() => {
        rect(23, sy - 0.2, 23, thick > 0.6 ? 2 : 1.2, 1);
        for (let x = 24; x <= 44; x += 4) rect(x, sy - 3.5 * thick, 1.7, Math.max(2, 8 * thick), 1);
      });
    }
  });
  for (let i = 0; i < 4; i++) {
    const t = ((f + i * 6) % 24) / 24;
    const at = [[9, 39], [14, 47], [23, 54], [32, 59]][i];
    const x = at[0] + 4 - t * 7, y = at[1] + t * 3.5 + bob * 0.5;
    const len = 6 - Math.floor(t * 4);
    part(() => seg(x, y, x - len, y + len * 0.55, 0.7, 0.3, 1), 2);
  }
  if (f % 24 < 8) spark(13, 13, f % 24 < 4 ? 2 : 3);
  if ((f + 12) % 24 < 8) spark(56, 52, 2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return american_football_mono;
},
function(){
const boccia_ball_mono = (() => {
// ボッチャボール（1bit・12fps・48コマ）
const S = 156, K = 2.24, O = (S - 68 * K) / 2, NN = S * S;
const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
const base = new Uint8Array(NN), layer = new Uint8Array(NN);
const DISC = [1, 2, 3].map(w => {
  const o = [];
  for (let y = -w; y <= w; y++) for (let x = -w; x <= w; x++) if (x * x + y * y <= w * w + 0.5) o.push(y * S + x);
  return o;
});
let G = base, T = null, P = [], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const dev = v => O + (v + 0.5) * K;
function noise(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
// m: tone 0(black)..1(white) or fn(x, y, px, py) returning tone / null
function shape(x0, y0, x1, y1, m) {
  let a = x0, b = y0, e = x1, h = y1;
  if (T) {
    a = b = 999; e = h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - T.ox, cy = (k & 2 ? y1 : y0) - T.oy;
      const X = T.ox + T.tx + cx * T.c - cy * T.s, Y = T.oy + T.ty + cx * T.s + cy * T.c;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
  }
  const xa = Math.max(2, Math.ceil(dev(a) - 0.5)), xb = Math.min(S - 3, Math.floor(dev(e) - 0.5));
  const ya = Math.max(2, Math.ceil(dev(b) - 0.5)), yb = Math.min(S - 3, Math.floor(dev(h) - 0.5));
  if (xb < xa || yb < ya) return;
  const fnc = typeof m === "function";
  for (let py = ya; py <= yb; py++) {
    const wy = (py + 0.5 - O) / K - 0.5, row = py * S, br = (py & 3) * 4;
    for (let px = xa; px <= xb; px++) {
      let x = (px + 0.5 - O) / K - 0.5, y = wy;
      if (T) {
        const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
        x = T.ox + dx * T.c + dy * T.s; y = T.oy - dx * T.s + dy * T.c;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      }
      const v = fnc ? m(x, y, px, py) : m;
      if (v === null) continue;
      G[row + px] = v > BAYER[br + (px & 3)] ? 2 : 1;
    }
  }
  if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya;
  if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
}
function ell(cx, cy, rx, ry, m) {
  const lit = Array.isArray(m), fnc = typeof m === "function";
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return null;
    if (lit) return m[0] + (m[1] - m[0]) * clamp((-0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d) + 0.3) / 1.15);
    return fnc ? m(x, y, px, py) : m;
  });
}
function tube(cx, y0, y1, w0, w1, m) {
  const r = Math.max(w0, w1), lit = Array.isArray(m), fnc = typeof m === "function";
  shape(cx - r, y0, cx + r, y1, (x, y, px, py) => {
    const t = clamp((y - y0) / (y1 - y0 || 1)), u = (x - cx) / (w0 + (w1 - w0) * t || 1);
    if (u > 1 || u < -1) return null;
    if (lit) return m[0] + (m[1] - m[0]) * clamp((0.82 - Math.abs(u + 0.38) * 0.8) / 0.72);
    return fnc ? m(x, y, px, py) : m;
  });
}
function rect(x, y, w, h, m) {
  shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
}
function seg(x0, y0, x1, y1, r0, r1, m) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, fnc = typeof m === "function";
  shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
    const qx = x0 + t * ax - x, qy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
    if (qx * qx + qy * qy > r * r) return null;
    return fnc ? m(x, y, px, py) : m;
  });
}
function poly(p, m) {
  let a = 999, b = 999, e = -999, h = -999;
  for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
  const fnc = typeof m === "function";
  shape(a, b, e, h, (x, y, px, py) => {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    if (!inside) return null;
    return fnc ? m(x, y, px, py) : m;
  });
}
function turn(a, ox, oy, tx, ty, fn) {
  T = { c: Math.cos(a), s: Math.sin(a), ox: ox, oy: oy, tx: tx, ty: ty };
  fn();
  T = null;
}
// draw a part and cut an outline of width w into whatever lies behind it
function part(fn, w = 2, ink = 1) {
  layer.fill(0);
  const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
  bx0 = by0 = S; bx1 = by1 = -1;
  G = layer;
  fn();
  G = base;
  const off = DISC[w - 1];
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      base[i] = layer[i];
      if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
        for (let k = 0; k < off.length; k++) {
          const j = i + off[k];
          if (!layer[j] && base[j]) base[j] = ink;
        }
      }
    }
  }
  bx0 = Math.min(bx0, sx0); by0 = Math.min(by0, sy0); bx1 = Math.max(bx1, sx1); by1 = Math.max(by1, sy1);
}
function put(x, y, c) {
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
}
function tp(x, y) {
  if (!T) return [x, y];
  const dx = x - T.ox, dy = y - T.oy;
  return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
}
// twinkle star drawn above everything (white cross with black halo)
function spark(x, y, r) {
  P.push(() => {
    const X = Math.round(dev(x)), Y = Math.round(dev(y)), n = Math.round(r * 1.9);
    for (let i = -n - 1; i <= n + 1; i++) for (let d = -1; d <= 1; d++) { put(X + i, Y + d, BLACK); put(X + d, Y + i, BLACK); }
    for (let i = -n; i <= n; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!i || !j || n > 3) put(X + i, Y + j, WHITE);
  });
}
// floating grain: white core with black ring, r in device pixels
function mote(x, y, r) {
  P.push(() => {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= r * r + 0.5) put(X + i, Y + j, WHITE);
      else if (d <= (r + 1) * (r + 1) + 0.5) put(X + i, Y + j, BLACK);
    }
  });
}
// small detail block of n x n device pixels inside the art
function dot(x, y, tone, n = 2) {
  const q = tp(x, y), X = Math.round(dev(q[0]) - n / 2), Y = Math.round(dev(q[1]) - n / 2);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = X + i, b = Y + j;
    if (a > 1 && b > 1 && a < S - 2 && b < S - 2) G[b * S + a] = tone > 0.5 ? 2 : 1;
  }
}
// engraved polyline, w = width in device pixels
function line(pts, tone, w = 1) {
  const r = Math.max(0.56, w / 2) / K;
  for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, tone);
}
function render(f) {
  base.fill(0); P = []; G = base; T = null;
  bx0 = by0 = S; bx1 = by1 = -1;
  scene(f, f * Math.PI / 24);
  for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
  const off = DISC[1];
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (!base[j]) out[j] = BLACK;
      }
    }
  }
  for (const q of P) q();
}
function scene(f, ph) {
  // 赤球は濃い網点、青球は斜め縞、目標球は白で描き分ける
  const ball = (cx, cy, r, kind, rot) => {
    part(() => {
      ell(cx, cy, r, r, (x, y, px, py) => {
        const nx = (x - cx) / r, ny = (y - cy) / r;
        const l = -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        if (kind === 0) return 0.02 + l * 0.46;
        if (kind === 1) return (px + py) % 6 < 3 ? l * 0.22 - 0.02 : 0.5 + l * 0.7;
        return 0.7 + l * 0.55;
      });
      for (let k = 0; k < 2; k++) {
        const a = rot + k * Math.PI / 3, pts = [];
        for (let i = -8; i <= 8; i++) {
          const t = i / 8, s = Math.sqrt(1 - t * t) * Math.sin(k * 1.9 + rot) * 0.55, u = t * 0.94;
          pts.push([cx + (u * Math.cos(a) - s * Math.sin(a)) * r, cy + (u * Math.sin(a) + s * Math.cos(a)) * r]);
        }
        line(pts, 0);
        if (kind === 0) for (let i = 1; i < pts.length; i += 2) dot(pts[i][0], pts[i][1] + 0.6, 1, 1);
      }
      ell(cx - r * 0.36, cy - r * 0.45, r * 0.24, r * 0.17, 1);
    });
  };
  ell(34, 54, 27, 6, 0.78);
  ball(20, 33, 10, 1, 0.6);
  ball(48, 29, 9.5, 0, 2.2);
  ball(51, 43, 9.5, 1, 1.4);
  const nudge = f >= 20 && f < 26 ? [1, 2, 2, 1, 1, 0][f - 20] : 0;
  ball(36 + nudge, 45, 6.2, 2, 0.3 + nudge * 0.2);
  const startX = 13, stopX = 21;
  const t = f < 20 ? f / 20 : f < 36 ? 1 : 1 - (f - 36) / 12;
  const e = f < 20 ? 1 - (1 - t) * (1 - t) : t * t * (3 - 2 * t);
  const x = startX + (stopX - startX) * e + 2;
  ball(x, 48, 10, 0, (x - stopX) / 5);
  if (f > 1 && f < 15) {
    for (let k = 0; k < 3; k++) {
      const len = 3 - k % 2, lx = Math.max(x - 11.5, 4 + len);
      part(() => seg(lx, 43 + k * 5, lx - len, 43 + k * 5, 0.5, 0.5, 1), 2);
    }
  }
  if (f >= 19 && f < 29) spark(30 + (f > 23 ? 1 : 0), 37, f < 22 ? 2 : f < 26 ? 4 : 2);
  if (f % 24 < 8) spark(10, 17, f % 24 < 4 ? 1.4 : 2.2);
  if ((f + 12) % 24 < 8) spark(60, 17, 2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return boccia_ball_mono;
},
function(){
const climbing_wall_mono = (() => {
// ボルダリング壁（1bit・12fps・48コマ）
const S = 156, K = 2.24, O = (S - 68 * K) / 2, NN = S * S;
const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
const base = new Uint8Array(NN), layer = new Uint8Array(NN);
const DISC = [1, 2, 3].map(w => {
  const o = [];
  for (let y = -w; y <= w; y++) for (let x = -w; x <= w; x++) if (x * x + y * y <= w * w + 0.5) o.push(y * S + x);
  return o;
});
let G = base, T = null, P = [], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const dev = v => O + (v + 0.5) * K;
function noise(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
// m: tone 0(black)..1(white) or fn(x, y, px, py) returning tone / null
function shape(x0, y0, x1, y1, m) {
  let a = x0, b = y0, e = x1, h = y1;
  if (T) {
    a = b = 999; e = h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - T.ox, cy = (k & 2 ? y1 : y0) - T.oy;
      const X = T.ox + T.tx + cx * T.c - cy * T.s, Y = T.oy + T.ty + cx * T.s + cy * T.c;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
  }
  const xa = Math.max(2, Math.ceil(dev(a) - 0.5)), xb = Math.min(S - 3, Math.floor(dev(e) - 0.5));
  const ya = Math.max(2, Math.ceil(dev(b) - 0.5)), yb = Math.min(S - 3, Math.floor(dev(h) - 0.5));
  if (xb < xa || yb < ya) return;
  const fnc = typeof m === "function";
  for (let py = ya; py <= yb; py++) {
    const wy = (py + 0.5 - O) / K - 0.5, row = py * S, br = (py & 3) * 4;
    for (let px = xa; px <= xb; px++) {
      let x = (px + 0.5 - O) / K - 0.5, y = wy;
      if (T) {
        const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
        x = T.ox + dx * T.c + dy * T.s; y = T.oy - dx * T.s + dy * T.c;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      }
      const v = fnc ? m(x, y, px, py) : m;
      if (v === null) continue;
      G[row + px] = v > BAYER[br + (px & 3)] ? 2 : 1;
    }
  }
  if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya;
  if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
}
function ell(cx, cy, rx, ry, m) {
  const lit = Array.isArray(m), fnc = typeof m === "function";
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return null;
    if (lit) return m[0] + (m[1] - m[0]) * clamp((-0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d) + 0.3) / 1.15);
    return fnc ? m(x, y, px, py) : m;
  });
}
function tube(cx, y0, y1, w0, w1, m) {
  const r = Math.max(w0, w1), lit = Array.isArray(m), fnc = typeof m === "function";
  shape(cx - r, y0, cx + r, y1, (x, y, px, py) => {
    const t = clamp((y - y0) / (y1 - y0 || 1)), u = (x - cx) / (w0 + (w1 - w0) * t || 1);
    if (u > 1 || u < -1) return null;
    if (lit) return m[0] + (m[1] - m[0]) * clamp((0.82 - Math.abs(u + 0.38) * 0.8) / 0.72);
    return fnc ? m(x, y, px, py) : m;
  });
}
function rect(x, y, w, h, m) {
  shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
}
function seg(x0, y0, x1, y1, r0, r1, m) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, fnc = typeof m === "function";
  shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
    const qx = x0 + t * ax - x, qy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
    if (qx * qx + qy * qy > r * r) return null;
    return fnc ? m(x, y, px, py) : m;
  });
}
function poly(p, m) {
  let a = 999, b = 999, e = -999, h = -999;
  for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
  const fnc = typeof m === "function";
  shape(a, b, e, h, (x, y, px, py) => {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    if (!inside) return null;
    return fnc ? m(x, y, px, py) : m;
  });
}
function turn(a, ox, oy, tx, ty, fn) {
  T = { c: Math.cos(a), s: Math.sin(a), ox: ox, oy: oy, tx: tx, ty: ty };
  fn();
  T = null;
}
// draw a part and cut an outline of width w into whatever lies behind it
function part(fn, w = 2, ink = 1) {
  layer.fill(0);
  const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
  bx0 = by0 = S; bx1 = by1 = -1;
  G = layer;
  fn();
  G = base;
  const off = DISC[w - 1];
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      base[i] = layer[i];
      if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
        for (let k = 0; k < off.length; k++) {
          const j = i + off[k];
          if (!layer[j] && base[j]) base[j] = ink;
        }
      }
    }
  }
  bx0 = Math.min(bx0, sx0); by0 = Math.min(by0, sy0); bx1 = Math.max(bx1, sx1); by1 = Math.max(by1, sy1);
}
function put(x, y, c) {
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
}
function tp(x, y) {
  if (!T) return [x, y];
  const dx = x - T.ox, dy = y - T.oy;
  return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
}
// twinkle star drawn above everything (white cross with black halo)
function spark(x, y, r) {
  P.push(() => {
    const X = Math.round(dev(x)), Y = Math.round(dev(y)), n = Math.round(r * 1.9);
    for (let i = -n - 1; i <= n + 1; i++) for (let d = -1; d <= 1; d++) { put(X + i, Y + d, BLACK); put(X + d, Y + i, BLACK); }
    for (let i = -n; i <= n; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!i || !j || n > 3) put(X + i, Y + j, WHITE);
  });
}
// floating grain: white core with black ring, r in device pixels
function mote(x, y, r) {
  P.push(() => {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= r * r + 0.5) put(X + i, Y + j, WHITE);
      else if (d <= (r + 1) * (r + 1) + 0.5) put(X + i, Y + j, BLACK);
    }
  });
}
// small detail block of n x n device pixels inside the art
function dot(x, y, tone, n = 2) {
  const q = tp(x, y), X = Math.round(dev(q[0]) - n / 2), Y = Math.round(dev(q[1]) - n / 2);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = X + i, b = Y + j;
    if (a > 1 && b > 1 && a < S - 2 && b < S - 2) G[b * S + a] = tone > 0.5 ? 2 : 1;
  }
}
// engraved polyline, w = width in device pixels
function line(pts, tone, w = 1) {
  const r = Math.max(0.56, w / 2) / K;
  for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, tone);
}
function render(f) {
  base.fill(0); P = []; G = base; T = null;
  bx0 = by0 = S; bx1 = by1 = -1;
  scene(f, f * Math.PI / 24);
  for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
  const off = DISC[1];
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (!base[j]) out[j] = BLACK;
      }
    }
  }
  for (const q of P) q();
}
function scene(f, ph) {
  part(() => { rect(8, 10, 5, 48, 0.42); rect(55, 10, 5, 48, 0.18); line([[8.6, 11], [8.6, 56]], 1); });
  part(() => {
    poly([[17, 4], [51, 4], [59, 55], [9, 55]], (x, y, px, py) => {
      const u = (x - 34) / (17 + (y - 4) * 0.157);
      if (Math.abs(u + 0.34) < 0.025 || Math.abs(u - 0.34) < 0.025 || Math.abs(y - 21) < 0.35 || Math.abs(y - 38) < 0.35) return 0;
      if (noise(px >> 3, py >> 1) > 0.93 && py % 2 === 0) return 0;
      const sec = (y < 21 ? 0 : y < 38 ? 1 : 2);
      return u < -0.34 ? 0.96 : u < 0.34 ? (sec === 0 ? 0.9 : 0.94) : (sec === 0 ? 0.74 : 0.82);
    });
    for (const q of [[20, 8], [34, 8], [48, 8], [15, 34], [52, 34], [23, 26], [42, 18], [31, 44], [48, 50]]) dot(q[0], q[1], 0, 2);
  });
  // 色の代わりの模様: 0=黒 1=白 2=網点 3=斜め縞
  const holds = [[18, 49, 2, 0], [30, 43, 1, 1], [22, 35, 0, 2], [35, 28, 3, 3], [27, 19, 1, 4], [40, 13, 2, 5], [34, 8, 0, 6], [46, 47, 3, -1], [47, 33, 0, -1], [20, 14, 3, -1], [48, 21, 1, -1], [38, 50, 0, -1]];
  const step = Math.floor(f / 6);
  holds.forEach(q => {
    const kind = q[2], lit = q[3] === step, x = q[0], y = q[1];
    const tex = kind === 0 ? 0.07 : kind === 1 ? 1 : kind === 2 ? 0.5 : (a, b, px, py) => (px + py) % 4 < 2 ? 0 : 1;
    const form = () => {
      if (q[3] % 2 === 0) poly([[x - 4.4, y], [x - 1, y - 3.3], [x + 3.4, y - 2.2], [x + 4.4, y + 1], [x + 1, y + 3.3], [x - 3.3, y + 2.2]], tex);
      else ell(x, y, 4.5, 3.1, tex);
      line([[x - 2.6, y - 0.8], [x - 0.8, y - 1.9], [x + 0.8, y - 1.9]], kind === 1 ? 0.5 : 1, 2);
      dot(x + 1.2, y + 1, kind === 0 ? 1 : 0, 2);
    };
    if (lit) {
      part(() => { ell(x, y, 6.4, 4.8, 0); ell(x, y, 5.6, 4.1, 1); });
    }
    part(form, lit ? 1 : 2);
    if (lit) spark(x + 4.5, y - 3.5, f % 6 < 3 ? 2 : 3);
  });
  part(() => {
    rect(5, 55, 59, 7, 0.3);
    rect(5, 55, 59, 1.8, 0.75);
    rect(5, 60, 59, 2, 0.06);
    for (let x = 19; x < 60; x += 15) line([[x, 55], [x, 62]], 0, 2);
  });
  for (let i = 0; i < 14; i++) {
    const t = ((f + i * 11) % 24) / 24;
    const src = holds[step < 7 ? step : 6];
    const a = i * 2.4;
    const x = src[0] + Math.cos(a) * (3 + t * 9), y = src[1] + Math.sin(a) * (2 + t * 5) + t * 4;
    if (t < 0.75) mote(x, y, t < 0.35 ? 2 : 1);
  }
  for (let i = 0; i < 3; i++) {
    const t = ((f + i * 16) % 48) / 48;
    const r = 1.2 + Math.sin(t * Math.PI) * 1.8;
    part(() => ell([13, 54, 30][i] + t * 3, 53 - t * 9, r, r * 0.75, 1), 2);
  }
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return climbing_wall_mono;
},
function(){
const judo_uniform_mono = (() => {
// 柔道着と黒帯（1bit・12fps・48コマ）
const S = 156, K = 2.24, O = (S - 68 * K) / 2, NN = S * S;
const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
const base = new Uint8Array(NN), layer = new Uint8Array(NN);
const DISC = [1, 2, 3].map(w => {
  const o = [];
  for (let y = -w; y <= w; y++) for (let x = -w; x <= w; x++) if (x * x + y * y <= w * w + 0.5) o.push(y * S + x);
  return o;
});
let G = base, T = null, P = [], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const dev = v => O + (v + 0.5) * K;
function noise(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
// m: tone 0(black)..1(white) or fn(x, y, px, py) returning tone / null
function shape(x0, y0, x1, y1, m) {
  let a = x0, b = y0, e = x1, h = y1;
  if (T) {
    a = b = 999; e = h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - T.ox, cy = (k & 2 ? y1 : y0) - T.oy;
      const X = T.ox + T.tx + cx * T.c - cy * T.s, Y = T.oy + T.ty + cx * T.s + cy * T.c;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
  }
  const xa = Math.max(2, Math.ceil(dev(a) - 0.5)), xb = Math.min(S - 3, Math.floor(dev(e) - 0.5));
  const ya = Math.max(2, Math.ceil(dev(b) - 0.5)), yb = Math.min(S - 3, Math.floor(dev(h) - 0.5));
  if (xb < xa || yb < ya) return;
  const fnc = typeof m === "function";
  for (let py = ya; py <= yb; py++) {
    const wy = (py + 0.5 - O) / K - 0.5, row = py * S, br = (py & 3) * 4;
    for (let px = xa; px <= xb; px++) {
      let x = (px + 0.5 - O) / K - 0.5, y = wy;
      if (T) {
        const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
        x = T.ox + dx * T.c + dy * T.s; y = T.oy - dx * T.s + dy * T.c;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      }
      const v = fnc ? m(x, y, px, py) : m;
      if (v === null) continue;
      G[row + px] = v > BAYER[br + (px & 3)] ? 2 : 1;
    }
  }
  if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya;
  if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
}
function ell(cx, cy, rx, ry, m) {
  const lit = Array.isArray(m), fnc = typeof m === "function";
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return null;
    if (lit) return m[0] + (m[1] - m[0]) * clamp((-0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d) + 0.3) / 1.15);
    return fnc ? m(x, y, px, py) : m;
  });
}
function tube(cx, y0, y1, w0, w1, m) {
  const r = Math.max(w0, w1), lit = Array.isArray(m), fnc = typeof m === "function";
  shape(cx - r, y0, cx + r, y1, (x, y, px, py) => {
    const t = clamp((y - y0) / (y1 - y0 || 1)), u = (x - cx) / (w0 + (w1 - w0) * t || 1);
    if (u > 1 || u < -1) return null;
    if (lit) return m[0] + (m[1] - m[0]) * clamp((0.82 - Math.abs(u + 0.38) * 0.8) / 0.72);
    return fnc ? m(x, y, px, py) : m;
  });
}
function rect(x, y, w, h, m) {
  shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
}
function seg(x0, y0, x1, y1, r0, r1, m) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, fnc = typeof m === "function";
  shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
    const qx = x0 + t * ax - x, qy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
    if (qx * qx + qy * qy > r * r) return null;
    return fnc ? m(x, y, px, py) : m;
  });
}
function poly(p, m) {
  let a = 999, b = 999, e = -999, h = -999;
  for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
  const fnc = typeof m === "function";
  shape(a, b, e, h, (x, y, px, py) => {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    if (!inside) return null;
    return fnc ? m(x, y, px, py) : m;
  });
}
function turn(a, ox, oy, tx, ty, fn) {
  T = { c: Math.cos(a), s: Math.sin(a), ox: ox, oy: oy, tx: tx, ty: ty };
  fn();
  T = null;
}
// draw a part and cut an outline of width w into whatever lies behind it
function part(fn, w = 2, ink = 1) {
  layer.fill(0);
  const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
  bx0 = by0 = S; bx1 = by1 = -1;
  G = layer;
  fn();
  G = base;
  const off = DISC[w - 1];
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      base[i] = layer[i];
      if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
        for (let k = 0; k < off.length; k++) {
          const j = i + off[k];
          if (!layer[j] && base[j]) base[j] = ink;
        }
      }
    }
  }
  bx0 = Math.min(bx0, sx0); by0 = Math.min(by0, sy0); bx1 = Math.max(bx1, sx1); by1 = Math.max(by1, sy1);
}
function put(x, y, c) {
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
}
function tp(x, y) {
  if (!T) return [x, y];
  const dx = x - T.ox, dy = y - T.oy;
  return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
}
// twinkle star drawn above everything (white cross with black halo)
function spark(x, y, r) {
  P.push(() => {
    const X = Math.round(dev(x)), Y = Math.round(dev(y)), n = Math.round(r * 1.9);
    for (let i = -n - 1; i <= n + 1; i++) for (let d = -1; d <= 1; d++) { put(X + i, Y + d, BLACK); put(X + d, Y + i, BLACK); }
    for (let i = -n; i <= n; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!i || !j || n > 3) put(X + i, Y + j, WHITE);
  });
}
// floating grain: white core with black ring, r in device pixels
function mote(x, y, r) {
  P.push(() => {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= r * r + 0.5) put(X + i, Y + j, WHITE);
      else if (d <= (r + 1) * (r + 1) + 0.5) put(X + i, Y + j, BLACK);
    }
  });
}
// small detail block of n x n device pixels inside the art
function dot(x, y, tone, n = 2) {
  const q = tp(x, y), X = Math.round(dev(q[0]) - n / 2), Y = Math.round(dev(q[1]) - n / 2);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = X + i, b = Y + j;
    if (a > 1 && b > 1 && a < S - 2 && b < S - 2) G[b * S + a] = tone > 0.5 ? 2 : 1;
  }
}
// engraved polyline, w = width in device pixels
function line(pts, tone, w = 1) {
  const r = Math.max(0.56, w / 2) / K;
  for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, tone);
}
function render(f) {
  base.fill(0); P = []; G = base; T = null;
  bx0 = by0 = S; bx1 = by1 = -1;
  scene(f, f * Math.PI / 24);
  for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
  const off = DISC[1];
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (!base[j]) out[j] = BLACK;
      }
    }
  }
  for (const q of P) q();
}
function scene(f, ph) {
  part(() => {
    poly([[8, 45], [60, 45], [62, 57], [59, 60], [9, 60], [6, 57]], (x, y) => 1.12 - (x - 6) / 130 - Math.max(0, y - 54) * 0.07);
    line([[8, 52], [60, 52]], 0);
    line([[10, 56], [58, 56]], 0);
  });
  part(() => {
    poly([[14, 17], [54, 17], [60, 47], [8, 47]], (x, y, px, py) => {
      if ((px + py) % 4 === 0 && py % 4 === 0) return 0;
      return 1.14 - (x - 8) / 110;
    });
    line([[15.5, 24], [12, 45]], 0);
    line([[52.5, 24], [56, 45]], 0);
  });
  part(() => poly([[29, 16], [39, 16], [34, 28]], 0.55));
  part(() => {
    poly([[41, 15], [47, 17], [27, 43], [21, 42]], 0.94);
    line([[42.6, 17], [23.5, 41]], 0);
    line([[45, 18], [26, 42]], 0);
  });
  part(() => {
    poly([[21, 17], [27, 15], [47, 42], [41, 43]], 1);
    line([[23.2, 18], [42.5, 41]], 0);
    line([[25.6, 17], [45, 41]], 0);
  });
  part(() => {
    poly([[9, 38], [59, 38], [60, 47], [8, 47]], 0.03);
    line([[10, 39.6], [58, 39.6]], 1);
    for (let x = 12; x < 58; x += 3) { dot(x, 42, 1, 1); dot(x + 1.5, 44.5, 1, 1); }
  });
  const a = Math.sin(ph * 2) * 2.5, b = Math.sin(ph * 2 - 1.3) * 2.5;
  part(() => {
    poly([[31, 44], [36, 45], [27 + a, 59], [19 + a, 56]], 0.04);
    line([[32, 46], [22.5 + a, 56]], 1);
    line([[21 + a, 54], [28 + a, 57]], 1, 3);
  }, 2, 2);
  part(() => {
    poly([[33, 45], [38, 44], [50 + b, 56], [42 + b, 59]], 0.18);
    line([[37, 46], [47 + b, 56]], 1);
    line([[41 + b, 57], [48 + b, 54]], 1, 2);
  }, 2, 2);
  part(() => {
    poly([[28, 38], [39, 36], [42, 46], [30, 48]], 0.08);
    line([[30, 39], [38, 37.6]], 1, 2);
    line([[30.5, 43], [41, 44]], 1);
    line([[31, 46], [39, 39.6]], 0, 5);
    line([[31, 44], [37, 39]], 1, 2);
  }, 2, 2);
  const burst = (x, y, off) => {
    const t = (f + off) % 24;
    if (t >= 14) return;
    const r = 2 + t * 0.3;
    for (let i = 0; i < 6; i++) {
      const g = i * Math.PI / 3 + off, len = t < 8 ? 2.4 : 1.2;
      part(() => seg(x + Math.cos(g) * r, y + Math.sin(g) * r, x + Math.cos(g) * (r + len), y + Math.sin(g) * (r + len), 0.45, 0.45, 1), 2);
    }
    if (t < 8) spark(x, y, t < 4 ? 2 : 1);
  };
  burst(13, 13, 0);
  burst(55, 12, 12);
  burst(35, 9.5, 6);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return judo_uniform_mono;
},
function(){
const flower_clock_mono = (() => {
// 花時計（1bit・12fps・48コマ）
const S = 156, K = 2.24, O = (S - 68 * K) / 2, NN = S * S;
const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
const base = new Uint8Array(NN), layer = new Uint8Array(NN);
const DISC = [1, 2, 3].map(w => {
  const o = [];
  for (let y = -w; y <= w; y++) for (let x = -w; x <= w; x++) if (x * x + y * y <= w * w + 0.5) o.push(y * S + x);
  return o;
});
let G = base, T = null, P = [], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const dev = v => O + (v + 0.5) * K;
function noise(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
// m: tone 0(black)..1(white) or fn(x, y, px, py) returning tone / null
function shape(x0, y0, x1, y1, m) {
  let a = x0, b = y0, e = x1, h = y1;
  if (T) {
    a = b = 999; e = h = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - T.ox, cy = (k & 2 ? y1 : y0) - T.oy;
      const X = T.ox + T.tx + cx * T.c - cy * T.s, Y = T.oy + T.ty + cx * T.s + cy * T.c;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
  }
  const xa = Math.max(2, Math.ceil(dev(a) - 0.5)), xb = Math.min(S - 3, Math.floor(dev(e) - 0.5));
  const ya = Math.max(2, Math.ceil(dev(b) - 0.5)), yb = Math.min(S - 3, Math.floor(dev(h) - 0.5));
  if (xb < xa || yb < ya) return;
  const fnc = typeof m === "function";
  for (let py = ya; py <= yb; py++) {
    const wy = (py + 0.5 - O) / K - 0.5, row = py * S, br = (py & 3) * 4;
    for (let px = xa; px <= xb; px++) {
      let x = (px + 0.5 - O) / K - 0.5, y = wy;
      if (T) {
        const dx = x - T.ox - T.tx, dy = y - T.oy - T.ty;
        x = T.ox + dx * T.c + dy * T.s; y = T.oy - dx * T.s + dy * T.c;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      }
      const v = fnc ? m(x, y, px, py) : m;
      if (v === null) continue;
      G[row + px] = v > BAYER[br + (px & 3)] ? 2 : 1;
    }
  }
  if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya;
  if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
}
function ell(cx, cy, rx, ry, m) {
  const lit = Array.isArray(m), fnc = typeof m === "function";
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return null;
    if (lit) return m[0] + (m[1] - m[0]) * clamp((-0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d) + 0.3) / 1.15);
    return fnc ? m(x, y, px, py) : m;
  });
}
function tube(cx, y0, y1, w0, w1, m) {
  const r = Math.max(w0, w1), lit = Array.isArray(m), fnc = typeof m === "function";
  shape(cx - r, y0, cx + r, y1, (x, y, px, py) => {
    const t = clamp((y - y0) / (y1 - y0 || 1)), u = (x - cx) / (w0 + (w1 - w0) * t || 1);
    if (u > 1 || u < -1) return null;
    if (lit) return m[0] + (m[1] - m[0]) * clamp((0.82 - Math.abs(u + 0.38) * 0.8) / 0.72);
    return fnc ? m(x, y, px, py) : m;
  });
}
function rect(x, y, w, h, m) {
  shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m);
}
function seg(x0, y0, x1, y1, r0, r1, m) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, fnc = typeof m === "function";
  shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
    const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
    const qx = x0 + t * ax - x, qy = y0 + t * ay - y, r = r0 + (r1 - r0) * t;
    if (qx * qx + qy * qy > r * r) return null;
    return fnc ? m(x, y, px, py) : m;
  });
}
function poly(p, m) {
  let a = 999, b = 999, e = -999, h = -999;
  for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
  const fnc = typeof m === "function";
  shape(a, b, e, h, (x, y, px, py) => {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    if (!inside) return null;
    return fnc ? m(x, y, px, py) : m;
  });
}
function turn(a, ox, oy, tx, ty, fn) {
  T = { c: Math.cos(a), s: Math.sin(a), ox: ox, oy: oy, tx: tx, ty: ty };
  fn();
  T = null;
}
// draw a part and cut an outline of width w into whatever lies behind it
function part(fn, w = 2, ink = 1) {
  layer.fill(0);
  const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
  bx0 = by0 = S; bx1 = by1 = -1;
  G = layer;
  fn();
  G = base;
  const off = DISC[w - 1];
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i]) continue;
      base[i] = layer[i];
      if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) {
        for (let k = 0; k < off.length; k++) {
          const j = i + off[k];
          if (!layer[j] && base[j]) base[j] = ink;
        }
      }
    }
  }
  bx0 = Math.min(bx0, sx0); by0 = Math.min(by0, sy0); bx1 = Math.max(bx1, sx1); by1 = Math.max(by1, sy1);
}
function put(x, y, c) {
  if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
}
function tp(x, y) {
  if (!T) return [x, y];
  const dx = x - T.ox, dy = y - T.oy;
  return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
}
// twinkle star drawn above everything (white cross with black halo)
function spark(x, y, r) {
  P.push(() => {
    const X = Math.round(dev(x)), Y = Math.round(dev(y)), n = Math.round(r * 1.9);
    for (let i = -n - 1; i <= n + 1; i++) for (let d = -1; d <= 1; d++) { put(X + i, Y + d, BLACK); put(X + d, Y + i, BLACK); }
    for (let i = -n; i <= n; i++) { put(X + i, Y, WHITE); put(X, Y + i, WHITE); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!i || !j || n > 3) put(X + i, Y + j, WHITE);
  });
}
// floating grain: white core with black ring, r in device pixels
function mote(x, y, r) {
  P.push(() => {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= r * r + 0.5) put(X + i, Y + j, WHITE);
      else if (d <= (r + 1) * (r + 1) + 0.5) put(X + i, Y + j, BLACK);
    }
  });
}
// small detail block of n x n device pixels inside the art
function dot(x, y, tone, n = 2) {
  const q = tp(x, y), X = Math.round(dev(q[0]) - n / 2), Y = Math.round(dev(q[1]) - n / 2);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = X + i, b = Y + j;
    if (a > 1 && b > 1 && a < S - 2 && b < S - 2) G[b * S + a] = tone > 0.5 ? 2 : 1;
  }
}
// engraved polyline, w = width in device pixels
function line(pts, tone, w = 1) {
  const r = Math.max(0.56, w / 2) / K;
  for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, tone);
}
function render(f) {
  base.fill(0); P = []; G = base; T = null;
  bx0 = by0 = S; bx1 = by1 = -1;
  scene(f, f * Math.PI / 24);
  for (let i = 0; i < NN; i++) out[i] = base[i] === 2 ? WHITE : base[i] ? BLACK : 0;
  const off = DISC[1];
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!base[i] || (base[i - 1] && base[i + 1] && base[i - S] && base[i + S])) continue;
      for (let k = 0; k < off.length; k++) {
        const j = i + off[k];
        if (!base[j]) out[j] = BLACK;
      }
    }
  }
  for (const q of P) q();
}
function scene(f, ph) {
  const cx = 34, cy = 37, rx = 27, ry = 20;
  part(() => {
    ell(cx, cy + 5, rx + 1, ry, (x, y) => 0.55 - (x - 34) / 70);
    rect(cx - rx - 1, cy, rx * 2 + 3, 6, (x) => 0.55 - (x - 34) / 70);
    for (let x = 10; x < 60; x += 8) {
      const y = 52 - Math.pow((x - 34) / 14, 2) * 1.6;
      line([[x, y], [x, y + 8]], 0);
    }
  });
  part(() => {
    ell(cx, cy, rx + 1, ry + 1, [0.5, 1.25]);
    ell(cx, cy, rx - 1.2, ry - 1.2, 0);
    ell(cx, cy, rx - 2.4, ry - 2.4, (x, y, px, py) => noise(px >> 1, py >> 1) > 0.78 ? 0.8 : 0.12);
  });
  const flower = (a, fr, r, petal, core) => {
    const x = cx + Math.cos(a) * (rx - 4) * fr, y = cy + Math.sin(a) * (ry - 4) * fr;
    part(() => {
      ell(x, y, r, r * 0.82, petal);
      dot(x, y, core, 2);
    }, 1);
  };
  for (let i = 0; i < 24; i++) flower(i * Math.PI / 12, 0.93, 3.1, i % 2 ? 0.95 : 0.68, 0);
  for (let i = 0; i < 18; i++) flower(i * Math.PI / 9 + 0.15, 0.66, 2.8, 0.38, 1);
  for (let i = 0; i < 11; i++) flower(i * Math.PI * 2 / 11, 0.36, 2.9, 1, 0);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const x = cx + Math.cos(a) * (rx - 7), y = cy + Math.sin(a) * (ry - 6);
    part(() => rect(x - 1.2, y - 1.2, 2.6, 2.6, 0));
    dot(x, y, 1, 2);
  }
  const hand = (a, len, r) => part(() => part(() => seg(cx, cy, cx + Math.sin(a) * rx * len, cy - Math.cos(a) * ry * len, r, 0.7, 1), 3), 1);
  hand(-Math.PI / 3, 0.46, 1.9);
  hand(Math.PI / 3, 0.68, 1.5);
  hand(ph, 0.82, 0.9);
  part(() => { ell(cx, cy, 3.2, 2.8, [0.35, 1.3]); dot(cx, cy, 0, 2); });
  const bx = 34 + Math.sin(ph + 1) * 19, by = 14 + Math.sin(ph * 2) * 3;
  const flap = [1, 0.75, 0.4, 0.75][Math.floor(f / 2) % 4];
  part(() => {
    for (const d of [-1, 1]) {
      poly([[bx, by], [bx + d * 9 * flap, by - 7], [bx + d * 10 * flap, by - 2], [bx + d * 2, by + 1]], 1);
      poly([[bx, by + 1], [bx + d * 7 * flap, by + 2], [bx + d * 5 * flap, by + 6], [bx + d * 1, by + 4]], 0.55);
      ell(bx + d * 6 * flap, by - 3.5, 1.8 * flap, 1.6, 0);
      line([[bx, by], [bx + d * 9 * flap, by - 7], [bx + d * 10 * flap, by - 2], [bx + d * 2, by + 1]], 0);
    }
  });
  part(() => seg(bx, by - 2, bx, by + 4, 1, 1, 0), 1, 2);
  line([[bx - 2.4, by - 5.4], [bx - 0.6, by - 2.4]], 0);
  line([[bx + 2.4, by - 5.4], [bx + 0.6, by - 2.4]], 0);
  if (f % 24 < 8) spark(7, 20, f % 24 < 4 ? 1.4 : 2.2);
  if ((f + 12) % 24 < 8) spark(60, 57, 2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return flower_clock_mono;
},
function(){
const photo_cutout_board_mono = (() => {
  // 顔はめ看板　1bit 12fps 48コマ
  const N = 48, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    const t = f / N;
    // 支え脚
    part(() => { seg(18, 58, 14, 65, 2.3, 2.3, 0.3); seg(54, 58, 58, 65, 2.3, 2.3, 0.2); }, 2.2);
    // 木枠と木目
    part(() => {
      rect(10, 6, 53, 55, (x, y) => (x > 61 || y > 58 ? 0.2 : 0.55));
      for (const x of [12, 60.5]) { line(x, 9, x, 28, 1.4, 0); line(x, 34, x, 57, 1.4, 0); }
      line(11, 7, 61, 7, 1.6, 1);
      for (const [x, y] of [[12, 8], [60, 8], [12, 57], [60, 57]]) { dot(x, y, 2.6, 0); dot(x - 0.3, y - 0.3, 0.8, 1); }
    }, 2.6);
    // 絵の面（空・日・富士・雲）
    part(() => {
      rect(14, 10, 45, 47, (x, y) => (y < 44 ? 0.62 + (y - 10) * 0.011 : 0.94));
      ell(51, 17, 5.2, 5.2, 1);
      arc(51, 17, 5.2, 5.2, 0, TAU, 1.8, 0);
      for (let k = 0; k < 8; k++) line(51 + Math.cos(k * PI / 4) * 6.4, 17 + Math.sin(k * PI / 4) * 6.4, 51 + Math.cos(k * PI / 4) * 7.6, 17 + Math.sin(k * PI / 4) * 7.6, 1.4, 0);
      poly([[14, 42], [23, 18], [29, 18], [42, 42]], (x, y) => (y < 25 + ((x | 0) % 3) * 1.4 ? 1 : x < 24 ? 0.4 : 0.2));
      path([[14, 42], [23, 18], [29, 18], [42, 42]], 2, 0);
      path([[39, 44], [50, 32], [59, 40]], 1.8, 0);
      for (const [x, y] of [[16, 47], [52, 46], [18, 55], [55, 54]]) line(x, y, x + 3, y, 1.2, 0);
    }, 2);
    // 舞姫の着物
    part(() => {
      poly([[28, 40], [45, 40], [55, 57], [18, 57]], (x) => (x > 45 ? 0.12 : x < 29 ? 0.34 : 0.22));
      for (const [x, y] of [[24, 52], [31, 55], [48, 50], [43, 55], [26, 46], [50, 55]]) {
        for (let k = 0; k < 5; k++) dot(x + Math.cos(k * TAU / 5) * 1.2, y + Math.sin(k * TAU / 5) * 1.2, 1.4, 1);
        dot(x, y, 0.8, 0);
      }
      path([[31, 40], [36, 47], [42, 40]], 4, 1);
      path([[30, 40], [36, 48.5], [43, 40]], 1.4, 0);
      part(() => rect(28, 47, 17, 5, (x, y) => ((x + y) % 4 < 1.6 ? 0.3 : 0.95)), 1.6);
      line(28, 49, 44, 49, 1.6, 0);
    }, 2);
    // 髪
    part(() => {
      ell(36, 27, 16, 15, 0);
      ell(36, 14, 9, 6, 0);
      arc(36, 27, 13.5, 12.5, PI * 1.08, PI * 1.36, 1.8, 1);
      arc(36, 14.5, 6.5, 4, PI * 1.1, PI * 1.5, 1.6, 1);
    }, 1.8);
    // 花かんざし
    part(() => {
      for (const [x, y] of [[48, 19], [51.5, 24], [45, 14.5]]) {
        for (let k = 0; k < 5; k++) ell(x + Math.cos(k * TAU / 5 - 1.57) * 1.8, y + Math.sin(k * TAU / 5 - 1.57) * 1.8, 1.6, 1.6, 1);
        dot(x, y, 1.6, 0);
      }
      line(20, 19.5, 28, 19.5, 3, 1);
      for (let k = 0; k < 4; k++) line(21 + k * 2.2, 21, 21 + k * 2.2, 23 + (k % 2) * 2, 1.5, 1);
    }, 1.6);
    // 扇
    part(() => {
      poly([[55, 45], [46, 34], [55, 30], [62, 36]], 1);
      for (const [x, y] of [[49.5, 33], [55, 31], [60, 35.5]]) line(55, 45, x, y, 1.2, 0);
      arc(55, 45, 10.5, 11.5, -PI * 0.78, -PI * 0.3, 2.6, 0.3);
      ell(55, 45, 2, 2, 0.8);
    }, 2);
    // 丸い穴
    part(() => ell(36, 29, 11.8, 11.8, 0.6), 2);
    part(() => ell(36, 29, 10.1, 10.1, (x, y) => (y < 26 ? 0 : 0.14)), 1.6);
    // 覗く顔
    const v = (t + 0.45) % 1;
    const k = v < 0.12 ? 0 : v < 0.3 ? (v - 0.12) / 0.18 : v < 0.75 ? 1 : v < 0.92 ? 1 - (v - 0.75) / 0.17 : 0;
    const dy = Math.round((1 - k) * 20);
    const smile = k > 0.99 && v > 0.4;
    CL = (x, y) => (x - 36) * (x - 36) + (y - 29) * (y - 29) < 96;
    part(() => {
      ball(36, 30 + dy, 8.8, 9.2, 0.7, 1.15);
      part(() => {
        ell(36, 22 + dy, 9.8, 4.8, 0.1);
        for (const x of [30, 34, 38, 42]) seg(x, 23 + dy, x - 1, 27 + dy, 1.5, 0.3, 0.1);
        line(30, 20.5 + dy, 35, 19.5 + dy, 1.4, 1);
      }, 1.4);
      if (smile) {
        for (const ex of [32, 40]) path([[ex - 1.6, 29.8 + dy], [ex, 28.2 + dy], [ex + 1.6, 29.8 + dy]], 2, 0);
        poly([[33, 33 + dy], [39, 33 + dy], [37.5, 36 + dy], [34.5, 36 + dy]], 0);
        line(35, 35 + dy, 37, 35 + dy, 1.6, 0.6);
      } else {
        for (const ex of [32, 40]) { ell(ex, 29.5 + dy, 1.3, 1.8, 0); dot(ex - 0.4, 28.8 + dy, 0.8, 1); }
        line(34.5, 34.5 + dy, 37.5, 34.5 + dy, 2, 0);
      }
      for (const x of [29, 41]) for (let i = 0; i < 3; i++) line(x + i * 1.1, 33.2 + dy, x + i * 1.1 - 0.5, 32 + dy, 1, 0);
    }, 1.6);
    CL = null;
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return photo_cutout_board_mono;
},
function(){
const fire_watchtower_mono = (() => {
  // 火の見櫓　1bit 12fps 24コマ
  const N = 24, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 土台
    part(() => {
      rect(16, 63, 41, 3.4, (x, y) => (y < 64 ? 0.9 : 0.35));
      for (let x = 22; x < 56; x += 8) line(x, 63.5, x, 66, 1.2, 0);
    }, 2);
    const lx = (y) => 30 - (y - 25) * 0.23, rx = (y) => 42 + (y - 25) * 0.23;
    // 筋交いと梯子
    part(() => {
      for (const [y0, y1] of [[28, 39], [39, 51], [51, 63]]) {
        line(lx(y0), y0, rx(y1), y1, 2, 0.5);
        line(rx(y0), y0, lx(y1), y1, 2, 0.5);
        line(lx(y1), y1, rx(y1), y1, 2.4, 0.9);
      }
    }, 1.4);
    part(() => {
      line(34, 27, 34, 63, 1.6, 0.9);
      line(38, 27, 38, 63, 1.6, 0.9);
      for (let y = 30; y < 63; y += 4) line(34, y, 38, y, 1.6, 0.9);
    }, 1.4);
    // 脚
    part(() => {
      seg(lx(25), 25, lx(63), 63, 1.5, 1.7, (x, y) => (x < lx(y) - 0.2 ? 0.95 : 0.35));
      seg(rx(25), 25, rx(63), 63, 1.5, 1.7, (x, y) => (x < rx(y) - 0.2 ? 0.55 : 0.2));
    }, 2);
    part(() => { rect(27, 11, 2, 13, 0.55); rect(44, 11, 2, 13, 0.3); }, 1.8);
    // 半鐘
    const sw = 0.55 * Math.sin(ph * 2);
    part(() => {
      xf(sw, 36, 10);
      rect(35, 10, 2, 3, 0.7);
      poly([[32, 14], [34, 12], [38, 12], [40, 14], [41.5, 22], [30.5, 22]], (x) => (x < 34 ? 0.9 : x < 37 ? 0.55 : 0.2));
      part(() => rect(30, 21, 13, 2.2, (x) => (x < 36 ? 0.85 : 0.5)), 1.4);
      line(32, 16.5, 40, 16.5, 1.4, 0);
      line(33.5, 14, 32.8, 19, 1.6, 1);
      part(() => ell(36, 24.5, 1.6, 1.6, 0.4), 1.2);
      xf();
    }, 2);
    // 手すりの台
    part(() => {
      rect(24, 25, 25, 3.4, (x, y) => (y < 26 ? 0.95 : 0.3));
      for (let x = 25; x <= 47; x += 4.4) rect(x, 21, 1.4, 4, 0.7);
      line(24, 21, 48.4, 21, 2.6, 0.9);
    }, 1.8);
    // 小屋根（瓦）
    part(() => {
      poly([[21, 12], [33, 5], [39, 5], [51, 12]], (x) => (x < 34 ? 0.55 : 0.3));
      for (let x = 25; x <= 47; x += 4) line(36 + (x - 36) * 0.35, 6, x, 11, 1.3, 0);
      line(24, 10.4, 33, 5.2, 1.6, 1);
      rect(21, 11, 31, 2.2, 0.15);
      for (let x = 23; x <= 49; x += 4) dot(x, 12, 1.2, 1);
    }, 2);
    part(() => ball(36, 5, 2.2, 1.7, 0.4, 1.1), 1.6);
    // 打ち鳴らす音の弧
    for (let k = 0; k < 3; k++) {
      const u = (f / 12 + k / 3) % 1;
      const rad = 10 + u * 15;
      const a = u < 0.7 ? 0.55 : 0.55 * (1 - (u - 0.7) / 0.3) + 0.1;
      for (const s of [0, PI]) part(() => arc(36, 18, rad, rad, s - a, s + a, u < 0.45 ? 3 : 1.8, 1), 1.5);
    }
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fire_watchtower_mono;
},
function(){
const denden_drum_mono = (() => {
  // でんでん太鼓　1bit 12fps 24コマ
  const N = 24, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const swing = Math.sin(ph);
    const half = 14 - 3 * Math.abs(Math.cos(ph));
    // 柄（ねじり模様が回る）
    part(() => {
      cyl(33, 38, 7, 28, 0.1, 0.8);
      for (let y = 40 + ((f * 2 / 3) % 5); y < 61; y += 5) line(33.2, y + 1.6, 39.2, y - 1.6, 2, 0.95);
      part(() => rect(32, 38, 9, 3, (x) => (x < 36 ? 0.9 : 0.45)), 1.4);
      part(() => rect(32, 61.5, 9, 4, (x) => (x < 36 ? 0.9 : 0.45)), 1.4);
    }, 2.2);
    part(() => ball(36, 9, 3.6, 3.6, 0.15, 0.9), 2);
    // 太鼓
    const turn = 2 * Math.cos(ph);
    part(() => ell(36 - turn, 25, half + 2, 15.2, 0.2), 2.4);
    part(() => ell(36, 25, half + 1.2, 15.2, (x, y) => (y < 20 && x < 36 ? 0.75 : 0.45)), 2);
    part(() => {
      ball(36, 25, half - 1.8, 12, 0.86, 1.12);
      const sx = (half - 2) / 12;
      for (let k = 0; k < 3; k++) {
        const a = k * TAU / 3 - ph;
        ell(36 + Math.cos(a) * 4.4 * sx, 25 + Math.sin(a) * 4.4, 2.8 * sx, 2.8, 0);
        const pts = [];
        for (let s = 0; s <= 8; s++) {
          const b = a - s * 0.19;
          pts.push([36 + Math.cos(b) * (4.5 + s * 0.4) * sx, 25 + Math.sin(b) * (4.5 + s * 0.4)]);
        }
        path(pts, 2.6, 0);
        dot(36 + Math.cos(a) * 4.6 * sx, 25 + Math.sin(a) * 4.6, 1.2, 1);
      }
    }, 2);
    for (let k = 0; k < 10; k++) {
      const a = k * PI / 5 + 0.3;
      const x = 36 + Math.cos(a) * (half - 0.2), y = 25 + Math.sin(a) * 13.4;
      dot(x, y, 2.2, 0); dot(x, y, 1, 1);
    }
    // 紐と玉
    for (const side of [-1, 1]) {
      const hit = Math.max(0, swing * -side);
      const o = 1 - hit;
      const bx = 36 + side * (6 + o * 20), by = 29 + o * 8 - Math.sin(o * PI) * 6;
      const ax = 36 + side * (half + 1), ay = 23;
      const mx = (ax + bx) / 2 + side * 2 * hit, my = (ay + by) / 2 - 5 * hit + 3 * o;
      part(() => path([[ax, ay], [mx, my], [bx, by]], 2.2, 0.8), 1.4);
      part(() => { ball(bx, by, 4.3, 4.3, 0.05, 0.75); dot(bx - 1.4, by - 1.6, 1.6, 1); }, 2);
      part(() => ell(ax, ay, 1.8, 1.8, 0.7), 1.5);
      if (hit > 0.92) {
        spark(36 + side * 12, 32, 7);
        part(() => { line(36 + side * 16, 39, 36 + side * 19, 42, 2, 1); line(36 + side * 11.5, 41, 36 + side * 12, 45, 2, 1); }, 1.4);
      }
    }
    // 回る勢いの線
    const q = (f % 12) / 12;
    for (const off of [0, PI]) {
      const a = off + q * PI;
      if (Math.sin(a + 0.5) > -0.3) part(() => arc(36.5, 52, 10, 3.2, a, a + 1.2, 2, 1), 1.4);
    }
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return denden_drum_mono;
},
function(){
const pompom_boat_mono = (() => {
  // ポンポン船　1bit 12fps 48コマ
  const N = 48, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const dy = 1.6 * Math.sin(ph * 2);
    xf(0.035 * Math.sin(ph * 2 + 1.2), 38, 48, 0, dy);
    // 煙突
    part(() => {
      cyl(30, 21, 8, 16, 0.05, 0.7);
      part(() => rect(29, 20, 10, 3, (x) => (x < 33 ? 0.95 : 0.55)), 1.4);
      rect(30, 27, 8, 2.4, 1);
    }, 2);
    // 船室
    part(() => {
      rect(22, 34, 22, 11, (x) => (x > 39 ? 0.7 : 0.95));
      for (const x of [27, 37]) {
        ell(x, 39, 3.4, 3.4, 0); ell(x, 39, 2.2, 2.2, 0.45);
        dot(x - 0.8, 38.2, 1.2, 1);
      }
    }, 2);
    part(() => poly([[19, 34], [23, 31], [43, 31], [47, 34]], (x, y) => (y < 32.4 ? 0.5 : 0.2)), 2);
    // ろうそくと炎
    part(() => {
      cyl(49, 38, 4, 7, 0.6, 1);
      rect(47, 44, 8, 2.2, 0.35);
      line(51, 38, 51, 36, 1.2, 0);
    }, 1.8);
    const fl = [0, 1, 0, -1][Math.floor(f / 3) % 4];
    part(() => {
      poly([[48.6, 36], [49.4, 33], [51 + fl * 0.9, 28.5], [53, 33.5], [52.4, 36]], 1);
      ell(50.9, 35, 1.8, 2.2, 1);
      ell(51, 35.2, 0.8, 1.4, 0.45);
    }, 1.8);
    // 船体
    part(() => {
      poly([[11, 44], [56, 44], [65, 41], [57, 56], [18, 56]], (x, y) => (y < 49.5 ? (x < 26 ? 0.85 : x < 50 ? 0.68 : 0.5) : x < 28 ? 0.35 : x < 48 ? 0.24 : 0.1));
      line(12, 44.5, 56, 44.5, 2, 1);
      line(56, 44.5, 63.5, 42, 2, 1);
      poly([[13.6, 49], [61, 49], [59.8, 51.2], [15, 51.2]], 1);
      line(14, 49, 61, 49, 1.2, 0);
      line(15, 51.4, 59.6, 51.4, 1.2, 0);
      for (let x = 20; x <= 50; x += 10) { dot(x, 46.6, 2.2, 0); dot(x, 46.6, 1, 1); }
    }, 2.4);
    xf();
    // 水
    const top = (x) => 57 + 1.4 * Math.sin(x * 0.42 + ph * 4);
    part(() => {
      shape(5, 52, 67, 66, (x, y) => {
        const s = top(x);
        if (y < s + 1) return 1;
        if (y < s + 2) return 0;
        if (y > 63) return 0.28;
        return ((x + f / 3 + Math.floor(y / 3) * 5) % 16) < 5 && (y % 3) < 1 ? 1 : 0.6;
      }, (x, y) => y >= top(x) && (y < 63 || (x > 7 && x < 65)));
    }, 2);
    // 泡
    for (let k = 0; k < 7; k++) {
      const u = (f / 24 + k / 7) % 1;
      const x = 18 - u * 11, y = 56 - Math.sin(u * PI) * (3 + (k % 3)) + u * 4;
      part(() => dot(x, y, u < 0.6 ? 3 : 1.8, 1), 1.5);
    }
    // 輪の煙
    for (let k = 0; k < 3; k++) {
      const u = (f / N * 2 + k / 3) % 1;
      const cx = 34 - u * 20, cy = 17 + dy * (1 - u) - u * 8;
      const rx = 2.8 + u * 4, ry = 1.8 + u * 2.2;
      part(() => arc(cx, cy, rx, ry, 0, TAU, u < 0.6 ? 3.2 : 1.8, u < 0.6 ? 1 : 0.75), 1.4);
    }
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pompom_boat_mono;
},
function(){
const paper_tiger_bobble_mono = (() => {
  // 張り子の虎　1bit 12fps 48コマ
  const N = 48, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const hx = 3.4 * Math.sin(ph * 2), hy = 2.4 * Math.sin(ph * 4);
    const ha = 0.13 * Math.sin(ph * 2 + 0.8);
    // 尾
    const tw = Math.sin(ph * 2) * 1.5;
    part(() => {
      seg(15, 42, 10, 34, 3, 2.8, 0.75);
      seg(10, 34, 11 + tw, 24, 2.8, 2.4, 0.75);
      seg(11 + tw, 24, 16 + tw, 21, 2.4, 1.8, 0.1);
      for (const [x, y] of [[12, 38], [9.5, 31]]) seg(x - 2.6, y - 0.6, x + 3, y - 2, 0.9, 0.9, 0);
    }, 2.2);
    // 奥の脚
    part(() => { cyl(19, 49, 7, 15, 0.12, 0.5); cyl(41, 49, 7, 15, 0.12, 0.5); }, 2);
    // 胴
    part(() => {
      ball(30, 43, 19, 12, 0.35, 1.05);
      for (const x of [17, 24, 31, 38]) {
        shape(x - 3, 30, x + 4, 44, 0, (lx, ly) => {
          const nx = (lx - 30) / 19, ny = (ly - 43) / 12;
          return nx * nx + ny * ny < 1 && inPoly([[x - 2, 30], [x + 3.4, 30], [x + 1.2, 39], [x - 1, 43]], lx, ly);
        });
      }
      ell(32, 51.4, 10, 3.4, 0.95);
    }, 2.4);
    // 手前の脚
    part(() => {
      for (const x of [12, 33]) {
        part(() => {
          cyl(x, 47, 9, 18, 0.4, 1);
          for (const y of [53, 57]) seg(x, y, x + 6, y + 1, 1.1, 0.3, 0);
          rect(x, 61, 9, 4, (lx) => (lx < x + 5 ? 1 : 0.8));
          line(x, 60.6, x + 8.4, 60.6, 1.2, 0);
          for (const i of [3, 6]) line(x + i, 62.4, x + i, 64.6, 1.4, 0);
        }, 2);
      }
    }, 0);
    // 首の赤い紐
    part(() => seg(36, 43, 47, 47, 1.8, 1.8, 0.2), 1.8);
    // 首振りの頭
    xf(ha, 47, 40, hx, hy);
    part(() => {
      for (const [x, s] of [[37, -1], [57, 1]]) {
        part(() => { ball(x, 18, 5.6, 5.6, 0.4, 1); ell(x - s * 0.5, 19, 2.8, 2.8, 0.2); }, 2);
      }
      part(() => {
        ball(47, 30, 15.2, 14.2, 0.45, 1.1);
        seg(47, 16, 47, 23, 1.7, 0.5, 0);
        seg(42, 17, 43, 21, 1.2, 0.4, 0);
        seg(52, 17, 51, 21, 1.2, 0.4, 0);
        for (const s of [-1, 1]) {
          seg(47 + s * 15, 26, 47 + s * 9, 28, 1.5, 0.4, 0);
          seg(47 + s * 15, 32, 47 + s * 10, 33, 1.5, 0.4, 0);
        }
      }, 2.4);
      part(() => {
        ell(43, 36, 5.5, 4.5, 1);
        ell(51, 36, 5.5, 4.5, 1);
        for (const [x, y] of [[40.5, 36], [42.5, 37.5], [51.5, 37.5], [53.5, 36]]) dot(x, y, 0.8, 0);
      }, 1.6);
      // 赤い口と牙
      part(() => {
        poly([[42, 37.6], [52, 37.6], [50, 42.5], [47, 43.6], [44, 42.5]], 0.18);
        ell(47, 41.6, 2.6, 1.3, 0.55);
        for (const x of [43.4, 50.6]) poly([[x - 1, 37.4], [x + 1, 37.4], [x, 40.4]], 1);
      }, 1.6);
      part(() => poly([[44, 31.4], [50.6, 31.4], [47.3, 35.4]], 0), 1.2);
      dot(46, 32.4, 1, 1);
      const look = Math.sin(ph * 2);
      for (const x of [41, 53]) {
        part(() => ell(x, 27, 3.6, 3.8, 1), 1.8);
        ell(x + look, 27.4, 2.1, 2.5, 0);
        dot(x - 0.8 + look, 26.2, 1.1, 1);
        line(x - 3.6, 22, x + 3, 22 + (x < 47 ? 1.2 : -1.2), 2.6, 0);
      }
      for (const s of [-1, 1]) {
        part(() => {
          line(47 + s * 9, 35, 47 + s * 17, 32.5, 1.8, 1);
          line(47 + s * 9, 37.4, 47 + s * 17, 38.5, 1.8, 1);
        }, 1.2);
      }
    }, 0);
    xf();
    // 鈴
    part(() => { ball(43.5, 49.5, 3, 3, 0.45, 1.2); line(41.5, 50, 45.5, 50, 1.2, 0); dot(43.5, 51.4, 1, 0); }, 1.8);
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_tiger_bobble_mono;
}
]);
