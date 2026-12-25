window.pixelBatch("4071-hi",[
function(){
const american_football_hi = (() => {
// アメフトボール　12fps・48コマ
const S = 164, K = 2.36, OF = 82 - 34 * K;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
const INK = C("#24152a");
// キー色を補間して多段階の階調を作る
function ramp(list, n = 12) {
  const p = list.split(" ").map(h => parseInt(h, 16)), r = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) * (p.length - 1), k = Math.min(p.length - 2, Math.floor(t)), f = t - k;
    const mix = s => Math.round(((p[k] >> s) & 255) * (1 - f) + ((p[k + 1] >> s) & 255) * f);
    r.push((0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0);
  }
  return r;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function pick(r, v, x, y) {
  if (typeof r === "number") return r;
  const k = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// 質感（明度の増減を返す）

let G = new Uint32Array(S * S), P = [], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
let T = { c: 1, s: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
const pool = [], layers = {};
let depth = 0;

function set(x, y, c) {
  if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
  G[y * S + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function turn(a, ox, oy, tx, ty, fn) {
  const old = T;
  T = { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty };
  fn();
  T = old;
}
// 論理座標（68基準）から画素座標へ
function map(u, v) {
  const dx = u - T.ox, dy = v - T.oy;
  return [(T.ox + T.tx + dx * T.c - dy * T.s) * K + OF, (T.oy + T.ty + dx * T.s + dy * T.c) * K + OF];
}
function shape(x0, y0, x1, y1, fn) {
  const q = [map(x0, y0), map(x1, y0), map(x0, y1), map(x1, y1)];
  const a = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
  const e = Math.min(S - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
  const b = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
  const h = Math.min(S - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
  const { c, s, ox, oy, tx, ty } = T;
  for (let y = b; y <= h; y++) {
    const dy = (y - OF) / K - oy - ty;
    for (let x = a; x <= e; x++) {
      const dx = (x - OF) / K - ox - tx;
      const u = ox + dx * c + dy * s, v = oy - dx * s + dy * c;
      if (u < x0 || u > x1 || v < y0 || v > y1) continue;
      const col = fn(u, v, x, y);
      if (col) set(x, y, col);
    }
  }
}
function ell(cx, cy, rx, ry, r, tex, bias = 0) {
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
    const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof r === "number") return r;
    let l = -0.34 * nx - 0.46 * ny + 0.68 * Math.sqrt(1 - d) + 0.06 + bias;
    if (d > 0.76 && nx + ny > 0.5) l += 0.13;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
function tube(cx, y0, y1, w0, w1, r, tex, bias = 0) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (u, v, x, y) => {
    const w = w0 + (w1 - w0) * (y1 === y0 ? 0 : (v - y0) / (y1 - y0)), n = (u - cx) / (w || 1);
    if (n > 1 || n < -1) return 0;
    let l = 0.98 - Math.abs(n + 0.36) * 0.7 + bias;
    if (n > 0.8) l += 0.14;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
// 丸棒（太さ変化つき、陰影あり）
function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
    let t = ((u - x0) * ax + (v - y0) * ay) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const rr = r0 + (r1 - r0) * t, nx = (u - x0 - t * ax) / rr, ny = (v - y0 - t * ay) / rr, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof r === "number") return r;
    let l = -0.34 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d) + 0.14 + bias;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
function poly(p, c) {
  let a = 99, b = 99, e = -99, h = -99;
  for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
  const n = p.length;
  shape(a, b, e, h, (u, v, x, y) => {
    let inside = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return !inside ? 0 : typeof c === "function" ? c(u, v, x, y) : c;
  });
}
function box(x0, y0, w, h, c) {
  shape(x0, y0, x0 + w, y0 + h, typeof c === "function" ? c : () => c);
}
// 1画素幅の線
function line(x0, y0, x1, y1, c, w = 1) {
  const a = map(x0, y0), b = map(x1, y1);
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + j, y + k, c);
  }
}
function dot(u, v, c, w = 2, h = w) {
  const p = map(u, v), x = Math.round(p[0] - w / 2), y = Math.round(p[1] - h / 2);
  for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
}
function scratch(fn) {
  const save = [G, bx0, by0, bx1, by1];
  const t = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  depth++;
  G = t; bx0 = by0 = S; bx1 = by1 = -1;
  fn();
  const res = { top: t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
  depth--;
  [G, bx0, by0, bx1, by1] = save;
  return res;
}
// 重ねた部品の境目に縁取りを付けて合成する
function part(fn, edge = INK) {
  const r = scratch(fn), t = r.top;
  if (r.x1 < 0) return;
  for (let y = r.y0 - 1; y <= r.y1 + 1; y++) {
    for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
      const i = y * S + x;
      if (t[i]) set(x, y, t[i]);
      else if (edge && G[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) set(x, y, edge);
    }
  }
  for (let y = r.y0; y <= r.y1; y++) t.fill(0, y * S + r.x0, y * S + r.x1 + 1);
}
// 動かない部品は初回だけ描いて使い回す
function still(key, fn, edge = INK) {
  let l = layers[key];
  if (!l) {
    const r = scratch(fn), t = r.top, idx = [], col = [], rim = [];
    for (let y = r.y0 - 1; r.x1 >= 0 && y <= r.y1 + 1; y++) {
      for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
        const i = y * S + x;
        if (t[i]) { idx.push(i); col.push(t[i]); }
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) rim.push(i);
      }
    }
    t.fill(0);
    l = layers[key] = { idx, col, rim, x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 };
  }
  if (edge) for (let k = 0; k < l.rim.length; k++) { const i = l.rim[k]; if (G[i]) G[i] = edge; }
  for (let k = 0; k < l.idx.length; k++) G[l.idx[k]] = l.col[k];
  bx0 = Math.min(bx0, l.x0 - 1); by0 = Math.min(by0, l.y0 - 1);
  bx1 = Math.max(bx1, l.x1 + 1); by1 = Math.max(by1, l.y1 + 1);
}
// 輪郭の後に重ねる光の粒
function glint(u, v, c, w = 2) {
  const p = map(u, v);
  P.push([Math.round(p[0]), Math.round(p[1]), c, w]);
}
function sparkle(u, v, r, c, c2) {
  const p = map(u, v), x = Math.round(p[0]), y = Math.round(p[1]), n = Math.round(r * 2.2);
  P.push([x - 1, y - 1, c, 3]);
  for (let k = 2; k <= n; k++) {
    const col = k > n * 0.6 ? c2 : c;
    P.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
  }
  if (n > 4) P.push([x - 2, y - 2, c2, 1], [x + 2, y - 2, c2, 1], [x - 2, y + 2, c2, 1], [x + 2, y + 2, c2, 1]);
}
const rim = c => (0xff000000 | (((((c >>> 16) & 255) * 0.22 + 31) | 0) << 16) | (((((c >>> 8) & 255) * 0.2 + 17) | 0) << 8) | (((c & 255) * 0.22 + 27) | 0)) >>> 0;

function render(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  G.fill(0);
  P = [];
  scene(f, f * Math.PI / 24);
  out.set(G);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
      if (G[i]) continue;
      const n = G[i - 1] || G[i + 1] || G[i - S] || G[i + S];
      if (n) out[i] = rim(n);
    }
  }
  for (const q of P) {
    for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
      const x = q[0] + k, y = q[1] + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = q[2];
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

const BR = ramp("2c0c08 3c140c 642410 8c3818 b45424 dc7c3c f8ac70", 16);
const WH = ramp("70749c 8c90b4 c6cae2 eef0fa ffffff", 10);
const SEAM = C("#4c1c0c"), WHITE = C("#ffffff"), WIND = C("#8cb4e8"), Y2 = C("#ffcb3d");

function scene(f, ph) {
  const bob = Math.sin(ph * 2) * 2, L = 29, W = 17, spin = ph * 2;
  turn(-0.5, 34, 34, 0, bob, () => {
    part(() => {
      shape(34 - L, 34 - W, 34 + L, 34 + W, (u, v, x, y) => {
        const t = (u - 34) / L, h = W * Math.pow(Math.max(0, 1 - t * t), 0.82), dy = v - 34;
        if (Math.abs(dy) > h || h < 0.5) return 0;
        const ny = dy / h;
        const band = Math.abs(Math.abs(u - 34 - ny * ny * 2 * Math.sign(u - 34)) - 17);
        if (band < 1.8) return pick(WH, 0.78 - ny * 0.52 - (band > 1.35 ? 0.2 : 0) + (hash(x, y) - 0.5) * 0.1, x, y);
        let l = -0.18 * t - 0.5 * ny + 0.54 * Math.sqrt(Math.max(0, 1 - ny * ny)) + 0.08;
        if (ny > 0.78) l += 0.14;
        // 回転して流れる革の継ぎ目とステッチ
        const ang = Math.asin(Math.max(-1, Math.min(1, ny)));
        for (let k = 0; k < 4; k++) {
          const a = spin + k * Math.PI / 2 + Math.PI / 4;
          if (Math.cos(a) > 0.1) {
            const off = dy - Math.sin(a) * h;
            if (Math.abs(off) < 0.32) return BR[1];
            if (off < -0.32 && off > -0.8) l += 0.18;
            if (Math.abs(Math.abs(off) - 1.3) < 0.24 && Math.floor(u * 1.1) % 2 === 0) return BR[9];
          }
        }
        // 表面の粒（ボールと一緒に回る）
        const gr = hash(Math.floor(u * 1.5), Math.floor((ang - spin) * 11));
        l += gr > 0.8 ? -0.13 : gr < 0.1 ? 0.09 : 0;
        return pick(BR, l, x, y);
      });
    });
    if (Math.cos(spin) > -0.25) {
      const sy = 34 + Math.sin(spin) * 11, th = Math.max(0.35, Math.cos(spin));
      part(() => {
        box(22.6, sy - 0.2, 23.4, 1.6 * th + 0.3, (u, v, x, y) => pick(WH, 0.86 - (v - sy) * 0.14, x, y));
        for (let x = 24; x <= 44; x += 4) {
          cap(x + 0.8, sy - 3.4 * th, x + 0.8, sy + 3.8 * th, 0.95, 0.95, WH, null, 0.14);
        }
      }, SEAM);
      for (let x = 24; x <= 44; x += 4) { dot(x + 0.8, sy - 3.2 * th, BR[2], 1); dot(x + 0.8, sy + 3.6 * th, BR[2], 1); }
    }
    for (let i = 0; i <= 20; i++) { const u = 17 + i * 0.6, t = (u - 34) / L; dot(u, 34 - W * Math.pow(1 - t * t, 0.82) * 0.66, BR[i > 4 && i < 16 ? 14 : 12]); }
  });
  [[9, 39], [14, 47], [23, 54], [32, 59]].forEach((b, i) => {
    const t = ((f + i * 6) % 24) / 24, x = b[0] + 4 - t * 7, y = b[1] + t * 3.5 + bob * 0.5, n = 6 - t * 4;
    for (let k = 0; k < n; k += 0.45) glint(x - k, y + k * 0.55, k < 2 ? WHITE : WIND, k < n * 0.5 ? 2 : 1);
  });
  if (f % 24 < 8) sparkle(13, 13, f % 24 < 4 ? 1.8 : 2.8, WHITE, Y2);
  if ((f + 12) % 24 < 8) sparkle(56, 52, 1.8, WHITE, Y2);
}

return render;
})();
return american_football_hi;
},
function(){
const boccia_ball_hi = (() => {
// ボッチャボール　12fps・48コマ
const S = 164, K = 2.36, OF = 82 - 34 * K;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
const INK = C("#24152a");
// キー色を補間して多段階の階調を作る
function ramp(list, n = 12) {
  const p = list.split(" ").map(h => parseInt(h, 16)), r = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) * (p.length - 1), k = Math.min(p.length - 2, Math.floor(t)), f = t - k;
    const mix = s => Math.round(((p[k] >> s) & 255) * (1 - f) + ((p[k + 1] >> s) & 255) * f);
    r.push((0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0);
  }
  return r;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function pick(r, v, x, y) {
  if (typeof r === "number") return r;
  const k = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// 質感（明度の増減を返す）
const leather = (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.13 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.08;

let G = new Uint32Array(S * S), P = [], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
let T = { c: 1, s: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
const pool = [], layers = {};
let depth = 0;

function set(x, y, c) {
  if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
  G[y * S + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function turn(a, ox, oy, tx, ty, fn) {
  const old = T;
  T = { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty };
  fn();
  T = old;
}
// 論理座標（68基準）から画素座標へ
function map(u, v) {
  const dx = u - T.ox, dy = v - T.oy;
  return [(T.ox + T.tx + dx * T.c - dy * T.s) * K + OF, (T.oy + T.ty + dx * T.s + dy * T.c) * K + OF];
}
function shape(x0, y0, x1, y1, fn) {
  const q = [map(x0, y0), map(x1, y0), map(x0, y1), map(x1, y1)];
  const a = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
  const e = Math.min(S - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
  const b = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
  const h = Math.min(S - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
  const { c, s, ox, oy, tx, ty } = T;
  for (let y = b; y <= h; y++) {
    const dy = (y - OF) / K - oy - ty;
    for (let x = a; x <= e; x++) {
      const dx = (x - OF) / K - ox - tx;
      const u = ox + dx * c + dy * s, v = oy - dx * s + dy * c;
      if (u < x0 || u > x1 || v < y0 || v > y1) continue;
      const col = fn(u, v, x, y);
      if (col) set(x, y, col);
    }
  }
}
function ell(cx, cy, rx, ry, r, tex, bias = 0) {
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
    const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof r === "number") return r;
    let l = -0.34 * nx - 0.46 * ny + 0.68 * Math.sqrt(1 - d) + 0.06 + bias;
    if (d > 0.76 && nx + ny > 0.5) l += 0.13;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
function tube(cx, y0, y1, w0, w1, r, tex, bias = 0) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (u, v, x, y) => {
    const w = w0 + (w1 - w0) * (y1 === y0 ? 0 : (v - y0) / (y1 - y0)), n = (u - cx) / (w || 1);
    if (n > 1 || n < -1) return 0;
    let l = 0.98 - Math.abs(n + 0.36) * 0.7 + bias;
    if (n > 0.8) l += 0.14;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
// 丸棒（太さ変化つき、陰影あり）
function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
    let t = ((u - x0) * ax + (v - y0) * ay) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const rr = r0 + (r1 - r0) * t, nx = (u - x0 - t * ax) / rr, ny = (v - y0 - t * ay) / rr, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof r === "number") return r;
    let l = -0.34 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d) + 0.14 + bias;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
function poly(p, c) {
  let a = 99, b = 99, e = -99, h = -99;
  for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
  const n = p.length;
  shape(a, b, e, h, (u, v, x, y) => {
    let inside = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return !inside ? 0 : typeof c === "function" ? c(u, v, x, y) : c;
  });
}
function box(x0, y0, w, h, c) {
  shape(x0, y0, x0 + w, y0 + h, typeof c === "function" ? c : () => c);
}
// 1画素幅の線
function line(x0, y0, x1, y1, c, w = 1) {
  const a = map(x0, y0), b = map(x1, y1);
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + j, y + k, c);
  }
}
function dot(u, v, c, w = 2, h = w) {
  const p = map(u, v), x = Math.round(p[0] - w / 2), y = Math.round(p[1] - h / 2);
  for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
}
function scratch(fn) {
  const save = [G, bx0, by0, bx1, by1];
  const t = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  depth++;
  G = t; bx0 = by0 = S; bx1 = by1 = -1;
  fn();
  const res = { top: t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
  depth--;
  [G, bx0, by0, bx1, by1] = save;
  return res;
}
// 重ねた部品の境目に縁取りを付けて合成する
function part(fn, edge = INK) {
  const r = scratch(fn), t = r.top;
  if (r.x1 < 0) return;
  for (let y = r.y0 - 1; y <= r.y1 + 1; y++) {
    for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
      const i = y * S + x;
      if (t[i]) set(x, y, t[i]);
      else if (edge && G[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) set(x, y, edge);
    }
  }
  for (let y = r.y0; y <= r.y1; y++) t.fill(0, y * S + r.x0, y * S + r.x1 + 1);
}
// 動かない部品は初回だけ描いて使い回す
function still(key, fn, edge = INK) {
  let l = layers[key];
  if (!l) {
    const r = scratch(fn), t = r.top, idx = [], col = [], rim = [];
    for (let y = r.y0 - 1; r.x1 >= 0 && y <= r.y1 + 1; y++) {
      for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
        const i = y * S + x;
        if (t[i]) { idx.push(i); col.push(t[i]); }
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) rim.push(i);
      }
    }
    t.fill(0);
    l = layers[key] = { idx, col, rim, x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 };
  }
  if (edge) for (let k = 0; k < l.rim.length; k++) { const i = l.rim[k]; if (G[i]) G[i] = edge; }
  for (let k = 0; k < l.idx.length; k++) G[l.idx[k]] = l.col[k];
  bx0 = Math.min(bx0, l.x0 - 1); by0 = Math.min(by0, l.y0 - 1);
  bx1 = Math.max(bx1, l.x1 + 1); by1 = Math.max(by1, l.y1 + 1);
}
// 輪郭の後に重ねる光の粒
function glint(u, v, c, w = 2) {
  const p = map(u, v);
  P.push([Math.round(p[0]), Math.round(p[1]), c, w]);
}
function sparkle(u, v, r, c, c2) {
  const p = map(u, v), x = Math.round(p[0]), y = Math.round(p[1]), n = Math.round(r * 2.2);
  P.push([x - 1, y - 1, c, 3]);
  for (let k = 2; k <= n; k++) {
    const col = k > n * 0.6 ? c2 : c;
    P.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
  }
  if (n > 4) P.push([x - 2, y - 2, c2, 1], [x + 2, y - 2, c2, 1], [x - 2, y + 2, c2, 1], [x + 2, y + 2, c2, 1]);
}
const rim = c => (0xff000000 | (((((c >>> 16) & 255) * 0.22 + 31) | 0) << 16) | (((((c >>> 8) & 255) * 0.2 + 17) | 0) << 8) | (((c & 255) * 0.22 + 27) | 0)) >>> 0;

function render(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  G.fill(0);
  P = [];
  scene(f, f * Math.PI / 24);
  out.set(G);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
      if (G[i]) continue;
      const n = G[i - 1] || G[i + 1] || G[i - S] || G[i + S];
      if (n) out[i] = rim(n);
    }
  }
  for (const q of P) {
    for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
      const x = q[0] + k, y = q[1] + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = q[2];
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

const RD = ramp("30040e 54081c 8c1028 c01c34 e83c44 ff7c74 ffc0b8", 16);
const BL = ramp("060e30 0c1c54 14348c 2054c0 3c80e8 80b8ff d0e8ff", 16);
const WH = ramp("6c7498 8890b4 bcc4dc e4e8f4 ffffff", 14);
const FL = ramp("8890b0 b8c0d8 ccd4e8", 6);
const WHITE = C("#ffffff"), Y2 = C("#ffcb3d"), PINK = C("#ff8c80"), B5 = C("#80b8ff");

// 縫い合わせのある柔らかい革球
function ball(cx, cy, r, rp, rot) {
  const pan = [];
  for (let k = 0; k < 2; k++) { const a = rot + k * Math.PI / 2; pan.push([Math.cos(a), Math.sin(a), Math.sin(k * 1.9 + rot) * 0.55]); }
  part(() => {
    shape(cx - r, cy - r, cx + r, cy + r, (u, v, x, y) => {
      const nx = (u - cx) / r, ny = (v - cy) / r, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let l = -0.34 * nx - 0.46 * ny + 0.64 * Math.sqrt(1 - d) + 0.05 + leather(x, y) * 0.8;
      if (d > 0.72 && nx + ny > 0.45) l += 0.14;
      for (const [c, s, bend] of pan) {
        const a = nx * c + ny * s, b = -nx * s + ny * c;
        const off = b - bend * Math.sqrt(Math.max(0, 1 - a * a));
        if (Math.abs(off) < 0.6 / r) { l -= 0.24; break; }
        if (off > 0 && off < 1.15 / r) l += 0.1;
        if (Math.abs(Math.abs(off) - 1.6 / r) < 0.34 / r && Math.floor(a * r * 1.2 + 20) % 2 === 0) { l += 0.2; break; }
      }
      return pick(rp, l, x, y);
    });
    ell(cx - r * 0.38, cy - r * 0.46, r * 0.22, r * 0.15, rp[rp.length - 2]);
    dot(cx - r * 0.42, cy - r * 0.5, WHITE);
  });
}

function scene(f, ph) {
  still("floor", () => {
    shape(7, 48, 61, 60, (u, v, x, y) => {
      const d = Math.hypot((u - 34) / 27, (v - 54) / 6);
      return d > 1 ? 0 : pick(FL, d * 0.9 + (hash(x, y) - 0.5) * 0.2, x, y);
    });
    ell(20, 42, 9, 2.4, FL[0]); ell(48, 37.6, 8.6, 2.2, FL[0]); ell(51, 52, 9, 2.4, FL[0]);
  }, 0);
  still("rest", () => {
    ball(20, 33, 10, BL, 0.6);
    ball(48, 29, 9.5, RD, 2.2);
    ball(51, 43, 9.5, BL, 1.4);
  });
  const nudge = f >= 20 && f < 26 ? [1, 2, 2, 1, 1, 0][f - 20] : 0;
  ball(36 + nudge, 45, 6.3, WH, 0.3 + nudge * 0.2);
  const t = f < 20 ? f / 20 : f < 36 ? 1 : 1 - (f - 36) / 12;
  const e = f < 20 ? 1 - (1 - t) * (1 - t) : t * t * (3 - 2 * t);
  const x = 13 + 8 * e + 2;
  ell(x + 1, 57, 8.6, 2, FL[0]);
  ball(x, 48, 10, RD, (x - 21) / 5);
  if (f > 1 && f < 15) {
    for (let k = 0; k < 3; k++) { const n = 4 - k % 2; for (let i = 0; i < n; i += 0.45) glint(x - 12 - i, 44 + k * 5, i < 2 ? WHITE : PINK, 2); }
  }
  if (f >= 19 && f < 29) sparkle(30 + (f > 23 ? 1 : 0), 37, f < 22 ? 1.8 : f < 26 ? 3.4 : 1.8, WHITE, Y2);
  if (f % 24 < 8) sparkle(10, 17, f % 24 < 4 ? 1.2 : 2.2, WHITE, B5);
  if ((f + 12) % 24 < 8) sparkle(59.6, 17, 1.8, WHITE, Y2);
}

return render;
})();
return boccia_ball_hi;
},
function(){
const climbing_wall_hi = (() => {
// ボルダリング壁　12fps・48コマ
const S = 164, K = 2.36, OF = 82 - 34 * K;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
const INK = C("#24152a");
// キー色を補間して多段階の階調を作る
function ramp(list, n = 12) {
  const p = list.split(" ").map(h => parseInt(h, 16)), r = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) * (p.length - 1), k = Math.min(p.length - 2, Math.floor(t)), f = t - k;
    const mix = s => Math.round(((p[k] >> s) & 255) * (1 - f) + ((p[k + 1] >> s) & 255) * f);
    r.push((0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0);
  }
  return r;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function pick(r, v, x, y) {
  if (typeof r === "number") return r;
  const k = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// 質感（明度の増減を返す）
const wood = (x, y) => Math.sin(y * 0.9 + noise(x * 0.05, y * 0.12) * 9) * 0.07 + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14;
const weave = (x, y) => ((x + y * 2) % 4 === 0 ? -0.09 : (x * 2 + y) % 5 === 0 ? 0.07 : 0);
const stone = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) - 0.5) * 0.12;
const metal = (x, y) => Math.sin((x + y * 0.25) * 0.23) * 0.11 + (hash(x, 7) - 0.5) * 0.07;

let G = new Uint32Array(S * S), P = [], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
let T = { c: 1, s: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
const pool = [], layers = {};
let depth = 0;

function set(x, y, c) {
  if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
  G[y * S + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function turn(a, ox, oy, tx, ty, fn) {
  const old = T;
  T = { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty };
  fn();
  T = old;
}
// 論理座標（68基準）から画素座標へ
function map(u, v) {
  const dx = u - T.ox, dy = v - T.oy;
  return [(T.ox + T.tx + dx * T.c - dy * T.s) * K + OF, (T.oy + T.ty + dx * T.s + dy * T.c) * K + OF];
}
function shape(x0, y0, x1, y1, fn) {
  const q = [map(x0, y0), map(x1, y0), map(x0, y1), map(x1, y1)];
  const a = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
  const e = Math.min(S - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
  const b = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
  const h = Math.min(S - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
  const { c, s, ox, oy, tx, ty } = T;
  for (let y = b; y <= h; y++) {
    const dy = (y - OF) / K - oy - ty;
    for (let x = a; x <= e; x++) {
      const dx = (x - OF) / K - ox - tx;
      const u = ox + dx * c + dy * s, v = oy - dx * s + dy * c;
      if (u < x0 || u > x1 || v < y0 || v > y1) continue;
      const col = fn(u, v, x, y);
      if (col) set(x, y, col);
    }
  }
}
function ell(cx, cy, rx, ry, r, tex, bias = 0) {
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
    const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof r === "number") return r;
    let l = -0.34 * nx - 0.46 * ny + 0.68 * Math.sqrt(1 - d) + 0.06 + bias;
    if (d > 0.76 && nx + ny > 0.5) l += 0.13;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
function tube(cx, y0, y1, w0, w1, r, tex, bias = 0) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (u, v, x, y) => {
    const w = w0 + (w1 - w0) * (y1 === y0 ? 0 : (v - y0) / (y1 - y0)), n = (u - cx) / (w || 1);
    if (n > 1 || n < -1) return 0;
    let l = 0.98 - Math.abs(n + 0.36) * 0.7 + bias;
    if (n > 0.8) l += 0.14;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
// 丸棒（太さ変化つき、陰影あり）
function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
    let t = ((u - x0) * ax + (v - y0) * ay) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const rr = r0 + (r1 - r0) * t, nx = (u - x0 - t * ax) / rr, ny = (v - y0 - t * ay) / rr, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof r === "number") return r;
    let l = -0.34 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d) + 0.14 + bias;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
function poly(p, c) {
  let a = 99, b = 99, e = -99, h = -99;
  for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
  const n = p.length;
  shape(a, b, e, h, (u, v, x, y) => {
    let inside = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return !inside ? 0 : typeof c === "function" ? c(u, v, x, y) : c;
  });
}
function box(x0, y0, w, h, c) {
  shape(x0, y0, x0 + w, y0 + h, typeof c === "function" ? c : () => c);
}
// 1画素幅の線
function line(x0, y0, x1, y1, c, w = 1) {
  const a = map(x0, y0), b = map(x1, y1);
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + j, y + k, c);
  }
}
function dot(u, v, c, w = 2, h = w) {
  const p = map(u, v), x = Math.round(p[0] - w / 2), y = Math.round(p[1] - h / 2);
  for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
}
// 小さな宝石・真珠・ビーズ
function bead(u, v, r, rp) {
  ell(u, v, r, r, rp);
  dot(u - r * 0.35, v - r * 0.4, C("#ffffff"), r > 1.6 ? 2 : 1);
}
function scratch(fn) {
  const save = [G, bx0, by0, bx1, by1];
  const t = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  depth++;
  G = t; bx0 = by0 = S; bx1 = by1 = -1;
  fn();
  const res = { top: t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
  depth--;
  [G, bx0, by0, bx1, by1] = save;
  return res;
}
// 重ねた部品の境目に縁取りを付けて合成する
function part(fn, edge = INK) {
  const r = scratch(fn), t = r.top;
  if (r.x1 < 0) return;
  for (let y = r.y0 - 1; y <= r.y1 + 1; y++) {
    for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
      const i = y * S + x;
      if (t[i]) set(x, y, t[i]);
      else if (edge && G[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) set(x, y, edge);
    }
  }
  for (let y = r.y0; y <= r.y1; y++) t.fill(0, y * S + r.x0, y * S + r.x1 + 1);
}
// 動かない部品は初回だけ描いて使い回す
function still(key, fn, edge = INK) {
  let l = layers[key];
  if (!l) {
    const r = scratch(fn), t = r.top, idx = [], col = [], rim = [];
    for (let y = r.y0 - 1; r.x1 >= 0 && y <= r.y1 + 1; y++) {
      for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
        const i = y * S + x;
        if (t[i]) { idx.push(i); col.push(t[i]); }
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) rim.push(i);
      }
    }
    t.fill(0);
    l = layers[key] = { idx, col, rim, x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 };
  }
  if (edge) for (let k = 0; k < l.rim.length; k++) { const i = l.rim[k]; if (G[i]) G[i] = edge; }
  for (let k = 0; k < l.idx.length; k++) G[l.idx[k]] = l.col[k];
  bx0 = Math.min(bx0, l.x0 - 1); by0 = Math.min(by0, l.y0 - 1);
  bx1 = Math.max(bx1, l.x1 + 1); by1 = Math.max(by1, l.y1 + 1);
}
// 輪郭の後に重ねる光の粒
function glint(u, v, c, w = 2) {
  const p = map(u, v);
  P.push([Math.round(p[0]), Math.round(p[1]), c, w]);
}
function sparkle(u, v, r, c, c2) {
  const p = map(u, v), x = Math.round(p[0]), y = Math.round(p[1]), n = Math.round(r * 2.2);
  P.push([x - 1, y - 1, c, 3]);
  for (let k = 2; k <= n; k++) {
    const col = k > n * 0.6 ? c2 : c;
    P.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
  }
  if (n > 4) P.push([x - 2, y - 2, c2, 1], [x + 2, y - 2, c2, 1], [x - 2, y + 2, c2, 1], [x + 2, y + 2, c2, 1]);
}
const rim = c => (0xff000000 | (((((c >>> 16) & 255) * 0.22 + 31) | 0) << 16) | (((((c >>> 8) & 255) * 0.2 + 17) | 0) << 8) | (((c & 255) * 0.22 + 27) | 0)) >>> 0;

function render(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  G.fill(0);
  P = [];
  scene(f, f * Math.PI / 24);
  out.set(G);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
      if (G[i]) continue;
      const n = G[i - 1] || G[i + 1] || G[i - S] || G[i + S];
      if (n) out[i] = rim(n);
    }
  }
  for (const q of P) {
    for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
      const x = q[0] + k, y = q[1] + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = q[2];
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

const WD = ramp("5c3818 8c5c38 b07c4c d09c68 e8bc88 fce0b4", 16);
const HC = {
  r: ramp("4c0414 7c0c20 c01c30 f0404a ffa0a0 ffe0dc", 10),
  y: ramp("5a300a 8a5412 cf8d1e ffd83c fff6a8 fffee0", 10),
  g: ramp("06301c 0c4c2c 1c8444 3cc45c a0f4a0 e0ffd8", 10),
  b: ramp("0a1c50 14307c 2458c0 3c94f4 a8d8ff e8f8ff", 10)
};
const MT = ramp("2c3454 444c6c 5c6488 8890b4 c0c8e0", 10);
const MAT = ramp("0c1c50 14307c 2458c0 3c94f4 80c0ff", 12);
const BOLT = C("#5c3818"), BOLTH = C("#fce0b4"), LITE = C("#ffffff"), HE = C("#3c2010"), CH = C("#eef2ff"), PF = C("#b0b8d4"), WHITE = C("#ffffff");
const holds = [[18, 49, "g", 0], [30, 43, "y", 1], [22, 35, "r", 2], [35, 28, "b", 3], [27, 19, "y", 4], [40, 13, "g", 5], [34, 8, "r", 6], [46, 47, "b", -1], [47, 33, "r", -1], [20, 14, "b", -1], [48, 21, "y", -1], [38, 50, "r", -1]];

function hold(q, lit) {
  const c = HC[q[2]], x = q[0], y = q[1], b = lit ? 0.18 : -0.04;
  part(() => {
    if (q[3] % 2 === 0) {
      poly([[x - 4.2, y], [x - 1, y - 3.2], [x + 3.2, y - 2.2], [x + 4.3, y + 1], [x + 1, y + 3.2], [x - 3.2, y + 2.2]], (u, v, px, py) => pick(c, 0.56 + b - (u - x) * 0.045 - (v - y) * 0.09 + stone(px, py) * 0.5, px, py));
      poly([[x - 2.6, y - 0.4], [x - 0.6, y - 2.2], [x + 2, y - 1.4], [x + 0.4, y + 0.2]], c[lit ? 7 : 6]);
    } else {
      ell(x, y, 4.3, 2.9, c, stone, b);
      ell(x - 1.1, y - 1.1, 2, 0.9, c[lit ? 8 : 6]);
    }
    dot(x + 0.8, y + 0.8, c[1]); dot(x + 0.4, y + 0.4, c[8], 1);
    dot(x - 1.6, y - 1.4, WHITE, 1);
  }, lit ? LITE : HE);
}

function scene(f, ph) {
  still("wall", () => {
    part(() => {
      for (const [x, v] of [[8, 0.62], [55, 0.36]]) box(x, 10, 5, 48, (u, w, px, py) => pick(MT, v + 0.16 - (u - x) * 0.07 + metal(py, px), px, py));
      for (const x of [10.5, 57.5]) for (let y = 14; y < 54; y += 9) bead(x, y, 1, MT);
    });
    part(() => {
      poly([[17, 4], [51, 4], [59, 55], [9, 55]], (u, v, x, y) => {
        const n = (u - 34) / (17 + (v - 4) * 0.157);
        if (Math.abs(n + 0.34) < 0.018 || Math.abs(n - 0.34) < 0.018 || Math.abs(v - 21) < 0.3 || Math.abs(v - 38) < 0.3) return WD[1];
        const panel = (n < -0.34 ? 0.12 : n < 0.34 ? 0 : -0.12) + (v < 21 ? -0.1 : v < 38 ? 0 : 0.08);
        return pick(WD, 0.64 + panel + wood(y, x) * 1.2 + (hash(x >> 1, y >> 1) > 0.97 ? -0.18 : 0), x, y);
      });
      line(17, 4.4, 51, 4.4, WD[14]);
      for (let v = 9; v < 54; v += 8.4) for (let k = -2; k <= 2; k++) {
        const n = k * 0.4 + 0.07, u = 34 + n * (17 + (v - 4) * 0.157);
        dot(u, v, BOLT); dot(u - 0.3, v + 0.5, BOLTH, 1);
      }
    });
  });
  const step = Math.floor(f / 6);
  still("holds", () => holds.forEach(q => { if (q[3] < 0) hold(q, false); }), 0);
  holds.forEach(q => { if (q[3] >= 0) hold(q, q[3] === step); });
  holds.forEach(q => { if (q[3] === step) sparkle(q[0] + 4, q[1] - 3, f % 6 < 3 ? 1.6 : 2.6, WHITE, HC[q[2]][6]); });
  still("mat", () => {
    part(() => {
      box(5, 55, 59, 7.4, (u, v, x, y) => pick(MAT, (v < 57 ? 0.76 : v > 60.4 ? 0.14 : 0.48) + weave(x, y) * 0.8, x, y));
      line(5, 57, 64, 57, MAT[11]);
      for (let x = 19; x < 60; x += 15) { line(x, 55, x, 62, MAT[1], 2); line(x + 1, 55, x + 1, 62, MAT[9]); }
    });
  });
  for (let i = 0; i < 24; i++) {
    const t = ((f + i * 11) % 24) / 24;
    const src = holds[step < 7 ? step : 6], a = i * 2.4;
    const x = src[0] + Math.cos(a) * (3 + t * 9), y = src[1] + Math.sin(a) * (2 + t * 5) + t * 4;
    if (t < 0.75) glint(x, y, t < 0.35 ? WHITE : CH, t < 0.35 && i % 2 === 0 ? 2 : 1);
  }
  for (let i = 0; i < 3; i++) {
    const t = ((f + i * 16) % 48) / 48, r = 1.2 + Math.sin(t * Math.PI) * 1.8, x = [13, 54, 30][i] + t * 3, y = 53 - t * 9;
    part(() => { ell(x, y, r, r * 0.75, [WHITE]); ell(x + r * 0.8, y + r * 0.3, r * 0.6, r * 0.5, [CH]); }, PF);
  }
}

return render;
})();
return climbing_wall_hi;
},
function(){
const judo_uniform_hi = (() => {
// 柔道着と黒帯　12fps・48コマ
const S = 164, K = 2.36, OF = 82 - 34 * K;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
const INK = C("#24152a");
// キー色を補間して多段階の階調を作る
function ramp(list, n = 12) {
  const p = list.split(" ").map(h => parseInt(h, 16)), r = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) * (p.length - 1), k = Math.min(p.length - 2, Math.floor(t)), f = t - k;
    const mix = s => Math.round(((p[k] >> s) & 255) * (1 - f) + ((p[k + 1] >> s) & 255) * f);
    r.push((0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0);
  }
  return r;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function pick(r, v, x, y) {
  if (typeof r === "number") return r;
  const k = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// 質感（明度の増減を返す）
const metal = (x, y) => Math.sin((x + y * 0.25) * 0.23) * 0.11 + (hash(x, 7) - 0.5) * 0.07;

let G = new Uint32Array(S * S), P = [], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
let T = { c: 1, s: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
const pool = [], layers = {};
let depth = 0;

function set(x, y, c) {
  if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
  G[y * S + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function turn(a, ox, oy, tx, ty, fn) {
  const old = T;
  T = { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty };
  fn();
  T = old;
}
// 論理座標（68基準）から画素座標へ
function map(u, v) {
  const dx = u - T.ox, dy = v - T.oy;
  return [(T.ox + T.tx + dx * T.c - dy * T.s) * K + OF, (T.oy + T.ty + dx * T.s + dy * T.c) * K + OF];
}
function shape(x0, y0, x1, y1, fn) {
  const q = [map(x0, y0), map(x1, y0), map(x0, y1), map(x1, y1)];
  const a = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
  const e = Math.min(S - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
  const b = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
  const h = Math.min(S - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
  const { c, s, ox, oy, tx, ty } = T;
  for (let y = b; y <= h; y++) {
    const dy = (y - OF) / K - oy - ty;
    for (let x = a; x <= e; x++) {
      const dx = (x - OF) / K - ox - tx;
      const u = ox + dx * c + dy * s, v = oy - dx * s + dy * c;
      if (u < x0 || u > x1 || v < y0 || v > y1) continue;
      const col = fn(u, v, x, y);
      if (col) set(x, y, col);
    }
  }
}
function ell(cx, cy, rx, ry, r, tex, bias = 0) {
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
    const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof r === "number") return r;
    let l = -0.34 * nx - 0.46 * ny + 0.68 * Math.sqrt(1 - d) + 0.06 + bias;
    if (d > 0.76 && nx + ny > 0.5) l += 0.13;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
function tube(cx, y0, y1, w0, w1, r, tex, bias = 0) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (u, v, x, y) => {
    const w = w0 + (w1 - w0) * (y1 === y0 ? 0 : (v - y0) / (y1 - y0)), n = (u - cx) / (w || 1);
    if (n > 1 || n < -1) return 0;
    let l = 0.98 - Math.abs(n + 0.36) * 0.7 + bias;
    if (n > 0.8) l += 0.14;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
// 丸棒（太さ変化つき、陰影あり）
function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
    let t = ((u - x0) * ax + (v - y0) * ay) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const rr = r0 + (r1 - r0) * t, nx = (u - x0 - t * ax) / rr, ny = (v - y0 - t * ay) / rr, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof r === "number") return r;
    let l = -0.34 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d) + 0.14 + bias;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
function poly(p, c) {
  let a = 99, b = 99, e = -99, h = -99;
  for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
  const n = p.length;
  shape(a, b, e, h, (u, v, x, y) => {
    let inside = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return !inside ? 0 : typeof c === "function" ? c(u, v, x, y) : c;
  });
}
function box(x0, y0, w, h, c) {
  shape(x0, y0, x0 + w, y0 + h, typeof c === "function" ? c : () => c);
}
// 1画素幅の線
function line(x0, y0, x1, y1, c, w = 1) {
  const a = map(x0, y0), b = map(x1, y1);
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + j, y + k, c);
  }
}
function dot(u, v, c, w = 2, h = w) {
  const p = map(u, v), x = Math.round(p[0] - w / 2), y = Math.round(p[1] - h / 2);
  for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
}
function scratch(fn) {
  const save = [G, bx0, by0, bx1, by1];
  const t = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  depth++;
  G = t; bx0 = by0 = S; bx1 = by1 = -1;
  fn();
  const res = { top: t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
  depth--;
  [G, bx0, by0, bx1, by1] = save;
  return res;
}
// 重ねた部品の境目に縁取りを付けて合成する
function part(fn, edge = INK) {
  const r = scratch(fn), t = r.top;
  if (r.x1 < 0) return;
  for (let y = r.y0 - 1; y <= r.y1 + 1; y++) {
    for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
      const i = y * S + x;
      if (t[i]) set(x, y, t[i]);
      else if (edge && G[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) set(x, y, edge);
    }
  }
  for (let y = r.y0; y <= r.y1; y++) t.fill(0, y * S + r.x0, y * S + r.x1 + 1);
}
// 動かない部品は初回だけ描いて使い回す
function still(key, fn, edge = INK) {
  let l = layers[key];
  if (!l) {
    const r = scratch(fn), t = r.top, idx = [], col = [], rim = [];
    for (let y = r.y0 - 1; r.x1 >= 0 && y <= r.y1 + 1; y++) {
      for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
        const i = y * S + x;
        if (t[i]) { idx.push(i); col.push(t[i]); }
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) rim.push(i);
      }
    }
    t.fill(0);
    l = layers[key] = { idx, col, rim, x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 };
  }
  if (edge) for (let k = 0; k < l.rim.length; k++) { const i = l.rim[k]; if (G[i]) G[i] = edge; }
  for (let k = 0; k < l.idx.length; k++) G[l.idx[k]] = l.col[k];
  bx0 = Math.min(bx0, l.x0 - 1); by0 = Math.min(by0, l.y0 - 1);
  bx1 = Math.max(bx1, l.x1 + 1); by1 = Math.max(by1, l.y1 + 1);
}
// 輪郭の後に重ねる光の粒
function glint(u, v, c, w = 2) {
  const p = map(u, v);
  P.push([Math.round(p[0]), Math.round(p[1]), c, w]);
}
function sparkle(u, v, r, c, c2) {
  const p = map(u, v), x = Math.round(p[0]), y = Math.round(p[1]), n = Math.round(r * 2.2);
  P.push([x - 1, y - 1, c, 3]);
  for (let k = 2; k <= n; k++) {
    const col = k > n * 0.6 ? c2 : c;
    P.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
  }
  if (n > 4) P.push([x - 2, y - 2, c2, 1], [x + 2, y - 2, c2, 1], [x - 2, y + 2, c2, 1], [x + 2, y + 2, c2, 1]);
}
const rim = c => (0xff000000 | (((((c >>> 16) & 255) * 0.22 + 31) | 0) << 16) | (((((c >>> 8) & 255) * 0.2 + 17) | 0) << 8) | (((c & 255) * 0.22 + 27) | 0)) >>> 0;

function render(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  G.fill(0);
  P = [];
  scene(f, f * Math.PI / 24);
  out.set(G);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
      if (G[i]) continue;
      const n = G[i - 1] || G[i + 1] || G[i - S] || G[i + S];
      if (n) out[i] = rim(n);
    }
  }
  for (const q of P) {
    for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
      const x = q[0] + k, y = q[1] + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = q[2];
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

const WH = ramp("70749c 9094b8 bcc0da dee0ee f4f4fa ffffff", 18);
const BK = ramp("08060e 100c18 241e30 3c3450 5c5474 8c84a4", 14);
const GOLD = ramp("8a5412 e8b838 fff09a", 6);
const SIL = ramp("70749c c8c8d8 ffffff", 6);
const E1 = C("#4c5078"), E2 = C("#5c5c84"), BLACK = C("#000000"), F1 = C("#ffcb3d"), F2 = C("#ff8c20"), GLOW = C("#fffbd0");
// 刺し子織りの道着地
const gi = (x, y) => (y % 3 === 0 && (x + (y % 6 ? 2 : 0)) % 4 < 2 ? -0.15 : 0) + (y % 3 === 1 && (x + (y % 6 > 1 ? 2 : 0)) % 4 < 2 ? 0.08 : 0);
const rib = (x, y) => (y % 4 === 0 ? -0.14 : 0) + (hash(x, y) - 0.5) * 0.1;

function stitch(x0, y0, x1, y1, c) {
  const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 1.5);
  for (let i = 0; i < n; i++) line(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, x0 + (x1 - x0) * (i + 0.55) / n, y0 + (y1 - y0) * (i + 0.55) / n, c);
}
function lapel(pts, l, s0, s1) {
  part(() => {
    poly(pts, (u, v, x, y) => pick(WH, l - (v - 16) * 0.004 + (hash(x, y) - 0.5) * 0.08, x, y));
    for (const s of [s0, s1]) stitch(s[0], s[1], s[2], s[3], WH[6]);
  }, E2);
}

function scene(f, ph) {
  still("gi", () => {
    part(() => {
      poly([[8, 45], [60, 45], [62.4, 57], [59, 60.4], [9, 60.4], [5.6, 57]], (u, v, x, y) => pick(WH, 0.9 - (u - 6) / 150 - Math.max(0, v - 54) * 0.05 + gi(x, y), x, y));
      for (const q of [[52, 8, 60, 1], [56, 10, 58, 4]]) { line(q[1], q[0], q[2], q[0], WH[4], 2); line(q[1], q[0] - 0.6, q[2], q[0] - 0.6, WH[16]); stitch(q[1], q[0] + 1.6, q[2], q[0] + 1.6, WH[7]); }
    }, E1);
    part(() => {
      poly([[14, 17], [54, 17], [60.4, 47], [7.6, 47]], (u, v, x, y) => pick(WH, 0.93 - (u - 8) / 130 + gi(x, y), x, y));
      line(15, 24, 12, 45, WH[5]); line(16, 24, 13, 45, WH[15]);
      line(53, 24, 56, 45, WH[3]); line(52, 24, 55, 45, WH[13]);
      stitch(16, 19.4, 24, 19.4, WH[5]); stitch(44, 19.4, 52, 19.4, WH[4]);
    }, E1);
    part(() => poly([[29, 16], [39, 16], [34, 28]], (u, v, x, y) => pick(WH, 0.24 + (v - 16) * 0.012 + gi(x, y), x, y)));
    lapel([[41, 15], [47, 17], [27, 43], [21, 42]], 0.82, [42, 17, 23.6, 41], [45.4, 18, 27, 41.6]);
    lapel([[21, 17], [27, 15], [47, 42], [41, 43]], 0.96, [23, 18, 42.4, 41.4], [26, 17, 45.4, 40.6]);
    part(() => {
      poly([[9, 37.8], [59, 37.8], [60.4, 47.2], [7.6, 47.2]], (u, v, x, y) => pick(BK, (v < 39.4 ? 0.66 : v > 45.6 ? 0.1 : 0.32) - Math.abs(u - 24) / 200 + rib(x, y), x, y));
      for (const y of [40.6, 42.6, 44.6]) stitch(9.4, y, 58.6, y, BK[7]);
    });
  });
  const a = Math.sin(ph * 2) * 2.5, b = Math.sin(ph * 2 - 1.3) * 2.5;
  const tail = (pts, l, sx0, sx1, tip, rp) => part(() => {
    poly(pts, (u, v, x, y) => pick(BK, l + rib(x, y) - (v - 44) * 0.006, x, y));
    line(sx0[0], sx0[1], sx1[0], sx1[1], BK[9]);
    stitch(sx0[0] + 1.8, sx0[1] + 0.4, sx1[0] + 1.8, sx1[1] - 1, BK[7]);
    stitch(sx0[0] - 1.6, sx0[1], sx1[0] - 1.6, sx1[1] - 1, BK[7]);
    cap(tip[0], tip[1], tip[2], tip[3], 1.05, 1.05, rp, metal);
  }, BLACK);
  tail([[31, 44], [36, 45], [27 + a, 59], [19 + a, 56]], 0.3, [31.6, 46], [22.6 + a, 55.6], [21 + a, 54, 28 + a, 57], GOLD);
  tail([[33, 45], [38, 44], [50 + b, 56], [42 + b, 59]], 0.4, [37, 46], [46.6 + b, 56], [41.4 + b, 56.8, 48.4 + b, 54], SIL);
  still("knot", () => {
    part(() => {
      poly([[27, 37.2], [33, 35.4], [40.4, 35], [43.4, 46.4], [36, 48], [29, 49.2]], (u, v, x, y) => pick(BK, 0.66 - (v - 35) * 0.022 - (u - 27) * 0.01 + rib(x, y), x, y));
      part(() => cap(29.8, 39, 40.4, 44.8, 1.5, 1.5, BK, rib, 0), BLACK);
      part(() => cap(30.6, 46.4, 39.6, 38.6, 2.1, 2.1, BK, rib, 0.2), BLACK);
      line(29.4, 37.8, 38.4, 36, BK[13]); line(31, 44, 37.6, 38.4, BK[13]);
      line(29.4, 47.8, 36, 46.6, BK[9]);
    }, BK[10]);
  });
  [[13, 13, 0], [55, 12, 12], [35, 10, 6]].forEach(q => {
    const t = (f + q[2]) % 24;
    if (t >= 14) return;
    const r = 2 + t * 0.3;
    for (let i = 0; i < 6; i++) {
      const g = i * Math.PI / 3 + q[2];
      for (let k = 0; k < (t < 8 ? 3 : 2); k += 0.45) glint(q[0] + Math.cos(g) * (r + k), q[1] + Math.sin(g) * (r + k), k > 0.6 ? F1 : F2, k < 1.4 ? 2 : 1);
    }
    if (t < 8) sparkle(q[0], q[1], t < 4 ? 1.6 : 1, GLOW, F1);
  });
}

return render;
})();
return judo_uniform_hi;
},
function(){
const flower_clock_hi = (() => {
// 花時計　12fps・48コマ
const S = 164, K = 2.36, OF = 82 - 34 * K;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
const INK = C("#24152a");
// キー色を補間して多段階の階調を作る
function ramp(list, n = 12) {
  const p = list.split(" ").map(h => parseInt(h, 16)), r = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) * (p.length - 1), k = Math.min(p.length - 2, Math.floor(t)), f = t - k;
    const mix = s => Math.round(((p[k] >> s) & 255) * (1 - f) + ((p[k + 1] >> s) & 255) * f);
    r.push((0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0);
  }
  return r;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function pick(r, v, x, y) {
  if (typeof r === "number") return r;
  const k = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// 質感（明度の増減を返す）
const stone = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) - 0.5) * 0.12;

let G = new Uint32Array(S * S), P = [], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
let T = { c: 1, s: 0, ox: 0, oy: 0, tx: 0, ty: 0 };
const pool = [], layers = {};
let depth = 0;

function set(x, y, c) {
  if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
  G[y * S + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function turn(a, ox, oy, tx, ty, fn) {
  const old = T;
  T = { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty };
  fn();
  T = old;
}
// 論理座標（68基準）から画素座標へ
function map(u, v) {
  const dx = u - T.ox, dy = v - T.oy;
  return [(T.ox + T.tx + dx * T.c - dy * T.s) * K + OF, (T.oy + T.ty + dx * T.s + dy * T.c) * K + OF];
}
function shape(x0, y0, x1, y1, fn) {
  const q = [map(x0, y0), map(x1, y0), map(x0, y1), map(x1, y1)];
  const a = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
  const e = Math.min(S - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
  const b = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
  const h = Math.min(S - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
  const { c, s, ox, oy, tx, ty } = T;
  for (let y = b; y <= h; y++) {
    const dy = (y - OF) / K - oy - ty;
    for (let x = a; x <= e; x++) {
      const dx = (x - OF) / K - ox - tx;
      const u = ox + dx * c + dy * s, v = oy - dx * s + dy * c;
      if (u < x0 || u > x1 || v < y0 || v > y1) continue;
      const col = fn(u, v, x, y);
      if (col) set(x, y, col);
    }
  }
}
function ell(cx, cy, rx, ry, r, tex, bias = 0) {
  shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
    const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof r === "number") return r;
    let l = -0.34 * nx - 0.46 * ny + 0.68 * Math.sqrt(1 - d) + 0.06 + bias;
    if (d > 0.76 && nx + ny > 0.5) l += 0.13;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
function tube(cx, y0, y1, w0, w1, r, tex, bias = 0) {
  const m = Math.max(w0, w1);
  shape(cx - m, y0, cx + m, y1, (u, v, x, y) => {
    const w = w0 + (w1 - w0) * (y1 === y0 ? 0 : (v - y0) / (y1 - y0)), n = (u - cx) / (w || 1);
    if (n > 1 || n < -1) return 0;
    let l = 0.98 - Math.abs(n + 0.36) * 0.7 + bias;
    if (n > 0.8) l += 0.14;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
// 丸棒（太さ変化つき、陰影あり）
function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
  const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
    let t = ((u - x0) * ax + (v - y0) * ay) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const rr = r0 + (r1 - r0) * t, nx = (u - x0 - t * ax) / rr, ny = (v - y0 - t * ay) / rr, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof r === "number") return r;
    let l = -0.34 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d) + 0.14 + bias;
    if (tex) l += tex(x, y);
    return pick(r, l, x, y);
  });
}
function poly(p, c) {
  let a = 99, b = 99, e = -99, h = -99;
  for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
  const n = p.length;
  shape(a, b, e, h, (u, v, x, y) => {
    let inside = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
    }
    return !inside ? 0 : typeof c === "function" ? c(u, v, x, y) : c;
  });
}
function box(x0, y0, w, h, c) {
  shape(x0, y0, x0 + w, y0 + h, typeof c === "function" ? c : () => c);
}
// 1画素幅の線
function line(x0, y0, x1, y1, c, w = 1) {
  const a = map(x0, y0), b = map(x1, y1);
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + j, y + k, c);
  }
}
function dot(u, v, c, w = 2, h = w) {
  const p = map(u, v), x = Math.round(p[0] - w / 2), y = Math.round(p[1] - h / 2);
  for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
}
function scratch(fn) {
  const save = [G, bx0, by0, bx1, by1];
  const t = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  depth++;
  G = t; bx0 = by0 = S; bx1 = by1 = -1;
  fn();
  const res = { top: t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
  depth--;
  [G, bx0, by0, bx1, by1] = save;
  return res;
}
// 重ねた部品の境目に縁取りを付けて合成する
function part(fn, edge = INK) {
  const r = scratch(fn), t = r.top;
  if (r.x1 < 0) return;
  for (let y = r.y0 - 1; y <= r.y1 + 1; y++) {
    for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
      const i = y * S + x;
      if (t[i]) set(x, y, t[i]);
      else if (edge && G[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) set(x, y, edge);
    }
  }
  for (let y = r.y0; y <= r.y1; y++) t.fill(0, y * S + r.x0, y * S + r.x1 + 1);
}
// 動かない部品は初回だけ描いて使い回す
function still(key, fn, edge = INK) {
  let l = layers[key];
  if (!l) {
    const r = scratch(fn), t = r.top, idx = [], col = [], rim = [];
    for (let y = r.y0 - 1; r.x1 >= 0 && y <= r.y1 + 1; y++) {
      for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
        const i = y * S + x;
        if (t[i]) { idx.push(i); col.push(t[i]); }
        else if (t[i - 1] || t[i + 1] || t[i - S] || t[i + S]) rim.push(i);
      }
    }
    t.fill(0);
    l = layers[key] = { idx, col, rim, x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 };
  }
  if (edge) for (let k = 0; k < l.rim.length; k++) { const i = l.rim[k]; if (G[i]) G[i] = edge; }
  for (let k = 0; k < l.idx.length; k++) G[l.idx[k]] = l.col[k];
  bx0 = Math.min(bx0, l.x0 - 1); by0 = Math.min(by0, l.y0 - 1);
  bx1 = Math.max(bx1, l.x1 + 1); by1 = Math.max(by1, l.y1 + 1);
}
// 輪郭の後に重ねる光の粒
function glint(u, v, c, w = 2) {
  const p = map(u, v);
  P.push([Math.round(p[0]), Math.round(p[1]), c, w]);
}
function sparkle(u, v, r, c, c2) {
  const p = map(u, v), x = Math.round(p[0]), y = Math.round(p[1]), n = Math.round(r * 2.2);
  P.push([x - 1, y - 1, c, 3]);
  for (let k = 2; k <= n; k++) {
    const col = k > n * 0.6 ? c2 : c;
    P.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
  }
  if (n > 4) P.push([x - 2, y - 2, c2, 1], [x + 2, y - 2, c2, 1], [x - 2, y + 2, c2, 1], [x + 2, y + 2, c2, 1]);
}
const rim = c => (0xff000000 | (((((c >>> 16) & 255) * 0.22 + 31) | 0) << 16) | (((((c >>> 8) & 255) * 0.2 + 17) | 0) << 8) | (((c & 255) * 0.22 + 27) | 0)) >>> 0;

function render(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  G.fill(0);
  P = [];
  scene(f, f * Math.PI / 24);
  out.set(G);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
      if (G[i]) continue;
      const n = G[i - 1] || G[i + 1] || G[i - S] || G[i + S];
      if (n) out[i] = rim(n);
    }
  }
  for (const q of P) {
    for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
      const x = q[0] + k, y = q[1] + j;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = q[2];
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

const SO = ramp("2c180c 4c2c1c 70442c 946040", 8);
const ST = ramp("484c68 6c7090 9498b4 c0c4d8 e4e8f4 ffffff", 14);
const LF = ramp("062c14 0c4020 1c6c30 34983c 68c44c b4ec80", 12);
const RD = ramp("600820 b81830 f4484c ff9088", 8);
const YE = ramp("a84808 d86c10 e8a818 ffe048 fff8b0", 8);
const PU = ramp("3c1064 6c2c9c a85cd8 d8a0f8", 8);
const GO = ramp("5a300a 8a5412 cf8d1e ffcb3d fff09a fffdf0", 12);
const WG = ramp("102050 2480d0 38b8f0 c8f4ff", 8);
const E = C("#251728"), WE = C("#102050"), BODY = C("#3c2c4c"), WHITE = C("#ffffff"), PALE = C("#f4f4fc"), Y2 = C("#ffcb3d"), YC = C("#ffe060"), PC = C("#fff09a"), OC = C("#d86c10");
const cx = 34, cy = 37, rx = 27, ry = 20;

function flower(a, fr, r, rp, eye, k) {
  const x = cx + Math.cos(a) * (rx - 4) * fr, y = cy + Math.sin(a) * (ry - 4) * fr;
  part(() => {
    for (let i = 0; i < 5; i++) {
      const t = k + i * Math.PI * 2 / 5;
      ell(x + Math.cos(t) * r * 0.52, y + Math.sin(t) * r * 0.42, r * 0.54, r * 0.44, rp, null, -Math.sin(t) * 0.1);
    }
    ell(x, y, r * 0.34, r * 0.3, eye);
    dot(x - 0.2, y - 0.2, WHITE, 1);
  }, rp[1]);
}

function scene(f, ph) {
  still("bed", () => {
    part(() => {
      ell(cx, cy + 5, rx + 1.2, ry, ST, stone, -0.18);
      box(cx - rx - 1.2, cy, rx * 2 + 2.4, 5.4, (u, v, x, y) => pick(ST, 0.46 - (u - 24) / 160 + stone(x, y), x, y));
      for (let x = 10; x < 60; x += 6.4) { const t = Math.sqrt(Math.max(0, 1 - ((x - 34) / 28.2) ** 2)); line(x, cy + ry * t - 0.5, x, cy + 5 + ry * t, ST[1]); line(x + 0.6, cy + ry * t, x + 0.6, cy + 5 + ry * t, ST[9]); }
    });
    part(() => {
      ell(cx, cy, rx + 1.2, ry + 1.2, ST, stone, 0.14);
      ell(cx, cy, rx - 1.2, ry - 1.2, SO, stone);
      shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => Math.hypot((u - cx) / (rx - 2.8), (v - cy) / (ry - 2.8)) > 1 ? 0 : pick(LF, 0.44 - (u - cx) / 140 - (v - cy) / 90 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.7, x, y));
    });
    for (let i = 0; i < 26; i++) flower(i * Math.PI / 13, 0.93, 3.3, RD, [YC], i);
    for (let i = 0; i < 18; i++) flower(i * Math.PI / 9 + 0.15, 0.65, 3.1, YE, [OC], i * 2);
    for (let i = 0; i < 11; i++) flower(i * Math.PI * 2 / 11, 0.36, 3, PU, [PC], i);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, x = cx + Math.cos(a) * (rx - 7), y = cy + Math.sin(a) * (ry - 6);
      part(() => { box(x - 1.4, y - 1.4, 2.8, 2.8, (u, v, px, py) => pick(LF, 0.98 - (u - x + v - y + 2.8) * 0.08, px, py)); dot(x - 0.5, y - 0.5, LF[11]); }, LF[0]);
    }
  });
  const hand = (a, len, r, rp) => part(() => {
    const ex = cx + Math.sin(a) * rx * len, ey = cy - Math.cos(a) * ry * len;
    cap(cx - (ex - cx) * 0.14, cy - (ey - cy) * 0.14, ex, ey, r, 0.55, rp);
  }, E);
  hand(-Math.PI / 3, 0.46, 1.85, ST.slice(8));
  hand(Math.PI / 3, 0.68, 1.45, ST.slice(8));
  hand(ph, 0.82, 0.75, [WHITE]);
  still("hub", () => { part(() => { ell(cx, cy, 3.3, 2.9, GO); ell(cx, cy, 1.5, 1.3, GO, null, -0.15); dot(cx - 1.4, cy - 1.2, WHITE); }, E); });
  const bx = 34 + Math.sin(ph + 1) * 19, by = 14 + Math.sin(ph * 2) * 3;
  const flap = [1, 0.75, 0.4, 0.75][Math.floor(f / 2) % 4];
  part(() => {
    for (const d of [-1, 1]) {
      poly([[bx, by], [bx + d * 5 * flap, by - 6], [bx + d * 9.4 * flap, by - 7.2], [bx + d * 10.4 * flap, by - 3], [bx + d * 7 * flap, by - 0.4], [bx + d * 2, by + 1]], (u, v, x, y) => pick(WG, 0.9 - Math.hypot(u - bx - d * 5 * flap, v - by + 4) * 0.075, x, y));
      poly([[bx, by + 1], [bx + d * 7 * flap, by + 2], [bx + d * 6.6 * flap, by + 4.8], [bx + d * 4 * flap, by + 6.4], [bx + d, by + 4]], (u, v, x, y) => pick(WG, 0.54 - (v - by - 2) * 0.05, x, y));
      line(bx + d, by - 0.4, bx + d * 8 * flap, by - 5.6, WG[1]);
      line(bx + d, by + 0.4, bx + d * 9 * flap, by - 2.6, WG[1]);
      line(bx + d, by + 1.6, bx + d * 5 * flap, by + 4.6, WG[0]);
      ell(bx + d * 7.6 * flap, by - 4.6, 1.3 * flap, 1.2, WG[7]);
      dot(bx + d * 5.4 * flap, by + 3.6, WG[6]);
    }
  }, WE);
  part(() => { cap(bx, by - 2, bx, by + 4.2, 1.1, 0.8, [BODY]); }, WE);
  for (const d of [-1, 1]) { line(bx + d * 0.4, by - 2.4, bx + d * 2.2, by - 5.2, E); dot(bx + d * 2.3, by - 5.4, E); }
  if (f % 24 < 8) sparkle(8, 20, f % 24 < 4 ? 1.2 : 2.2, WHITE, Y2);
  if ((f + 12) % 24 < 8) sparkle(59, 57, 1.8, WHITE, Y2);
}

return render;
})();
return flower_clock_hi;
},
function(){
const photo_cutout_board_hi = (() => {
  // 顔はめ看板　12fps・48コマ
  const S = 164, N = 48, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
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
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = R("2e170e 4a2a1c 6b3c22 8c5530 a9683a c4854a dca468 efc690");
  const RED = R("4a0714 6e0f1e a3162a d02432 ec3d3c ff6a52 ffa080");
  const GOLD = R("5c3408 8a5412 b8761a cf8d1e ffcb3d ffe27a fff6c0");
  const SKY = R("4f9fdc 6fc0ee 93d2f2 b6e6fb dcf4ff");
  const FUJI = R("24386e 33508c 3f5fa8 5377bc 6788cc 8aa6dc");
  const SNOW = R("aebfe0 d4e0f4 eef4ff ffffff", 8);
  const SKIN = R("9c5a48 cf8a6a f0b08a ffc6a0 ffd8b4 ffead2");
  const HAIR = R("12101e 1f1a32 2b2440 3d3360 5a4c86 8a7ab8");
  const BROWN = R("3a1e12 5c3320 7a4526 9c6034 bd804a d8a466");
  const grain = (base, along) => (lx, ly) => {
    const a = along ? lx : ly, b = along ? ly : lx;
    const g = Math.sin(a * 3.1 + fbm(a * 0.7, b * 0.12) * 9);
    return pk(WOOD, base + g * 0.09 + (sp(lx, ly) - 0.5) * 0.08);
  };
  const board = bake(() => {
    for (const s of [-1, 1]) {
      part(() => seg(36 + s * 18, 57, 36 + s * 22, 66, 2.3, 2.3, (nx, ny, nz, t) => pk(WOOD, lit(nx, ny, nz) * 0.6 + 0.12 - (t < 0.3 ? 0.15 : 0) + (sp(nx * 9, t * 9) - 0.5) * 0.1)));
    }
    part(() => {
      rect(10, 6, 53, 55, grain(0.56, false));
      poly([[9.5, 5.5], [62.5, 5.5], [59, 9.5], [13, 9.5]], grain(0.78, true));
      poly([[9.5, 60.5], [62.5, 60.5], [59, 57], [13, 57]], grain(0.34, true));
      poly([[9.5, 5.5], [13, 9.5], [13, 57], [9.5, 60.5]], grain(0.68, false));
      poly([[62.5, 5.5], [59, 9.5], [59, 57], [62.5, 60.5]], grain(0.38, false));
      for (const [x, y] of [[9.5, 5.5], [13, 9.5], [62.5, 5.5], [59, 9.5], [9.5, 60.5], [13, 57], [62.5, 60.5], [59, 57]]) dot(x, y, WOOD[1], 1);
      line(9.5, 5.5, 13, 9.5, WOOD[1]); line(62.5, 5.5, 59, 9.5, WOOD[1]);
      line(9.5, 60.5, 13, 57, WOOD[1]); line(62.5, 60.5, 59, 57, WOOD[1]);
      for (const [x, y] of [[11.3, 20], [11.3, 46], [60.8, 20], [60.8, 46], [24, 7.4], [48, 7.4], [24, 58.8], [48, 58.8]]) {
        ball(x, y, 1, 1, GOLD, 0);
        dot(x - 0.3, y - 0.3, WH, 1);
      }
    });
    part(() => {
      rect(14, 10, 45, 47, (lx, ly) => pk(SKY, (ly - 10) / 34 + (fbm(lx * 0.2, ly * 0.45) > 0.66 ? 0.35 : 0), 1));
      ell(51, 17, 5, 5, (nx, ny, nz) => pk(RED, lit(nx, ny, nz) * 0.45 + 0.45));
      poly([[13.5, 44], [23.5, 18], [29, 17.5], [42, 44]], (lx, ly) => {
        const side = (lx - 26) / 16;
        const ridge = fbm(lx * 0.9 - ly * 0.45 * Math.sign(side), ly * 0.18) - 0.5;
        const snow = ly < 25 + Math.abs(((lx * 0.9) % 3.2) - 1.6) * 2.2;
        if (snow) return pk(SNOW, 0.75 - side * 0.8 + ridge * 0.6);
        return pk(FUJI, 0.55 - side * 0.55 + ridge * 0.55 + (ly - 25) / 90);
      });
      poly([[36, 44], [50, 31], [59, 39.5], [59, 44]], (lx, ly) => pk(FUJI, 0.78 - (lx - 40) / 50 + (fbm(lx * 0.6, ly * 0.6) - 0.5) * 0.4));
      rect(14, 44, 45, 13, (lx, ly) => (ly < 45 ? C("#7fae6a") : (Math.floor(lx * 1.3) + Math.floor(ly * 1.3) * 3) % 13 === 0 ? C("#e3cbb0") : pk(R("e8d3b8 fff3dc fffaf0", 6), 0.7 - (ly - 44) / 40)));
    });
    part(() => {
      poly([[28, 39.5], [45, 39.5], [56, 57], [17, 57]], (lx, ly) => {
        const fold = Math.sin((lx - 36) * 0.7 / (1 + (ly - 40) * 0.05) * 2.1);
        const weave = ((PX + PY * 2) % 5 === 0 ? 0.08 : 0);
        return pk(RED, 0.56 - (lx - 36) / 55 + fold * 0.11 + weave);
      });
      for (const [x, y] of [[23.5, 52], [31, 55], [48, 50], [44, 55.3], [26, 46], [50, 55], [37, 54]]) {
        for (let k = 0; k < 5; k++) {
          const a = k * TAU / 5 - TAU / 4;
          ell(x + Math.cos(a) * 1.4, y + Math.sin(a) * 1.4, 1.1, 1.1, (nx, ny, nz) => pk(SNOW, lit(nx, ny, nz)));
        }
        dot(x, y, GOLD[4], 2);
      }
      poly([[30.5, 39.5], [36, 47], [42.5, 39.5]], (lx, ly) => pk(SNOW, 0.85 - (lx - 36) / 16));
      line(31.5, 40, 36, 46, RED[1], 1); line(41.5, 40, 36, 46, RED[1], 1);
      rect(27.5, 46, 18, 5.5, (lx, ly) => {
        const d = (Math.floor(lx * 1.2) + Math.floor(ly * 1.2)) % 4 === 0;
        return pk(GOLD, 0.66 - (lx - 36) / 34 - (ly - 46) / 14 + (d ? 0.18 : 0));
      });
      line(27.5, 48.4, 45, 48.4, RED[3], 2);
      line(27.5, 49.3, 45, 49.3, RED[1], 1);
      ball(36, 48.5, 1.7, 1.5, SNOW, 0);
    });
    part(() => {
      for (const [x, y, rx, ry] of [[36, 27, 16, 15], [36, 14, 9, 6]]) {
        ell(x, y, rx, ry, (nx, ny, nz, lx, ly) => {
          const strand = Math.sin(Math.atan2(ly - 8, lx - 36) * 38 + vn(lx, ly) * 3);
          const band = Math.abs(ny + 0.45) < 0.14 && nx < 0.3 ? 0.28 : 0;
          return pk(HAIR, lit(nx, ny, nz) * 0.55 + strand * 0.07 + band);
        });
      }
      line(28, 13, 33, 11, HAIR[4], 1); line(34, 17.5, 38, 17.5, RED[3], 2);
    });
    part(() => {
      for (const [x, y] of [[48, 19], [51.3, 24], [45, 15]]) {
        for (let k = 0; k < 5; k++) {
          const a = k * TAU / 5 - 1.2;
          ell(x + Math.cos(a) * 2, y + Math.sin(a) * 2, 1.7, 1.7, (nx, ny, nz) => pk(R("c84a70 ff7c92 ff93a0 ffc0c8 ffe8ea", 8), lit(nx, ny, nz)));
        }
        ball(x, y, 1.1, 1.1, GOLD, 0.15);
      }
      rect(19.5, 19, 10, 2, (lx, ly) => pk(GOLD, ly < 19.3 ? 0.9 : 0.55));
      for (let k = 0; k < 5; k++) {
        const len = 4 + (k % 2) * 2.4;
        line(20.5 + k * 2, 21, 20.5 + k * 2, 21 + len, GOLD[3], 1);
        ball(20.5 + k * 2, 21.4 + len, 0.8, 0.9, GOLD, 0.2);
      }
    });
    part(() => {
      poly([[55, 44.5], [46.5, 34.5], [49.5, 31.5], [55, 30.5], [59, 32.5], [62, 36]], (lx, ly) => {
        const a = Math.atan2(ly - 44.5, lx - 55);
        const rib = Math.sin(a * 17);
        const r = Math.hypot(lx - 55, ly - 44.5);
        return pk(GOLD, 0.66 + rib * 0.16 - (r < 5 ? 0.2 : 0) - (lx - 54) / 50);
      });
      for (const [x, y] of [[48, 35], [51.5, 32], [55, 31], [58.5, 33], [61, 36]]) line(55, 44.5, x, y, GOLD[1], 1);
      ball(55, 36, 2, 2, RED, 0.1);
      ball(54.5, 44.5, 2.3, 2.3, SKIN, 0.05);
    });
    part(() => ell(36, 29, 11.7, 11.7, (nx, ny, nz, lx, ly) => pk(WOOD, 0.55 - (nx + ny) * 0.28 + Math.sin(Math.atan2(ny, nx) * 9 + fbm(lx, ly) * 4) * 0.07)));
    part(() => ell(36, 29, 10, 10, (nx, ny) => pk(WOOD, 0.14 + (nx + ny) * 0.12)));
  });
  function scene(f) {
    const t = f / N;
    stamp(board);
    const v = (t + 0.45) % 1;
    const k = v < 0.12 ? 0 : v < 0.3 ? (v - 0.12) / 0.18 : v < 0.75 ? 1 : v < 0.92 ? 1 - (v - 0.75) / 0.17 : 0;
    const dy = (1 - k * k * (3 - 2 * k)) * 20;
    const smile = k > 0.99 && v > 0.4;
    CL = (x, y) => (x - 36) * (x - 36) + (y - 29) * (y - 29) < 94;
    part(() => {
      ell(36, 30 + dy, 8.7, 9.2, (nx, ny, nz) => pk(SKIN, 0.55 + lit(nx * 0.8, ny * 0.8, nz) * 0.45));
      ell(36, 22 + dy, 9.6, 4.8, (nx, ny, nz, lx, ly) => pk(BROWN, lit(nx, ny, nz) * 0.75 + Math.sin(lx * 3.4 + ny * 3) * 0.1));
      for (const [x, len] of [[29, 3], [32, 2], [35, 2.6]]) seg(x, 24 + dy, x + 2.4, 23.5 + len + dy, 1.4, 0.3, BROWN[2]);
      if (smile) {
        for (const ex of [32, 40]) {
          line(ex - 1.4, 29.3 + dy, ex, 27.8 + dy, INK, 2);
          line(ex, 27.8 + dy, ex + 1.4, 29.3 + dy, INK, 2);
        }
        ell(36, 33 + dy, 3, 2.6, (nx, ny) => (ny < -0.2 ? 0 : ny > 0.45 ? RED[4] : RED[1]));
      } else {
        for (const ex of [32, 40]) {
          ell(ex, 29 + dy, 1.4, 1.9, INK);
          dot(ex - 0.6, 28 + dy, WH, 2);
        }
        ell(36, 34.3 + dy, 1.8, 1, RED[2]);
      }
      for (const ex of [30, 42]) ell(ex, 32.4 + dy, 2, 1.2, (nx, ny) => (nx * nx + ny * ny < 0.4 || bay() > 0.45 ? C("#ff8f98") : 0));
      dot(36, 31 + dy, SKIN[2], 2);
    });
    CL = null;
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return photo_cutout_board_hi;
},
function(){
const fire_watchtower_hi = (() => {
  // 火の見櫓　12fps・24コマ
  const S = 164, N = 24, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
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
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const IRON = R("2e1014 4a1f1c 6a2a22 7d3226 9c3e2a b34a2e de7040 ff9c66");
  const SLATE = R("1b2136 2c3550 33405c 4f6288 7f98bd a9bfdc d4e2f4");
  const BRASS = R("4a2c08 8a5412 b0761c cf8d1e ffcb3d ffe87e fffbe0");
  const STONE = R("3c3a4c 5a5a6c 77778a 9a9aa8 bcbcc6 dcdce0");
  const legL = (y) => 30 - (y - 25) * 0.23, legR = (y) => 42 + (y - 25) * 0.23;
  const under = bake(() => {
    part(() => rect(15.5, 62.6, 42, 3.8, (lx, ly) => {
      const row = ly < 64.2 ? 0 : 1;
      if (Math.abs(((lx + row * 3.5) % 7) - 3.5) < 0.25) return STONE[0];
      return pk(STONE, (row ? 0.34 : 0.62) + (fbm(lx * 0.8, ly * 1.3) - 0.5) * 0.55);
    }));
    part(() => {
      for (const [y0, y1] of [[28, 39], [39, 51], [51, 63]]) {
        tube(legL(y0), y0, legR(y1), y1, 0.55, 0.55, IRON, -0.18);
        tube(legR(y0), y0, legL(y1), y1, 0.55, 0.55, IRON, -0.02);
        tube(legL(y1), y1, legR(y1), y1, 0.7, 0.7, IRON, -0.1);
        ball((legL(y0) + legR(y1)) / 2 * 0 + 36, (y0 + y1) / 2, 0.8, 0.8, IRON, 0.1);
      }
      tube(34.7, 27, 34.7, 63, 0.4, 0.4, IRON, -0.2);
      tube(37.3, 27, 37.3, 63, 0.4, 0.4, IRON, -0.3);
      for (let y = 29; y < 63; y += 2.6) line(34.7, y, 37.3, y, IRON[3], 1);
    }, IRON[0]);
    part(() => {
      for (const [a, b, bias] of [[legL(25), legL(63), 0.1], [legR(25), legR(63), -0.14]]) {
        seg(a, 25, b, 63, 1.45, 1.7, (nx, ny, nz, t, lx, ly) => pk(IRON, lit(nx, ny, nz) * 0.85 + 0.08 + bias + (fbm(lx * 1.4, ly * 0.5) - 0.5) * 0.18));
        for (const y of [28, 39, 51, 61.5]) {
          const x = a + (b - a) * (y - 25) / 38;
          ball(x, y, 1.1, 1.1, IRON, 0.05);
          dot(x - 0.3, y - 0.3, IRON[7], 1);
        }
      }
    });
    part(() => {
      cyl(26.6, 11, 2.6, 13.5, IRON, 0.06);
      cyl(43.8, 11, 2.6, 13.5, IRON, -0.12);
    });
  });
  const over = bake(() => {
    part(() => {
      rect(23.5, 25, 26, 3.4, (lx, ly) => pk(IRON, (ly < 25.4 ? 0.88 : 0.45) - (lx - 36) / 60 + Math.sin(lx * 0.4 + vn(lx, ly * 3) * 3) * 0.06 - (ly > 27 ? 0.18 : 0)));
      for (let x = 25; x < 49; x += 3.1) dot(x, 26.6, IRON[1], 1);
    });
    part(() => {
      for (let x = 25; x <= 47.2; x += 3.7) cyl(x - 0.2, 21, 1.3, 4.3, IRON, 0.05);
      rect(23.5, 20.2, 26, 1.6, (lx, ly) => pk(IRON, ly < 20.7 ? 0.92 : 0.55));
    });
    part(() => {
      poly([[20.5, 12.4], [27, 9], [33, 4.8], [39, 4.8], [45, 9], [51.5, 12.4]], (lx, ly) => {
        const u = (lx - 36) / Math.max(3, (ly - 3) * 1.75);
        const rib = Math.abs(((u * 4.6 + 10) % 1) - 0.5);
        const course = ((ly - 4.5) % 2.3) / 2.3;
        return pk(SLATE, 0.56 - u * 0.32 + (rib < 0.15 ? -0.24 : rib > 0.38 ? 0.12 : 0) + (course > 0.72 ? -0.14 : 0));
      });
      rect(20.3, 11.6, 31.5, 2, (lx, ly) => pk(SLATE, ly < 11.9 ? 0.6 : 0.2));
      for (let x = 22; x < 51; x += 3) ball(x, 12.8, 0.9, 0.8, SLATE, 0.12);
      ball(36, 5.3, 2.4, 1.8, BRASS, 0);
      dot(35.2, 4.6, WH, 2);
    });
  });
  function scene(f) {
    const ph = f / N * TAU;
    stamp(under);
    const sw = 0.55 * Math.sin(ph * 2);
    part(() => {
      xf(sw, 36, 10);
      rect(35.3, 10, 1.6, 3, BRASS[1]);
      poly([[31.6, 14], [34, 11.8], [38, 11.8], [40.4, 14], [41.3, 21.5], [30.7, 21.5]], (lx, ly) => {
        const u = (lx - 36) / (4 + (ly - 12) * 0.14);
        const gl = Math.abs(u + 0.48) < 0.13 ? 0.28 : 0;
        return pk(SLATE, 0.54 - u * 0.33 + gl + (fbm(lx * 1.5, ly * 1.5) - 0.5) * 0.12);
      });
      rect(30, 21, 13, 2.2, (lx, ly) => pk(BRASS, 0.62 - (lx - 36) / 16 + (ly < 21.3 ? 0.25 : -0.05)));
      rect(32, 16, 9, 1, (lx) => pk(BRASS, 0.6 - (lx - 36) / 12));
      for (let x = 33; x < 40; x += 1.6) dot(x, 18.2, SLATE[1], 1);
      line(33.3, 13.6, 32.4, 19.6, WH, 1);
      ball(36, 24, 1.8, 1.8, BRASS, -0.05);
      xf();
    });
    stamp(over);
    for (let k = 0; k < 3; k++) {
      const u = ((f / 12) + k / 3) % 1;
      const rad = 10 + u * 15;
      for (let a = -0.55; a <= 0.551; a += 0.5 / rad) {
        const x = Math.cos(a) * rad, y = 18 + Math.sin(a) * rad;
        if (u > 0.68 && Math.floor((a + 1) * 14) % 2) continue;
        for (const s of [-1, 1]) {
          fx(36 + s * x, y, BRASS[u < 0.45 ? 4 : 3], u < 0.6 ? 2 : 1);
          if (u < 0.45) fx(36 + s * (x + 0.9), y, BRASS[5], 1);
        }
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return fire_watchtower_hi;
},
function(){
const denden_drum_hi = (() => {
  // でんでん太鼓　12fps・24コマ
  const S = 164, N = 24, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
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
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const RED = R("43060f 6e0f1e a3162a d02432 ec3d3c ff7a5c ffc0a8");
  const GOLD = R("5c3408 8a5412 b8761a cf8d1e ffcb3d ffe87e fffbe0");
  const WOOD = R("3c1c10 5a2f1c 8c4f28 a96634 bd7a3c e6ad66 f8d49a");
  const HEAD = R("a88a68 c4a882 dcc39e ecd8b2 f4e3bf fdf2d8 fffbee");
  const cap = bake(() => {
    part(() => {
      ball(36, 9, 3.7, 3.7, RED, 0.04);
      dot(34.7, 7.6, WH, 2);
    });
  });
  function scene(f) {
    const ph = f / N * TAU;
    const swing = Math.sin(ph);
    const half = 14 - 3 * Math.abs(Math.cos(ph));
    part(() => {
      cyl(32.8, 38, 7.4, 28, RED, 0.02);
      rect(32.8, 40, 7.4, 22, (lx, ly) => {
        const n = (lx + 0.5 - 32.8) / 7.4 * 2 - 1;
        const m = (((ly + Math.asin(cl(n, -1, 1)) * 2.6 - f) % 8) + 8) % 8;
        if (m >= 1.9) return 0;
        return pk(GOLD, 0.7 - n * 0.32 - (m > 1.3 ? 0.22 : 0) + (m < 0.5 ? 0.12 : 0));
      });
      for (const [y, h] of [[38, 3.2], [62, 4]]) {
        cyl(31.8, y, 9.4, h, GOLD, 0.02);
        line(31.6, y + 1.4, 40.4, y + 1.4, GOLD[1], 1);
      }
    });
    stamp(cap);
    const turn = 2 * Math.cos(ph);
    part(() => ell(36 - turn, 25, half + 2.2, 15.2, (nx, ny, nz, lx, ly) => pk(WOOD, lit(nx, ny, nz) * 0.62 + Math.sin(ly * 2.6 + fbm(lx * 0.2, ly * 0.6) * 6) * 0.08)));
    part(() => {
      ell(36, 25, half + 1.2, 15.2, (nx, ny, nz, lx, ly) => {
        const d = nx * nx + ny * ny;
        return pk(WOOD, 0.6 - (nx + ny) * 0.24 * (d > 0.72 ? 1 : -0.4) + Math.sin(Math.sqrt(d) * 44 + fbm(lx * 0.4, ly * 0.4) * 5) * 0.08);
      });
    });
    part(() => ell(36, 25, half - 1.8, 11.8, (nx, ny, nz, lx, ly) => {
      const d = nx * nx + ny * ny;
      return pk(HEAD, 0.78 - (nx * 0.14 + ny * 0.2) - (d > 0.8 ? 0.2 : 0) + (fbm(lx * 1.3, ly * 1.3) - 0.5) * 0.24);
    }), WOOD[1]);
    const sx = (half - 2) / 12;
    for (let k = 0; k < 3; k++) {
      const a = k * TAU / 3 - ph;
      ell(36 + Math.cos(a) * 3.5 * sx, 25 + Math.sin(a) * 3.5, 2.9 * sx, 2.9, (nx, ny, nz) => pk(RED, lit(nx, ny, nz) * 0.4 + 0.3));
      for (let s = 1; s <= 9; s++) {
        const b = a - s * 0.16, r = 3.8 + s * 0.3;
        ell(36 + Math.cos(b) * r * sx, 25 + Math.sin(b) * r, (1.7 - s * 0.15) * sx + 0.2, 1.7 - s * 0.14, RED[3]);
      }
    }
    for (let k = 0; k < 14; k++) {
      const a = k * TAU / 14 + 0.3;
      const x = 36 + Math.cos(a) * (half - 0.4), y = 25 + Math.sin(a) * 13.3;
      ball(x, y, 0.85, 0.85, GOLD, 0.1);
      dot(x - 0.3, y - 0.3, GOLD[6], 1);
    }
    for (const side of [-1, 1]) {
      const hit = Math.max(0, swing * -side);
      const out = 1 - hit;
      const bx = 36 + side * (6 + out * 20), by = 29 + out * 8 - Math.sin(out * Math.PI) * 6;
      const ax = 36 + side * (half + 1), ay = 23;
      const mx = (ax + bx) / 2 + side * 2 * hit, my = (ay + by) / 2 - 5 * hit + 3 * out;
      const pt = (t) => [(1 - t) * (1 - t) * ax + 2 * t * (1 - t) * mx + t * t * bx, (1 - t) * (1 - t) * ay + 2 * t * (1 - t) * my + t * t * by];
      for (let i = 0; i < 12; i++) {
        const p = pt(i / 12), q = pt((i + 1) / 12);
        line(p[0], p[1], q[0], q[1], i % 2 ? RED[3] : RED[5], 2);
      }
      part(() => {
        ball(bx, by, 4.3, 4.3, RED, 0, 0.12);
        for (let j = -3; j <= 3; j += 1.6) line(bx + j * 0.5, by - Math.sqrt(16 - j * j) * 0.55 + j * 0.3, bx + j, by + Math.sqrt(16 - j * j) * 0.5, RED[2], 1);
        ell(bx - 1.3, by - 1.7, 1.2, 0.9, RED[6]);
        dot(bx - 1.6, by - 2, WH, 2);
      });
      part(() => ball(ax, ay, 1.9, 1.9, GOLD, 0));
      if (hit > 0.92) {
        spark(36 + side * 12, 32, 3, GOLD[4], WH);
        for (let i = 0; i < 4; i++) {
          fx(36 + side * (16.5 + i * 0.6), 38.5 + i * 0.6, GOLD[4]);
          fx(36 + side * 12, 39 + i * 0.7, GOLD[4]);
        }
      }
    }
    const q = (f % 12) / 12;
    for (let a = 0; a < 1.6; a += 0.05) {
      const b = a + q * Math.PI;
      fx(36 + Math.cos(b) * 10, 52 + Math.sin(b) * 3, a > 0.9 ? WOOD[5] : WOOD[4], a > 0.5 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return denden_drum_hi;
},
function(){
const pompom_boat_hi = (() => {
  // ポンポン船　12fps・48コマ
  const S = 164, N = 48, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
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
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const RED = R("43060f 6e0f1e a3162a d02432 ec3d3c ff7a5c ffc0a8");
  const BLUE = R("12265a 1d3a7a 2c62b8 3a7ace 4a93e0 8cc6f6 d4ecff");
  const GOLD = R("5c3408 8a5412 b8761a cf8d1e ffcb3d ffe87e fffbe0");
  const CREAM = R("a8907a c9b096 e3cbb0 f2dfc4 fff3dc ffffff");
  const SEA = R("17628c 2f8fc4 43aad4 5cc3e6 80d6ee a6e6f4 e4fbff");
  const SMOKE = R("6e768e 8a93a8 a8b0c2 c3cbdb e8edf5 ffffff");
  const boat = bake(() => {
    part(() => {
      cyl(29.6, 21, 8.6, 16, RED, 0.02);
      cyl(28.6, 20, 10.6, 3.2, GOLD, 0.02);
      cyl(29.6, 26.6, 8.6, 2.4, CREAM, 0.12);
      ell(34, 20.2, 4.4, 1.1, RED[0]);
    });
    part(() => {
      rect(22, 34, 22, 11, (lx, ly) => pk(CREAM, 0.78 - (lx - 22) / 70 - (lx > 39 ? 0.22 : 0) - (ly < 35.2 ? 0.2 : 0)));
      for (let x = 24; x < 44; x += 4.6) line(x, 34, x, 44, CREAM[2], 1);
      for (const x of [27, 37]) {
        ball(x, 39, 3.1, 3.1, GOLD, 0);
        ell(x, 39, 2.1, 2.1, (nx, ny) => pk(BLUE, 0.6 - ny * 0.3 + (nx + ny < -0.6 ? 0.35 : 0)));
        line(x - 1.4, 39.4, x + 0.2, 37.6, WH, 1);
      }
    });
    part(() => {
      poly([[18.8, 34.4], [23, 30.8], [43, 30.8], [47.4, 34.4]], (lx, ly) => pk(RED, (ly < 31.6 ? 0.8 : ly < 33.2 ? 0.6 : 0.36) - (lx - 33) / 90));
    });
    part(() => {
      cyl(48.7, 38, 4.4, 7, CREAM, 0.1);
      ell(50.9, 38, 2.2, 0.7, CREAM[5]);
      line(49.6, 38.4, 49.6, 41.5, CREAM[5], 1);
      cyl(47, 43.6, 8, 2.2, GOLD, 0);
    });
    part(() => {
      poly([[10.6, 43.6], [56, 43.6], [65.6, 40.6], [57.5, 56.4], [17.8, 56.4]], (lx, ly) => {
        const round = (ly - 44) / 12.4;
        const shade = 0.66 - (lx - 34) / 110 - round * 0.25 + (fbm(lx * 0.25, ly * 0.9) - 0.5) * 0.1;
        if (ly < 49) return pk(BLUE, shade + (ly < 45 ? 0.2 : 0));
        if (ly > 53.6) return pk(RED, shade - 0.3);
        return pk(RED, shade);
      });
      rect(12, 44, 46, 1, BLUE[5]);
      rect(14.5, 49, 47, 1.8, (lx, ly) => pk(GOLD, 0.72 - (lx - 34) / 90 - (ly > 49.6 ? 0.22 : 0)));
      for (let x = 18; x <= 56; x += 6.3) {
        ball(x, 46.6, 1, 1, CREAM, 0.1);
        dot(x - 0.3, 46.3, WH, 1);
      }
      line(18, 52, 33, 52, RED[5], 2);
      line(36, 52, 39, 52, RED[5], 2);
    });
  });
  function scene(f) {
    const ph = f / N * TAU;
    const dy = 1.6 * Math.sin(ph * 2);
    const tilt = 0.035 * Math.sin(ph * 2 + 1.2);
    spin(boat, tilt, 38, 48, 0, dy);
    const fl = Math.sin(ph * 4) * 0.8 + Math.sin(ph * 12) * 0.35;
    xf(tilt, 38, 48, 0, dy);
    part(() => {
      poly([[48.3, 37], [49, 33.5], [51 + fl, 28.8 - Math.abs(fl) * 0.5], [53.2, 33.8], [53, 37], [50.8, 38]], (lx, ly) => pk(GOLD, 0.42 + (ly - 29) / 22));
      ell(50.9, 35, 1.7, 2.7, GOLD[5]);
      ell(50.9, 36, 0.8, 1.4, WH);
    }, GOLD[1]);
    xf();
    const top = (x) => 57 + 1.4 * Math.sin(x * 0.42 + ph * 4);
    part(() => {
      rect(5, 52, 62, 14, (lx, ly) => {
        const s = top(lx);
        if (ly < s) return 0;
        if (ly > 62.6 && (lx < 5 + (ly - 62.6) * 1.4 || lx > 66 - (ly - 62.6) * 1.4)) return 0;
        if (ly < s + 0.8) return SEA[6];
        if (ly < s + 2) return SEA[5];
        const w = Math.sin((lx + f * 1.0) * TAU / 16 + ly * 1.9) + Math.sin(ly * 2.3 - lx * 0.25);
        if (w > 1.45) return SEA[5];
        return pk(SEA, 0.56 - (ly - 58) / 18 + w * 0.07);
      });
    }, BLUE[1]);
    for (let k = 0; k < 7; k++) {
      const u = (f / 24 + k / 7) % 1;
      const x = 18 - u * 12.5, y = 56 - Math.sin(u * Math.PI) * (3 + (k % 3)) + u * 4;
      const r = u < 0.6 ? 1.5 - u : 0.6;
      ell(x, y, r, r, (nx, ny) => (nx + ny < 0.3 ? WH : SEA[5]));
    }
    for (let x = 58; x < 65; x += 1.5) fx(x, 55.6 - ((x * 2 + f) % 8 < 4 ? 0.9 : 0), WH);
    for (let k = 0; k < 3; k++) {
      const u = (f / N * 2 + k / 3) % 1;
      const cx = 34 - u * 20, cy = 18 + dy * (1 - u) - u * 9;
      const rx = 2.6 + u * 4, ry = 1.7 + u * 2.2;
      const th = (1.5 - u * 0.8);
      ell(cx, cy, rx + th * 0.6, ry + th * 0.6, (nx, ny, nz, lx, ly) => {
        const ix = (lx - cx) / Math.max(0.6, rx - th * 0.7), iy = (ly - cy) / Math.max(0.5, ry - th * 0.7);
        if (ix * ix + iy * iy < 1) return 0;
        if (u > 0.7 && bay() < (u - 0.7) * 2.4) return 0;
        return pk(SMOKE, 0.66 - ny * 0.34 + (fbm(lx - cx, ly - cy) - 0.5) * 0.4);
      });
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return pompom_boat_hi;
},
function(){
const paper_tiger_bobble_hi = (() => {
  // 張り子の虎　12fps・48コマ
  const S = 164, N = 48, Z = 2.24, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [], pool = [];
  let cur = fb, CL = null, PX = 0, PY = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let BX0 = S, BY0 = S, BX1 = -1, BY1 = -1;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | Math.round(r) | (Math.round(g) << 8) | (Math.round(u) << 16)) >>> 0;
  }
  function R(s, n) {
    const src = s.split(" ").map((h) => C("#" + h)), len = n || 14, out = [];
    for (let i = 0; i < len; i++) {
      const f = i / (len - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out.push(mix(src[k], src[k + 1], f - k));
    }
    return out;
  }
  const INK = C("#251728"), WH = C("#ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay() { return B4[(PY & 3) * 4 + (PX & 3)] / 16; }
  function pk(r, v, d) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (bay() - 0.47) * (d === undefined ? 0.8 : d));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  function sp(x, y) { return h2(Math.floor(x * Z), Math.floor(y * Z)); }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function HX(u) { return (u - 35.5) * Z + 82; }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && !CL((x + 0.5 - 82) / Z + 35.5, (y + 0.5 - 82) / Z + 35.5)) return;
    cur[y * S + x] = c;
    if (x < BX0) BX0 = x;
    if (x > BX1) BX1 = x;
    if (y < BY0) BY0 = y;
    if (y > BY1) BY1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(HX(a)) - 1), xb = Math.min(S - 2, Math.ceil(HX(e)) + 1);
    const ya = Math.max(1, Math.floor(HX(b)) - 1), yb = Math.min(S - 2, Math.ceil(HX(f)) + 1);
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - 82) / Z + 35.5;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - 82) / Z + 35.5;
        const dx = u - OX - TX, dy = v - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1 || (CL && !CL(u, v))) continue;
        PX = x; PY = y;
        const c = fn(lx, ly, u, v);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, p) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, typeof p === "function" ? p : () => p);
  }
  function ell(cx, cy, rx, ry, p) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      return typeof p === "function" ? p(nx, ny, Math.sqrt(1 - d), lx, ly) : p;
    });
  }
  function ball(cx, cy, rx, ry, ramp, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly) => pk(ramp, lit(nx, ny, nz) + (bias || 0) + (tex ? tex * (fbm(lx * 1.1, ly * 1.1) - 0.5) : 0)));
  }
  function rr(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, (lx, ly) => {
      const qx = Math.abs(lx - (x0 + x1) / 2) - (w / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - (h / 2 - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      return typeof p === "function" ? p(lx, ly, d) : p;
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
  function poly(q, p) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const s of q) { a = Math.min(a, s[0]); e = Math.max(e, s[0]); b = Math.min(b, s[1]); f = Math.max(f, s[1]); }
    shape(a, b, e, f, (lx, ly) => (inPoly(q, lx, ly) ? (typeof p === "function" ? p(lx, ly) : p) : 0));
  }
  function seg(x0, y0, x1, y1, r0, r1, p) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, len = Math.sqrt(L);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const t = cl(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = lx - x0 - t * ux, qy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (typeof p !== "function") return p;
      const s = Math.sqrt(d) / r * ((ly - y0) * ux - (lx - x0) * uy >= 0 ? 1 : -1);
      return p(-uy / len * s, ux / len * s, Math.sqrt(Math.max(0, 1 - s * s)), t, lx, ly);
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, ramp, bias) {
    seg(x0, y0, x1, y1, r0, r1, (nx, ny, nz) => pk(ramp, lit(nx, ny, nz) + (bias || 0)));
  }
  function cyl(x, y, w, h, ramp, bias) {
    rect(x, y, w, h, (lx) => {
      const n = cl((lx + 0.5 - x) / w * 2 - 1, -1, 1), nz = Math.sqrt(1 - n * n);
      const gl = Math.abs(n + 0.45) < 0.13 ? 0.18 : 0;
      return pk(ramp, lit(n, 0, nz) + gl + (bias || 0));
    });
  }
  function hp(u, v) {
    const dx = u - OX, dy = v - OY;
    return [HX(OX + TX + dx * CA - dy * SA), HX(OY + TY + dx * SA + dy * CA)];
  }
  function line(x0, y0, x1, y1, c, k) {
    const a = hp(x0, y0), b = hp(x1, y1), w = k || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let q = 0; q < w; q++) for (let s = 0; s < w; s++) {
        if (CL && !CL((x + s - 82) / Z + 35.5, (y + q - 82) / Z + 35.5)) continue;
        put(x + s, y + q, c);
      }
    }
  }
  function dot(u, v, c, k) { line(u, v, u, v, c, k || 2); }
  function composite(top, x0, y0, x1, y1, edge) {
    const base = cur;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (edge && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
      }
    }
  }
  function part(draw, edge) {
    const base = cur, top = pool.pop() || new Uint32Array(S * S);
    const s0 = BX0, s1 = BY0, s2 = BX1, s3 = BY1;
    BX0 = S; BY0 = S; BX1 = -1; BY1 = -1;
    cur = top;
    draw();
    cur = base;
    if (BX1 >= 0) {
      composite(top, BX0, BY0, BX1, BY1, edge === undefined ? INK : edge);
      for (let y = BY0; y <= BY1; y++) top.fill(0, y * S + BX0, y * S + BX1 + 1);
    }
    pool.push(top);
    BX0 = Math.min(s0, BX0); BY0 = Math.min(s1, BY0); BX1 = Math.max(s2, BX1); BY1 = Math.max(s3, BY1);
  }
  function bake(draw, edge) {
    const base = cur, d = new Uint32Array(S * S);
    cur = d;
    xf();
    draw();
    xf();
    cur = base;
    const e = edge === undefined ? INK : edge, pix = [], rim = [];
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (d[i]) {
          pix.push(i);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        } else if (e && (d[i - 1] || d[i + 1] || d[i - S] || d[i + S])) rim.push(i);
      }
    }
    return { d, pix: Int32Array.from(pix), rim: Int32Array.from(rim), e, bb: [x0, y0, x1, y1] };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), off = oy * S + ox;
    for (const i of L.rim) {
      const x = i % S + ox, y = ((i / S) | 0) + oy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && cur[i + off]) put(x, y, L.e);
    }
    for (const i of L.pix) put(i % S + ox, ((i / S) | 0) + oy, L.d[i]);
  }
  function spin(L, a, cx, cy, dx, dy) {
    const px0 = HX(cx), py0 = HX(cy), tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a), bb = L.bb;
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? bb[2] + 1 : bb[0]) - px0, py = (k & 2 ? bb[3] + 1 : bb[1]) - py0;
      const rx = px0 + tx + px * ca - py * sa, ry = py0 + ty + px * sa + py * ca;
      x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0) - 1); y <= Math.min(S - 2, Math.ceil(y1) + 1); y++) {
      for (let x = Math.max(1, Math.floor(x0) - 1); x <= Math.min(S - 2, Math.ceil(x1) + 1); x++) {
        const qx = x + 0.5 - px0 - tx, qy = y + 0.5 - py0 - ty;
        const sx = Math.floor(px0 + qx * ca + qy * sa), sy = Math.floor(py0 - qx * sa + qy * ca);
        if (sx < 1 || sy < 1 || sx > S - 2 || sy > S - 2) continue;
        const i = sy * S + sx;
        if (L.d[i]) put(x, y, L.d[i]);
        else if (L.e && cur[y * S + x] && (L.d[i - 1] || L.d[i + 1] || L.d[i - S] || L.d[i + S])) put(x, y, L.e);
      }
    }
  }
  function fx(u, v, c, k) { post.push([Math.floor(HX(u)), Math.floor(HX(v)), k || 2, c]); }
  function spark(u, v, r, c, c2) {
    const x = Math.round(HX(u)), y = Math.round(HX(v)), n = Math.max(1, Math.round(r * Z)), w = c2 || WH;
    post.push([x, y, 2, w]);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? w : c;
      post.push([x + k + 1, y, 1, col], [x - k, y, 1, col], [x, y + k + 1, 1, col], [x, y - k, 1, col]);
      post.push([x + k + 1, y + 1, k <= n / 3 ? 1 : 0, col], [x - k, y + 1, k <= n / 3 ? 1 : 0, col]);
      post.push([x + 1, y + k + 1, k <= n / 3 ? 1 : 0, col], [x + 1, y - k, k <= n / 3 ? 1 : 0, col]);
    }
    if (n > 3) for (let k = 2; k <= n / 3 + 1; k++) post.push([x - k + 1, y - k + 1, 1, c], [x + k, y - k + 1, 1, c], [x - k + 1, y + k, 1, c], [x + k, y + k, 1, c]);
  }
  function ink(c) {
    return (0xff000000 | (22 + (c & 255) * 0.19) | ((12 + ((c >> 8) & 255) * 0.16) << 8) | ((32 + ((c >> 16) & 255) * 0.2) << 16)) >>> 0;
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const [x, y, k, c] of post) {
      for (let q = 0; q < k; q++) for (let s = 0; s < k; s++) {
        const a = x + s, b = y + q;
        if (a > 0 && b > 0 && a < S - 1 && b < S - 1) data[b * S + a] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const FUR = R("6a3408 8a4a0e b86c0c d8860f f7b21c ffd94a fff0a0");
  const STRIPE = R("140b1a 251728 3a2440 563658 77507a", 8);
  const WHITE = R("a89078 c9b096 e3cbb0 f2dfc4 fff3dc ffffff");
  const RED = R("43060f 6e0f1e a3162a d02432 ec3d3c ff7a5c ffc0a8");
  const GOLD = R("5c3408 8a5412 b8761a cf8d1e ffcb3d ffe87e fffbe0");
  const paper = (lx, ly) => (fbm(lx * 0.7, ly * 0.7) - 0.5) * 0.16 + (sp(lx, ly) - 0.5) * 0.06;
  const fur = (nx, ny, nz, lx, ly) => pk(FUR, lit(nx, ny, nz) * 0.82 + 0.1 + paper(lx, ly) + (Math.abs(nx + 0.42) + Math.abs(ny + 0.55) < 0.16 ? 0.18 : 0));
  const body = bake(() => {
    part(() => {
      for (const x of [19, 41]) {
        cyl(x, 49, 7, 15, FUR, -0.24);
        rect(x, 55, 7, 1.6, STRIPE[2]);
      }
    });
    part(() => {
      ell(30, 43, 19.2, 12.2, fur);
      for (const x of [17, 24, 31, 38]) {
        poly([[x - 2.2, 30], [x + 3, 30], [x + 1.6, 35], [x + 1.2, 39], [x - 1, 43.5], [x - 0.6, 37]], (lx, ly) => {
          const nx = (lx - 30) / 19, ny = (ly - 43) / 12;
          return nx * nx + ny * ny < 1 ? pk(STRIPE, 0.6 - (ny + nx) * 0.3 + paper(lx, ly)) : 0;
        });
      }
      ell(32, 51.4, 10.5, 3.6, (nx, ny, nz, lx, ly) => pk(WHITE, lit(nx, ny, nz) * 0.6 + 0.3 + paper(lx, ly)));
    });
    part(() => {
      for (const x of [12, 33]) {
        part(() => {
          cyl(x, 47, 9, 18, FUR, 0.04);
          for (const y of [53, 57]) rect(x + 0.6, y, 6.4, 1.8, (lx, ly) => (ly - y - 0.5 < (lx - x - 3) * 0.2 + 1 ? pk(STRIPE, 0.6 - (lx - x) / 16) : 0));
          rr(x, 60.6, 9, 4.4, 1.4, (lx, ly) => pk(WHITE, (lx < x + 4.5 ? 0.82 : 0.55) - (ly - 61) / 14));
          for (const k of [2.8, 5.6]) line(x + k, 62.4, x + k, 64.2, STRIPE[2], 1);
        });
      }
    });
  });
  const head = bake(() => {
    part(() => {
      for (const [x, s] of [[37, -1], [57, 1]]) {
        ell(x, 18, 5.6, 5.6, fur);
        ell(x - s * 0.5, 19, 3, 3, (nx, ny) => pk(RED, 0.68 + ny * 0.2 + (nx * nx + ny * ny < 0.35 ? 0.16 : -0.04)));
      }
    });
    part(() => {
      ell(47, 30, 15.2, 14.2, fur);
      seg(47, 16, 47, 23.5, 1.7, 0.4, STRIPE[2]);
      seg(41.8, 17, 43.2, 21.5, 1.2, 0.3, STRIPE[2]);
      seg(52.2, 17, 50.8, 21.5, 1.2, 0.3, STRIPE[2]);
      line(44.4, 19.6, 49.6, 19.6, STRIPE[2], 2);
      for (const s of [-1, 1]) {
        seg(47 + s * 14.6, 26, 47 + s * 9, 28, 1.5, 0.3, STRIPE[2]);
        seg(47 + s * 14.6, 32, 47 + s * 10, 33, 1.5, 0.3, STRIPE[2]);
      }
    });
    part(() => {
      for (const x of [43, 51]) ell(x, 36, 5.6, 4.6, (nx, ny, nz, lx, ly) => pk(WHITE, lit(nx, ny, nz) * 0.55 + 0.42 + paper(lx, ly)));
      for (const x of [40.5, 42.5, 41.5]) dot(x, x === 41.5 ? 36.8 : 35.6, FUR[1], 1);
      for (const x of [52.5, 54.5, 53.5]) dot(x, x === 53.5 ? 36.8 : 35.6, FUR[1], 1);
    }, FUR[1]);
    part(() => {
      poly([[41.8, 36.8], [52.2, 36.8], [50.2, 42], [47, 43.4], [43.8, 42]], (lx, ly) => pk(RED, 0.5 - (ly - 37) / 20));
      ell(47, 41.6, 2.8, 1.8, (nx, ny) => pk(RED, 0.82 - ny * 0.2));
      line(47, 40.4, 47, 42, RED[3], 1);
      for (const x of [43.6, 50.4]) poly([[x - 1.1, 36.8], [x + 1.1, 36.8], [x, 40.2]], WH);
    });
    part(() => {
      poly([[43.6, 31], [50.6, 31], [48.2, 34.6], [45.8, 34.6]], (lx, ly) => pk(RED, 0.4 - (ly - 31) / 16));
      line(45, 31.8, 46.6, 31.8, RED[6], 2);
      line(47, 34.6, 47, 36.6, STRIPE[2], 1);
    });
    for (const x of [41, 53]) {
      part(() => ell(x, 27, 3.7, 3.9, (nx, ny) => (ny < -0.55 ? WHITE[2] : WH)), STRIPE[1]);
    }
    line(36.8, 22, 44.4, 23.2, STRIPE[2], 3);
    line(49.6, 23.2, 56.4, 21.4, STRIPE[2], 3);
    for (const s of [-1, 1]) {
      line(47 + s * 8, 35, 47 + s * 15.4, 32.8, WH, 1);
      line(47 + s * 8, 36.4, 47 + s * 15.6, 35.8, WH, 1);
      line(47 + s * 8, 37.6, 47 + s * 15, 38.8, WHITE[2], 1);
    }
  });
  const collar = bake(() => {
    part(() => {
      seg(37.5, 43.6, 47, 47.2, 1.8, 1.8, (nx, ny, nz, t, lx, ly) => pk(RED, lit(nx, ny, nz) * 0.8 + Math.sin(t * 40) * 0.1));
      ball(44, 49.4, 3, 3, GOLD, 0);
      line(41.6, 49.6, 46.4, 49.6, GOLD[1], 1);
      ell(44, 51, 0.7, 1, GOLD[0]);
      dot(42.8, 48, WH, 2);
    });
  });
  function scene(f) {
    const ph = f / N * TAU;
    const hx = 3.6 * Math.sin(ph * 2), hy = 2.4 * Math.sin(ph * 4);
    const ha = 0.13 * Math.sin(ph * 2 + 0.8);
    const tw = Math.sin(ph * 2) * 1.5;
    part(() => {
      const t = (nx, ny, nz, s, lx, ly) => pk(FUR, lit(nx, ny, nz) * 0.85 + 0.08 + paper(lx, ly));
      seg(15, 42, 10, 34, 3, 2.8, t);
      seg(10, 34, 11 + tw, 24, 2.8, 2.4, t);
      seg(11 + tw, 24, 16 + tw, 21, 2.4, 1.8, (nx, ny, nz) => pk(STRIPE, lit(nx, ny, nz)));
      seg(9.6, 37, 14.6, 36, 0.9, 0.9, STRIPE[2]);
      seg(7, 30, 12, 29, 0.9, 0.9, STRIPE[2]);
    });
    stamp(body);
    spin(head, ha, 47, 40, hx, hy);
    xf(ha, 47, 40, hx, hy);
    const look = Math.sin(ph * 2);
    for (const x of [41, 53]) {
      ell(x + look, 27.6, 2.3, 2.7, (nx, ny) => (ny > 0.35 ? C("#6a3c2a") : INK));
      dot(x - 0.9 + look, 26.2, WH, 3);
      dot(x + 0.8 + look, 29, WH, 1);
    }
    xf();
    stamp(collar);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    cur = fb;
    CL = null;
    xf();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return paper_tiger_bobble_hi;
}
]);
