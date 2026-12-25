window.pixelBatch("4051-mono",[
function(){
const wedding_dress_mono = (() => {
// ウェディングドレス（1bit・12fps・48コマ）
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
  const WOOD = [0.02, 0.6], SKIN = [0.3, 0.92];
  tube(34, 55, 60, 2, 2, WOOD);
  ell(34, 60.5, 11, 2.3, WOOD);
  part(() => { tube(34, 10, 16, 2.5, 3.5, SKIN); ell(34, 9, 3.6, 2.6, WOOD); });
  part(() => ell(34, 19, 11, 5, SKIN));
  const s = [1, 2, 3].map(k => Math.sin(ph - k * 0.8) * k * 0.7);
  const tier = (top, bot, w0, w1, sway) => part(() => {
    shape(34 - w1 - 4, top, 34 + w1 + 4, bot + 3, (x, y, px, py) => {
      const t = clamp((y - top) / (bot - top));
      const cx = 34 + sway * t, w = w0 + (w1 - w0) * Math.sin(t * Math.PI / 2);
      const u = (x - cx) / w;
      if (Math.abs(u) > 1) return null;
      const hem = bot + 2.4 * Math.abs(Math.sin((x - cx) * Math.PI / 7));
      if (y > hem) return null;
      const fold = Math.sin(u * 11);
      if (t > 0.3 && fold < -0.975) return 0.12;
      if (y > hem - 2.2 && y < hem - 1 && px % 4 < 2) return 0;
      return 1.36 - Math.abs(u + 0.35) * 0.52 + fold * 0.2 * t;
    });
  });
  tier(40, 56, 11, 25, s[2]);
  tier(34, 46, 9, 20, s[1]);
  tier(30, 38, 6, 14, s[0]);
  part(() => {
    shape(23, 16, 45, 31, (x, y) => {
      const t = clamp((y - 18) / 13), w = 10.5 - 6 * t, u = (x - 34) / w;
      if (Math.abs(u) > 1) return null;
      if (y < 22 - 3.6 * Math.abs(Math.sin((x - 34) * Math.PI / 11))) return null;
      return 1.2 - Math.abs(u + 0.35) * 0.62;
    });
    line([[34, 23], [34, 29]], 0);
    line([[29.5, 23], [32.5, 29]], 0);
    line([[38.5, 23], [35.5, 29]], 0);
  });
  const fl = Math.sin(ph * 2);
  const BOW = [0.18, 0.78];
  part(() => {
    poly([[32, 33], [28, 45 + fl], [31, 43 + fl], [33, 46 + fl], [35, 33]], 0.4);
    poly([[34, 33], [36, 47 - fl], [38, 44 - fl], [41, 45 - fl], [36, 33]], 0.58);
    line([[33, 35], [30.5, 42 + fl]], 0.9);
    line([[35.5, 35], [38, 43 - fl]], 0);
  });
  part(() => {
    ell(27, 31, 6.5, 4, BOW);
    ell(41, 31, 6.5, 4, BOW);
    line([[23, 30], [30, 32]], 0, 2);
    line([[45, 30], [38, 32]], 0, 2);
  });
  part(() => ell(34, 32, 3.4, 3, [0.25, 1]));
  const pearls = [[29, 19], [34, 21.5], [39, 19], [23, 37], [34, 37.5], [45, 37], [19, 46], [29, 47], [41, 46], [50, 45], [14, 55], [24, 57], [34, 56], [45, 57], [54, 55]];
  pearls.forEach((q, i) => {
    const on = (f + i * 7) % 16;
    const dx = q[1] > 50 ? s[2] : q[1] > 42 ? s[1] : q[1] > 33 ? s[0] : 0;
    part(() => { ell(q[0] + dx, q[1], 1.25, 1.25, 1); dot(q[0] + dx + 0.5, q[1] + 0.5, 0, 1); }, 1);
    if (on < 3) spark(q[0] + dx, q[1], on === 1 ? 2.4 : 1.6);
  });
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return wedding_dress_mono;
},
function(){
const santa_costume_mono = (() => {
// サンタ服（1bit・12fps・48コマ）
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
  const RD = [0.02, 0.62], FU = [0.62, 1.25], BK = [-0.1, 0.3];
  const furTex = (cx, cy, r) => (x, y, px, py) => {
    const nx = (x - cx) / r, ny = (y - cy) / r;
    const l = -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    if (noise(px >> 1, py >> 1) > 0.9 && l < 0.6) return 0;
    return 0.72 + l * 0.6;
  };
  const fur = (x0, y0, x1, y1, r) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (r * 0.95)));
    for (let i = 0; i <= n; i++) {
      const cx = x0 + (x1 - x0) * i / n, cy = y0 + (y1 - y0) * i / n;
      ell(cx, cy, r, r, furTex(cx, cy, r));
    }
  };
  part(() => { seg(24, 31, 11, 49, 5.5, 5, 0.36); seg(22, 30, 10, 46, 1.5, 1.3, 0.68); });
  part(() => { seg(44, 31, 57, 49, 5.5, 5, 0.2); seg(46, 31, 57, 46, 1.2, 1, 0.45); });
  part(() => fur(8, 49, 15, 53, 3.4));
  part(() => fur(60, 49, 53, 53, 3.4));
  part(() => tube(34, 27, 57, 11, 17, RD));
  line([[25, 33], [22, 40]], 0);
  line([[43, 33], [46, 40]], 0);
  part(() => fur(34, 30, 34, 57, 2.6));
  part(() => fur(18, 58, 50, 58, 3.4));
  part(() => {
    tube(34, 42, 48, 14.4, 15.6, BK);
    line([[20, 43.2], [48, 43.2]], 0.9);
  });
  part(() => {
    rect(29, 41, 11, 9, 1);
    rect(30, 48, 10, 1.5, 0.5); rect(38.5, 42, 1.5, 7, 0.5);
    rect(31.5, 43.5, 6, 4, 0);
    rect(34, 44.8, 5, 1.3, 1);
  });
  part(() => { fur(25, 27, 34, 31, 3.2); fur(43, 27, 34, 31, 3.2); });
  const bob = Math.sin(ph * 2) * 2.2, sw = Math.sin(ph) * 2;
  part(() => {
    poly([[23, 20], [26, 11], [32, 6], [40, 5], [47, 8], [52 + sw, 15 + bob], [48 + sw, 16 + bob], [44, 13], [45, 20]], (x, y) => clamp(1.05 - (x - 23) / 30 - (y - 5) / 40));
    line([[34, 8], [43, 9], [48 + sw * 0.5, 13 + bob * 0.5]], 0, 2);
    line([[27, 15], [31, 9.5], [36, 7.5]], 1, 2);
  });
  part(() => fur(23, 21, 45, 21, 3.3));
  part(() => ell(52 + sw, 19 + bob, 4.6, 4.6, furTex(52 + sw, 19 + bob, 4.6)));
  const k = f % 24;
  if (k < 8) spark(12, 17, k < 4 ? 1.6 : 2.6);
  else if (k > 11 && k < 20) spark(60, 33, k < 16 ? 2.6 : 1.6);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return santa_costume_mono;
},
function(){
const top_hat_mono = (() => {
// シルクハット（1bit・12fps・48コマ）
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
  const a = Math.sin(ph) * 0.15, sx = Math.sin(ph);
  turn(a, 34, 38, 0, Math.cos(ph * 2), () => {
    ell(34, 51, 27, 8, [-0.1, 0.42]);
    shape(7, 49, 61, 59, (x, y) => {
      const d = Math.hypot((x - 34) / 25.2, (y - 51) / 6.5);
      return d > 0.88 && d < 0.97 && y > 51 ? (x < 30 ? 1 : 0.6) : null;
    });
    part(() => {
      tube(34, 16, 50, 18, 15.5, [-0.08, 0.34]);
      ell(34, 50, 15.5, 3.6, 0.08);
    });
    part(() => {
      ell(34, 15, 18.5, 4.8, [0.05, 0.75]);
      ell(34, 15, 14.6, 3.1, 0.06);
      ell(31, 14.6, 9, 1.8, 0.3);
    });
    shape(16, 37, 52, 52, (x, y, px, py) => {
      const u = (x - 34) / 16.2;
      if (Math.abs(u) > 1) return null;
      const top = 39 + 2.6 * Math.sqrt(1 - u * u), bot = top + 8;
      if (y < top || y > bot) return null;
      if (y < top + 0.8 || y > bot - 0.8) return 1;
      if (y < top + 1.6 || y > bot - 1.6) return 0;
      return 0.9 - Math.abs(u + 0.38) * 0.62;
    });
    const bk = 34 + sx * 10;
    part(() => {
      poly([[bk - 6.5, 41.5], [bk, 45.5], [bk - 6.5, 49.5]], 0.82);
      poly([[bk + 6.5, 41.5], [bk, 45.5], [bk + 6.5, 49.5]], 0.6);
      ell(bk, 45.5, 2.8, 3.1, [0.35, 1.2]);
      dot(bk, 45.5, 0, 2);
    });
    const gy = (f % 24) / 24 * 36 + 13;
    for (let y = 20; y < 38; y += 0.45) {
      const d = Math.abs(y - gy), x = 22 - sx * 1.5;
      dot(x, y, 1, d < 4 ? 3 : d < 9 ? 2 : 1);
      if (d < 7) dot(x + 2.2, y, 1, d < 3 ? 2 : 1);
      if (d < 10) dot(45, y, 1, 1);
    }
  });
  if (f % 24 < 8) spark(58, 14, f % 24 < 4 ? 2 : 3);
  if ((f + 12) % 24 < 8) spark(9, 31, 2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return top_hat_mono;
},
function(){
const stacked_snowman_mono = (() => {
// 雪だるま（1bit・12fps・48コマ）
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
  const SN = [0.55, 1.3], wave = Math.sin(ph * 2) * 0.5;
  const twig = (x0, y0, a, dir) => {
    const x1 = x0 + Math.cos(a) * 14 * dir, y1 = y0 - Math.sin(a) * 14;
    seg(x0, y0, x1, y1, 1.3, 1, 0.1);
    const mx = x0 + (x1 - x0) * 0.68, my = y0 + (y1 - y0) * 0.68;
    seg(mx, my, mx + Math.cos(a + 0.8) * 5 * dir, my - Math.sin(a + 0.8) * 5, 0.9, 0.7, 0.1);
    seg(x1, y1, x1 + Math.cos(a - 0.7) * 4 * dir, y1 - Math.sin(a - 0.7) * 4, 0.9, 0.6, 0.1);
    line([[x0, y0 - 0.3], [x1, y1 - 0.3]], 0.6);
  };
  twig(22, 42, 0.15, -1);
  twig(46, 42, 0.72 + wave * 0.65, 1);
  part(() => ell(34, 49, 17, 13.5, SN));
  for (const y of [44, 51, 57]) part(() => { ell(34, y, 1.8, 1.8, 0); dot(33.4, y - 0.6, 1, 1); });
  const tilt = Math.sin(ph) * 0.17;
  turn(tilt, 34, 36, 0, 0, () => {
    part(() => ell(34, 26, 13, 12, SN));
    const blink = f % 24 > 20;
    for (const x of [28.5, 39.5]) {
      if (blink) line([[x - 2, 24], [x, 24.8], [x + 2, 24]], 0, 2);
      else { ell(x, 23.8, 1.6, 2.1, 0); dot(x - 0.4, 23, 1, 2); }
    }
    ell(25, 29, 2.4, 1.4, 0.62); ell(43, 29, 2.4, 1.4, 0.62);
    [[29.5, 31], [31.7, 33], [34.5, 33.8], [37.3, 33], [39.5, 31]].forEach(q => ell(q[0], q[1], 1, 0.9, 0));
    part(() => {
      poly([[32, 25.6], [47, 29], [32, 31.4]], (x, y) => y < 28.5 ? 0.78 : 0.4);
      line([[36, 27], [37, 28.5]], 0); line([[40, 28], [40.6, 29.2]], 0);
    });
    part(() => {
      tube(34, 6, 17, 7.5, 10, [0.02, 0.6]);
      ell(34, 6.5, 7.5, 1.8, 0.55);
      tube(34, 16, 18.4, 11.5, 12, [0.02, 0.6]);
      rect(25.5, 12, 17, 2.4, 1);
      line([[28.5, 8.5], [27.3, 11]], 1, 2);
    });
  });
  const fl = Math.sin(ph * 2 - 1) * 1.5;
  const stripe = (x, y, px, py) => Math.floor((x + y * 0.3) / 2.5) % 2 ? 0.92 : 0.28;
  part(() => tube(34, 35, 39.6, 10.5, 12.5, stripe));
  part(() => {
    poly([[24, 37], [30, 39], [28 + fl, 52], [20 + fl, 50]], (x, y) => Math.floor(y / 2.6) % 2 ? 0.92 : 0.28);
    for (let i = 0; i < 5; i++) line([[20.8 + fl + i * 1.7, 50.2 + i * 0.4], [20.5 + fl + i * 1.7, 53 + i * 0.4]], 0, 2);
  });
  [[8, 10, 0], [58, 8, 20], [61, 55, 34], [6, 57, 10]].forEach(q => {
    const y = q[1] + ((f + q[2]) % 48) / 8 - 2;
    spark(q[0], y, (f + q[2]) % 16 < 8 ? 1.2 : 2);
  });
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return stacked_snowman_mono;
},
function(){
const watermelon_splitting_mono = (() => {
// すいか割り（1bit・12fps・48コマ）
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
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  part(() => {
    poly([[12, 46], [56, 46], [64, 62], [4, 62]], (x, y) => {
      const u = (x - 34) / (22 + (y - 46) * 0.5);
      const s = Math.floor((u + 1) * 4.5);
      if (y > 59) return s % 2 ? 0.2 : 0.75;
      return s % 2 ? 0.55 : 1;
    });
    line([[5, 59], [63, 59]], 0);
  });
  const rest = [55, 57, 58, 9], up = [61, 36, 47, 6], hit = [60, 24, 31, 27];
  let stick, open = 0;
  if (f < 16) stick = rest;
  else if (f < 22) stick = lerp(rest, up, (f - 15) / 6);
  else if (f < 25) stick = lerp(up, hit, (f - 21) / 3);
  else if (f < 38) { stick = hit; open = Math.min(1, (f - 24) / 3); }
  else { const t = (f - 37) / 11; stick = lerp(hit, rest, t); open = Math.max(0, 1 - t * 1.4); }
  const gap = Math.round(open * 5);
  const half = side => part(() => {
    const cx = 29 + side * gap;
    shape(cx - 16, 27, cx + 16, 58, (x, y) => {
      const nx = (x - cx) / 16, ny = (y - 42) / 15, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (gap && (x - cx) * side < Math.max(0, open * (58 - y) * 0.2)) return null;
      if (!gap && ((side < 0 && x > 29) || (side > 0 && x <= 29))) return null;
      const lat = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(1.001 - ny * ny))));
      const stripe = Math.cos((lat + Math.sin(ny * 13) * 0.11) * 7.5) > 0.45;
      const l = -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d);
      return stripe ? l * 0.22 - 0.04 : 0.2 + l * 0.72;
    });
    if (gap) {
      const x0 = cx + side * 0.5, w = 2 + open * 5;
      poly([[x0, 29], [x0 + side * w * 1.5, 34], [x0 + side * w, 50], [x0, 57]], 1);
      line([[x0, 29], [x0 + side * w * 1.5, 34], [x0 + side * w, 50], [x0, 57]], 0, 2);
      poly([[x0, 31.5], [x0 + side * (w * 1.5 - 2), 35.5], [x0 + side * (w - 1.5), 48.5], [x0, 53.5]], 0.45);
      for (const q of [[2, 36], [4, 41], [2, 46], [3, 50.5]]) {
        if (q[0] < w) ell(x0 + side * q[0], q[1], 0.8, 1.3, 0);
      }
    }
  });
  half(-1);
  half(1);
  part(() => { seg(29 - gap, 28, 30 - gap, 24, 1.1, 1, 0.45); seg(30 - gap, 24, 34 - gap, 23, 0.8, 0.6, 0.45); });
  const fl = Math.sin(ph * 2);
  part(() => {
    poly([[37, 55], [57, 53], [58, 58], [38, 60]], x => Math.floor(x / 4) % 2 ? 0.22 : 1);
    poly([[55, 54], [63, 49 + fl], [62, 54 + fl]], 0.22);
    poly([[55, 56], [64, 57 - fl], [61, 61 - fl]], 1);
  });
  part(() => {
    seg(stick[0], stick[1], stick[2], stick[3], 2.1, 2.7, 0.8);
    seg(stick[0] + 0.9, stick[1], stick[2] + 0.9, stick[3], 0.8, 1, 0.45);
    const g = lerp([stick[0], stick[1]], [stick[2], stick[3]], 0.22);
    seg(stick[0], stick[1], g[0], g[1], 2.4, 2.4, (x, y, px, py) => (px + py) % 4 < 2 ? 0 : 0.7);
  });
  if (f >= 24 && f < 32) {
    const r = f - 24;
    for (let i = 0; i < 7; i++) {
      const a = -0.2 - i * 0.46, d = 6 + r * 1.9;
      mote(30 + Math.cos(a) * d * 1.2, 30 + Math.sin(a) * d + r * r * 0.12, i % 2 ? 2 : 1);
    }
    if (r < 4) spark(31, 20, 3 + (r % 2));
  }
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return watermelon_splitting_mono;
},
function(){
const pachinko_machine_mono = (() => {
// パチンコ台（1bit・12fps・48コマ）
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
  const RD = [0.02, 0.62];
  tube(34, 14, 61, 23, 23, RD);
  ell(34, 17, 23, 13, RD);
  rect(10, 59, 49, 4, 0.12);
  line([[11.5, 24], [11.5, 58]], 0.9);
  part(() => {
    ell(34, 24, 19, 17, 1);
    rect(15, 24, 39, 23, 1);
  });
  ell(34, 24.5, 17.6, 15.8, 0.06);
  rect(17, 25, 35, 21, 0.06);
  ell(34, 24, 14, 12, 0.17);
  rect(20, 28, 29, 14, 0.17);
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      const x = 20 + c * 5 + (r % 2) * 3, y = 14 + r * 5;
      if (r === 0 && (c === 0 || c === 5)) continue;
      if (r === 2 && (c === 1 || c === 4)) continue;
      if (x < 51) { dot(x, y, 1, 2); dot(x, y + 0.9, 0, 2); }
    }
  }
  for (const [cx, dir] of [[23, 1], [45, -1]]) {
    part(() => {
      for (let k = 0; k < 4; k++) {
        const a = dir * f * Math.PI / 12 + k * Math.PI / 2;
        seg(cx, 26, cx + Math.cos(a) * 5.2, 26 + Math.sin(a) * 5.2, 0.5, 1.5, k % 2 ? 0.6 : 1);
      }
    }, 1);
    part(() => ell(cx, 26, 1.6, 1.6, 1), 1);
    dot(cx, 26, 0, 2);
  }
  const on = f % 12 < 6;
  part(() => {
    poly([[26, 36], [29, 36], [30, 40], [38, 40], [39, 36], [42, 36], [40, 44], [28, 44]], on ? 1 : 0.7);
    rect(30, 38, 9, 3, on ? 1 : 0.25);
    line([[29, 42.5], [39, 42.5]], 0);
  });
  if (on) { spark(24, 37, 2); spark(44, 37, 2); }
  else spark(34, 33, 2);
  for (let i = 0; i < 4; i++) {
    const t = ((f + i * 12) % 48) / 48;
    const x = 34 + Math.sin(t * 11 + i * 2.2) * 11 * (1 - t * 0.6);
    const y = 11 + t * 32 - Math.abs(Math.sin(t * Math.PI * 6)) * 2.5;
    part(() => { ell(x, y, 2.3, 2.3, [0.35, 1.3]); dot(x - 0.8, y - 0.8, 1, 2); });
  }
  part(() => {
    tube(34, 49, 56, 21, 17, [0.35, 1.15]);
    rect(17, 51, 35, 4, 0);
    line([[14, 49.6], [54, 49.6]], 0);
  });
  for (let i = 0; i < 8; i++) {
    const x = 20 + i * 4 + (i === 7 ? Math.sin(ph * 2) : 0);
    ell(x, 53, 1.9, 1.9, [0.3, 1.25]);
    dot(x - 0.6, 52.4, 1, 1);
  }
  part(() => {
    ell(55, 56, 6, 6, [0.25, 1.2]);
    const a = Math.sin(ph) * 0.8 - 0.8;
    line([[55, 56], [55 + Math.cos(a) * 4.6, 56 + Math.sin(a) * 4.6]], 0, 3);
    ell(55, 56, 2, 2, 0.2);
  });
  const lights = [[13, 46], [13, 38], [13, 30], [13, 22], [17, 13], [25, 7.5], [34, 6], [43, 7.5], [51, 13], [55, 22], [55, 30], [55, 38], [55, 46]];
  lights.forEach((q, i) => {
    const c = (i + Math.floor(f / 4)) % 4;
    part(() => ell(q[0], q[1], 1.8, 1.8, c < 2 ? 1 : c === 2 ? 0.55 : 0.12), 2);
    if (c === 0) { dot(q[0] - 2.4, q[1], 1, 2); dot(q[0] + 2.4, q[1], 1, 2); }
  });
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return pachinko_machine_mono;
},
function(){
const popcorn_maker_mono = (() => {
// ポップコーンメーカー（1bit・12fps・48コマ）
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
  const RD = [0.04, 0.66];
  for (const x of [17, 51]) {
    part(() => {
      ell(x, 56, 6, 6, 0);
      ell(x, 56, 4.3, 4.3, 0.9);
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 4;
        line([[x - Math.cos(a) * 4, 56 - Math.sin(a) * 4], [x + Math.cos(a) * 4, 56 + Math.sin(a) * 4]], 0);
      }
      ell(x, 56, 1.7, 1.7, 0);
      dot(x, 56, 1, 2);
    });
  }
  part(() => {
    tube(34, 43, 55, 23, 23, RD);
    rect(11, 44, 47, 2, 1);
    line([[11, 46.2], [57, 46.2]], 0);
    rect(11, 52.6, 47, 1.2, 0.85);
    ell(34, 49.5, 5.4, 3.6, 0);
    ell(34, 49.5, 4.4, 2.8, 1);
    ell(34, 49.5, 2.4, 1.5, 0.3);
  });
  part(() => {
    rect(13, 17, 43, 27, 1);
    rect(13, 17, 3.2, 27, 0.5); rect(52.8, 17, 3.2, 27, 0.32);
    line([[16.3, 17], [16.3, 43]], 0);
    line([[52.3, 17], [52.3, 43]], 0);
  });
  const shake = [0, 1, 0, -1][Math.floor(f / 2) % 4];
  line([[34, 17], [34, 22]], 0, 3);
  turn(shake * 0.09, 34, 18, shake, 0, () => {
    part(() => {
      poly([[26, 23], [43, 23], [40, 31], [29, 31]], x => 1.1 - Math.abs(x - 31) / 13);
      ell(34.5, 23, 9.5, 2.6, 0.75);
      ell(34.5, 22.6, 7, 1.5, 0.15);
      line([[29, 27], [40.5, 27]], 0);
      line([[43, 24], [48, 22]], 0, 3);
    });
  });
  const grow = f < 40 ? f / 40 : (48 - f) / 8;
  const kernel = (x, y, r) => {
    ell(x, y, r * 0.72, r * 0.72, 1);
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + noise(x | 0, y | 0) * 3;
      ell(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.4, r * 0.55, r * 0.55, k === 1 ? 0.78 : 1);
    }
    dot(x + 0.6, y + 0.6, 0, 1);
  };
  [[19, 41], [24, 41], [29, 41], [34, 41], [39, 41], [44, 41], [49, 41], [22, 38], [46, 38], [27, 39], [42, 39]].forEach(q => part(() => kernel(q[0], q[1], 3), 1));
  [[32, 37], [37, 37], [20, 35], [49, 35], [25, 35], [44, 35], [34, 34]].forEach((q, i) => { if (grow * 8 > i + 0.5) part(() => kernel(q[0], q[1], 2.8), 1); });
  for (let i = 0; i < 5; i++) {
    const t = ((f + i * 10) % 24) / 24;
    const dir = (i % 2 ? 1 : -1) * (4 + (i * 5) % 11);
    const x = 34 + dir * t * 1.1, y = 22 - Math.sin(t * Math.PI * 0.75) * 6 + t * t * 16;
    part(() => kernel(x, Math.max(20, y), 2.3), 1);
  }
  line([[50, 20], [46, 29]], 0, 1);
  line([[20, 20], [18, 25]], 0, 1);
  part(() => {
    shape(10, 6, 58, 17, (x, y) => {
      const t = clamp((y - 6) / 11), w = 12 + 13 * Math.sqrt(t);
      const u = (x - 34) / w;
      if (Math.abs(u) > 1) return null;
      const v = 1.02 - Math.abs(u + 0.35) * 0.7;
      return Math.floor((u + 1) * 4.5) % 2 ? 0.55 + v * 0.65 : v * 0.34;
    });
    rect(9, 16, 51, 3, 1);
    line([[9, 16], [59.5, 16]], 0);
    for (let x = 12; x < 58; x += 6) ell(x, 19, 2.7, 2.3, 0.3);
  });
  part(() => ell(34, 7, 2.6, 2.6, [0.3, 1.25]));
  if (f % 24 < 8) spark(61, 26, f % 24 < 4 ? 1.4 : 2.2);
  if ((f + 12) % 24 < 8) spark(6, 34, 2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return popcorn_maker_mono;
},
function(){
const cotton_candy_machine_mono = (() => {
// わたあめ機（1bit・12fps・48コマ）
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
  const BL = [0.12, 0.85], SV = [0.2, 1.25];
  part(() => {
    tube(34, 47, 61, 19, 22, BL);
    tube(34, 58, 62, 23, 23, [0, 0.45]);
    rect(22, 52, 14, 6, 1);
    ell(26, 55, 1.8, 1.8, 0);
    if (f % 24 < 12) dot(25.6, 54.6, 1, 2);
    ell(32, 55, 1.8, 1.8, 0.35);
    ell(45, 55, 3.2, 3.2, 0);
    ell(45, 55, 2.3, 2.3, SV);
    line([[45, 55], [46.5, 53.5]], 0, 2);
  });
  part(() => {
    shape(6, 44, 62, 54, (x, y) => {
      const u = (x - 34) / 28;
      if (Math.abs(u) > 1 || y > 44 + 10 * Math.sqrt(1 - u * u)) return null;
      return 0.95 - Math.abs(u + 0.4) * 0.66;
    });
    ell(34, 44, 28, 7.5, 1);
    ell(34, 44.3, 26.3, 6.4, 0);
    ell(34, 44.7, 25, 5.6, 0.72);
    ell(34, 46, 22, 4, 0.9);
  });
  for (let i = 0; i < 14; i++) {
    const a = ph * 3 + i * Math.PI / 7, r = 13 + (i * 5) % 9;
    const x = 34 + Math.cos(a) * r, y = 44.5 + Math.sin(a) * r * 0.22;
    line([[x, y], [x - Math.sin(a) * 2.2, y + Math.cos(a) * 0.7]], 0, 1);
  }
  part(() => {
    tube(34, 40, 46, 8, 8, SV);
    ell(34, 40, 8, 2.6, 0.9);
    ell(34, 40, 4, 1.3, 0);
    for (let k = 0; k < 6; k++) {
      const a = ph * 4 + k * Math.PI / 3;
      if (Math.sin(a) > 0) line([[34 + Math.cos(a) * 7, 42.6], [34 + Math.cos(a) * 7, 45]], 0, 2);
    }
  });
  const grow = 0.5 - 0.5 * Math.cos(ph);
  const sway = Math.sin(ph * 2) * 1.5;
  part(() => seg(34 + sway, 24, 45 - sway, 41, 1.3, 1.3, 0.7), 2);
  const R = 8.5 + grow * 3, cx = 32 + sway, cy = 20 - grow;
  part(() => {
    for (let k = 0; k < 9; k++) {
      const a = k * Math.PI * 2 / 9 + ph;
      ell(cx + Math.cos(a) * R * 0.85, cy + Math.sin(a) * R * 0.66, R * 0.5, R * 0.46, [0.45, 1.15]);
    }
    ell(cx, cy, R * 0.95, R * 0.8, [0.5, 1.2]);
  });
  for (let i = 0; i < 30; i++) {
    const t = i / 30, a = t * Math.PI * 5 + ph * 2;
    const x = cx + Math.cos(a) * R * t, y = cy + Math.sin(a) * R * t * 0.75;
    dot(x, y, 1, 2); dot(x + 0.7, y + 0.8, 0, 1);
  }
  if (f % 16 < 8) spark(10, 18, f % 16 < 4 ? 1.4 : 2.2);
  if ((f + 8) % 16 < 8) spark(55, 12, 2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return cotton_candy_machine_mono;
},
function(){
const wine_cellar_fridge_mono = (() => {
// ワインセラー（1bit・12fps・48コマ）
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
  const glow = 0.5 + 0.5 * Math.sin(ph * 2);
  rect(15, 60, 6, 3, 0); rect(47, 60, 6, 3, 0);
  tube(34, 6, 60, 22, 22, [-0.05, 0.36]);
  rect(12, 4, 45, 3, 0.22);
  line([[13, 4.5], [43, 4.5]], 1);
  line([[13.5, 8], [13.5, 57]], 0.9);
  rect(25, 8, 19, 5, 0);
  line([[25, 13.6], [44, 13.6]], 1);
  for (let i = 0; i < 4; i++) {
    if (i <= Math.floor(f / 12)) rect(28 + i * 4, 9.6, 2, 2, 1);
    else dot(28.5 + i * 4, 10.6, 1, 1);
  }
  part(() => {
    rect(16, 16, 37, 40, (x, y) => 1.04 - Math.hypot((x - 34) / 24, (y - 17) / 38) * 0.9 + (glow - 0.5) * 0.36);
    rect(24, 16, 21, 2, 1);
  }, 2, 2);
  [27, 39, 52].forEach((sy, r) => {
    for (let c = 0; c < 4; c++) {
      const x = 21 + c * 8.7, red = (r + c) % 3 === 1;
      part(() => {
        ell(x, sy - 4, 3.9, 3.9, red ? [0.05, 0.6] : [-0.1, 0.3]);
        if ((r + c) % 2) { ell(x, sy - 4, 1.9, 1.9, 1); dot(x, sy - 4, 0, 2); }
        else { ell(x, sy - 4, 1.7, 1.7, 0); dot(x, sy - 4, 1, 1); }
        line([[x - 2.6, sy - 5], [x - 1.8, sy - 6.3], [x - 0.6, sy - 6.9]], 1);
      });
    }
    part(() => {
      rect(16, sy, 37, 3, (x, y) => Math.sin(x * 1.3 + y * 3) > 0.75 ? 0.3 : 0.8);
      line([[16, sy], [52.5, sy]], 1);
      line([[16, sy + 2.3], [52.5, sy + 2.3]], 0);
    });
  });
  const off = (f / 48) * 76 - 18;
  for (let y = 16; y < 55.5; y += 0.45) {
    for (const k of [0, 5]) {
      const x = off + 30 - (y - 16) * 0.6 + k;
      if (x >= 16 && x <= 52) dot(x, y, 1, k ? 1 : 2);
    }
  }
  part(() => { rect(52, 26, 3, 18, 0.85); rect(52, 26, 1, 18, 1); rect(52, 42.6, 3, 1.4, 0.2); });
  if (f % 24 < 8) spark(7, 14, f % 24 < 4 ? 1.4 : 2.2);
  if ((f + 12) % 24 < 8) spark(62, 44, 2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return wine_cellar_fridge_mono;
},
function(){
const mango_lassi_mono = (() => {
// マンゴーラッシー（1bit・12fps・48コマ）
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
    ell(34, 59, 22, 3.8, [0.05, 0.7]);
    ell(34, 58.3, 18, 2.4, 0.62);
    line([[20, 58], [30, 57]], 0);
    line([[38, 59.4], [48, 58.6]], 0);
  });
  const half = y => y < 24 ? 16 - (y - 18) * 0.25 : y < 40 ? 14.5 + (y - 24) * 0.19 : y < 52 ? 17.5 - Math.pow((y - 40) / 12, 2) * 2.5 : 15 - Math.pow((y - 52) / 8, 2) * 5;
  part(() => {
    shape(14, 18, 54, 60, (x, y) => {
      const u = (x - 34) / half(y);
      if (Math.abs(u) > 1) return null;
      const surf = 25 + Math.sin(x * 0.35 + ph * 2) * 1.3;
      const v = 1.02 - Math.abs(u + 0.38) * 0.72;
      if (Math.abs(u) > 0.88) return u < 0 ? 1 : 0.6;
      if (y > 57) return 0.45;
      if (y < surf) return 1;
      if (y < surf + 1) return 0;
      if (y < surf + 2.4) return 1;
      return 0.24 + v * 0.66 + Math.sin((x - 34) * 0.2 + y * 0.32 + ph) * 0.12;
    });
    line([[34 - 13.6, 27], [34 - 15.2, 40], [34 - 13.8, 53]], 0);
    line([[34 + 13.6, 27], [34 + 15.2, 40], [34 + 13.8, 53]], 0);
  });
  [[27, 36], [39, 45], [31, 50], [42, 33]].forEach((q, i) => {
    const dy = Math.sin(ph + i * 1.7) * 1.5;
    ell(q[0] + 1, q[1] + dy + 1, 1.5, 1.4, 1);
    dot(q[0] + 2.4, q[1] + dy + 2.2, 0, 2);
  });
  line([[23, 29], [22.4, 42], [23.6, 51]], 1, 3);
  line([[25.4, 30], [24.8, 38]], 1, 1);
  line([[18, 18], [24, 20.4], [34, 21], [44, 20.4], [50, 18]], 0);
  const bob = Math.sin(ph * 2);
  const cube = (x, y) => part(() => {
    poly([[x, y], [x + 5, y - 3], [x + 10, y], [x + 5, y + 3]], 1);
    poly([[x, y], [x + 5, y + 3], [x + 5, y + 9], [x, y + 6]], 0.82);
    poly([[x + 5, y + 3], [x + 10, y], [x + 10, y + 6], [x + 5, y + 9]], 0.48);
    line([[x, y], [x + 5, y + 3], [x + 10, y]], 0);
    line([[x + 5, y + 3], [x + 5, y + 9]], 0);
  });
  cube(34, 13 + bob);
  cube(24, 16 - bob);
  const s = Math.sin(ph) * 1.2;
  const leaf = (x0, y0, x1, y1) => part(() => {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0) * 0.33, ny = (x1 - x0) * 0.33;
    poly([[x0, y0], [mx + nx, my + ny], [x1, y1], [mx - nx, my - ny]], 0.36);
    poly([[x0, y0], [mx - nx, my - ny], [x1, y1]], 0.14);
    line([[x0, y0], [x1, y1]], 1);
  });
  leaf(34, 15, 21 + s, 8);
  leaf(35, 14, 37 + s, 6);
  leaf(36, 16, 49 + s, 10);
  [[20, 30, 0], [46, 28, 16], [43, 42, 32]].forEach(q => {
    const t = (f + q[2]) % 48;
    const y = q[1] + t / 4;
    part(() => { ell(q[0] + 0.5, y + 0.8, 1.2, 1.7, 1); seg(q[0] + 0.5, y - 1.6, q[0] + 0.5, y, 0.3, 0.8, 1); }, 1);
  });
  if (f % 24 < 8) spark(58, 22, f % 24 < 4 ? 1.4 : 2.2);
  if ((f + 12) % 24 < 8) spark(9, 42, 2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return mango_lassi_mono;
}
]);
