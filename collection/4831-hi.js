window.pixelBatch("4831-hi",[
function(){
const tip_jar_button_hi = (() => {
  // 投げ銭を送る　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const COINS = [[42, 59], [50, 60], [57, 58], [46, 55], [54, 54], [40, 53], [49, 50], [57, 49]];
  function coin(x, y, rx, ry) {
    ell(x, y, rx, ry, GOLD, metal);
    if (rx > 2.4) {
      ell(x, y, rx * 0.66, ry * 0.66, (u, v, l, px, py) => pick(GOLD, 0.66 - (u - x) * 0.06 - (v - y) * 0.07, px, py));
      ell(x + 0.25, y + 0.25, rx * 0.3, ry * 0.3, GOLD[6]);
      dot(x - rx * 0.45, y - ry * 0.45, GOLD[15], 0.45);
    }
  }
  const HEART = (cx, cy, s, ramp) => shape(cx - 4.4 * s, cy - 3.6 * s, cx + 4.4 * s, cy + 3.8 * s, (u, v, x, y) => {
    const a = (u - cx) / (3.6 * s), b = -(v - cy) / (3.2 * s) + 0.12;
    const q = a * a + b * b - 0.82;
    if (q * q * q - a * a * b * b * b > 0) return 0;
    let l = 0.66 - a * 0.16 + b * 0.18;
    if ((a + 0.45) * (a + 0.45) + (b - 0.38) * (b - 0.38) < 0.06) l = 1;
    return pick(ramp, l, x, y);
  });
  function scene(f, t, ph) {
    const k = f % 24;
    const press = k < 4 ? 2 : 0;
    const hit = k >= 16 && k < 22;
    const sq = hit ? [2, 1, -2, -1, 1, 0][k - 16] : 0;
    const x0 = 35 - sq, w = 28 + sq * 2, top = 30 + sq;
    const glass = [[x0 + 4, top], [x0 + w - 4, top], [x0 + w, top + 6], [x0 + w, 60], [x0 + w - 3, 63.3], [x0 + 3, 63.3], [x0, 60], [x0, top + 6]];
    part(() => {
      poly(glass, (u, v, l, x, y) => {
        const e = Math.min(u - x0, x0 + w - u);
        let q = 0.84 - (e < 2.4 ? 0.28 : 0) - (e < 1 ? 0.12 : 0) - (u - x0) / w * 0.1;
        if (v > 60.4) q -= 0.2;
        return pick(BLU, q, x, y);
      });
    });
    COINS.forEach(c => part(() => coin(c[0], c[1], 4.7, 3.1)));
    for (const c of [[38.4, 58], [53, 62], [60, 54], [44, 61.6]]) part(() => coin(c[0], c[1], 3.2, 2));
    box(x0 + 2.4, top + 8, 1.6, 19, W, null, 0.6);
    box(x0 + 2.4, top + 29, 1.6, 2.4, W, null, 0.6);
    box(x0 + w - 4, top + 9, 0.9, 12, BLU[15], null, 0.4);
    part(() => {
      box(x0 + 3, top - 4.4, w - 6, 5.4, STL, metal);
      box(x0 + 7, top - 3, w - 14, 1.8, DRK, null, 0.6);
      line(x0 + 4, top - 0.6, x0 + w - 5, top - 0.6, STL[5]);
    });
    const by = 46 + press;
    part(() => box(6, by + 2.6, 26, 13, PNK.slice(0, 9), null, 3.5));
    part(() => {
      box(6, by, 26, 13, (u, v, l, x, y) => {
        let q = 0.62 - (v - by - 6) * 0.022 + soft(u, v) * 0.5;
        if (v < by + 1) q += 0.2;
        if (v > by + 10.8) q -= 0.14;
        return pick(PNK, q, x, y);
      }, null, 3.5);
      part(() => HEART(14.5, by + 6, 1.05, WHT));
      part(() => coin(25, by + 6, 3.3, 3.3));
      line(8.6, by + 1.2, 13, by + 1.2, PNK[14], 0.35);
    });
    if (press) { sparkle(7, 44, 2.2, PNK[9], PNK[14]); sparkle(31, 43, 2.4, PNK[9], PNK[14]); }
    for (let n = 0; n < 2; n++) {
      const u = ((f + 6 + n * 12) % 24) / 24;
      const x = (n ? 56 : 40) + 2 * Math.sin(u * 7), y = 23 - u * 15;
      if (u < 0.85) part(() => HEART(x, y, u < 0.15 ? 0.55 : 1, PNK));
    }
    if (k >= 2 && k < 18) {
      const u = (k - 2) / 15;
      const at = q => [19 + 30 * q, (1 - q) * (1 - q) * 41 - 12 * q * (1 - q) + q * q * 30];
      const p = at(u), rx = [5.5, 4, 2, 4][f % 4];
      part(() => coin(p[0], p[1], rx, 5.5));
      for (let n = 2; n < 11; n++) {
        const v = u - n * 0.027;
        if (v > 0) { const q = at(v); glint(q[0], q[1] + (n % 3 - 1), n < 6 ? GOLD[11] : GOLD[8], n < 6 ? 2 : 1); }
      }
    }
    if (hit) { sparkle(33, top - 5, 2.6, GOLD[9], GOLD[14]); sparkle(63, top - 3, 1.6, GOLD[9], GOLD[14]); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return tip_jar_button_hi;
},
function(){
const bouillabaisse_hi = (() => {
  // ブイヤベース　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const potL = bake(() => {
    for (const x of [9, 61]) part(() => { ell(x, 41, 5.2, 6.2, STL, metal); ell(x, 41, 2.2, 3.2, DRK); });
    part(() => {
      shape(8.5, 35.5, 60.5, 62.5, (u, v, x, y) => {
        const d = (u - 34.5) / 26;
        if (v > 57 && Math.abs(u - 34.5) > 26 - (v - 57) * 1.4) return 0;
        let l = 0.86 - Math.abs(d + 0.34) * 0.6 - (v > 58 ? 0.2 : 0) - (v - 36) * 0.006;
        if (Math.abs(d + 0.52) < 0.05) l += 0.24;
        if (Math.abs(d + 0.38) < 0.02) l += 0.14;
        return pick(RED, l + soft(u, v) * 0.6, x, y);
      });
      rect(12, 55, 47, 1.6, GOLD, metal, true);
      rect(10.5, 40, 49.5, 0.9, RED[3], null, true);
    });
    part(() => ell(35, 36, 28.2, 11.8, STL, metal));
    part(() => ell(35, 36, 25.2, 9.6, ORG[2]));
  });
  function scene(f, t, ph) {
    put(potL, 0, 0, 0);
    ell(35, 37, 24.4, 8.8, (u, v, l, x, y) => {
      const n = vn(u * 0.4 + Math.sin(ph) * 0.8, v * 0.8 + Math.cos(ph) * 0.6);
      let q = 0.5 + (n - 0.5) * 0.34 + (35 - u) * 0.004;
      if (vn(u * 1.6 + 9, v * 1.9 + Math.sin(ph) * 0.4) > 0.77) q += 0.22;
      return pick(ORG, q, x, y);
    });
    part(() => {
      poly([[20, 22], [24, 16.4], [28.6, 24]], (u, v, l, x, y) => pick(STL, l * 0.8 + Math.sin(u * 2.6 - v) * 0.12, x, y));
      poly([[14, 36], [15.6, 27], [22, 22], [30, 25], [33.4, 34], [29, 39], [18, 40]], (u, v, l, x, y) => {
        const sc = Math.hypot(((u + (Math.floor(v / 1.8) & 1) * 1.1) % 2.2 + 2.2) % 2.2 - 1.1, (v % 1.8) - 0.5);
        let q = 0.9 - (v - 24) * 0.026 - (u - 14) * 0.006;
        if (u > 25.5 && sc > 0.8 && sc < 1.15) q -= 0.2;
        return pick(WHT, q + soft(u, v), x, y);
      });
      ell(21, 29, 3.6, 3.6, GOLD); ell(21.5, 29, 1.9, 2.1, BK); dot(20.8, 28, W, 0.7);
      path([[27, 26], [28.6, 30], [28.6, 34]], 0.35, 0.35, STL[6]);
      path([[16, 35], [18.6, 36.4], [21.4, 37]], 0.4, 0.35, RED[5]);
      dot(16.6, 31.4, STL[5], 0.45);
    });
    part(() => {
      const pts = [[55, 39], [56, 33], [53, 28], [47, 26], [42, 29], [41, 33]];
      for (let k = 0; k < 5; k++) {
        part(() => seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 4.7 - k * 0.6, 4.1 - k * 0.6, RED, (u, v) => 0.14 + soft(u * 2, v * 2)));
      }
      poly([[41, 32], [36.6, 37], [41, 36], [43.4, 39.4], [44, 33]], ORG);
      line(39, 35.6, 41.4, 33.6, ORG[5]); line(42.6, 37, 42.8, 34, ORG[5]);
      ell(55, 36, 1.5, 1.5, BK); dot(54.5, 35.5, W, 0.4);
    });
    const tw = Math.sin(ph * 2) * 1.5;
    path([[55, 34], [59 + tw * 0.4, 27], [61.4 + tw, 21.4]], 0.45, 0.25, RED[9]);
    path([[54, 32], [54 + tw * 0.4, 25], [56 + tw, 18.6]], 0.45, 0.25, RED[7]);
    const clam = (x, y, open) => part(() => {
      const shell = (cy, ry) => {
        ell(x, cy, 6.1, ry, (u, v, l, px, py) => {
          const r = Math.hypot((u - x) / 6.1, (v - cy - ry) / (ry * 2));
          return pick(DRK, l * 0.62 + 0.06 + (Math.sin(r * 22) > 0.6 ? 0.2 : 0), px, py);
        });
        dot(x - 2.4, cy - ry * 0.4, BLU[8], 0.5);
      };
      if (open > 0.3) {
        shell(y - open, 3.1);
        ell(x, y - open + 1.2, 4.6, 1.8, CRM, soft);
        ell(x, y + 1, 4.8, 2.4, ORG, soft);
        dot(x - 0.8, y + 0.4, ORG[13], 0.8);
      }
      shell(y + 3, 3.4);
      line(x - 4.6, y + 1.8, x + 4.6, y + 1.8, STL[5], 0.25);
    });
    const op = o => Math.max(0, Math.min(1, Math.sin(ph + o) * 2 + 0.5)) * 4;
    clam(36, 35, op(0));
    clam(23, 41, op(2.2));
    clam(48, 41, op(4.3));
    for (const q of [[33, 42], [42, 35], [53, 44], [15, 40], [38, 44.6]]) {
      ell(q[0], q[1], 1.3, 0.8, GRN); ell(q[0] + 1.8, q[1] - 0.6, 1, 0.8, GRN); dot(q[0] + 0.9, q[1] + 0.8, GRN[6], 0.55);
    }
    for (let n = 0; n < 9; n++) {
      const a = n * 2.4, x = 35 + Math.cos(a) * 19, y = 39 + Math.sin(a) * 4.6 + Math.sin(ph * 3 + n) * 0.4;
      dot(x, y, ORG[(n % 3) + 10], 0.45);
    }
    steam(27, 22, 17, t * 2, 0);
    steam(38, 24, 19, t * 2 + 0.4, 2);
    steam(48, 19, 13, t * 2 + 0.7, 4);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return bouillabaisse_hi;
},
function(){
const matamata_turtle_hi = (() => {
  // マタマタ亀　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const hide = (u, v, l, x, y) => {
    const n = vn(u * 1.1, v * 1.1);
    return pick(WOOD, l * 0.64 + 0.08 + (n - 0.5) * 0.32 + (h2(x >> 1, y >> 1) > 0.86 ? 0.14 : 0), x, y);
  };
  const shellL = bake(() => {
    part(() => {
      poly([[28, 47], [30, 36], [33, 27], [37, 30], [40, 21], [45, 27], [50, 19], [55, 29], [59, 27], [60, 36], [63.6, 45], [60, 49], [46, 52.4], [33, 51]], (u, v, l, x, y) =>
        pick(WOOD, (44 - u) * 0.009 + (38 - v) * 0.02 + 0.42 + stone(u * 1.3, v * 1.3), x, y));
    });
    for (const q of [[36, 36, 33, 27], [45, 33, 40, 22], [54, 34, 50, 20], [58, 37, 59, 28]]) {
      const L = [q[0] - 5.4, q[1] + 4], A = [q[2], q[3]], Rr = [q[0] + 5.4, q[1] + 4], B = [q[0], q[1] + 7];
      part(() => {
        poly([L, A, B], (u, v, l, x, y) => pick(WOOD, 0.66 + stone(u * 1.5, v * 1.5) + Math.sin((u + v) * 2) * 0.05, x, y));
        poly([A, Rr, B], (u, v, l, x, y) => pick(WOOD, 0.36 + stone(u * 1.5, v * 1.5) + Math.sin((u - v) * 2) * 0.05, x, y));
        line(A[0], A[1] + 1, B[0], B[1], WOOD[13], 0.4);
        line(L[0], L[1], B[0], B[1], WOOD[2], 0.35); line(Rr[0], Rr[1], B[0], B[1], WOOD[2], 0.35);
        for (let k = 1; k < 3; k++) {
          const w = k / 3, P = [A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * w];
          line(P[0], P[1], L[0] + (B[0] - L[0]) * w, L[1] + (B[1] - L[1]) * w, WOOD[5], 0.25);
          line(P[0], P[1], Rr[0] + (B[0] - Rr[0]) * w, Rr[1] + (B[1] - Rr[1]) * w, WOOD[3], 0.25);
        }
        dot(A[0], A[1] + 1.2, WOOD[15], 0.55);
      });
    }
    part(() => {
      for (let k = 0; k < 6; k++) {
        const x = 33 + k * 5.6, y = 48 + Math.sin(k / 5 * Math.PI) * 2.5;
        part(() => ell(x, y, 3.5, 2.9, WOOD, stone));
        line(x - 1.4, y - 0.4, x + 1.4, y + 0.4, WOOD[3], 0.3);
      }
    });
    for (let k = 0; k < 34; k++) {
      const x = 32 + h2(k, 1) * 28, y = 33 + h2(k, 2) * 14;
      shape(x - 1.2, y - 0.8, x + 1.2, y + 0.8, (u, v) => (vn(u * 2, v * 2) > 0.45 ? (k % 4 ? GRN[5 + (k % 3)] : GRN[8]) : 0), true);
    }
  });
  function scene(f, t, ph) {
    const reach = Math.max(0, Math.sin(ph - 0.6));
    const hx = 25 - reach * 6;
    const suck = f >= 8 && f < 30;
    const bob = Math.sin(ph * 2) * 0.6;
    const leg = Math.sin(ph * 2) * 1.5;
    seg(57, 47, 63.6, 50 + leg * 0.5, 2.6, 0.6, hide);
    seg(37, 46, 34 - leg, 57, 3.6, 3, WOOD.slice(0, 9), stone);
    seg(52, 46, 55 + leg, 57, 3.6, 3, WOOD.slice(0, 9), stone);
    part(() => {
      seg(34, 43 + bob, hx + 6, 41 + bob, 5.9, 4.7, hide);
      for (let x = hx + 9; x < 33; x += 3.2) {
        seg(x, 45.4 + bob, x - 0.4, 49 + bob, 0.8, 0.25, CRM, soft);
        dot(x + 1, 37.4 + bob, WOOD[3], 0.6); dot(x, 36.2 + bob, WOOD[12], 0.55);
      }
      path([[hx + 6, 43 + bob], [hx + 10, 44 + bob], [32, 45.4 + bob]], 0.45, 0.45, CRM[6]);
      line(hx + 8, 40 + bob, 31, 41.4 + bob, WOOD[4], 0.25);
    });
    for (const q of [[33, 30, -1], [52, 56, 1]]) {
      part(() => {
        const fx = q[1] + leg * q[2];
        seg(q[0] + 4, 49, fx, 59, 4.7, 3.7, hide);
        for (let k = -1; k <= 1; k++) {
          seg(fx + k * 2.7, 60.6, fx + k * 3.3 - 0.8, 63.4, 1, 0.3, CRM);
        }
      });
    }
    put(shellL);
    part(() => {
      poly([[hx - 7, 40 + bob], [hx - 2, 37 + bob], [hx + 7, 31 + bob], [hx + 8, 35 + bob], [hx + 13.4, 35 + bob], [hx + 10, 40 + bob], [hx + 13.4, 45 + bob], [hx + 6, 46 + bob], [hx + 4, 49.4 + bob], [hx - 1, 45 + bob]], (u, v, l, x, y) =>
        pick(WOOD, 0.66 - (v - 39 - bob) * 0.038 + (vn((u - hx) * 1.3, (v - bob) * 1.3) - 0.5) * 0.3, x, y));
      const o = [hx - 4, 40 + bob];
      line(o[0], o[1], hx + 12, 36 + bob, WOOD[13], 0.3);
      for (const e of [[hx + 7, 32.6], [hx + 12, 44], [hx + 4.6, 47.6]]) line(o[0] + 6, o[1], e[0], e[1] + bob, WOOD[3], 0.3);
      for (const e of [[hx + 2, 36], [hx + 8, 35.4], [hx + 9, 43.6]]) line(e[0] - 1.6, 40 + bob, e[0] + 0.6, e[1] + bob, WOOD[11], 0.24);
      seg(hx - 6, 40 + bob, hx - 12.4, 39 + bob, 1.5, 1, hide);
      dot(hx - 12.4, 39 + bob, BK, 0.55);
    });
    ell(hx + 0.5, 40 + bob, 1.9, 1.9, GOLD); ell(hx + 0.5, 40 + bob, 1, 1.2, BK); dot(hx, 39.5 + bob, W, 0.45);
    const open = suck && f % 6 < 4 ? 2 : 0;
    path([[hx - 6, 43 + bob], [hx, 44.2 + bob + open * 0.4], [hx + 5.6, 44 + bob + open]], 0.4, 0.3, WOOD[1]);
    if (open) { poly([[hx - 5.6, 43.4 + bob], [hx + 2, 44.4 + bob], [hx + 1.4, 46.4 + bob]], RED[3]); line(hx - 3, 45 + bob, hx + 1, 46.6 + bob, WOOD[6], 0.4); }
    const u = f < 30 ? f / 30 : -1;
    const fish = (x, y, s) => part(() => {
      poly([[x - 2.6 * s, y], [x - 6.4 * s, y - 3.2 * s], [x - 5 * s, y], [x - 6.4 * s, y + 3.2 * s]], BLU);
      ell(x, y, 4.3 * s, 2.7 * s, (a, b, l, px, py) => pick(BLU, l * 0.75 + 0.18 + (b > y + 0.6 * s ? 0.24 : 0) + (Math.sin(a * 3.4) * Math.sin(b * 3.4) > 0.5 ? 0.1 : 0), px, py));
      dot(x + 2 * s, y - 0.6, BK, 0.65 * s); dot(x + 1.8 * s, y - 0.9, W, 0.3);
      line(x + 0.6 * s, y - 1.6 * s, x + 0.2 * s, y + 1.4 * s, BLU[4], 0.22);
    });
    if (u >= 0) {
      const s = u > 0.8 ? 0.65 : 1;
      fish(11 + u * u * (hx - 15), 53 - u * u * (8 - bob) + Math.sin(f) * 0.8, s);
    } else if (f > 34) fish(11, 53 + Math.sin(ph * 4), Math.min(1, (f - 34) / 6 + 0.4));
    if (suck) {
      for (let k = 0; k < 3; k++) {
        const x = hx - 13 - ((k * 5 - f * 2 + 600) % 14);
        if (x > 4.4) for (let n = 0; n < 4; n++) glint(x + n * 0.55, 41 + k * 3 + Math.sin(n + k) * 0.3, n < 2 ? BLU[9] : BLU[12], 2);
      }
    }
    for (let k = 0; k < 3; k++) {
      const q = (t * 2 + k / 3) % 1;
      const x = 14 + k * 4 + Math.sin(q * 8 + k), y = 30 - q * 18, r = 1 + (k % 2) * 0.4;
      for (let n = 0; n < 10; n++) glint(x + Math.cos(n * TAU / 10) * r, y + Math.sin(n * TAU / 10) * r, n > 4 && n < 8 ? BLU[13] : BLU[9], 1);
      glint(x - r * 0.35, y - r * 0.35, W, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return matamata_turtle_hi;
},
function(){
const barong_hi = (() => {
  // 聖獣バロン　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const TUFT = [[14, 34], [56, 34], [12, 44], [58, 44], [16, 53], [54, 53], [23, 58], [47, 58], [35, 59]];
  const gild = (u, v) => metal(u, v) + (Math.sin(u * 2.6) * Math.sin(v * 2.6) > 0.55 ? -0.22 : 0);
  const tuftL = TUFT.map((q, k) => bake(() => {
    ell(q[0], q[1], 8, 7, WHT, fur);
    seg(q[0], q[1] + 3, q[0] + (q[0] - 35) * 0.12, q[1] + 8.4, 4, 0.6, WHT, fur);
    for (let n = 0; n < 16; n++) {
      const x = q[0] - 6 + h2(n, k) * 12, y = q[1] - 4 + h2(k, n + 4) * 8;
      const bend = (x - q[0]) * 0.18;
      path([[x, y], [x + bend * 0.5, y + 2], [x + bend, y + 3.6]], 0.3, 0.2, WHT[x < q[0] ? (n % 2 ? 15 : 12) : (n % 2 ? 5 : 8)]);
    }
  }));
  const earL = [-1, 1].map(s => bake(() => {
        const x = 35 + s * 22;
        poly([[x - s * 6, 20], [x + s * 6.4, 13.6], [x + s * 4, 22], [x + s * 8.4, 25], [x + s * 2, 28], [x + s * 3, 35.4], [x - s * 6, 31]], GOLD, gild);
        path([[x - s * 3, 22], [x + s * 3.6, 18]], 0.5, 0.25, GOLD[13]);
        path([[x - s * 3, 28], [x + s * 2, 31.6]], 0.5, 0.25, GOLD[4]);
        ell(x, 24, 3.1, 3.1, RED); dot(x - 1, 23, RED[14], 0.65);
  }));
  const crownL = bake(() => {
      for (let k = -3; k <= 3; k++) {
        const x = 35 + k * 6.5, y = 5.8 + Math.abs(k) * 2.6;
        part(() => {
          poly([[x - 4.2, 22], [x - 3, y + 5], [x, y - 0.4], [x + 3, y + 5], [x + 4.2, 22]], (u, v, l, px, py) =>
            pick(GOLD, (u < x ? 0.72 : 0.44) + gild(u, v), px, py));
          line(x, y + 0.6, x, y + 3.6, GOLD[14], 0.3);
          ell(x, y + 6.2, 1.7, 2.1, k % 2 ? TEAL : RED); dot(x - 0.6, y + 5.4, W, 0.4);
          dot(x, y + 0.4, GOLD[14], 0.75);
        });
      }
      poly([[16.6, 25.4], [21, 16.6], [49, 16.6], [53.4, 25.4]], (u, v, l, x, y) => pick(GOLD, 0.78 - (v - 17) * 0.05 + gild(u, v) - (u - 17) * 0.004, x, y));
      rect(19, 22, 33, 1.8, RED, cloth);
      for (let x = 20; x < 52; x += 3) dot(x, 23, GOLD[12], 0.55);
  });
  const lacquer = (u, v, l, x, y) => pick(RED, l * 0.72 + 0.08 + soft(u, v), x, y);
  const faceL = bake(() => {
      ell(35, 34, 17.2, 13.7, lacquer);
      box(22, 40, 27, 5, RED.slice(2, 11), null, 2);
      for (const s of [-1, 1]) {
        path([[35 + s * 5, 40], [35 + s * 11, 39], [35 + s * 14.6, 34.6]], 0.8, 0.35, GOLD);
        path([[35 + s * 11, 39], [35 + s * 13.6, 40.4], [35 + s * 15.4, 38.6]], 0.55, 0.3, GOLD);
        dot(35 + s * 13, 36.6, CRM[14], 0.65);
      }
  });
  const jawL = bake(() => {
      poly([[20, 46], [25, 49], [46, 49], [51, 46], [49, 53], [42, 56.4], [28, 56.4], [21, 53]], (u, v, l, x, y) =>
        pick(RED, 0.64 - (v - 49) * 0.045 - (u - 20) * 0.006 + soft(u, v), x, y));
      for (let k = 27; k <= 43; k += 4) box(k, 48, 3, 2.4, CRM, soft, 0.6);
      for (const x of [23, 46]) poly([[x - 1, 49.6], [x + 3, 49.6], [x + 1, 42.6]], CRM);
      box(26.4, 53.6, 18, 1.6, GOLD, metal, 0.4);
      for (let k = 29; k <= 41; k += 4) dot(k, 54, RED[9], 0.55);
  });
  const teethL = bake(() => {
      for (let k = 23; k <= 45; k += 4) box(k, 43.6, 3, 3.6, CRM, soft, 0.8);
      for (const x of [24, 45]) poly([[x - 2, 44], [x + 3, 44], [x + 0.5, 51.4]], CRM);
      box(20, 41.6, 31, 2.6, GOLD, metal, 0.8);
  });
  const noseL = bake(() => { ell(35, 37.5, 7.2, 4.7, lacquer); ell(33, 35.6, 2.2, 1.2, RED[12]); line(29.6, 34.4, 40.4, 34.4, GOLD[9], 0.35); 
  });
  const eyeL = [-1, 1].map(s => bake(() => {
    const x = 35 + s * 8.5;
    ell(x, 30, 6.5, 6, GOLD); ell(x, 30, 5.4, 4.9, WHT);
  }));
  const browL = [-1, 1].map(s => bake(() => {
      const x = 35 + s * 8.5;
      path([[x - s * 6, 22.8], [x, 23.8], [x + s * 7.4, 21.2]], 1.4, 0.8, GOLD);
      path([[x - s * 4.6, 22.2], [x, 22.6], [x + s * 5, 20.8]], 0.3, 0.25, GOLD[14]);
      line(x - 4.4, 25.2, x + 4.4, 25.2, BK, 0.45);
  }));
  function scene(f, t, ph) {
    const clack = [0, 1, 3, 5, 5, 3, 0, 0][f % 8] * (f % 24 < 16 ? 1 : 0);
    const sw = Math.sin(ph * 2) * 1.5;
    TUFT.forEach((q, k) => {
      const d = Math.sin(ph * 2 + k) * 1.2;
      part(() => { xf(d * 0.07, q[0], q[1] - 4); stamp(tuftL[k]); xf(); });
    });
    for (const s of [-1, 1]) {
      part(() => {
        const x = 35 + s * 22;
        put(earL[s < 0 ? 0 : 1], 0, 0, 0);
        line(x, 35, x + sw * 0.5, 37, GOLD[4]);
        ell(x + sw * 0.5, 39, 2.3, 3, GOLD, metal);
      });
    }
    put(crownL);
    put(faceL);
    rect(22, 44, 27, 5 + clack, DRK);
    ell(35.5, 48 + clack, 6.8, 2.6, PNK);
    line(35.5, 46.6 + clack, 35.5, 48.6 + clack, PNK[3], 0.25);
    put(jawL, 0, clack);
    put(teethL);
    put(noseL);
    for (const x of [32, 38]) { ell(x, 38.4, 1.7, 1.5, DRK); }
    for (const s of [-1, 1]) {
      const x = 35 + s * 8.5;
      put(eyeL[s < 0 ? 0 : 1]);
      const ex = x - s * 0.5 + sw * 0.6;
      ell(ex, 30.5, 2.9, 2.9, BK); ell(ex, 30.5, 2, 2, ORG, soft); ell(ex, 30.5, 1, 1.2, BK); dot(ex - 0.9, 29.3, W, 0.7);
      put(browL[s < 0 ? 0 : 1], 0, 0, 0);
    }
    part(() => {
      for (const m of [[35, 20], [24, 20.5], [46, 20.5]]) {
        part(() => {
          ell(m[0], m[1], 3.2, 3.2, GOLD);
          ell(m[0], m[1], 2.2, 2.2, (u, v, l, x, y) => pick(BLU, 0.72 - (v - m[1]) * 0.14 + (Math.abs(u - m[0] + v - m[1] + 0.6 - Math.sin(ph * 3)) < 0.5 ? 0.3 : 0), x, y));
        });
      }
    });
    const which = (f >> 3) % 6;
    const sp = [[35, 19], [23, 20], [46, 20], [13, 23], [57, 23], [35, 12]][which];
    sparkle(sp[0], sp[1], [1, 2, 3, 4, 4, 3, 2, 1][f % 8], GOLD[10], W);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return barong_hi;
},
function(){
const fur_anorak_hi = (() => {
  // 毛皮縁のアノラック　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const parka = (u, v, l, x, y) => pick(RED, l * 0.66 + 0.16 + cloth(u, v) * 0.8, x, y);
  function sleeve(s) {
    part(() => {
      seg(35 + s * 14, 33, 35 + s * 22, 51, 6.6, 5.5, s < 0 ? (u, v, l, x, y) => parka(u, v, l + 0.1, x, y) : parka);
      path([[35 + s * 15, 37], [35 + s * 17.4, 42], [35 + s * 20, 50]], 0.35, 0.35, RED[s < 0 ? 11 : 5]);
      line(35 + s * 16, 43, 35 + s * 20.6, 41.4, RED[3], 0.35);
    });
    part(() => {
      seg(35 + s * 21.5, 48, 35 + s * 23.5, 52, 5.7, 5.7, (u, v, l, x, y) => pick(WHT, l * 0.6 + 0.34, x, y));
      for (let k = -5; k <= 5; k += 2.2) {
        const cx = 35 + s * 22.5 + k * 0.9, cy = 50 - s * k * 0.45;
        dot(cx, cy, BLU[5], 0.9); dot(cx - s * 0.8, cy - 1.8, RED[7], 0.5); dot(cx + s * 0.8, cy + 1.8, RED[7], 0.5);
      }
    });
    part(() => { ell(35 + s * 23, 56.4, 4.1, 3.7, WOOD, fur); ell(35 + s * 20, 55.4, 1.6, 2, WOOD, fur); });
  }
  const bodyL = bake(() => {
    sleeve(-1); sleeve(1);
    part(() => {
      poly([[22, 29], [48, 29], [52, 42], [53.4, 63.4], [16.6, 63.4], [18, 42]], (u, v, l, x, y) => {
        let q = 0.72 - (u - 18) / 35 * 0.34 + cloth(u, v) * 0.8;
        q += Math.sin((u - 35) * (0.55 - (v - 30) * 0.004)) * 0.07 * Math.min(1, (v - 30) / 16);
        return pick(RED, q, x, y);
      });
    });
    box(17, 51.6, 37, 9, WHT, cloth, 0.3);
    rect(17, 52.2, 37, 0.9, BLU[5]); rect(17, 59, 37, 0.9, BLU[5]);
    for (let x = 20; x < 53; x += 6) {
      poly([[x, 53.4], [x + 2.6, 56], [x, 58.6], [x - 2.6, 56]], BLU[7]);
      poly([[x, 54.6], [x + 1.4, 56], [x, 57.4], [x - 1.4, 56]], RED[8]);
      dot(x, 56, GOLD[12], 0.55);
      dot(x + 3, 54, BLU[9], 0.45); dot(x + 3, 58, BLU[9], 0.45);
    }
    for (let x = 18; x < 53; x += 2) dot(x, 61.2, RED[4], 0.45);
    box(33.8, 34, 2.4, 29.4, RED.slice(0, 8), null, 0.4);
    for (let y = 37; y < 51; y += 4.4) { ell(35, y, 0.9, 1.4, CRM); dot(34.7, y - 0.4, W, 0.3); }
    for (const x of [23, 40]) {
      rect(x, 43, 8, 1.6, RED[2]); box(x, 44.6, 8, 1.4, WHT, null, 0.3);
      for (let k = x + 0.8; k < x + 8; k += 1.8) dot(k, 45, BLU[7], 0.4);
    }
    part(() => ell(35, 21, 18.2, 16.2, parka));
    path([[20, 17], [23, 9.6], [30, 6.4]], 0.4, 0.4, RED[12]);
    for (let a = -2.7; a < -0.4; a += 0.16) dot(35 + Math.cos(a) * 16.4, 21 + Math.sin(a) * 14.4, CRM[14], 0.4);
  });
  function scene(f, t, ph) {
    put(bodyL, 0, 0, 0);
    part(() => {
      for (let k = 0; k < 20; k++) {
        const a = k / 20 * TAU, x = 35 + Math.cos(a) * 14, y = 23.5 + Math.sin(a) * 13;
        const w = Math.sin(ph * 2 + k * 1.3);
        const low = y > 22;
        ell(x, y, 3.9, 3.7, low ? CRM.slice(0, 13) : CRM, fur);
        seg(x, y, x + Math.cos(a) * 3.2 + w * 1.1, y + Math.sin(a) * 3.2, 2, 0.35, low ? CRM.slice(0, 13) : CRM, fur);
        for (let n = -1; n <= 1; n++) {
          const b = a + n * 0.26;
          line(x + Math.cos(b) * 1.2, y + Math.sin(b) * 1.2, x + Math.cos(b) * 4.6 + w * 0.8, y + Math.sin(b) * 4.6, CRM[low ? (n ? 5 : 9) : (n ? 8 : 14)], 0.24);
        }
      }
    });
    part(() => ell(35, 23, 10.6, 10.6, DRK));
    ell(35, 25.4, 8.2, 7.2, (u, v, l, x, y) => pick(RED, 0.04 + Math.max(0, v - 28) * 0.045 + cloth(u, v), x, y));
    ell(35, 23.6, 7, 6, DRK[1]);
    for (let n = 0; n < 40; n++) {
      const a = n / 40 * TAU + 0.05, r = 10.4;
      line(35 + Math.cos(a) * r, 23 + Math.sin(a) * r, 35 + Math.cos(a) * (r - 1.2 - h2(n, 3)), 23 + Math.sin(a) * (r - 1.2 - h2(n, 3)), CRM[n % 3 ? 6 : 9], 0.24);
    }
    for (const s of [-1, 1]) {
      const x = 35 + s * 4, d = Math.sin(ph * 2) * 1.4;
      path([[x, 36], [x + d * 0.35, 40.6], [x + d, 45]], 0.55, 0.55, CRM[12]);
      part(() => { ell(x + d, 47.2, 2.6, 2.6, WHT, fur); });
    }
    const xs = [8, 13, 60, 56, 10, 61, 20, 50, 8, 58];
    for (let k = 0; k < xs.length; k++) {
      const u = (t + k * 0.137) % 1;
      const x = xs[k] + Math.sin(u * 9 + k) * 2, y = 7 + u * 54;
      if (k % 3 === 0) {
        sparkle(x, y, 2, BLU[10], W);
        for (const i of [-1, 1]) for (const j of [-1, 1]) glint(x + i * 1.1, y + j * 1.1, BLU[12], 1);
      } else { glint(x, y, BLU[11], 3); glint(x - 0.2, y - 0.2, W, 2); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return fur_anorak_hi;
},
function(){
const khao_man_gai_hi = (() => {
  // カオマンガイ　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const sauce = R("140608 3a1410 6a2c18 9c4c20 d08a48 ffd8a0");
  const plate = bake(() => {
    part(() => ell(35, 48, 30.2, 14.6, WHT));
    ell(35, 47, 26.4, 11.8, WHT[6]);
    ell(35, 46.6, 25.4, 10.8, (u, v, l, x, y) => pick(WHT, 0.9 - (35 - u) * 0.002 - (46 - v) * 0.02 + soft(u, v) * 0.4, x, y));
    shape(5, 33, 65, 63, (u, v) => {
      const r = Math.hypot((u - 35) / 28.2, (v - 48) / 13);
      return r > 0.985 && r < 1.02 && v > 44 ? BLU[8] : 0;
    }, true);
    part(() => {
      ell(24, 40, 15.2, 12, (u, v, l, x, y) => pick(CRM, l * 0.45 + 0.5, x, y));
      shape(10, 40.5, 39, 46.6, (u, v, x, y) => pick(CRM, 0.74 - (u - 10) * 0.006, x, y), true);
      for (let k = 0; k < 130; k++) {
        const a = k * 2.4, r = Math.sqrt((k + 0.5) / 130) * 0.93;
        const x = 24 + Math.cos(a) * r * 14.6, y = 40 + Math.sin(a) * r * 10.6;
        const g = h2(k, 2) * 2 - 1;
        const lv = 0.82 - (x - 24) * 0.012 - (y - 40) * 0.022;
        line(x - 0.6, y - g * 0.35, x + 0.6, y + g * 0.35, pick(CRM, lv + 0.2, k, 0), 0.45);
        line(x - 0.5, y + 0.8 - g * 0.3, x + 0.6, y + 0.8 + g * 0.3, pick(CRM, lv - 0.28, k, 1), 0.22);
      }
    });
    for (let k = 0; k < 4; k++) {
      const x = 13 + k * 7.5, y = 51 + Math.sin(k / 3 * Math.PI) * 3;
      part(() => {
        ell(x, y, 5.3, 4.7, GRN, (u, v) => (vn(u * 2.2, v * 2.2) - 0.5) * 0.24);
        ell(x, y - 0.2, 4.2, 3.6, GRN[13]);
        ell(x, y - 0.2, 3.7, 3.1, (u, v, l, px, py) => pick(CRM, l * 0.3 + 0.66, px, py));
        ell(x, y - 0.2, 2.3, 1.9, GRN[14]);
        for (let n = 0; n < 6; n++) {
          const a = n * TAU / 6 + k;
          ell(x + Math.cos(a) * 1.5, y - 0.2 + Math.sin(a) * 1.2, 0.55, 0.4, CRM[8]);
        }
      });
    }
    for (let k = 0; k < 5; k++) {
      const x = 33 + k * 5.6, y = 38 + k * 1.5;
      part(() => {
        poly([[x - 2, y - 8], [x + 4, y - 7], [x + 7.4, y + 7], [x + 2, y + 11.4], [x - 3, y + 9]], (u, v, l, px, py) => {
          const grain = Math.sin((u - x) * 2.4 - (v - y) * 0.7 + vn(u * 0.6, v * 0.6) * 3);
          return pick(CRM, (u < x + 1 ? 0.84 : 0.66) + (grain > 0.6 ? -0.14 : 0.05), px, py);
        });
        poly([[x - 3.2, y - 6], [x - 1, y - 9.4], [x + 4, y - 8.4], [x + 5.4, y - 4], [x + 2, y - 6]], (u, v, l, px, py) =>
          pick(ORG, 0.92 - (v - y + 9) * 0.04 + (vn(u * 2, v * 2) > 0.68 ? -0.2 : 0.02), px, py));
        line(x - 1.4, y - 6, x + 2, y + 9, CRM[15], 0.25);
      });
    }
  });
  function scene(f, t, ph) {
    put(plate, 0, 0, 0);
    const run = Math.sin(ph) * 1.5 + 1.5;
    part(() => {
      path([[34, 37], [42, 38], [51, 42]], 2.1, 1.9, sauce);
      seg(38, 39, 39, 43 + run, 1.4, 1.3, sauce);
      seg(47, 41, 48, 47 + run, 1.4, 1.5, sauce);
      for (let k = 0; k < 14; k++) {
        const x = 34 + k * 1.2, y = 37 + k * k * 0.024 + (h2(k, 5) - 0.5) * 2;
        dot(x, y, k % 3 ? GOLD[9] : RED[9], 0.42);
      }
    });
    path([[35, 36], [41, 36.6], [46, 38]], 0.3, 0.3, sauce[13]);
    dot(38.6, 42 + run, sauce[14], 0.45); dot(47.4, 46 + run, sauce[14], 0.45);
    part(() => {
      seg(50, 17, 62.4, 6.8, 1.6, 1.4, STL, metal);
      ell(46, 20, 7.6, 5.1, STL, metal);
      ell(46, 19.2, 5.8, 3, STL[5]);
      ell(46, 19.5, 5, 2.4, sauce, soft);
      dot(44, 18.8, sauce[14], 0.6);
    });
    const dy = (f % 12) / 12;
    line(41.2, 22.4, 41.1, 23.4 + Math.min(dy * 5, 2.4), sauce[6], 0.55);
    part(() => { ell(41, 25 + dy * dy * 9, 1.4, 2.2, sauce); dot(40.6, 24.2 + dy * dy * 9, sauce[15], 0.45); });
    part(() => {
      for (const q of [[31, 31.6, 2, 1.4], [33, 30, 1.6, 1.8], [30, 33.4, 1.7, 1.2], [33.6, 33, 1.8, 1.3]]) {
        part(() => { ell(q[0], q[1], q[2], q[3], GRN, stone); line(q[0] - 1, q[1] + 0.4, q[0] + 1, q[1] - 0.6, GRN[12], 0.22); });
      }
      line(32, 33, 33, 36, GRN[7], 0.35);
    });
    ell(56.6, 50.6, 1.6, 0.9, RED); ell(59.4, 46.6, 1, 0.8, RED); dot(55, 53, GRN[10], 0.6);
    steam(14, 27, 17, t * 2, 0);
    steam(26, 23, 18, t * 2 + 0.45, 2);
    steam(60, 33, 14, t * 2 + 0.7, 4);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return khao_man_gai_hi;
},
function(){
const ekiben_vendor_hi = (() => {
  // 駅弁の立ち売り　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const happi = (u, v, l, x, y) => pick(BLU, l * 0.5 + 0.14 + cloth(u, v) * 0.8, x, y);
  const hak = (u, v, l, x, y) => pick(SKN, l * 0.55 + 0.34, x, y);
  const lid = (u, v, l, x, y) => pick(CRM, l * 0.7 + 0.18 + wood(u, v * 0.6) * 0.5, x, y);
  function scene(f, t, ph) {
    const bob = Math.sin(ph * 4) * 0.8;
    const up = Math.sin(ph * 2) * 2;
    for (const x of [23, 33]) {
      part(() => box(x, 53, 7, 8.6, BLU.slice(0, 7), cloth, 0.6));
      part(() => { ell(x + 3, 61.6, 5.1, 2.7, WOOD); line(x + 0.6, 61, x + 5.4, 61, WOOD[3]); });
    }
    part(() => {
      poly([[20, 30 + bob], [39, 30 + bob], [44.4, 55.4], [14.6, 55.4]], (u, v, l, x, y) =>
        pick(BLU, 0.52 - (u - 15) * 0.008 - (v - 30) * 0.004 + cloth(u, v) * 0.8 + Math.sin(u * 0.9) * 0.04, x, y));
      poly([[25, 30 + bob], [34, 30 + bob], [29.5, 40 + bob]], WHT);
      box(25, 30 + bob, 2.2, 25, WHT, cloth, 0.3); box(33, 30 + bob, 2.2, 25, WHT, cloth, 0.3);
      for (let y = 36; y < 54; y += 4) { dot(25.5, y, RED[8], 0.5); dot(33.5, y, RED[8], 0.5); }
    });
    part(() => seg(21, 33 + bob, 12, 43 + bob, 4.5, 3.9, happi));
    part(() => seg(39, 34 + bob, 52, 30 + up, 4.7, 3.9, happi));
    part(() => seg(52, 30 + up, 53, 23 + up, 2.9, 2.6, hak));
    part(() => {
      box(46, 11 + up, 17, 10, lid);
      box(51.6, 11 + up, 5, 10, RED.slice(3, 12), cloth, 0.3);
      rect(46.4, 14.4 + up, 16.2, 1.6, RED[9]);
      line(54, 11 + up, 54, 20 + up, GOLD[11], 0.3);
      line(46, 15.2 + up, 62, 15.2 + up, GOLD[11], 0.3);
    });
    part(() => { ell(53, 22.2 + up, 3.7, 2.9, hak); for (let k = -1; k <= 1; k++) line(53 + k * 1.8, 20.6 + up, 53 + k * 1.8, 22.4 + up, SKN[5], 0.22); });
    part(() => ell(29, 20 + bob, 12.1, 11.1, hak));
    for (const x of [17.4, 39.4]) part(() => box(x, 18 + bob, 2.8, 7, WOOD.slice(0, 8), woodV, 1));
    part(() => {
      ell(29, 12.5 + bob, 12.6, 8.1, (u, v, l, x, y) => pick(BLU, l * 0.66 + 0.1 + soft(u, v), x, y));
      box(16, 13 + bob, 27, 4.2, BLU.slice(0, 9), cloth, 1);
      rect(17, 13.4 + bob, 25, 1.2, GOLD, metal);
    });
    part(() => { ell(29, 17.6 + bob, 14.1, 2.7, DRK); line(20, 17 + bob, 32, 16.6 + bob, DRK[14], 0.3); });
    part(() => { ell(29, 10.4 + bob, 2.6, 2.6, GOLD); dot(29, 10.4 + bob, RED[8], 0.9); });
    const blink = f % 24 === 20 || f % 24 === 21;
    for (const x of [23, 33]) {
      if (blink) line(x, 23.4 + bob, x + 2, 23.4 + bob, BK, 0.4);
      else { ell(x + 1, 22.6 + bob, 1.6, 2.4, BK); dot(x + 0.5, 21.6 + bob, W, 0.65); dot(x + 1.6, 23.8 + bob, WOOD[8], 0.45); }
      line(x - 0.4, 19.4 + bob, x + 2.4, 19 + bob, WOOD[3], 0.35);
    }
    ell(21.6, 26 + bob, 2, 1.2, PNK[9]); ell(37, 26 + bob, 2, 1.2, PNK[9]);
    dot(28.6, 24.6 + bob, SKN[5], 0.55);
    const shout = f % 12 < 7;
    if (shout) { ell(29.5, 27.8 + bob, 3, 2.6, RED[3]); ell(29.5, 29 + bob, 1.9, 1.1, PNK[8]); rect(28, 26.2 + bob, 4, 0.9, W); }
    else path([[27.6, 26.8 + bob], [29.5, 27.8 + bob], [31.4, 26.8 + bob]], 0.35, 0.35, RED[3]);
    for (const q of [[22, 15], [36, 44]]) {
      path([[q[0], 30 + bob], [q[1], 42 + bob]], 0.8, 0.8, RED);
    }
    const stack = (x, y, ramp, band) => part(() => {
      box(x, y, 12, 5, ramp, cloth, 0.6);
      box(x + 4.8, y, 2.4, 5, band, null, 0.2);
      line(x + 0.4, y + 2.4, x + 11, y + 2.4, band[9], 0.24);
    });
    stack(17, 37 + bob, CRM, GRN); stack(31, 37 + bob, CRM, RED);
    stack(17, 41 + bob, RED, GOLD); stack(31, 41 + bob, WOOD.slice(5, 16), BLU);
    part(() => {
      box(11, 45 + bob, 38, 11.4, WOOD, wood);
      line(12, 50.5 + bob, 47, 50.5 + bob, WOOD[2], 0.3);
      for (const x of [14, 44]) { box(x, 46 + bob, 2.2, 9, GOLD.slice(0, 11), metal, 0.3); dot(x + 0.6, 47.4 + bob, GOLD[14], 0.45); dot(x + 0.6, 53 + bob, GOLD[14], 0.45); }
      ell(30, 50.5 + bob, 5.2, 4.2, WHT); ell(30, 50.5 + bob, 2.2, 2, RED);
    });
    for (const x of [13, 46]) part(() => { ell(x, 45 + bob, 3.1, 2.7, hak); line(x - 0.8, 45 + bob, x - 0.8, 47 + bob, SKN[5], 0.22); line(x + 0.8, 45 + bob, x + 0.8, 47 + bob, SKN[5], 0.22); });
    if (shout) {
      const d = f % 12 < 3 ? 0 : 2;
      for (const s of [[14, 22, -1, -0.7], [13, 27, -1, 0], [15, 32, -1, 0.6]]) {
        for (let k = d; k < d + 6; k += 0.45) glint(s[0] + s[2] * k, s[1] + s[3] * k, k > d + 4 ? ORG[12] : ORG[9], k > d + 1.5 ? 3 : 2);
      }
    }
    if (f % 24 < 12) sparkle(61.4, 8.6 + up, f % 6 < 3 ? 2 : 1.2, GOLD[11], GOLD[14]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return ekiben_vendor_hi;
},
function(){
const magdeburg_hemispheres_hi = (() => {
  // マグデブルクの半球　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const brass = R("2c1606 5c3408 8a5412 cf8d1e ffcb3d ffe68a fffbe0");
  const stand = bake(() => {
    poly([[22, 61], [48, 61], [51.4, 64.2], [18.6, 64.2]], (u, v, l, x, y) => pick(WOOD, (v < 62 ? 0.66 : 0.34) + wood(u, v), x, y));
  });
  function scene(f, t, ph) {
    const tug = Math.max(0, Math.sin(ph * 2));
    const sh = tug > 0.6 ? (f % 2 ? 0.5 : -0.5) : 0;
    const pull = tug * 2;
    const cy = 34 + sh;
    for (const s of [-1, 1]) {
      const rx = 35 + s * (13.5 + pull * 0.5);
      const hx = 35 + s * (25 + pull);
      part(() => { shape(rx - 3.8, cy - 5, rx + 3.8, cy + 5, (u, v, x, y) => {
        const nx = (u - rx) / 3.8, ny = (v - cy) / 5, d = Math.hypot(nx, ny);
        if (d > 1 || Math.hypot((u - rx) / 1.5, (v - cy) / 2.5) < 1) return 0;
        return pick(brass, 0.55 - (nx + ny) * 0.3 + (d > 0.72 && d < 0.86 ? 0.2 : 0), x, y);
      }); });
      part(() => {
        for (let k = 0; k < 2; k++) {
          const y1 = (k ? cy + 9 : cy - 9) * (tug * 0.25) + cy * (1 - tug * 0.25);
          seg(rx + s * 3, cy, hx, y1, 1.35, 1.35, (u, v, l, x, y) => pick(CRM, l * 0.55 + 0.2 + (Math.sin((u * s + (v - cy) * (k ? 1 : -1)) * 3.4) > 0.2 ? 0.16 : -0.14), x, y));
        }
        ell(rx + s * 3, cy, 1.8, 2, CRM.slice(0, 12), fur);
      });
      part(() => {
        seg(hx + s * 0.5, cy - 11, hx + s * 0.5, cy + 11, 2.7, 2.7, WOOD, woodV);
        for (const d of [-3.6, 3.4]) box(hx - 2.2, cy + d - 1, 5.4, 2.2, brass, metal, 0.4);
        ell(hx + s * 0.5, cy - 11.4, 1.8, 1.2, brass); ell(hx + s * 0.5, cy + 11.4, 1.8, 1.2, brass);
      });
    }
    part(() => ell(35, cy, 12.1, 16.1, (u, v, l, x, y) => {
      const nx = (u - 35) / 12.1, ny = (v - cy) / 16.1;
      let q = l * 0.78 + 0.02 + (vn(u * 0.3, v * 2.6) - 0.5) * 0.1;
      if (Math.abs(nx + 0.55 + ny * ny * 0.3) < 0.07) q += 0.18;
      if (Math.abs(nx - 0.66 + ny * ny * 0.25) < 0.05) q += 0.22;
      return pick(brass, q, x, y);
    }));
    box(33.8, cy - 16, 2.4, 32.6, brass[2], null, 0.3);
    for (const x of [31, 36.6]) box(x, cy - 15.2, 3, 31, brass.slice(3, 14), metal, 0.8);
    for (let k = -2; k <= 2; k++) {
      for (const x of [32, 37.6]) { ell(x, cy + k * 6, 1, 1, brass, null); dot(x - 0.3, cy + k * 6 - 0.3, brass[15], 0.4); }
    }
    ell(27.6, cy - 7, 1.8, 3.8, brass[13]); ell(27.2, cy - 8, 0.9, 2, W); dot(28, cy - 1.6, brass[14], 0.8);
    part(() => {
      box(33, cy + 16, 5, 7.6, brass, metal, 0.4);
      box(31, cy + 23, 9, 3, brass, metal, 1);
      line(32, cy + 19, 38, cy + 19, brass[2], 0.3);
    });
    const gl = f % 24 < 12 ? f % 12 : -1;
    if (gl >= 0) sparkle(27 + gl * 1.4, cy + 8 - gl, gl < 3 || gl > 8 ? 1.2 : 2.4, brass[12], W);
    put(stand);
    if (tug > 0.2) {
      for (const s of [-1, 1]) {
        const x = 35 + s * (23 + pull), y = 14;
        part(() => poly([[x - s * 2, y - 1], [x + s * 2, y - 1], [x + s * 2, y - 3.8], [x + s * 6, y + 0.3], [x + s * 2, y + 4.4], [x + s * 2, y + 1.6], [x - s * 2, y + 1.6]], RED));
      }
    }
    if (tug > 0.7) {
      for (const d of [-1, 1]) {
        const y = cy + d * 21;
        line(30, y, 28, y + d * 3, brass[10], 0.45); line(40, y, 42, y + d * 3, brass[10], 0.45);
      }
      sparkle(35, cy - 23, 2 + (f % 2), brass[11], brass[15]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return magdeburg_hemispheres_hi;
},
function(){
const portable_oxygen_cart_hi = (() => {
  // 携帯酸素ボンベの台車　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const tank = (u, v, l, x, y) => {
    const nx = (u - 30) / 9.6;
    let q = l * 0.72 + 0.1 + soft(u, v) * 0.6;
    if (Math.abs(nx + 0.48) < 0.07) q += 0.22;
    return pick(GRN, q, x, y);
  };
  const cart = bake(() => {
    part(() => {
      seg(15, 10, 22, 55, 1.9, 1.9, STL, metal);
      seg(31, 10, 36, 55, 1.9, 1.9, STL, metal);
      seg(15, 10, 31, 10, 2.5, 2.5, DRK, stone);
      for (let x = 18; x < 29; x += 2) line(x, 8.4, x, 11.4, DRK[3]);
    });
    part(() => { seg(19, 34, 34, 34, 1.4, 1.4, STL); seg(21, 55, 40, 57, 2.1, 2.1, STL, metal); });
    part(() => {
      ell(30, 25, 9.6, 7.2, tank);
      shape(20.5, 25, 39.5, 56, (u, v, x, y) => {
        const nx = (u - 30) / 9.6;
        return tank(u, v, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), x, y);
      });
    });
    const curved = (ramp, base) => (u, v, l, x, y) => {
      const nx = (u - 30) / 9.6;
      return pick(ramp, base + 0.3 - Math.abs(nx + 0.35) * 0.32, x, y);
    };
    rect(20.8, 33, 18.6, 11.4, curved(WHT, 0.66));
    ell(28, 38.6, 4.1, 4.1, BLU);
    ell(28, 38.6, 2.2, 2.3, WHT[15]);
    ell(28, 38.6, 1.1, 1.2, BLU[5]);
    for (const y of [36, 38.6, 41]) line(34, y, 37.6 - (y === 41 ? 1.4 : 0), y, STL[5], 0.35);
    part(() => { box(21, 47, 19, 3.2, STL.slice(0, 10), metal, 0.5); box(27, 46.6, 5, 4, STL, metal, 0.6); });
    part(() => {
      cyl(27, 14, 7, 5.4, STL, metal);
      box(25, 11, 11, 5.2, STL, metal);
      for (let x = 26.4; x < 35; x += 1.6) line(x, 11.4, x, 14.4, STL[4], 0.22);
      ell(24.4, 13.4, 1.8, 2.6, GRN);
    });
    part(() => {
      ell(39, 14, 5.1, 5.1, STL, metal);
      ell(39, 14, 3.9, 3.9, WHT[14]);
      for (let k = -4; k <= 4; k++) {
        const a = k * 0.55;
        line(39 + Math.sin(a) * 2.7, 14 - Math.cos(a) * 2.7, 39 + Math.sin(a) * 3.5, 14 - Math.cos(a) * 3.5, k > 2 ? RED[8] : STL[4], 0.22);
      }
    });
    for (const x of [18, 40]) {
      part(() => {
        ell(x, 57, 7.2, 7.2, DRK, stone);
        for (let k = 0; k < 16; k++) {
          const a = k * TAU / 16;
          line(x + Math.cos(a) * 5.6, 57 + Math.sin(a) * 5.6, x + Math.cos(a) * 6.8, 57 + Math.sin(a) * 6.8, DRK[1], 0.24);
        }
        ell(x, 57, 4, 4, STL, metal);
        for (let k = 0; k < 5; k++) dot(x + Math.cos(k * TAU / 5) * 2.4, 57 + Math.sin(k * TAU / 5) * 2.4, STL[3], 0.7);
        ell(x, 57, 1.3, 1.3, STL);
      });
    }
  });
  function scene(f, t, ph) {
    const sw = Math.sin(ph * 2);
    put(cart, 0, 0, 0);
    const a = -0.6 + Math.sin(ph) * 0.8;
    line(39, 14, 39 + Math.sin(a) * 3.2, 14 - Math.cos(a) * 3.2, RED[7], 0.35); dot(39, 14, BK, 0.7);
    const tube = [[32, 16], [37, 19.6], [41, 26], [43, 34], [45, 40], [48.4, 44], [52, 45], [56, 43.6], [58, 40], [58.4, 35.6], [56, 31 + sw], [53, 28.4 + sw], [51, 27 + sw]];
    part(() => {
      path(tube, 1.05, 1.05, BLU.slice(4, 15));
    });
    part(() => {
      seg(46, 25 + sw, 57, 25 + sw, 1.6, 1.6, BLU.slice(6, 16));
      path([[46, 25 + sw], [44.4, 27.6 + sw], [45, 30.4 + sw], [50, 28 + sw]], 0.9, 0.9, BLU.slice(4, 15));
      path([[57, 25 + sw], [59.4, 28 + sw], [59, 31 + sw], [52, 28 + sw]], 0.9, 0.9, BLU.slice(4, 15));
      for (const x of [48.6, 53.6]) { box(x, 20.4 + sw, 2.2, 5.4, BLU.slice(7, 16), null, 1); dot(x + 0.6, 21 + sw, BLU[5], 0.45); }
    });
    for (let k = 0; k < 6; k++) {
      const u = (t * 3 + k / 6) % 1;
      const x = (k % 2 ? 54 : 49) + Math.sin(u * 6 + k) * 2 + (k % 2 ? u * 7 : -u * 4), y = 18 + sw - u * 13;
      if (u < 0.55) sparkle(x, y, 1.3, BLU[9], BLU[14]);
      else for (let n = 0; n < 8; n++) glint(x + Math.cos(n * TAU / 8) * 0.9, y + Math.sin(n * TAU / 8) * 0.9, n > 3 && n < 7 ? BLU[13] : BLU[9], 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return portable_oxygen_cart_hi;
},
function(){
const knee_joint_hi = (() => {
  // 膝関節　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = mk(), pool = [], post = [];
  let T = fb, depth = 0;

  // 色と階調（暗→明の16段）
  function C(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function R(s) {
    const a = s.split(" ").map(C), o = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (a.length - 1), k = Math.min(a.length - 2, f | 0), t = f - k, p = a[k], q = a[k + 1];
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) c |= Math.round(((p >>> b) & 255) * (1 - t) + ((q >>> b) & 255) * t) << b;
      o[i] = c >>> 0;
    }
    return o;
  }
  const RED = R("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc0a4");
  const GOLD = R("4a2408 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = R("2a1214 4a241c 7a3d24 a85c30 d08a48 f0bc78 ffdca8");
  const GRN = R("0a2428 143d2e 1f6b3a 3a9a44 6cc84a b4ec6a e8ffb0");
  const BLU = R("141844 1c2a5e 2c4fa0 3d82d6 6cbcf2 c2ecff ffffff");
  const PUR = R("180a30 2c1248 4e2378 7a3cae a866d8 dca6f6 f8e4ff");
  const STL = R("221e32 3a3c50 5e647c 8e96ac c0c8d8 e8eef6 ffffff");
  const CRM = R("7a5c58 b8977c e2c8a4 f6e6c4 fff8e6 ffffff");
  const WHT = R("7c7c9c aab0c8 d4dae8 f0f2f8 ffffff");
  const ORG = R("4c1408 8a2e10 c24c14 f07a1c ffa636 ffd070 fff0b8");
  const PNK = R("5c1640 9c2c5c d84c80 ff7ca4 ffaac4 ffd8e4 fff4f8");
  const SKN = R("6c3434 a85c48 e09470 fcc096 ffe0bc fff2dc");
  const TEAL = R("082a38 0f4c52 1a8480 35b8a8 90e8d0 e0fff0");
  const DRK = R("0a0610 140e1c 251728 3c2840 584058");
  const K = C("251728"), BK = C("140e1c"), W = C("ffffff");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const wood = (u, v) => Math.sin(v * 3.3 + vn(u * 0.22, v * 0.7) * 9) * 0.07 + (vn(u * 0.5, v * 3) - 0.5) * 0.14;
  const woodV = (u, v) => wood(v, u);
  const stone = (u, v) => (vn(u * 0.55, v * 0.55) - 0.5) * 0.3 + (vn(u * 1.9, v * 1.9) - 0.5) * 0.18;
  const cloth = (u, v) => ((Math.floor(u * 2.3) + Math.floor(v * 2.3)) & 1 ? 0.035 : -0.035) + (vn(u * 0.3, v * 0.18) - 0.5) * 0.14;
  const metal = (u, v) => (vn(u * 0.18, v * 2.6) - 0.5) * 0.12 + Math.max(0, Math.sin((u + v) * 0.42)) * 0.08;
  const fur = (u, v) => (vn(u * 1.7, v * 0.75) - 0.5) * 0.34;
  const soft = (u, v) => (vn(u * 0.6, v * 0.6) - 0.5) * 0.09;

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は70四方。範囲内の画素ごとに fn(u,v,x,y) の色を置く
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(0, Math.floor((a + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((e + 0.5) * Z));
    const ya = Math.max(0, Math.floor((b + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((f + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < x0 || u >= x1 || v < y0 || v >= y1) continue;
        const i = y * S + x;
        if (over && !d[i]) continue;
        const c = fn(u, v, x, y);
        if (!c) continue;
        d[i] = c;
        if (x < T.x0) T.x0 = x; if (x > T.x1) T.x1 = x; if (y < T.y0) T.y0 = y; if (y > T.y1) T.y1 = y;
      }
    }
  }
  function lit(nx, ny, nz) {
    const l = 0.1 + 0.86 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    return nz < 0.4 && nx + ny > 0.5 ? l + 0.14 : l;
  }
  // p は 単色 / 階調 / 関数(u,v,明るさ,x,y) のいずれか
  function paint(p, l, tex, u, v, x, y) {
    if (typeof p === "number") return p;
    if (typeof p === "function") return p(u, v, l, x, y);
    return pick(p, tex ? l + tex(u, v) : l, x, y);
  }
  function ell(cx, cy, rx, ry, p, tex, over) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(p, lit(nx, ny, Math.sqrt(1 - d)), tex, u, v, x, y);
    }, over);
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, p, tex, r) {
    const a = x0 - 0.5, b = y0 - 0.5, e = a + w, f = b + h, rr = r === undefined ? 0.9 : r;
    shape(a, b, e, f, (u, v, x, y) => {
      const qx = Math.max(a + rr - u, u - e + rr, 0), qy = Math.max(b + rr - v, v - f + rr, 0);
      if (qx * qx + qy * qy > rr * rr) return 0;
      let l = 0.68 - (v - b) / h * 0.18 - (u - a) / w * 0.12;
      if (v - b < 0.9 || u - a < 0.9) l += 0.22; else if (f - v < 1.2 || e - u < 1.2) l -= 0.26;
      return paint(p, l, tex, u, v, x, y);
    });
  }
  function rect(x0, y0, w, h, p, tex, over) {
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => paint(p, 0.6, tex, u, v, x, y), over);
  }
  function poly(pts, p, tex, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of pts) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? paint(p, 0.82 - 0.3 * (u - a) / (e - a || 1) - 0.3 * (v - b) / (f - b || 1), tex, u, v, x, y) : 0;
    }, over);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, p, tex) {
    const M = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t, d = (px * px + py * py) / (r * r);
      return d > 1 ? 0 : paint(p, lit(px / r, py / r, Math.sqrt(1 - d)), tex, u, v, x, y);
    });
  }
  function path(pts, r0, r1, p, tex) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, p, tex);
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, p, tex) {
    const cx = x0 - 0.5 + w / 2;
    shape(x0 - 0.5, y0 - 0.5, x0 - 0.5 + w, y0 - 0.5 + h, (u, v, x, y) => {
      const nx = (u - cx) / (w / 2);
      return paint(p, lit(nx * 0.95, -0.12, Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))), tex, u, v, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) { const r = w || 0.3; seg(x0, y0, x1, y1, r, r, c); }
  function dot(u, v, c, r) { const q = r || 0.5; ell(u, v, q, q, c); }
  function clear(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  function dim(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 18) << 16) | (((c >>> 8 & 255) * k * 0.9 + 6) << 8) | ((c & 255) * k + 12)) >>> 0; }
  // 層を重ねる。ink: 1=下地を暗くして内側の輪郭、0=輪郭なし
  function comp(src, dst, dx, dy, ink) {
    if (src.x1 < 0) return;
    const s = src.d, d = dst.d;
    for (let y = Math.max(0, src.y0 - 1); y <= Math.min(S - 1, src.y1 + 1); y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= S) continue;
      for (let x = Math.max(0, src.x0 - 1); x <= Math.min(S - 1, src.x1 + 1); x++) {
        const tx = x + dx;
        if (tx < 0 || tx >= S) continue;
        const i = y * S + x, j = ty * S + tx, c = s[i];
        if (c) {
          d[j] = c;
          if (tx < dst.x0) dst.x0 = tx; if (tx > dst.x1) dst.x1 = tx; if (ty < dst.y0) dst.y0 = ty; if (ty > dst.y1) dst.y1 = ty;
        } else if (ink && d[j] && (s[i - 1] || s[i + 1] || s[i - S] || s[i + S])) d[j] = dim(d[j], 0.34);
      }
    }
  }
  function part(fn, ink) {
    const base = T, top = pool[depth] || (pool[depth] = mk());
    depth++; clear(top); T = top; fn(); T = base; depth--;
    comp(top, base, 0, 0, ink === undefined ? 1 : ink);
  }
  function bake(fn) { const L = mk(), prev = T; T = L; fn(); T = prev; return L; }
  function put(L, dx, dy, ink) { comp(L, T, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), ink === undefined ? 1 : ink); }
  // 焼き込んだ層を現在の回転・移動で写す。off(v) は行ごとの横ずれ
  function stamp(L, off) {
    if (L.x1 < 0) return;
    const pad = off ? 4 : 0;
    shape(L.x0 / Z - 0.5 - pad, L.y0 / Z - 0.5, (L.x1 + 1) / Z - 0.5 + pad, (L.y1 + 1) / Z - 0.5, (u, v) => {
      const x = Math.floor((u - (off ? off(v) : 0) + 0.5) * Z), y = Math.floor((v + 0.5) * Z);
      return x < 0 || y < 0 || x >= S || y >= S ? 0 : L.d[y * S + x];
    });
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, s) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, s || 2, 0]); }
  function sparkle(u, v, r, c, c2) { post.push([Math.round((u + 0.5) * Z - 0.5), Math.round((v + 0.5) * Z - 0.5), c, Math.round(r * Z), c2 || W]); }
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.45) {
      const q = (k / h + 1 - t % 1) % 1;
      if (q > 0.72) continue;
      const X = x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off);
      glint(X, y - k, STL[11], q < 0.5 && k < h * 0.75 ? 3 : 2);
      if (q < 0.4) glint(X + 0.7, y - k, STL[14], 2);
    }
  }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function finish() {
    const d = fb.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - S] || d[i + S] || d[i - 1] || d[i + 1];
        out[i] = n ? dim(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2];
      if (!q[4]) {
        const s = q[3], o = s >> 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (s < 3 || (i % (s - 1)) || (j % (s - 1))) put1(x - o + i, y - o + j, c);
      } else {
        const r = q[3], c2 = q[4];
        for (let k = 1; k <= r; k++) {
          const col = k > r * 0.55 ? c : c2;
          put1(x - k, y, col); put1(x + k, y, col); put1(x, y - k, col); put1(x, y + k, col);
        }
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put1(x + i, y + j, i && j ? c : c2);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const bone = (u, v, l, x, y) => pick(CRM, l * 0.66 + 0.3 + (vn(u * 1.8, v * 1.8) > 0.76 ? -0.12 : 0) + soft(u, v), x, y);
  const gristle = (u, v, l, x, y) => pick(BLU, l * 0.45 + 0.46 + soft(u, v), x, y);
  const lig = (u, v, l, x, y) => pick(PNK, l * 0.55 + 0.24 + (Math.sin((u - v * 0.4) * 3.6) > 0.5 ? -0.14 : 0.04), x, y);
  const femur = bake(() => {
    part(() => {
      seg(27, 10, 29, 25, 6.1, 5.7, bone);
      ell(27, 9, 8.6, 4.1, bone);
      ell(25, 28, 9.1, 7.1, bone);
      ell(35, 28.5, 8.1, 6.6, bone);
      path([[25, 12], [26, 19], [26.4, 25]], 0.4, 0.4, CRM[14]);
      path([[29.6, 26], [30.2, 30], [30, 34]], 0.45, 0.3, CRM[5]);
      ell(27, 8.4, 5.4, 1.8, (u, v, l, x, y) => pick(CRM, 0.5 + (vn(u * 2.4, v * 2.4) - 0.5) * 0.7, x, y));
    });
    shape(14, 29, 46, 37, (u, v, x, y) => {
      const edge = 31.5 - (u - 30) * (u - 30) * 0.02;
      if (v <= edge) return 0;
      return pick(BLU, (v > 33.4 ? 0.5 : u < 29 ? 0.82 : 0.66) + (v < edge + 0.8 ? 0.16 : 0), x, y);
    }, true);
  });
  const tibia = bake(() => {
    part(() => {
      seg(20, 46, 21, 59, 2.5, 2.5, bone);
      ell(21, 60, 3.1, 2.7, bone);
      seg(30, 45, 30, 58, 5.5, 4.9, bone);
      ell(30, 44, 13.1, 5.1, bone);
      ell(30, 59, 7.1, 3.7, bone);
      path([[27.4, 47], [27.6, 53], [28, 57]], 0.4, 0.4, CRM[14]);
    });
    part(() => {
      ell(23.5, 40.2, 7.6, 2.5, gristle);
      ell(36.5, 40.2, 7.6, 2.5, gristle);
      line(18, 39.4, 25, 38.8, BLU[14], 0.25); line(32, 39.4, 39, 38.8, BLU[13], 0.25);
    });
  });
  function scene(f, t, ph) {
    const bend = (1 - Math.cos(ph)) / 2;
    const a = bend * 0.95, jx = 30, jy = 35;
    const rot = (x, y) => [jx + (x - jx) * Math.cos(a) - (y - jy) * Math.sin(a), jy + (x - jx) * Math.sin(a) + (y - jy) * Math.cos(a)];
    put(femur, 0, 0, 0);
    part(() => { xf(a, jx, jy); stamp(tibia); xf(); });
    const c1 = [26, 33], c2 = rot(35, 41), d1 = [34, 33], d2 = rot(25, 41);
    part(() => seg(d1[0], d1[1], d2[0], d2[1], 1.4, 1.4, lig));
    part(() => seg(c1[0], c1[1], c2[0], c2[1], 1.5, 1.5, lig));
    const m1 = [19, 26], m2 = rot(19, 48);
    part(() => {
      const mx = (m1[0] + m2[0]) / 2 - 2.5 + bend, my = (m1[1] + m2[1]) / 2;
      path([m1, [mx, my], m2], 1.9, 1.9, lig);
      line(m1[0] - 0.6, m1[1] + 1, mx - 0.6, my, PNK[13], 0.24);
    });
    const k = [47 - bend * 2, 29 + bend * 5];
    const low = rot(35, 50);
    part(() => {
      seg(34, 14, k[0], k[1] - 5, 1.7, 2.1, lig);
      seg(k[0], k[1] + 5, low[0], low[1], 2.1, 1.7, lig);
    });
    part(() => { ell(k[0], k[1], 4.3, 7.1, bone); ell(k[0] - 2.4, k[1], 1.1, 5, BLU[10]); ell(k[0] + 0.8, k[1] - 2.4, 1, 2, CRM[15]); });
    for (let n = 0; n < 9; n += 0.5) {
      const b = 1.3 - n * 0.09;
      const x = jx + 28 * Math.cos(b), y = jy + 28 * Math.sin(b);
      if (x < 62 && y < 62) glint(x, y, n < 4 ? BLU[9] : BLU[11], n < 3 ? 3 : 2);
    }
    if (bend > 0.85) sparkle(55, 33, 2 + (f % 4 < 2 ? 1 : 0), GOLD[11], GOLD[14]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return knee_joint_hi;
}
]);
