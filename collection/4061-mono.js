window.pixelBatch("4061-mono",[
function(){
const moroccan_mint_tea_mono = (() => {
// モロッコミントティー（1bit・12fps・48コマ）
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
  const SV = [0.15, 1.3];
  part(() => {
    ell(34, 58, 27, 5, [0.2, 1.1]);
    ell(34, 57, 23, 3.2, 0.9);
    ell(34, 57.5, 20, 2.3, 0.6);
  });
  const tip = Math.sin(ph) * 1.2;
  turn(0.24 + Math.sin(ph) * 0.04, 18, 21, 0, tip, () => {
    part(() => {
      seg(10, 16, 6, 19, 1.8, 1.8, 0.75); seg(6, 19, 7, 27, 1.8, 1.8, 0.75); seg(7, 27, 11, 29, 1.8, 1.8, 0.75);
    });
    part(() => {
      seg(25, 26, 31, 20, 2.6, 1.8, 0.8); seg(31, 20, 37, 17, 1.8, 1.2, 0.8);
      line([[27, 23], [31.5, 19], [36, 16.8]], 1, 2);
    });
    part(() => {
      ell(18, 24, 11, 10, SV);
      tube(18, 31, 35, 6, 8, SV);
      rect(8, 22.6, 21, 3.4, 1);
      line([[7.5, 22.4], [28.5, 22.4]], 0);
      line([[7.5, 26.2], [28.5, 26.2]], 0);
      for (let x = 10; x < 28; x += 3) dot(x, 24.2, 0, 2);
      line([[11, 19], [13, 16.5], [16, 15.4]], 1, 2);
    });
    part(() => { tube(18, 9, 16, 2, 8, SV); ell(18, 8, 2.4, 2.4, [0.3, 1.2]); line([[11, 15.8], [25, 15.8]], 0); });
  });
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    pts.push([36.5 + 9 * t, 22 + tip + t * t * 18 - 1.5 * t]);
  }
  part(() => { for (let i = 0; i < 20; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.3, 1.5, 0.28); }, 1);
  for (let i = 0; i < 20; i++) if (((i - f) % 5 + 5) % 5 === 0) { dot(pts[i][0], pts[i][1], 1, 2); dot(pts[i][0], pts[i][1] + 0.8, 1, 2); }
  part(() => {
    tube(45, 37, 56, 11, 8.5, x => x < 39 ? 1 : 0.85);
    shape(34, 41, 56, 54, (x, y) => {
      const u = (x - 45) / (9.6 - (y - 41) * 0.16);
      if (Math.abs(u) > 1) return null;
      return 0.64 - Math.abs(u + 0.35) * 0.4;
    });
    tube(45, 47, 55, 10, 9, 0.08);
    line([[35.4, 47], [54.8, 47]], 1, 2);
    line([[36.4, 54.6], [53.8, 54.6]], 1, 2);
    for (let x = 39; x <= 52; x += 5.5) {
      poly([[x, 48.4], [x + 2.2, 51], [x, 53.6], [x - 2.2, 51]], 1);
      dot(x, 51, 0, 2);
    }
    ell(45, 57, 7.5, 1.8, [0.3, 1.2]);
  });
  part(() => { ell(45, 37, 11.5, 2.4, 1); ell(45, 37.5, 9.5, 1.3, 0.25); }, 1);
  line([[37, 39], [37.5, 45]], 1, 3);
  const s = Math.sin(ph * 2) * 0.8;
  const leaf = (x0, y0, x1, y1) => part(() => {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0) * 0.38, ny = (x1 - x0) * 0.38;
    poly([[x0, y0], [mx + nx, my + ny], [x1, y1], [mx - nx, my - ny]], 0.32);
    line([[x0, y0], [x1, y1]], 1);
  });
  leaf(49, 40, 58 + s, 30);
  leaf(50, 41, 60, 38 + s);
  leaf(40, 44, 36 + s, 40);
  for (let i = 0; i < 9; i++) {
    const t = (f + i * 7) % 24;
    const x = 39 + (i * 5) % 13, y = 40.3 - (t < 12 ? 1 : 0) - (i % 2);
    if (t < 18) {
      const big = i % 3 === 0 && t < 12;
      part(() => ell(x, y, big ? 1.4 : 0.9, big ? 1.4 : 0.9, 1), 1);
    }
  }
  for (let i = 0; i < 2; i++) {
    const t = ((f + i * 24) % 48) / 48;
    const x = 52 + i * 6 + Math.sin(t * 9) * 2, y = 30 - t * 18;
    part(() => seg(x, y, x + Math.sin(t * 9 + 1) * 1.8, y - 3.6, 0.6, 0.6, 1), 2);
  }
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return moroccan_mint_tea_mono;
},
function(){
const vanilla_milkshake_mono = (() => {
// ミルクシェイク（1bit・12fps・48コマ）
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
  part(() => { ell(34, 58.5, 15, 3, [0.35, 1.2]); ell(34, 57.5, 9, 1.4, 0.8); });
  part(() => { tube(34, 49, 57, 3, 3, [0.35, 1.25]); ell(34, 53, 4.6, 2.2, [0.35, 1.2]); });
  part(() => {
    for (let i = 0; i < 24; i++) {
      const t = i / 24;
      seg(39 + t * 14, 29 - t * 23, 39 + (t + 0.045) * 14, 29 - (t + 0.045) * 23, 2.1, 2.1, Math.floor(i / 3) % 2 ? 1 : 0.14);
    }
  });
  part(() => {
    shape(18, 25, 50, 50, (x, y) => {
      const t = (y - 25) / 25;
      const w = 15.5 - 9.5 * Math.pow(t, 2.2) - 1.2 * Math.sin(t * Math.PI);
      const u = (x - 34) / w;
      if (Math.abs(u) > 1) return null;
      const flute = Math.cos(Math.asin(Math.max(-1, Math.min(1, u))) * 9);
      if (Math.abs(u) > 0.89) return u < 0 ? 1 : 0.55;
      if (y > 47) return 0.5;
      if (flute < -0.93 && y > 28) return 0.1;
      return 1.22 - Math.abs(u + 0.36) * 0.55 + flute * 0.14;
    });
  });
  line([[23, 30], [24, 37], [25.4, 43]], 1, 3);
  part(() => { tube(34, 23, 26, 17, 16.5, 0.85); line([[17.5, 24], [30, 24]], 1, 2); });
  const WH = [0.6, 1.35];
  part(() => ell(34, 22, 14.5, 4.2, WH));
  part(() => { ell(33, 18.5, 11.5, 4.2, WH); line([[26, 20], [33, 21], [41, 19.5]], 0.45); });
  part(() => { ell(34.5, 15, 8, 3.8, WH); line([[30, 16.4], [36, 17.2], [40, 15.8]], 0.45); });
  part(() => ell(33, 12.5, 4.5, 2.8, WH));
  const d = (f % 48) / 48;
  part(() => seg(21, 25, 21, 27 + d * 7, 1.2, 1.5, 1), 1);
  const jig = Math.sin(ph * 3) * 1.4;
  part(() => seg(30 + jig, 9, 36, 5 + Math.abs(jig) * 0.5, 0.8, 0.7, 0), 1);
  part(() => {
    ell(29 + jig, 11, 4.8, 4.4, [-0.05, 0.55]);
    ell(27.3 + jig, 9.4, 1.4, 1.1, 1);
  });
  if (f % 24 < 8) spark(11, 17, f % 24 < 4 ? 1.4 : 2.2);
  if ((f + 12) % 24 < 8) spark(56, 36, 2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return vanilla_milkshake_mono;
},
function(){
const blooming_tea_mono = (() => {
// 工芸茶（1bit・12fps・48コマ）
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
  const open = 0.5 - 0.5 * Math.cos(ph);
  part(() => {
    seg(48, 27, 59, 28, 2.2, 2.2, 0.85); seg(59, 28, 60, 42, 2.2, 2.2, 0.85); seg(60, 42, 50, 49, 2.2, 2.2, 0.62);
    line([[52, 26.5], [59, 27.2]], 1, 2);
  });
  part(() => { seg(17, 45, 9, 36, 3.6, 2.4, 0.85); seg(9, 36, 6, 29, 2.4, 1.5, 0.85); line([[13, 39], [8, 33], [6, 29]], 1, 2); });
  part(() => tube(33, 55, 60, 15, 17, [0.02, 0.62]));
  part(() => {
    shape(11, 17, 55, 57, (x, y) => {
      const nx = (x - 33) / 21.5, ny = (y - 37) / 20;
      const d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (d > 0.86) return 0.78 - 0.45 * nx - 0.5 * ny;
      const surf = 25 + Math.sin(x * 0.4 + ph * 2) * 0.7;
      if (y < surf) return 1;
      if (y < surf + 1) return 0;
      return 1.02 - Math.hypot(x - 33, y - 37) / 48 - (y > 46 ? (y - 46) / 24 : 0);
    });
  });
  part(() => {
    ell(33, 49, 8, 5.5, [0, 0.45]);
    for (let i = 0; i < 6; i++) seg(33, 50, 22 + i * 4.4, 45 + Math.abs(i - 2.5) * 1.8, 1.2, 0.5, i % 2 ? 0.3 : 0.1);
    line([[28, 49], [33, 52], [38, 49]], 0.85);
  });
  const sway = Math.sin(ph * 2) * 0.8;
  const petal = (a, len, wid, tone, vein) => part(() => {
    const bx = 33, by = 46;
    const ex = bx + Math.sin(a) * len + sway, ey = by - Math.cos(a) * len;
    const mx = (bx + ex) / 2, my = (by + ey) / 2, nx = Math.cos(a) * wid, ny = Math.sin(a) * wid;
    poly([[bx, by], [mx - nx, my - ny], [ex - nx * 0.35, ey - ny * 0.35], [ex, ey], [ex + nx * 0.35, ey + ny * 0.35], [mx + nx, my + ny]], tone);
    line([[bx, by], [mx, my], [ex, ey]], vein);
  });
  const spread = 0.55 + open * 0.7;
  petal(-spread * 1.25, 13 + open * 2, 3.6, 0.52, 0);
  petal(spread * 1.25, 13 + open * 2, 3.6, 0.52, 0);
  petal(-spread * 0.6, 14 + open * 2, 3.6, 0.26, 1);
  petal(spread * 0.6, 14 + open * 2, 3.6, 0.26, 1);
  petal(0, 14 + open * 2, 3.4, 0.4, 1);
  petal(-spread * 0.85, 9, 2.8, 1, 0);
  petal(spread * 0.85, 9, 2.8, 1, 0);
  petal(0, 10, 2.8, 1, 0);
  part(() => { ell(33 + sway * 0.4, 43, 3, 2.6, 0.62); dot(32.4 + sway * 0.4, 42.2, 1, 2); dot(34 + sway * 0.4, 43.8, 0, 2); });
  for (let i = 0; i < 6; i++) {
    const t = ((f + i * 8) % 24) / 24;
    const x = 19 + (i * 11) % 29 + Math.sin(t * 7 + i), y = 46 - t * 18 - (i % 3) * 2;
    part(() => ell(x, y, i % 2 ? 1.2 : 0.8, i % 2 ? 1.2 : 0.8, 1), 1);
  }
  const gl = [];
  for (let y = 28; y < 43; y += 2) gl.push([33 - 18 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 37) / 18, 2))), y]);
  line(gl, 1, 3);
  part(() => { ell(33, 18, 12.5, 3.2, [0.3, 1.2]); ell(33, 16, 8, 2.8, [0.35, 1.3]); });
  part(() => ell(33, 11.5, 3.8, 3.4, [0.2, 1.3]));
  if (f % 24 < 8) spark(52, 14, f % 24 < 4 ? 1.4 : 2.2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return blooming_tea_mono;
},
function(){
const christmas_tree_mono = (() => {
// クリスマスツリー（1bit・12fps・48コマ）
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
  part(() => tube(34, 50, 57, 5, 5, [0, 0.55]));
  part(() => {
    tube(34, 56, 62, 12, 9, [0.15, 0.8]);
    rect(21, 55, 27, 3, 1);
    line([[21, 58], [47.5, 58]], 0);
    rect(32, 58.5, 5, 4, 0); rect(33, 59.3, 3, 2.6, 1);
  });
  const layer3 = (top, bot, hw) => part(() => {
    shape(34 - hw, top, 34 + hw, bot + 3, (x, y, px, py) => {
      const t = (y - top) / (bot - top);
      const w = hw * Math.pow(clamp(t), 0.92) + 1;
      const u = (x - 34) / w;
      if (Math.abs(x - 34) > w) return null;
      if (y > bot + 3 * Math.abs(Math.sin((x - 34) * Math.PI / 8)) - 1) return null;
      const k = (px + (x < 34 ? py : -py) + 600) % 7;
      const light = 0.55 - Math.abs(u + 0.4) * 0.45 - Math.max(0, t - 0.68) * 0.9;
      if (k < 2 && py % 5 < 3) return light > 0.2 ? 1 : 0.45;
      return light * 0.62;
    });
  });
  layer3(32, 51, 27);
  layer3(21, 38, 21);
  layer3(9, 25, 15);
  [[23, 46, 0], [44, 48, 1], [35, 41, 1], [52, 51, 0], [14, 51, 1], [27, 33, 1], [42, 34, 0], [31, 21, 0], [40, 22, 1]].forEach(q => {
    part(() => {
      if (q[2]) { ell(q[0], q[1], 2.8, 2.8, [0.55, 1.3]); }
      else { ell(q[0], q[1], 2.8, 2.8, 1); ell(q[0], q[1], 2, 2, (x, y, px, py) => (px + py) % 4 < 2 ? 0 : 1); }
      dot(q[0] - 1, q[1] - 1, 1, 2);
    });
  });
  const strings = [[24, 21, 45, 17, 2], [18, 34, 51, 28, 4], [11, 48, 57, 40, 5]];
  let n = 0;
  strings.forEach(s => {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      pts.push([s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t + Math.sin(t * Math.PI) * s[4]]);
    }
    line(pts.map(p => [p[0], p[1] + 0.8]), 1);
    for (let i = 0; i <= 8; i += 2) {
      const p = pts[i], lit = (n + Math.floor(f / 6)) % 3;
      part(() => ell(p[0] + 0.5, p[1] + 0.8, 1.5, 1.5, lit === 2 ? 0.45 : 1), 2);
      if ((f + n * 5) % 16 < 5) {
        dot(p[0] - 2, p[1] + 0.8, 1, 2); dot(p[0] + 3, p[1] + 0.8, 1, 2);
        dot(p[0] + 0.5, p[1] - 1.7, 1, 2); dot(p[0] + 0.5, p[1] + 3.3, 1, 2);
      }
      n++;
    }
  });
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.6 : 8.2;
    pts.push([34 + Math.cos(a) * r, 11 + Math.sin(a) * r]);
  }
  part(() => { poly(pts, 1); ell(34, 11, 3, 3, (x, y, px, py) => x + y > 46 && (px + py) % 2 ? 0 : 1); });
  const k = f % 16;
  if (k < 8) spark(k < 4 ? 43 : 25, k < 4 ? 5 : 6, 2);
  [[8, 17, 0], [59, 22, 16], [8, 37, 32]].forEach(q => { if ((f + q[2]) % 48 < 16) spark(q[0], q[1], (f + q[2]) % 16 < 8 ? 1.2 : 2); });
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return christmas_tree_mono;
},
function(){
const maneki_neko_mono = (() => {
// 招き猫（1bit・12fps・48コマ）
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
  const WH = [0.68, 1.35];
  const patch = (cx, cy, rx, ry, m, hx, hy, hr, hs) => shape(hx - hr, hy - hs, hx + hr, hy + hs, (x, y, px, py) => {
    const a = (x - cx) / rx, b = (y - cy) / ry, c = (x - hx) / hr, d = (y - hy) / hs;
    return a * a + b * b <= 0.96 && c * c + d * d <= 1 ? (typeof m === "function" ? m(x, y, px, py) : m) : null;
  });
  const OR = (x, y, px, py) => (px + py) % 4 < 2 && py % 2 === 0 ? 0 : 0.78;
  const INKC = 0.07;
  part(() => {
    ell(34, 58, 26, 5.5, [0, 0.55]);
    ell(34, 56.5, 21, 2.8, 0.45);
    line([[14, 58.5], [24, 61.5], [34, 62.3], [44, 61.5], [54, 58.5]], 1);
  });
  for (const x of [10, 58]) part(() => { ell(x, 59, 2.8, 2.8, [0.4, 1.3]); });
  part(() => { seg(48, 52, 57, 47, 3.6, 3.2, OR); seg(57, 47, 56, 40, 3.2, 2.6, OR); seg(56, 41, 56, 40, 2.6, 2.6, INKC); });
  part(() => {
    ell(35, 45, 16, 13, WH);
    patch(35, 45, 16, 13, OR, 48, 42, 8, 8);
    patch(35, 45, 16, 13, INKC, 50, 52, 6, 6);
  });
  part(() => ell(25, 54, 6, 4, WH));
  part(() => ell(46, 54, 6, 4, WH));
  for (const x of [23, 26.5, 44, 47.5]) line([[x, 55.5], [x, 57.5]], 0, 2);
  part(() => { poly([[20, 19], [21, 5], [32, 12]], OR); poly([[23, 14], [23, 9], [28, 12]], 1); line([[23, 14], [23, 9], [28, 12]], 0); });
  part(() => { poly([[50, 19], [49, 5], [38, 12]], INKC); poly([[47, 14], [47, 9], [42, 12]], 0.7); });
  part(() => {
    ell(35, 22, 17, 14, WH);
    patch(35, 22, 17, 14, OR, 22, 12, 11, 9);
    patch(35, 22, 17, 14, INKC, 49, 12, 9, 8);
  });
  for (const x of [28, 42]) line([[x - 3, 23], [x, 20.6], [x + 3, 23]], 0, 3);
  ell(25, 27, 2.8, 1.6, 0.62); ell(45, 27, 2.8, 1.6, 0.62);
  poly([[33.4, 24.8], [36.6, 24.8], [35, 26.8]], 0);
  line([[35, 26.5], [35, 27.5], [33.5, 29], [32, 27.8]], 0, 2);
  line([[35, 27.5], [36.5, 29], [38, 27.8]], 0, 2);
  for (const dir of [-1, 1]) {
    line([[35 + dir * 11, 26], [35 + dir * 20, 24]], 0);
    line([[35 + dir * 11, 28], [35 + dir * 20, 29]], 0);
  }
  const sw = Math.sin(ph * 4) * 1.6;
  part(() => { tube(35, 34, 37.4, 12.5, 13.5, 0.16); line([[24, 35], [34, 35.6], [46, 35]], 0.9); });
  part(() => {
    ell(37, 47, 7, 9, 1);
    ell(37, 47, 5.6, 7.6, 0);
    ell(37, 47, 4.8, 6.8, [0.6, 1.2]);
    for (const y of [43.5, 46.3, 49.1, 51.8]) line([[34.4, y], [40, y]], 0, 2);
    line([[37.2, 43.5], [37.2, 51.8]], 0, 2);
  });
  part(() => {
    ell(35 + sw, 39, 3.6, 3.6, [0.4, 1.3]);
    line([[32 + sw, 39.8], [38 + sw, 39.8]], 0);
    dot(35 + sw, 41.2, 0, 3);
  });
  part(() => ell(46, 47, 5, 3.8, WH));
  line([[42.5, 46], [44, 47], [42.5, 48]], 0);
  const beck = 0.5 - 0.5 * Math.cos(ph * 4);
  turn(-beck * 0.34, 21, 42, 0, 0, () => {
    part(() => { seg(23, 43, 15, 33, 4.8, 4.4, 1); seg(15, 33, 14, 24, 4.4, 4.6, 1); ell(14, 23, 5.5, 5.5, WH); seg(12, 34, 17, 41, 1.6, 1.6, OR); });
    ell(14, 25, 2.6, 2.1, 0.55);
    for (const x of [11, 14, 17]) ell(x, 20.6, 1, 1.2, 0.55);
  });
  if (f % 24 < 8) spark(58, 13, f % 24 < 4 ? 2 : 3);
  if ((f + 12) % 24 < 8) spark(7, 49, 2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return maneki_neko_mono;
},
function(){
const jack_o_lantern_mono = (() => {
// ジャックランタン（1bit・12fps・48コマ）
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
  const fl = Math.sin(ph * 3) * 0.6 + Math.sin(ph * 7) * 0.4;
  const lv = fl > 0.25 ? 2 : fl > -0.3 ? 1 : 0;
  part(() => {
    seg(34, 19, 33, 11, 4, 3, 0.2); seg(33, 11, 39, 7, 3, 2.4, 0.2);
    line([[32, 18], [31.8, 11], [34, 9.5]], 0.9, 2);
  });
  const rib = (cx, cy, rx, ry, k) => part(() => ell(cx, cy, rx, ry, (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const l = -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return 0.14 + (l + 0.3) * 0.64 * k;
  }));
  rib(19, 39, 13, 19, 1);
  rib(49, 39, 13, 19, 0.6);
  rib(26, 39.5, 12.5, 21, 0.95);
  rib(42, 39.5, 12.5, 21, 0.8);
  rib(34, 40, 11.5, 22, 0.95);
  const s = Math.sin(ph) * 1.2;
  part(() => { poly([[38, 17], [45, 10 + s], [53, 13 + s], [47, 19]], 0.36); line([[39, 17], [45, 14], [50, 13 + s]], 1); });
  const glow = (cx, cy) => (x, y) => {
    const d = Math.hypot(x - cx, (y - cy) * 1.2);
    return d < 4 + lv * 2.5 ? 1 : 1.12 - (d - 4 - lv * 2.5) * 0.045 - (2 - lv) * 0.08;
  };
  const face = (pts, cx, cy) => {
    part(() => part(() => poly(pts, 0)), 1);
    part(() => poly(pts, glow(cx, cy)), 1);
    line(pts.concat([pts[0]]), 0, 3);
  };
  face([[16, 35], [23, 25], [30, 35]], 23, 33);
  face([[38, 35], [45, 25], [52, 35]], 45, 33);
  face([[31, 40], [34, 35.6], [37, 40]], 34, 39);
  face([[13, 41], [18, 44], [21, 42], [24, 47], [29, 45], [32, 46], [36, 46], [39, 45], [44, 47], [47, 42], [50, 44], [55, 41], [51, 51], [44, 56], [41, 52], [37, 57], [31, 57], [27, 52], [24, 56], [17, 51]], 34, 50);
  const h = 6 + fl * 2.2, sx = Math.sin(ph * 4) * 1.2;
  line([[30.5, 55], [30, 52], [34 + sx, 54 - h], [38, 52], [37.5, 55]], 0, 2);
  [[7, 22, 0], [61, 20, 16], [60, 56, 32], [8, 56, 40]].forEach(q => {
    const t = (f + q[2]) % 24;
    if (t < 16) spark(q[0], q[1] - t / 4, t < 8 ? 1.2 : 2);
  });
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return jack_o_lantern_mono;
},
function(){
const mirror_ball_mono = (() => {
// ミラーボール（1bit・12fps・48コマ）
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
  for (let y = 4; y < 14; y += 5) {
    part(() => { ell(34, y + 1.5, 2.6, 3.2, [0.35, 1.2]); ell(34, y + 1.5, 0.9, 1.7, 0); });
  }
  part(() => tube(34, 13, 17, 5, 6, [0.2, 1.2]));
  const R = 22, cx = 34, cy = 38, rot = f / 48 * 4;
  part(() => {
    shape(cx - R, cy - R, cx + R, cy + R, (x, y, px, py) => {
      const nx = (x - cx) / R, ny = (y - cy) / R, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const lat = Math.asin(ny);
      const lon = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(Math.max(0.0001, 1 - ny * ny)))));
      const u = lon / (Math.PI / 8) - rot + 16, v = lat / (Math.PI / 12) + 6.5;
      const i = Math.floor(u), j = Math.floor(v);
      const fu = u - i, fv = v - j;
      const m = i % 4, h = (m * 7 + j * 5 + ((m * j) % 3)) % 9;
      let light = -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(1 - d);
      if (fv < 0.16 || (fu < 0.14 && Math.cos(lat) * Math.cos(lon) > 0.15)) return 0;
      light += (h % 4 - 1.5) * 0.18;
      if ((i + j * 2) % 4 === 0 && h % 2 === 0) {
        if (j % 2) return (px + py) % 4 < 2 ? 1 : 0;
        return fu > 0.3 && fu < 0.75 && fv > 0.35 && fv < 0.8 ? 1 : 0.12;
      }
      if (h === 4 && light > 0.3) return 1;
      if (fv < 0.34 && light > 0.15) return 1;
      return 0.08 + light * 0.95;
    });
  });
  const beams = [[7, 20, 0], [61, 25, 8], [8, 56, 16], [60, 56, 4], [55, 9, 12], [13, 8, 20]];
  beams.forEach(b => {
    const t = (f + b[2]) % 24;
    if (t < 14) spark(b[0], b[1], t < 4 || t > 9 ? 1.6 : 2.6);
    else mote(b[0], b[1], 1);
  });
  const k = f % 16;
  if (k < 8) spark(25, 29, k < 4 ? 2.6 : 4);
  else spark(44, 47, k < 12 ? 2.6 : 1.8);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return mirror_ball_mono;
},
function(){
const royal_throne_mono = (() => {
// 玉座（1bit・12fps・48コマ）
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
  const gold = (x, y) => {
    const u = (x - 34) / 18;
    return 0.86 - Math.abs(u + 0.4) * 0.45 + (Math.abs(u - 0.55) < 0.12 ? 0.3 : 0);
  };
  const GO = [0.3, 1.25], RD = [-0.05, 0.46];
  part(() => {
    ell(34, 23, 17, 12, gold);
    tube(34, 23, 41, 17, 17, gold);
  });
  part(() => {
    ell(34, 23, 12, 8, RD);
    tube(34, 23, 40, 12, 12, RD);
  });
  const rim = [[22, 39]];
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i * Math.PI / 12; rim.push([34 + Math.cos(a) * 14.6, 23 + Math.sin(a) * 10]); }
  rim.push([48.6, 39]);
  line(rim, 0);
  for (const q of [[29, 22], [39, 22], [34, 27], [29, 32], [39, 32]]) {
    ell(q[0] + 0.5, q[1] + 0.5, 1.4, 1.4, 0);
    dot(q[0], q[1], 1, 2);
  }
  for (const x of [16, 52]) part(() => { ell(x, 20, 4, 4, GO); dot(x - 1.3, 18.7, 1, 2); });
  part(() => {
    poly([[25, 13], [25, 5], [30, 9], [34, 3], [38, 9], [43, 5], [43, 13]], (x) => x < 31 ? 1 : x < 38 ? 0.8 : 0.55);
    rect(26, 11, 17, 2, 0.9);
    line([[26, 10.6], [42.5, 10.6]], 0);
  });
  part(() => { ell(34, 11, 3.4, 3.4, [0, 0.6]); ell(32.9, 9.9, 1.1, 1, 1); });
  part(() => {
    poly([[18, 39], [50, 39], [54, 45], [14, 45]], (x, y) => y < 40.6 ? 0.7 : 0.48 - Math.abs(x - 28) / 60);
    rect(14, 45, 41, 4, gold);
    line([[14, 45], [54.5, 45]], 0);
    line([[14, 48.6], [54.5, 48.6]], 0);
    for (let x = 18; x < 52; x += 6) ell(x + 0.5, 46.8, 1.3, 1.3, 0);
  });
  part(() => {
    poly([[24, 49], [44, 49], [40, 54], [34, 57], [28, 54]], 0.22);
    line([[24, 50], [28, 54], [34, 57], [40, 54], [44, 50]], 1, 2);
    ell(34, 52, 2.4, 2.4, GO);
  });
  for (const x of [17, 51]) {
    part(() => { tube(x, 48, 57, 4, 2.8, GO); ell(x, 59, 6, 3, GO); });
    for (const k of [-3, 0, 3]) line([[x + k, 59.5], [x + k, 61.8]], 0, 2);
  }
  for (const d of [-1, 1]) {
    const x = 34 + d * 20;
    part(() => tube(x, 33, 45, 2.6, 2.6, GO));
    part(() => {
      seg(34 + d * 15, 31, x + d * 2, 32, 3, 3.4, d < 0 ? 0.9 : 0.68);
      ell(x + d * 3, 33, 4.6, 4.2, GO);
    });
    ell(x + d * 3, 32.5, 1.7, 1.5, 0);
    dot(x + d * 3 - 0.5, 32, 1, 1);
    for (const k of [-2, 0, 2]) line([[x + d * 3 + k, 35], [x + d * 3 + k, 37]], 0, 2);
  }
  const path = [];
  for (let i = 0; i <= 14; i++) path.push([19, 40 - i * 1.2]);
  for (let i = 1; i < 24; i++) { const a = Math.PI + i * Math.PI / 24; path.push([34 + Math.cos(a) * 15, 23 + Math.sin(a) * 10.3]); }
  for (let i = 0; i <= 14; i++) path.push([49, 23 + i * 1.2]);
  const head = Math.floor(f / 48 * (path.length + 8));
  for (let i = 6; i >= 0; i--) {
    const p = path[head - i];
    if (p) mote(p[0], p[1], i < 2 ? 2 : 1);
  }
  if (f % 24 < 10) spark(34, 11, f % 24 < 5 ? 2.6 : 4);
  if ((f + 12) % 24 < 8) spark(58, 11, 2);
  if ((f + 4) % 24 < 8) spark(7, 22, 2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return royal_throne_mono;
},
function(){
const cat_tower_mono = (() => {
// キャットタワー（1bit・12fps・48コマ）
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
  const BG = [0.35, 1.1];
  const post = (x, y0, y1) => part(() => {
    tube(x, y0, y1, 4, 4, [0.4, 1.2]);
    for (let y = y0 + 1; y < y1; y += 2.6) line([[x - 4, y], [x, y + 0.9], [x + 4, y + 1.2]], 0);
  });
  const board = (cx, y, hw) => part(() => {
    tube(cx, y, y + 3, hw, hw, BG);
    ell(cx, y, hw, 2.8, 1);
    ell(cx - 1, y - 0.3, hw - 3, 1.6, 0.5);
  });
  board(34, 58, 27);
  post(22, 34, 57);
  post(48, 14, 57);
  board(48, 14, 13);
  part(() => {
    shape(36, 7, 60, 14, (x, y) => Math.abs(x - 48) <= 12 && y >= 8 + Math.sqrt(Math.max(0, 1 - Math.pow((x - 48) / 12, 2))) * 4 ? 0.62 - Math.abs(x - 43) / 34 : null);
    line([[36.5, 12], [42, 11.6], [48, 12], [54, 11.6], [59.5, 12]], 1);
  });
  board(48, 38, 12);
  part(() => {
    rect(9, 18, 27, 18, (x, y, px, py) => x > 30 ? 0.45 : x < 13 ? 1 : (px % 6 === 0 && py % 4 < 2) ? 0 : 0.84);
    rect(9, 34, 27, 2, 0.5);
    line([[30, 19], [30, 35]], 0);
  });
  part(() => {
    poly([[6, 19], [12, 12], [34, 12], [39, 19]], (x, y, px, py) => py % 5 === 0 ? 0 : (px + (py / 5 | 0) * 4) % 8 === 0 ? 0 : 0.5);
    rect(12, 12, 23, 1.6, 1);
    rect(6, 18, 34, 2, 0.15);
  });
  part(() => ell(22, 27, 8, 7.5, 0), 2, 2);
  const blink = f % 48 > 43 || (f % 48 > 20 && f % 48 < 23);
  const look = Math.round(Math.sin(ph));
  for (const x of [18.5, 25.5]) {
    if (blink) line([[x - 2, 26], [x + 2, 26]], 1, 2);
    else {
      ell(x, 25.5, 2.5, 2.9, 1);
      ell(x + look * 0.8, 25.5, 0.7, 2.1, 0);
      dot(x + look * 0.8 + 0.5, 24.4, 1, 1);
    }
  }
  poly([[21, 29.4], [23, 29.4], [22, 30.8]], 1);
  const a = Math.sin(ph * 2) * 0.55;
  const bx = 41 + Math.sin(a) * 9, by = 43 + Math.cos(a) * 7;
  line([[41, 41], [bx, by]], 0, 2);
  part(() => {
    ell(bx, by + 3, 4.2, 4.2, [0.05, 0.8]);
    for (let i = 0; i < 10; i++) { const k = i * Math.PI / 5; dot(bx + Math.cos(k) * 4.6, by + 3 + Math.sin(k) * 4.6, 0, 2); }
    line([[bx - 2, by + 1.5], [bx, by + 3], [bx + 2.5, by + 2]], 1);
    line([[bx - 2.5, by + 4], [bx + 1, by + 5.5]], 1);
  });
  ell(36, 53, 1.8, 1.4, 0);
  dot(34, 51.3, 0, 2); dot(36, 50.4, 0, 2); dot(38, 51.3, 0, 2);
  if (f % 24 < 8) spark(61, 26, f % 24 < 4 ? 1.4 : 2.2);
  if ((f + 12) % 24 < 8) spark(10, 48, 2);
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return cat_tower_mono;
},
function(){
const irori_hearth_mono = (() => {
// 囲炉裏（1bit・12fps・48コマ）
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
    rect(32, 5, 4, 15, (x) => x < 33.2 ? 1 : 0.62);
    for (const y of [8, 14]) line([[31.5, y], [35.5, y]], 0, 3);
  });
  part(() => { ell(34, 17, 8, 2.6, [0.1, 0.7]); poly([[41, 17], [47, 14], [46, 20]], 0.3); dot(29, 16, 1, 2); });
  part(() => {
    poly([[12, 40], [56, 40], [62, 56], [6, 56]], (x, y) => (Math.sin(y * 2.3 + x * 0.12) > 0.6 ? 0.55 : 0.22) - x / 400);
    rect(6, 56, 57, 5, 0.14);
    line([[6, 56], [62.5, 56]], 1);
    line([[12, 40.4], [56, 40.4]], 0.9);
  });
  part(() => {
    poly([[16, 43], [52, 43], [57, 54], [11, 54]], (x, y, px, py) => {
      const n = noise(px >> 1, py >> 1);
      return n < 0.1 ? 0 : n > 0.8 ? 1 : y < 45 ? 0.55 : 0.82;
    });
  });
  const coals = [[27, 50], [34, 48], [41, 50], [31, 52], [38, 53], [46, 51], [23, 52]];
  coals.forEach((q, i) => {
    const heat = 0.5 + 0.5 * Math.sin(ph * 3 + i * 2.1);
    part(() => {
      ell(q[0], q[1], 4, 2.6, 0.06);
      ell(q[0], q[1] - 0.3, 2.4, 1.4, heat > 0.6 ? 1 : heat > 0.3 ? 0.62 : 0.3);
      line([[q[0] - 2, q[1] - 1], [q[0], q[1]], [q[0] + 1.5, q[1] - 1]], 0);
    });
  });
  for (let i = 0; i < 4; i++) {
    const bx = 26.5 + i * 5.2, h = (i % 2 ? 5.4 : 7) + Math.sin(ph * 4 + i * 1.7) * 1.4, w = Math.sin(ph * 3 + i) * 1.3;
    part(() => {
      poly([[bx - 1, 49.8], [bx - 2, 47.8], [bx - 1.4, 45.8], [bx + w, 49 - h - 1], [bx + 0.2 + w * 0.3, 45.6], [bx + 1.6, 46.4], [bx + 2, 48], [bx + 1, 49.8]], 1);
      poly([[bx - 0.9, 49.6], [bx + w * 0.3, 46.4], [bx + 0.9, 49.6]], 0.3);
    }, 2);
  }
  part(() => { line([[23, 29], [34, 20], [45, 29]], 0, 3); }, 1, 2);
  part(() => {
    shape(20, 29, 48, 42, (x, y) => {
      const nx = (x - 34) / 14, ny = (y - 30) / 12, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return (-0.4 * nx - 0.35 * ny + 0.6 * Math.sqrt(1 - d)) * 0.62 - 0.08;
    });
    rect(19, 29, 31, 2, 0.35);
    line([[19, 29], [49, 29]], 1);
    line([[23.5, 33], [25.5, 37], [29, 39.5]], 1, 2);
  });
  part(() => {
    ell(34, 28, 12, 3, [0.15, 0.8]);
    rect(30, 24, 9, 2, 0.6);
    line([[30.5, 24], [38.5, 24]], 1);
    for (const x of [32, 36]) line([[x, 25.5], [x, 27]], 0, 2);
  });
  const fish = (x0, y0, d) => {
    part(() => seg(x0, y0 + 13, x0 + d * 4, y0 - 5, 0.8, 0.8, 0.9), 1);
    part(() => {
      const ax = x0 + d * 0.8, ay = y0 + 9, bx = x0 + d * 3.4, by = y0 - 2;
      seg(ax, ay, (ax + bx) / 2, (ay + by) / 2, 1.2, 3.6, 0.9);
      seg((ax + bx) / 2, (ay + by) / 2, bx, by, 3.6, 1.8, 0.9);
      poly([[ax - 3, ay + 3], [ax, ay - 2], [ax + 3, ay + 3]], 0.55);
      line([[ax - 1, ay - 3], [bx - 1.5, by]], 0.5, 2);
      for (const t of [0.3, 0.55]) line([[ax + (bx - ax) * t - 2, ay + (by - ay) * t], [ax + (bx - ax) * t + 2, ay + (by - ay) * t + 1]], 0, 2);
      dot(bx - 0.4, by + 0.4, 0, 2);
    });
  };
  fish(12, 40, 1);
  fish(56, 40, -1);
  for (let i = 0; i < 3; i++) {
    const t = ((f + i * 16) % 48) / 48;
    const side = i % 2 ? 1 : -1;
    const x = 34 + side * (10 + t * 6) + Math.sin(t * 8 + i) * 2, y = 25 - t * 17;
    const r = 1 + Math.sin(t * Math.PI) * 2;
    part(() => { ell(x, y, r, r * 0.8, 1); ell(x + r * 0.7, y - r * 0.6, r * 0.7, r * 0.6, 1); }, 2);
  }
  for (let i = 0; i < 4; i++) {
    const t = ((f + i * 12) % 24) / 24;
    mote(20 + i * 9 + Math.sin(t * 9 + i) * 2, 47 - t * 13, 1);
  }
}
return function(frame = 0) {
  render(((Math.floor(frame) % 48) + 48) % 48);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return irori_hearth_mono;
}
]);
