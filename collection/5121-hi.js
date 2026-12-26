window.pixelBatch("5121-hi",[
function(){
const deck_chair_hi = (() => {
  // 縞布のデッキチェア　12fps・48コマ
  const GRID = 76, MX = 2, MY = 4;
  const S = 164, Z = S / GRID, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), layer = new Uint32Array(N);
  let g = fb;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const HOLE = 1;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  // 暗→明の色列を補間して段階をつくる
  function mat(list, tex, steps) {
    const src = list.split(" ").map((h) => parseInt(h, 16)), n = steps || 10, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[Math.min(src.length - 1, k + 1)];
      const ch = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(ch(16), ch(8), ch(0));
    }
    return { r, tex: tex || 0 };
  }
  const RAMP = {
    steel: "3b3a58 4a4a68 767c9c a9b2cc dae2f2 ffffff",
    red: "4a081c 5e0c22 931732 c9263a ee4b45 ff8d72 ffc0a4",
    gold: "6a3214 87461a c57c1e f8b62c ffdf55 fff5b4",
    wood: "331816 4a2420 743a24 a45b2d cd8a46 ecba74",
    skin: "7e3c38 a85a48 d98e6c f5bc92 ffdfc0 ffeeda",
    blue: "151c4a 1d2a64 2a4f9c 3b82d0 6ab9f0 baeaff",
    green: "0d2a2a 133f34 1f6b40 37a04a 78cc50 c6ee7c",
    purple: "33083c 4a1052 7d1a78 b52c98 e552b0 ff9ed8",
    dark: "100c18 17121f 2b2538 423b55 615a78 8b85a2",
    bone: "6e5250 a2826c cfb494 eedcba fff6e2 ffffff",
    teal: "103f50 1a5f6c 2aa3a2 80ded2 c8f8ec",
    pink: "8c2c54 d85a78 f68b9c ffc2c4 ffe4e2",
    glass: "3b82d0 6ab9f0 baeaff e4f8ff ffffff",
    white: "767c9c a9b2cc c8d0e4 dae2f2 f0f4fc ffffff",
    cream: "c57c1e e8b860 f8dc94 ffefc0 fff9e4"
  };
  const MC = {};
  // 材質: tex 0樹脂 1金属(横目) 2金属(縦目) 3木(横目) 4木(縦目) 5布 6石・骨 7肌 8紙 9光沢
  function M(name, tex) {
    const k = name + (tex || 0);
    return MC[k] || (MC[k] = mat(RAMP[name], tex));
  }
  const C = {};
  function c(h) { return C[h] || (C[h] = hex(h)); }

  const PL = {
    1: "4a4a68", 2: "767c9c", 3: "a9b2cc", 4: "dae2f2", 5: "ffffff", K: "251728",
    a: "5e0c22", b: "931732", c: "c9263a", d: "ee4b45", e: "ff8d72", m: "87461a",
    n: "c57c1e", o: "f8b62c", p: "ffdf55", q: "fff5b4", f: "4a2420", g: "743a24",
    h: "a45b2d", i: "cd8a46", j: "ecba74", s: "a85a48", t: "d98e6c", u: "f5bc92",
    v: "ffdfc0", A: "1d2a64", B: "2a4f9c", C: "3b82d0", D: "6ab9f0", E: "baeaff",
    F: "133f34", G: "1f6b40", H: "37a04a", I: "78cc50", J: "c6ee7c", M: "4a1052",
    N: "7d1a78", O: "b52c98", P: "e552b0", Q: "ff9ed8", V: "17121f", W: "2b2538",
    X: "423b55", Y: "615a78", Z: "8b85a2", r: "a2826c", k: "cfb494", l: "eedcba",
    w: "fff6e2", x: "1a5f6c", y: "2aa3a2", z: "80ded2", R: "d85a78", S: "f68b9c",
    T: "ffc2c4"
  };
  function P(k) { return c(PL[k]); }

  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 16) / 65535; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = NT[(xi * 57 + yi * 131) & 4095], b = NT[(xi * 57 + 57 + yi * 131) & 4095];
    const d = NT[(xi * 57 + yi * 131 + 131) & 4095], e = NT[(xi * 57 + 57 + yi * 131 + 131) & 4095];
    return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    switch (m.tex) {
      case 0: v += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.05; break;
      case 1: v += (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.17; break;
      case 2: v += (vn(lx * 3.2, ly * 0.25) - 0.5) * 0.17; break;
      case 3: case 4: {
        const a = m.tex === 3 ? lx : ly, b = m.tex === 3 ? ly : lx;
        const q = b * 0.75 + vn(a * 0.1, b * 0.35) * 3.2;
        const fr = q - Math.floor(q);
        v += (fr < 0.2 ? -0.14 : fr > 0.82 ? 0.06 : 0) + (vn(a * 0.6, b * 3) - 0.5) * 0.09;
        break;
      }
      case 5: v += (x % 3 === 0 ? -0.055 : 0) + (y % 3 === 0 ? 0.05 : 0) + (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.08; break;
      case 6: {
        const s = vn(lx * 1.7 + 9, ly * 1.7 + 4);
        v += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.17 + (s > 0.76 ? -0.13 : s < 0.2 ? 0.06 : 0);
        break;
      }
      case 7: v += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.06; break;
      case 8: v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.07; break;
    }
    const n = m.r.length - 1;
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] / 16 * 0.8 + 0.1);
    k = k < 0 ? 0 : k > n ? n : k;
    return m.r[k];
  }
  function lit(nx, ny, nz) {
    const d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    return 0.12 + 0.8 * d + (d > 0.93 ? (d - 0.93) * 2.6 : 0);
  }

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function scrX(x, y) { return (MX + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function scrY(x, y) { return (MY + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  // 設計座標の範囲を画素ごとに塗る。fnは色(0=塗らない, HOLE=くり抜き)を返す
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = k & 1 ? x1 : x0, v = k & 2 ? y1 : y0, X = scrX(u, v), Y = scrY(u, v);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(h));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - MY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - MX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const q = fn(lx, ly, x, y);
        if (q) { g[i] = q === HOLE ? 0 : q; mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias, clip) {
    rx += 0.3; ry += 0.3;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d)) + (bias || 0);
      if (nx + ny > 0.9 && d > 0.7) v += 0.12;
      return col(m, v, lx, ly, x, y);
    }, clip);
  }
  // ベタ塗りの楕円
  function oval(cx, cy, rx, ry, q, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : q;
    }, clip);
  }
  // 角丸の板や箱（縁に面取りの陰影）
  function box(x, y, w, h, m, r, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const q = Math.min(r === undefined ? 1 : r, w / 2, h / 2), bv = Math.max(0.55, Math.min(1.7, Math.min(w, h) * 0.2));
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = w / 2 - q, hh = h / 2 - q;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
      const ex = ax > 0 ? ax : 0, ey = ay > 0 ? ay : 0;
      const d = Math.hypot(ex, ey) + Math.min(Math.max(ax, ay), 0) - q;
      if (d > 0) return 0;
      let v = 0.64 - 0.2 * ((lx - x0) / w + (ly - y0) / h - 1) + (bias || 0);
      if (d > -bv) {
        let nx = 0, ny = 0;
        if (ax > 0 && ay > 0) { const n = Math.hypot(ax, ay); nx = ax / n; ny = ay / n; }
        else if (ax > ay) nx = 1; else ny = 1;
        if (lx < cx) nx = -nx; if (ly < cy) ny = -ny;
        v += -nx * 0.2 - ny * 0.3;
      }
      return col(m, v, lx, ly, px, py);
    });
  }
  // 円柱（horiz が真なら横倒し）
  function cyl(x, y, w, h, m, horiz, bias) {
    const x0 = x - 0.5, y0 = y - 0.5;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, px, py) => {
      const t = horiz ? (ly - y0) / h : (lx - x0) / w;
      const n = Math.max(-1, Math.min(1, t * 2 - 1));
      let v = lit(horiz ? 0 : n, horiz ? n : -0.1, Math.sqrt(1 - n * n)) + (bias || 0);
      if (t > 0.2 && t < 0.32) v += 0.14;
      if (t > 0.9) v += 0.1;
      if (!horiz && ly - y0 < 0.7) v += 0.16;
      return col(m, v, lx, ly, px, py);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias, clip) {
    r0 += 0.2; r1 += 0.2;
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const nx = (px * CA - py * SA) / r, ny = (px * SA + py * CA) / r;
      return col(m, lit(nx, ny, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + (bias || 0), lx, ly, x, y);
    }, clip);
  }
  // 連続する折れ線の丸棒
  function tube(pts, r, m, bias) {
    for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, m, bias);
  }
  // 多角形。fn(lx,ly)で明るさを加減する。bvは面取りの幅
  function poly(p, m, fn, bv, bias) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sign = area > 0 ? 1 : -1, w = e - a || 1, hh = h - b || 1, bw = bv === undefined ? 1.2 : bv;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, sign * dy / L, -sign * dx / L];
    });
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 0.64 - 0.18 * ((lx - a) / w + (ly - b) / hh - 1) + (bias || 0);
      if (bw > 0) {
        let best = bw * bw, ed = null;
        for (let i = 0; i < E.length; i++) {
          const s = E[i];
          let t = ((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3], d = px * px + py * py;
          if (d < best) { best = d; ed = s; }
        }
        if (ed) v += -ed[5] * 0.2 - ed[6] * 0.28;
      }
      if (fn) v += fn(lx, ly);
      return col(m, v, lx, ly, x, y);
    });
  }
  // 線（wは画素の太さ）
  function line(x0, y0, x1, y1, q, w) {
    const X0 = scrX(x0, y0), Y0 = scrY(x0, y0), X1 = scrX(x1, y1), Y1 = scrY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), t = w || 2;
    for (let k = 0; k <= n; k++) block(Math.round(X0 + (X1 - X0) * k / n - t / 2), Math.round(Y0 + (Y1 - Y0) * k / n - t / 2), t, t, q);
  }
  function block(x, y, w, h, q) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        if (i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
        g[j * S + i] = q; mark(i, j);
      }
    }
  }
  function dot(x, y, q, w) {
    const t = w || 2;
    block(Math.round(scrX(x, y) - t / 2), Math.round(scrY(x, y) - t / 2), t, t, q);
  }
  function ink(q) {
    return pack(16 + (q & 255) * 0.22 | 0, 9 + ((q >> 8) & 255) * 0.17 | 0, 26 + ((q >> 16) & 255) * 0.24 | 0);
  }
  // 層を下の絵へ重ね、重なる縁には輪郭線を引く
  function comp(src, x0, y0, x1, y1, dx, dy, dst) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      const ty = y + dy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const tx = x + dx;
        if (tx < 1 || tx > S - 2) continue;
        const i = y * S + x, j = ty * S + tx, q = src[i];
        if (q) dst[j] = q;
        else if (dst[j]) {
          const n = src[i - S] || src[i + S] || src[i - 1] || src[i + 1];
          if (n) dst[j] = ink(n);
        }
      }
    }
    mark(Math.max(1, x0 - 1 + dx), Math.max(1, y0 - 1 + dy));
    mark(Math.min(S - 2, x1 + 1 + dx), Math.min(S - 2, y1 + 1 + dy));
  }
  // 重なる部品をまとめて描く
  function part(fn) {
    const under = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const a = bx0, b = by0, e = bx1, h = by1;
    g = under; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (e < 0) return;
    comp(layer, a, b, e, h, 0, 0, under);
    for (let y = b; y <= h; y++) layer.fill(0, y * S + a, y * S + e + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const d = new Uint32Array(N), under = g;
    xf();
    g = d; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const s = { d, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    g = under; xf();
    return s;
  }
  function stamp(s, dx, dy) {
    comp(s.d, s.x0, s.y0, s.x1, s.y1, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), g);
  }
  // 焼いた層を回転して重ねる（支点は設計座標）
  function spin(s, a, ox, oy, dx, dy) {
    if (!a) { stamp(s, dx, dy); return; }
    const cx = (ox + MX + 0.5) * Z, cy = (oy + MY + 0.5) * Z, tx = (dx || 0) * Z, ty = (dy || 0) * Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? s.x1 + 1 : s.x0) - cx, v = (k & 2 ? s.y1 + 1 : s.y0) - cy;
        const X = cx + tx + u * ca - v * sa, Y = cy + ty + u * sa + v * ca;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
        for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
          const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
          const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
          if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
          const q = s.d[sy * S + sx];
          if (q) { g[y * S + x] = q; mark(x, y); }
        }
      }
    });
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }
  // きらめき（rは設計座標の長さ）
  function spark(x, y, r, c1, c2) {
    fx(() => {
      const X = Math.round(scrX(x, y)), Y = Math.round(scrY(x, y)), L = Math.round(r * Z + 1);
      for (let k = 1; k <= L; k++) {
        const q = k > L * 0.55 ? c1 : c2;
        const t = k < L * 0.35 ? 2 : 1;
        block(X - k, Y - (t >> 1), 1, t, q); block(X + k, Y - (t >> 1), 1, t, q);
        block(X - (t >> 1), Y - k, t, 1, q); block(X - (t >> 1), Y + k, t, 1, q);
      }
      block(X - 1, Y - 1, 3, 3, c2);
    });
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let q = fb[i];
        if (!q) {
          const n = fb[i + S] || fb[i - 1] || fb[i + 1] || fb[i - S];
          if (n) q = ink(n);
        }
        data[i] = top[i] || q;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const woodD = M("wood", 4), woodM = M("wood", 3), white = M("white", 5), blue = M("blue", 5), straw = M("gold", 5), red = M("red", 5);
  const rear = bake(() => {
    part(() => {
      seg(41, 9, 52, 61, 1.7, 1.7, woodD, -0.2);
      seg(44, 27, 20, 61, 1.7, 1.7, woodD, -0.2);
      seg(35, 43, 50, 49, 1.2, 1.2, woodM, -0.22);
    });
  });
  const frontF = bake(() => {
    part(() => {
      seg(6, 10, 42, 10, 2.3, 2.3, woodM, 0.04);
      seg(18, 54, 52, 51, 2.3, 2.3, woodM, 0.02);
    });
    part(() => { seg(7, 11, 22, 62, 2.1, 2.1, woodD); });
    part(() => {
      seg(20, 37, 5, 62, 2.1, 2.1, woodD);
      seg(17, 39, 38, 36, 1.9, 1.9, woodM, 0.06);
      seg(38, 36, 40, 44, 1.4, 1.4, woodD);
    });
    for (const p of [[14, 36], [20, 38], [38, 36]]) {
      ell(p[0], p[1], 1.5, 1.5, M("steel", 9));
      line(p[0] - 0.7, p[1] + 0.3, p[0] + 0.7, p[1] - 0.3, P("1"), 1);
    }
  });
  const hat = bake(() => {
    part(() => {
      shape(39.6, 16.6, 64.4, 41.4, (x, y, px, py) => {
        const dx = x - 52, dy = y - 29, d = Math.hypot(dx, dy);
        if (d > 12.3) return 0;
        const a = Math.atan2(dy, dx);
        const braid = ((d % 2.2) < 0.6 ? -0.16 : 0) + (Math.sin(a * 36 + Math.floor(d / 2.2) * 2) > 0.4 ? 0.12 : -0.04);
        return col(straw, 0.6 - (dx + dy) / 24 * 0.3 + braid + (d > 11.4 ? -0.12 : 0), x, y, px, py);
      });
    });
    part(() => {
      ell(52, 29, 6.4, 6.4, straw, 0.1);
      shape(45, 22, 59, 36, (x, y, px, py) => {
        const d = Math.hypot(x - 52, y - 29);
        return d < 6.7 && d > 4.5 && y > 28 ? col(red, 0.62 - (x - 52) / 14 * 0.3, x, y, px, py) : 0;
      });
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; dot(52 + Math.cos(a) * 3, 29 + Math.sin(a) * 3, P("n"), 1); }
    });
    part(() => {
      seg(55, 34, 57, 42, 1.4, 1.7, red, -0.06);
      seg(54, 34, 52, 40, 1.4, 1.1, red, 0.06);
    });
  });

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const puff = 2.5 + 2.5 * Math.sin(ph * 2);
    stamp(rear);
    part(() => {
      const L = [], R = [];
      for (let k = 0; k <= 10; k++) {
        const u = k / 10;
        const bulge = Math.sin(u * Math.PI) * puff;
        const sag = u * u * 9;
        L.push([9 + u * 9 - bulge + sag * 0.2, 10 + u * 40 + sag * 0.3]);
        R.push([39 + u * 9 - bulge * 0.7 + sag * 0.2, 10 + u * 37 + sag * 0.3]);
      }
      const p = L.concat(R.slice().reverse());
      shape(2, 9, 56, 58, (x, y, px, py) => {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) return 0;
        const u = Math.max(0, Math.min(1, (y - 11) / 41));
        const left = 9 + u * 9 - Math.sin(u * Math.PI) * puff * 0.85 + u * u * 1.8;
        const w = (x - left) / 30;
        const stripe = Math.floor(w * 7), fr = w * 7 - stripe;
        let v = 0.62 + Math.cos((u - 0.42) * 4.4) * (0.1 + puff * 0.028) - w * 0.18;
        if (u > 0.82) v -= 0.22;
        if (w > 0.9 || w < 0.05) v -= 0.12;
        v += Math.sin(w * 11 + u * 3) * 0.06;
        if (fr < 0.09 || fr > 0.91) v -= 0.1;
        return col(((stripe % 2) + 2) % 2 ? white : blue, v, x, y, px, py);
      });
    });
    stamp(frontF);
    const th = 0.22 * Math.sin(ph * 2 + 0.6);
    line(42, 10, 54, 18, P("r"), 2);
    spin(hat, th, 54, 17, 2, 2);
    xf();
    fx(() => {
      const p = f % 16;
      for (const [x, y] of [[44, 4], [52, 55]]) {
        line(x + p * 0.4, y, x + 7 + p * 0.4, y, P("D"), 2);
        line(x + 7 + p * 0.4, y, x + 8.4 + p * 0.4, y - 1.2, P("D"), 2);
        line(x + 8.4 + p * 0.4, y - 1.2, x + 7 + p * 0.4, y - 2.2, P("E"), 2);
      }
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    fb.fill(0);
    top.fill(0);
    g = fb;
    xf();
    scene(f);
    flush();
    return canvas;
  };
})();
return deck_chair_hi;
},
function(){
const barrel_table_hi = (() => {
  // 酒樽の丸テーブル　12fps・48コマ
  const GRID = 72, MX = 1, MY = 2;
  const S = 164, Z = S / GRID, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), layer = new Uint32Array(N);
  let g = fb;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const HOLE = 1;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  // 暗→明の色列を補間して段階をつくる
  function mat(list, tex, steps) {
    const src = list.split(" ").map((h) => parseInt(h, 16)), n = steps || 10, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[Math.min(src.length - 1, k + 1)];
      const ch = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(ch(16), ch(8), ch(0));
    }
    return { r, tex: tex || 0 };
  }
  const RAMP = {
    steel: "3b3a58 4a4a68 767c9c a9b2cc dae2f2 ffffff",
    red: "4a081c 5e0c22 931732 c9263a ee4b45 ff8d72 ffc0a4",
    gold: "6a3214 87461a c57c1e f8b62c ffdf55 fff5b4",
    wood: "331816 4a2420 743a24 a45b2d cd8a46 ecba74",
    skin: "7e3c38 a85a48 d98e6c f5bc92 ffdfc0 ffeeda",
    blue: "151c4a 1d2a64 2a4f9c 3b82d0 6ab9f0 baeaff",
    green: "0d2a2a 133f34 1f6b40 37a04a 78cc50 c6ee7c",
    purple: "33083c 4a1052 7d1a78 b52c98 e552b0 ff9ed8",
    dark: "100c18 17121f 2b2538 423b55 615a78 8b85a2",
    bone: "6e5250 a2826c cfb494 eedcba fff6e2 ffffff",
    teal: "103f50 1a5f6c 2aa3a2 80ded2 c8f8ec",
    pink: "8c2c54 d85a78 f68b9c ffc2c4 ffe4e2",
    glass: "3b82d0 6ab9f0 baeaff e4f8ff ffffff",
    white: "767c9c a9b2cc c8d0e4 dae2f2 f0f4fc ffffff",
    cream: "c57c1e e8b860 f8dc94 ffefc0 fff9e4"
  };
  const MC = {};
  // 材質: tex 0樹脂 1金属(横目) 2金属(縦目) 3木(横目) 4木(縦目) 5布 6石・骨 7肌 8紙 9光沢
  function M(name, tex) {
    const k = name + (tex || 0);
    return MC[k] || (MC[k] = mat(RAMP[name], tex));
  }
  const C = {};
  function c(h) { return C[h] || (C[h] = hex(h)); }

  const PL = {
    1: "4a4a68", 2: "767c9c", 3: "a9b2cc", 4: "dae2f2", 5: "ffffff", K: "251728",
    a: "5e0c22", b: "931732", c: "c9263a", d: "ee4b45", e: "ff8d72", m: "87461a",
    n: "c57c1e", o: "f8b62c", p: "ffdf55", q: "fff5b4", f: "4a2420", g: "743a24",
    h: "a45b2d", i: "cd8a46", j: "ecba74", s: "a85a48", t: "d98e6c", u: "f5bc92",
    v: "ffdfc0", A: "1d2a64", B: "2a4f9c", C: "3b82d0", D: "6ab9f0", E: "baeaff",
    F: "133f34", G: "1f6b40", H: "37a04a", I: "78cc50", J: "c6ee7c", M: "4a1052",
    N: "7d1a78", O: "b52c98", P: "e552b0", Q: "ff9ed8", V: "17121f", W: "2b2538",
    X: "423b55", Y: "615a78", Z: "8b85a2", r: "a2826c", k: "cfb494", l: "eedcba",
    w: "fff6e2", x: "1a5f6c", y: "2aa3a2", z: "80ded2", R: "d85a78", S: "f68b9c",
    T: "ffc2c4"
  };
  function P(k) { return c(PL[k]); }

  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 16) / 65535; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = NT[(xi * 57 + yi * 131) & 4095], b = NT[(xi * 57 + 57 + yi * 131) & 4095];
    const d = NT[(xi * 57 + yi * 131 + 131) & 4095], e = NT[(xi * 57 + 57 + yi * 131 + 131) & 4095];
    return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    switch (m.tex) {
      case 0: v += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.05; break;
      case 1: v += (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.17; break;
      case 2: v += (vn(lx * 3.2, ly * 0.25) - 0.5) * 0.17; break;
      case 3: case 4: {
        const a = m.tex === 3 ? lx : ly, b = m.tex === 3 ? ly : lx;
        const q = b * 0.75 + vn(a * 0.1, b * 0.35) * 3.2;
        const fr = q - Math.floor(q);
        v += (fr < 0.2 ? -0.14 : fr > 0.82 ? 0.06 : 0) + (vn(a * 0.6, b * 3) - 0.5) * 0.09;
        break;
      }
      case 5: v += (x % 3 === 0 ? -0.055 : 0) + (y % 3 === 0 ? 0.05 : 0) + (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.08; break;
      case 6: {
        const s = vn(lx * 1.7 + 9, ly * 1.7 + 4);
        v += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.17 + (s > 0.76 ? -0.13 : s < 0.2 ? 0.06 : 0);
        break;
      }
      case 7: v += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.06; break;
      case 8: v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.07; break;
    }
    const n = m.r.length - 1;
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] / 16 * 0.8 + 0.1);
    k = k < 0 ? 0 : k > n ? n : k;
    return m.r[k];
  }
  function lit(nx, ny, nz) {
    const d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    return 0.12 + 0.8 * d + (d > 0.93 ? (d - 0.93) * 2.6 : 0);
  }

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function scrX(x, y) { return (MX + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function scrY(x, y) { return (MY + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  // 設計座標の範囲を画素ごとに塗る。fnは色(0=塗らない, HOLE=くり抜き)を返す
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = k & 1 ? x1 : x0, v = k & 2 ? y1 : y0, X = scrX(u, v), Y = scrY(u, v);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(h));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - MY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - MX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const q = fn(lx, ly, x, y);
        if (q) { g[i] = q === HOLE ? 0 : q; mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias, clip) {
    rx += 0.3; ry += 0.3;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d)) + (bias || 0);
      if (nx + ny > 0.9 && d > 0.7) v += 0.12;
      return col(m, v, lx, ly, x, y);
    }, clip);
  }
  // ベタ塗りの楕円
  function oval(cx, cy, rx, ry, q, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : q;
    }, clip);
  }
  // 角丸の板や箱（縁に面取りの陰影）
  function box(x, y, w, h, m, r, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const q = Math.min(r === undefined ? 1 : r, w / 2, h / 2), bv = Math.max(0.55, Math.min(1.7, Math.min(w, h) * 0.2));
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = w / 2 - q, hh = h / 2 - q;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
      const ex = ax > 0 ? ax : 0, ey = ay > 0 ? ay : 0;
      const d = Math.hypot(ex, ey) + Math.min(Math.max(ax, ay), 0) - q;
      if (d > 0) return 0;
      let v = 0.64 - 0.2 * ((lx - x0) / w + (ly - y0) / h - 1) + (bias || 0);
      if (d > -bv) {
        let nx = 0, ny = 0;
        if (ax > 0 && ay > 0) { const n = Math.hypot(ax, ay); nx = ax / n; ny = ay / n; }
        else if (ax > ay) nx = 1; else ny = 1;
        if (lx < cx) nx = -nx; if (ly < cy) ny = -ny;
        v += -nx * 0.2 - ny * 0.3;
      }
      return col(m, v, lx, ly, px, py);
    });
  }
  // 円柱（horiz が真なら横倒し）
  function cyl(x, y, w, h, m, horiz, bias) {
    const x0 = x - 0.5, y0 = y - 0.5;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, px, py) => {
      const t = horiz ? (ly - y0) / h : (lx - x0) / w;
      const n = Math.max(-1, Math.min(1, t * 2 - 1));
      let v = lit(horiz ? 0 : n, horiz ? n : -0.1, Math.sqrt(1 - n * n)) + (bias || 0);
      if (t > 0.2 && t < 0.32) v += 0.14;
      if (t > 0.9) v += 0.1;
      if (!horiz && ly - y0 < 0.7) v += 0.16;
      return col(m, v, lx, ly, px, py);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias, clip) {
    r0 += 0.2; r1 += 0.2;
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const nx = (px * CA - py * SA) / r, ny = (px * SA + py * CA) / r;
      return col(m, lit(nx, ny, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + (bias || 0), lx, ly, x, y);
    }, clip);
  }
  // 連続する折れ線の丸棒
  function tube(pts, r, m, bias) {
    for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, m, bias);
  }
  // 多角形。fn(lx,ly)で明るさを加減する。bvは面取りの幅
  function poly(p, m, fn, bv, bias) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sign = area > 0 ? 1 : -1, w = e - a || 1, hh = h - b || 1, bw = bv === undefined ? 1.2 : bv;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, sign * dy / L, -sign * dx / L];
    });
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 0.64 - 0.18 * ((lx - a) / w + (ly - b) / hh - 1) + (bias || 0);
      if (bw > 0) {
        let best = bw * bw, ed = null;
        for (let i = 0; i < E.length; i++) {
          const s = E[i];
          let t = ((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3], d = px * px + py * py;
          if (d < best) { best = d; ed = s; }
        }
        if (ed) v += -ed[5] * 0.2 - ed[6] * 0.28;
      }
      if (fn) v += fn(lx, ly);
      return col(m, v, lx, ly, x, y);
    });
  }
  // 線（wは画素の太さ）
  function line(x0, y0, x1, y1, q, w) {
    const X0 = scrX(x0, y0), Y0 = scrY(x0, y0), X1 = scrX(x1, y1), Y1 = scrY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), t = w || 2;
    for (let k = 0; k <= n; k++) block(Math.round(X0 + (X1 - X0) * k / n - t / 2), Math.round(Y0 + (Y1 - Y0) * k / n - t / 2), t, t, q);
  }
  function block(x, y, w, h, q) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        if (i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
        g[j * S + i] = q; mark(i, j);
      }
    }
  }
  function dot(x, y, q, w) {
    const t = w || 2;
    block(Math.round(scrX(x, y) - t / 2), Math.round(scrY(x, y) - t / 2), t, t, q);
  }
  function ink(q) {
    return pack(16 + (q & 255) * 0.22 | 0, 9 + ((q >> 8) & 255) * 0.17 | 0, 26 + ((q >> 16) & 255) * 0.24 | 0);
  }
  // 層を下の絵へ重ね、重なる縁には輪郭線を引く
  function comp(src, x0, y0, x1, y1, dx, dy, dst) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      const ty = y + dy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const tx = x + dx;
        if (tx < 1 || tx > S - 2) continue;
        const i = y * S + x, j = ty * S + tx, q = src[i];
        if (q) dst[j] = q;
        else if (dst[j]) {
          const n = src[i - S] || src[i + S] || src[i - 1] || src[i + 1];
          if (n) dst[j] = ink(n);
        }
      }
    }
    mark(Math.max(1, x0 - 1 + dx), Math.max(1, y0 - 1 + dy));
    mark(Math.min(S - 2, x1 + 1 + dx), Math.min(S - 2, y1 + 1 + dy));
  }
  // 重なる部品をまとめて描く
  function part(fn) {
    const under = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const a = bx0, b = by0, e = bx1, h = by1;
    g = under; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (e < 0) return;
    comp(layer, a, b, e, h, 0, 0, under);
    for (let y = b; y <= h; y++) layer.fill(0, y * S + a, y * S + e + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const d = new Uint32Array(N), under = g;
    xf();
    g = d; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const s = { d, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    g = under; xf();
    return s;
  }
  function stamp(s, dx, dy) {
    comp(s.d, s.x0, s.y0, s.x1, s.y1, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), g);
  }
  // 焼いた層を回転して重ねる（支点は設計座標）
  function spin(s, a, ox, oy, dx, dy) {
    if (!a) { stamp(s, dx, dy); return; }
    const cx = (ox + MX + 0.5) * Z, cy = (oy + MY + 0.5) * Z, tx = (dx || 0) * Z, ty = (dy || 0) * Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? s.x1 + 1 : s.x0) - cx, v = (k & 2 ? s.y1 + 1 : s.y0) - cy;
        const X = cx + tx + u * ca - v * sa, Y = cy + ty + u * sa + v * ca;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
        for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
          const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
          const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
          if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
          const q = s.d[sy * S + sx];
          if (q) { g[y * S + x] = q; mark(x, y); }
        }
      }
    });
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }
  // きらめき（rは設計座標の長さ）
  function spark(x, y, r, c1, c2) {
    fx(() => {
      const X = Math.round(scrX(x, y)), Y = Math.round(scrY(x, y)), L = Math.round(r * Z + 1);
      for (let k = 1; k <= L; k++) {
        const q = k > L * 0.55 ? c1 : c2;
        const t = k < L * 0.35 ? 2 : 1;
        block(X - k, Y - (t >> 1), 1, t, q); block(X + k, Y - (t >> 1), 1, t, q);
        block(X - (t >> 1), Y - k, t, 1, q); block(X - (t >> 1), Y + k, t, 1, q);
      }
      block(X - 1, Y - 1, 3, 3, c2);
    });
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let q = fb[i];
        if (!q) {
          const n = fb[i + S] || fb[i - 1] || fb[i + 1] || fb[i - S];
          if (n) q = ink(n);
        }
        data[i] = top[i] || q;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const stave = M("wood", 4), topW = M("wood", 3), iron = M("steel", 1), brass = M("gold", 9), dark = M("dark", 9), beer = M("gold", 9), foam = M("white", 6), glass = M("glass", 9);
  const still = bake(() => {
    part(() => {
      shape(13, 35, 55, 63, (x, y, px, py) => {
        const u = (y - 35) / 28;
        const half = 16 + Math.sin(u * Math.PI) * 5;
        const w = (x - 34) / half;
        if (Math.abs(w) > 1) return 0;
        const a = Math.asin(w) / Math.PI * 9 + 10;
        const seam = a - Math.floor(a) < 0.12;
        const n = w * 0.95;
        let v = lit(n, 0.05, Math.sqrt(1 - n * n)) * 0.82 + 0.06 + (vn(Math.floor(a) * 7.3, 2) - 0.5) * 0.14;
        if (seam) v -= 0.3;
        if (y > 61) v -= 0.18;
        return col(stave, v, x, y, px, py);
      });
      for (const y0 of [41, 55]) {
        shape(12, y0, 56, y0 + 3.2, (x, y, px, py) => {
          const u = (y - 35) / 28;
          const half = 16.5 + Math.sin(u * Math.PI) * 5;
          const w = (x - 34) / half;
          if (Math.abs(w) > 1) return 0;
          const n = w * 0.95;
          return col(iron, lit(n, -0.1, Math.sqrt(1 - n * n)) * 0.7 + (y < y0 + 0.8 ? 0.3 : y > y0 + 2.4 ? -0.16 : 0), x, y, px, py);
        });
        for (const x of [18, 30, 42, 50]) { oval(x, y0 + 1.7, 0.8, 0.8, P("4")); dot(x - 0.3, y0 + 1.4, P("5"), 1); }
      }
    });
    part(() => {
      ell(34, 36, 30, 6.5, topW, -0.3);
      shape(3.6, 26, 64.4, 40, (x, y, px, py) => {
        const d = Math.hypot((x - 34) / 30.3, (y - 33) / 6.8);
        if (d > 1) return 0;
        const rimR = d > 0.91;
        return col(topW, (rimR ? (y < 33 ? 0.86 : 0.74) : 0.6 - (x - 34) / 260 + (Math.abs(((x + 300) % 11) - 5.5) > 5.1 ? -0.2 : 0)), x, y, px, py);
      });
      line(14, 32, 30, 32, P("h"), 1);
      line(36, 36, 52, 36, P("h"), 1);
    });
    // ランタン
    part(() => {
      ell(18, 9, 4.5, 4.5, iron);
      oval(18, 9, 2.7, 2.7, HOLE);
    });
    part(() => {
      box(11, 30, 15, 4, dark, 1);
      poly([[13, 15], [23, 15], [20, 11], [16, 11]], dark, null, 1, 0.1);
      box(10, 13, 17, 4, dark, 1, 0.04);
      line(11, 13, 25, 13, P("Z"), 1);
    });
  });
  const mug = bake(() => {
    part(() => {
      ell(55, 24, 5, 6, glass, 0.02);
      oval(55, 24, 2.5, 3.3, HOLE);
    });
    part(() => {
      box(40, 15, 15, 19, beer, 2, -0.02);
      for (const x of [43.6, 47.6, 51.4]) { line(x, 20, x, 29.6, P("q"), 2); line(x + 1.2, 20, x + 1.2, 29.6, P("n"), 1); }
      box(40, 31, 15, 3, glass, 1);
      line(41.4, 18, 41.4, 30, P("5"), 2);
    });
    part(() => {
      ell(44, 15, 5, 3.8, foam, 0.24);
      ell(50, 14, 5.5, 4.4, foam, 0.26);
      ell(54, 16, 3, 3, foam, 0.16);
      ell(41, 19, 2, 3, foam, 0.14);
    });
  });

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    stamp(still);
    const fl = Math.round(Math.sin(ph * 6) + Math.sin(ph * 4) * 0.6);
    part(() => {
      poly([[13, 15], [23, 15], [25, 24], [23, 30], [13, 30], [11, 24]], beer, (x, y) => (Math.hypot(x - 18, (y - 24) * 0.8) < 4.5 ? 0.16 : -0.06) + (fl > 0 ? 0.04 : 0), 0.8);
    });
    part(() => {
      poly([[18, 17.6 - fl], [21, 23.4], [20.4, 26], [18, 28], [15.6, 26], [15, 23.4]], M("red", 9), null, 0.6, 0.06);
      ell(18, 25, 2.1, 2.8, M("gold", 0), 0.24);
      oval(18, 25.8, 0.9, 1.4, P("5"));
      dot(18 + (fl > 0 ? 1 : 0), 20 - fl, P("o"), 3);
    });
    line(13, 17, 13, 29.4, P("V"), 2);
    line(23, 17, 23, 29.4, P("V"), 2);
    line(15, 17, 15, 21, P("5"), 2);
    fx(() => {
      const r = 11 + (fl > 0 ? 1 : 0);
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * Math.PI * 2 + 0.4;
        if (Math.sin(a) < 0.7) line(18 + Math.cos(a) * r, 22 + Math.sin(a) * r, 18 + Math.cos(a) * (r + 1.2), 22 + Math.sin(a) * (r + 1.2), P("p"), 2);
      }
    });
    stamp(mug);
    for (let k = 0; k < 4; k++) {
      const p = (f + k * 12) % 24;
      const x = 42 + (k * 11) % 15, y = 11 - (k % 2) * 2 - p * 0.2;
      if (p < 16) {
        part(() => {
          ell(x, y, 1.6, 1.6, glass, 0.08);
          dot(x - 0.4, y - 0.4, P("5"), 2);
        });
      } else if (p < 20) {
        spark(x, y, 2, P("4"), P("5"));
      }
    }
    for (let k = 0; k < 3; k++) {
      const y = 29 - ((f + k * 8) % 16) * 0.6;
      oval(42 + k * 5, y, 0.7, 0.7, P("q"));
      dot(43.6 + k * 4.4, y + 4 > 30 ? 22 : y + 4, P("5"), 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    fb.fill(0);
    top.fill(0);
    g = fb;
    xf();
    scene(f);
    flush();
    return canvas;
  };
})();
return barrel_table_hi;
},
function(){
const murphy_bed_hi = (() => {
  // 壁収納の跳ね上げベッド　12fps・48コマ
  const GRID = 76, MX = 3, MY = 2;
  const S = 164, Z = S / GRID, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), layer = new Uint32Array(N);
  let g = fb;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const HOLE = 1;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  // 暗→明の色列を補間して段階をつくる
  function mat(list, tex, steps) {
    const src = list.split(" ").map((h) => parseInt(h, 16)), n = steps || 10, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[Math.min(src.length - 1, k + 1)];
      const ch = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(ch(16), ch(8), ch(0));
    }
    return { r, tex: tex || 0 };
  }
  const RAMP = {
    steel: "3b3a58 4a4a68 767c9c a9b2cc dae2f2 ffffff",
    red: "4a081c 5e0c22 931732 c9263a ee4b45 ff8d72 ffc0a4",
    gold: "6a3214 87461a c57c1e f8b62c ffdf55 fff5b4",
    wood: "331816 4a2420 743a24 a45b2d cd8a46 ecba74",
    skin: "7e3c38 a85a48 d98e6c f5bc92 ffdfc0 ffeeda",
    blue: "151c4a 1d2a64 2a4f9c 3b82d0 6ab9f0 baeaff",
    green: "0d2a2a 133f34 1f6b40 37a04a 78cc50 c6ee7c",
    purple: "33083c 4a1052 7d1a78 b52c98 e552b0 ff9ed8",
    dark: "100c18 17121f 2b2538 423b55 615a78 8b85a2",
    bone: "6e5250 a2826c cfb494 eedcba fff6e2 ffffff",
    teal: "103f50 1a5f6c 2aa3a2 80ded2 c8f8ec",
    pink: "8c2c54 d85a78 f68b9c ffc2c4 ffe4e2",
    glass: "3b82d0 6ab9f0 baeaff e4f8ff ffffff",
    white: "767c9c a9b2cc c8d0e4 dae2f2 f0f4fc ffffff",
    cream: "c57c1e e8b860 f8dc94 ffefc0 fff9e4"
  };
  const MC = {};
  // 材質: tex 0樹脂 1金属(横目) 2金属(縦目) 3木(横目) 4木(縦目) 5布 6石・骨 7肌 8紙 9光沢
  function M(name, tex) {
    const k = name + (tex || 0);
    return MC[k] || (MC[k] = mat(RAMP[name], tex));
  }
  const C = {};
  function c(h) { return C[h] || (C[h] = hex(h)); }

  const PL = {
    1: "4a4a68", 2: "767c9c", 3: "a9b2cc", 4: "dae2f2", 5: "ffffff", K: "251728",
    a: "5e0c22", b: "931732", c: "c9263a", d: "ee4b45", e: "ff8d72", m: "87461a",
    n: "c57c1e", o: "f8b62c", p: "ffdf55", q: "fff5b4", f: "4a2420", g: "743a24",
    h: "a45b2d", i: "cd8a46", j: "ecba74", s: "a85a48", t: "d98e6c", u: "f5bc92",
    v: "ffdfc0", A: "1d2a64", B: "2a4f9c", C: "3b82d0", D: "6ab9f0", E: "baeaff",
    F: "133f34", G: "1f6b40", H: "37a04a", I: "78cc50", J: "c6ee7c", M: "4a1052",
    N: "7d1a78", O: "b52c98", P: "e552b0", Q: "ff9ed8", V: "17121f", W: "2b2538",
    X: "423b55", Y: "615a78", Z: "8b85a2", r: "a2826c", k: "cfb494", l: "eedcba",
    w: "fff6e2", x: "1a5f6c", y: "2aa3a2", z: "80ded2", R: "d85a78", S: "f68b9c",
    T: "ffc2c4"
  };
  function P(k) { return c(PL[k]); }

  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 16) / 65535; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = NT[(xi * 57 + yi * 131) & 4095], b = NT[(xi * 57 + 57 + yi * 131) & 4095];
    const d = NT[(xi * 57 + yi * 131 + 131) & 4095], e = NT[(xi * 57 + 57 + yi * 131 + 131) & 4095];
    return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    switch (m.tex) {
      case 0: v += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.05; break;
      case 1: v += (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.17; break;
      case 2: v += (vn(lx * 3.2, ly * 0.25) - 0.5) * 0.17; break;
      case 3: case 4: {
        const a = m.tex === 3 ? lx : ly, b = m.tex === 3 ? ly : lx;
        const q = b * 0.75 + vn(a * 0.1, b * 0.35) * 3.2;
        const fr = q - Math.floor(q);
        v += (fr < 0.2 ? -0.14 : fr > 0.82 ? 0.06 : 0) + (vn(a * 0.6, b * 3) - 0.5) * 0.09;
        break;
      }
      case 5: v += (x % 3 === 0 ? -0.055 : 0) + (y % 3 === 0 ? 0.05 : 0) + (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.08; break;
      case 6: {
        const s = vn(lx * 1.7 + 9, ly * 1.7 + 4);
        v += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.17 + (s > 0.76 ? -0.13 : s < 0.2 ? 0.06 : 0);
        break;
      }
      case 7: v += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.06; break;
      case 8: v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.07; break;
    }
    const n = m.r.length - 1;
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] / 16 * 0.8 + 0.1);
    k = k < 0 ? 0 : k > n ? n : k;
    return m.r[k];
  }
  function lit(nx, ny, nz) {
    const d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    return 0.12 + 0.8 * d + (d > 0.93 ? (d - 0.93) * 2.6 : 0);
  }

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function scrX(x, y) { return (MX + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function scrY(x, y) { return (MY + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  // 設計座標の範囲を画素ごとに塗る。fnは色(0=塗らない, HOLE=くり抜き)を返す
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = k & 1 ? x1 : x0, v = k & 2 ? y1 : y0, X = scrX(u, v), Y = scrY(u, v);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(h));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - MY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - MX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const q = fn(lx, ly, x, y);
        if (q) { g[i] = q === HOLE ? 0 : q; mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias, clip) {
    rx += 0.3; ry += 0.3;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d)) + (bias || 0);
      if (nx + ny > 0.9 && d > 0.7) v += 0.12;
      return col(m, v, lx, ly, x, y);
    }, clip);
  }
  // ベタ塗りの楕円
  function oval(cx, cy, rx, ry, q, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : q;
    }, clip);
  }
  // 角丸の板や箱（縁に面取りの陰影）
  function box(x, y, w, h, m, r, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const q = Math.min(r === undefined ? 1 : r, w / 2, h / 2), bv = Math.max(0.55, Math.min(1.7, Math.min(w, h) * 0.2));
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = w / 2 - q, hh = h / 2 - q;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
      const ex = ax > 0 ? ax : 0, ey = ay > 0 ? ay : 0;
      const d = Math.hypot(ex, ey) + Math.min(Math.max(ax, ay), 0) - q;
      if (d > 0) return 0;
      let v = 0.64 - 0.2 * ((lx - x0) / w + (ly - y0) / h - 1) + (bias || 0);
      if (d > -bv) {
        let nx = 0, ny = 0;
        if (ax > 0 && ay > 0) { const n = Math.hypot(ax, ay); nx = ax / n; ny = ay / n; }
        else if (ax > ay) nx = 1; else ny = 1;
        if (lx < cx) nx = -nx; if (ly < cy) ny = -ny;
        v += -nx * 0.2 - ny * 0.3;
      }
      return col(m, v, lx, ly, px, py);
    });
  }
  // 円柱（horiz が真なら横倒し）
  function cyl(x, y, w, h, m, horiz, bias) {
    const x0 = x - 0.5, y0 = y - 0.5;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, px, py) => {
      const t = horiz ? (ly - y0) / h : (lx - x0) / w;
      const n = Math.max(-1, Math.min(1, t * 2 - 1));
      let v = lit(horiz ? 0 : n, horiz ? n : -0.1, Math.sqrt(1 - n * n)) + (bias || 0);
      if (t > 0.2 && t < 0.32) v += 0.14;
      if (t > 0.9) v += 0.1;
      if (!horiz && ly - y0 < 0.7) v += 0.16;
      return col(m, v, lx, ly, px, py);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias, clip) {
    r0 += 0.2; r1 += 0.2;
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const nx = (px * CA - py * SA) / r, ny = (px * SA + py * CA) / r;
      return col(m, lit(nx, ny, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + (bias || 0), lx, ly, x, y);
    }, clip);
  }
  // 連続する折れ線の丸棒
  function tube(pts, r, m, bias) {
    for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, m, bias);
  }
  // 多角形。fn(lx,ly)で明るさを加減する。bvは面取りの幅
  function poly(p, m, fn, bv, bias) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sign = area > 0 ? 1 : -1, w = e - a || 1, hh = h - b || 1, bw = bv === undefined ? 1.2 : bv;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, sign * dy / L, -sign * dx / L];
    });
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 0.64 - 0.18 * ((lx - a) / w + (ly - b) / hh - 1) + (bias || 0);
      if (bw > 0) {
        let best = bw * bw, ed = null;
        for (let i = 0; i < E.length; i++) {
          const s = E[i];
          let t = ((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3], d = px * px + py * py;
          if (d < best) { best = d; ed = s; }
        }
        if (ed) v += -ed[5] * 0.2 - ed[6] * 0.28;
      }
      if (fn) v += fn(lx, ly);
      return col(m, v, lx, ly, x, y);
    });
  }
  // 線（wは画素の太さ）
  function line(x0, y0, x1, y1, q, w) {
    const X0 = scrX(x0, y0), Y0 = scrY(x0, y0), X1 = scrX(x1, y1), Y1 = scrY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), t = w || 2;
    for (let k = 0; k <= n; k++) block(Math.round(X0 + (X1 - X0) * k / n - t / 2), Math.round(Y0 + (Y1 - Y0) * k / n - t / 2), t, t, q);
  }
  function block(x, y, w, h, q) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        if (i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
        g[j * S + i] = q; mark(i, j);
      }
    }
  }
  function dot(x, y, q, w) {
    const t = w || 2;
    block(Math.round(scrX(x, y) - t / 2), Math.round(scrY(x, y) - t / 2), t, t, q);
  }
  function ink(q) {
    return pack(16 + (q & 255) * 0.22 | 0, 9 + ((q >> 8) & 255) * 0.17 | 0, 26 + ((q >> 16) & 255) * 0.24 | 0);
  }
  // 層を下の絵へ重ね、重なる縁には輪郭線を引く
  function comp(src, x0, y0, x1, y1, dx, dy, dst) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      const ty = y + dy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const tx = x + dx;
        if (tx < 1 || tx > S - 2) continue;
        const i = y * S + x, j = ty * S + tx, q = src[i];
        if (q) dst[j] = q;
        else if (dst[j]) {
          const n = src[i - S] || src[i + S] || src[i - 1] || src[i + 1];
          if (n) dst[j] = ink(n);
        }
      }
    }
    mark(Math.max(1, x0 - 1 + dx), Math.max(1, y0 - 1 + dy));
    mark(Math.min(S - 2, x1 + 1 + dx), Math.min(S - 2, y1 + 1 + dy));
  }
  // 重なる部品をまとめて描く
  function part(fn) {
    const under = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const a = bx0, b = by0, e = bx1, h = by1;
    g = under; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (e < 0) return;
    comp(layer, a, b, e, h, 0, 0, under);
    for (let y = b; y <= h; y++) layer.fill(0, y * S + a, y * S + e + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const d = new Uint32Array(N), under = g;
    xf();
    g = d; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const s = { d, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    g = under; xf();
    return s;
  }
  function stamp(s, dx, dy) {
    comp(s.d, s.x0, s.y0, s.x1, s.y1, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), g);
  }
  // 焼いた層を回転して重ねる（支点は設計座標）
  function spin(s, a, ox, oy, dx, dy) {
    if (!a) { stamp(s, dx, dy); return; }
    const cx = (ox + MX + 0.5) * Z, cy = (oy + MY + 0.5) * Z, tx = (dx || 0) * Z, ty = (dy || 0) * Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? s.x1 + 1 : s.x0) - cx, v = (k & 2 ? s.y1 + 1 : s.y0) - cy;
        const X = cx + tx + u * ca - v * sa, Y = cy + ty + u * sa + v * ca;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
        for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
          const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
          const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
          if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
          const q = s.d[sy * S + sx];
          if (q) { g[y * S + x] = q; mark(x, y); }
        }
      }
    });
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }
  // きらめき（rは設計座標の長さ）
  function spark(x, y, r, c1, c2) {
    fx(() => {
      const X = Math.round(scrX(x, y)), Y = Math.round(scrY(x, y)), L = Math.round(r * Z + 1);
      for (let k = 1; k <= L; k++) {
        const q = k > L * 0.55 ? c1 : c2;
        const t = k < L * 0.35 ? 2 : 1;
        block(X - k, Y - (t >> 1), 1, t, q); block(X + k, Y - (t >> 1), 1, t, q);
        block(X - (t >> 1), Y - k, t, 1, q); block(X - (t >> 1), Y + k, t, 1, q);
      }
      block(X - 1, Y - 1, 3, 3, c2);
    });
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let q = fb[i];
        if (!q) {
          const n = fb[i + S] || fb[i - 1] || fb[i + 1] || fb[i - S];
          if (n) q = ink(n);
        }
        data[i] = top[i] || q;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = M("wood", 4), woodH = M("wood", 3), sheet = M("bone", 5), pillow = M("pink", 5), quilt = M("blue", 5), fold = M("white", 5), steel = M("steel", 2), gold = M("gold", 9);
  const cabinet = bake(() => {
    part(() => {
      box(3, 8, 24, 52, wood, 1, -0.04);
      box(9, 13, 18, 43, wood, 0.6, -0.4);
      line(11, 14, 11, 54, P("g"), 2);
      line(4, 14, 4, 54, P("j"), 1);
      box(2, 4, 28, 6, woodH, 1, 0.04);
      line(3, 7.6, 28, 7.6, P("g"), 1);
      box(2, 59, 27, 5, woodH, 1, -0.1);
    });
    part(() => {
      line(11, 20, 24, 20, P("i"), 3);
      line(11, 21.2, 24, 21.2, P("f"), 2);
      box(13, 15, 4, 5, M("red", 9), 0.4);
      line(13, 16.4, 15.6, 16.4, P("p"), 1);
      box(18, 16, 3, 4, M("glass", 9), 0.4, -0.1);
      line(19, 16.6, 19, 18.6, P("5"), 1);
    });
  });
  const bed = bake(() => {
    part(() => {
      box(20, 49, 43, 6, woodH, 1);
      for (const x of [27, 59]) { oval(x, 51.5, 0.9, 0.9, P("o")); dot(x - 0.3, 51.2, P("q"), 1); }
    });
    part(() => {
      box(23, 42, 39, 8, sheet, 3, 0.08);
      line(24, 47.4, 60, 47.4, P("k"), 1);
    });
    part(() => {
      ell(29.5, 39, 7, 4.2, pillow, 0.12);
      line(26, 40.4, 33, 40, P("R"), 1);
    });
    part(() => {
      poly([[36, 40], [44, 38.5], [52, 39.5], [62, 40], [63, 50], [36, 49]], quilt, (x, y) => {
        let v = y < 41.5 ? 0.2 : y > 47 ? -0.18 : 0;
        const q = (x - 36) % 9;
        if (q < 1.6 || (y > 45 && y < 46.6)) v += 0.2; else if (q < 2.4) v -= 0.14;
        return v + Math.sin(x * 0.7) * 0.05;
      }, 1.4, -0.04);
      box(35, 40, 4, 10, fold, 1.2, 0.08);
    });
  });
  const front = bake(() => {
    part(() => {
      box(20, 50, 8, 10, wood, 2, 0.02);
      ell(23, 52, 2.3, 2.3, gold);
      line(22, 52.8, 24, 51.2, P("m"), 1);
    });
  });
  const legs = bake(() => {
    part(() => {
      cyl(56, 55, 4, 8, steel);
      box(54, 61, 8, 3, M("dark", 9), 1, 0.06);
    });
  });
  const moons = [gold, M("blue", 9)].map((m) => bake(() => {
    part(() => {
      ell(52, 14, 7, 7, m, 0.1);
      oval(48.4, 15, 1, 1, m.r[m.r.length - 4], true);
      oval(51, 18.4, 0.8, 0.8, m.r[m.r.length - 4], true);
      oval(55, 12, 5.9, 5.9, HOLE);
    });
  }));

  function scene(f) {
    let o = 1;
    const ease = (u) => u * u * (3 - 2 * u);
    if (f >= 14 && f < 24) o = 1 - ease((f - 13) / 11);
    else if (f >= 24 && f < 32) o = 0;
    else if (f >= 32 && f < 42) o = ease((f - 31) / 11);
    stamp(cabinet);
    const a = -(1 - o) * Math.PI / 2;
    spin(bed, a, 23, 52);
    if (o > 0.92) stamp(legs);
    stamp(front);
    if (o > 0 && o < 1) {
      fx(() => {
        const r = 46 * 0.95;
        for (let k = 0; k < 9; k++) {
          const an = a - 0.1 - k * 0.04;
          const q = f < 24 ? an + 0.5 : an - 0.1;
          dot(23 + Math.cos(q) * r, 52 + Math.sin(q) * r, P("3"), k < 4 ? 3 : 2);
        }
      });
    }
    if (o === 1) {
      const p = f % 8;
      spark(43, 31 - (p > 3 ? 1 : 0), 2, P("p"), P("5"));
      spark(55, 24 + (p > 3 ? 1 : 0), 1, P("p"), P("5"));
      stamp(moons[0]);
    } else {
      stamp(moons[1]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    fb.fill(0);
    top.fill(0);
    g = fb;
    xf();
    scene(f);
    flush();
    return canvas;
  };
})();
return murphy_bed_hi;
},
function(){
const vampire_coffin_hi = (() => {
  // 吸血鬼の棺　12fps・48コマ
  const GRID = 74, MX = 4, MY = 3;
  const S = 164, Z = S / GRID, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), layer = new Uint32Array(N);
  let g = fb;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const HOLE = 1;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  // 暗→明の色列を補間して段階をつくる
  function mat(list, tex, steps) {
    const src = list.split(" ").map((h) => parseInt(h, 16)), n = steps || 10, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[Math.min(src.length - 1, k + 1)];
      const ch = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(ch(16), ch(8), ch(0));
    }
    return { r, tex: tex || 0 };
  }
  const RAMP = {
    steel: "3b3a58 4a4a68 767c9c a9b2cc dae2f2 ffffff",
    red: "4a081c 5e0c22 931732 c9263a ee4b45 ff8d72 ffc0a4",
    gold: "6a3214 87461a c57c1e f8b62c ffdf55 fff5b4",
    wood: "331816 4a2420 743a24 a45b2d cd8a46 ecba74",
    skin: "7e3c38 a85a48 d98e6c f5bc92 ffdfc0 ffeeda",
    blue: "151c4a 1d2a64 2a4f9c 3b82d0 6ab9f0 baeaff",
    green: "0d2a2a 133f34 1f6b40 37a04a 78cc50 c6ee7c",
    purple: "33083c 4a1052 7d1a78 b52c98 e552b0 ff9ed8",
    dark: "100c18 17121f 2b2538 423b55 615a78 8b85a2",
    bone: "6e5250 a2826c cfb494 eedcba fff6e2 ffffff",
    teal: "103f50 1a5f6c 2aa3a2 80ded2 c8f8ec",
    pink: "8c2c54 d85a78 f68b9c ffc2c4 ffe4e2",
    glass: "3b82d0 6ab9f0 baeaff e4f8ff ffffff",
    white: "767c9c a9b2cc c8d0e4 dae2f2 f0f4fc ffffff",
    cream: "c57c1e e8b860 f8dc94 ffefc0 fff9e4"
  };
  const MC = {};
  // 材質: tex 0樹脂 1金属(横目) 2金属(縦目) 3木(横目) 4木(縦目) 5布 6石・骨 7肌 8紙 9光沢
  function M(name, tex) {
    const k = name + (tex || 0);
    return MC[k] || (MC[k] = mat(RAMP[name], tex));
  }
  const C = {};
  function c(h) { return C[h] || (C[h] = hex(h)); }

  const PL = {
    1: "4a4a68", 2: "767c9c", 3: "a9b2cc", 4: "dae2f2", 5: "ffffff", K: "251728",
    a: "5e0c22", b: "931732", c: "c9263a", d: "ee4b45", e: "ff8d72", m: "87461a",
    n: "c57c1e", o: "f8b62c", p: "ffdf55", q: "fff5b4", f: "4a2420", g: "743a24",
    h: "a45b2d", i: "cd8a46", j: "ecba74", s: "a85a48", t: "d98e6c", u: "f5bc92",
    v: "ffdfc0", A: "1d2a64", B: "2a4f9c", C: "3b82d0", D: "6ab9f0", E: "baeaff",
    F: "133f34", G: "1f6b40", H: "37a04a", I: "78cc50", J: "c6ee7c", M: "4a1052",
    N: "7d1a78", O: "b52c98", P: "e552b0", Q: "ff9ed8", V: "17121f", W: "2b2538",
    X: "423b55", Y: "615a78", Z: "8b85a2", r: "a2826c", k: "cfb494", l: "eedcba",
    w: "fff6e2", x: "1a5f6c", y: "2aa3a2", z: "80ded2", R: "d85a78", S: "f68b9c",
    T: "ffc2c4"
  };
  function P(k) { return c(PL[k]); }

  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 16) / 65535; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = NT[(xi * 57 + yi * 131) & 4095], b = NT[(xi * 57 + 57 + yi * 131) & 4095];
    const d = NT[(xi * 57 + yi * 131 + 131) & 4095], e = NT[(xi * 57 + 57 + yi * 131 + 131) & 4095];
    return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    switch (m.tex) {
      case 0: v += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.05; break;
      case 1: v += (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.17; break;
      case 2: v += (vn(lx * 3.2, ly * 0.25) - 0.5) * 0.17; break;
      case 3: case 4: {
        const a = m.tex === 3 ? lx : ly, b = m.tex === 3 ? ly : lx;
        const q = b * 0.75 + vn(a * 0.1, b * 0.35) * 3.2;
        const fr = q - Math.floor(q);
        v += (fr < 0.2 ? -0.14 : fr > 0.82 ? 0.06 : 0) + (vn(a * 0.6, b * 3) - 0.5) * 0.09;
        break;
      }
      case 5: v += (x % 3 === 0 ? -0.055 : 0) + (y % 3 === 0 ? 0.05 : 0) + (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.08; break;
      case 6: {
        const s = vn(lx * 1.7 + 9, ly * 1.7 + 4);
        v += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.17 + (s > 0.76 ? -0.13 : s < 0.2 ? 0.06 : 0);
        break;
      }
      case 7: v += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.06; break;
      case 8: v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.07; break;
    }
    const n = m.r.length - 1;
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] / 16 * 0.8 + 0.1);
    k = k < 0 ? 0 : k > n ? n : k;
    return m.r[k];
  }
  function lit(nx, ny, nz) {
    const d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    return 0.12 + 0.8 * d + (d > 0.93 ? (d - 0.93) * 2.6 : 0);
  }

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function scrX(x, y) { return (MX + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function scrY(x, y) { return (MY + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  // 設計座標の範囲を画素ごとに塗る。fnは色(0=塗らない, HOLE=くり抜き)を返す
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = k & 1 ? x1 : x0, v = k & 2 ? y1 : y0, X = scrX(u, v), Y = scrY(u, v);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(h));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - MY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - MX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const q = fn(lx, ly, x, y);
        if (q) { g[i] = q === HOLE ? 0 : q; mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias, clip) {
    rx += 0.3; ry += 0.3;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d)) + (bias || 0);
      if (nx + ny > 0.9 && d > 0.7) v += 0.12;
      return col(m, v, lx, ly, x, y);
    }, clip);
  }
  // ベタ塗りの楕円
  function oval(cx, cy, rx, ry, q, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : q;
    }, clip);
  }
  // 角丸の板や箱（縁に面取りの陰影）
  function box(x, y, w, h, m, r, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const q = Math.min(r === undefined ? 1 : r, w / 2, h / 2), bv = Math.max(0.55, Math.min(1.7, Math.min(w, h) * 0.2));
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = w / 2 - q, hh = h / 2 - q;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
      const ex = ax > 0 ? ax : 0, ey = ay > 0 ? ay : 0;
      const d = Math.hypot(ex, ey) + Math.min(Math.max(ax, ay), 0) - q;
      if (d > 0) return 0;
      let v = 0.64 - 0.2 * ((lx - x0) / w + (ly - y0) / h - 1) + (bias || 0);
      if (d > -bv) {
        let nx = 0, ny = 0;
        if (ax > 0 && ay > 0) { const n = Math.hypot(ax, ay); nx = ax / n; ny = ay / n; }
        else if (ax > ay) nx = 1; else ny = 1;
        if (lx < cx) nx = -nx; if (ly < cy) ny = -ny;
        v += -nx * 0.2 - ny * 0.3;
      }
      return col(m, v, lx, ly, px, py);
    });
  }
  // 円柱（horiz が真なら横倒し）
  function cyl(x, y, w, h, m, horiz, bias) {
    const x0 = x - 0.5, y0 = y - 0.5;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, px, py) => {
      const t = horiz ? (ly - y0) / h : (lx - x0) / w;
      const n = Math.max(-1, Math.min(1, t * 2 - 1));
      let v = lit(horiz ? 0 : n, horiz ? n : -0.1, Math.sqrt(1 - n * n)) + (bias || 0);
      if (t > 0.2 && t < 0.32) v += 0.14;
      if (t > 0.9) v += 0.1;
      if (!horiz && ly - y0 < 0.7) v += 0.16;
      return col(m, v, lx, ly, px, py);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias, clip) {
    r0 += 0.2; r1 += 0.2;
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const nx = (px * CA - py * SA) / r, ny = (px * SA + py * CA) / r;
      return col(m, lit(nx, ny, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + (bias || 0), lx, ly, x, y);
    }, clip);
  }
  // 連続する折れ線の丸棒
  function tube(pts, r, m, bias) {
    for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, m, bias);
  }
  // 多角形。fn(lx,ly)で明るさを加減する。bvは面取りの幅
  function poly(p, m, fn, bv, bias) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sign = area > 0 ? 1 : -1, w = e - a || 1, hh = h - b || 1, bw = bv === undefined ? 1.2 : bv;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, sign * dy / L, -sign * dx / L];
    });
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 0.64 - 0.18 * ((lx - a) / w + (ly - b) / hh - 1) + (bias || 0);
      if (bw > 0) {
        let best = bw * bw, ed = null;
        for (let i = 0; i < E.length; i++) {
          const s = E[i];
          let t = ((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3], d = px * px + py * py;
          if (d < best) { best = d; ed = s; }
        }
        if (ed) v += -ed[5] * 0.2 - ed[6] * 0.28;
      }
      if (fn) v += fn(lx, ly);
      return col(m, v, lx, ly, x, y);
    });
  }
  // 線（wは画素の太さ）
  function line(x0, y0, x1, y1, q, w) {
    const X0 = scrX(x0, y0), Y0 = scrY(x0, y0), X1 = scrX(x1, y1), Y1 = scrY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), t = w || 2;
    for (let k = 0; k <= n; k++) block(Math.round(X0 + (X1 - X0) * k / n - t / 2), Math.round(Y0 + (Y1 - Y0) * k / n - t / 2), t, t, q);
  }
  function block(x, y, w, h, q) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        if (i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
        g[j * S + i] = q; mark(i, j);
      }
    }
  }
  function dot(x, y, q, w) {
    const t = w || 2;
    block(Math.round(scrX(x, y) - t / 2), Math.round(scrY(x, y) - t / 2), t, t, q);
  }
  function ink(q) {
    return pack(16 + (q & 255) * 0.22 | 0, 9 + ((q >> 8) & 255) * 0.17 | 0, 26 + ((q >> 16) & 255) * 0.24 | 0);
  }
  // 層を下の絵へ重ね、重なる縁には輪郭線を引く
  function comp(src, x0, y0, x1, y1, dx, dy, dst) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      const ty = y + dy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const tx = x + dx;
        if (tx < 1 || tx > S - 2) continue;
        const i = y * S + x, j = ty * S + tx, q = src[i];
        if (q) dst[j] = q;
        else if (dst[j]) {
          const n = src[i - S] || src[i + S] || src[i - 1] || src[i + 1];
          if (n) dst[j] = ink(n);
        }
      }
    }
    mark(Math.max(1, x0 - 1 + dx), Math.max(1, y0 - 1 + dy));
    mark(Math.min(S - 2, x1 + 1 + dx), Math.min(S - 2, y1 + 1 + dy));
  }
  // 重なる部品をまとめて描く
  function part(fn) {
    const under = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const a = bx0, b = by0, e = bx1, h = by1;
    g = under; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (e < 0) return;
    comp(layer, a, b, e, h, 0, 0, under);
    for (let y = b; y <= h; y++) layer.fill(0, y * S + a, y * S + e + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const d = new Uint32Array(N), under = g;
    xf();
    g = d; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const s = { d, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    g = under; xf();
    return s;
  }
  function stamp(s, dx, dy) {
    comp(s.d, s.x0, s.y0, s.x1, s.y1, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), g);
  }
  // 焼いた層を回転して重ねる（支点は設計座標）
  function spin(s, a, ox, oy, dx, dy) {
    if (!a) { stamp(s, dx, dy); return; }
    const cx = (ox + MX + 0.5) * Z, cy = (oy + MY + 0.5) * Z, tx = (dx || 0) * Z, ty = (dy || 0) * Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? s.x1 + 1 : s.x0) - cx, v = (k & 2 ? s.y1 + 1 : s.y0) - cy;
        const X = cx + tx + u * ca - v * sa, Y = cy + ty + u * sa + v * ca;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
        for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
          const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
          const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
          if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
          const q = s.d[sy * S + sx];
          if (q) { g[y * S + x] = q; mark(x, y); }
        }
      }
    });
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }
  // きらめき（rは設計座標の長さ）
  function spark(x, y, r, c1, c2) {
    fx(() => {
      const X = Math.round(scrX(x, y)), Y = Math.round(scrY(x, y)), L = Math.round(r * Z + 1);
      for (let k = 1; k <= L; k++) {
        const q = k > L * 0.55 ? c1 : c2;
        const t = k < L * 0.35 ? 2 : 1;
        block(X - k, Y - (t >> 1), 1, t, q); block(X + k, Y - (t >> 1), 1, t, q);
        block(X - (t >> 1), Y - k, t, 1, q); block(X - (t >> 1), Y + k, t, 1, q);
      }
      block(X - 1, Y - 1, 3, 3, c2);
    });
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let q = fb[i];
        if (!q) {
          const n = fb[i + S] || fb[i - 1] || fb[i + 1] || fb[i - S];
          if (n) q = ink(n);
        }
        data[i] = top[i] || q;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const black = M("dark", 3), lacquer = M("dark", 9), redCloth = M("red", 5), silver = M("steel", 9), bat = M("purple", 0), gold = M("gold", 9);
  const HEXP = [[18, 3], [38, 3], [50, 20], [40, 63], [16, 63], [6, 20]];
  const inner = bake(() => {
    part(() => {
      poly(HEXP, black, (x) => (x > 28 ? -0.14 : 0.08), 2);
    });
    part(() => {
      poly([[20, 6], [36, 6], [46, 21], [37, 60], [19, 60], [10, 21]], redCloth, (x, y) => (x > 40 ? -0.22 : -0.02) + Math.sin(x * 1.5 + y * 0.12) * 0.09, 1.4);
      poly([[24, 12], [33, 12], [40, 22], [34, 53], [23, 53], [17, 22]], redCloth, (x) => (x > 36 ? -0.36 : -0.56), 1);
      poly([[25, 14], [32, 14], [38, 22], [33, 51], [24, 51], [19, 22]], M("dark", 0), () => -0.5, 0);
      for (let y = 27; y < 52; y += 6) { oval(42 - (y - 22) * 0.21, y, 0.8, 0.8, P("e")); dot(42 - (y - 22) * 0.21 - 0.3, y - 0.3, P("T"), 1); }
    });
  });

  function scene(f) {
    let o = 1;
    if (f >= 20 && f < 28) o = 1 - (f - 19) / 8;
    else if (f >= 28 && f < 36) o = 0;
    else if (f >= 36 && f < 44) o = (f - 35) / 8;
    stamp(inner);
    if (o > 0.55) {
      const blink = f >= 9 && f <= 10;
      for (const x of [31, 38]) {
        if (blink) {
          line(x - 2, 29, x + 2, 29, P("c"), 2);
        } else {
          poly([[x - 3, 26], [x + 3, 28], [x + 2, 31], [x - 2, 31]], M("red", 9), null, 0.6, 0.1);
          oval(x, 29, 1.3, 1.3, P("p"));
          line(x + 0.2, 27.8, x + 0.2, 30.2, P("a"), 1);
          dot(x - 0.8, 28.2, P("q"), 2);
        }
      }
      if (o > 0.9 && !blink) {
        fx(() => {
          for (const x of [31, 38]) { line(x - 2.4, 24.8, x - 0.4, 25.2, P("b"), 2); dot(x + 1, 32.4, P("b"), 2); }
        });
      }
    }
    // ふた（左を軸に開く）
    const sq = 1 - 0.5 * o;
    const X = (x) => 6 + (x - 6) * sq;
    const skew = (x) => (x - 6) / 44 * o * 2;
    const T = (p) => p.map((q) => [X(q[0]), q[1] + (q[1] > 30 ? -skew(q[0]) : skew(q[0]))]);
    part(() => {
      poly(T(HEXP), lacquer, (x, y) => (y < 7 ? 0.22 : x < X(20) ? 0.08 : x > X(36) ? -0.16 : -0.02), 2, -0.08);
    });
    part(() => {
      poly(T([[20, 7], [36, 7], [46, 21], [37, 59], [19, 59], [10, 21]]), lacquer, (x) => (x > X(34) ? -0.14 : 0), 1.2, -0.04);
    });
    part(() => {
      poly(T([[22, 9], [34, 9], [43, 21], [35, 56], [21, 56], [13, 21]]), M("dark", 4), (x) => (x < X(19) ? -0.02 : -0.18), 1.2, -0.08);
      line(X(18), 20, X(23), 46, P("Y"), 2);
      line(X(22), 14, X(18), 20, P("Z"), 2);
    });
    part(() => {
      poly(T([[26, 16], [30, 16], [30, 23], [36, 23], [36, 27], [30, 27], [30, 46], [26, 46], [26, 27], [20, 27], [20, 23], [26, 23]]), silver, (x, y) => (x < X(28) ? 0.24 : y > 40 ? -0.24 : -0.04), 0.9);
      const q = T([[28, 25]])[0];
      oval(q[0], q[1], 1.3 * sq + 0.3, 1.3, P("c"));
      dot(q[0] - 0.4, q[1] - 0.4, P("T"), 1);
    });
    for (const q of [[18, 5], [37, 5], [8, 20], [47, 20], [18, 60], [38, 60]]) {
      const m = T([q])[0];
      part(() => {
        ell(m[0], m[1], 1.8, 1.8, silver);
      });
    }
    const flap = f % 8 < 4 ? -3 : 2;
    const bx = 56, by = 36 + Math.round(3 * Math.sin(f / 48 * Math.PI * 4));
    part(() => {
      for (const s of [-1, 1]) {
        poly([[bx, by - 1], [bx + s * 5, by + flap - 2], [bx + s * 8, by + flap + 2], [bx + s * 5, by + 1], [bx + s * 3, by + 3], [bx, by + 2]], bat, () => (s < 0 ? 0.04 : -0.14), 0.8, -0.08);
        line(bx + s * 1.6, by, bx + s * 5, by + flap - 1.4, P("O"), 1);
        line(bx + s * 5, by + flap - 1.4, bx + s * 5, by + 0.6, P("M"), 1);
      }
      ell(bx, by + 1, 2.6, 3, bat, 0.02);
      poly([[bx - 2.6, by - 1], [bx - 2, by - 4], [bx - 0.4, by - 2]], bat, null, 0);
      poly([[bx + 2.6, by - 1], [bx + 2, by - 4], [bx + 0.4, by - 2]], bat, null, 0);
      dot(bx - 1, by, P("p"), 2); dot(bx + 1.2, by, P("p"), 2);
      dot(bx - 0.6, by + 2.2, P("5"), 1); dot(bx + 0.8, by + 2.2, P("5"), 1);
    });
    part(() => {
      ell(56, 12, 6.5, 6.5, gold, 0.1);
      oval(53, 14.6, 0.9, 0.9, P("o"), true);
      oval(59, 10, 5.5, 5.5, HOLE);
    });
    const d = Math.round(2 * Math.sin(f / 48 * Math.PI * 2));
    fx(() => {
      for (const [x, y, w] of [[5, 59, 10], [2, 63, 15], [38, 61, 12], [44, 65, 14], [52, 57, 8]]) {
        const s = y % 2 ? d : -d;
        line(x + s + 2, y - 0.8, x + s + w - 3, y - 0.8, P("3"), 2);
        line(x + s, y, x + s + w, y, P("Z"), 2);
        line(x + s + 3, y + 0.8, x + s + w - 2, y + 0.8, P("Y"), 1);
      }
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    fb.fill(0);
    top.fill(0);
    g = fb;
    xf();
    scene(f);
    flush();
    return canvas;
  };
})();
return vampire_coffin_hi;
},
function(){
const erasing_shield_hi = (() => {
  // 字消し板　12fps・48コマ
  const GRID = 76, MX = 1, MY = 8;
  const S = 164, Z = S / GRID, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), layer = new Uint32Array(N);
  let g = fb;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const HOLE = 1;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  // 暗→明の色列を補間して段階をつくる
  function mat(list, tex, steps) {
    const src = list.split(" ").map((h) => parseInt(h, 16)), n = steps || 10, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[Math.min(src.length - 1, k + 1)];
      const ch = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(ch(16), ch(8), ch(0));
    }
    return { r, tex: tex || 0 };
  }
  const RAMP = {
    steel: "3b3a58 4a4a68 767c9c a9b2cc dae2f2 ffffff",
    red: "4a081c 5e0c22 931732 c9263a ee4b45 ff8d72 ffc0a4",
    gold: "6a3214 87461a c57c1e f8b62c ffdf55 fff5b4",
    wood: "331816 4a2420 743a24 a45b2d cd8a46 ecba74",
    skin: "7e3c38 a85a48 d98e6c f5bc92 ffdfc0 ffeeda",
    blue: "151c4a 1d2a64 2a4f9c 3b82d0 6ab9f0 baeaff",
    green: "0d2a2a 133f34 1f6b40 37a04a 78cc50 c6ee7c",
    purple: "33083c 4a1052 7d1a78 b52c98 e552b0 ff9ed8",
    dark: "100c18 17121f 2b2538 423b55 615a78 8b85a2",
    bone: "6e5250 a2826c cfb494 eedcba fff6e2 ffffff",
    teal: "103f50 1a5f6c 2aa3a2 80ded2 c8f8ec",
    pink: "8c2c54 d85a78 f68b9c ffc2c4 ffe4e2",
    glass: "3b82d0 6ab9f0 baeaff e4f8ff ffffff",
    white: "767c9c a9b2cc c8d0e4 dae2f2 f0f4fc ffffff",
    cream: "c57c1e e8b860 f8dc94 ffefc0 fff9e4"
  };
  const MC = {};
  // 材質: tex 0樹脂 1金属(横目) 2金属(縦目) 3木(横目) 4木(縦目) 5布 6石・骨 7肌 8紙 9光沢
  function M(name, tex) {
    const k = name + (tex || 0);
    return MC[k] || (MC[k] = mat(RAMP[name], tex));
  }
  const C = {};
  function c(h) { return C[h] || (C[h] = hex(h)); }

  const PL = {
    1: "4a4a68", 2: "767c9c", 3: "a9b2cc", 4: "dae2f2", 5: "ffffff", K: "251728",
    a: "5e0c22", b: "931732", c: "c9263a", d: "ee4b45", e: "ff8d72", m: "87461a",
    n: "c57c1e", o: "f8b62c", p: "ffdf55", q: "fff5b4", f: "4a2420", g: "743a24",
    h: "a45b2d", i: "cd8a46", j: "ecba74", s: "a85a48", t: "d98e6c", u: "f5bc92",
    v: "ffdfc0", A: "1d2a64", B: "2a4f9c", C: "3b82d0", D: "6ab9f0", E: "baeaff",
    F: "133f34", G: "1f6b40", H: "37a04a", I: "78cc50", J: "c6ee7c", M: "4a1052",
    N: "7d1a78", O: "b52c98", P: "e552b0", Q: "ff9ed8", V: "17121f", W: "2b2538",
    X: "423b55", Y: "615a78", Z: "8b85a2", r: "a2826c", k: "cfb494", l: "eedcba",
    w: "fff6e2", x: "1a5f6c", y: "2aa3a2", z: "80ded2", R: "d85a78", S: "f68b9c",
    T: "ffc2c4"
  };
  function P(k) { return c(PL[k]); }

  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 16) / 65535; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = NT[(xi * 57 + yi * 131) & 4095], b = NT[(xi * 57 + 57 + yi * 131) & 4095];
    const d = NT[(xi * 57 + yi * 131 + 131) & 4095], e = NT[(xi * 57 + 57 + yi * 131 + 131) & 4095];
    return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function col(m, v, lx, ly, x, y) {
    switch (m.tex) {
      case 0: v += (vn(lx * 0.3, ly * 0.3) - 0.5) * 0.05; break;
      case 1: v += (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.17; break;
      case 2: v += (vn(lx * 3.2, ly * 0.25) - 0.5) * 0.17; break;
      case 3: case 4: {
        const a = m.tex === 3 ? lx : ly, b = m.tex === 3 ? ly : lx;
        const q = b * 0.75 + vn(a * 0.1, b * 0.35) * 3.2;
        const fr = q - Math.floor(q);
        v += (fr < 0.2 ? -0.14 : fr > 0.82 ? 0.06 : 0) + (vn(a * 0.6, b * 3) - 0.5) * 0.09;
        break;
      }
      case 5: v += (x % 3 === 0 ? -0.055 : 0) + (y % 3 === 0 ? 0.05 : 0) + (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.08; break;
      case 6: {
        const s = vn(lx * 1.7 + 9, ly * 1.7 + 4);
        v += (vn(lx * 0.45, ly * 0.45) - 0.5) * 0.17 + (s > 0.76 ? -0.13 : s < 0.2 ? 0.06 : 0);
        break;
      }
      case 7: v += (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.06; break;
      case 8: v += (vn(lx * 2.2, ly * 2.2) - 0.5) * 0.07; break;
    }
    const n = m.r.length - 1;
    let k = Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)] / 16 * 0.8 + 0.1);
    k = k < 0 ? 0 : k > n ? n : k;
    return m.r[k];
  }
  function lit(nx, ny, nz) {
    const d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    return 0.12 + 0.8 * d + (d > 0.93 ? (d - 0.93) * 2.6 : 0);
  }

  // 回転と平行移動（以降の図形に適用）
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function scrX(x, y) { return (MX + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function scrY(x, y) { return (MY + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  // 設計座標の範囲を画素ごとに塗る。fnは色(0=塗らない, HOLE=くり抜き)を返す
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = k & 1 ? x1 : x0, v = k & 2 ? y1 : y0, X = scrX(u, v), Y = scrY(u, v);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > h) h = Y;
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(h));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - MY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - MX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const q = fn(lx, ly, x, y);
        if (q) { g[i] = q === HOLE ? 0 : q; mark(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias, clip) {
    rx += 0.3; ry += 0.3;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d)) + (bias || 0);
      if (nx + ny > 0.9 && d > 0.7) v += 0.12;
      return col(m, v, lx, ly, x, y);
    }, clip);
  }
  // ベタ塗りの楕円
  function oval(cx, cy, rx, ry, q, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : q;
    }, clip);
  }
  // 角丸の板や箱（縁に面取りの陰影）
  function box(x, y, w, h, m, r, bias) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const q = Math.min(r === undefined ? 1 : r, w / 2, h / 2), bv = Math.max(0.55, Math.min(1.7, Math.min(w, h) * 0.2));
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = w / 2 - q, hh = h / 2 - q;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
      const ex = ax > 0 ? ax : 0, ey = ay > 0 ? ay : 0;
      const d = Math.hypot(ex, ey) + Math.min(Math.max(ax, ay), 0) - q;
      if (d > 0) return 0;
      let v = 0.64 - 0.2 * ((lx - x0) / w + (ly - y0) / h - 1) + (bias || 0);
      if (d > -bv) {
        let nx = 0, ny = 0;
        if (ax > 0 && ay > 0) { const n = Math.hypot(ax, ay); nx = ax / n; ny = ay / n; }
        else if (ax > ay) nx = 1; else ny = 1;
        if (lx < cx) nx = -nx; if (ly < cy) ny = -ny;
        v += -nx * 0.2 - ny * 0.3;
      }
      return col(m, v, lx, ly, px, py);
    });
  }
  // 円柱（horiz が真なら横倒し）
  function cyl(x, y, w, h, m, horiz, bias) {
    const x0 = x - 0.5, y0 = y - 0.5;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, px, py) => {
      const t = horiz ? (ly - y0) / h : (lx - x0) / w;
      const n = Math.max(-1, Math.min(1, t * 2 - 1));
      let v = lit(horiz ? 0 : n, horiz ? n : -0.1, Math.sqrt(1 - n * n)) + (bias || 0);
      if (t > 0.2 && t < 0.32) v += 0.14;
      if (t > 0.9) v += 0.1;
      if (!horiz && ly - y0 < 0.7) v += 0.16;
      return col(m, v, lx, ly, px, py);
    });
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, bias, clip) {
    r0 += 0.2; r1 += 0.2;
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const nx = (px * CA - py * SA) / r, ny = (px * SA + py * CA) / r;
      return col(m, lit(nx, ny, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + (bias || 0), lx, ly, x, y);
    }, clip);
  }
  // 連続する折れ線の丸棒
  function tube(pts, r, m, bias) {
    for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, m, bias);
  }
  // 多角形。fn(lx,ly)で明るさを加減する。bvは面取りの幅
  function poly(p, m, fn, bv, bias) {
    let a = 1e9, b = 1e9, e = -1e9, h = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sign = area > 0 ? 1 : -1, w = e - a || 1, hh = h - b || 1, bw = bv === undefined ? 1.2 : bv;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, sign * dy / L, -sign * dx / L];
    });
    shape(a, b, e, h, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 0.64 - 0.18 * ((lx - a) / w + (ly - b) / hh - 1) + (bias || 0);
      if (bw > 0) {
        let best = bw * bw, ed = null;
        for (let i = 0; i < E.length; i++) {
          const s = E[i];
          let t = ((lx - s[0]) * s[2] + (ly - s[1]) * s[3]) / s[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = lx - s[0] - t * s[2], py = ly - s[1] - t * s[3], d = px * px + py * py;
          if (d < best) { best = d; ed = s; }
        }
        if (ed) v += -ed[5] * 0.2 - ed[6] * 0.28;
      }
      if (fn) v += fn(lx, ly);
      return col(m, v, lx, ly, x, y);
    });
  }
  // 線（wは画素の太さ）
  function line(x0, y0, x1, y1, q, w) {
    const X0 = scrX(x0, y0), Y0 = scrY(x0, y0), X1 = scrX(x1, y1), Y1 = scrY(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0)))), t = w || 2;
    for (let k = 0; k <= n; k++) block(Math.round(X0 + (X1 - X0) * k / n - t / 2), Math.round(Y0 + (Y1 - Y0) * k / n - t / 2), t, t, q);
  }
  function block(x, y, w, h, q) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        if (i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
        g[j * S + i] = q; mark(i, j);
      }
    }
  }
  function dot(x, y, q, w) {
    const t = w || 2;
    block(Math.round(scrX(x, y) - t / 2), Math.round(scrY(x, y) - t / 2), t, t, q);
  }
  function ink(q) {
    return pack(16 + (q & 255) * 0.22 | 0, 9 + ((q >> 8) & 255) * 0.17 | 0, 26 + ((q >> 16) & 255) * 0.24 | 0);
  }
  // 層を下の絵へ重ね、重なる縁には輪郭線を引く
  function comp(src, x0, y0, x1, y1, dx, dy, dst) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      const ty = y + dy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const tx = x + dx;
        if (tx < 1 || tx > S - 2) continue;
        const i = y * S + x, j = ty * S + tx, q = src[i];
        if (q) dst[j] = q;
        else if (dst[j]) {
          const n = src[i - S] || src[i + S] || src[i - 1] || src[i + 1];
          if (n) dst[j] = ink(n);
        }
      }
    }
    mark(Math.max(1, x0 - 1 + dx), Math.max(1, y0 - 1 + dy));
    mark(Math.min(S - 2, x1 + 1 + dx), Math.min(S - 2, y1 + 1 + dy));
  }
  // 重なる部品をまとめて描く
  function part(fn) {
    const under = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    g = layer; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const a = bx0, b = by0, e = bx1, h = by1;
    g = under; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (e < 0) return;
    comp(layer, a, b, e, h, 0, 0, under);
    for (let y = b; y <= h; y++) layer.fill(0, y * S + a, y * S + e + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const d = new Uint32Array(N), under = g;
    xf();
    g = d; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const s = { d, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    g = under; xf();
    return s;
  }
  function stamp(s, dx, dy) {
    comp(s.d, s.x0, s.y0, s.x1, s.y1, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), g);
  }
  // 焼いた層を回転して重ねる（支点は設計座標）
  function spin(s, a, ox, oy, dx, dy) {
    if (!a) { stamp(s, dx, dy); return; }
    const cx = (ox + MX + 0.5) * Z, cy = (oy + MY + 0.5) * Z, tx = (dx || 0) * Z, ty = (dy || 0) * Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    part(() => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < 4; k++) {
        const u = (k & 1 ? s.x1 + 1 : s.x0) - cx, v = (k & 2 ? s.y1 + 1 : s.y0) - cy;
        const X = cx + tx + u * ca - v * sa, Y = cy + ty + u * sa + v * ca;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
        for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
          const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
          const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
          if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
          const q = s.d[sy * S + sx];
          if (q) { g[y * S + x] = q; mark(x, y); }
        }
      }
    });
  }
  // 輪郭線をつけない光や煙の層
  function fx(fn) {
    const under = g;
    g = top;
    fn();
    g = under;
  }
  // きらめき（rは設計座標の長さ）
  function spark(x, y, r, c1, c2) {
    fx(() => {
      const X = Math.round(scrX(x, y)), Y = Math.round(scrY(x, y)), L = Math.round(r * Z + 1);
      for (let k = 1; k <= L; k++) {
        const q = k > L * 0.55 ? c1 : c2;
        const t = k < L * 0.35 ? 2 : 1;
        block(X - k, Y - (t >> 1), 1, t, q); block(X + k, Y - (t >> 1), 1, t, q);
        block(X - (t >> 1), Y - k, t, 1, q); block(X - (t >> 1), Y + k, t, 1, q);
      }
      block(X - 1, Y - 1, 3, 3, c2);
    });
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let q = fb[i];
        if (!q) {
          const n = fb[i + S] || fb[i - 1] || fb[i + 1] || fb[i - S];
          if (n) q = ink(n);
        }
        data[i] = top[i] || q;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const paper = M("white", 8), steel = M("steel", 1), rubber = M("white", 6), sleeve = M("blue", 9);
  const L0 = 14, R0 = 46;
  const sheetL = bake(() => {
    part(() => {
      poly([[5, 6], [56, 4], [62, 10], [63, 60], [6, 62]], paper, (x, y) => (x > 60 || y > 59 ? -0.2 : 0.16), 1);
      poly([[56, 4], [55, 11], [62, 10]], M("white", 0), null, 0.8, -0.1);
      for (let y = 14; y < 60; y += 8) line(8, y, 60, y, P("E"), 2);
      line(10, 13, 52, 12, P("2"), 2); line(10, 57, 30, 58, P("2"), 2); line(34, 56, 58, 57, P("2"), 2);
    });
  });
  const isLine = (x, y) => y >= 31 && y <= 37 && x >= L0 && x <= R0;
  const holes = (x, y) => {
    if (isLine(x, y)) return true;
    if (Math.hypot(x - 17, y - 23) < 3.4) return true;
    if (y >= 20 && y <= 26 && Math.abs(x - 28) <= (y - 20) * 0.62) return true;
    if (x >= 36 && x <= 48 && y >= 21 && y <= 24) return true;
    if (x >= 14 && x <= 24 && Math.abs(y - (44 + Math.sin(x * 0.9) * 2)) < 1.8) return true;
    if (x >= 29 && x <= 34 && y >= 41 && y <= 48) return true;
    if (Math.abs(x - 42) + Math.abs(y - 45) <= 4.5) return true;
    return false;
  };
  const plate = bake(() => {
    part(() => {
      shape(8, 16, 54, 52, (x, y, px, py) => {
        const ex = Math.max(12 - x, x - 50, 0), ey = Math.max(20 - y, y - 48, 0);
        if (ex * ex + ey * ey > 17) return 0;
        if (holes(x, y)) return HOLE;
        let v = 0.6 - (x + y - 66) / 200;
        if (y < 17.2 || x < 9.4) v = 0.94;
        else if (y > 50.6 || x > 52.6) v = 0.22;
        else {
          const d = (x + y) % 30;
          if (d > 8 && d < 13) v += 0.18; else if (d >= 14 && d < 15.4) v += 0.3; else if (d > 24 && d < 28) v -= 0.08;
          if (holes(x, y + 0.8) || holes(x + 0.8, y)) v -= 0.24;
          else if (holes(x, y - 0.8) || holes(x - 0.8, y)) v += 0.3;
        }
        return col(steel, v, x, y, px, py);
      });
    });
  });
  const eraser = bake(() => {
    xf(0.55, 26, 40, 2, -2);
    part(() => {
      box(21, 21, 12, 20, rubber, 2.4, 0.08);
      box(20, 24, 14, 12, sleeve, 1);
      box(21, 29, 12, 2, M("white", 0), 0.4, 0.3);
      line(21, 26, 32, 26, P("E"), 1);
      line(21, 33.6, 32, 33.6, P("B"), 1);
    });
  });

  function scene(f) {
    const t = (f + 20) % 48;
    stamp(sheetL);
    let cut = L0 - 1;
    if (t >= 8 && t < 32) cut = L0 + (R0 - L0) * Math.min(1, (t - 8) / 20);
    else if (t >= 32 && t < 44) cut = R0 + 1;
    stamp(plate);
    shape(8, 16, 54, 52, (x, y, px, py) => {
      if (!holes(x, y)) return 0;
      if (y >= 33.5 && y < 35.6 && (!isLine(x, y) || x > cut)) return P("1");
      if ((y >= 21.5 && y < 22.5) || (y >= 45.5 && y < 46.5)) return P("E");
      if (!holes(x, y - 0.9) || !holes(x - 0.9, y)) return c("8890ac");
      if (y >= 37.6 && y < 38.6) return P("E");
      return col(paper, 0.84, x, y, px, py);
    });
    let ex = 52, ey = 18;
    if (t >= 8 && t < 32) {
      ex = Math.min(cut, R0) + Math.round(3 * Math.sin(t * 1.6));
      ey = 34;
    } else if (t < 8) {
      ex = 52 + (L0 - 52) * (t / 8);
      ey = 18 + 16 * (t / 8);
    } else if (t < 44) {
      const k = Math.min(1, (t - 32) / 6);
      ex = R0 + 6 * k;
      ey = 34 - 16 * k;
    }
    stamp(eraser, ex - 26, ey - 40);
    if (t >= 12 && t < 44) {
      for (const q of [[18, 54], [23, 55], [33, 54], [40, 55]]) {
        if (q[0] < cut + 2) {
          line(q[0], q[1] + 1, q[0] + 1.2, q[1], P("3"), 3);
          line(q[0] + 1.2, q[1], q[0] + 2.6, q[1] + 0.8, P("2"), 2);
          dot(q[0], q[1], P("4"), 2);
        }
      }
    }
    if (t >= 32 && t < 44) {
      spark(16, 34, 3, P("o"), P("p"));
      spark(30, 30, 2, P("o"), P("p"));
      spark(42, 39, (t >> 1) % 2 + 1, P("o"), P("p"));
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    fb.fill(0);
    top.fill(0);
    g = fb;
    xf();
    scene(f);
    flush();
    return canvas;
  };
})();
return erasing_shield_hi;
},
function(){
const eraser_stamp_hi = (() => {
  // 消しゴムはんこ　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const paper = ramp("8d7a80 b8a596 d8c8b0 ecdfc6 f8efdc fffaf0", 16);
  const vermil = ramp("6a0d14 9c1a1c cc2c22 ea4a2c ff7a52", 10);
  const rubber = ramp("6f6a86 9b96ae c3c0d2 e0deea f3f2f8 ffffff", 16);
  const fur = ramp("7d6658 a8927e d2bca4 ecdcc4 fbf2e2", 10);
  const wood = ramp("3a1c10 63301a 8e4c22 bd7634 dda050 f5c87c", 16);
  const steel = ramp("2a2e44 52597a 868fad bcc6d8 eef3fa ffffff", 14);
  const gold = hex("#ffc63a");
  const sheet = layer(() => {
    poly([[5, 45], [50, 42], [55, 61], [9, 63]], (lx, ly, x, y) => {
      let v = 0.83 - (lx - 5) * 0.003 - (ly - 45) * 0.004 + (vn(x * 0.5, y * 0.16) - 0.5) * 0.14 + (h2(x, y) - 0.5) * 0.07;
      if (ly > 60.4 - (lx - 9) * 0.04) v -= 0.26;
      return pick(paper, v, x, y);
    });
  });
  function printCat(fade) {
    const c = (lx, ly, x, y) => {
      if (fade && (x + y * 2) % 5 < fade) return 0;
      if (h2(x + 9, y) < 0.05) return 0;
      return pick(vermil, 0.55 + (vn(x * 0.22, y * 0.22) - 0.5) * 0.8 - (ly - 53) * 0.01, x, y);
    };
    poly([[17.5, 52], [18.6, 44.6], [25, 49]], c);
    poly([[34.5, 52], [33.4, 44.6], [27, 49]], c);
    ell(26, 53.5, 9.5, 6.6, (nx, ny, nz, lx, ly, x, y) => c(lx, ly, x, y));
    if (!fade) {
      const w = paper[14];
      ell(22.8, 52.6, 1.2, 1.5, w); ell(29.6, 52.6, 1.2, 1.5, w);
      poly([[25, 55], [27.4, 55], [26.2, 56.6]], w);
      line(16, 54.6, 20.6, 55.8, w); line(16.4, 57.4, 20.6, 57, w);
      line(31.6, 55.8, 36, 54.6, w); line(31.6, 57, 35.6, 57.4, w);
      line(23.6, 58, 26, 57, w); line(26.4, 57, 28.8, 58, w);
    }
  }
  const prints = [layer(() => printCat(0)), layer(() => printCat(1)), layer(() => printCat(3))];
  function block(squash) {
    const y = 8, b = y + 24 - squash;
    poly([[13, y + 6], [19, y], [43, y], [37, y + 6]], (lx, ly, x, py) => pick(rubber, 0.95 - (lx - 13) * 0.004 + (ly - y - 3) * 0.012 + (h2(x, py) - 0.5) * 0.05, x, py));
    poly([[37, y + 6], [43, y], [43, b - 6], [37, b]], (lx, ly, x, py) => pick(rubber, 0.42 - (lx - 37) * 0.02 - (ly - y) * 0.006 + (vn(x * 0.3, py * 0.3) - 0.5) * 0.1, x, py));
    rect(13, y + 6, 24, b - y - 6, (lx, ly, x, py) => {
      let v = 0.82 - (lx - 13) * 0.006 - (ly - y - 6) * 0.008 + (vn(x * 0.28, py * 0.28) - 0.5) * 0.1 + (h2(x, py) - 0.5) * 0.04;
      if (lx < 14.3 || ly < y + 7) v = 0.99;
      return pick(rubber, v, x, py);
    });
    rect(13, b - 2.2, 24, 2.2, (lx, ly, x, py) => pick(vermil, 0.75 - (lx - 13) * 0.015 - (ly - b + 2) * 0.1, x, py));
    poly([[37, b - 2.2], [43, b - 8.2], [43, b - 6], [37, b]], vermil[2]);
    const cx = 25, cy = y + 15;
    const ear = (lx, ly, x, py) => pick(fur, 0.45 - (ly - cy + 6) * 0.01, x, py);
    poly([[cx - 8, cy - 1], [cx - 7.4, cy - 8.4], [cx - 1.6, cy - 4]], ear);
    poly([[cx + 8, cy - 1], [cx + 7.4, cy - 8.4], [cx + 1.6, cy - 4]], ear);
    poly([[cx - 6.6, cy - 3], [cx - 6.6, cy - 6.6], [cx - 3.6, cy - 4.2]], hex("#e58c98"));
    poly([[cx + 6.6, cy - 3], [cx + 6.6, cy - 6.6], [cx + 3.6, cy - 4.2]], hex("#e58c98"));
    ell(cx, cy, 8.6, 6.2, (nx, ny, nz, lx, ly, x, py) => pick(fur, lt(nx, ny, nz) * 0.6 + 0.4, x, py));
    for (const s of [-1, 1]) {
      ell(cx + s * 3.2, cy - 1, 1.2, 1.5, hex("#4a4560"));
      dot(cx + s * 3.2 - 0.3, cy - 1.6, WHITE, 1);
      ell(cx + s * 5.2, cy + 1.6, 1.5, 0.9, hex("#eea6ae"));
      line(cx + s * 4.6, cy + 0.6, cx + s * 9.4, cy - 0.2, fur[1]);
      line(cx + s * 4.6, cy + 2.2, cx + s * 9.2, cy + 3, fur[1]);
    }
    ell(cx, cy + 0.8, 0.9, 0.7, hex("#c8487e"));
    line(cx, cy + 1.4, cx - 1.8, cy + 3.2, fur[0]); line(cx, cy + 1.4, cx + 1.8, cy + 3.2, fur[0]);
    line(14.5, b - 3.6, 18, b - 3.6, rubber[6]); line(32, y + 9, 35.5, y + 12, rubber[8]);
  }
  const blocks = [layer(() => block(0)), layer(() => block(1))];
  const knife = layer(() => {
    cap(58.4, 24, 53.4, 43.6, 2.8, 2.6, (nx, ny, nz, u, s, lx, ly, x, y) => {
      const g = Math.sin((s * 3.2 + vn(u * 3, s * 2) * 1.8) * 4.2);
      return pick(wood, lt(nx, ny, nz) * 0.8 + 0.12 + g * 0.07, x, y);
    });
    rod(53.6, 42.2, 52.8, 46, 2.6, 2.4, steel);
    line(51.4, 43.4, 55.6, 44.6, steel[2]); line(51, 45, 55.2, 46.2, steel[12]);
    poly([[50.4, 46.4], [55.2, 47.4], [49, 57.6]], (lx, ly, x, y) => pick(steel, lx < 52.3 - (ly - 46) * 0.2 ? 0.92 - (ly - 46) * 0.02 : 0.5 - (ly - 46) * 0.015, x, y));
    line(56, 31, 60.4, 32.2, vermil[6], 2); line(55.8, 32.6, 60, 33.8, vermil[2], 2);
    dot(58.8, 25, wood[14], 3);
  });
  function render(t) {
    stamp(sheet);
    if (t >= 18 || t < 9) stamp(prints[t >= 18 || t <= 2 ? 0 : t < 6 ? 1 : 2], 0, 0, true);
    const down = t < 9 ? 0 : t < 17 ? Math.round((t - 8) / 8 * 22) : t < 22 ? 22 : t < 31 ? Math.round((31 - t) / 9 * 22) : 0;
    stamp(blocks[t >= 17 && t < 21 ? 1 : 0], 0, down + (t >= 17 && t < 21 ? 1 : 0));
    stamp(knife);
    if (t >= 17 && t < 22) {
      const k = t - 17;
      for (const [a, b, c, d] of [[10, 50, 7, 48.6], [43, 49, 46, 46.6], [10, 57, 6, 58.6]]) {
        const ox = a < 30 ? -k : k;
        for (let i = 0; i <= 5; i++) glint(a + ox + (c - a) * i / 5, b + (d - b) * i / 5, gold);
      }
    }
    if (t > 30 && t < 40) spark(52, 51, t % 4 < 2 ? 5 : 3, hex("#bdeaff"));
    if (t > 22 && t < 34) spark(39, 46, t < 28 ? 5 : 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return eraser_stamp_hi;
},
function(){
const type_sorts_hi = (() => {
  // 活版の金属活字　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const wood = ramp("2a120c 4a2214 6e351a 955024 bd7434 dc9c52 f2c47e", 18);
  const lead = ramp("22263a 434a66 636c8c 8a95ad b4bed2 dbe2ee ffffff", 18);
  const brass = ramp("4a2a08 7a4a10 b07818 e0a832 ffd668 fff4b8", 12);
  const grain = (lx, ly, x, y, v) => pick(wood, v + Math.sin((ly * 1.9 + fbm(lx * 0.12, ly * 0.5) * 5)) * 0.07 + (h2(x, y) - 0.5) * 0.05, x, y);
  const box = layer(() => {
    rect(7, 34, 54, 24, (lx, ly, x, y) => grain(lx, ly, x, y, ly < 35.2 ? 0.9 : ly < 37 ? 0.72 : lx < 8.2 ? 0.82 : 0.55 - (lx - 7) * 0.002));
    rect(10, 37, 48, 21, (lx, ly, x, y) => grain(lx, ly, x, y, ly < 38.4 ? 0.04 : lx < 11.2 ? 0.08 : 0.2));
    for (let i = 1; i < 6; i++) rect(9.8 + i * 8, 37, 0.9, 21, (lx, ly, x, y) => grain(ly, lx, x, y, 0.45));
    rect(10, 47.6, 48, 0.9, (lx, ly, x, y) => grain(lx, ly, x, y, 0.45));
    rect(7, 57.4, 54, 4, (lx, ly, x, y) => grain(lx, ly, x, y, ly < 58.2 ? 0.86 : 0.46 - (lx - 7) * 0.002 - (ly - 58) * 0.03));
    for (const [x, y] of [[9, 59.6], [59, 59.6], [8.6, 36], [59.4, 36]]) ball(x, y, 1.1, 1.1, brass);
  });
  const MARKS = [
    (x, y) => cap(x + 2, y + 0.6, x + 5, y + 2.6, 0.55, 0.55, lead[1]),
    (x, y) => { rect(x + 2, y + 1.1, 3.2, 0.9, lead[1]); rect(x + 3.1, y + 0.3, 1, 2.5, lead[1]); },
    (x, y) => { for (const [a, b] of [[2.3, 0.8], [4.7, 0.8], [2.3, 2.3], [4.7, 2.3]]) ell(x + a, y + b, 0.65, 0.55, lead[1]); },
    (x, y) => { ell(x + 3.5, y + 1.5, 2.1, 1.25, lead[1]); ell(x + 3.5, y + 1.5, 0.9, 0.55, lead[14]); }
  ];
  function sortShape(x, y, m) {
    rect(x, y, 7, 3.2, (lx, ly, px, py) => pick(lead, 0.88 - (lx - x) * 0.02 - (ly - y) * 0.03 + (ly < y + 0.5 ? 0.12 : 0), px, py));
    rect(x, y + 3.2, 7, 7.8, (lx, ly, px, py) => {
      const u = lx - x;
      let v = u < 0.6 ? 0.82 : u < 2.4 ? 0.66 : u < 4.8 ? 0.48 : 0.3;
      v += (vn(px * 0.7, py * 0.12) - 0.5) * 0.16 - (ly - y - 3) * 0.012;
      if (ly > y + 7.6 && ly < y + 8.6) v = 0.12;
      else if (ly >= y + 8.6 && ly < y + 9.2) v += 0.2;
      return pick(lead, v, px, py);
    });
    MARKS[m % 4](x, y);
  }
  const sorts = [0, 1, 2, 3].map(m => layer(() => sortShape(10, 10, m)));
  const stick = layer(() => {
    rect(8, 25, 46, 4.2, (lx, ly, x, y) => pick(lead, (ly < 25.8 ? 0.95 : ly > 28.2 ? 0.28 : 0.64) + (vn(x * 0.1, y * 0.9) - 0.5) * 0.18, x, y));
    rect(8, 13, 4, 12, (lx, ly, x, y) => pick(lead, (lx < 9 ? 0.9 : lx > 11 ? 0.4 : 0.62) + (vn(x * 0.9, y * 0.1) - 0.5) * 0.15, x, y));
    rect(52, 17, 4, 12, (lx, ly, x, y) => pick(lead, (lx < 53 ? 0.72 : lx > 55 ? 0.24 : 0.46) + (vn(x * 0.9, y * 0.1) - 0.5) * 0.15, x, y));
    rect(52, 13.6, 4, 3.6, (lx, ly, x, y) => pick(brass, cyl(lx, 52, 56) - (ly - 14) * 0.04, x, y));
    for (let x = 14; x < 52; x += 2.4) line(x, 26.6, x, x % 12 < 5 ? 28.2 : 27.4, lead[4]);
    ball(10, 27, 1.1, 1.1, brass);
  });
  function render(frame) {
    const t = (frame + 44) % 48;
    const n = Math.floor(t / 16), k = t % 16;
    stamp(box);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 6; col++) {
        if (row === 0 && col === 1 + n * 2 && k >= 2) continue;
        stamp(sorts[(col + row * 3) % 4], 11 + col * 8 - 10, 36 + row * 11 + (col % 2) - 10);
      }
    }
    stamp(stick);
    for (let s = 0; s < n; s++) stamp(sorts[(1 + s * 2) % 4], 14 + s * 12 - 10, 4);
    const sx = 11 + (1 + n * 2) * 8, sy = 37, tx = 14 + n * 12, ty = 14;
    if (k >= 2) {
      const u = Math.min(1, (k - 2) / 9);
      stamp(sorts[(1 + n * 2) % 4], sx + (tx - sx) * u - 10, sy + (ty - sy) * u - Math.sin(u * Math.PI) * 7 - 10);
      if (k >= 11) spark(tx + 6, ty - 2, k < 14 ? 7 : 3);
    } else spark(sx + 3, sy - 2, 5);
    for (let s = 0; s < n; s++) if ((t + s * 5) % 12 < 3) spark(15.4 + s * 12, 15, 4, hex("#bdeaff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return type_sorts_hi;
},
function(){
const lightning_rod_hi = (() => {
  // 屋根の避雷針　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const wall = ramp("5a4a62 8a7880 b4a49c d8c8b0 efe2c8 fdf6e2", 14);
  const copperG = ramp("0c2a2e 14483f 1f6e5a 2f9678 55bc96 93ddb8", 16);
  const wood = ramp("2a120c 52261a 7e4020 a86430 d49250 f0be78", 12);
  const cop = ramp("4a1c14 8a3a1c c46428 ee9452 ffc690 fff0d0", 12);
  const cloud = ramp("22203a 37355a 52527c 7676a0 9c9cc0", 12);
  const cloudL = ramp("5a6090 8a92bc bcc6e0 e2eafc ffffff", 12);
  const soil = ramp("24100c 45221a 6a3a22 93582e", 8);
  const leaf = ramp("14432f 1f6b3c 359a45 6cc74e b4e86a", 10);
  const house = layer(() => {
    rect(21, 43, 26, 14, (lx, ly, x, y) => {
      const row = Math.floor((ly - 43) / 3.2), off = (row & 1) * 3.2;
      const bx = (lx + off) % 6.4, by = (ly - 43) % 3.2;
      let v = 0.72 - (lx - 21) * 0.014 + (h2(Math.floor((lx + off) / 6.4), row) - 0.5) * 0.22 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.16;
      if (by < 0.5 || bx < 0.5) v -= 0.28; else if (by < 1) v += 0.1;
      if (ly < 47) v -= 0.18;
      return pick(wall, v, x, y);
    });
    rect(29.4, 46.4, 9.2, 10, (lx, ly, x, y) => pick(wood, lx < 30.4 || ly < 47.4 ? 0.62 : 0.3, x, y));
  });
  const roof = layer(() => {
    poly([[34, 20], [52, 44], [16, 44]], (lx, ly, x, y) => {
      const row = Math.floor((ly - 20) / 4), by = (ly - 20) % 4, off = (row & 1) * 2.6;
      const bx = (lx + off) % 5.2;
      let v = (lx < 30 ? 0.68 : lx < 38 ? 0.56 : 0.34) + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.34;
      const edge = 3.2 + 0.7 * Math.sin(bx / 5.2 * Math.PI);
      if (by > edge) v -= 0.24; else if (by < 0.8) v += 0.14;
      if (bx < 0.45) v -= 0.14;
      return pick(copperG, v, x, y);
    });
    line(34, 20.4, 16.6, 43.6, copperG[13]); line(34, 20.4, 51.4, 43.6, copperG[3]);
    rect(14, 43, 41, 3.2, (lx, ly, x, y) => pick(wood, (ly < 43.9 ? 0.9 : ly > 45.3 ? 0.28 : 0.55) - (lx > 40 ? 0.14 : 0) + Math.sin(ly * 6 + vn(lx * 0.3, ly) * 4) * 0.06, x, y));
  });
  const ground = layer(() => {
    rect(9, 56, 50, 5.4, (lx, ly, x, y) => {
      if ((lx < 10.2 || lx > 57.8) && ly > 60.2) return 0;
      const top = 57.6 + vn(lx * 0.9, 3) * 1.2;
      if (ly < top) return pick(leaf, 0.9 - (ly - 56) * 0.34 + (h2(x, y) - 0.5) * 0.3, x, y);
      return pick(soil, 0.55 - (ly - 58) * 0.08 + (vn(x * 0.35, y * 0.35) - 0.5) * 0.9, x, y);
    });
  });
  const finial = layer(() => {
    rod(34.4, 15, 34.4, 22, 1.7, 2, cop);
    ball(34.4, 22, 3.2, 2.2, cop);
    ball(34.4, 17.4, 2.2, 1.3, cop);
    poly([[33.5, 15.4], [34.4, 5], [35.3, 15.4]], (lx, ly, x, y) => pick(cop, lx < 34.4 ? 0.86 : 0.45, x, y));
  });
  function cloudShape(r) {
    const c = (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) * 0.75 + 0.1 + (fbm(x * 0.14, y * 0.14) - 0.5) * 0.3 - (ly > 13 ? 0.14 : 0), x, y);
    ell(13, 11, 8, 5.2, c); ell(19, 8.4, 7, 5, c); ell(10.4, 9, 5.4, 4, c); ell(22.4, 12, 6.2, 4, c);
  }
  const clouds = [layer(() => cloudShape(cloud)), layer(() => cloudShape(cloudL))];
  const wire = [[35.6, 16], [38.6, 23], [54, 44], [49, 46.4], [49, 57]];
  const lens = [];
  let total = 0;
  for (let i = 1; i < wire.length; i++) {
    const d = Math.hypot(wire[i][0] - wire[i - 1][0], wire[i][1] - wire[i - 1][1]);
    lens.push(d); total += d;
  }
  const cable = layer(() => {
    for (let i = 1; i < wire.length; i++) {
      const a = wire[i - 1], b = wire[i];
      rod(a[0], a[1], b[0], b[1], 0.75, 0.75, cop);
    }
    for (const [x, y] of [[43, 29], [50, 38.6], [49, 51]]) rect(x - 1.2, y - 0.8, 2.6, 1.6, (lx, ly, px, py) => pick(wood, ly < y ? 0.3 : 0.1, px, py));
  });
  function at(d) {
    for (let i = 0; i < lens.length; i++) {
      if (d <= lens[i]) {
        const u = d / lens[i];
        return [wire[i][0] + (wire[i + 1][0] - wire[i][0]) * u, wire[i][1] + (wire[i + 1][1] - wire[i][1]) * u];
      }
      d -= lens[i];
    }
    return wire[wire.length - 1];
  }
  const C1 = hex("#a8f4ee"), C2 = hex("#3a86d8"), C3 = hex("#6cc0f0"), C4 = hex("#bdeaff");
  function render(t) {
    const flash = t >= 7 && t < 15;
    stamp(house);
    const lit = t >= 24 && t < 40;
    obj(() => {
      rect(30.6, 47.6, 7, 8.8, (lx, ly, x, y) => lit ? pick(cop, 1.02 - Math.hypot(lx - 34, ly - 52) * 0.11, x, y) : pick(cloud, 0.45 + (lx + ly < 84 ? 0.25 : 0), x, y));
      rect(33.6, 47.6, 0.9, 8.8, wood[2]); rect(30.6, 51.6, 7, 0.9, wood[2]);
    });
    stamp(ground);
    stamp(roof);
    stamp(finial);
    stamp(cable);
    if (t >= 10 && t < 34) {
      const head = (t - 10) * 3.6;
      for (let d = Math.max(0, head - 16); d < Math.min(total, head); d += 0.45) {
        const q = at(d), tip = head - d < 5;
        glint(q[0] - 0.4, q[1], tip ? WHITE : C1, 2);
        glint(q[0] + 0.6, q[1], tip ? C1 : C2, 2);
        if (tip) { glint(q[0] - 1.2, q[1], C3, 1); glint(q[0] + 1.6, q[1] - 0.6, C3, 1); }
      }
    }
    stamp(clouds[flash ? 1 : 0]);
    if (flash && t !== 11) {
      const pts = [[23, 11], [26, 9], [29, 9.6], [27.4, 6.2], [31, 6.8], [34.4, 4.8]];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        for (let k = 0; k <= 10; k++) {
          const x = a[0] + (b[0] - a[0]) * k / 10, y = a[1] + (b[1] - a[1]) * k / 10;
          glint(x, y - 0.8, C3, 2); glint(x, y + 0.8, C3, 2);
        }
      }
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        for (let k = 0; k <= 12; k++) glint(a[0] + (b[0] - a[0]) * k / 12, a[1] + (b[1] - a[1]) * k / 12, WHITE, 2);
      }
      spark(34.4, 5, 7, C1);
      for (const [a, b, c, d] of [[42, 9, 46, 6], [42, 14, 48, 16], [26, 15, 23, 18]]) for (let k = 0; k <= 8; k++) glint(a + (c - a) * k / 8, b + (d - b) * k / 8, C4, 1);
    } else if (t < 7 && t % 3 === 0) {
      spark(20, 10, 3, C1); spark(34.4, 5, 3, C4);
    } else if (t % 8 < 4) spark(34.4, 5.4, 2, C4);
    if (t >= 28 && t < 40) {
      const k = t - 28;
      spark(49, 56.6, k < 6 ? 6 : 3, C1);
      glint(49 - k * 0.8, 56 - (k % 4), C3); glint(49 + k * 0.8, 56 - ((k + 2) % 4), C3);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return lightning_rod_hi;
},
function(){
const suikinkutsu_hi = (() => {
  // 水琴窟　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const clay = ramp("3a140c 632414 8e3a1a b8582a da7e3c f2ac62", 16);
  const stone = ramp("1e1c2a 383446 565264 787486 9e9aaa c8c4cc", 16);
  const earth = ramp("1c0c08 341a10 52291a 723c22 965630", 10);
  const moss = ramp("10321e 1f5a30 379240 68c048 a8e260 dcf59a", 12);
  const bam = ramp("4a3408 7a5c10 b08a1c e0ba38 f8dc68 fff4b0", 14);
  const water = ramp("0c1438 172658 24468c 3274c0 58aee4", 10);
  const dark = ramp("08050e 140e1c 221a2c 322840", 8);
  const AQ = hex("#a8f4ee"), AQ2 = hex("#3fc4c8"), AQ3 = hex("#1f7c86"), BL = hex("#bdeaff"), BL2 = hex("#6cc0f0"), BL3 = hex("#3a86d8");
  const stoneFn = (base, f) => (lx, ly, x, y) => {
    const n = fbm(x * 0.16, y * 0.16), sp = h2(x, y);
    let v = base + (n - 0.5) * 0.55 + (sp > 0.93 ? 0.2 : sp < 0.06 ? -0.2 : 0);
    return pick(stone, f ? v + f(lx, ly) : v, x, y);
  };
  const jar = layer(() => {
    rect(7, 27, 54, 35, (lx, ly, x, y) => {
      let v = 0.55 - (ly - 27) * 0.008 + (vn(x * 0.22, y * 0.22) - 0.5) * 0.7 + (h2(x, y) - 0.5) * 0.15;
      if ((lx < 9 || lx > 59) && ly > 60.4) return 0;
      return pick(earth, v, x, y);
    });
    for (let i = 0; i < 11; i++) {
      const x = 9.4 + i * 5, y = 58 + (i % 3);
      ell(x, y, 2.6, 2, (nx, ny, nz, lx, ly, px, py) => pick(stone, lt(nx, ny, nz) * 0.8 + (h2(px, py) - 0.5) * 0.14, px, py));
    }
    const terra = (lx, ly, x, y) => pick(clay, cl(cyl(lx, 15, 54) * 0.95 + (fbm(x * 0.13, y * 0.13) - 0.5) * 0.28 + (Math.sin(ly * 4.4) > 0.9 ? -0.1 : 0) - (ly < 33 ? -0.06 : 0), 0, 1), x, y);
    ell(34, 45, 18, 15, (nx, ny, nz, lx, ly, x, y) => terra(lx, ly, x, y));
    rect(16, 45, 36.4, 12, terra);
    const hollow = (lx, ly, x, y) => pick(dark, 0.3 + (lx - 34) * 0.02 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.4, x, y);
    ell(34, 45, 15, 12, (nx, ny, nz, lx, ly, x, y) => hollow(lx, ly, x, y));
    rect(19, 45, 30, 11, hollow);
    rect(31.6, 29, 5, 6, hollow);
    rect(19, 51, 30, 6, (lx, ly, x, y) => pick(water, (ly < 51.6 ? 0.95 : 0.62 - (ly - 51) * 0.09) + (vn(x * 0.12, y * 0.8) - 0.5) * 0.3, x, y));
  });
  const top = layer(() => {
    for (const [x, w] of [[7, 23], [39, 22]]) {
      rect(x, 26, w, 4.2, (lx, ly, px, py) => {
        if (ly > 28.6 + vn(lx * 1.1, 2) * 1.6) return 0;
        return pick(moss, 0.86 - (ly - 26) * 0.22 + (h2(px, py) - 0.5) * 0.36, px, py);
      });
    }
    ell(16, 22, 9.2, 6.2, (nx, ny, nz, lx, ly, x, y) => stoneFn(lt(nx, ny, nz) * 0.75 + 0.08)(lx, ly, x, y));
    ell(53, 23, 8.2, 5.2, (nx, ny, nz, lx, ly, x, y) => stoneFn(lt(nx, ny, nz) * 0.75 + 0.06)(lx, ly, x, y));
    for (const [cx, cy, rx, ry] of [[14, 17.2, 5.4, 2.6], [20, 19, 3.4, 2.2], [55, 19, 4.4, 2.2]]) {
      ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(moss, lt(nx, ny, nz) + (h2(x, y) - 0.5) * 0.4, x, y));
    }
    for (const [cx, cy, rx] of [[26, 26, 4.2], [43, 26, 3.7]]) ell(cx, cy, rx, 2.5, (nx, ny, nz, lx, ly, x, y) => stoneFn(lt(nx, ny, nz) * 0.7 + 0.12)(lx, ly, x, y));
  });
  const ladle = layer(() => {
    cap(38, 10, 58.4, 7, 1.5, 1.4, (nx, ny, nz, u, s, lx, ly, x, y) => {
      const node = Math.abs((u * 3.1) % 1 - 0.5);
      return pick(bam, lt(nx, ny, nz) * 0.95 + (node > 0.46 ? -0.35 : node > 0.4 ? 0.2 : 0) + (vn(x * 0.1, y * 0.9) - 0.5) * 0.12, x, y);
    });
    rect(27, 7, 13, 9.2, (lx, ly, x, y) => pick(bam, cyl(lx, 27, 40) + (vn(x * 0.9, y * 0.08) - 0.5) * 0.22, x, y));
    ell(33.5, 16, 6.5, 1.4, (nx, ny, nz, lx, ly, x, y) => (ly >= 16 ? pick(bam, cyl(lx, 27, 40) - 0.14, x, y) : 0));
    ell(33.5, 7, 6.6, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(bam, 0.8 - nx * 0.2, x, y));
    ell(33.5, 7.3, 5, 1.3, (nx, ny, nz, lx, ly, x, y) => pick(water, 0.7 - ny * 0.2 - nx * 0.2, x, y));
    rect(27, 13, 13, 0.9, bam[3]);
  });
  function render(t) {
    stamp(jar);
    const u = t % 24;
    for (let k = 0; k < 3; k++) {
      const a0 = (u - 8 - k * 4 + 24) % 24;
      if (a0 > 13) continue;
      const r = 3 + a0, col = a0 < 5 ? AQ : a0 < 9 ? AQ2 : AQ3;
      for (let a = 0; a < 150; a++) {
        const an = a / 150 * TAU, x = 34 + Math.cos(an) * r, y = 51 + Math.sin(an) * r * 0.75;
        if (Math.sin(an) < 0.15 && x > 20 && x < 48.6 && y > 35) glint(x, y, col, a0 < 9 ? 2 : 1);
      }
      const w = Math.min(14, 2 + a0);
      for (let i = 0; i < 4; i++) { glint(34 - w + i * 0.6, 52.8, i < 2 ? BL : BL2, 1); glint(34 + w - i * 0.6, 52.8, i < 2 ? BL : BL2, 1); }
    }
    stamp(top);
    stamp(ladle);
    if (u < 5) {
      obj(() => { ell(33.5, 16.8 + u * 0.3, 0.8, 0.6 + u * 0.25, BL2); dot(33.2, 16.6 + u * 0.3, BL, 1); });
    } else if (u < 9) {
      const y = [23, 30, 39, 47][u - 5];
      obj(() => { ell(34, y, 1.1, 1.5, BL2); poly([[33, y - 0.4], [34, y - 3.4], [35, y - 0.4]], BL3); dot(33.6, y - 0.4, WHITE, 2); });
    } else if (u < 12) {
      const k = u - 9;
      glint(31 - k, 49 - k, BL); glint(37 + k, 49 - k, BL); glint(32 - k * 0.5, 48 - k * 1.6, BL2); glint(36 + k * 0.5, 48 - k * 1.6, BL2);
      spark(34, 48 - k * 2, 3, BL);
    }
    if (t % 16 < 4) spark(57, 7, 3, hex("#fff7bd"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return suikinkutsu_hi;
},
function(){
const crosswalk_button_hi = (() => {
  // 押しボタン信号箱　12fps・48コマ
  const S = 164, Z = S / 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 12, o = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      o[i] = mix(src[k], src[k + 1], f - k);
    }
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.4; }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  function cyl(lx, x0, x1) { const u = cl((lx - x0) / (x1 - x0) * 2 - 1, -1, 1); return lt(u, 0, Math.sqrt(1 - u * u)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(S - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(S - 1, Math.ceil(y1 * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    const flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function rect(x0, y0, w, h, fn) {
    const flat = typeof fn === "number";
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => (lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? (flat ? fn : fn(lx, ly, x, y)) : 0));
  }
  function ell(cx, cy, rx, ry, fn) {
    const flat = typeof fn === "number";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : flat ? fn : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(p, fn) {
    const flat = typeof fn === "number", n = p.length, xs = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { if (p[i][1] < lo) lo = p[i][1]; if (p[i][1] > hi) hi = p[i][1]; }
    const ya = Math.max(0, Math.floor(lo * Z)), yb = Math.min(S - 1, Math.ceil(hi * Z));
    if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] * Z - 0.5));
        if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb;
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn((x + 0.5) / Z, ly, x, y);
          if (c) T[y * S + x] = c;
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias, tex) {
    ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0) + (tex ? (vn(x * 0.3, y * 0.3) - 0.5) * tex : 0), x, y));
  }
  function rod(x0, y0, x1, y1, r0, r1, r, bias) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => pick(r, lt(nx, ny, nz) + (bias || 0), x, y));
  }
  function dev(x, y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < S && b < S) {
        T[b * S + a] = c;
        if (a < bx0) bx0 = a; if (a > bx1) bx1 = a; if (b < by0) by0 = b; if (b > by1) by1 = b;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const o = (w - 1) >> 1, ax = Math.round(x0 * Z), ay = Math.round(y0 * Z), ex = Math.round(x1 * Z), ey = Math.round(y1 * Z);
    const n = Math.max(1, Math.abs(ex - ax), Math.abs(ey - ay));
    for (let k = 0; k <= n; k++) dev(Math.round(ax + (ex - ax) * k / n) - o, Math.round(ay + (ey - ay) * k / n) - o, c, w);
  }
  function dot(x, y, c, w) { w = w || 2; dev(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w); }
  const INK = hex("#1c0f22");
  function layer(fn) {
    const prev = T, buf = new Uint32Array(S * S);
    T = buf; fn(); T = prev;
    const p = [], e = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (buf[i]) p.push(x, y, buf[i]);
        else if ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) || (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S])) e.push(x, y);
      }
    }
    return { p: Float64Array.from(p), e: Int16Array.from(e) };
  }
  function stamp(L, dx, dy, noEdge) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const p = L.p, e = L.e;
    if (!noEdge) {
      for (let k = 0; k < e.length; k += 2) {
        const x = e[k] + dx, y = e[k + 1] + dy;
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const i = y * S + x;
        if (fb[i]) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let k = 0; k < p.length; k += 3) {
      const x = p[k] + dx, y = p[k + 1] + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) fb[y * S + x] = p[k + 2];
    }
  }
  function obj(fn) {
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    T = scratch; fn(); T = fb;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(S - 1, bx1 + 1), ya = Math.max(0, by0 - 1), yb = Math.min(S - 1, by1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = scratch[i];
        if (c) fb[i] = c;
        else if (fb[i] && ((x > 0 && scratch[i - 1]) || (x < S - 1 && scratch[i + 1]) || (y > 0 && scratch[i - S]) || (y < S - 1 && scratch[i + S]))) fb[i] = mix(fb[i], INK, 0.66);
      }
    }
    for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
  }
  const WHITE = hex("#ffffff");
  function spark(x, y, r, c) { post.push([0, Math.round(x * Z), Math.round(y * Z), r, c === undefined ? hex("#ffe27a") : c]); }
  function glint(x, y, c, w) { w = w || 2; post.push([1, Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, c]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function ink(c, k) { return pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        data[i] = n ? ink(n, 0.22) : 0;
      }
    }
    for (const s of post) {
      const x = s[1], y = s[2], r = s[3], c = s[4];
      if (s[0]) { for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) put(x + i, y + j, c); continue; }
      put(x, y, WHITE); put(x - 1, y, WHITE); put(x + 1, y, WHITE); put(x, y - 1, WHITE); put(x, y + 1, WHITE);
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c);
      for (let k = 2; k <= r; k++) {
        const q = k <= r / 2 ? WHITE : c;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const N = 48;
  const pole = ramp("1c2038 3a3f55 5d6680 8a95ad bcc6d8 eef3fa", 14);
  const yel = ramp("6a3a08 a86a10 e09c1c ffc63a ffe466 fff9c8", 16);
  const red = ramp("4a0614 8a1026 c01c30 ec3d3c ff7a62 ffd0c0", 14);
  const skin = ramp("7a3c30 a8604a d28a68 eeb088 ffd2a8 ffead2", 16);
  const sleeve = ramp("141c48 1c2a5e 2850a0 3a86d8 6cc0f0", 12);
  const glass = ramp("0c0816 17121f 2e2a3e 4a4560", 8);
  const lamp = ramp("8a2e10 c4501a f47a24 ff9c32 ffc46a fff2c0", 10);
  const lampOff = ramp("1c0c10 3a1a14 5a2e1c", 6);
  const back = layer(() => {
    rect(18, 5, 12, 58, (lx, ly, x, y) => pick(pole, cyl(lx, 18, 30) + (vn(x * 0.8, y * 0.07) - 0.5) * 0.16 - (ly > 57 && ly < 58 ? 0.3 : 0), x, y));
    rect(17, 5, 14, 2.4, (lx, ly, x, y) => pick(pole, cyl(lx, 17, 31) + 0.1, x, y));
  });
  const box = layer(() => {
    const paint = v => (lx, ly, x, y) => pick(yel, v(lx, ly) + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.1 + (h2(x, y) - 0.5) * 0.03, x, y);
    rect(12, 12, 28, 43, paint((lx, ly) => ly < 13.4 ? 0.95 : lx < 13.4 ? 0.88 : lx > 38 ? 0.36 : lx > 36 ? 0.46 : ly > 53 ? 0.34 : 0.68 - (lx - 12) * 0.006 - (ly - 12) * 0.004));
    rect(14, 9.8, 24, 2.4, paint(lx => lx > 33 ? 0.44 : 0.82));
    rect(15.4, 15.4, 21.2, 12.2, paint(() => 0.3));
    rect(16, 16, 20, 11, (lx, ly, x, y) => pick(glass, lx < 17 || ly < 17 ? 0.14 : 0.55 - (ly - 17) * 0.03 + ((lx + ly) > 40 && (lx + ly) < 43 ? 0.35 : 0), x, y));
    ell(26, 39, 10.4, 10.4, (nx, ny, nz, lx, ly, x, y) => pick(pole, lt(nx, ny, nz) * 0.9 + 0.05, x, y));
    ell(26, 39, 8.2, 8.2, (nx, ny, nz, lx, ly, x, y) => pick(glass, 0.2 + ny * 0.4 + nx * 0.2, x, y));
    rect(17, 50.6, 18, 2.2, (lx, ly, x, y) => pick(yel, ly < 51.6 ? 0.18 : 0.92, x, y));
    for (const [x, y] of [[14.6, 15], [37.4, 15], [14.6, 52], [37.4, 52]]) {
      ball(x, y, 1.3, 1.3, pole);
      line(x - 0.7, y - 0.7, x + 0.7, y + 0.7, pole[2]);
    }
  });
  const btn = [layer(() => {
    ell(26, 39, 7.2, 7.2, (nx, ny, nz, lx, ly, x, y) => pick(red, lt(nx, ny, nz) * 0.9 + 0.02, x, y));
    ell(23.4, 36.2, 2.2, 1.5, red[12]); dot(23, 35.8, WHITE, 2);
  }), layer(() => {
    ell(26.5, 39.5, 6.2, 6.2, (nx, ny, nz, lx, ly, x, y) => pick(red, lt(-nx * 0.4, -ny * 0.4, nz) * 0.5 + 0.08, x, y));
  })];
  const hand = layer(() => {
    const x = 29, y = 40;
    const sk = bias => (nx, ny, nz, u, s, lx, ly, px, py) => pick(skin, lt(nx, ny, nz) * 0.85 + bias + (vn(px * 0.3, py * 0.3) - 0.5) * 0.07, px, py);
    ell(x + 16, y + 8, 7.2, 7.2, (nx, ny, nz, lx, ly, px, py) => pick(skin, lt(nx, ny, nz) * 0.8 + 0.1, px, py));
    cap(x + 1, y, x + 14, y + 3.2, 2.3, 3.2, sk(0.12));
    cap(x + 12, y + 6, x + 6.4, y + 9, 2.6, 2.3, sk(0.02));
    cap(x + 13.4, y + 11, x + 8.4, y + 13, 2.5, 2.2, sk(-0.08));
    line(x + 8, y + 7, x + 13.4, y + 5, skin[3]);
    line(x + 10, y + 11, x + 15, y + 9, skin[3]);
    ell(x + 2.2, y - 0.6, 1.9, 0.9, (nx, ny, nz, lx, ly, px, py) => pick(red, 0.9 - nx * 0.1 + ny * 0.1, px, py));
  });
  const cuff = layer(() => {
    const x = 29, y = 40;
    poly([[x + 17, y + 1], [x + 24, y + 6], [x + 19, y + 18], [x + 12, y + 14]], (lx, ly, px, py) => {
      let v = 0.62 - (lx - x - 14) * 0.035 - (ly - y - 8) * 0.012 + (((px + py) % 3 === 0 ? 0.09 : -0.02));
      return pick(sleeve, v, px, py);
    });
    cap(x + 17, y + 2, x + 13, y + 13.4, 1.2, 1.2, (nx, ny, nz, u, s, lx, ly, px, py) => pick(sleeve, lt(nx, ny, nz) * 0.6 + 0.45, px, py));
  });
  function render(frame) {
    const t = (frame + 13) % 48;
    stamp(back);
    const press = t >= 8 && t < 18;
    stamp(box);
    const lit = t >= 12 ? Math.floor((t - 12) / 4) % 4 : -1;
    for (let i = 0; i < 3; i++) {
      const on = lit === i || lit === 3, cx = 20 + i * 6;
      ell(cx, 21.4, 2.5, 2.5, (nx, ny, nz, lx, ly, x, y) => on ? (fb[y * S + x] = pick(lamp, 1.05 - (nx * nx + ny * ny) * 0.8, x, y)) : (fb[y * S + x] = pick(lampOff, lt(nx, ny, nz), x, y)));
      if (on) {
        dot(cx - 0.8, 20.6, WHITE, 2);
        for (const dy of [-3.6, 3.8]) { glint(cx - 0.6, 21.4 + dy, lamp[7]); glint(cx + 0.6, 21.4 + dy, lamp[6]); }
      }
    }
    stamp(btn[press ? 1 : 0]);
    const d = t < 4 ? 9 : t < 8 ? 9 - (t - 3) * 2 : press ? 0 : t < 24 ? Math.round((t - 17) * 1.5) : 9;
    stamp(hand, d, Math.round(d * 0.3));
    stamp(cuff, d, Math.round(d * 0.3));
    if (t >= 8 && t < 12) for (const [a, b, c, e] of [[16, 33, 13, 30], [15, 39, 11, 39], [16, 45, 13, 48]]) for (let i = 0; i <= 6; i++) glint(a + (c - a) * i / 6, b + (e - b) * i / 6, WHITE);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return crosswalk_button_hi;
}
]);
