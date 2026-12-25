window.pixelBatch("4061-hi",[
function(){
const moroccan_mint_tea_hi = (() => {
// モロッコミントティー　12fps・48コマ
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

const SV = ramp("2c3054 4c5478 7c88ac aebcd8 dce6f8 ffffff", 16);
const GO = ramp("5a300a 8a5412 cf8d1e ffcb3d fff09a fffdf0", 12);
const TL = ramp("062c3c 0c4c5c 12788a 22a8ac 6ce0d0 c0fff0", 12);
const TEA = ramp("5c2404 8a3c08 c4660c ee9418 ffbc3c ffe080 fff4c8", 16);
const LF = ramp("0c3020 14533a 238a48 4cbc54 92e470 d0ffac", 12);
const GL = ramp("6888b4 9cc0e4 d4ecfc ffffff", 8);
const TED = C("#5c2404"), EDGE = C("#3c3458"), LED = C("#0c3020"), WHITE = C("#ffffff"), RUBY = C("#e8405a"), FOAM = C("#fff4c8"), STEAM = C("#f4f0ff");

function scene(f, ph) {
  still("tray", () => {
    part(() => {
      ell(34, 58, 27.4, 5.2, SV, metal);
      ell(34, 57.2, 23.6, 3.6, SV[11]);
      ell(34, 57.5, 22.6, 3.1, SV, metal, -0.12);
      for (let k = 0; k < 28; k++) { const a = k * Math.PI / 14; dot(34 + Math.cos(a) * 25.4, 57.8 + Math.sin(a) * 4.3, SV[k % 2 ? 2 : 14]); }
    });
  });
  const tip = Math.sin(ph) * 1.2;
  turn(0.24 + Math.sin(ph) * 0.04, 18, 21, 0, tip, () => {
    part(() => { cap(10, 16, 6, 19, 1.9, 1.9, SV); cap(6, 19, 7, 27, 1.9, 1.9, SV); cap(7, 27, 11.4, 29, 1.9, 1.9, SV); });
    part(() => { cap(25, 26, 31, 20, 2.7, 1.9, SV); cap(31, 20, 37.4, 17, 1.9, 1.15, SV); line(27, 23, 34, 17.6, SV[15]); });
    part(() => {
      tube(18, 31, 35.4, 6, 8.2, SV, metal);
      ell(18, 24, 11.2, 10.2, SV, metal);
      box(7.2, 23, 21.6, 3.2, (u, v, x, y) => pick(GO, (v < 24.2 ? 0.84 : 0.5) - Math.abs(u - 13) / 50, x, y));
      for (let x = 9.6; x < 28; x += 3) { bead(x, 24.6, 0.8, TL); }
      for (let x = 11; x < 26; x += 3.6) { line(x, 27.6, x + 1.6, 30, SV[4]); line(x + 1.6, 30, x + 3.2, 27.6, SV[4]); dot(x + 1.6, 28, SV[2]); }
      line(10, 19.6, 14, 16.4, SV[15], 2);
      line(12, 35.2, 25, 35.2, GO[7]);
    });
    part(() => {
      tube(18, 9, 16.4, 2, 8.2, SV, metal);
      line(11, 15, 25, 15, GO[7]);
      for (const x of [15.4, 18, 20.6]) line(18, 9.6, x, 15, SV[5]);
      bead(18, 7.8, 2.5, GO);
    });
  });
  const pts = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push([36.5 + 9 * t, 22 + tip + t * t * 18 - 1.5 * t]); }
  part(() => { for (let i = 0; i < 20; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.2, 1.45, TEA[10]); }, TED);
  for (let i = 0; i < 20; i++) line(pts[i][0] - 0.3, pts[i][1], pts[i + 1][0] - 0.3, pts[i + 1][1], TEA[12]);
  for (let i = 0; i < 20; i++) if ((((i - f) % 5) + 5) % 5 === 0) { dot(pts[i][0], pts[i][1], TEA[15]); dot(pts[i][0], pts[i][1] + 0.8, TEA[13]); }
  still("glass", () => {
    part(() => {
      tube(45, 37, 56.4, 11.2, 8.6, GL);
      shape(34, 41, 56, 54, (u, v, x, y) => {
        const w = 9.8 - (v - 41) * 0.16, n = (u - 45) / w;
        if (n > 1 || n < -1) return 0;
        return pick(TEA, 0.96 - Math.abs(n + 0.35) * 0.62 + (noise(x * 0.1, y * 0.1) - 0.5) * 0.14, x, y);
      });
      tube(45, 47.6, 55.4, 10, 9, TL);
      box(35, 46.8, 20.2, 1.2, (u, v, x, y) => pick(GO, 0.9 - Math.abs(u - 41) / 24, x, y));
      box(36, 54.4, 18.2, 1.2, (u, v, x, y) => pick(GO, 0.72 - Math.abs(u - 41) / 24, x, y));
      for (let x = 37.6; x <= 53; x += 5) {
        poly([[x, 48.2], [x + 2.2, 51.2], [x, 54.2], [x - 2.2, 51.2]], (u, v, px, py) => pick(GO, 0.86 - (v - 48) * 0.07, px, py));
        ell(x, 51.2, 0.9, 1.1, RUBY); dot(x - 0.2, 50.8, WHITE, 1);
        dot(x + 2.5, 49, GO[8]); dot(x + 2.5, 53.4, GO[6]);
      }
      for (let x = 36; x < 55; x += 1.7) dot(x, 45.6, GO[9]);
      ell(45, 57, 7.8, 1.9, GO);
    }, EDGE);
    ell(45, 37, 11.6, 2.5, GO);
    ell(45, 37.5, 10, 1.6, TEA, (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.4, -0.08);
    line(37, 39, 37.6, 46, WHITE, 2); line(39, 39.6, 39.4, 43, FOAM);
  }, 0);
  const s = Math.sin(ph * 2) * 0.8;
  const leaf = (x0, y0, x1, y1) => part(() => {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0) * 0.4, ny = (x1 - x0) * 0.4;
    poly([[x0, y0], [mx + nx - (x1 - x0) * 0.16, my + ny - (y1 - y0) * 0.16], [mx + nx * 0.8 + (x1 - x0) * 0.2, my + ny * 0.8 + (y1 - y0) * 0.2], [x1, y1], [mx - nx * 0.8 + (x1 - x0) * 0.2, my - ny * 0.8 + (y1 - y0) * 0.2], [mx - nx - (x1 - x0) * 0.16, my - ny - (y1 - y0) * 0.16]],
      (u, v, px, py) => pick(LF, ((u - x0) * nx + (v - y0) * ny > 0 ? 0.66 : 0.44) + (noise(px * 0.3, py * 0.3) - 0.5) * 0.22, px, py));
    line(x0, y0, x1, y1, LF[9]);
    const bx = x0 + (x1 - x0) * 0.45, by = y0 + (y1 - y0) * 0.45;
    line(bx, by, bx + nx * 0.6, by + ny * 0.6, LF[8]); line(bx, by, bx - nx * 0.6, by - ny * 0.6, LF[8]);
  }, LED);
  leaf(49, 40, 58 + s, 30);
  leaf(50, 41, 60.4, 38 + s);
  leaf(40, 44, 36 + s, 39.4);
  for (let i = 0; i < 12; i++) {
    const t = (f + i * 7) % 24, x = 38 + (i * 5) % 14, y = 39.6 - (t < 12 ? 0.8 : 0) - (i % 2) * 0.8;
    if (t < 18) bead(x, y, i % 3 === 0 && t < 12 ? 1.15 : 0.7, [FOAM]);
  }
  for (let i = 0; i < 2; i++) {
    const t = ((f + i * 24) % 48) / 48;
    let px = 52 + i * 6 + Math.sin(t * 9) * 2, py = 30 - t * 18;
    for (let k = 1; k <= 5; k++) {
      const x = 52 + i * 6 + Math.sin(t * 9 + k * 0.45) * 2, y = 30 - t * 18 - k * 0.9;
      line(px, py, x, y, STEAM, k > 1 && k < 5 ? 2 : 1); px = x; py = y;
    }
  }
}

return render;
})();
return moroccan_mint_tea_hi;
},
function(){
const vanilla_milkshake_hi = (() => {
// ミルクシェイク　12fps・48コマ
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

const CR = ramp("a87844 c8965c e8bc7c f8dca0 fff0c4 fffbe8 ffffff", 16);
const WH = ramp("9c98bc c6c4dc e6e6f4 fbfaff ffffff", 14);
const GL = ramp("3c5888 5878a8 8cb4dc c8e4f8 ffffff", 12);
const RD = ramp("40081a 64101f a3162a e0283c ff5a5c ffa0a0 ffd8d8", 12);
const STEM = ramp("2c4818 4a7c28 80b440", 6);
const EDGE = C("#3c3458"), WE = C("#77769c"), WHITE = C("#ffffff"), S1 = C("#fff4f4"), S2 = C("#e8405a"), Y2 = C("#ffcb3d"), P1 = C("#ff90bc");

function whip(cx, cy, rx, ry, k) {
  part(() => shape(cx - rx, cy - ry - 0.6, cx + rx, cy + ry, (u, v, x, y) => {
    const nx = (u - cx) / rx, ny = (v - cy) / ry, wave = Math.abs(Math.sin(nx * 5 + k)) * 0.16;
    const d = nx * nx + ny * ny;
    if (d > 0.9 + wave) return 0;
    const groove = Math.sin(nx * 7 + ny * 3.4 + k * 2);
    const l = 0.66 - nx * 0.22 - ny * 0.26 + (groove < -0.72 ? -0.2 : groove > 0.7 ? 0.12 : 0);
    return pick(WH, l, x, y);
  }), WE);
}

function scene(f, ph) {
  still("foot", () => {
    part(() => { ell(34, 58.5, 15.2, 3.1, GL); ell(34, 57.6, 10, 1.7, GL, null, 0.15); line(21, 59.4, 30, 60.8, WHITE); });
    part(() => { tube(34, 49, 57.4, 3, 3.2, GL); ell(34, 53, 4.8, 2.3, GL); line(32.4, 50, 32.4, 56.4, GL[10]); });
  });
  still("straw", () => {
    part(() => {
      for (let i = 0; i < 24; i++) {
        const t = i / 24;
        cap(39 + t * 14, 29 - t * 23, 39 + (t + 0.045) * 14, 29 - (t + 0.045) * 23, 2, 2, Math.floor(i / 3) % 2 ? S1 : S2);
      }
      line(38, 28.4, 52, 5.4, WHITE);
      line(40.6, 29.6, 54.4, 6.8, RD[3]);
    });
  });
  still("glass", () => {
    part(() => {
      shape(18, 25, 50, 50, (u, v, x, y) => {
        const t = (v - 25) / 25;
        const w = 15.5 - 9.5 * Math.pow(t, 2.2) - 1.2 * Math.sin(t * Math.PI);
        const n = (u - 34) / w;
        if (n > 1 || n < -1) return 0;
        const flute = Math.cos(Math.asin(n) * 9);
        const l = 0.95 - Math.abs(n + 0.36) * 0.6 + flute * 0.1;
        if (n > 0.9 || n < -0.9 || v > 47.4) return pick(GL, l, x, y);
        if (flute < -0.86) return pick(CR, l - 0.22, x, y);
        if (flute > 0.94 && n < 0.3) return CR[15];
        return pick(CR, l + (hash(x, y) > 0.975 ? -0.18 : 0), x, y);
      });
      line(24, 47.4, 44, 47.4, GL[10]);
    }, EDGE);
    for (let y = 29; y < 43; y += 0.42) dot(22.4 + (y - 29) / 5, y, WHITE, 2, 1);
    line(45.6, 29, 44, 38, WHITE);
    part(() => { tube(34, 23, 26.2, 17, 16.6, GL); line(18, 23.8, 40, 23.8, WHITE); }, EDGE);
  });
  still("whip", () => {
    whip(34, 22, 14.8, 4.4, 0);
    whip(33, 18.4, 11.8, 4.4, 1.6);
    whip(34.6, 14.8, 8.2, 4, 3.1);
    whip(33, 12.2, 4.8, 3, 0.8);
  }, 0);
  const d = (f % 48) / 48;
  part(() => cap(21, 25, 21, 27 + d * 7, 1.15, 1.45, CR, null, 0.2), CR[2]);
  const jig = Math.sin(ph * 3) * 1.4;
  cap(30 + jig, 8, 33.4 + jig * 0.4, 4.8 + Math.abs(jig) * 0.3, 0.7, 0.6, STEM);
  cap(33.4 + jig * 0.4, 4.8 + Math.abs(jig) * 0.3, 37, 5.4 + Math.abs(jig) * 0.4, 0.6, 0.55, STEM);
  part(() => {
    ell(29 + jig, 11, 4.9, 4.5, RD);
    ell(29.6 + jig, 8, 1.6, 0.8, RD[1]);
    ell(27.2 + jig, 9.6, 1.3, 1, RD[10]);
    dot(26.8 + jig, 9.2, WHITE);
    dot(31.6 + jig, 13.6, RD[8]);
  });
  if (f % 24 < 8) sparkle(11, 17, f % 24 < 4 ? 1.2 : 2.2, WHITE, Y2);
  if ((f + 12) % 24 < 8) sparkle(56, 36, 1.8, WHITE, P1);
}

return render;
})();
return vanilla_milkshake_hi;
},
function(){
const blooming_tea_hi = (() => {
// 工芸茶　12fps・48コマ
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

const GL = ramp("3c5888 5878a8 8cb4dc c8e4f8 ffffff", 12);
const GD = ramp("8a4808 b86c10 d88c18 eeac2c f8c84c ffe080 fff4bc", 16);
const LF = ramp("0c2414 143c24 24602c 3c8838 70b048 b0dc70", 12);
const RD = ramp("5c0820 8c1430 c8243c f04c50 ff8c80 ffc4b8", 12);
const WH = ramp("a890ac c8b8c8 ecdce8 fff4f8 ffffff", 10);
const BUD = ramp("8c3c10 c87808 f0a818 ffd840 fff8a0", 8);
const WD = ramp("32180a 5a3018 8a5028 b87a3c e0a85c", 10);
const EDGE = C("#3c3458"), TEDGE = C("#3a2c08"), PEDGE = C("#701028"), AIR = C("#e4f2fc"), SURF = C("#fff4b0"), BUB = C("#fffbe0"), GLOW = C("#fff8d0"), WHITE = C("#ffffff"), Y2 = C("#ffcb3d");

function scene(f, ph) {
  const open = 0.5 - 0.5 * Math.cos(ph);
  still("fittings", () => {
    part(() => { cap(48, 27, 59, 28, 2.3, 2.3, GL); cap(59, 28, 60, 42, 2.3, 2.3, GL); cap(60, 42, 50, 49, 2.3, 2.3, GL); line(50, 26, 58.6, 27, WHITE); });
    part(() => { cap(17, 45, 9, 36, 3.7, 2.45, GL); cap(9, 36, 6, 29, 2.45, 1.55, GL); line(8, 35, 5.6, 29, WHITE); });
    part(() => { tube(33, 55, 60.4, 15, 17.2, WD, wood); line(19, 56, 47, 56, WD[8]); });
  });
  part(() => {
    shape(11, 17, 55, 57, (u, v, x, y) => {
      const nx = (u - 33) / 21.6, ny = (v - 37) / 20, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (d > 0.86) return pick(GL, 0.7 - 0.4 * nx - 0.45 * ny + (d > 0.95 && nx + ny > 0.3 ? 0.3 : 0), x, y);
      const surf = 25 + Math.sin(u * 0.4 + ph * 2) * 0.7;
      if (v < surf) return d > 0.74 ? GL[8] : AIR;
      if (v < surf + 1) return SURF;
      return pick(GD, 1.02 - Math.hypot(u - 29, v - 34) / 27 + (noise(x * 0.07, y * 0.07 + Math.sin(ph) * 1.5) - 0.5) * 0.12, x, y);
    });
  }, EDGE);
  part(() => {
    ell(33, 49, 8.2, 5.6, LF, (x, y) => (noise(x * 0.3, y * 0.45) - 0.5) * 0.55);
    for (let i = 0; i < 9; i++) {
      const tx = 21.4 + i * 2.9, ty = 44.6 + Math.abs(i - 4) * 1.1;
      cap(33, 50.6, tx, ty, 1.2, 0.45, LF, null, i % 2 ? 0.1 : -0.06);
      line(33, 50, tx + (33 - tx) * 0.2, ty + (50 - ty) * 0.2, LF[8 + (i % 2)]);
    }
  }, TEDGE);
  const sway = Math.sin(ph * 2) * 0.8;
  const petal = (a, len, wid, r) => part(() => {
    const bx = 33, by = 46;
    const ex = bx + Math.sin(a) * len + sway, ey = by - Math.cos(a) * len;
    const mx = (bx + ex) / 2, my = (by + ey) / 2, nx = Math.cos(a) * wid, ny = Math.sin(a) * wid;
    const L = Math.hypot(ex - bx, ey - by);
    poly([[bx, by], [mx - nx, my - ny], [ex - nx * 0.45, ey - ny * 0.45], [ex, ey], [ex + nx * 0.45, ey + ny * 0.45], [mx + nx, my + ny]], (u, v, x, y) => {
      const t = Math.hypot(u - bx, v - by) / L, side = (u - mx) * nx + (v - my) * ny;
      return pick(r, 0.3 + t * 0.5 + (side < 0 ? 0.13 : -0.05) + Math.sin(side * 1.3) * 0.04, x, y);
    });
    line(bx, by, mx + (ex - mx) * 0.5, my + (ey - my) * 0.5, r[2]);
    line(mx - nx * 0.7, my - ny * 0.7, ex, ey, r[r.length - 1]);
  }, PEDGE);
  const spread = 0.35 + open * 0.85;
  petal(-spread * 1.25, 13 + open * 2, 3.7, RD);
  petal(spread * 1.25, 13 + open * 2, 3.7, RD);
  petal(-spread * 0.6, 14 + open * 2, 3.7, RD);
  petal(spread * 0.6, 14 + open * 2, 3.7, RD);
  petal(0, 14 + open * 2, 3.5, RD);
  petal(-spread * 0.85, 9, 2.9, WH);
  petal(spread * 0.85, 9, 2.9, WH);
  petal(0, 10, 2.9, WH);
  part(() => {
    ell(33 + sway * 0.4, 43, 3.1, 2.7, BUD);
    for (let i = 0; i < 9; i++) dot(33 + sway * 0.4 + Math.cos(i * 2.4) * i * 0.27, 43 + Math.sin(i * 2.4) * i * 0.22, BUD[i % 2 ? 7 : 1], 1);
  }, C("#8c3c10"));
  for (let i = 0; i < 9; i++) {
    const t = ((f + i * 8) % 24) / 24;
    const x = 19 + (i * 11) % 29 + Math.sin(t * 7 + i), y = 46 - t * 18 - (i % 3) * 2;
    if (i % 2) { ell(x, y, 0.95, 0.95, SURF); dot(x - 0.3, y - 0.3, WHITE, 1); } else dot(x, y, BUB);
  }
  still("shine", () => {
    for (let a = -0.55; a < 0.85; a += 0.02) { dot(33 - Math.cos(a) * 18.2, 36 + Math.sin(a) * 17, WHITE, 2); if (a > -0.2 && a < 0.4) dot(33 - Math.cos(a) * 16.4, 36 + Math.sin(a) * 15.4, GLOW, 1); }
    for (let a = 0.2; a < 0.8; a += 0.02) dot(33 + Math.cos(a) * 18, 37 + Math.sin(a) * 16.6, GLOW, 1);
    part(() => { ell(33, 18, 12.6, 3.3, GL); ell(33, 16, 8.2, 2.9, GL); line(23, 17.6, 31, 15.6, WHITE); line(22, 19.4, 44, 19.4, GL[9]); });
    part(() => { bead(33, 11.5, 3.8, GL); });
    line(30, 13.6, 36, 13.6, GL[3]);
  }, 0);
  if (f % 24 < 8) sparkle(52, 14, f % 24 < 4 ? 1.2 : 2.2, WHITE, Y2);
}

return render;
})();
return blooming_tea_hi;
},
function(){
const christmas_tree_hi = (() => {
// クリスマスツリー　12fps・48コマ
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

const PN = ramp("041c10 08301e 0e4a2a 186a34 2a8c3e 50b04c 94d870", 16);
const WD = ramp("2c160c 4a2814 7a4622 a86a34 d89c58", 8);
const RD = ramp("4c0414 7c0c20 c01c30 f0404a ffa0a0 ffe0dc", 12);
const GO = ramp("5a300a 8a5412 cf8d1e ffcb3d fff09a fffdf0", 12);
const LIT = ["#ff5a6a", "#ffe466", "#5ae0ff", "#ff8cf0", "#b0ff6a"].map(C);
const PE = C("#041c10"), BE = C("#04180c"), WIRE = C("#c8a848"), WIRED = C("#6c5c20"), WHITE = C("#ffffff"), S1 = C("#fff9d0"), S2 = C("#ffcb3d"), BLUE = C("#9ec4ff");

// 針葉の段
function layer(top, bot, hw) {
  part(() => {
    shape(34 - hw - 1, top, 34 + hw + 1, bot + 4, (u, v, x, y) => {
      const t = (v - top) / (bot - top);
      const w = hw * Math.pow(Math.max(0, Math.min(1, t)), 0.92) + 1;
      const n = (u - 34) / w, spike = hash(x >> 1, y >> 1);
      if (Math.abs(u - 34) > w + (spike - 0.5) * 1.4) return 0;
      if (v > bot + 3 * Math.abs(Math.sin((u - 34) * Math.PI / 8)) - 1 + (spike - 0.5) * 1.2) return 0;
      const dir = n < 0 ? x + y : x - y + 400;
      const needle = (dir % 5 === 0 ? 0.17 : dir % 5 === 2 ? -0.13 : 0) * (0.4 + noise(x * 0.2, y * 0.2));
      return pick(PN, 0.8 - Math.abs(n + 0.4) * 0.42 - Math.max(0, t - 0.68) * 0.8 + needle, x, y);
    });
  }, PE);
}

function scene(f, ph) {
  still("tree", () => {
    part(() => tube(34, 50, 57, 5, 5.2, WD, woodV));
    part(() => {
      tube(34, 56, 62.4, 12.2, 9.2, RD);
      part(() => box(20.6, 54.8, 27, 2.6, (u, v, x, y) => pick(RD, (v < 55.6 ? 0.92 : 0.66) - Math.abs(u - 28) / 60, x, y)));
      box(31.6, 56, 4.8, 6.2, (u, v, x, y) => pick(GO, 0.8 - (u - 31.6) * 0.07, x, y));
    });
    layer(32, 51, 27);
    layer(21, 38, 21);
    layer(9, 25, 15);
    [[23, 46, 0], [44, 48, 1], [35, 41, 1], [52, 51, 0], [14, 51, 1], [27, 33, 1], [42, 34, 0], [31, 21, 0], [40, 22, 1]].forEach(q => {
      part(() => { ell(q[0], q[1], 2.8, 2.8, q[2] ? GO : RD); }, BE);
      dot(q[0] - 1, q[1] - 1.1, WHITE);
      dot(q[0] + 1, q[1] + 1.2, q[2] ? GO[9] : RD[8], 1);
      box(q[0] - 0.6, q[1] - 3.6, 1.2, 1, GO[8]);
    });
  }, INK);
  const strings = [[24, 21, 45, 17, 2], [18, 34, 51, 28, 4], [11, 48, 57, 40, 5]];
  let n = 0;
  strings.forEach(s => {
    let px = s[0], py = s[1];
    const at = t => [s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t + Math.sin(t * Math.PI) * s[4] + 0.8];
    for (let i = 1; i <= 24; i++) { const q = at(i / 24); line(px, py + (i === 1 ? 0.8 : 0), q[0], q[1], i % 2 ? WIRE : WIRED); px = q[0]; py = q[1]; }
    for (let i = 0; i <= 8; i += 2) {
      const q = at(i / 8), c = LIT[(n + Math.floor(f / 6)) % 5];
      part(() => { ell(q[0], q[1], 1.15, 1.35, c); dot(q[0] - 0.3, q[1] - 0.4, WHITE); }, BE);
      if ((f + n * 5) % 16 < 4) for (const d of [[-2, 0], [2, 0], [0, -2.2], [0, 2.2]]) { glint(q[0] + d[0], q[1] + d[1], c); }
      n++;
    }
  });
  still("star", () => {
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
        const tip = [34 + Math.cos(a) * 8.2, 11 + Math.sin(a) * 8.2];
        const l = [34 + Math.cos(a - Math.PI / 5) * 3.5, 11 + Math.sin(a - Math.PI / 5) * 3.5];
        const r = [34 + Math.cos(a + Math.PI / 5) * 3.5, 11 + Math.sin(a + Math.PI / 5) * 3.5];
        poly([[34, 11], l, tip], GO[[9, 10, 6, 5, 8][i]]);
        poly([[34, 11], tip, r], GO[[7, 6, 4, 7, 10][i]]);
      }
      bead(34, 11, 1.7, GO);
    });
  });
  const k = f % 16;
  if (k < 8) sparkle(k < 4 ? 41 : 26, k < 4 ? 5 : 7, 1.8, S1, S2);
  [[8, 17, 0], [59, 22, 16], [8, 37, 32]].forEach(q => { if ((f + q[2]) % 48 < 16) sparkle(q[0], q[1], (f + q[2]) % 16 < 8 ? 1.1 : 2, WHITE, BLUE); });
}

return render;
})();
return christmas_tree_hi;
},
function(){
const maneki_neko_hi = (() => {
// 招き猫　12fps・48コマ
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

const WH = ramp("8c7c98 a898b0 d0c4d4 efe8f0 fffaf4 ffffff", 16);
const OR = ramp("742c08 a04810 d86c18 f89428 ffbc58 ffe0a0", 12);
const BK = ramp("100a18 1c1424 32283e 4c4058 74647c", 10);
const RD = ramp("4c0414 7c0c20 c01c30 f0404a ff8c80 ffc8c0", 12);
const GO = ramp("5a300a 8a5412 cf8d1e ffcb3d fff09a fffdf0", 12);
const PINK = ramp("c85c74 ff9aa0 ffc4c8", 6);
const LN = C("#251728"), WSK = C("#6c5c78"), E1 = C("#6c5c78"), E2 = C("#4c3c58"), MOUTH = C("#e8607c"), WHITE = C("#ffffff"), S1 = C("#fff6b0"), S2 = C("#ffcb3d");
const fur = (x, y) => (noise(x * 0.5, y * 0.24) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.05;

// 白い体の上に毛色の斑を重ねる
function patch(cx, cy, rx, ry, r, hx, hy, hr, hs) {
  shape(hx - hr - 1, hy - hs - 1, hx + hr + 1, hy + hs + 1, (u, v, x, y) => {
    const a = (u - cx) / rx, b = (v - cy) / ry, c = (u - hx) / hr, d = (v - hy) / hs;
    if (a * a + b * b > 0.95 || c * c + d * d > 1 + (noise(x * 0.25, y * 0.25) - 0.5) * 0.45) return 0;
    return pick(r, 0.66 - a * 0.24 - b * 0.34 + fur(x, y), x, y);
  });
}

function scene(f, ph) {
  still("back", () => {
    part(() => {
      ell(34, 58, 26.4, 5.6, RD, weave);
      ell(34, 56.6, 21.6, 3.2, RD, weave, 0.12);
      for (let u = 12; u < 57; u += 2.4) { const n = (u - 34) / 26; dot(u, 58.4 + 4.2 * Math.sqrt(1 - n * n), GO[8]); }
    });
    for (const x of [10, 58]) {
      part(() => { ell(x, 59, 2.7, 2.7, GO); for (let k = -2; k <= 2; k++) line(x + k * 0.6, 60.4, x + k * 1.1, 63, GO[k % 2 ? 6 : 8]); });
    }
    part(() => { cap(48, 52, 57, 47, 3.7, 3.3, OR, fur); cap(57, 47, 56, 40, 3.3, 2.7, OR, fur); cap(56, 41, 56, 40, 2.7, 2.7, BK); });
    part(() => {
      ell(35, 45, 16.2, 13.2, WH, fur);
      patch(35, 45, 16.2, 13.2, OR, 48, 42, 8, 8);
      patch(35, 45, 16.2, 13.2, BK, 50, 52, 6, 6);
    });
    part(() => ell(25, 54, 6.2, 4.1, WH, fur), E1);
    part(() => ell(46, 54, 6.2, 4.1, WH, fur), E1);
    for (const x of [23, 26, 44.4, 47.4]) line(x, 55.6, x, 57.8, WH[2]);
    part(() => { poly([[20, 19], [21, 5], [32, 12]], (u, v, x, y) => pick(OR, 0.7 - (u - 20) * 0.02 + fur(x, y), x, y)); poly([[23, 14], [23, 9], [28, 12]], (u, v, x, y) => pick(PINK, 0.8 - (v - 9) * 0.09, x, y)); });
    part(() => { poly([[50, 19], [49, 5], [38, 12]], (u, v, x, y) => pick(BK, 0.5 - (u - 38) * 0.02 + fur(x, y), x, y)); poly([[47, 14], [47, 9], [42, 12]], (u, v, x, y) => pick(PINK, 0.72 - (v - 9) * 0.09, x, y)); });
    part(() => {
      ell(35, 22, 17.2, 14.2, WH, fur);
      patch(35, 22, 17.2, 14.2, OR, 22, 12, 11, 9);
      patch(35, 22, 17.2, 14.2, BK, 49, 12, 9, 8);
    });
    for (const x of [28, 42]) {
      for (let i = 0; i <= 16; i++) { const t = i / 16 * 2 - 1; dot(x + t * 3.2, 20.8 + t * t * 2.4, LN, 2); }
      line(x - 3.2, 23.2, x - 4.2, 23.8, LN); line(x + 3.2, 23.2, x + 4.2, 23.8, LN);
    }
    ell(24.6, 27, 2.9, 1.7, PINK); ell(45.4, 27, 2.9, 1.7, PINK);
    poly([[33.4, 24.8], [36.8, 24.8], [35.1, 27]], MOUTH);
    dot(34.4, 25.2, PINK[5], 1);
    for (let i = 0; i <= 10; i++) { const t = i / 10; dot(35.1 - t * 2.8, 27.2 + Math.sin(t * Math.PI) * 2 - t * 0.4, LN, 1); dot(35.1 + t * 2.8, 27.2 + Math.sin(t * Math.PI) * 2 - t * 0.4, LN, 1); }
    for (const d of [-1, 1]) {
      line(35 + d * 11, 25.8, 35 + d * 20, 23.8, WSK);
      line(35 + d * 11.4, 27.6, 35 + d * 20.6, 27.4, WSK);
      line(35 + d * 11, 29.2, 35 + d * 19.4, 30.8, WSK);
    }
    part(() => { tube(35, 33.8, 37.4, 12.6, 13.6, RD, weave); line(23, 34.4, 47, 34.4, RD[9]); });
    part(() => {
      ell(37, 47, 7.2, 9.2, GO);
      ell(37, 47, 5.6, 7.6, GO[4]);
      ell(37, 47, 5, 7, GO, metal, 0.08);
      for (const y of [43, 46, 49, 52]) { line(34, y, 40, y, GO[2]); line(34, y + 0.5, 40, y + 0.5, GO[10]); }
      line(37, 43, 37, 52, GO[2]);
    });
  }, INK);
  const sw = Math.sin(ph * 4) * 1.6;
  part(() => { ell(35 + sw, 39, 3.7, 3.7, GO); line(32.4 + sw, 39.8, 37.6 + sw, 39.8, GO[1]); ell(35 + sw, 41.2, 0.8, 0.8, GO[0]); dot(34 + sw, 37.2, WHITE); });
  still("paw", () => {
    part(() => { ell(46, 47, 5.1, 3.9, WH, fur); line(43.6, 47.4, 43.6, 49.6, WH[3]); line(46, 48, 46, 50.4, WH[3]); }, E1);
  }, 0);
  const beck = 0.5 - 0.5 * Math.cos(ph * 4);
  turn(-beck * 0.34, 21, 42, 0, 0, () => {
    part(() => {
      cap(23, 43, 15, 33, 4.9, 4.5, WH, fur, 0.05);
      cap(15, 33, 14, 24, 4.5, 4.7, WH, fur, 0.05);
      ell(14, 23, 5.6, 5.6, WH, fur);
      cap(12, 34, 17, 41, 1.6, 1.6, OR, fur);
    }, E2);
    ell(14, 25, 2.7, 2.1, PINK);
    for (const x of [11.2, 14, 16.8]) ell(x, 21, 0.95, 1.2, PINK, null, -0.1);
  });
  if (f % 24 < 8) sparkle(58, 13, f % 24 < 4 ? 2 : 2.8, S1, S2);
  if ((f + 12) % 24 < 8) sparkle(8, 49, 1.8, S1, S2);
}

return render;
})();
return maneki_neko_hi;
},
function(){
const jack_o_lantern_hi = (() => {
// ジャックランタン　12fps・48コマ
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

const PU = ramp("3c1004 6c2408 a84008 d8600c f88418 ffac38 ffd480", 16);
const GR = ramp("082410 143c1c 2a6428 4c9434 86c444 c4ec84", 12);
const FLESH = ramp("a84808 e88818 ffc048 ffe090", 6);
const INNER = [ramp("b84800 f07c10 ffb020 ffe060 fff4b0", 10), ramp("d86808 ffa418 ffd438 fff49c fffce0", 10), ramp("f09010 ffc828 ffe860 fffcd0 ffffff", 10)];
const E1 = C("#5c1c04"), E2 = C("#7c2c08"), E3 = C("#8c3408"), LE = C("#082410");
const FL1 = C("#ff8c18"), FL2 = C("#ffd040"), FL3 = C("#fffcd0"), S1 = C("#fff09a"), S2 = C("#ff9c32");

function lobe(cx, cy, rx, ry, bias, edge) {
  part(() => {
    ell(cx, cy, rx, ry, PU, (x, y) => (noise(x * 0.5, y * 0.07) - 0.5) * 0.14 + (hash(x, y) > 0.985 ? -0.2 : 0), bias);
  }, edge);
}

function scene(f, ph) {
  const fl = Math.sin(ph * 3) * 0.6 + Math.sin(ph * 7) * 0.4;
  const lv = fl > 0.25 ? 2 : fl > -0.3 ? 1 : 0, IN = INNER[lv];
  still("pumpkin", () => {
    part(() => {
      cap(34, 19, 33, 11, 4.1, 3.1, GR, woodV);
      cap(33, 11, 39.2, 7, 3.1, 2.4, GR, woodV);
      line(32, 17, 31.6, 11.4, GR[9]); line(36, 18, 35.4, 12, GR[2]); line(34, 10, 38, 7, GR[9]);
      ell(39.4, 7, 1.6, 2.2, GR, null, -0.2);
    });
    lobe(19, 39, 13.2, 19.2, -0.02, E1);
    lobe(49, 39, 13.2, 19.2, -0.12, E1);
    lobe(26, 39.5, 12.7, 21.2, 0, E2);
    lobe(42, 39.5, 12.7, 21.2, -0.06, E2);
    lobe(34, 40, 11.7, 22.2, 0.03, E3);
  });
  const s = Math.sin(ph) * 1.2;
  part(() => {
    poly([[38, 17], [42, 13 + s * 0.5], [45, 10 + s], [50, 10.6 + s], [53.6, 13 + s], [50, 15.4 + s * 0.6], [47, 19], [42, 18.4]], (u, v, x, y) => pick(GR, 0.66 - (v - 10) * 0.035 + (noise(x * 0.25, y * 0.25) - 0.5) * 0.2, x, y));
    line(39, 17, 50, 12.6 + s, GR[10]);
    line(43, 15 + s * 0.4, 45, 11.6 + s, GR[8]); line(45, 15 + s * 0.5, 49, 17 + s * 0.4, GR[8]);
  }, LE);
  const glow = (cx, cy) => (u, v, x, y) => pick(IN, 1.08 - Math.hypot(u - cx, (v - cy) * 1.2) / 13 + (noise(x * 0.12, y * 0.12 - f * 0.5) - 0.5) * 0.18, x, y);
  // くり抜いた穴と果肉の厚み
  const hole = (pts, cx, cy) => part(() => {
    poly(pts, (u, v, x, y) => pick(FLESH, 0.9 - (v - cy) * 0.03, x, y));
    const mx = pts.reduce((a, q) => a + q[0], 0) / pts.length, my = pts.reduce((a, q) => a + q[1], 0) / pts.length;
    poly(pts.map(q => [mx + (q[0] - mx) * 0.82, my + (q[1] - my) * 0.76 - 0.9]), glow(cx, cy));
  }, E1);
  hole([[16, 35.4], [23, 24.6], [30, 35.4]], 23, 34);
  hole([[38, 35.4], [45, 24.6], [52, 35.4]], 45, 34);
  hole([[30.6, 40.4], [34, 35.6], [37.4, 40.4]], 34, 39);
  hole([[13, 41], [18, 44], [21, 42], [24, 47], [29, 45], [32, 46], [36, 46], [39, 45], [44, 47], [47, 42], [50, 44], [55, 41], [51, 51], [44, 56], [41, 52], [37, 57], [31, 57], [27, 52], [24, 56], [17, 51]], 34, 52);
  const h = 6 + fl * 2.2, sx = Math.sin(ph * 4) * 1.2;
  poly([[31, 55], [30, 52], [31.4, 52], [34 + sx, 54 - h], [36.4, 51.6], [38, 52], [37, 55]], FL1);
  poly([[32, 55], [34 + sx * 0.7, 55.4 - h], [36, 55]], FL2);
  poly([[33, 55], [34 + sx * 0.4, 57.4 - h], [35, 55]], FL3);
  [[7, 24, 0], [61, 20, 16], [60, 56, 32], [8, 56, 40]].forEach(q => {
    const t = (f + q[2]) % 24;
    if (t < 16) sparkle(q[0], q[1] - t / 4, t < 8 ? 1.1 : 1.8, S1, S2);
  });
}

return render;
})();
return jack_o_lantern_hi;
},
function(){
const mirror_ball_hi = (() => {
// ミラーボール　12fps・48コマ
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

const SV = ramp("20243c 2c3054 4c5478 707ca4 98a8cc c4d4f0 ffffff", 18);
const TR = ramp("4c0c24 701c34 b02c48 f04c60 ff98a0 ffdce0", 12);
const TB = ramp("081c48 123070 2458b8 3c94f4 98d0ff e0f4ff", 12);
const MT = ramp("2c3054 4c5478 8893b6 c8d4ec ffffff", 10);
const GAP = C("#242844"), WHITE = C("#ffffff");
const BC = ["#ff5a70", "#5ac8ff", "#ffffff", "#ff8cf0", "#fff09a", "#5affc0"].map(C);
const PALE = C("#c4d4f0"), ROSE = C("#ff98a0");

function scene(f, ph) {
  still("chain", () => {
    for (let y = 4; y < 14; y += 4.6) {
      part(() => {
        shape(31, y - 2, 37, y + 5, (u, v, x, py) => {
          const d = Math.hypot((u - 34) / 2.5, (v - y - 1.4) / 3.2);
          return d > 1 || d < 0.45 ? 0 : pick(MT, 0.62 - (u - 34) * 0.14 - (v - y) * 0.04, x, py);
        });
      });
      line(34, y - 0.4, 34, y + 2.6, MT[2], 2);
    }
    part(() => { tube(34, 13, 17.4, 5, 6.2, MT, metal); line(29, 15, 39, 15, MT[2]); });
  });
  const R = 22.3, cx = 34, cy = 38.4, rot = f / 48 * 4;
  part(() => {
    shape(cx - R, cy - R, cx + R, cy + R, (u, v, x, y) => {
      const nx = (u - cx) / R, ny = (v - cy) / R, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const lat = Math.asin(ny), q = Math.sqrt(Math.max(0.0001, 1 - ny * ny));
      const lon = Math.asin(Math.max(-1, Math.min(1, nx / q)));
      const a = lon / (Math.PI / 12) - rot + 16, b = lat / (Math.PI / 15) + 8.5;
      const i = Math.floor(a), j = Math.floor(b), fu = a - i, fv = b - j;
      const m = i % 4, h = (m * 7 + j * 5 + ((m * j) % 3)) % 9;
      const cosl = Math.cos(lat) * Math.cos(lon);
      if (fv < 0.14 || (fu < 0.12 && cosl > 0.2)) return GAP;
      let l = -0.34 * nx - 0.46 * ny + 0.66 * Math.sqrt(1 - d) + 0.08;
      l += (h % 4 - 1.5) * 0.12 + (0.5 - fu) * 0.16 + (0.5 - fv) * 0.2;
      if (d > 0.8 && nx + ny > 0.4) l += 0.14;
      const col = (i + j * 2) % 4 === 0 && h % 2 === 0 ? (j % 2 ? TR : TB) : null;
      if (col) return pick(col, l + 0.12, x, y);
      if (h === 4 && l > 0.3) return fu + fv < 1.1 ? WHITE : SV[15];
      return pick(SV, l, x, y);
    });
  });
  [[7, 20, 0, 0], [61, 25, 1, 8], [8, 56, 2, 16], [60, 56, 3, 4], [55, 9, 4, 12], [13, 8, 5, 20]].forEach(b => {
    const t = (f + b[3]) % 24, c = BC[b[2]];
    if (t < 14) sparkle(b[0], b[1], t < 4 || t > 9 ? 1.6 : 2.6, WHITE, c);
    else bead(b[0], b[1], 0.8, [c]);
    for (let k = 1; k <= 3; k++) {
      const s = 0.25 + k * 0.11 + (t % 8) * 0.008;
      glint(b[0] + (cx - b[0]) * s * 0.7, b[1] + (cy - b[1]) * s * 0.7, c, k < 3 && t < 14 ? 2 : 1);
    }
  });
  const k = f % 16;
  if (k < 8) sparkle(25, 29, k < 4 ? 2.6 : 4, WHITE, PALE);
  else sparkle(44, 47, k < 12 ? 2.6 : 1.8, WHITE, ROSE);
}

return render;
})();
return mirror_ball_hi;
},
function(){
const royal_throne_hi = (() => {
// 玉座　12fps・48コマ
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

const GO = ramp("3c1c04 6c3c0c a46814 d8981c ffc834 ffe878 fffbd0", 16);
const RD = ramp("2c0410 4c0818 7c0c24 ac1830 d42c3c f45050 ff8880", 16);
const BL = ramp("061c4c 0c3c80 1c6cd0 48b0ff c8f0ff", 10);
const RE = C("#6c3c0c"), WHITE = C("#ffffff"), HOT = C("#fffbd0"), GEMB = C("#98e0ff"), S2 = C("#ffcb3d");
const velvet = (x, y) => (noise(x * 0.1, y * 0.1) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08;

function scene(f, ph) {
  still("throne", () => {
    part(() => {
      ell(34, 23, 17.2, 12.2, GO, metal, -0.04);
      tube(34, 23, 41, 17.2, 17.2, GO, metal, -0.04);
      for (let i = 0; i <= 22; i++) { const a = Math.PI + i * Math.PI / 22; bead(34 + Math.cos(a) * 14.7, 23 + Math.sin(a) * 10.1, 0.85, GO); }
      for (let y = 25; y < 40; y += 3) { bead(19.4, y, 0.85, GO); bead(48.6, y, 0.85, GO); }
    });
    part(() => {
      const quilt = (x, y) => {
        const a = ((x + y) % 18 + 18) % 18, b = ((x - y) % 18 + 18) % 18;
        return (a < 2 || b < 2 ? -0.17 : (a > 5 && a < 13 && b > 5 && b < 13 ? 0.08 : 0)) + velvet(x, y);
      };
      ell(34, 23, 12.2, 8.2, RD, quilt);
      tube(34, 23, 40, 12.2, 12.2, RD, quilt);
    }, RE);
    for (const q of [[30, 22.6], [38, 22.6], [34, 26.8], [30, 31], [38, 31], [26, 26.8], [42, 26.8], [34, 35.2], [34, 18.4]]) { bead(q[0], q[1], 0.9, GO); dot(q[0], q[1] + 1.2, RD[2]); }
    for (const x of [16, 52]) {
      part(() => tube(x, 22, 27, 2, 2.4, GO));
      part(() => { ell(x, 20, 4.1, 4.1, GO); ell(x - 1.2, 18.6, 1.2, 0.9, GO[15]); });
    }
    part(() => {
      poly([[25, 13], [24.4, 4.8], [30, 9], [34, 2.8], [38, 9], [43.6, 4.8], [43, 13]], (u, v, x, y) => pick(GO, 0.84 - Math.abs(u - 30) / 30 - (v - 3) * 0.015, x, y));
      box(25, 10.6, 18, 2.6, (u, v, x, y) => pick(GO, (v < 11.6 ? 0.82 : 0.48) + metal(x, y), x, y));
      for (const q of [[24.6, 4.8], [34, 3.2], [43.4, 4.8]]) bead(q[0], q[1], 1.1, GO);
      for (const x of [28, 40]) bead(x, 11.9, 1, RD);
    });
    part(() => ell(34, 11, 3.5, 3.5, BL));
    dot(33, 10, WHITE);
    part(() => {
      poly([[18, 39], [50, 39], [54.4, 45.4], [13.6, 45.4]], (u, v, x, y) => v < 40.4 ? pick(RD, 0.9 - Math.abs(u - 30) / 80, x, y) : pick(RD, 0.76 - Math.abs(u - 28) / 46 - (v - 40) * 0.02 + velvet(x, y), x, y));
      line(19, 39.6, 49, 39.6, RD[14]);
      box(14, 45, 41, 4.2, (u, v, x, y) => pick(GO, (v < 45.8 ? 0.95 : v > 48.4 ? 0.25 : 0.66) - Math.abs(u - 28) / 100 + metal(x, y), x, y));
      for (let x = 18; x < 52; x += 6) { bead(x + 1, 47, 1.15, x % 12 === 0 ? BL : RD); dot(x + 4, 47, GO[2]); }
    });
    part(() => {
      poly([[24, 49], [44, 49], [40, 54], [34, 57], [28, 54]], (u, v, x, y) => pick(RD, 0.58 - Math.abs(u - 31) / 40 + Math.sin(u * 1.3) * 0.08 + velvet(x, y), x, y));
      for (let i = 0; i <= 8; i++) { const t = i / 8; bead(28 + t * 6, 54 + t * 3, 0.8, GO); bead(34 + t * 6, 57 - t * 3, 0.8, GO); }
      bead(34, 52, 2.4, GO);
    });
    for (const x of [17, 51]) {
      part(() => {
        tube(x, 48, 57, 4.1, 2.9, GO);
        line(x - 1.6, 50, x - 1, 55, GO[13]);
        ell(x, 59.2, 6.1, 3.1, GO);
        for (const k of [-3, 0, 3]) line(x + k, 60, x + k, 62, GO[1]);
        bead(x, 50, 1.4, GO);
      });
    }
    for (const d of [-1, 1]) {
      const x = 34 + d * 20;
      part(() => { tube(x, 33, 45.4, 2.7, 2.7, GO); line(x - 1, 34, x - 1, 45, GO[13]); line(x - 2.6, 38, x + 2.6, 38, GO[3]); line(x - 2.6, 42, x + 2.6, 42, GO[3]); });
      part(() => {
        cap(34 + d * 15, 31, x + d * 2, 32, 3.1, 3.5, GO, metal, d < 0 ? 0.04 : -0.08);
        ell(x + d * 3, 33, 4.7, 4.3, GO);
      });
      for (let k = 0; k < 9; k++) { const a = k * Math.PI * 2 / 9; dot(x + d * 3 + Math.cos(a) * 3.3, 33 + Math.sin(a) * 3, GO[4]); }
      ell(x + d * 3, 32.6, 1.9, 1.7, GO, null, -0.08);
      dot(x + d * 3 - 0.8, 32, GO[1], 1); dot(x + d * 3 + 0.8, 32, GO[1], 1);
      for (const k of [-2, 0, 2]) line(x + d * 3 + k, 35.2, x + d * 3 + k, 36.8, GO[2]);
    }
  });
  const path = [];
  for (let i = 0; i <= 14; i++) path.push([34 - 16, 40 - i * 1.2]);
  for (let i = 1; i < 24; i++) { const a = Math.PI + i * Math.PI / 24; path.push([34 + Math.cos(a) * 16, 23 + Math.sin(a) * 11.2]); }
  for (let i = 0; i <= 14; i++) path.push([34 + 16, 23 + i * 1.2]);
  const head = Math.floor(f / 48 * (path.length + 8));
  for (let i = 0; i < 7; i++) {
    const p = path[head - i], q = path[head - i - 1];
    if (p && q) line(p[0], p[1], q[0], q[1], i < 3 ? WHITE : HOT, i < 3 ? 2 : 1);
  }
  if (f % 24 < 10) sparkle(34, 11, f % 24 < 5 ? 2.4 : 4, WHITE, GEMB);
  if ((f + 12) % 24 < 8) sparkle(57, 10, 1.8, WHITE, S2);
  if ((f + 4) % 24 < 8) sparkle(8, 22, 1.8, WHITE, S2);
}

return render;
})();
return royal_throne_hi;
},
function(){
const cat_tower_hi = (() => {
// キャットタワー　12fps・48コマ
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

const BG = ramp("64442c 8c6448 b88c64 dcb488 f4d8ac fff0d0", 14);
const RP = ramp("5c3810 8c5c24 bc8838 e0b05c f8d488 fff0bc", 12);
const BL = ramp("0c2c40 1c4c60 2c7488 44a0a8 74ccc4 b4f0e4", 14);
const PK = ramp("70102c a81c48 e0386c ff6c98 ffb0c8 ffe0ea", 10);
const HOLE = C("#1c1020"), HOLE2 = C("#342038"), EYE = C("#ffe440"), EYED = C("#e8c830"), EYEO = C("#f4a820"), WHITE = C("#ffffff"), NOSE = C("#ff8ca0"), STR = C("#6c5c78"), PAW = C("#e07888"), S1 = C("#fff6b0"), S2 = C("#ffcb3d");
const plush = (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) - 0.5) * 0.08;

// 麻縄を巻いた柱
function post(cx, y0, y1) {
  part(() => shape(cx - 4.2, y0, cx + 4.2, y1, (u, v, x, y) => {
    const n = (u - cx) / 4.2;
    const coil = (((y - Math.round(n * n * -2 + n * 2)) % 4) + 4) % 4;
    let l = 0.92 - Math.abs(n + 0.36) * 0.62 + (hash(x, y) - 0.5) * 0.18;
    if (coil === 0) l -= 0.3; else if (coil === 1) l += 0.1;
    return pick(RP, l, x, y);
  }));
}
function board(cx, y, hw) {
  part(() => {
    tube(cx, y, y + 3.2, hw, hw, BG, wood, -0.08);
    ell(cx, y, hw, 2.9, BG, wood, 0.18);
    ell(cx - 1, y - 0.3, hw - 3, 1.7, BL, plush, 0.06);
  });
}

function scene(f, ph) {
  still("tower", () => {
    board(34, 58, 27);
    post(22, 34, 57.6);
    post(48, 14, 57.6);
    board(48, 14, 13);
    part(() => {
      shape(36, 7, 60, 14.4, (u, v, x, y) => Math.abs(u - 48) <= 12 && v >= 8 + Math.sqrt(Math.max(0, 1 - Math.pow((u - 48) / 12, 2))) * 4 ? pick(BL, 0.84 - Math.abs(u - 43) / 26 - (v - 11) * 0.03 + plush(x, y), x, y) : 0);
      for (let u = 37.4; u < 59; u += 1.6) { const n = (u - 48) / 12; dot(u, 9.2 + Math.sqrt(1 - n * n) * 4, BL[12], 1); }
    });
    board(48, 38, 12);
    part(() => {
      box(9, 18, 27, 18, (u, v, x, y) => pick(BG, (u < 13 ? 0.78 : u > 30 ? 0.4 : 0.62) + plush(x, y) - (v > 34 ? 0.16 : 0), x, y));
      line(13, 19, 13, 35, BG[11]); line(30, 19, 30, 35, BG[4]);
      for (let y = 20; y < 34; y += 2) line(31.4, y, 34.6, y, BG[3]);
    });
    part(() => {
      poly([[6, 19], [12, 12], [34, 12], [39.4, 19]], (u, v, x, y) => pick(BL, 0.7 - (u - 8) / 90 - (v - 12) * 0.02 + plush(x, y), x, y));
      line(12, 12.4, 34, 12.4, BL[12]);
      box(6, 18, 34, 1.8, (u, v, x, y) => pick(BL, 0.34 + plush(x, y), x, y));
      for (let x = 8; x < 38; x += 2) dot(x, 18.8, BL[8], 1);
    });
    part(() => { ell(22, 27, 8.2, 7.7, [HOLE]); ell(22, 29.4, 6, 4.4, [HOLE2]); }, BL[4]);
    for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; dot(22 + Math.cos(a) * 8.8, 27 + Math.sin(a) * 8.3, BG[k % 2 ? 4 : 10], 1); }
    part(() => {
      const paw = (x, y) => { ell(x, y + 1, 1.7, 1.3, [PAW]); for (const d of [[-2, -0.8], [-0.7, -2], [0.9, -2], [2.1, -0.8]]) ell(x + d[0], y + d[1], 0.7, 0.8, [PAW]); };
      paw(36, 52.6);
    }, RP[1]);
  });
  const blink = f % 48 > 43 || (f % 48 > 20 && f % 48 < 23);
  const look = Math.sin(ph);
  for (const x of [19, 26]) {
    if (blink) line(x - 2, 26.4, x + 2, 26.4, EYED, 2);
    else {
      ell(x, 26, 2.3, 2.9, [EYE]);
      ell(x, 27.6, 1.7, 1.2, [EYEO]);
      ell(x + look, 26, 0.65, 2.5, [HOLE]);
      dot(x - 0.9 + look * 0.4, 24.6, WHITE);
    }
  }
  ell(22.4, 30.2, 1.1, 0.7, [NOSE]);
  line(22.4, 30.8, 22.4, 31.8, STR);
  for (const d of [-1, 1]) { line(22.4 + d * 2, 30.6, 22.4 + d * 6, 29.8, STR); line(22.4 + d * 2, 31.4, 22.4 + d * 5.6, 32.2, STR); }
  const a = Math.sin(ph * 2) * 0.55;
  const bx = 41 + Math.sin(a) * 9, by = 41 + Math.cos(a) * 9;
  line(41, 40.6, bx, by, STR);
  part(() => {
    shape(bx - 5.6, by - 2.4, bx + 5.6, by + 8.8, (u, v, x, y) => {
      const nx = (u - bx) / 4.8, ny = (v - by - 3) / 4.8, d = nx * nx + ny * ny;
      if (d > 1 + (noise(u * 2.2, v * 2.2) - 0.5) * 0.7) return 0;
      return pick(PK, 0.55 - nx * 0.22 - ny * 0.32 + (noise((u - bx) * 2.4, (v - by) * 2.4) - 0.5) * 0.5, x, y);
    });
  });
  if (f % 24 < 8) sparkle(60, 26, f % 24 < 4 ? 1.2 : 2.2, S1, S2);
  if ((f + 12) % 24 < 8) sparkle(11, 48, 1.8, S1, S2);
}

return render;
})();
return cat_tower_hi;
},
function(){
const irori_hearth_hi = (() => {
// 囲炉裏　12fps・48コマ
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

const WD = ramp("0c080c 140c10 2c1c1c 4c3028 74483a a46c50 d09c74", 16);
const AS = ramp("5c545c 7c747c a49ca0 c8c0bc e4dcd4 f8f4ec", 10);
const IR = ramp("0a0810 14121c 282838 40445c 686e8c a0a8c4 dce0f4", 16);
const BB = ramp("4c2c10 6c4420 b88448 e8b870 ffe0a8", 10);
const FISH = ramp("3c1c08 7c3810 a85818 c87828 f4b050 ffd888", 10);
const CHAR = ramp("140808 2c1014 4c1c1c 6c2c24", 6);
const E0 = C("#140c10"), CE = C("#2c0c0c"), FE = C("#3c1c08"), EYE = C("#251728"), ST = C("#a8a0c0"), STM = C("#f4f0fc"), WHITE = C("#ffffff");
const H1 = C("#c82c14"), H2 = C("#ff6418"), H3 = C("#ffb020"), H4 = C("#fff09a"), F1 = C("#ff6c18"), F2 = C("#ffa820"), F3 = C("#ffe050"), EM = C("#ff8c20"), SKW = C("#f4cc80"), DOT = C("#f8e0b0");

function fish(x0, y0, d) {
  cap(x0, y0 + 13, x0 + d * 4, y0 - 5, 0.75, 0.6, [SKW]);
  part(() => {
    const ax = x0 + d * 0.8, ay = y0 + 9, bx = x0 + d * 3.4, by = y0 - 2;
    const scales = (x, y) => ((x + (y % 6 < 3 ? 0 : 2)) % 4 === 0 && y % 3 === 0 ? -0.2 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.25;
    poly([[ax - 3.2, ay + 3.4], [ax, ay - 2], [ax + 3.2, ay + 3.4], [ax, ay + 1.8]], (u, v, x, y) => pick(FISH, 0.3 + (x % 2) * 0.12, x, y));
    cap(ax, ay, (ax + bx) / 2, (ay + by) / 2, 1.3, 3.7, FISH, scales);
    cap((ax + bx) / 2, (ay + by) / 2, bx, by, 3.7, 1.9, FISH, scales);
    line(ax - 1, ay - 3, bx - 1.5, by, FISH[8]);
    for (const t of [0.28, 0.5, 0.7]) line(ax + (bx - ax) * t - 2.2, ay + (by - ay) * t, ax + (bx - ax) * t + 2.2, ay + (by - ay) * t + 1.2, FISH[1], 2);
    dot(bx, by - 0.2, EYE); dot(bx - 0.3, by - 0.5, WHITE, 1);
  }, FE);
}

function scene(f, ph) {
  still("frame", () => {
    part(() => {
      box(32, 5, 4, 15, (u, v, x, y) => pick(BB, 0.9 - (u - 32) * 0.17 + wood(y, x), x, y));
      for (const y of [8, 14]) { box(31.6, y, 4.8, 1.2, BB[1]); line(31.6, y - 0.4, 36.4, y - 0.4, BB[8]); }
    });
    part(() => {
      ell(34, 17, 8.2, 2.7, WD, wood, 0.12);
      poly([[41, 17], [47.4, 13.6], [45.6, 17], [46.4, 20.4]], (u, v, x, y) => pick(WD, 0.52 + wood(x, y), x, y));
      dot(29, 16.4, DOT); dot(30.6, 16.4, WD[1]);
    });
    part(() => {
      poly([[12, 40], [56, 40], [62.4, 56], [5.6, 56]], (u, v, x, y) => pick(WD, 0.64 - (u - 3) / 150 + wood(x, y) * 1.3, x, y));
      box(5.6, 56, 57, 5.4, (u, v, x, y) => pick(WD, (v < 56.8 ? 0.8 : v > 60.4 ? 0.08 : 0.38) + wood(x, y) * 1.3 - Math.abs(u - 24) / 200, x, y));
      for (const [a, b] of [[12, 40], [56, 40]]) line(a, b, a < 34 ? 5.8 : 62.2, 56, WD[10]);
      for (const x of [9, 59]) bead(x, 58.6, 1.1, IR);
    });
    part(() => {
      poly([[16, 43], [52, 43], [57.4, 54], [10.6, 54]], (u, v, x, y) => {
        const rake = Math.sin(Math.hypot(u - 34, (v - 49) * 2.6) * 1.7) * 0.1;
        return pick(AS, (v < 44.6 ? 0.18 : 0.48) + rake + stone(x, y) * 1.3, x, y);
      });
    }, E0);
  });
  const coals = [[27, 50], [34, 48], [41, 50], [31, 52.2], [38, 53], [46, 51], [23, 52]];
  coals.forEach((q, i) => {
    const heat = 0.5 + 0.5 * Math.sin(ph * 3 + i * 2.1);
    part(() => {
      ell(q[0], q[1], 4.1, 2.7, CHAR, stone);
      ell(q[0], q[1] - 0.3, 2.5, 1.5, heat > 0.6 ? H3 : heat > 0.3 ? H2 : H1);
      if (heat > 0.75) ell(q[0] - 0.3, q[1] - 0.7, 1.2, 0.6, H4);
      line(q[0] - 2, q[1] - 0.8, q[0] + 0.4, q[1] + 0.8, CHAR[2]);
      dot(q[0] + 2.6, q[1] - 0.8, heat > 0.5 ? H2 : H1, 1);
    }, CE);
  });
  for (let i = 0; i < 4; i++) {
    const bx = 28 + i * 4.6, h = 4 + Math.sin(ph * 4 + i * 1.7) * 2.2, s = Math.sin(ph * 3 + i) * 1.2;
    poly([[bx - 2.3, 49], [bx - 1.4, 49 - h * 0.45], [bx + s, 49 - h - 1.2], [bx + 1.5, 49 - h * 0.45], [bx + 2.3, 49]], F1);
    poly([[bx - 1.5, 49], [bx + s * 0.5, 49 - h * 0.8], [bx + 1.5, 49]], F2);
    poly([[bx - 0.9, 49], [bx + s * 0.2, 49 - h * 0.5], [bx + 0.9, 49]], F3);
  }
  still("pot", () => {
    part(() => { cap(23, 29, 34, 19.6, 0.85, 0.85, IR, null, 0.15); cap(34, 19.6, 45, 29, 0.85, 0.85, IR); });
    part(() => {
      shape(19.6, 29, 48.4, 42.4, (u, v, x, y) => {
        const nx = (u - 34) / 14.2, ny = (v - 30) / 12.2, d = nx * nx + ny * ny;
        if (d > 1) return 0;
        let l = -0.34 * nx - 0.3 * ny + 0.48 * Math.sqrt(1 - d) + 0.02 + (hash(x, y) - 0.5) * 0.14;
        if (d > 0.78 && ny > 0.3) l += nx > 0 ? 0.04 : 0.16;
        return pick(IR, l, x, y);
      });
      box(19, 29, 30.4, 2.2, (u, v, x, y) => pick(IR, (v < 29.8 ? 0.84 : 0.55) - Math.abs(u - 28) / 60, x, y));
      for (let x = 23; x < 46; x += 4.4) dot(x, 33.4, IR[9]);
      line(25, 34, 27, 38, IR[11], 2);
    });
    part(() => { ell(34, 28, 12.2, 3.1, WD, wood, 0.06); box(29.6, 23.8, 9, 2.2, (u, v, x, y) => pick(WD, 0.78 - (v - 23.8) * 0.12 + wood(x, y), x, y)); for (const x of [31.6, 36]) box(x, 25.8, 1.2, 1.6, WD[6]); });
  });
  fish(12, 40, 1);
  fish(56, 40, -1);
  for (let i = 0; i < 3; i++) {
    const t = ((f + i * 16) % 48) / 48, side = i % 2 ? 1 : -1;
    const x = 34 + side * (10 + t * 6) + Math.sin(t * 8 + i) * 2, y = 25 - t * 17, r = 1 + Math.sin(t * Math.PI) * 2;
    part(() => { ell(x, y, r, r * 0.8, [STM]); ell(x + r * 0.7, y - r * 0.6, r * 0.7, r * 0.6, [WHITE]); ell(x - r * 0.6, y + r * 0.5, r * 0.55, r * 0.45, [STM]); }, ST);
  }
  for (let i = 0; i < 6; i++) {
    const t = ((f + i * 8) % 24) / 24;
    glint(20 + i * 5.6 + Math.sin(t * 9 + i) * 2, 47 - t * 13, t < 0.5 ? H4 : EM, i % 2 ? 2 : 1);
  }
}

return render;
})();
return irori_hearth_hi;
}
]);
