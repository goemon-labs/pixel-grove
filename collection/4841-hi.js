window.pixelBatch("4841-hi",[
function(){
const mirror_house_hi = (() => {
  // 鏡の館ミラーハウス　12fps・48コマ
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

  const PANELS = [[15, 31, 12, 29, 1], [28, 33, 15, 25, 0], [44, 31, 12, 29, 2]];
  const roof = bake(() => {
    part(() => {
      poly([[35, 6.8], [63.4, 24], [6.6, 24]], (u, v, l, x, y) => {
        const q = ((u - 35) / (v - 4)) * 2.6 + 20;
        const k = Math.floor(q), fr = q - k;
        let lv = (u > 38 ? 0.42 : 0.66) - (v - 8) * 0.008 + Math.sin(fr * Math.PI) * 0.14 + cloth(u, v) * 0.6;
        return pick(k % 2 ? PUR : CRM, k % 2 ? lv : lv + 0.2, x, y);
      });
    });
    for (let x = 7; x < 62; x += 7) part(() => {
      const gold = (x / 7 | 0) % 2 === 0;
      ell(x + 3.5, 24, 3.9, 3.9, gold ? GOLD : PUR);
      dot(x + 2.2, 22.8, gold ? GOLD[15] : PUR[14], 0.55);
    });
    line(8, 23.4, 62, 23.4, GOLD[9], 0.4);
  });
  const wall = bake(() => {
    part(() => box(9, 27, 53, 34, PUR.slice(0, 13), cloth));
    for (const x of [10.4, 57.6]) line(x, 28, x, 60, GOLD[8], 0.3);
    part(() => { box(13.4, 29.4, 44.2, 32, GOLD, metal); rect(14.6, 30.6, 41.8, 30, DRK); });
  });
  const floor = bake(() => {
    part(() => {
      box(7, 61, 57, 3.4, STL, stone, 0.4);
      for (let x = 14; x < 62; x += 7) line(x, 61.2, x, 63.8, STL[3]);
    });
  });
  function figure(cx, base, s, st, color, eye) {
    const h = 17 * s * (1 + st * 0.18), w = s * (1 - st * 0.14);
    ell(cx, base - h + 3.5 * s, 4.1 * w, 4.1 * s, color);
    poly([[cx - 3 * w, base - h + 6.6 * s], [cx + 3 * w, base - h + 6.6 * s], [cx + 4.7 * w, base - h * 0.2], [cx - 4.7 * w, base - h * 0.2]], color);
    for (const d of [-2, 2]) seg(cx + d * w, base - h * 0.24, cx + d * w * 1.1, base - 0.6 * s, 1.1 * w, 1 * w, color);
    if (eye && s > 0.6) for (const d of [-1.5, 1.5]) { ell(cx + d * w, base - h + 3.2 * s, 0.8 * s, 0.9 * s, eye); }
  }
  function scene(f, t, ph) {
    put(roof, 0, 0, 0);
    part(() => {
      box(34, 3.6, 1.6, 4.6, GOLD, null, 0.2);
      poly([[36, 3.8], [40, 4.4 + Math.sin(ph * 3 - 1) * 0.6], [44.4, 6 + Math.sin(ph * 3)], [36, 9]], RED, cloth);
    });
    put(wall);
    const st = Math.sin(ph * 2);
    PANELS.forEach(p => {
      const x = p[0], y = p[1], w = p[2], h = p[3];
      const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
      part(() => {
        rect(x, y, w, h, (u, v, l, px, py) => {
          const q = 0.12 + 0.56 * (v - y) / h + (Math.abs((u - x) - (v - y) * 0.3 - 3) < 1 ? 0.1 : 0) + soft(u, v) * 0.5;
          return pick(BLU, q, px, py);
        });
        for (let n = 2; n >= 0; n--) {
          const s = [1, 0.72, 0.5][n];
          const off = p[4] === 1 ? n * 2.6 : p[4] === 2 ? -n * 2.6 : (n === 1 ? 4 : n === 2 ? -4 : 0);
          const fst = Math.sin(ph * 2 - n * 0.9 - p[4]);
          const layer = bake(() => figure(x + w / 2 + off, y + h - 2 - n * 3, s, fst, n === 0 ? PUR[2] : n === 1 ? BLU[4] : BLU[7], n === 0 ? BLU[13] : 0));
          shape(x0, y0, x1, y1, (u, v, px, py) => layer.d[py * S + px]);
        }
      }, 0);
      for (const q of [[x0, y0 + 0.4, x0, y1], [x1, y0 + 0.4, x1, y1]]) line(q[0], q[1], q[2], q[3], STL[11], 0.45);
    });
    const sweep = (f % 24) * 4;
    shape(14.6, 30.6, 55.6, 59, (u, v, x, y) => {
      const d = u + (v - 31) * 0.6 - 4 - sweep;
      if (d >= 0 && d < 3) return pick(BLU, 0.8 + (d > 1 && d < 2 ? 0.14 : 0), x, y);
      return d >= 4.6 && d < 5.6 ? BLU[12] : 0;
    }, true);
    for (const x of [27.2, 43.4]) box(x, 30.4, 1.4, 31, STL, metal, 0.2);
    put(floor);
    for (let k = 0; k < 4; k++) {
      for (const x of [11, 59]) {
        const on = (k + (f >> 2)) % 3 === 0;
        ell(x + 0.5, 33 + k * 7.5, 2, 2, on ? GOLD.slice(9, 16) : GOLD.slice(0, 9));
        if (on) { dot(x, 32.4 + k * 7.5, W, 0.6); for (let n = 0; n < 8; n++) glint(x + 0.5 + Math.cos(n * TAU / 8) * 2.9, 33 + k * 7.5 + Math.sin(n * TAU / 8) * 2.9, GOLD[10], 1); }
      }
    }
    if (f % 24 < 12) sparkle(18, 34, f % 12 < 6 ? 2.4 : 1.4, BLU[11], W);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return mirror_house_hi;
},
function(){
const lint_remover_hi = (() => {
  // 毛玉取り機　12fps・48コマ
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

  const knit = (u, v, l, x, y) => {
    const col = ((u % 5) + 5) % 5, row = (v + Math.abs(col - 2.5) * 0.9) % 3;
    let q = 0.5 - (v - 45) * 0.008 - (u - 35) * 0.003;
    if (col < 0.8) q -= 0.32;
    else q += (row < 1 ? 0.18 : row < 2 ? 0.04 : -0.12) + (col > 4 ? -0.1 : 0) + (Math.abs(col - 2.9) < 0.35 ? -0.16 : 0);
    return pick(TEAL, q + (vn(u * 2.4, v * 2.4) - 0.5) * 0.14, x, y);
  };
  const cloth_ = bake(() => {
    part(() => {
      poly([[8, 46], [61, 44], [64.4, 61], [60, 63.4], [9, 63.4], [4.8, 58]], knit);
      line(8, 46.6, 61, 44.6, TEAL[12], 0.35);
    });
    for (let x = 9; x < 61; x += 4) { seg(x, 62.6, x - 0.4, 64.6, 1, 0.7, TEAL); }
  });
  const fuzz = (x, y, r, ramp) => {
    ell(x, y, r, r * 0.94, ramp, fur);
    for (let n = 0; n < 7; n++) {
      const a = n * TAU / 7 + x;
      line(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3, ramp[n % 2 ? 12 : 9], 0.2);
    }
  };
  function scene(f, t, ph) {
    const mv = Math.sin(ph) * 7;
    put(cloth_, 0, 0, 0);
    for (const q of [[13, 50], [20, 57], [53, 49], [58, 56], [31, 59], [46, 59]]) {
      if (Math.abs(q[0] - (27 + mv)) > 11) part(() => fuzz(q[0], q[1], 2.4, TEAL));
    }
    xf(0, 0, 0, mv, 0);
    part(() => ell(27, 46, 14.1, 9.1, STL, metal));
    part(() => {
      ell(27, 47.5, 11.7, 6.7, (u, v, l, x, y) => {
        const gx = (u + f % 4) * 0.9, gy = v * 1.35;
        const cx = gx - Math.floor(gx / 2) * 2 - 1, cy = gy + (Math.floor(gx / 2) & 1) - Math.floor((gy + (Math.floor(gx / 2) & 1)) / 2) * 2 - 1;
        const d = cx * cx + cy * cy;
        const base = l * 0.6 + 0.3;
        return pick(STL, d < 0.36 ? base - 0.5 : d < 0.62 ? base + 0.2 : base, x, y);
      });
    });
    part(() => {
      poly([[18, 24], [37, 19.6], [40.4, 40], [33, 43.4], [21, 43.4], [15.6, 38]], (u, v, l, x, y) =>
        pick(BLU, (u < 20 ? 0.96 : u > 34 ? 0.66 : 0.82) - (v - 24) * 0.006, x, y));
    });
    const balls = [[0, 6, 2.6], [2.1, 5, 2.2], [4.2, 6.5, 2], [1.1, 2.5, 1.8], [3.3, 3, 2.4]];
    balls.forEach((b, k) => {
      const a = b[0] + ph * 4;
      part(() => fuzz(28 + Math.cos(a) * b[1], 31.6 + Math.sin(a) * b[1], b[2], k % 2 ? TEAL : PNK));
    });
    line(19.6, 27, 20.4, 36, W, 0.6); line(20.8, 39.4, 21.4, 40.6, W, 0.6);
    line(36.6, 24, 38.6, 36, BLU[14], 0.3);
    part(() => {
      seg(31, 21, 47, 11, 8.1, 6.1, RED, soft);
      seg(47, 11, 50, 10, 6.1, 5.6, RED, soft);
      path([[31, 15.6], [39, 10.6], [47, 6.8]], 0.55, 0.45, RED[13]);
      path([[38, 22.6], [44, 18.6], [50, 14.4]], 0.35, 0.35, RED[3]);
      for (let k = 0; k < 4; k++) line(43 + k * 2, 14.6 - k * 1.2, 45 + k * 2, 17 - k * 1.2, RED[4], 0.35);
    });
    part(() => { poly([[17, 24], [37, 17.8], [39.2, 23], [18, 29.2]], (u, v, l, x, y) => pick(RED, 0.72 - (v - 18) * 0.04 - (u - 17) * 0.006, x, y)); });
    part(() => { ell(36, 17, 3.4, 3.4, WHT); ell(36, 17, 1.7, 1.7, GRN); dot(35.4, 16.4, GRN[14], 0.5); });
    xf();
    for (let k = 0; k < 3; k++) {
      const u = (t * 4 + k / 3) % 1;
      const x = 27 + mv + (k - 1) * 15 * (1 - u), y = 57 - u * 12;
      if (u < 0.85) {
        const r = u > 0.6 ? 0.9 : 1.6;
        part(() => fuzz(x, y, r, TEAL));
      }
    }
    for (let k = 0; k < 3; k++) {
      const x = 50 + mv * 0.5 + k * 3, y = 27 + k * 6;
      if ((f + k * 4) % 12 < 8) for (let n = 0; n < 5; n += 0.45) glint(x + n, y, n < 1 || n > 4 ? STL[10] : STL[12], 2);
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
return lint_remover_hi;
},
function(){
const hiyashi_ame_hi = (() => {
  // 冷やし飴　12fps・48コマ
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

  const amber = R("4c1c04 8a3c0a c2600e f08a18 ffb02c ffd25c fff0b0");
  const ginger = (u, v, l, x, y) => pick(CRM, l * 0.6 + 0.16 + stone(u, v) * 0.5, x, y);
  const handle = bake(() => {
    shape(36, 24.6, 62.4, 53.4, (u, v, x, y) => {
      const nx = (u - 49) / 13.2, ny = (v - 39) / 14.2;
      const hx = (u - 48) / 7.2, hy = (v - 39) / 8.6;
      const o = Math.hypot(nx, ny), i = Math.hypot(hx, hy);
      if (o > 1 || i < 1) return 0;
      let q = 0.62 - (nx + ny) * 0.16;
      if (o > 0.82 && o < 0.9) q += 0.3;
      if (i < 1.14) q -= 0.2;
      return pick(BLU, q, x, y);
    });
  });
  function scene(f, t, ph) {
    const bob = Math.sin(ph * 2) * 1.5;
    put(handle, 0, 0, 0);
    part(() => {
      poly([[10, 20], [48, 20], [46, 60], [42, 63.4], [16, 63.4], [12, 60]], (u, v, l, x, y) =>
        pick(BLU, (u < 15 ? 0.98 : u > 43 ? 0.6 : 0.8) - (v - 20) * 0.003, x, y));
    });
    shape(14, 24.6, 44, 55.6, (u, v, x, y) => {
      const surf = 26 + Math.sin(u * 0.3 + ph * 2) * 0.8;
      if (v < surf) return 0;
      if (v < surf + 1.5) return pick(amber, 0.92, x, y);
      const d = (u - 29) / 15;
      let q = 0.78 - Math.abs(d + 0.3) * 0.44 - (v - 28) * 0.004;
      q += (vn(u * 0.35 + Math.sin(ph) * 0.6, v * 0.2) - 0.5) * 0.24;
      return pick(amber, q, x, y);
    });
    box(15, 56.6, 28, 4.6, BLU.slice(8, 15), null, 1.6);
    line(18, 58.6, 30, 58.6, BLU[14], 0.55); line(19, 58.4, 23, 58.4, W, 0.55);
    for (let x = 20; x < 42; x += 5) line(x, 57.4, x + 1.4, 60, BLU[9], 0.3);
    const ice = (x, y, a) => {
      xf(a, x, y);
      part(() => {
        box(x - 7, y - 7, 14.4, 14.4, (u, v, l, px, py) => {
          const n = vn((u - x) * 0.5 + 7, (v - y) * 0.5 + 3);
          return pick(amber, l * 0.34 + 0.56 + (n - 0.5) * 0.34, px, py);
        }, null, 2.6);
        box(x - 4.4, y - 4.4, 6.4, 5.4, amber.slice(11, 16), null, 1.6);
        box(x - 4, y - 4, 2.2, 2.2, W, null, 0.6);
        path([[x - 1.4, y + 3.6], [x + 1.6, y + 1.4], [x + 4.4, y - 2.4]], 0.45, 0.3, CRM[14]);
        dot(x + 3.4, y + 4, amber[15], 0.5);
      });
      xf();
    };
    ice(36, 40 - bob, -0.25 + Math.sin(ph * 2) * 0.06);
    ice(23, 31 + bob, 0.28 - Math.sin(ph * 2) * 0.1);
    for (let k = 0; k < 9; k++) {
      const u = (t * 2 + k / 9) % 1;
      const x = 17 + (k * 11) % 25 + Math.sin(u * 9 + k) * 0.6, y = 55 - u * 25;
      glint(x, y, amber[14], k % 2 ? 3 : 2);
    }
    part(() => {
      ell(29, 20, 20.6, 4.6, BLU.slice(6, 16));
      ell(29, 20, 17.4, 3, amber[12]);
      ell(29, 20.8, 15.6, 1.9, amber, soft);
      line(12, 19, 20, 17, W, 0.35);
    }, 0);
    box(13, 27, 1.8, 22, W, null, 0.8); box(13, 52, 1.8, 3.4, W, null, 0.8); box(16.6, 29, 1.1, 8, amber[13], null, 0.5);
    line(43.4, 28, 42.4, 54, BLU[13], 0.3);
    for (let k = 0; k < 40; k++) {
      const x = 12 + h2(k, 11) * 34, y = 27 + h2(k, 12) * 32;
      glint(x, y, k % 3 ? BLU[13] : W, k % 7 ? 1 : 2);
    }
    for (const q of [[18, 0.1, 30], [41, 0.55, 28], [11, 0.8, 34], [34, 0.35, 40]]) {
      const u = (t + q[1]) % 1;
      const y = q[2] + u * u * (60 - q[2]);
      line(q[0] + 0.5, q[2], q[0] + 0.5, y, BLU[13], 0.22);
      part(() => { poly([[q[0] + 0.5, y - 2], [q[0] + 1.8, y + 1.2], [q[0] - 0.8, y + 1.2]], BLU[12]); ell(q[0] + 0.5, y + 1.3, 1.4, 1.4, BLU.slice(7, 16)); dot(q[0], y + 0.8, W, 0.45); });
    }
    part(() => {
      part(() => ell(55, 59, 8.1, 4.7, ginger));
      part(() => ell(60, 54, 3.5, 4.1, ginger));
      part(() => ell(50, 56, 3.1, 3.1, ginger));
      for (const q of [[52, 56.4, 53.4, 62], [59, 56.4, 60.4, 61], [58, 52.4, 62.4, 52]]) line(q[0], q[1], q[2], q[3], CRM[4], 0.3);
      dot(60, 50.4, PNK[9], 1); dot(49, 53.6, PNK[10], 0.9);
    });
    if (f % 24 < 8) sparkle(14, 12, 1 + (f % 4 < 2 ? 2 : 1), GOLD[11], GOLD[14]);
    if (f % 24 > 10 && f % 24 < 18) sparkle(48, 12, 2 + (f % 2), BLU[11], BLU[14]);
    path([[22, 11], [24, 14]], 0.55, 0.3, GOLD[8]); path([[29, 8], [29, 13]], 0.55, 0.3, GOLD[8]); path([[36, 11], [34, 14]], 0.55, 0.3, GOLD[8]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return hiyashi_ame_hi;
},
function(){
const fairy_light_jar_hi = (() => {
  // 電飾の光る瓶　12fps・48コマ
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

  const night = R("0a0a24 141a40 1c2a5e 2c1248 4e2378");
  const WIRE = [[35, 14], [31, 22], [21, 27], [29, 31], [46, 27], [52, 35], [40, 39], [19, 38], [16, 47], [30, 46], [47, 47], [51, 52], [38, 53], [23, 53], [28, 58], [43, 58]];
  const LAMPS = [[31, 22], [21, 27], [37, 29], [46, 27], [52, 35], [40, 39], [28, 36], [19, 38], [16, 47], [30, 46], [39, 47], [47, 47], [51, 52], [38, 53], [23, 53], [28, 59], [43, 58]];
  const jar = bake(() => {
    part(() => {
      ell(35, 39, 25.6, 24.6, BLU.slice(7, 16));
      box(23, 12, 25, 8, BLU.slice(7, 16), null, 1);
    });
    ell(35, 39, 23.2, 22.2, (u, v, l, x, y) => {
      const n = vn(u * 0.16, v * 0.16);
      return pick(night, 0.66 - l * 0.5 + (n - 0.5) * 0.5 + (v - 39) * 0.004, x, y);
    });
    rect(25, 15, 21, 6, night[6]);
    for (let k = 0; k < WIRE.length - 1; k++) {
      const a = WIRE[k], b = WIRE[k + 1];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 3;
      const pts = [];
      for (let n = 0; n <= 8; n++) {
        const q = n / 8, p = 1 - q;
        pts.push([p * p * a[0] + 2 * p * q * mx + q * q * b[0], p * p * a[1] + 2 * p * q * my + q * q * b[1]]);
      }
      path(pts, 0.3, 0.3, ORG[k % 2 ? 6 : 8]);
      dot(pts[3][0], pts[3][1], GOLD[11], 0.34);
    }
  });
  const cap_ = bake(() => {
    part(() => { box(21, 16, 29, 5, BLU.slice(7, 16), null, 1.6); line(23, 18.6, 47, 18.6, BLU[7], 0.3); });
    part(() => {
      box(22, 7, 27, 10, WOOD, (u, v) => (vn(u * 1.4, v * 1.4) - 0.5) * 0.5);
      line(23, 9.4, 47, 9.4, WOOD[12], 0.3); line(23, 13.6, 47, 13.6, WOOD[2], 0.4);
      for (let x = 25; x < 47; x += 4) { ell(x, 11.4, 0.8, 0.8, WOOD[2]); dot(x - 0.2, 12, WOOD[13], 0.35); }
    });
    path([[19, 19], [14, 14], [11, 16]], 0.55, 0.55, CRM.slice(0, 11));
    part(() => { ell(11, 17, 2.5, 2.5, GOLD); dot(10.2, 16.2, W, 0.6); });
  });
  function scene(f, t, ph) {
    put(jar, 0, 0, 0);
    LAMPS.forEach((q, k) => {
      const v = (f - k * 5 + 96) % 24;
      const on = v < 9, mid = v >= 9 && v < 13;
      const x = q[0], y = q[1];
      if (on) {
        const R0 = v > 1 && v < 7 ? 3.2 : 2.5;
        shape(x - R0, y - R0, x + R0, y + R0, (u, w, px, py) => {
          const d = Math.hypot(u - x, w - y) / R0;
          if (d > 1) return 0;
          if (d < 0.3) return W;
          if (d < 0.52) return GOLD[13];
          if (d < 0.7) return GOLD[10];
          return B4[(py & 3) * 4 + (px & 3)] < 0.5 ? GOLD[6] : 0;
        });
        if (v > 1 && v < 7) sparkle(x, y, 3.6, GOLD[8], GOLD[13]);
      } else if (mid) {
        ell(x, y, 1.6, 1.6, GOLD[7]); ell(x, y, 0.9, 0.9, GOLD[12]);
      } else { ell(x, y, 1, 1, ORG[7]); dot(x - 0.2, y - 0.2, ORG[12], 0.4); }
    });
    shape(10, 26, 30, 53, (u, v, x, y) => {
      const q = Math.hypot((u - 35) / 23.4, (v - 39) / 22.4);
      if (q < 0.9 || q > 0.99 || u > 24 || v < 27 || v > 50) return 0;
      return v < 34 ? W : pick(BLU, 0.82, x, y);
    });
    line(27, 20.6, 22, 24, W, 0.55);
    box(48, 56, 4, 2, BLU[9], null, 0.6); box(53, 50, 2, 4, BLU[9], null, 0.6);
    put(cap_);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return fairy_light_jar_hi;
},
function(){
const discus_throw_hi = (() => {
  // 円盤投げの円盤　12fps・48コマ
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

  function scene(f, t, ph) {
    const x = 37 + 8 * Math.sin(ph), y = 33 - 12 * Math.cos(ph);
    const tilt = -0.28 + 0.14 * Math.cos(ph);
    xf(tilt, x, y);
    part(() => {
      const side = (u, v, l, px, py) => {
        const nx = (u - x) / 18.6;
        let q = 0.42 - nx * 0.22 + (Math.abs(nx + 0.5) < 0.07 ? 0.3 : 0) + (vn((u - x) * 2.4, (v - y) * 0.3) - 0.5) * 0.14;
        return pick(STL, q, px, py);
      };
      ell(x, y + 5, 18.6, 9.6, side);
      shape(x - 18.6, y, x + 18.6, y + 5, (u, v, px, py) => side(u, v, 0, px, py));
    });
    part(() => ell(x, y, 19.1, 10.6, (u, v, l, px, py) => {
      const a = Math.atan2((v - y) * 1.8, u - x), r = Math.hypot((u - x) / 19.1, (v - y) / 10.6);
      let q = 0.62 - (u - x) * 0.012 - (v - y) * 0.022 + Math.sin(a * 2 + 1) * 0.1;
      if (r > 0.93) q += v < y ? 0.2 : -0.12;
      return pick(STL, q + (vn(r * 30, a * 2) - 0.5) * 0.1, px, py);
    }));
    const rot = f / 24 * TAU;
    part(() => ell(x, y, 15.9, 8.5, (u, v, l, px, py) => {
      const du = u - x, dv = (v - y) * 1.86;
      const gu = du * Math.cos(rot) + dv * Math.sin(rot), gv = -du * Math.sin(rot) + dv * Math.cos(rot);
      const r = Math.hypot(du, dv);
      let q = 0.46 - du * 0.009 - (v - y) * 0.02 + Math.sin(gv * 1.7 + vn(gu * 0.18, gv * 0.5) * 5) * 0.11 + (vn(gu * 0.5, gv * 2.4) - 0.5) * 0.14;
      if (r > 14.6) q -= 0.16;
      return pick(WOOD, q, px, py);
    }));
    for (let k = 0; k < 8; k++) {
      const a = rot + k * Math.PI / 4;
      const c = Math.cos(a), s = Math.sin(a);
      line(x + c * 8.6, y + s * 4.6, x + c * 14.4, y + s * 7.6, WOOD[2], 0.35);
      dot(x + c * 17.4, y + s * 9.5, STL[3], 0.6); dot(x + c * 17.4 - 0.25, y + s * 9.5 - 0.25, STL[15], 0.32);
    }
    for (const d of [1, -1]) {
      const ex = x + d * Math.cos(rot) * 11.5, ey = y + d * Math.sin(rot) * 6.4;
      part(() => { ell(ex, ey, 2.6, 1.8, d > 0 ? RED : BLU); dot(ex - 0.8, ey - 0.4, W, 0.4); });
    }
    part(() => { ell(x, y, 8.1, 4.5, STL, metal); ell(x, y - 0.1, 5.4, 2.9, STL[6]); ell(x, y, 3.6, 2.1, GOLD); dot(x - 1.2, y - 0.6, GOLD[15], 0.55); });
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI / 2;
      ell(x + Math.cos(a) * 6.6, y + Math.sin(a) * 3.5, 0.8, 0.6, STL[2]);
    }
    xf();
    const d = fb.d;
    const air = (X, Y, c, s) => {
      const px = Math.round((X + 0.5) * Z - 0.5), py = Math.round((Y + 0.5) * Z - 0.5);
      if (px < 4 || py < 4 || px > S - 5 || py > S - 5) return;
      const i = py * S + px;
      if (!d[i] && !d[i - 3] && !d[i + 3] && !d[i - 3 * S] && !d[i + 3 * S]) glint(X, Y, c, s);
    };
    for (let n = 1; n < 22; n += 0.3) {
      const p = ph - n * 0.11;
      const X = 37 + 8 * Math.sin(p), Y = 33 - 12 * Math.cos(p);
      const c = n < 7 ? BLU[9] : n < 14 ? BLU[11] : STL[11];
      [[-15, 8], [-6, 12], [3, 14]].forEach((o, k) => {
        if (n > 3 && (n + k * 4) % 9 > 1.4) air(X + o[0], Y + o[1], c, n < 9 ? 3 : 2);
      });
    }
    if (f % 16 < 8) sparkle(x - 13, y - 5, f % 8 < 4 ? 3 : 2, BLU[12], W);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    clear(fb); post.length = 0; xf();
    scene(f, f / N, f * TAU / N);
    finish();
    return canvas;
  };
})();
return discus_throw_hi;
},
function(){
const sifaka_hi = (() => {
  // 横跳びシファカ　12fps・48コマ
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

  const pelt = (u, v, l, x, y) => pick(CRM, l * 0.56 + 0.4 + (vn(u * 2, v * 0.8) - 0.5) * 0.34, x, y);
  const hand = (u, v, l, x, y) => pick(DRK, l * 0.6 + 0.18 + fur(u, v) * 0.6, x, y);
  function scene(f, t, ph) {
    const hop = Math.abs(Math.sin(ph * 2));
    const x = 35 + 6 * Math.sin(ph);
    const lift = hop * 7;
    const dir = Math.cos(ph) >= 0 ? 1 : -1;
    const y = 11 - lift;
    const squash = hop < 0.3 ? 2 : 0;
    const lag = Math.sin(ph * 4 - 1);
    const tuftLine = (ax, ay, n, spread, k0) => {
      for (let n0 = 0; n0 < n; n0++) {
        const px = ax + (h2(n0, k0) - 0.5) * spread, py = ay + (h2(k0, n0 + 5) - 0.5) * spread;
        line(px, py, px + (px - ax) * 0.2 - dir * 0.5, py + 1.6, CRM[n0 % 2 ? 14 : 7], 0.22);
      }
    };
    const tx = x - dir * 7;
    const pts = [[tx, y + 36], [tx - dir * 7, y + 43], [tx - dir * 11, y + 39 - lag * 3], [tx - dir * 12, y + 30 - lag * 5], [tx - dir * 9, y + 24 - lag * 6]];
    part(() => {
      path(pts, 3.5, 2.6, pelt);
      for (let k = 1; k < 5; k++) tuftLine(pts[k][0], pts[k][1], 5, 4, k);
    });
    for (const s of [-1, 1]) {
      const kx = x + s * (11 + (hop < 0.3 ? 2 : 0)), ky = y + 39 + squash - hop * 2;
      const fx = x + s * 8 + dir * hop * 3, fy = y + 48 - (s === dir ? hop * 4 : 0);
      part(() => {
        seg(x + s * 4, y + 33, kx, ky, 4.7, 3.7, pelt);
        seg(kx, ky, fx, fy, 3.5, 2.5, pelt);
        tuftLine(kx, ky, 6, 5, 9 + s);
      });
      part(() => {
        ell(fx + s * 2, fy + 1.5, 4.5, 2.5, hand);
        for (let k = 0; k < 3; k++) line(fx + s * (2.4 + k * 1.2), fy + 1.6, fx + s * (2.8 + k * 1.3), fy + 3.4, DRK[2], 0.22);
      });
    }
    const wave = Math.sin(ph * 4) * 2;
    for (const s of [-1, 1]) {
      const ex = x + s * 13, ey = y + 22 + squash;
      const hx = x + s * 15, hy = y + 9 + squash + s * wave;
      part(() => {
        seg(x + s * 6, y + 24 + squash, ex, ey, 4.1, 3.3, pelt);
        seg(ex, ey, hx, hy, 3.1, 2.3, pelt);
        tuftLine(ex, ey + 1, 7, 6, 14 + s);
      });
      part(() => {
        ell(hx, hy - 1, 3, 3, hand);
        for (let k = -1; k <= 1; k++) seg(hx + k * 1.7, hy - 2.6, hx + k * 2.4, hy - 5.2, 0.8, 0.55, hand);
      });
    }
    part(() => {
      ell(x, y + 30 + squash, 9.6, 11.1 - squash * 0.5, pelt);
      for (let k = 0; k < 30; k++) {
        const a = k * 2.4, r = Math.sqrt((k + 0.5) / 30) * 0.82;
        const px = x + Math.cos(a) * r * 9, py = y + 30 + squash + Math.sin(a) * r * 10;
        line(px, py, px - dir * 0.3, py + 1.7, CRM[px < x ? (k % 2 ? 15 : 9) : (k % 2 ? 11 : 6)], 0.2);
      }
    });
    const hy = y + 14 + squash;
    for (const s of [-1, 1]) part(() => { ell(x + s * 10, hy - 6, 4.1, 4.5, pelt); ell(x + s * 10, hy - 5.5, 1.9, 2.3, STL.slice(1, 10), fur); });
    part(() => {
      ell(x, hy, 11.6, 10.6, pelt);
      for (const s of [-1, 1]) tuftLine(x + s * 8, hy + 4, 8, 6, 20 + s);
    });
    shape(x - 9, hy - 10.6, x + 9, hy, (u, v, px, py) => {
      const nx = (u - x) / 8.7, ny = (v - hy + 5) / 5.6;
      if (nx * nx + ny * ny >= 1 + (vn(u * 2, v * 2) - 0.5) * 0.4) return 0;
      return pick(WOOD, 0.42 - nx * 0.16 - ny * 0.18 + fur(u, v) * 0.7, px, py);
    });
    part(() => ell(x, hy + 2, 7.6, 6.6, hand));
    for (const s of [-1, 1]) {
      const ex = x + s * 3.6 + dir * 0.5;
      ell(ex, hy, 2.6, 2.6, GOLD);
      ell(ex, hy, 1.3, 1.5, BK);
      dot(ex - 0.7, hy - 0.7, W, 0.6);
      path([[ex - 2.4, hy - 2.4], [ex, hy - 3.4], [ex + 2.4, hy - 2.4]], 0.3, 0.3, DRK[2]);
    }
    part(() => ell(x + dir * 0.5, hy + 5, 3.5, 2.7, STL.slice(1, 8), fur), 0);
    ell(x + dir * 0.5, hy + 3.8, 1.6, 1.1, BK); dot(x + dir * 0.5 - 0.5, hy + 3.5, STL[10], 0.35);
    line(x + dir * 0.5, hy + 4.6, x + dir * 0.5, hy + 6, BK, 0.22);
    path([[x + dir * 0.5 - 1.6, hy + 6.6], [x + dir * 0.5, hy + 6], [x + dir * 0.5 + 1.6, hy + 6.6]], 0.22, 0.22, BK);
    for (let k = 0; k < 6; k++) {
      const u = (t * 4 + k / 6) % 1;
      const fx = x - dir * (10 + u * 10 + (k % 3) * 2), fy = y + 14 + k * 5 - u * 5;
      if (u < 0.7) for (let n = 0; n < 4; n++) glint(fx + dir * n * 0.55, fy + n * n * 0.1, CRM[n < 2 ? 7 : 11], 2);
    }
    if (hop < 0.35) {
      for (const s of [-1, 1]) {
        const d = 14 + hop * 14;
        const gx = x + s * (d + 1.5);
        part(() => { ell(gx, 62.6, 2.4, 1.5, CRM, soft); ell(gx + s * 2.4, 63.2, 1.4, 1, CRM, soft); });
      }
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
return sifaka_hi;
},
function(){
const nagamochi_chest_hi = (() => {
  // 長持　12fps・48コマ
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

  const lacquerW = (u, v, l, x, y) => pick(WOOD, l * 0.56 + 0.06 + wood(u, v * 1.2), x, y);
  const iron = R("0e0a14 1c1826 2e2a3c 464256 6e6a84 a8a8c0");
  const bolt = (x, y) => { ell(x, y, 0.95, 0.95, GOLD.slice(3, 16)); dot(x - 0.3, y - 0.3, GOLD[15], 0.35); };
  const chest = bake(() => {
    part(() => {
      box(8, 36, 55, 19, lacquerW);
      for (let y = 41; y < 54; y += 4.6) { line(9, y, 61.6, y, WOOD[2], 0.3); line(9, y + 0.7, 61.6, y + 0.7, WOOD[9], 0.22); }
    });
    part(() => {
      for (const x of [8, 58]) box(x, 36, 5, 19, iron, stone, 0.4);
      for (const x of [8, 49]) { box(x, 36, 14, 4, iron, stone, 0.4); box(x, 51, 14, 4, iron, stone, 0.4); }
      box(21, 36, 4, 19, iron, stone, 0.4); box(46, 36, 4, 19, iron, stone, 0.4);
    });
    for (const q of [[10, 38], [60, 38], [10, 52.6], [60, 52.6], [22.5, 38], [47.5, 38], [22.5, 52.6], [47.5, 52.6], [16, 38], [54, 38], [16, 52.6], [54, 52.6], [22.5, 45], [47.5, 45]]) bolt(q[0], q[1]);
    part(() => {
      ell(35.5, 43, 5.7, 5.7, iron, stone);
      for (let k = 0; k < 8; k++) dot(35.5 + Math.cos(k * TAU / 8) * 4.2, 43 + Math.sin(k * TAU / 8) * 4.2, GOLD[9], 0.5);
      ell(35.5, 43, 2.4, 2.4, GOLD);
      ell(35.5, 42.6, 0.8, 0.8, BK); box(35.1, 43, 1.8, 3.6, BK, null, 0.2);
    });
    for (const x of [16, 55]) part(() => {
      ell(x, 43.4, 2, 1.6, iron);
      shape(x - 3.6, 43, x + 3.6, 50.6, (u, v, px, py) => {
        const r = Math.hypot((u - x) / 3.5, (v - 46.8) / 3.6);
        return r > 1 || r < 0.55 ? 0 : pick(iron, 0.7 - (u - x + v - 46.8) * 0.09, px, py);
      });
    });
    part(() => { box(12, 55, 5, 3, iron, null, 0.6); box(54, 55, 5, 3, iron, null, 0.6); });
    part(() => {
      seg(8, 60, 62, 60, 2.7, 2.7, WOOD, wood);
      for (const x of [8, 62]) { ell(x, 60, 2.7, 2.9, GOLD, metal); dot(x - 0.8, 59, GOLD[15], 0.5); }
      for (const x of [18, 52]) box(x, 57.4, 2.4, 5.2, GOLD.slice(0, 11), metal, 0.3);
    });
  });
  const brocade = (u, v, l, x, y) => {
    const i = ((u % 10) + 10) % 10, j = ((v % 6) + 6) % 6;
    const d = Math.abs(i - 5) + Math.abs(j - 3);
    if (d < 1) return GOLD[14];
    if (d < 3) return pick(Math.floor(u / 10) % 2 ? GOLD : TEAL, 0.75 - (d > 2 ? 0.2 : 0), x, y);
    const ramp = u < 27 ? RED : u < 44 ? PUR : TEAL;
    return pick(ramp, 0.56 + Math.sin(u * 0.55 + v * 0.3) * 0.16 + cloth(u, v) * 0.6 + (Math.abs(d - 4) < 0.35 ? 0.24 : 0), x, y);
  };
  function scene(f, t, ph) {
    const u = Math.max(0, Math.min(1, 0.5 - Math.cos(ph) * 0.85));
    const open = u * u * (3 - 2 * u) * 14;
    const creak = (f > 6 && f < 18) ? (f % 2) * 0.5 : 0;
    if (open > 0.4) {
      part(() => rect(9, 33 - open, 52, open + 3, (a, b, l, x, y) => pick(WOOD, 0.02 + Math.max(0, b - 31) * 0.03 + wood(a, b) * 0.6, x, y)));
      const h = Math.min(open, 9);
      part(() => shape(9.5, 33.5 - h, 59.5, 36, (a, b, x, y) => (b < 33.5 - h + Math.abs(Math.sin(a * 0.42)) * 1.6 ? 0 : brocade(a, b, 0, x, y))));
    }
    put(chest);
    const ly = 24 - open + creak;
    part(() => {
      poly([[10, ly], [60, ly], [64.4, ly + 9], [5.6, ly + 9]], (a, b, l, x, y) => pick(WOOD, 0.68 - (b - ly) * 0.038 - (a - 10) * 0.003 + wood(a, b), x, y));
      line(10.4, ly + 0.6, 59.6, ly + 0.6, WOOD[13], 0.35);
      line(7.6, ly + 6, 62.4, ly + 6, WOOD[3], 0.25);
      box(6, ly + 8.6, 59, 3.4, lacquerW);
      for (const x of [13, 33, 53]) {
        box(x, ly, 5, 12, iron, stone, 0.4);
        bolt(x + 2, ly + 3); bolt(x + 2, ly + 9.4);
      }
    });
    if (open > 5) {
      for (let k = 0; k < 4; k++) {
        const x = 16 + k * 13, y = 30 - open * 0.5 - ((f + k * 5) % 12);
        sparkle(x, y < 6 ? 6 : y, (f + k * 3) % 12 < 6 ? 2.2 : 1.2, GOLD[11], GOLD[14]);
      }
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
return nagamochi_chest_hi;
},
function(){
const led_bulletin_hi = (() => {
  // 電光掲示板　12fps・48コマ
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

  const casing = (u, v, l, x, y) => pick(STL, l * 0.48 + 0.08 + stone(u * 1.6, v * 1.6) * 0.22, x, y);
  const board = bake(() => {
    part(() => { cyl(31, 42, 8, 19, STL, metal); for (const y of [49, 55]) line(31, y, 37.6, y, STL[3], 0.3); });
    part(() => { box(24, 59, 22, 5, casing); for (const x of [27, 42]) { ell(x, 61.4, 1, 1, STL); dot(x - 0.3, 61.1, STL[14], 0.35); } });
    part(() => box(27, 43, 16, 4, casing));
    part(() => {
      poly([[18, 6.8], [52, 6.8], [56.4, 13.2], [13.6, 13.2]], (u, v, l, x, y) => {
        const s = (u - 35) / (1 + (v - 7) * 0.035);
        const gx = ((s % 6) + 6) % 6, gy = (v - 7) % 3.2;
        if (gx < 0.6 || gy < 0.45) return pick(STL, 0.62 - (v - 7) * 0.03, x, y);
        const glare = Math.abs(u - v * 1.5 - 8) < 2.4 ? 0.28 : 0;
        return pick(BLU, 0.26 + gy * 0.04 + glare + (gx < 1.4 ? 0.1 : 0), x, y);
      });
    });
    part(() => cyl(33, 12, 4, 5, STL, metal));
    part(() => box(6, 16, 59, 28, casing, null, 2));
    part(() => { rect(9, 19, 53, 22, DRK[1]); line(8.6, 41, 61.6, 41, STL[9], 0.3); line(61.8, 19, 61.8, 41, STL[8], 0.3); });
    for (const q of [[7.4, 17.4], [61.8, 17.4], [7.4, 41.6], [61.8, 41.6]]) { ell(q[0], q[1], 0.9, 0.9, STL.slice(6, 16)); line(q[0] - 0.5, q[1] - 0.5, q[0] + 0.5, q[1] + 0.5, STL[2], 0.2); }
    box(10, 14, 3, 2.4, STL, null, 0.3); box(58, 14, 3, 2.4, STL, null, 0.3);
  });
  const ARROW = [".......##......", ".......###.....", "##########.....", "###########....", "############...", "###########....", "##########.....", ".......###.....", ".......##......"];
  const CLOUD = [".....####......", "...########....", "..##########...", ".#############.", "###############", ".#############."];
  const PIC = (cx, cy) => {
    const sx = ((cx % 34) + 34) % 34;
    const ax = sx - 1;
    if (ax >= 0 && ax < 15 && cy < 9 && ARROW[cy][ax] === "#") return 1;
    const rx = sx - 18;
    if (rx >= 0 && rx < 15) {
      if (cy < 6 && CLOUD[cy][rx] === "#") return 2;
      if (cy > 6 && (rx + 1) % 4 === (cy === 7 ? 2 : cy === 8 ? 1 : 0) && rx > 0 && rx < 14) return 3;
    }
    return 0;
  };
  function scene(f, t, ph) {
    put(board, 0, 0, 0);
    // 4画素ごとの光の粒（絵柄は横へ流れる）
    const shift = Math.round(t * 34);
    const px0 = 24, py0 = 47;
    for (let gy = 0; gy < 12; gy++) {
      for (let gx = 0; gx < 30; gx++) {
        const cx = gx + 4 + shift, cy = gy - 1;
        const kind = cy >= 0 && cy < 10 ? PIC(cx, cy) : 0;
        const ox = px0 + gx * 4, oy = py0 + gy * 4;
        const core = kind === 1 ? ORG[11] : kind === 2 ? GRN[11] : kind === 3 ? GRN[13] : DRK[9];
        const rim = kind === 1 ? ORG[7] : kind === 2 ? GRN[8] : kind === 3 ? GRN[9] : DRK[6];
        const hot = kind === 1 ? ORG[15] : kind ? GRN[15] : DRK[11];
        for (let j = 0; j < 3; j++) {
          for (let i = 0; i < 3; i++) {
            if (!kind && (i === 2 || j === 2)) continue;
            const c = i === 1 && j === 1 ? core : i !== 1 && j !== 1 ? (kind ? rim : DRK[6]) : core;
            fb.d[(oy + j) * S + ox + i] = i === 0 && j === 0 ? (kind ? hot : DRK[9]) : c;
          }
        }
      }
    }
    const on = f % 12 < 6;
    for (const q of [[11, on], [59, !on]]) {
      part(() => {
        ell(q[0], 11, 3.6, 3.6, q[1] ? ORG.slice(6, 16) : ORG.slice(1, 9));
        dot(q[0] - 1.2, 9.8, q[1] ? W : ORG[10], 0.65);
      });
      if (q[1]) for (let n = 0; n < 10; n++) glint(q[0] + Math.cos(n * TAU / 10) * 4.7, 11 + Math.sin(n * TAU / 10) * 4.7, ORG[10], 1);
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
return led_bulletin_hi;
},
function(){
const throne_hall_carpet_hi = (() => {
  // 赤絨毯の王座の間　12fps・48コマ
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

  const marble = (u, v, l, x, y) => {
    const vein = Math.abs(vn(u * 0.5, v * 0.22) - 0.5) < 0.035 ? -0.14 : 0;
    return pick(STL, l * 0.66 + 0.22 + vein, x, y);
  };
  const hall = bake(() => {
    rect(6, 6, 58, 34, (u, v, l, x, y) => {
      const row = Math.floor(v / 4.6), bx = (((u + (row & 1) * 4) % 8) + 8) % 8, by = v - row * 4.6;
      let q = 0.3 + (h2(Math.floor((u + (row & 1) * 4) / 8), row) - 0.5) * 0.12 + stone(u, v) * 0.35 - Math.abs(u - 35) * 0.003;
      if (bx < 0.55 || by < 0.55) q -= 0.14; else if (bx < 1.1 || by < 1.1) q += 0.08;
      return pick(STL, q, x, y);
    });
    rect(6, 40, 58, 24, (u, v, l, x, y) => {
      const d = (u - 35) / (v - 30);
      const band = v > 56 ? 3 : v > 49 ? 2 : v > 43.6 ? 1 : 0;
      const odd = (Math.floor(d * 4 + 40) + band) % 2;
      return pick(STL, (odd ? 0.5 : 0.72) + (vn(u * 0.35, v * 0.9) - 0.5) * 0.18 - (v < 42 ? 0.2 : 0), x, y);
    });
    line(6, 40, 63, 40, STL[3], 0.35);
    part(() => { ell(35.5, 14, 6.2, 6.2, GOLD); box(29.4, 14, 12.4, 7.6, GOLD, null, 0.3); });
    const sky = (u, v, l, x, y) => pick(BLU, 0.92 - (v - 8) * 0.028 + (Math.abs((u - 31) - (v - 9) * 0.4) % 6 < 1 ? 0.08 : 0), x, y);
    ell(35.5, 14, 4.8, 4.8, sky); rect(31.2, 14, 9.6, 6.4, sky);
    line(35.5, 9.4, 35.5, 20, WOOD[4], 0.4); line(31, 14.6, 40, 14.6, WOOD[4], 0.4);
    part(() => { box(21, 41, 29, 3, STL, stone, 0.3); });
    part(() => { box(18, 44, 35, 3, STL, stone, 0.3); });
    poly([[29, 40], [42, 40], [55.4, 64], [15.6, 64]], (u, v, l, x, y) => {
      const hw = 6.5 + (v - 40) * 0.56, d = Math.abs(u - 35.5);
      if (d > hw - 0.8) return pick(GOLD, 0.34, x, y);
      if (d > hw - 2.4) return pick(GOLD, 0.66 + (Math.sin(v * 3.2) > 0.3 ? 0.16 : -0.1), x, y);
      let q = 0.62 - (d / hw) * 0.26 + (vn(u * 2.6, v * 2.6) - 0.5) * 0.18;
      if (Math.abs(v - 44) < 0.6 || Math.abs(v - 47) < 0.6) q -= 0.28;
      else if (Math.abs(v - 44.9) < 0.3 || Math.abs(v - 47.9) < 0.3) q += 0.16;
      if (d > hw - 3.6 && d < hw - 3.1) q += 0.2;
      return pick(RED, q, x, y);
    });
    part(() => {
      poly([[28, 41], [28, 26], [31, 24], [35.5, 20.6], [40, 24], [43, 26], [43, 41]], (u, v, l, x, y) => pick(GOLD, 0.62 - (u - 35.5) * 0.028 - (v - 30) * 0.008 + metal(u, v), x, y));
    });
    part(() => box(31, 26, 10, 11, RED.slice(1, 13), cloth, 2));
    for (const q of [[33, 29], [38, 29], [35.5, 32], [33, 35], [38, 35]]) { dot(q[0], q[1], GOLD[10], 0.55); dot(q[0] - 0.15, q[1] - 0.15, GOLD[15], 0.25); }
    for (const x of [28, 43]) part(() => ell(x, 25, 2.3, 2.3, GOLD));
    part(() => { ell(35.5, 21.6, 2.1, 2.1, RED); dot(34.8, 20.9, W, 0.45); });
    part(() => { for (const q of [[25, 27], [42, 44]]) { box(q[0], 35, 5, 6, GOLD.slice(1, 12), metal, 0.6); ell(q[1], 34.5, 2.9, 2.5, GOLD); } });
    part(() => { box(30, 37, 12, 2.2, RED, cloth, 0.6); box(30, 39, 12, 2, GOLD, metal, 0.3); });
    for (const q of [[13, 5, 41], [52, 5, 41], [6, 8, 56], [56, 8, 56]]) {
      const x = q[0], w = q[1], b = q[2], e = w > 6 ? 0 : 1;
      part(() => {
        cyl(x, 9, w, b - 9, marble);
        for (let i = x + 1.6; i < x + w - 1; i += 1.8) { line(i, 13, i, b - 5, STL[5], 0.25); line(i + 0.55, 13, i + 0.55, b - 5, STL[13], 0.2); }
        box(x - e, 6, w + e * 2, 4, GOLD, metal, 0.4);
        box(x - e, b - 3, w + e * 2, 4, GOLD, metal, 0.4);
        rect(x, 10.2, w, 1, GOLD[6]); rect(x, b - 4.4, w, 1, GOLD[9]);
      });
    }
    part(() => { box(6, 6, 58, 3, WOOD, wood, 0.3); line(6.4, 8.8, 63, 8.8, GOLD[10], 0.4); });
  });
  function scene(f, t, ph) {
    put(hall, 0, 0, 0);
    const wide = Math.sin(ph) * 1.5;
    shape(10, 18, 60, 60, (u, v, x, y) => {
      const l = 30 - (v - 17) * 0.75, r = 30 - (v - 17) * 0.45 + wide;
      const l2 = 40 + (v - 17) * 0.45 - wide, r2 = 40 + (v - 17) * 0.75;
      const inside = (u >= l && u <= r) || (u >= l2 && u <= r2);
      if (!inside || B4[(y & 3) * 4 + (x & 3)] > 0.3) return 0;
      const c = fb.d[y * S + x];
      return (((c & 0xfefefe) >>> 1) + 0x506878 | 0xff000000) >>> 0;
    }, true);
    for (const x of [18, 47]) {
      part(() => {
        shape(x - 1.5, 9.4, x + 8.5, 33, (u, v, px, py) => {
          const d = v > 14 ? Math.sin(v * 0.3 - ph * 2 + x) * 0.8 : 0;
          const s = u - d - x + 0.5;
          if (s < 0 || s >= 7) return 0;
          if (v > 28 && Math.abs(s - 3.5) < (v - 28) * 0.8) return 0;
          if (s < 0.6 || s > 6.4) return pick(GOLD, 0.55, px, py);
          return pick(RED, 0.52 + Math.sin(s * 1.9 + d * 1.4) * 0.22 + cloth(u, v) * 0.6, px, py);
        });
        box(x - 1, 8, 9, 2, GOLD, metal, 0.3);
      });
      const e = Math.sin(19 * 0.3 - ph * 2 + x) * 0.8, ex = x + 3 + e;
      poly([[ex - 2.6, 16.4], [ex - 1.2, 18.2], [ex, 15.6], [ex + 1.2, 18.2], [ex + 2.6, 16.4], [ex + 2, 21], [ex - 2, 21]], GOLD);
      dot(ex, 23, GOLD[9], 0.7);
    }
    for (const q of [[18, 48], [52, 48], [23, 37], [47, 37]]) {
      const x = q[0], y = q[1], big = y > 40;
      part(() => {
        box(x - 0.9, y, 2.8, big ? 9 : 5, GOLD.slice(1, 13), metal, 0.3);
        box(x - 3, y + (big ? 9 : 5), 7, 2.2, GOLD, metal, 0.8);
        box(x - 2, y - 1, 5, 2, GOLD, metal, 0.4);
        box(x - 0.8, y - (big ? 5 : 3), 2.6, big ? 4 : 2, CRM, null, 0.3);
      });
      const fl = (f + x) % 6, top = y - (big ? 6 : 4);
      const lean = fl < 2 ? 0 : fl < 4 ? -0.6 : 0.6;
      const cx = x + 0.5;
      part(() => {
        seg(cx, top - 0.6, cx + lean, top - 4, 1.5, 0.2, ORG.slice(7, 16));
        ell(cx, top - 1.2, 0.8, 1.2, GOLD[15]);
      }, 0);
      if (big) for (const s of [[-4, -3], [4, -3], [0, -12]]) if ((fl + s[0] + 6) % 3) glint(x + s[0], top + s[1], GOLD[12]);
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
return throne_hall_carpet_hi;
},
function(){
const sea_stack_hi = (() => {
  // 海に立つ奇岩　12fps・48コマ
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

  const crag = R("0c0810 1c1016 341c1c 4e2c22 744430 a06840 cc9a68");
  const rock = bake(() => {
    part(() => {
      poly([[18, 58], [21, 47], [20, 40], [25, 33], [23, 26], [27, 18], [30, 13], [39, 12], [45, 17], [44, 25], [48, 31], [46, 39], [51, 46], [53.4, 58]], (u, v, l, x, y) => {
        const n = Math.sin(u * 0.9 + Math.sin(v * 0.5) * 2) + Math.sin(v * 0.8 + u * 0.3);
        const strata = Math.sin(v * 2.3 + u * 0.35 + vn(u * 0.3, v * 0.3) * 4);
        let q = (u < 29 ? 0.66 : u < 38 ? 0.46 : 0.28) + n * 0.09 + stone(u * 1.2, v * 1.2) * 0.8 + (strata > 0.82 ? -0.16 : strata < -0.86 ? 0.12 : 0);
        return pick(crag, q, x, y);
      });
    });
    for (const q of [[[29, 22], [33, 30], [31, 39]], [[41, 27], [38, 36], [41, 47]], [[26, 42], [29, 48], [27, 55]], [[35, 18], [34, 23], [37, 28]], [[45, 44], [43, 50], [46, 56]]]) {
      path(q, 0.45, 0.3, crag[1]);
      line(q[0][0] - 0.8, q[0][1], q[1][0] - 0.8, q[1][1], crag[11], 0.3);
      line(q[1][0] - 0.8, q[1][1], q[2][0] - 0.8, q[2][1], crag[9], 0.25);
    }
    for (const q of [[22, 34, 8], [39, 33, 8], [24, 46, 6], [36, 44, 7], [29, 25, 5]]) {
      line(q[0], q[1], q[0] + q[2], q[1] + 1, crag[12], 0.35); line(q[0] + 0.3, q[1] + 0.9, q[0] + q[2], q[1] + 1.9, crag[2], 0.45);
    }
    part(() => {
      ell(30, 14, 6.6, 4.6, GRN); ell(40, 14, 6.6, 4.6, GRN.slice(0, 13)); ell(35, 10, 7.1, 5.1, GRN);
      for (const q of [[27, 16, 4], [43.4, 17, 5], [34, 17, 3], [38, 16, 2.4]]) path([[q[0], q[1]], [q[0] + 0.5, q[1] + q[2] / 2], [q[0], q[1] + q[2]]], 0.8, 0.35, GRN.slice(2, 12));
      for (let k = 0; k < 70; k++) {
        const a = k * 2.4, r = Math.sqrt((k + 0.5) / 70);
        const x = 35 + Math.cos(a) * r * 11.4, y = 12.6 + Math.sin(a) * r * 5.8;
        const lv = 8 - (x - 35) * 0.25 - (y - 12) * 0.7 + (h2(k, 1) - 0.5) * 3;
        const c = Math.max(3, Math.min(14, Math.round(lv)));
        line(x - 0.8, y + 0.2, x, y - 0.6, GRN[c], 0.3); line(x, y - 0.6, x + 0.8, y + 0.2, GRN[Math.max(2, c - 2)], 0.3);
      }
    });
  });
  function scene(f, t, ph) {
    part(() => {
      shape(7.5, 46, 62.5, 60.5, (u, v, x, y) => {
        const top = 50 + Math.sin(u * 0.35 + ph * 2) * 1.5;
        if (v < top) return 0;
        const d = v - top;
        return pick(BLU, (d < 0.8 ? 0.62 : 0.32) - d * 0.012 + (Math.sin(u * 1.4 + d * 2 - ph * 4) > 0.8 ? 0.16 : 0), x, y);
      });
    });
    put(rock);
    part(() => {
      shape(4.5, 50, 64.5, 63.6, (u, v, x, y) => {
        const top = 54 + Math.sin(u * 0.3 - ph * 3) * 2.4;
        const bot = 63.5 - (u < 8 ? (8 - u) * 2 : u > 61 ? (u - 61) * 2 : 0);
        if (v < top || v > bot) return 0;
        const d = v - top;
        if (d < 0.9) return pick(BLU, 0.92, x, y);
        const crest = Math.sin(u * 0.75 + d * 1.5 - ph * 6 + vn(u * 0.3, v * 0.5) * 3);
        let q = 0.7 - d * 0.07 + (crest > 0.82 ? 0.24 : crest < -0.8 ? -0.1 : 0);
        if (d < 2.6 && vn(u * 1.8 - Math.sin(ph) * 2.4, v * 1.8) > 0.62) q += 0.26;
        return pick(BLU, Math.max(0.12, q), x, y);
      });
    });
    const surge = (Math.sin(ph * 3) + 1) / 2;
    const foam = (u, v, l, x, y) => pick(WHT, l * 0.5 + 0.5 + (vn(u * 1.6, v * 1.6) - 0.5) * 0.4, x, y);
    for (const s of [[19, -1], [52, 1]]) {
      const x = s[0], d = s[1];
      part(() => {
        ell(x, 55, 5 + surge * 2, 3 + surge * 2.4, foam);
        ell(x + d * 5, 56, 3 + surge, 2 + surge * 1.4, foam);
        ell(x - d * 4, 56, 3.4, 2.4 + surge, foam);
        for (let k = 0; k < 4; k++) ell(x + (k - 1.5) * 2.6, 53.4 - surge * 2.6 + (k % 2) * 1.2, 1.4 + surge * 0.5, 1.4 + surge * 0.5, foam);
      });
      for (let k = 0; k < 5; k++) {
        const u = (t * 3 + k / 5 + (d > 0 ? 0.3 : 0)) % 1;
        const px = x + d * (k * 2 - 2) + d * u * 6, py = 52 - Math.sin(u * Math.PI) * (6 + k % 3 * 3);
        glint(px, py, W, 3); glint(px + 0.8, py + 0.6, BLU[12], 2); glint(px - d * 0.8, py + 1.6, BLU[10], 1);
      }
    }
    for (let x = 28; x < 46; x += 3) ell(x, 55.5 + Math.sin(x + ph * 3), 2.2, 1.6, foam);
    for (let k = 0; k < 3; k++) {
      const a = ph + k * TAU / 3;
      const x = 35 + Math.cos(a) * 24, y = 22 + Math.sin(a) * 9 + (k - 1) * 3;
      const flap = Math.sin(ph * 4 + k * 1.6);
      const dir = Math.sin(a) > 0 ? -1 : 1;
      part(() => {
        for (const s of [-1, 1]) {
          path([[x + s * 0.6, y], [x + s * 2.8, y - flap * 2.2 - 0.5], [x + s * 5.6, y - flap * 1.4 + 0.4]], 0.95, 0.35, WHT);
          line(x + s * 4.4, y - flap * 1.6 + 0.2, x + s * 5.8, y - flap * 1.4 + 0.5, STL[4], 0.35);
        }
        ell(x, y + 0.2, 1.9, 1.3, WHT);
        ell(x + dir * 1.6, y - 0.4, 1, 0.95, WHT[14]);
        line(x + dir * 2.4, y - 0.3, x + dir * 3.4, y, ORG[9], 0.35);
        dot(x + dir * 1.8, y - 0.6, BK, 0.3);
      });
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
return sea_stack_hi;
}
]);
