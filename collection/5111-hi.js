window.pixelBatch("5111-hi",[
function(){
const bernoulli_ball_hi = (() => {
  // 気流に浮かぶ球　12fps・48コマ
  const GRID = 70, MX = 1, MY = 0;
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

  const dark = M("dark", 1), blue = M("blue", 1), steel = M("steel", 1), gold = M("gold", 9);
  const fan = bake(() => {
    part(() => {
      box(12, 57, 45, 7, dark, 2, 0.04);
      for (let x = 16; x < 36; x += 2.4) line(x, 59.4, x, 62, P("V"), 2);
      line(14, 57.8, 54, 57.8, P("Z"), 1);
    });
    part(() => {
      poly([[24, 46], [44, 46], [50, 58], [18, 58]], blue, (x) => (x < 25 ? 0.2 : x < 31 ? 0.06 : x > 42 ? -0.24 : -0.08), 1.2);
      for (let k = 0; k < 3; k++) { line(30, 51 + k * 2, 38.6, 51 + k * 2, P("A"), 2); line(30, 51.8 + k * 2, 38.6, 51.8 + k * 2, P("D"), 1); }
      for (const [x, y] of [[23, 55], [45, 55], [26.5, 48.6], [41.5, 48.6]]) { oval(x, y, 0.9, 0.9, P("3")); dot(x - 0.3, y - 0.3, P("5"), 1); }
    });
    part(() => {
      ell(34, 46, 12, 4, steel);
      ell(34, 46, 9.2, 2.5, dark, -0.3);
      for (let x = 28; x <= 40; x += 3) line(x, 44.6, x, 47.4, P("Y"), 1);
      line(27, 46, 41, 46, P("2"), 1);
    });
  });

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const bx = 34 + 5 * Math.sin(ph), by = 21 + 2.5 * Math.sin(ph * 3);
    stamp(fan);
    ell(52, 61, 2, 1.6, M("green", 9), f % 24 < 18 ? 0.2 : -0.3);
    fx(() => {
      for (const s of [-1, 1]) {
        for (let lane = 0; lane < 2; lane++) {
          for (let y = 42; y >= 5 + lane * 6; y -= 0.5) {
            const near = Math.max(0, 1 - Math.abs(y - by) / 18);
            const x = 34 + (bx - 34) * near + s * (5 + lane * 5 + near * (10 + lane * 1.5) + Math.max(0, 14 - y) * 0.35);
            const u = ((y + f * 2 + lane * 6) % 16 + 16) % 16;
            if (u < 10) {
              dot(x, y, P(u < 3 ? "E" : lane ? "C" : "D"), u > 7.5 || u < 1 ? 1 : lane ? 2 : 3);
              if (!lane && u < 6 && u > 2) dot(x + s, y, P("C"), 1);
            }
          }
        }
      }
      for (const dx of [-4, 3]) {
        for (let y = by + 15; y < 43; y += 0.5) {
          if ((((y + f * 2 + dx) % 8) + 8) % 8 < 4) dot(34 + dx + (bx - 34) * (43 - y) / 20, y, P("D"), 2);
        }
      }
    });
    part(() => {
      const a = ph * 2, ca = Math.cos(a), sa = Math.sin(a);
      shape(bx - 13.4, by - 13.4, bx + 13.4, by + 13.4, (x, y, px, py) => {
        const dx = x - bx, dy = y - by, d = (dx * dx + dy * dy) / 178;
        if (d > 1) return 0;
        const nx = dx / 13.35, ny = dy / 13.35;
        let v = lit(nx, ny, Math.sqrt(1 - d)) + 0.08;
        if (nx + ny > 0.9 && d > 0.72) v += 0.16;
        const q = dy * ca - dx * sa, w = dx * ca + dy * sa;
        const s = 5 * Math.sqrt(Math.max(0, 1 - w * w / 178));
        if (Math.abs(q - s) < 1.1) v -= 0.27;
        else if (Math.abs(q - s - 1.5) < 0.45) v += 0.17;
        return col(gold, v, x, y, px, py);
      });
      oval(bx - 5, by - 6, 2.8, 2.2, P("5"));
      dot(bx - 8, by - 2, P("q"), 3);
      dot(bx - 1.4, by - 7.8, P("5"), 2);
    });
    spark(8, 12 + Math.round(2 * Math.sin(ph * 2)), f % 16 < 8 ? 2 : 1, P("p"), P("5"));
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
return bernoulli_ball_hi;
},
function(){
const micropipette_hi = (() => {
  // マイクロピペット　12fps・48コマ
  const GRID = 74, MX = -4, MY = 5;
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

  const white = M("white", 9), blue = M("blue", 9), skin = M("skin", 7), steel = M("steel", 2), dark = M("dark", 0), yel = M("gold", 9);
  const glass = M("glass", 9);
  const rack = bake(() => {
    part(() => {
      poly([[13, 47], [30, 47], [28, 57], [23, 63], [20, 63], [15, 57]], glass, (x, y) => (x < 17 ? 0.2 : x > 26 ? -0.2 : 0) + (y > 54 ? -0.12 : 0.1), 1.4);
      line(17, 49, 17, 58, P("5"), 3);
      for (let k = 0; k < 4; k++) line(25, 50 + k * 2, 27, 50 + k * 2, P("B"), 1);
      line(14.4, 54, 28.6, 54, P("C"), 1);
    });
    part(() => {
      box(11, 45, 21, 4, white, 1);
      seg(31, 46, 36, 42, 0.9, 0.9, white);
      box(34, 37, 10, 5, white, 2);
      line(35, 39.4, 42, 39.4, P("3"), 1);
    });
    for (const [x, m, hi] of [[45, M("green", 9), "J"], [55, M("blue", 9), "E"]]) {
      part(() => {
        poly([[x, 48], [x + 8, 48], [x + 7, 58], [x + 4, 62], [x + 1, 58]], glass, (u) => (u < x + 3 ? 0.22 : -0.02), 1);
        shape(x, 53.4, x + 8, 62, (u, v, px, py) => (g[py * S + px] ? col(m, 0.62 - (u - x - 3) * 0.08 - (v - 54) * 0.02, u, v, px, py) : 0));
        line(x + 1, 53.6, x + 7, 53.6, P(hi), 2);
        line(x + 2, 49.4, x + 2, 56, P("5"), 2);
        box(x - 1, 45, 11, 4, white, 1);
        for (let k = 1; k < 9; k += 2) line(x + k - 0.6, 46, x + k - 0.6, 47.4, P("3"), 1);
      });
    }
  });

  function scene(f) {
    const t = f % 48;
    const press = t < 6 ? t / 6 : t < 26 ? 1 : t < 34 ? 1 - (t - 26) / 8 : 0;
    const py = Math.round(5 * press);
    stamp(rack);
    if (t > 26 && press > 0) dot(21, 62, P("P"), 3);
    xf(0.78, 22, 44, 0, -2);
    part(() => {
      poly([[18, 30], [26, 30], [23, 44], [21, 44]], yel, (x) => (x < 21 ? 0.2 : x > 23 ? -0.18 : 0.02), 0.8);
      if (press < 0.5 || t < 8) poly([[20, 37], [24, 37], [23, 43], [21, 43]], M("purple", 9), null, 0, 0.1);
      line(20, 31, 21, 41, P("5"), 2);
      line(18.4, 31.2, 25.6, 31.2, P("n"), 1);
    });
    part(() => {
      cyl(19, 24, 7, 8, steel);
      poly([[15, 6], [29, 6], [27, 25], [17, 25]], white, (x) => (x < 19 ? 0.04 : x < 22 ? 0.24 : x > 25 ? -0.22 : -0.02), 1);
    });
    part(() => {
      cyl(14, 2, 17, 6, blue);
      line(14, 6.4, 30, 6.4, P("A"), 1);
      box(18, 11, 8, 8, dark, 1);
      // 目盛り窓
      line(19, 13.2, 24, 13.2, P("I"), 2); line(19, 16.2, 22.4, 16.2, P("I"), 2);
      dot(23.8, 16.2, P("J"), 2);
    });
    part(() => {
      seg(28, 7, 33, 10, 1.7, 1.7, blue);
      seg(33, 10, 32, 14, 1.7, 1.3, blue);
    });
    part(() => {
      cyl(20, -7 + py, 5, 9 - py, steel);
      cyl(17, -10 + py, 11, 5, blue, false, 0.08);
      line(18, -9.6 + py, 26, -9.6 + py, P("E"), 2);
    });
    part(() => {
      seg(35, -3 + py, 25, -12 + py, 4.5, 3.7, skin);
      ell(23.5, -12.5 + py, 2.3, 1.7, M("pink", 9), 0.12);
      line(29, -10.4 + py, 27.6, -7.6 + py, P("t"), 1);
    });
    part(() => {
      seg(35, -3 + py, 36, 9, 4.9, 4.1, skin);
      line(33, 4, 39, 3, P("t"), 1);
    });
    xf();
    if (t >= 8 && t < 22) {
      const y = 43 + Math.min(16, (t - 8) * (t - 8) * 0.12);
      part(() => {
        poly([[21.5, y - 3.2], [23.9, y + 1], [19.1, y + 1]], M("purple", 9), null, 0.5, 0.06);
        ell(21.5, y + 1, 2.2, 2, M("purple", 9), 0.14);
        dot(20.6, y + 0.2, P("5"), 2);
      });
    }
    if (t >= 22 && t <= 40) {
      part(() => {
        poly([[17, 57], [26, 57], [23, 61.4], [20, 61.4]], M("purple", 9), null, 0.8);
        line(17.6, 57.2, 25.6, 57.2, P("Q"), 2);
      });
      if (t < 28) spark(21, 53, 3, P("Q"), P("5"));
    } else {
      box(19, 59, 5, 3, M("purple", 9), 1.2);
      line(19, 59, 23, 59, P("Q"), 2);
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
return micropipette_hi;
},
function(){
const diatom_hi = (() => {
  // ケイソウの殻　12fps・48コマ
  const GRID = 72, MX = 1, MY = 1;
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

  const rim = M("dark", 1), field = M("blue", 0), water = M("teal", 0), shell = M("green", 9), pale = M("teal", 9), lime = M("cream", 9);
  const view = bake(() => {
    part(() => {
      ell(34, 34, 30.5, 30.5, rim, 0.02);
      for (let k = 0; k < 40; k++) {
        const a = k / 40 * Math.PI * 2;
        line(34 + Math.cos(a) * 28, 34 + Math.sin(a) * 28, 34 + Math.cos(a) * 29.8, 34 + Math.sin(a) * 29.8, P("X"), 2);
      }
    });
    part(() => {
      shape(7, 7, 61, 61, (x, y, px, py) => {
        const d = Math.hypot(x - 34, y - 34);
        if (d > 26.8) return 0;
        const d2 = Math.hypot(x - 31, y - 31);
        return col(d2 < 23 ? water : field, d2 < 23 ? 0.32 - d2 / 23 * 0.2 : 0.22 - (d - 20) * 0.01, x, y, px, py);
      });
      for (let k = 0; k < 40; k++) {
        const x = 34 + Math.cos(k * 2.4) * (k * 0.62), y = 34 + Math.sin(k * 2.4) * (k * 0.62);
        dot(x, y, P(k % 3 ? "x" : "y"), 1);
      }
    });
  });

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const rot = f / 48 * Math.PI / 3;
    const sweep = ph * 2;
    stamp(view);
    part(() => {
      shape(12.5, 12.5, 55.5, 55.5, (x, y, px, py) => {
        const dx = x - 34, dy = y - 34, d = Math.hypot(dx, dy);
        if (d > 21.3) return 0;
        const th = Math.atan2(dy, dx), a = th - rot;
        const sec = Math.PI / 6;
        const u = ((a / sec) % 1 + 1) % 1;
        const edge = 20 + 1.2 * Math.cos(a * 12);
        if (d > edge) return 0;
        const gl = Math.max(0, (Math.cos(th - sweep) - 0.7) / 0.3);
        const side = -(dx + dy) / 40 * 0.22;
        if (d > edge - 2.2) return col(pale, 0.56 + side + gl * 0.45 + (((a * 48 / Math.PI) % 2 + 2) % 2 < 0.6 ? -0.25 : 0), x, y, px, py);
        if (d > 16) {
          const rib = (((a / (sec / 4)) % 1 + 1) % 1) < 0.3;
          return col(shell, (u < 0.5 ? 0.66 : 0.4) + side + gl * 0.3 + (rib ? -0.22 : 0), x, y, px, py);
        }
        if (d > 14.5) return col(lime, 0.55 + side + gl * 0.4, x, y, px, py);
        if (d > 7.5) {
          if (u < 0.1 || u > 0.9) return col(lime, 0.75 + side + gl * 0.3, x, y, px, py);
          const ring = Math.floor((d - 7.5) / 2.4), rr = (d - 7.5) % 2.4 - 0.75;
          const cells = ring + 2;
          const cu = (((u - 0.1) / 0.8 * cells) % 1) - 0.5;
          const pore = (cu * cu) * (d * sec * 0.8 / cells) ** 2 + rr * rr;
          if (pore < 0.55) return col(water, 0.2 + gl * 0.5 + (rr < -0.2 ? -0.15 : 0.1), x, y, px, py);
          if (pore < 1) return col(shell, 0.9 + gl * 0.2, x, y, px, py);
          return col(shell, 0.62 + side + gl * 0.3, x, y, px, py);
        }
        if (d > 6) return col(lime, 0.85 + gl * 0.2, x, y, px, py);
        const v = ((a / (Math.PI / 3)) % 1 + 1) % 1;
        if (d < 5.5 * Math.sin(v * Math.PI)) return col(M("gold", 9), 0.78 - d * 0.05 + (Math.abs(v - 0.5) < 0.05 ? -0.3 : 0), x, y, px, py);
        return col(shell, 0.42 + side, x, y, px, py);
      });
    });
    ell(34, 34, 1.6, 1.6, lime, 0.2);
    part(() => {
      xf(-0.7, 51, 52, 0, Math.sin(ph) * 1.5);
      shape(42, 48, 60, 56, (x, y, px, py) => {
        const nx = (x - 51) / 9.3, ny = (y - 52) / 3.9, d = nx * nx + ny * ny;
        if (d > 1) return 0;
        let v = lit(nx * 0.7, ny, Math.sqrt(1 - d)) * 0.8 + 0.18;
        if (((x - 51) % 1.6 + 1.6) % 1.6 < 0.55 && Math.abs(ny) > 0.25) v -= 0.28;
        return col(pale, v, x, y, px, py);
      });
      line(44, 52, 58, 52, P("5"), 2);
      oval(51, 52, 1.2, 1, P("y"));
    });
    xf();
    fx(() => {
      for (let a = 3.5; a < 4.4; a += 0.02) dot(34 + Math.cos(a) * 24, 34 + Math.sin(a) * 24, P("D"), 3);
      for (let a = 4.55; a < 4.8; a += 0.02) dot(34 + Math.cos(a) * 24, 34 + Math.sin(a) * 24, P("D"), 2);
      for (let a = 0.5; a < 1.1; a += 0.02) dot(34 + Math.cos(a) * 28.6, 34 + Math.sin(a) * 28.6, P("Z"), 2);
      dot(13 + Math.sin(ph) * 2, 42, P("z"), 3); dot(52, 17 + Math.cos(ph) * 2, P("z"), 3);
      dot(20, 53, P("D"), 3);
    });
    spark(21, 17, f % 24 < 10 ? 3 : 1, P("E"), P("5"));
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
return diatom_hi;
},
function(){
const limbo_dance_hi = (() => {
  // リンボーダンスの棒　12fps・48コマ
  const GRID = 76, MX = 4, MY = 2;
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

  const pole = M("bone", 4), red = M("red", 4), gold = M("gold", 9), wood = M("wood", 4), bam = M("wood", 3);
  const skin = M("skin", 7), hairM = M("wood", 0), shirt = M("blue", 5), pants = M("gold", 5), dark = M("dark", 0);
  const poles = bake(() => {
    for (const x of [4, 59]) {
      part(() => {
        cyl(x, 11, 5, 49, pole);
        for (let y = 15; y < 56; y += 9) { cyl(x, y, 5, 4, M("red", 0)); line(x - 0.4, y - 0.4, x + 4.4, y - 0.4, P("n"), 1); }
        ell(x + 2, 10, 3.6, 3.6, gold);
        dot(x + 0.8, 8.6, P("5"), 3);
        box(x - 2, 59, 9, 5, wood, 1);
      });
    }
  });

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const dip = Math.round(1.5 + 1.5 * Math.sin(ph * 2));
    const bar = 17 + dip;
    stamp(poles);
    part(() => {
      seg(7, bar, 34, bar + 1.2, 1.9, 1.9, bam);
      seg(34, bar + 1.2, 60, bar, 1.9, 1.9, bam);
      for (const x of [17, 33, 49]) {
        const y = bar + 1.2 - Math.abs(x - 34) / 27 * 1.2;
        line(x, y - 2, x, y + 2, P("g"), 2);
        line(x + 0.8, y - 1.6, x + 0.8, y + 1.6, P("j"), 1);
      }
    });
    const flowers = [[14, M("purple", 9)], [24, M("pink", 9)], [34, M("red", 9)], [44, M("blue", 9)], [54, M("purple", 9)]];
    flowers.forEach(([x, m], i) => {
      const sw = Math.round(1.5 * Math.sin(ph * 3 + i));
      const y = bar + 6 + (i % 2);
      line(x, bar + 2, x + sw, y - 2, P("H"), 2);
      ell(x + sw * 0.5 + 1.6, bar + 3.2, 1.5, 0.8, M("green", 9));
      part(() => {
        for (let k = 0; k < 5; k++) {
          const a = k / 5 * Math.PI * 2 + sw * 0.25;
          ell(x + sw + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 1.5, 1.5, m, 0.05);
        }
        ell(x + sw, y, 1.3, 1.3, gold, 0.1);
        dot(x + sw - 0.4, y - 0.4, P("5"), 1);
      });
    });
    const mx = Math.round(4 * Math.sin(ph));
    const b = Math.round(Math.abs(Math.sin(ph * 4)));
    xf(0, 0, 0, mx, 0);
    part(() => {
      seg(34, 46, 45, 46, 3.4, 2.7, skin, -0.12);
      seg(45, 46, 43 + b, 59, 2.5, 1.9, skin, -0.12);
      box(40 + b, 59, 8, 4, dark, 1.4);
    });
    part(() => {
      seg(31, 42, 16, 52, 2.1, 1.5, skin, -0.08);
    });
    part(() => {
      seg(22, 40, 34, 46, 5.3, 4.5, shirt);
      seg(22, 39, 31, 43, 0.9, 0.9, shirt, 0.3);
      line(26, 37, 23, 45, P("5"), 2);
    });
    part(() => {
      seg(33, 45, 37, 46, 4.7, 4.3, pants);
      line(34, 41, 33.4, 50, P("m"), 2);
    });
    part(() => {
      seg(37, 47, 50, 42 - b, 3.5, 2.9, skin);
      seg(50, 42 - b, 51, 58, 2.7, 2, skin);
      box(48, 58, 9, 5, M("red", 9), 2);
      line(49, 61.4, 56, 61.4, P("5"), 1);
    });
    part(() => {
      seg(34, 46, 42, 45, 3.9, 3.5, pants, 0.03);
    });
    part(() => {
      ell(14, 37, 7.5, 7, skin);
      ell(11, 39.5, 6, 6, hairM, -0.06);
      ell(16, 34.5, 6, 3.6, hairM, 0.02);
      line(7, 40, 8.6, 45, P("h"), 1); line(10, 41, 11, 45.6, P("h"), 1); line(13, 32.4, 19, 32.8, P("i"), 1);
    });
    part(() => {
      ell(14.5, 37, 5.2, 5, skin, 0.08);
      line(13.6, 34.2, 15.4, 33.8, P("K"), 2); line(16.6, 36, 18.2, 37, P("K"), 2);
      line(14.8, 39, 16.4, 40.2, P("a"), 3);
      oval(12.2, 37.4, 1.4, 1, P("S"));
    });
    part(() => {
      seg(23, 39, 30, 32, 2.3, 1.7, skin, 0.02);
      seg(30, 32, 39, 33, 1.7, 1.4, skin, 0.02);
      seg(22.6, 39.4, 25.4, 36.6, 2.8, 2.6, shirt, 0.08);
    });
    xf();
    fx(() => {
      line(10 + mx, 55, 15 + mx, 55, P("3"), 2);
      line(10 + mx, 59, 16 + mx, 59, P("3"), 2);
      line(12 + mx, 62, 15 + mx, 62, P("4"), 1);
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
return limbo_dance_hi;
},
function(){
const three_legged_race_hi = (() => {
  // 二人三脚　12fps・48コマ
  const GRID = 72, MX = 1, MY = 1;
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

  const skin = M("skin", 7), shoe = M("dark", 9), shorts = M("blue", 5), band = M("red", 5), dust = M("bone", 6);
  const kids = [
    { cx: 21, shirt: M("blue", 5), hair: M("wood", 0), strand: "g", side: -1 },
    { cx: 47, shirt: M("green", 5), hair: M("dark", 0), strand: "Y", side: 1 }
  ];
  const heads = kids.map((k) => bake(() => {
    const cx = k.cx;
    part(() => {
      ell(cx, 18, 12, 11.5, skin, 0.06);
      shape(cx - 13, 5, cx + 13, 22, (x, y, px, py) => {
        const nx = (x - cx) / 12.8, ny = (y - 17) / 11.8;
        if (nx * nx + ny * ny > 1) return 0;
        const lock = ((x * 0.5 + vn(x * 0.4, 3) * 0.8) % 1 + 1) % 1;
        if (y > 14 + (Math.abs(x - cx) > 9 ? 6 : 0) + (lock < 0.5 ? 1 : -1) * (1 - Math.abs(lock - 0.5))) return 0;
        const q = vn((x - cx) * 1.6 + (y - 6) * 0.5, y * 0.25);
        return col(k.hair, lit(nx * 0.9, ny * 0.9, Math.sqrt(Math.max(0, 1 - (nx * nx + ny * ny) * 0.81))) * 0.8 + (q - 0.5) * 0.4 + 0.04, x, y, px, py);
      });
      shape(cx - 12, 12.6, cx + 12.4, 15.6, (x, y, px, py) => {
        if (!g[py * S + px]) return 0;
        return col(band, 0.66 - (x - cx) / 24 * 0.4 + (y < 13.4 ? 0.2 : y > 14.8 ? -0.18 : 0), x, y, px, py);
      });
      for (let x = -9; x <= 9; x += 3) dot(cx + x, 14, P("5"), 1);
    });
    for (const ex of [cx - 4.4, cx + 4.6]) {
      oval(ex, 20.2, 1.4, 2, P("K"));
      oval(ex, 21, 0.9, 1, c("5a2c38"));
      dot(ex - 0.5, 19.2, P("5"), 3);
      line(ex - 1.6, 17, ex + 1.4, 16.6, c("5a2c28"), 2);
    }
    for (const x of [cx - 7.5, cx + 7.5]) { ell(x, 24, 1.9, 1.1, M("pink", 0), 0.02); }
    line(cx - 0.2, 22.6, cx + 0.6, 23, P("t"), 2);
    poly([[cx - 2.5, 24.5], [cx + 3, 24.5], [cx + 0.5, 28]], M("red", 0), null, 0.5, -0.3);
    line(cx - 1.6, 24.8, cx + 2, 24.8, P("5"), 1);
  }));

  function scene(f) {
    const ph = f / 48 * Math.PI * 8;
    const s = Math.sin(ph);
    const bob = -Math.round(Math.abs(Math.cos(ph)) * 2);
    const out = Math.round(Math.max(0, s) * 5);
    const inn = Math.round(Math.max(0, -s) * 5);
    const leg = (hx, fx0, lift) => {
      part(() => {
        const ky = 49 + bob - lift * 0.3;
        seg(hx, 44 + bob, fx0, ky + 2, 3.1, 2.6, skin);
        seg(fx0, ky + 2, fx0, 57 - lift, 2.6, 2.1, skin);
        box(fx0 - 2.4, 54.6 - lift, 6, 3, M("white", 5), 1);
        box(fx0 - 4, 57 - lift, 9, 6, M("white", 9), 2.4, -0.04);
        line(fx0 - 4, 61.4 - lift, fx0 + 4.4, 61.4 - lift, P("2"), 2);
        line(fx0 - 1.6, 58.4 - lift, fx0 + 1.6, 58.4 - lift, P("c"), 1);
        line(fx0 - 1.6, 59.6 - lift, fx0 + 1.6, 59.6 - lift, P("c"), 1);
      });
    };
    leg(18, 15, out); leg(50, 53, out); leg(27, 30, inn); leg(41, 38, inn);
    const ty = 49 - inn;
    part(() => {
      box(27, ty, 15, 4, band, 1.4);
      for (let x = 29; x <= 39; x += 3) line(x, ty, x + 1.4, ty + 2.6, P("b"), 1);
    });
    part(() => {
      ell(34, ty + 1.5, 2.4, 2.4, M("red", 9));
      seg(34, ty + 2, 32 - (f % 8 < 4 ? 1 : 0), ty + 6.4, 0.9, 0.5, band, 0.04);
      seg(34, ty + 2, 36, ty + 6.4, 0.9, 0.5, band, -0.1);
    });
    kids.forEach((k, i) => {
      const cx = k.cx, side = k.side;
      part(() => {
        box(cx - 10, 40 + bob, 20, 8, shorts, 2, -0.14);
        line(cx, 43 + bob, cx, 47.4 + bob, P("A"), 2);
        line(cx - 9, 41 + bob, cx - 9, 46 + bob, P("5"), 1);
      });
      part(() => {
        poly([[cx - 8, 28 + bob], [cx + 8, 28 + bob], [cx + 10, 43 + bob], [cx - 10, 43 + bob]], k.shirt, (x) => (x < cx - 5 ? 0.14 : x > cx + 5 ? -0.2 : -0.02), 1.6);
        box(cx - 4, 33 + bob, 9, 6, M("white", 5), 0.6, 0.16);
        line(cx + 0.4, 34.4 + bob, cx + 0.4, 37.6 + bob, P("K"), 3);
        line(cx - 0.6, 35 + bob, cx + 0.4, 34.4 + bob, P("K"), 2);
        line(cx - 2, 29 + bob, cx + 0.4, 31 + bob, P("5"), 2);
        line(cx + 2.8, 29 + bob, cx + 0.4, 31 + bob, P("5"), 2);
      });
      part(() => {
        const swing = Math.round(s * 4) * side;
        seg(cx + side * 8, 31 + bob, cx + side * 14, 36 + bob, 2.7, 2.3, k.shirt);
        seg(cx + side * 14, 36 + bob, cx + side * 14, 31 + bob - swing, 2.1, 2.1, skin);
        ell(cx + side * 14, 30 + bob - swing, 2.8, 2.8, skin);
        line(cx + side * 14 - 1.4, 29.4 + bob - swing, cx + side * 14 + 1.4, 29.4 + bob - swing, P("t"), 1);
      });
      stamp(heads[i], 0, bob);
    });
    part(() => {
      seg(27, 31 + bob, 41, 32 + bob, 2.3, 2.3, kids[0].shirt, 0.05);
      ell(42, 32 + bob, 2.6, 2.4, skin, 0.04);
      line(42, 31.4 + bob, 44, 31.4 + bob, P("t"), 1);
      line(42, 33 + bob, 44, 33 + bob, P("t"), 1);
    });
    const p = (f % 6) / 6;
    for (const sd of [-1, 1]) {
      const x = 34 + sd * (23 + p * 4);
      part(() => {
        ell(x, 60 - p * 3, 3.5 - p * 1.6, 2.9 - p * 1.4, dust, 0.14);
        ell(x - sd * 5, 62 - p, 2.1 - p, 1.9 - p, dust, 0.08);
      });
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
return three_legged_race_hi;
},
function(){
const checkers_board_hi = (() => {
  // ドラフツの盤　12fps・48コマ
  const GRID = 74, MX = 3, MY = -2;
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

  const side0 = M("wood", 3), frame = M("wood", 3), light = M("bone", 3), darkSq = M("wood", 3);
  const blackM = M("dark", 9), redM = M("red", 9), gold = M("gold", 9);
  const Q = (u, v) => [34 + (u - 4) * (5.8 + v * 0.2), 17 + v * 4.8];
  function piece(x, y, m, crown) {
    part(() => {
      ell(x, y + 1, 4.5, 2.7, m, -0.34);
      line(x - 3.2, y + 2.2, x + 3.2, y + 2.2, m.r[1], 1);
      ell(x, y - 0.8, 4.5, 2.7, m, 0.02);
      shape(x - 4, y - 3.4, x + 4, y + 1.8, (lx, ly) => {
        const d = Math.hypot((lx - x) / 3.1, (ly - y + 0.8) / 1.75);
        if (d > 1.12 || d < 0.82) return 0;
        return (lx - x) + (ly - y) * 2 < -1 ? m.r[2] : m.r[m === blackM ? 6 : 8];
      });
      line(x - 2.2, y - 2.6, x - 0.2, y - 3, m.r[m === blackM ? 8 : 9], 2);
    });
    if (crown) {
      part(() => {
        poly([[x - 4.5, y - 5], [x - 4.5, y - 11], [x - 2, y - 8], [x, y - 12], [x + 2, y - 8], [x + 4.5, y - 11], [x + 4.5, y - 5]], gold, null, 1, 0.08);
        box(x - 4, y - 6, 9, 2, gold, 0.4, -0.18);
        oval(x, y - 7.6, 0.9, 0.9, P("d"));
        dot(x - 0.3, y - 8, P("T"), 1);
        for (const [dx, dy] of [[-4.5, -11], [0, -12], [4.5, -11]]) oval(x + dx, y + dy, 0.9, 0.9, P("q"));
      });
    }
  }
  const board = bake(() => {
    part(() => {
      poly([[8, 56], [60, 56], [65, 58], [63, 63], [5, 63], [3, 58]], side0, (x, y) => -0.32 + (y > 61 ? -0.1 : 0), 1);
      line(5, 59, 63, 59, P("h"), 1);
    });
    part(() => {
      poly([[10, 15], [58, 15], [65, 57], [3, 57]], frame, () => -0.04, 1.6);
      shape(0, 17, 67, 55.4, (x, y, px, py) => {
        const v = (y - 17) / 4.8, u = (x - 34) / (5.8 + v * 0.2) + 4;
        if (u < -0.12 || u >= 8.12 || v < -0.2 || v >= 8.1) return 0;
        if (u < 0 || u >= 8 || v < 0 || v >= 8) return P("f");
        const dk = (Math.floor(u) + Math.floor(v)) % 2;
        const fu = u % 1, fv = v % 1;
        const bev = fu < 0.1 || fv < 0.12 ? 0.14 : fu > 0.9 || fv > 0.9 ? -0.12 : 0;
        return col(dk ? darkSq : light, (dk ? 0.4 : 0.66) + bev - (x - 34) / 200, x, y, px, py);
      });
      for (const [x, y] of [[9.4, 16.4], [58.6, 16.4], [4.8, 55.4], [63.2, 55.4]]) { oval(x, y, 0.8, 0.8, P("o")); dot(x - 0.3, y - 0.3, P("q"), 1); }
    });
  });
  const rest = bake(() => {
    const at = (i, j, m) => { const q = Q(i + 0.5, j + 0.5); piece(q[0], q[1], m); };
    at(1, 0, blackM); at(5, 0, blackM); at(7, 0, blackM); at(0, 1, blackM); at(6, 1, blackM);
    at(0, 7, redM); at(4, 7, redM); at(6, 7, redM); at(7, 6, redM);
  });

  function scene(f) {
    const t = (f + 14) % 48;
    stamp(board);
    stamp(rest);
    const mid = Q(3.5, 4.5);
    if (t < 20 || t >= 42) piece(mid[0], mid[1], blackM);
    const a = Q(2.5, 5.5), b = Q(4.5, 3.5);
    let k = 0, crown = false;
    if (t >= 8 && t < 20) k = (t - 8) / 12;
    else if (t >= 20 && t < 42) { k = 1; crown = true; }
    const x = a[0] + (b[0] - a[0]) * k;
    const y = a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 14;
    if (k > 0 && k < 1) {
      fx(() => {
        for (let j = 1; j <= 9; j++) {
          const q = k - j * 0.05;
          if (q > 0) dot(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(q * Math.PI) * 14, P(j < 4 ? "e" : "T"), j < 4 ? 3 : 2);
        }
      });
    }
    piece(x, y, redM, crown);
    if (crown) {
      const r = (t >> 2) % 2;
      spark(b[0] - 8, b[1] - 12, 2 + r, P("o"), P("5"));
      spark(b[0] + 9, b[1] - 8, 3 - r, P("o"), P("5"));
      spark(b[0], b[1] - 17, 1 + r, P("p"), P("5"));
    }
    if (t >= 20 && t < 27) {
      const d = (t - 19) * 1.2;
      for (const q of [[-1, -1], [1, -1], [-1, 0.4], [1, 0.4]]) spark(mid[0] + q[0] * d, mid[1] + q[1] * d - 1, 1, P("3"), P("5"));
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
return checkers_board_hi;
},
function(){
const smartball_hi = (() => {
  // 昭和のスマートボール台　12fps・48コマ
  const GRID = 72, MX = 1, MY = 1;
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

  const wood = M("wood", 4), woodH = M("wood", 3), felt = M("green", 5), gold = M("gold", 9), ballM = M("white", 9), steel = M("steel", 2);
  const table = bake(() => {
    part(() => {
      box(9, 58, 7, 6, woodH, 1, -0.12);
      box(52, 58, 7, 6, woodH, 1, -0.12);
    });
    part(() => {
      poly([[15, 4], [53, 4], [64, 59], [4, 59]], wood, (x, y) => (y < 6 ? 0.2 : x < 34 - (y - 4) * 0.34 - 17 ? 0.1 : x > 34 + (y - 4) * 0.34 + 16 ? -0.2 : 0) - 0.04, 1.4);
      box(4, 56, 61, 3, woodH, 1, -0.08);
    });
    part(() => {
      poly([[18, 8], [50, 8], [59, 54], [9, 54]], felt, (x, y) => (y < 11 ? -0.26 : 0) - (y - 30) / 220 + ((x + y * 2) % 9 < 0.8 ? 0.14 : 0), 1.4, -0.14);
    });
    line(48, 17, 55, 52, P("3"), 3);
    line(48.4, 17, 55.4, 52, P("5"), 1);
    line(49.4, 17, 56.4, 52, P("1"), 2);
    const pins = [[24, 20], [31, 19], [38, 20], [44, 19], [20, 27], [28, 26], [35, 27], [42, 26], [48, 28], [17, 36], [25, 35], [33, 36], [41, 35], [49, 37], [14, 45], [30, 45], [46, 44]];
    for (const p of pins) {
      oval(p[0] + 1, p[1] + 1.2, 1, 0.8, c("0d2a2a"));
      oval(p[0], p[1], 0.9, 0.9, P("3"));
      dot(p[0] - 0.2, p[1] - 0.3, P("5"), 2);
    }
  });

  function scene(f) {
    stamp(table);
    const hit = f % 16 >= 11;
    for (let k = 0; k < 5; k++) {
      const on = hit || (k + (f >> 2)) % 3 === 0;
      part(() => {
        ell(22 + k * 6, 13, 2.2, 2.2, gold, on ? 0.22 : -0.4);
        dot(21.4 + k * 6, 12.2, P(on ? "5" : "o"), 2);
      });
    }
    const holes = [[22, 47], [37, 49], [50, 47]];
    const active = Math.floor(f / 16) % 3;
    holes.forEach((h, i) => {
      part(() => {
        const on = hit && i === active;
        ell(h[0], h[1], 5.2, 3.8, gold, on ? 0.3 : -0.06);
        oval(h[0], h[1], 3.7, 2.6, P("V"));
        oval(h[0], h[1] + 0.9, 2.6, 1.3, c("2b1c22"));
      });
    });
    const paths = [
      [[41, 16], [36, 23], [39, 31], [29, 32], [29, 40], [22, 46]],
      [[27, 16], [32, 23], [24, 31], [37, 31], [33, 41], [37, 48]],
      [[35, 16], [45, 23], [38, 31], [46, 32], [52, 39], [50, 46]]
    ];
    const ball = (p, t) => {
      const n = p.length - 1, q = Math.min(n - 0.001, t * n), i = Math.floor(q), u = q - i;
      const x = p[i][0] + (p[i + 1][0] - p[i][0]) * u;
      const y = p[i][1] + (p[i + 1][1] - p[i][1]) * u - Math.sin(u * Math.PI) * 1.5;
      const r = t > 0.9 ? 3.6 - (t - 0.9) * 18 : 3.6;
      part(() => {
        ell(x, y, r, r, ballM, 0.04);
        if (r > 3) { oval(x - 1.2, y - 1.3, 0.9, 0.8, P("5")); }
      });
    };
    const local = f % 16;
    if (local < 13) ball(paths[active], local / 12.5);
    ball(paths[(active + 1) % 3], 0.1 + local / 80);
    if (hit) {
      const h = holes[active];
      spark(h[0], h[1] - 7, 3, P("p"), P("5"));
      spark(h[0] - 8, h[1] - 3, 1, P("p"), P("5"));
      spark(h[0] + 8, h[1] - 3, 1, P("p"), P("5"));
    }
    part(() => {
      const pull = f % 16 < 4 ? 2 : 0;
      cyl(54, 55 + pull, 4, 5, steel);
      ell(56, 60 + pull, 3.5, 2.8, M("red", 9));
      dot(54.8, 58.8 + pull, P("T"), 3);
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
return smartball_hi;
},
function(){
const deep_fryer_hi = (() => {
  // 卓上電気フライヤー　12fps・48コマ
  const GRID = 72, MX = 0, MY = 2;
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

  const steel = M("steel", 1), steelV = M("steel", 2), dark = M("dark", 9), red = M("red", 9), oil = M("gold", 9), crust = M("gold", 6), grip = M("dark", 5);
  const vat = bake(() => {
    part(() => {
      box(9, 60, 8, 4, dark, 1);
      box(45, 60, 8, 4, dark, 1);
      box(6, 40, 50, 21, steel, 3);
      line(8, 44, 53, 44, P("2"), 1); line(8, 44.8, 53, 44.8, P("5"), 1);
      line(9, 58.6, 52, 58.6, P("2"), 1);
      line(50, 46, 46, 58, P("5"), 2);
    });
    part(() => {
      box(12, 46, 38, 11, dark, 2);
    });
    part(() => {
      ell(22, 51.5, 4.2, 4.2, red, -0.08);
      ell(22, 51.5, 2.8, 2.8, red, 0.08);
      line(22, 48, 22, 51, P("5"), 2);
      for (let k = 0; k < 5; k++) { const a = Math.PI * (0.8 + k * 0.35); dot(22 + Math.cos(a) * 5.4, 51.5 + Math.sin(a) * 5.4, P("3"), 2); }
    });
    part(() => {
      poly([[10, 32], [52, 32], [57, 42], [5, 42]], steel, (x, y) => (y < 34 ? -0.12 : 0.06), 1.2, 0.04);
      line(6, 41, 56, 41, P("5"), 2);
    });
    part(() => {
      poly([[13, 34], [49, 34], [52, 40], [10, 40]], oil, (x, y) => (y < 36 ? -0.26 : x > 42 ? -0.14 : 0.02) + (vn(x * 0.4, y * 1.4) - 0.5) * 0.2, 0.8);
      line(14, 38, 22, 38, P("q"), 2);
      line(25, 39, 29, 39, P("q"), 1);
    });
  });

  function scene(f) {
    const t = (f + 20) % 48;
    let up = 0;
    if (t >= 10 && t < 18) up = (t - 10) / 8;
    else if (t >= 18 && t < 40) up = 1;
    else if (t >= 40) up = 1 - (t - 40) / 8;
    const dy = Math.round(-19 * up);
    stamp(vat);
    ell(34, 51, 2, 2, red, f % 16 < 8 ? 0.3 : -0.35);
    ell(42, 51, 2, 2, M("green", 9), 0.12);
    for (let k = 0; k < 14; k++) {
      const ph = (f * 3 + k * 17) % 24;
      const x = 13 + (k * 13) % 36, y = 35.4 + (k * 7) % 4;
      if (ph < 16) {
        const r = 0.5 + ph / (k < 9 ? 10 : 18);
        fx(() => {
          oval(x, y, r, r, P("q"));
          if (r > 1) oval(x + 0.2, y + 0.2, r * 0.45, r * 0.45, P("o"));
          dot(x - r * 0.4, y - r * 0.4, P("5"), 2);
        });
      }
    }
    const topY = 29 + dy, bot = 41 + dy;
    const clip = up < 0.3 ? 37 : 99;
    const food = [[22, 29, 6, 4.5], [33, 27, 6.5, 5], [42, 30, 5, 4], [28, 31, 5.5, 4]];
    for (const q of food) {
      if (q[1] + dy - q[3] > clip) continue;
      part(() => {
        const cx = q[0], cy = q[1] + dy;
        shape(cx - q[2] - 1, cy - q[3] - 1, cx + q[2] + 1, cy + q[3] + 1, (x, y, px, py) => {
          const nx = (x - cx) / q[2], ny = (y - cy) / q[3];
          const d = nx * nx + ny * ny + (vn(x * 1.3 + cx, (y - dy) * 1.3) - 0.5) * 0.5;
          if (d > 1) return 0;
          const bump = vn(x * 1.1, (y - dy) * 1.1);
          return col(crust, lit(nx, ny, Math.sqrt(Math.max(0, 1 - d))) * 0.75 + (bump - 0.5) * 0.55 + 0.06, x, y - dy, px, py);
        });
        dot(cx - 2, cy - 2, P("q"), 2);
      });
    }
    part(() => {
      shape(14, topY, 48, Math.min(bot, clip), (x, y, px, py) => {
        const rimV = y < topY + 2;
        const taper = (y - topY) * 0.2;
        if (rimV) return col(steel, y < topY + 0.8 ? 0.95 : 0.55, x, y - dy, px, py);
        if (x < 14 + taper || x > 48 - taper) return 0;
        if (y > bot - 1.6 || x < 15.5 + taper || x > 46.5 - taper) return col(steel, y > bot - 0.7 ? 0.25 : x < 24 ? 0.66 : 0.46, x, y - dy, px, py);
        const a = ((x + y - topY) % 4.4 + 4.4) % 4.4, b = ((x - y + topY + 200) % 4.4) % 4.4;
        if (a < 0.55) return P(x < 30 ? "3" : "2");
        if (b < 0.55) return P(x < 30 ? "2" : "1");
        return 0;
      });
    });
    part(() => {
      seg(47, topY + 1, 54, topY - 2, 1.1, 1.1, steelV);
      seg(54, topY - 2, 63, topY - 3, 2.5, 2.5, grip, 0.06);
      for (let x = 56; x <= 61; x += 2) line(x, topY - 4.4, x + 0.4, topY - 0.8, P("Y"), 1);
    });
    if (up > 0.5) {
      const d = f % 8;
      fx(() => {
        dot(20, bot + 1 + d * 0.8, P("o"), 3); dot(20, bot + d * 0.8, P("p"), 2);
        dot(37, bot + 1 + ((d + 4) % 8) * 0.8, P("o"), 2);
        for (const x0 of [20, 33, 44]) {
          for (let k = 0; k < 7; k += 0.5) {
            const y = 20 - k - ((f % 6) / 2) + (x0 === 33 ? -3 : 0);
            dot(x0 + Math.sin((k + f * 0.5) * 0.9) * 1.6, y, P(k < 4 ? "4" : "3"), k < 2 || k > 5 ? 2 : 3);
          }
        }
      });
      spark(55, 14, 1 + (f >> 2) % 2, P("p"), P("5"));
    } else {
      fx(() => {
        for (const x0 of [17, 31, 45]) {
          for (let k = 0; k < 8; k += 0.5) dot(x0 + Math.sin((k + f * 0.8) * 0.8) * 2, 20 - k + (x0 % 3) * 2, P(k < 4 ? "4" : "3"), k < 2 || k > 6 ? 2 : 3);
        }
      });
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
return deep_fryer_hi;
},
function(){
const chest_freezer_hi = (() => {
  // 業務用の冷凍庫　12fps・48コマ
  const GRID = 72, MX = 1, MY = 0;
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

  const white = M("white", 0), lid = M("white", 9), dark = M("dark", 0), steel = M("steel", 1), frost = M("glass", 6), inner = M("blue", 0);
  const cabinet = bake(() => {
    part(() => {
      box(8, 60, 8, 4, dark, 1);
      box(52, 60, 8, 4, dark, 1);
      box(4, 40, 61, 21, white, 2, 0.02);
      line(6, 58.4, 62, 58.4, P("2"), 1);
      box(6, 43, 57, 2.4, M("blue", 9), 0.3);
      line(6, 46, 62, 46, P("A"), 1);
      for (let k = 0; k < 5; k++) { line(46, 49 + k * 2, 59, 49 + k * 2, P("2"), 2); line(46, 49.8 + k * 2, 59, 49.8 + k * 2, P("5"), 1); }
      line(30, 49, 38, 49, P("3"), 2); line(32, 51, 36, 51, P("3"), 1);
    });
    part(() => {
      box(9, 49, 16, 8, steel, 1);
    });
    ell(13, 53, 1.8, 1.8, M("green", 9), 0.15);
  });

  function scene(f) {
    let o = 1;
    if (f >= 20 && f < 28) o = 1 - (f - 19) / 8;
    else if (f >= 28 && f < 36) o = 0;
    else if (f >= 36 && f < 44) o = (f - 35) / 8;
    const lift = Math.round(22 * o);
    if (o > 0) {
      part(() => {
        poly([[9, 31 - lift], [59, 31 - lift], [61, 32], [7, 32]], lid, null, 1.2, 0.02);
        poly([[12, 34 - lift], [56, 34 - lift], [57, 30], [11, 30]], frost, (x, y) => (y < 36 - lift ? -0.34 : x > 45 ? -0.2 : 0.02) - (y - 20) / 160, 1);
        line(16, 28, 16 + 6 * o, 34 - lift + 3, P("5"), 4);
        line(20, 29, 20 + 6 * o, 34 - lift + 3, P("5"), 2);
      });
      part(() => {
        box(25, 29 - lift, 18, 4, steel, 1.4);
      });
    }
    part(() => {
      poly([[7, 32], [61, 32], [64, 42], [4, 42]], lid, null, 1, 0.04);
      poly([[10, 34], [58, 34], [60, 41], [8, 41]], inner, (x, y) => (y < 36 ? -0.3 : -0.08), 0.8);
    });
    if (o > 0.15) {
      const pops = [[14, M("red", 9)], [23, M("gold", 9)], [33, M("pink", 9)], [42, M("green", 9)], [50, M("glass", 9)]];
      pops.forEach(([x, m], i) => {
        const y = 31 + (i % 2) * 2 + (o < 0.7 ? 3 : 0);
        part(() => {
          box(x + 2.4, 38, 2, 3, M("wood", 4), 0.5);
          box(x, y, 7, 40 - y, m, 3);
          line(x + 1, y + 2.4, x + 1, y + 5.4, P("5"), 2);
          for (const [a, b] of [[3, 2], [4.4, 4.4], [2.4, 5.6]]) if (y + b < 38.6) dot(x + a, y + b, m.r[m.r.length - 2], 2);
        });
      });
    }
    stamp(cabinet);
    ell(20, 53, 1.8, 1.8, M("glass", 9), f % 12 < 6 ? 0.2 : -0.4);
    if (o === 0) {
      part(() => {
        poly([[8, 33], [60, 33], [64, 40], [4, 40]], lid, (x, y) => (y < 35 ? 0.16 : x > 48 ? -0.14 : 0), 1.2);
        box(4, 40, 61, 3, white, 0.6, -0.16);
        line(12, 38, 22, 35, P("5"), 3);
        box(26, 39, 16, 4, steel, 1.4);
      });
    }
    const puff = (x, y, r) => {
      part(() => {
        const m = M("glass", 0);
        ell(x, y, r, r * 0.75, m, 0.24);
        ell(x + r * 0.9, y + 1, r * 0.65, r * 0.55, m, 0.2);
        ell(x - r * 0.6, y + 0.8, r * 0.5, r * 0.42, m, 0.2);
      });
    };
    if (o > 0.4) {
      const p = (f % 12) / 12;
      puff(9 - p * 2, 41 + p * 9, 4 - p * 1.5);
      puff(54 + p * 3, 40 + p * 10, 4.2 - p * 1.5);
      puff(29 - p * 3, 40 + p * 5, 3.2 - p * 1.5);
      fx(() => {
        dot(12, 24 - p * 8, P("E"), 3); dot(56, 22 - p * 9, P("E"), 3); dot(34, 20 - p * 8, P("D"), 3);
      });
      spark(55, 14, 2, P("D"), P("5"));
      spark(13, 19, 1 + (f >> 3) % 2, P("D"), P("5"));
    } else {
      puff(7 + (o === 0 ? (f - 28) * 0.2 : 0), 34, 2.4);
      puff(58, 33 - (f % 8) * 0.4, 2.4);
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
return chest_freezer_hi;
},
function(){
const mosquito_racket_hi = (() => {
  // 電撃ラケット蚊取り　12fps・48コマ
  const GRID = 72, MX = -2, MY = 2;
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

  const gold = M("gold", 9), goldV = M("gold", 2), dark = M("dark", 5), red = M("red", 9), wire = M("steel", 9);
  const racket = bake(() => {
    xf(-0.72, 27, 26);
    part(() => {
      poly([[23, 43], [31, 43], [30, 52], [24, 52]], goldV, (x) => (x < 26 ? 0.14 : x > 28 ? -0.18 : -0.02), 1);
      cyl(22, 50, 11, 19, gold);
      for (let y = 57; y < 66; y += 3) { line(22, y, 32, y, P("m"), 2); line(22, y + 0.8, 32, y + 0.8, P("q"), 1); }
      box(21, 67, 13, 3, dark, 1, 0.08);
    });
    part(() => {
      box(25, 52, 5, 5, red, 2);
      dot(26.4, 53.2, P("T"), 3);
    });
    part(() => {
      ell(27, 25, 19, 21, gold, -0.02);
      shape(8, 4, 46, 46, (x, y, px, py) => {
        const d = Math.hypot((x - 27) / 17.4, (y - 25) / 19.4);
        if (d > 1.04 || d < 0.95) return 0;
        return col(gold, x + y < 50 ? 0.34 : 0.8, x, y, px, py);
      });
      oval(27, 25, 15.8, 17.8, HOLE);
    });
    shape(11, 7, 43, 43, (x, y) => {
      const nx = (x - 27) / 16, ny = (y - 25) / 18;
      if (nx * nx + ny * ny > 1) return 0;
      const u = ((x - 27) % 4 + 4) % 4, v = ((y - 25) % 4 + 4) % 4;
      const hi = nx + ny < -0.55;
      if (u < 0.55 && v < 0.55) return P("4");
      if (u < 0.55) return P(hi ? "3" : "2");
      if (v < 0.55) return P(hi ? "2" : "1");
      return c(nx * nx + ny * ny > 0.78 ? "17121f" : "2b2538");
    });
  });
  const wingM = M("glass", 9), bug = M("dark", 9);
  function mosquito(x, y, wing) {
    fx(() => {
      for (const s of [-1, 1]) {
        oval(x + s * 3.2, y - 4 + wing, 3.3, 1.8, P(s < 0 ? "E" : "4"));
        line(x + s * 1, y - 2.6 + wing, x + s * 5.4, y - 4.6 + wing, P("D"), 1);
      }
      line(x - 2, y + 2, x - 5, y + 5, P("V"), 2); line(x - 5, y + 5, x - 5.4, y + 7, P("V"), 1);
      line(x, y + 2, x - 1, y + 6, P("V"), 2);
      line(x + 2, y + 2, x + 4, y + 5, P("V"), 2); line(x + 4, y + 5, x + 5.4, y + 6.6, P("V"), 1);
      line(x - 3, y, x - 7, y + 2, P("V"), 2);
    });
    part(() => {
      ell(x + 2, y + 1, 3.5, 1.9, bug, 0.06);
      ell(x - 2, y - 1, 2.1, 2.1, bug, 0.06);
      line(x + 1, y - 0.2, x + 1, y + 2.4, P("3"), 1);
      line(x + 3.6, y - 0.2, x + 3.6, y + 2.4, P("3"), 1);
      dot(x - 3, y - 1.8, P("d"), 3);
      dot(x - 3.3, y - 2.2, P("T"), 1);
    });
  }

  function scene(f) {
    const t = (f + 24) % 48;
    const zap = t >= 24 && t < 34;
    const kick = zap && t % 2 === 0 ? 1 : 0;
    stamp(racket, kick * Math.cos(-0.72), kick * Math.sin(-0.72));
    if (t < 24) {
      const k = t / 24;
      mosquito(57 - 25 * k + Math.sin(k * 14) * 2, 9 + 14 * k + Math.cos(k * 17) * 2, t % 2);
    } else if (zap) {
      const x = 30, y = 23, n = t - 24;
      fx(() => {
        const R = 10 + (n % 3) * 2;
        const star = (s) => {
          const pts = [];
          for (let i = 0; i < 16; i++) {
            const an = i / 16 * Math.PI * 2 + (n % 2) * 0.2;
            const r = (i % 2 ? R * 0.4 : R + (i % 4 ? 3 : 0)) * s;
            pts.push([x + Math.cos(an) * r, y + Math.sin(an) * r]);
          }
          return pts;
        };
        const fill = (p, q) => {
          shape(x - 17, y - 17, x + 17, y + 17, (lx, ly) => {
            let inside = false;
            for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
              const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
              if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
            }
            return inside ? q : 0;
          });
        };
        fill(star(1), P("D"));
        fill(star(0.72), P("E"));
        oval(x, y, R * 0.34, R * 0.34, P("5"));
        const bolt = (pts) => {
          for (let i = 0; i < pts.length - 1; i++) line(x + pts[i][0], y + pts[i][1], x + pts[i + 1][0], y + pts[i + 1][1], P("C"), 4);
          for (let i = 0; i < pts.length - 1; i++) line(x + pts[i][0], y + pts[i][1], x + pts[i + 1][0], y + pts[i + 1][1], P("E"), 2);
        };
        bolt([[9, -6], [15, -8], [14, -13], [21, -15]]);
        bolt([[-8, 6], [-15, 7], [-17, 13]]);
      });
      spark(x - 14, y - 12, 2, P("D"), P("5"));
    } else {
      const k = (t - 34) / 14;
      part(() => {
        const m = M("dark", 6);
        ell(30 + k * 3, 21 - k * 9, 3.4 * (1 - k) + 1, 3 * (1 - k) + 1, m, 0.42);
        ell(32 + k * 4, 23 - k * 9, 2 * (1 - k) + 0.6, 1.8 * (1 - k) + 0.6, m, 0.36);
      });
      mosquito(62 - (t - 34) * 0.35, 10 - k, t % 2);
    }
    spark(57, 24, f % 16 < 8 ? 2 : 1, P("p"), P("5"));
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
return mosquito_racket_hi;
}
]);
