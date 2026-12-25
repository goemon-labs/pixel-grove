window.pixelBatch("4051-hi",[
function(){
const wedding_dress_hi = (() => {
// ウェディングドレス　12fps・48コマ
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
const woodV = (x, y) => wood(y, x);
const weave = (x, y) => ((x + y * 2) % 4 === 0 ? -0.09 : (x * 2 + y) % 5 === 0 ? 0.07 : 0);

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

const WH = ramp("67648f 8e8cb6 b7b9d9 d9dcef f1f2fb ffffff", 16);
const PK = ramp("7c2c54 a8486e d8709a f49ab8 ffc4d6 ffeef4", 12);
const WD = ramp("3a1c14 5a3020 8a5030 b87a48 dca46a f4cc98", 10);
const SKIN = ramp("6a4a3c 8a6450 bc9274 e2bc98 f8dcb8 fff0d8", 10);
const PL = ramp("8a7490 c8b4bc f4e8e0 ffffff", 8);
const HEM = C("#8a86b4"), WHITE = C("#ffffff"), GOLD = C("#ffd97a"), SEAM = C("#a4a4cc");

function tier(top, bot, w0, w1, sway) {
  part(() => {
    shape(34 - w1 - 4, top, 34 + w1 + 4, bot + 3, (u, v, x, y) => {
      const t = Math.min(1, (v - top) / (bot - top));
      const cx = 34 + sway * t, w = w0 + (w1 - w0) * Math.sin(t * Math.PI / 2);
      const n = (u - cx) / w;
      if (n > 1 || n < -1) return 0;
      const hem = bot + 2.4 * Math.abs(Math.sin((u - cx) * Math.PI / 7));
      if (v > hem) return 0;
      const a = Math.asin(n);
      const fold = Math.sin(a * 9 + 1) * 0.16 * t + Math.sin(a * 23) * 0.04 * t;
      let l = 1.0 - Math.abs(n + 0.35) * 0.56 + fold;
      const d = hem - v;
      if (d < 3.2) {
        // レースの縁
        const lx = Math.round((u - cx) * K), ly = Math.round(d * K);
        if (ly === 6) return HEM;
        if (ly < 6 && (lx + 60) % 4 === 0 && ly % 3 === 1) return HEM;
        if (ly < 2) return WHITE;
        if ((lx + ly + 80) % 5 === 0) l -= 0.2;
      } else if (hash(x, y) > 0.985) return WHITE;
      return pick(WH, l, x, y);
    });
  }, C("#6f6a9c"));
}

function scene(f, ph) {
  still("stand", () => {
    tube(34, 54, 61, 2, 2.4, WD, woodV);
    ell(34, 60.5, 11, 2.6, WD, wood);
    ell(34, 59.4, 4, 1.4, WD, null, 0.1);
  });
  part(() => { tube(34, 9.5, 17, 2.5, 3.8, SKIN, weave); ell(34, 9, 3.8, 2, WD); ell(34, 6.8, 2, 2, WD, null, 0.1); });
  part(() => { ell(34, 19, 11, 5.4, SKIN, weave); line(34, 14, 34, 19, SKIN[3]); });
  const s = [1, 2, 3].map(k => Math.sin(ph - k * 0.8) * k * 0.7);
  tier(40, 56, 11, 25, s[2]);
  tier(34, 46, 9, 20, s[1]);
  tier(30, 38, 6, 14, s[0]);
  still("bodice", () => {
    shape(22, 16, 46, 31, (u, v, x, y) => {
      const t = Math.max(0, Math.min(1, (v - 18) / 13)), w = 10.8 - 6.2 * t, n = (u - 34) / w;
      if (n > 1 || n < -1) return 0;
      const neck = 22 - 3.6 * Math.abs(Math.sin((u - 34) * Math.PI / 11));
      if (v < neck) return 0;
      let l = 0.98 - Math.abs(n + 0.35) * 0.7;
      if (v < neck + 0.9) return (x + y) % 3 === 0 ? SEAM : WHITE;
      if (v < 25.5 && (x % 5 === 0 && y % 4 === 0 || (x + 2) % 5 === 0 && (y + 2) % 4 === 0)) l -= 0.28;
      return pick(WH, l, x, y);
    });
    line(34, 23, 34, 30, WH[5]);
    line(29, 22.5, 32, 30, WH[7]);
    line(39, 22.5, 36, 30, WH[4]);
  }, C("#5c5588"));
  const fl = Math.sin(ph * 2);
  part(() => {
    poly([[32, 33], [27.6, 45 + fl], [31, 43 + fl], [33, 46.5 + fl], [35, 33]], (u, v, x, y) => pick(PK, 0.55 + Math.sin(u * 1.6 + v * 0.2) * 0.16, x, y));
    poly([[34, 33], [36, 47.5 - fl], [38.4, 44 - fl], [41.6, 45.5 - fl], [36, 33]], (u, v, x, y) => pick(PK, 0.68 + Math.sin(u * 1.5 - v * 0.2) * 0.16, x, y));
    line(33, 34, 30.4, 42 + fl, PK[2]);
    line(35.5, 34, 38.4, 42 - fl, PK[4]);
  });
  still("bow", () => {
    part(() => { ell(27, 31, 6.8, 4.2, PK); ell(41, 31, 6.8, 4.2, PK); });
    line(22.5, 30, 30, 32, PK[2]); line(23.5, 33, 30, 32.6, PK[3]);
    line(45.5, 30, 38, 32, PK[2]); line(44.5, 33, 38, 32.6, PK[3]);
    ell(25, 29.4, 2.4, 1, PK[10]); ell(39.4, 29.4, 2.4, 1, PK[10]);
    part(() => ell(34, 32, 3.5, 3.2, PK));
    for (let i = -5; i <= 5; i++) bead(34 + i * 1.5, 29.6 + Math.abs(i) * -0.05, 0.7, PL);
    for (let i = -5; i <= 5; i++) bead(34 + i * 2.1, 17.6 + i * i * 0.17, 0.75, PL);
    bead(34, 20, 1.3, PL);
  });
  const pearls = [[29, 25], [39, 25], [23, 37], [34, 37], [45, 37], [19, 46], [29, 47], [41, 46], [50, 45], [14, 55], [24, 57], [34, 56], [45, 57], [54, 55], [27, 41]];
  pearls.forEach((q, i) => {
    const on = (f + i * 7) % 16;
    const dx = q[1] > 50 ? s[2] : q[1] > 42 ? s[1] : q[1] > 33 ? s[0] : 0;
    bead(q[0] + dx, q[1], 1, PL);
    if (on < 3) sparkle(q[0] + dx, q[1], on === 1 ? 2.2 : 1.4, WHITE, GOLD);
  });
}

return render;
})();
return wedding_dress_hi;
},
function(){
const santa_costume_hi = (() => {
// サンタ服　12fps・48コマ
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

const RD = ramp("4a0a18 64101f 97182a c82432 e83c3a ff6a55 ff9a78", 16);
const FU = ramp("77769c 9c9cbe c6cae2 e9ecf8 ffffff", 12);
const BK = ramp("0c0812 17101c 2b2233 443850 6a5c78 9a8ca8", 12);
const GO = ramp("5a300a 8a5412 cf8d1e ffcb3d fff09a fffdf0", 12);
const FE = C("#77769c"), SP = C("#fff6b0"), SP2 = C("#ffcb3d");
const velvet = (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.05;

// もこもこした白い縁
function fluff(x0, y0, x1, y1, r) {
  const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
  shape(Math.min(x0, x1) - r - 1, Math.min(y0, y1) - r - 1, Math.max(x0, x1) + r + 1, Math.max(y0, y1) + r + 1, (u, v, x, y) => {
    let t = ((u - x0) * ax + (v - y0) * ay) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const nx = (u - x0 - t * ax) / r, ny = (v - y0 - t * ay) / r;
    const d = nx * nx + ny * ny + (noise(x * 0.42, y * 0.42) - 0.5) * 0.7;
    if (d > 1.05) return 0;
    const l = -0.22 * nx - 0.4 * ny + 0.45 * Math.sqrt(Math.max(0, 1 - d)) + 0.38 + (noise(x * 0.33, y * 0.33) - 0.5) * 0.5;
    return pick(FU, l, x, y);
  });
}
function sleeve(d) {
  const sx = 34 - d * 10, ex = 34 - d * 23;
  part(() => {
    cap(sx, 31, ex, 49, 5.8, 5.2, RD, velvet, d > 0 ? 0 : -0.14);
    line(sx - d * 2, 32, ex - d * 1, 45, RD[5]);
    line(sx + d * 1, 38, ex + d * 4, 46, RD[5]);
  });
  part(() => fluff(34 - d * 26, 49, 34 - d * 19.5, 53.4, 3.5), FE);
}

function scene(f, ph) {
  still("coat", () => {
    sleeve(1);
    sleeve(-1);
    part(() => {
      tube(34, 27, 57, 11, 17, RD, velvet);
      line(26, 34, 22, 56, RD[4]); line(27, 34, 23, 56, RD[11]);
      line(43, 34, 47, 56, RD[3]);
      line(30, 51, 28, 56, RD[5]); line(40, 51, 42, 56, RD[4]);
    });
    part(() => fluff(34, 30, 34, 57, 2.8), FE);
    part(() => fluff(18, 58, 50, 58, 3.5), FE);
    part(() => {
      tube(34, 42, 48.4, 14.5, 15.7, BK, leather);
      line(20, 43, 48, 43, BK[7]); line(19.6, 47.2, 48.4, 47.2, BK[5]);
      for (let x = 43; x < 48; x += 2) dot(x, 45.2, BK[0]);
    });
    part(() => {
      box(28.6, 40.6, 11.4, 9.6, (u, v, x, y) => {
        const e = Math.min(u - 28.6, v - 40.6), o = Math.min(40 - u, 50.2 - v);
        if (u > 31.4 && u < 37.4 && v > 43.2 && v < 47.6) return 0;
        return pick(GO, (e < 0.9 ? 0.86 : o < 0.9 ? 0.3 : 0.62) + metal(x, y), x, y);
      });
    });
    box(31.4, 43.2, 6, 4.4, BK[2]);
    box(33.6, 44.8, 5.4, 1.3, GO[9]);
    line(31.4, 43.2, 37.4, 43.2, GO[2]);
    part(() => { fluff(25, 27, 34, 31.6, 3.3); fluff(43, 27, 34, 31.6, 3.3); }, FE);
    for (const y of [36, 53]) bead(37.6, y, 1.3, GO);
  });
  const bob = Math.sin(ph * 2) * 2.2, sw = Math.sin(ph) * 2;
  part(() => {
    poly([[23, 20], [26, 11], [32, 6], [40, 5], [47, 8], [52 + sw, 15 + bob], [48 + sw, 16.4 + bob], [44, 13], [45, 20]], (u, v, x, y) => pick(RD, 1.04 - (u - 23) / 34 - (v - 5) / 60 + Math.sin(u * 0.5 - v * 0.3) * 0.07 + velvet(x, y), x, y));
    line(36, 9, 43, 9.4, RD[5]); line(43, 9.4, 48 + sw * 0.5, 13 + bob * 0.5, RD[3]);
    line(27, 15, 34, 8, RD[13]);
  });
  still("brim", () => fluff(23, 21, 45, 21, 3.4), FE);
  part(() => fluff(52 + sw, 19 + bob, 52.01 + sw, 19 + bob, 4.7), C("#5c5a84"));
  const k = f % 24;
  if (k < 8) sparkle(12, 17, k < 4 ? 1.2 : 2.2, SP, SP2);
  else if (k > 11 && k < 20) sparkle(59, 33, k < 16 ? 2.2 : 1.2, SP, SP2);
}

return render;
})();
return santa_costume_hi;
},
function(){
const top_hat_hi = (() => {
// シルクハット　12fps・48コマ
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

const BK = ramp("100a18 1b1424 2a2036 3d3150 57476e 7d6c98 a898c4", 18);
const RD = ramp("3a0612 560a1c 84102a ae1a38 d43048 f25a68 ff98a0", 14);
const GO = ramp("5a300a 8a5412 cf8d1e ffcb3d fff09a fffdf0", 12);
const G1 = C("#ffffff"), G2 = C("#c4b6de"), G3 = C("#8d7caa"), G4 = C("#6c5c88"), SP2 = C("#b9a8f0");
const silk = (x, y) => (hash(x, 3) - 0.5) * 0.08 + (hash(x, y >> 2) - 0.5) * 0.05;

function scene(f, ph) {
  const sx = Math.sin(ph);
  turn(sx * 0.15, 34, 38, 0, Math.cos(ph * 2), () => {
    // つば
    shape(7, 43, 61, 59, (u, v, x, y) => {
      const nx = (u - 34) / 27, ny = (v - 51) / 8, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (d > 0.84 && ny > 0.1) return d > 0.93 ? BK[12] : BK[8];
      const l = 0.34 - nx * 0.22 - ny * 0.16 + (Math.abs(d - 0.66) < 0.05 ? 0.1 : 0);
      return pick(BK, l + silk(x, y), x, y);
    });
    const gy = (f % 24) / 24 * 36 + 13;
    part(() => {
      shape(15, 14, 53, 54, (u, v, x, y) => {
        const t = Math.max(0, Math.min(1, (v - 16) / 34)), w = 18 - 2.5 * Math.sin(t * Math.PI / 2);
        const n = (u - 34) / w;
        if (n > 1 || n < -1 || v < 14.6) return 0;
        if (v > 50 && n * n + ((v - 50) / 3.8) ** 2 > 1) return 0;
        const lx = 23 - sx * 1.5, dx = Math.abs(u - lx), dy = Math.abs(v - gy);
        if (v > 19 && v < 39) {
          if (dx < 0.45) return dy < 3 ? G1 : dy < 7 ? G2 : G3;
          if (dx < 1.2) return dy < 5 ? G2 : G4;
          if (Math.abs(u - lx - 2.6) < 0.45) return dy < 3 ? G2 : BK[11];
          if (Math.abs(u - 45.4) < 0.45) return dy < 4 ? G3 : BK[9];
        }
        let l = 0.72 - Math.abs(n + 0.4) * 0.5;
        if (n > 0.84) l += 0.2;
        return pick(BK, l + silk(x, y), x, y);
      });
    }, BK[0]);
    // 天面
    part(() => {
      ell(34, 15, 18.6, 4.9, BK, null, 0.05);
      ell(34, 15.3, 15, 3.2, BK[5]);
      ell(34, 15.6, 14.2, 2.8, BK, silk, -0.12);
      ell(28.6, 14.2, 6, 1, BK[10]);
      line(24, 14, 30, 13.2, BK[14]);
    }, BK[1]);
    // 深紅のリボン帯
    shape(16, 36, 52, 52, (u, v, x, y) => {
      const n = (u - 34) / 16.3;
      if (n > 1 || n < -1) return 0;
      const top = 39 + 2.6 * Math.sqrt(1 - n * n), bot = top + 8.2;
      if (v < top || v > bot) return 0;
      if (v < top + 0.6 || v > bot - 0.6) return RD[1];
      if (v < top + 1.5) return pick(RD, 0.92 - Math.abs(n + 0.38) * 0.6, x, y);
      const rib = (x % 3 === 0) ? -0.1 : 0;
      return pick(RD, 0.86 - Math.abs(n + 0.38) * 0.62 + rib, x, y);
    });
    const bx = 34 + sx * 10;
    part(() => {
      poly([[bx - 6.6, 41.4], [bx, 45], [bx - 6.6, 49.4]], (u, v, x, y) => pick(RD, 0.82 - (v - 41) * 0.05, x, y));
      poly([[bx + 6.6, 41.4], [bx, 45], [bx + 6.6, 49.4]], (u, v, x, y) => pick(RD, 0.7 - (v - 41) * 0.05, x, y));
      line(bx - 5.4, 43, bx - 1, 45, RD[4]); line(bx + 5.4, 43, bx + 1, 45, RD[3]);
      part(() => { ell(bx, 45.4, 2.8, 3.2, GO); ell(bx, 45.4, 1.3, 1.6, RD, null, 0.1); });
      dot(bx - 0.6, 44.6, G1);
    });
  });
  if (f % 24 < 8) sparkle(56, 17, f % 24 < 4 ? 1.8 : 2.6, G1, SP2);
  if ((f + 12) % 24 < 8) sparkle(9, 33, 1.8, G1, SP2);
}

return render;
})();
return top_hat_hi;
},
function(){
const stacked_snowman_hi = (() => {
// 雪だるま　12fps・48コマ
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

const SN = ramp("66749f 8794c0 afbcdf d5dff3 f0f5ff ffffff", 18);
const RD = ramp("4c0814 6e0f1e a3162a d02432 ee4a3c ff8268 ffb49c", 14);
const GR = ramp("0c3426 14533a 1f7a48 35a857 6ed070 b0eca0", 12);
const YG = ramp("5a7c20 8cb430 c8e858 f0ffa8", 8);
const BR = ramp("2c160c 4a2818 7a4626 a86a38 d09860", 10);
const OR = ramp("8a2c08 c84c10 f47a24 ffab48 ffd488", 10);
const CO = ramp("120c18 2c2438 4c4060 8c80a0", 8);
const GO = ramp("8a5412 cf8d1e ffcb3d fff09a", 8);
const PINK = ramp("e87c94 ffaab4 ffd0d4", 5);
const EDGE = C("#4d5684"), WHITE = C("#ffffff"), BLUE = C("#9ec4ff");
const snow = (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.14 + (hash(x, y) > 0.975 ? 0.22 : 0);
const knit = (x, y) => ((x + (y % 4 < 2 ? y % 2 : -(y % 2))) % 3 === 0 ? -0.16 : 0) + (y % 4 === 0 ? -0.07 : 0);

function twig(x0, y0, a, d) {
  const x1 = x0 + Math.cos(a) * 14 * d, y1 = y0 - Math.sin(a) * 14;
  part(() => {
    cap(x0, y0, x1, y1, 1.3, 0.95, BR);
    const mx = x0 + (x1 - x0) * 0.68, my = y0 + (y1 - y0) * 0.68;
    cap(mx, my, mx + Math.cos(a + 0.8) * 5.4 * d, my - Math.sin(a + 0.8) * 5.4, 0.85, 0.55, BR);
    cap(x1, y1, x1 + Math.cos(a - 0.7) * 4.2 * d, y1 - Math.sin(a - 0.7) * 4.2, 0.85, 0.5, BR, null, 0.1);
    line(x0, y0 - 0.4, x1, y1 - 0.4, BR[7]);
  });
}

function scene(f, ph) {
  const wave = Math.sin(ph * 2) * 0.5;
  twig(22, 42, 0.15, -1);
  twig(46, 42, 0.72 + wave * 0.65, 1);
  still("body", () => {
    part(() => ell(34, 49, 17, 13.6, SN, snow), EDGE);
    for (const q of [[44, 1.9], [51, 1.9], [57, 1.7]]) part(() => { bead(34, q[0], q[1], CO); }, SN[4]);
  });
  turn(Math.sin(ph) * 0.17, 34, 36, 0, 0, () => {
    part(() => ell(34, 26, 13, 12, SN, snow), EDGE);
    const blink = f % 24 > 20;
    for (const x of [28.6, 39.4]) {
      if (blink) { line(x - 1.6, 24, x + 1.6, 24, CO[1], 2); }
      else { ell(x, 24, 1.7, 2.2, CO[1]); dot(x - 0.5, 23, WHITE, 2); dot(x + 0.6, 25, CO[5], 1); }
    }
    ell(25, 29, 2.4, 1.3, PINK); ell(43, 29, 2.4, 1.3, PINK);
    for (const q of [[29, 31.4], [31.2, 33.2], [34, 34], [36.8, 33.2], [39, 31.4]]) bead(q[0], q[1], 0.85, CO);
    part(() => {
      poly([[33, 25.8], [46.6, 29.2], [33, 31.4]], (u, v, x, y) => pick(OR, 0.95 - (v - 25.8) * 0.13 - (u - 33) * 0.012, x, y));
      for (const u of [36.5, 39.8, 42.8]) line(u, 27.4 + (u - 36) * 0.14, u - 0.6, 28.8 + (u - 36) * 0.1, OR[2]);
    });
    // バケツ帽
    part(() => {
      tube(34, 6.4, 17, 7.6, 10.2, RD, (x, y) => (x % 7 === 0 ? 0.05 : 0));
      ell(34, 6.6, 7.6, 1.9, RD, null, 0.18);
      ell(34, 6.8, 5.6, 1.1, RD[5]);
      tube(34, 16, 18.4, 11.6, 12.2, RD);
      line(23, 16.2, 45, 16.2, RD[11]);
      box(25.4, 11.6, 17.2, 2.4, (u, v, x, y) => pick(GO, 0.95 - Math.abs(u - 31) / 15 + metal(x, y), x, y));
      line(26.6, 8, 25.2, 15, RD[11]);
      bead(25.6, 12.8, 1.1, CO); bead(42.4, 12.8, 1.1, CO);
    });
  });
  // 首巻き
  const fl = Math.sin(ph * 2 - 1) * 1.5;
  part(() => {
    shape(20, 34.4, 48, 40.4, (u, v, x, y) => {
      const t = (v - 34.4) / 6, w = 10.6 + 2.2 * t, n = (u - 34) / w;
      if (n > 1 || n < -1) return 0;
      const l = 0.82 - Math.abs(n + 0.36) * 0.6 + knit(x, y) - (t > 0.75 ? 0.15 : 0);
      return pick((u + 40) % 5 < 1.7 ? YG : GR, l, x, y);
    });
  });
  part(() => {
    poly([[24, 37], [30.4, 39], [28 + fl, 52.4], [20 + fl, 50]], (u, v, x, y) => pick((v > 46.4 && v < 48.6) ? YG : GR, 0.68 - (u - 20) * 0.028 + knit(x, y), x, y));
    line(25, 41, 23 + fl, 49, GR[9]);
    for (let i = 0; i < 5; i++) line(20.8 + fl + i * 1.7, 50 + i * 0.5, 20.4 + fl + i * 1.7, 52.6 + i * 0.5, GR[8]);
  });
  [[8, 10, 0], [58, 8, 20], [61, 55, 34], [6, 57, 10]].forEach(q => {
    const y = q[1] + ((f + q[2]) % 48) / 8;
    sparkle(q[0], y - 2, (f + q[2]) % 16 < 8 ? 1.1 : 2, WHITE, BLUE);
  });
}

return render;
})();
return stacked_snowman_hi;
},
function(){
const watermelon_splitting_hi = (() => {
// すいか割り　12fps・48コマ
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
const weave = (x, y) => ((x + y * 2) % 4 === 0 ? -0.09 : (x * 2 + y) % 5 === 0 ? 0.07 : 0);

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

const GR = ramp("082a1c 0f3d28 176034 27863c 46ac46 7ed25a c0f088", 16);
const ST = ramp("04160f 08241a 0c3320 12452a 1c5a30 2c7840", 12);
const RD = ramp("7c0c20 a3162a d02c3c f0444c ff6e68 ffa090", 12);
const WD = ramp("40200c 6a3c1e a86a34 d89c54 f8c87a ffe8b4", 12);
const BLU = ramp("123c6c 1c5c9c 2474b8 3492d0 6cbcec", 8);
const WHM = ramp("8c9cc0 b8c8e0 dce8f8 ffffff", 8);
const CL = ramp("8c1424 b82030 e0303c ff6c68", 8);
const PITH = C("#e8f4c0"), PITH2 = C("#b0d880"), SEED = C("#251728"), SEEDL = C("#6c4450");
const Y1 = C("#fff09a"), Y2 = C("#ffcb3d"), R1 = C("#ff5a60"), R2 = C("#d02c3c"), WHITE = C("#ffffff");
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function half(side, gap, open) {
  const cx = 29 + side * gap;
  part(() => {
    shape(cx - 16, 26.6, cx + 16, 57.2, (u, v, x, y) => {
      const nx = (u - cx) / 16, ny = (v - 42) / 15, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (gap > 0.2) { if ((u - cx) * side < open * (58 - v) * 0.2) return 0; }
      else if (side < 0 ? u > 29 : u <= 29) return 0;
      const lat = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(1.001 - ny * ny))));
      const zig = Math.sin(ny * 13) * 0.1 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.3;
      const stripe = Math.cos((lat + zig) * 7.5) > 0.45;
      let l = -0.34 * nx - 0.46 * ny + 0.68 * Math.sqrt(1 - d) + 0.05 + (hash(x, y) - 0.5) * 0.09;
      if (d > 0.78 && nx + ny > 0.45) l += 0.13;
      return pick(stripe ? ST : GR, l, x, y);
    });
    if (gap > 0.2) {
      const x0 = cx + side * 0.4, w = 2 + open * 5;
      poly([[x0, 28.4], [x0 + side * w * 1.55, 34], [x0 + side * w * 1.05, 50.4], [x0, 57]], PITH);
      poly([[x0, 29.6], [x0 + side * (w * 1.55 - 1.2), 34.5], [x0 + side * (w * 1.05 - 0.9), 49.8], [x0, 55.6]], PITH2);
      poly([[x0, 30.6], [x0 + side * (w * 1.55 - 1.9), 35], [x0 + side * (w * 1.05 - 1.5), 49], [x0, 54.2]], (u, v, x, y) => pick(RD, (side < 0 ? 0.72 : 0.58) - Math.abs(v - 38) * 0.014 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.35, x, y));
      for (const q of [[1.8, 36], [4, 40.6], [2.2, 44.4], [3.8, 48], [1.2, 50.6]]) {
        if (q[0] + 1 < w) { ell(x0 + side * q[0], q[1], 0.65, 1.05, SEED); dot(x0 + side * q[0] - 0.2, q[1] - 0.4, SEEDL, 1); }
      }
    }
  });
}

function scene(f, ph) {
  still("mat", () => {
    poly([[12, 46], [56, 46], [64, 62], [4, 62]], (u, v, x, y) => {
      const n = (u - 34) / (22 + (v - 46) * 0.5);
      const s = Math.floor((n + 1) * 4.5);
      const l = 0.76 - (u - 4) / 200 + weave(x, y) * 1.4;
      if (v > 60.2) return pick(s % 2 ? BLU : WHM, l - 0.4, x, y);
      return pick(s % 2 ? BLU : WHM, l, x, y);
    });
    line(12, 46.4, 56, 46.4, WHM[7]);
    ell(31, 56.4, 15, 2.6, BLU[1]);
  });
  const rest = [55, 57, 58, 9], up = [61, 36, 47, 6], hit = [60, 24, 31, 27];
  let stick, open = 0;
  if (f < 16) stick = rest;
  else if (f < 22) stick = lerp(rest, up, (f - 15) / 6);
  else if (f < 25) stick = lerp(up, hit, (f - 21) / 3);
  else if (f < 38) { stick = hit; open = Math.min(1, (f - 24) / 3); }
  else { const t = (f - 37) / 11; stick = lerp(hit, rest, t); open = Math.max(0, 1 - t * 1.4); }
  const gap = open * 5;
  if (gap > 0.2) { half(-1, gap, open); half(1, gap, open); }
  else still("melon", () => { half(-1, 0, 0); half(1, 0, 0); }, INK);
  part(() => { cap(29 - gap, 28, 30 - gap, 23.6, 1.2, 1, GR, null, 0.1); cap(30 - gap, 23.6, 34.4 - gap, 22.8, 0.9, 0.6, GR); });
  const fl = Math.sin(ph * 2);
  part(() => {
    poly([[37, 55], [57, 53], [58, 58], [38, 60]], (u, v, x, y) => pick(Math.floor(u / 4) % 2 ? CL : WHM, 0.82 - (v - 53) * 0.05 + weave(x, y), x, y));
    poly([[55, 54], [63, 49 + fl], [62, 54 + fl]], (u, v, x, y) => pick(CL, 0.72 + weave(x, y), x, y));
    poly([[55, 56], [64, 57 - fl], [61, 61 - fl]], (u, v, x, y) => pick(WHM, 0.8 + weave(x, y), x, y));
    part(() => ell(55.6, 55.4, 2.2, 2.4, CL));
  });
  part(() => {
    cap(stick[0], stick[1], stick[2], stick[3], 2.1, 2.7, WD, (x, y) => (noise(x * 0.6, y * 0.14) - 0.5) * 0.3);
    line(stick[0] - 0.8, stick[1] - 0.8, stick[2] - 0.8, stick[3], WD[10]);
    const g = lerp([stick[0], stick[1]], [stick[2], stick[3]], 0.22);
    cap(stick[0], stick[1], g[0], g[1], 2.5, 2.5, CL, null, -0.12);
    for (let i = 1; i < 5; i++) { const q = lerp([stick[0], stick[1]], g, i / 5); line(q[0] - 1.8, q[1] - 0.6, q[0] + 1.8, q[1] + 0.6, CL[0]); }
  });
  if (f >= 24 && f < 32) {
    const r = f - 24;
    for (let i = 0; i < 9; i++) {
      const a = -0.2 - i * 0.36, d = 6 + r * 1.9;
      const x = 30 + Math.cos(a) * d * 1.2, y = 30 + Math.sin(a) * d + r * r * 0.12;
      glint(x, y, i % 2 ? R1 : Y1, 3);
      glint(x + 1, y + 0.6, i % 2 ? R2 : Y2);
    }
    if (r < 4) sparkle(31, 20, 2.8 + (r % 2), WHITE, Y2);
  }
}

return render;
})();
return watermelon_splitting_hi;
},
function(){
const pachinko_machine_hi = (() => {
// パチンコ台　12fps・48コマ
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

const RD = ramp("40081a 64101f a3162a d02432 ee4a3c ff8268 ffb8a0", 14);
const GO = ramp("5a300a 8a5412 cf8d1e ffcb3d fff09a fffdf0", 12);
const SV = ramp("2c3054 4c5478 8893b6 c8d4ec ffffff", 12);
const NV = ramp("0e1640 1c2a6a 2a3f8c 3a58b0 5480d0", 12);
const LAMP = ["#ff5a8a", "#ffe466", "#5ae0ff", "#8cf06a"].map(C);
const LAMPD = ["#b42058", "#c89c20", "#1c80b0", "#3c9828"].map(C);
const WHITE = C("#ffffff"), Y1 = C("#fff09a"), Y2 = C("#ff9c32"), C1 = C("#5ae0ff"), DK = C("#3a2438");

function scene(f, ph) {
  still("case", () => {
    const gloss = (x, y) => (noise(x * 0.06, y * 0.02) - 0.5) * 0.12;
    tube(34, 16, 61, 23, 23, RD, gloss);
    ell(34, 17, 23, 13, RD, gloss);
    box(10, 59, 49, 4, (u, v, x, y) => pick(RD, v < 60 ? 0.45 : 0.18, x, y));
    line(13, 18, 13, 56, RD[11]); line(56, 20, 56, 56, RD[9]);
    part(() => { ell(34, 24, 20.4, 18, GO); box(13.6, 24, 40.8, 24, (u, v, x, y) => pick(GO, 0.85 - (u - 13) / 70 + metal(x, y), x, y)); });
    part(() => {
      const face = (u, v, x, y) => {
        const a = Math.atan2(v - 28, u - 34), d = Math.hypot(u - 34, v - 28);
        const ray = Math.floor((a + Math.PI) * 16 / Math.PI) % 2 ? 0.1 : 0;
        return pick(NV, 0.68 - d * 0.022 + ray + (hash(x, y) > 0.992 ? 0.45 : 0), x, y);
      };
      shape(15, 7, 53, 47, (u, v, x, y) => (v > 24 || ((u - 34) / 19) ** 2 + ((v - 24) / 17) ** 2 <= 1) && u >= 15 && u <= 53 ? face(u, v, x, y) : 0);
    }, GO[1]);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
      const x = 20 + c * 5 + (r % 2) * 3, y = 14 + r * 5;
      if ((r === 0 && (c === 0 || c === 5)) || (r === 2 && (c === 1 || c === 4)) || x >= 51) continue;
      line(x, y, x + 0.4, y + 1.1, NV[0]);
      dot(x, y, GO[9]); dot(x - 0.2, y - 0.2, WHITE, 1);
    }
  });
  [[23, 1], [45, -1]].forEach(([cx, d]) => {
    for (let k = 0; k < 4; k++) {
      const a = d * f * Math.PI / 12 + k * Math.PI / 2, ex = cx + Math.cos(a) * 5, ey = 26 + Math.sin(a) * 5;
      part(() => { poly([[cx, 26], [ex, ey], [cx + Math.cos(a + 0.7 * d) * 4.2, 26 + Math.sin(a + 0.7 * d) * 4.2]], LAMP[k]); line(cx, 26, ex, ey, LAMPD[k]); });
    }
    part(() => bead(cx, 26, 1.7, GO));
  });
  const on = f % 12 < 6;
  part(() => {
    poly([[25.6, 35.6], [29, 35.6], [30.4, 40], [37.6, 40], [39, 35.6], [42.4, 35.6], [40.4, 44.4], [27.6, 44.4]], (u, v, x, y) => pick(GO, (on ? 0.95 : 0.74) - (v - 35.6) * 0.045, x, y));
    box(30.4, 38.4, 7.4, 2.8, on ? WHITE : LAMP[0]);
    line(30.4, 40.8, 37.8, 40.8, on ? Y1 : LAMPD[0]);
    bead(34, 43, 1.1, on ? RD : GO);
  });
  if (on) { sparkle(24, 37, 1.8, Y1, Y2); sparkle(44, 37, 1.8, Y1, Y2); }
  else sparkle(34, 33, 1.8, WHITE, C1);
  for (let i = 0; i < 4; i++) {
    const t = ((f + i * 12) % 48) / 48;
    const x = 34 + Math.sin(t * 11 + i * 2.2) * 11 * (1 - t * 0.6);
    const y = 11 + t * 32 - Math.abs(Math.sin(t * Math.PI * 6)) * 2.5;
    part(() => { bead(x, y, 2.2, SV); line(x - 0.8, y + 1.2, x + 1.2, y + 0.8, SV[9]); });
  }
  still("tray", () => {
    part(() => { tube(34, 49, 56.4, 21, 17, GO, metal); box(16.6, 50.8, 35, 4.6, DK); line(14, 49.4, 54, 49.4, GO[11]); });
  });
  for (let i = 0; i < 8; i++) bead(20 + i * 4 + (i === 7 ? Math.sin(ph * 2) : 0), 53.2, 2.05, SV);
  still("handle", () => {
    part(() => {
      ell(55, 56, 6.2, 6.2, SV, metal);
      for (let k = 0; k < 12; k++) dot(55 + Math.cos(k * Math.PI / 6) * 5.1, 56 + Math.sin(k * Math.PI / 6) * 5.1, SV[2], 1);
    });
  });
  const a = Math.sin(ph) * 0.8 - 0.8;
  cap(55, 56, 55 + Math.cos(a) * 4.4, 56 + Math.sin(a) * 4.4, 0.95, 0.95, SV[2]);
  bead(55, 56, 2.1, RD);
  [[13, 46], [13, 38], [13, 30], [13, 22], [17, 13], [25, 7.4], [34, 6], [43, 7.4], [51, 13], [55, 22], [55, 30], [55, 38], [55, 46]].forEach((q, i) => {
    const k = (i + Math.floor(f / 4)) % 4;
    part(() => { ell(q[0], q[1], 1.9, 1.9, LAMPD[k]); ell(q[0] - 0.1, q[1] - 0.1, 1.35, 1.35, LAMP[k]); dot(q[0] - 0.4, q[1] - 0.4, WHITE, 2); }, GO[3]);
  });
}

return render;
})();
return pachinko_machine_hi;
},
function(){
const popcorn_maker_hi = (() => {
// ポップコーンメーカー　12fps・48コマ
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
const weave = (x, y) => ((x + y * 2) % 4 === 0 ? -0.09 : (x * 2 + y) % 5 === 0 ? 0.07 : 0);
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

const RD = ramp("40081a 64101f a3162a d02432 ee4a3c ff8268 ffb8a0", 14);
const GO = ramp("5a300a 8a5412 cf8d1e ffcb3d fff09a fffdf0", 12);
const SV = ramp("2c3054 4c5478 8893b6 c8d4ec ffffff", 12);
const CR = ramp("a8702c c88a2c f0c860 fff0b4 fffdf0 ffffff", 10);
const CA = ramp("a88858 c8a878 f4dcb0 fff4d8 fffdf4", 10);
const GLS = ramp("9cc0e0 b8d8f0 d6ecfa eef8ff ffffff", 10);
const TY = ramp("0c0812 1b1424 2a2036 443850 6a5c78", 8);
const KE = C("#a8702c"), WHITE = C("#ffffff"), Y2 = C("#ffcb3d");

function kernel(x, y, r, s) {
  part(() => {
    ell(x - r * 0.38, y + r * 0.18, r * 0.66, r * 0.62, CR, null, -0.06);
    ell(x + r * 0.4, y + r * 0.22, r * 0.62, r * 0.6, CR, null, -0.14);
    ell(x + r * (s % 2 ? 0.1 : -0.1), y - r * 0.34, r * 0.68, r * 0.64, CR, null, 0.1);
    ell(x + r * 0.05, y + r * 0.22, r * 0.2, r * 0.24, CR[1 + (s % 3)]);
  }, KE);
}

function scene(f, ph) {
  still("cart", () => {
    for (const x of [17, 51]) part(() => {
      ell(x, 56, 6.2, 6.2, TY);
      ell(x, 56, 4.4, 4.4, GO);
      ell(x, 56, 3.3, 3.3, TY[1]);
      for (let k = 0; k < 8; k++) line(x, 56, x + Math.cos(k * Math.PI / 4) * 3.8, 56 + Math.sin(k * Math.PI / 4) * 3.8, GO[7]);
      bead(x, 56, 1.5, RD);
    });
    part(() => {
      tube(34, 43, 55, 23, 23, RD);
      box(11, 44, 46, 2, (u, v, x, y) => pick(GO, 0.9 - Math.abs(u - 24) / 46 + metal(x, y), x, y));
      box(11, 53.4, 46, 1.4, (u, v, x, y) => pick(GO, 0.66 - Math.abs(u - 24) / 60, x, y));
      for (const x of [15, 53]) line(x, 47, x, 52, GO[7]);
      line(18, 47.4, 50, 47.4, RD[10]); line(18, 52, 50, 52, RD[2]);
      part(() => { ell(34, 49.7, 6, 3.6, GO); ell(34, 49.7, 3, 2.1, RD, null, 0.1); dot(33, 49, WHITE); });
      for (const x of [23, 45]) bead(x, 49.7, 1.1, GO);
    });
  });
  still("glass", () => {
    part(() => {
      box(13, 17, 43, 27, (u, v, x, y) => pick(GLS, 0.82 - Math.hypot(u - 30, v - 26) / 70 + ((x + y) % 23 < 2 ? 0.14 : 0), x, y));
      box(13, 17, 3, 27, (u, v, x, y) => pick(GO, 0.82 - (u - 13) * 0.14 + metal(y, x), x, y));
      box(53, 17, 3, 27, (u, v, x, y) => pick(GO, 0.66 - (u - 53) * 0.12 + metal(y, x), x, y));
      line(14, 17, 14, 43, GO[10]);
    });
  });
  const shake = [0, 1, 0, -1][Math.floor(f / 2) % 4];
  box(34, 17, 1.2, 5, SV[2]);
  turn(shake * 0.09, 34, 18, shake, 0, () => {
    part(() => {
      poly([[26, 23], [43, 23], [40, 31.4], [29, 31.4]], (u, v, x, y) => pick(SV, 1.02 - Math.abs(u - 31) / 14 + metal(x, y), x, y));
      ell(34.5, 23, 9.6, 2.7, SV[9]);
      ell(34.5, 22.6, 7.6, 1.7, SV[2]);
      ell(34.5, 22.9, 6.6, 1.2, CR, (x, y) => (hash(x, y) - 0.5) * 0.6);
      line(29, 27, 40.6, 27, SV[2]); line(29, 27.6, 40.6, 27.6, SV[10]);
      cap(43, 24.4, 48.4, 21.8, 0.9, 0.9, SV);
      bead(48.6, 21.6, 1.3, RD);
      for (const x of [29, 40]) bead(x, 25, 0.8, GO);
    });
  });
  const grow = f < 40 ? f / 40 : (48 - f) / 8;
  still("pile", () => {
    [[19, 41], [24, 41], [29, 41], [34, 41], [39, 41], [44, 41], [49, 41], [22, 38], [46, 38], [27, 39], [42, 39]].forEach((q, i) => kernel(q[0], q[1], 3.1, i));
  }, KE);
  [[32, 37], [37, 37], [20, 35.4], [49, 35.4], [25, 35], [44, 35], [34, 34]].forEach((q, i) => { if (grow * 8 > i + 0.5) kernel(q[0], q[1], 2.9, i); });
  for (let i = 0; i < 5; i++) {
    const t = ((f + i * 10) % 24) / 24;
    const d = (i % 2 ? 1 : -1) * (4 + (i * 5) % 11);
    kernel(34 + d * t * 1.1, Math.max(20, 22 - Math.sin(t * Math.PI * 0.75) * 6 + t * t * 16), 2.4, i);
  }
  for (let y = 20; y < 34; y += 0.42) {
    dot(50 - (y - 20) / 2, y, WHITE, 2, 1);
    if (y < 29) dot(52 - (y - 20) / 2, y, WHITE, 1);
    if (y < 27) dot(20 - (y - 20) / 2, y, WHITE, 1);
  }
  still("roof", () => {
    part(() => {
      shape(9, 6, 59, 17, (u, v, x, y) => {
        const t = (v - 6) / 11, w = 12 + 13 * Math.sqrt(Math.max(0, t));
        const n = (u - 34) / w;
        if (n > 1 || n < -1) return 0;
        const a = (n + 1) * 4.5, s = Math.floor(a) % 2;
        const l = 0.94 - Math.abs(n + 0.35) * 0.6 - (a % 1 < 0.1 ? 0.18 : 0) + weave(x, y);
        return pick(s ? CA : RD, l, x, y);
      });
      box(9, 16, 50, 2.8, (u, v, x, y) => pick(GO, (v < 17 ? 0.88 : 0.6) - Math.abs(u - 22) / 90 + metal(x, y), x, y));
      for (let x = 12; x < 58; x += 6) { part(() => ell(x, 19.4, 2.8, 2.3, (x - 12) % 12 ? CA : RD)); bead(x, 17.4, 0.7, GO); }
    });
    part(() => { bead(34, 7, 2.6, GO); });
  });
  if (f % 24 < 8) sparkle(60, 26, f % 24 < 4 ? 1.2 : 2.2, WHITE, Y2);
  if ((f + 12) % 24 < 8) sparkle(7, 34, 1.8, WHITE, Y2);
}

return render;
})();
return popcorn_maker_hi;
},
function(){
const cotton_candy_machine_hi = (() => {
// わたあめ機　12fps・48コマ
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
const woodV = (x, y) => wood(y, x);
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

const BL = ramp("123e64 1c5c8c 2c86bc 4cb4e0 86d8f4 d0f4ff ffffff", 16);
const SV = ramp("2c3054 4c5478 8893b6 c8d4ec ffffff", 12);
const PK = ramp("8c2c5c b83c74 e8629c ff90bc ffbcd6 ffe8f2 ffffff", 16);
const WD = ramp("5a3018 8a5030 d89c54 f8c87a fff0c0", 8);
const PN = ramp("8c9cc0 c8d4ec eef4ff ffffff", 6);
const RED = C("#ff5a6a"), DRED = C("#8a1c2c"), YEL = C("#ffcb3d"), WHITE = C("#ffffff"), P1 = C("#ff90bc");

function scene(f, ph) {
  still("base", () => {
    part(() => {
      tube(34, 47, 61, 19, 22, BL);
      tube(34, 58, 62, 23, 23, BL.slice(0, 11));
      line(12, 58.4, 56, 58.4, BL[11]);
      part(() => box(21.6, 51.6, 27, 6.4, (u, v, x, y) => pick(PN, 0.86 - (v - 51.6) * 0.07 - Math.abs(u - 30) / 80, x, y)), BL[2]);
      for (let x = 36; x < 41; x += 1.3) line(x, 53, x, 56.6, BL[3]);
      bead(45.4, 55, 2.6, SV); line(45.4, 55, 46.6, 53.4, SV[1]);
      for (const x of [16.6, 51.4]) bead(x, 55, 0.9, SV);
    });
  });
  bead(26, 55, 1.7, [f % 24 < 12 ? RED : DRED]);
  still("bowl", () => {
    part(() => {
      bead(32, 55, 1.6, [YEL]);
    }, BL[1]);
    part(() => {
      shape(6, 44, 62, 54.4, (u, v, x, y) => {
        const n = (u - 34) / 28;
        if (n > 1 || n < -1 || v > 44 + 10.4 * Math.sqrt(1 - n * n)) return 0;
        return pick(BL, 0.92 - Math.abs(n + 0.4) * 0.6 - (v - 44) * 0.012 + metal(x, y) * 0.5, x, y);
      });
      for (let u = 9; u < 60; u += 0.42) { const n = (u - 34) / 28; dot(u, 44 + 8.2 * Math.sqrt(1 - n * n), BL[12], 1); }
      ell(34, 44, 28.2, 7.6, BL, null, 0.2);
      ell(34, 44.5, 25.6, 6, BL[3]);
      shape(9, 39, 59, 51, (u, v, x, y) => {
        const d = Math.hypot((u - 34) / 25, (v - 44.8) / 5.4);
        return d > 1 ? 0 : pick(BL, 0.3 + (v - 40) * 0.038 + (d > 0.9 ? -0.1 : 0) + metal(x, y) * 0.4, x, y);
      });
      for (let a = 2.4; a < 3.5; a += 0.03) dot(34 + Math.cos(a) * 27, 44 + Math.sin(a) * 6.8, WHITE, 1);
    });
  }, 0);
  for (let i = 0; i < 22; i++) {
    const a = ph * 3 + i * Math.PI / 11, r = 11 + (i * 5) % 12;
    const x = 34 + Math.cos(a) * r, y = 44.6 + Math.sin(a) * r * 0.21;
    line(x, y, x - Math.sin(a) * 2.6, y + Math.cos(a) * 0.8, PK[9 + (i % 4)]);
  }
  part(() => {
    tube(34, 40, 46.4, 8.2, 8.2, SV, metal);
    ell(34, 46.2, 8.2, 2, SV[3]);
    ell(34, 40, 8.2, 2.7, SV[9]);
    ell(34, 40.2, 5.4, 1.7, SV[5]);
    ell(34, 40.3, 4, 1.2, SV[1]);
    line(26, 43, 42, 43, SV[2]);
    for (let k = 0; k < 8; k++) {
      const a = ph * 4 + k * Math.PI / 4;
      if (Math.sin(a) > 0) line(34 + Math.cos(a) * 7.2, 43.8, 34 + Math.cos(a) * 7.2, 46, SV[0], 2);
    }
  });
  const grow = 0.5 - 0.5 * Math.cos(ph), sway = Math.sin(ph * 2) * 1.5;
  part(() => cap(34 + sway, 24, 45 - sway, 41, 1.2, 1.2, WD, woodV));
  const R = 8.5 + grow * 3, cx = 32 + sway, cy = 20 - grow;
  part(() => {
    shape(cx - R * 1.45, cy - R * 1.2, cx + R * 1.45, cy + R * 1.2, (u, v, x, y) => {
      const nx = (u - cx) / (R * 1.3), ny = (v - cy) / (R * 1.04), d = Math.hypot(nx, ny);
      const a = Math.atan2(ny, nx);
      const edge = 0.9 + 0.09 * Math.abs(Math.sin((a - ph) * 4.5)) + (noise(u * 1.5, v * 1.5) - 0.5) * 0.16;
      if (d > edge) return 0;
      const swirl = Math.sin(a * 3 + d * 11 - ph * 4 + noise(u * 0.55, v * 0.55) * 3);
      const l = 0.6 - nx * 0.24 - ny * 0.34 + swirl * 0.11 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.24;
      return pick(PK, l, x, y);
    });
  }, C("#8c2c5c"));
  for (let i = 0; i < 70; i++) {
    const t = i / 70, a = t * Math.PI * 6 + ph * 2;
    dot(cx + Math.cos(a) * R * t, cy + Math.sin(a) * R * t * 0.78, PK[i % 3 ? 14 : 12], 2, 1);
  }
  if (f % 16 < 8) sparkle(10, 18, f % 16 < 4 ? 1.2 : 2.2, WHITE, P1);
  if ((f + 8) % 16 < 8) sparkle(55, 12, 2, WHITE, P1);
}

return render;
})();
return cotton_candy_machine_hi;
},
function(){
const wine_cellar_fridge_hi = (() => {
// ワインセラー　12fps・48コマ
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

const BK = ramp("0c0812 1b1424 2a2036 3d3150 57476e 7d6c98", 14);
const SV = ramp("2c3054 4c5478 8893b6 c8d4ec ffffff", 12);
const WD = ramp("32180a 5a3018 8a5028 b87a3c e0a85c f8cc88", 12);
const G1 = ramp("06180e 0c2c20 154a30 23703f 4ca860 a0e0a0", 10);
const R1 = ramp("1c040e 34081a 5e1028 8c1c38 c8405a f08890", 10);
const CAPG = ramp("6c3c0c a46814 e8b840 fff09a fffdf0", 8);
const AMS = [ramp("3c1a08 5a2c0c 884a12 b46c1a dc9428", 12), ramp("481e08 70380f a86016 d88a22 f8b840", 12), ramp("58280a 8a4a14 c87a1c f4a830 ffd060", 12)];
const CUP = C("#1c0c14"), BEAM = C("#fff6d8"), BEAM2 = C("#ffe8a0"), SP = C("#fff6b0"), SP2 = C("#ffcb3d");
const LED = C("#5af0e0"), LEDD = C("#1c5058"), PANEL = C("#0c1c24"), LAMPA = C("#fff4c0"), LAMPB = C("#ffd878");

function scene(f, ph) {
  const glow = 0.5 + 0.5 * Math.sin(ph * 2), lv = glow > 0.66 ? 2 : glow > 0.33 ? 1 : 0, AM = AMS[lv];
  still("case", () => {
    for (const x of [15, 47]) part(() => box(x, 59.6, 6, 3.2, (u, v, px, py) => pick(BK, 0.5 - (v - 59.6) * 0.1, px, py)));
    part(() => {
      tube(34, 6, 60.4, 22, 22, BK, (x, y) => (hash(x, 9) - 0.5) * 0.05);
      box(12, 4, 44, 3, (u, v, x, y) => pick(BK, 0.66 - Math.abs(u - 24) / 90, x, y));
      line(13, 4.2, 43, 4.2, BK[12]);
      line(14, 14, 14, 58, BK[10]); line(54.6, 14, 54.6, 58, BK[7]);
      line(14, 57.4, 54, 57.4, BK[2]);
      for (let x = 24; x < 46; x += 1.6) line(x, 58.2, x, 59.8, BK[1]);
    });
    part(() => box(24.6, 8, 19.6, 5.2, PANEL), BK[7]);
  });
  for (let i = 0; i < 4; i++) {
    box(27.6 + i * 4, 9.6, 2.4, 2, i <= Math.floor(f / 12) ? LED : LEDD);
    if (i <= Math.floor(f / 12)) dot(28.2 + i * 4, 10, BEAM, 1);
  }
  still("inside" + lv, () => {
    part(() => {
      shape(16, 16, 52, 55.6, (u, v, x, y) => {
        const d = Math.hypot((u - 34) / 22, (v - 17) / 34);
        return pick(AM, 1.02 - d + (x % 11 === 0 ? -0.08 : 0), x, y);
      });
      box(24, 16, 21, 2, lv > 1 ? LAMPA : LAMPB);
      line(24, 18, 45, 18, AM[11]);
    }, SV[6]);
    [27, 39, 52].forEach((sy, r) => {
      for (let c = 0; c < 4; c++) {
        const x = 21 + c * 8.7, col = (r + c) % 3 === 1 ? R1 : G1;
        part(() => {
          ell(x, sy - 4, 4, 4, col);
          ell(x, sy - 4, 2.9, 2.9, col[3]);
          if ((r + c) % 2) { ell(x, sy - 4, 1.9, 1.9, CAPG); dot(x - 0.4, sy - 4.4, CAPG[7]); }
          else { ell(x, sy - 4, 1.7, 1.7, col[0]); ell(x + 0.2, sy - 3.8, 1, 1, col[1]); }
          line(x - 3, sy - 4.8, x - 1.4, sy - 7, col[9], 2);
          dot(x + 2.4, sy - 2.2, col[7]);
        }, CUP);
      }
      part(() => {
        box(16, sy, 36.6, 3.2, (u, v, x, y) => pick(WD, (v < sy + 0.9 ? 0.82 : v > sy + 2.4 ? 0.28 : 0.56) + wood(x, y), x, y));
        line(16, sy, 52.4, sy, WD[10]);
        for (let x = 21; x < 50; x += 8.7) dot(x, sy + 1.6, WD[1]);
      }, WD[0]);
    });
  });
  const off = (f / 48) * 76 - 18;
  for (let y = 16; y < 55.6; y += 0.42) {
    for (const k of [0, 0.5, 1, 4.6]) {
      const x = off + 30 - (y - 16) * 0.6 + k;
      const q = map(x, y);
      if (x >= 16.4 && x <= 51.6 && (Math.round(q[0]) + Math.round(q[1])) % 2 === 0) dot(x, y, k > 3 ? BEAM2 : BEAM, 1);
    }
  }
  still("grip", () => {
    part(() => {
      box(52, 26, 3.2, 18, (u, v, x, y) => pick(SV, 0.92 - (u - 52) * 0.2 + metal(y, x) * 0.6, x, y));
      line(52.4, 26.4, 52.4, 43.4, SV[11]);
      for (const y of [27.6, 42]) bead(53.6, y, 0.9, SV);
    });
  });
  if (f % 24 < 8) sparkle(8, 14, f % 24 < 4 ? 1.2 : 2.2, SP, SP2);
  if ((f + 12) % 24 < 8) sparkle(60.6, 44, 1.8, SP, SP2);
}

return render;
})();
return wine_cellar_fridge_hi;
},
function(){
const mango_lassi_hi = (() => {
// マンゴーラッシー　12fps・48コマ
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
const fuzz = (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.3 + (hash(x, y) > 0.86 ? 0.12 : 0);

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

const MG = ramp("8a3c08 c86a10 ee8c14 ffac24 ffca48 ffe27c fff4bc", 16);
const GL = ramp("48648c 6888b4 9cc0e4 d4ecfc ffffff", 12);
const LF = ramp("0c3020 14533a 238a48 4cbc54 92e470 d0ffac", 12);
const WD = ramp("40200c 6a3c1e a86a34 d89c54 f4c884", 12);
const EDGE = C("#3c3458"), CEDGE = C("#8a3c08"), LEDGE = C("#0c3020"), WHITE = C("#ffffff"), Y2 = C("#ffcb3d");
const half = y => y < 24 ? 16 - (y - 18) * 0.25 : y < 40 ? 14.5 + (y - 24) * 0.19 : y < 52 ? 17.5 - Math.pow((y - 40) / 12, 2) * 2.5 : 15 - Math.pow((y - 52) / 8, 2) * 5;

function scene(f, ph) {
  still("coaster", () => {
    part(() => {
      ell(34, 59, 22.4, 3.9, WD, wood, -0.12);
      ell(34, 58.4, 19, 2.8, WD, wood, 0.08);
    });
  });
  part(() => {
    shape(14, 18, 54, 60, (u, v, x, y) => {
      const w = half(v), n = (u - 34) / w;
      if (n > 1 || n < -1) return 0;
      const surf = 25 + Math.sin(u * 0.35 + ph * 2) * 1.3;
      const l = 0.98 - Math.abs(n + 0.38) * 0.66 + (n > 0.74 ? 0.1 : 0);
      if (n > 0.9 || n < -0.9 || v > 57) return pick(GL, l, x, y);
      if (v < surf) return pick(GL, l * 0.5 + 0.55, x, y);
      if (v < surf + 0.7) return MG[15];
      if (v < surf + 2) return pick(MG, l * 0.4 + 0.6, x, y);
      const swirl = Math.sin((u - 34) * 0.22 + v * 0.34 + ph + noise(x * 0.06, y * 0.06) * 3) * 0.08;
      return pick(MG, l + swirl + (hash(x, y) > 0.985 ? 0.2 : 0), x, y);
    });
  }, EDGE);
  [[27, 36], [39, 45], [31, 50], [42, 33], [26, 46], [38, 38]].forEach((q, i) => {
    const d = Math.sin(ph + i * 1.7) * 1.5;
    ell(q[0], q[1] + d, 1.3, 1.1, MG[13]); dot(q[0] + 1.2, q[1] + d + 0.8, MG[3]); dot(q[0] - 0.4, q[1] + d - 0.4, MG[15], 1);
  });
  still("shine", () => {
    line(22.6, 28, 22.6, 51, MG[15], 2);
    line(24.4, 29, 24.4, 45, MG[12], 2);
    line(22.6, 53, 24, 55.6, WHITE, 2);
    line(46, 30, 47.6, 46, MG[9]);
    ell(34, 18, 16.6, 2.7, GL, null, 0.1);
    ell(34, 18.5, 14, 1.8, GL[5]);
    line(20, 57, 48, 57, GL[10]);
  }, 0);
  const bob = Math.sin(ph * 2);
  const cube = (x, y) => part(() => {
    poly([[x, y], [x + 5, y - 3], [x + 10, y], [x + 5, y + 3]], (u, v, px, py) => pick(MG, 0.86 + fuzz(px, py) * 0.25, px, py));
    poly([[x, y], [x + 5, y + 3], [x + 5, y + 9], [x, y + 6]], (u, v, px, py) => pick(MG, 0.64 - (v - y) * 0.012 + Math.sin(u * 3 + v * 0.6) * 0.05, px, py));
    poly([[x + 5, y + 3], [x + 10, y], [x + 10, y + 6], [x + 5, y + 9]], (u, v, px, py) => pick(MG, 0.38 + Math.sin(u * 3 - v * 0.6) * 0.05, px, py));
    line(x, y, x + 5, y + 3, MG[14]); line(x + 5, y + 3, x + 10, y, MG[12]); line(x + 5, y + 3, x + 5, y + 8.6, MG[11]);
  }, CEDGE);
  cube(34, 13 + bob);
  cube(24, 16 - bob);
  const s = Math.sin(ph) * 1.2;
  const leaf = (x0, y0, x1, y1) => part(() => {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0) * 0.34, ny = (x1 - x0) * 0.34;
    poly([[x0, y0], [mx + nx - (x1 - x0) * 0.15, my + ny - (y1 - y0) * 0.15], [mx + nx * 0.8 + (x1 - x0) * 0.2, my + ny * 0.8 + (y1 - y0) * 0.2], [x1, y1], [mx - nx * 0.8 + (x1 - x0) * 0.2, my - ny * 0.8 + (y1 - y0) * 0.2], [mx - nx - (x1 - x0) * 0.15, my - ny - (y1 - y0) * 0.15]],
      (u, v, px, py) => pick(LF, ((u - x0) * nx + (v - y0) * ny > 0 ? 0.62 : 0.42) + (noise(px * 0.3, py * 0.3) - 0.5) * 0.2, px, py));
    line(x0, y0, x1, y1, LF[9]);
    for (const t of [0.35, 0.6]) {
      const bx = x0 + (x1 - x0) * t, by = y0 + (y1 - y0) * t;
      line(bx, by, bx + nx * 0.55 + (x1 - x0) * 0.14, by + ny * 0.55 + (y1 - y0) * 0.14, LF[8]);
      line(bx, by, bx - nx * 0.55 + (x1 - x0) * 0.14, by - ny * 0.55 + (y1 - y0) * 0.14, LF[8]);
    }
  }, LEDGE);
  leaf(34, 15, 21 + s, 8);
  leaf(35, 14, 37 + s, 6);
  leaf(36, 16, 49 + s, 10);
  [[20, 30, 0], [46, 28, 16], [43, 42, 32]].forEach(q => {
    const t = (f + q[2]) % 48, y = q[1] + t / 4;
    line(q[0], q[1] - 1, q[0], y, GL[9]);
    ell(q[0], y + 0.4, 1.1, 1.4, GL, null, 0.2); dot(q[0] - 0.3, y, WHITE);
  });
  for (const q of [[21, 37], [23.4, 54], [47, 51], [45, 24]]) bead(q[0], q[1], 0.75, GL);
  if (f % 24 < 8) sparkle(57, 22, f % 24 < 4 ? 1.2 : 2.2, WHITE, Y2);
  if ((f + 12) % 24 < 8) sparkle(11, 42, 1.8, WHITE, Y2);
}

return render;
})();
return mango_lassi_hi;
}
]);
