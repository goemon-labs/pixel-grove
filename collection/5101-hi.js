window.pixelBatch("5101-hi",[
function(){
const laryngoscope_hi = (() => {
  // 喉頭鏡　12fps・48コマ
  const GRID = 68, MX = -4, MY = -3;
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

  const steel = M("steel", 2), steelH = M("steel", 1), poli = M("steel", 9);
  const handle = bake(() => {
    part(() => {
      cyl(12, 22, 15, 38, steel);
      // すべり止めの綾目
      shape(12, 29, 26, 53, (lx, ly, x, y) => {
        const t = (lx - 11.5) / 15, n = t * 2 - 1;
        const a = (x + y) % 5 === 0, b = (x - y + 500) % 5 === 0;
        let v = lit(n, -0.1, Math.sqrt(Math.max(0, 1 - n * n))) - 0.05;
        if (a || b) v -= 0.24; else if ((x + y) % 5 === 1) v += 0.14;
        return col(steelH, v, lx, ly, x, y);
      });
      for (const y of [28.2, 53.4]) { line(11.6, y, 26.4, y, P("2"), 2); line(11.6, y + 0.9, 26.4, y + 0.9, P("5"), 1); }
      cyl(10, 57, 19, 7, steelH);
      line(10, 59, 28, 59, P("2"), 1); line(10, 60, 28, 60, P("4"), 1);
      cyl(11, 22, 17, 5, steelH);
      line(11, 26.4, 27, 26.4, P("1"), 1);
    });
  });
  const blade = bake(() => {
    part(() => {
      poly([[20, 12], [30, 10], [38, 9.8], [50, 13], [58, 19], [64.3, 28], [62, 31.2], [59.5, 31], [53, 25], [44, 21], [32, 20], [20, 22]], steelH,
        (x, y) => (y < 14 || (x > 46 && y < 0.62 * x - 15) ? 0.24 : y > 19 ? -0.26 : 0) + (Math.abs(y - 0.3 * x - 6) < 0.6 && x > 30 && x < 50 ? 0.2 : 0), 1.1);
      seg(27, 15, 45, 16, 0.6, 0.6, steel, -0.2);
      seg(45, 16, 58, 24, 0.6, 0.6, steel, -0.2);
      line(27, 13.9, 44, 14.6, P("5"), 1);
      line(46, 15, 58, 22.4, P("5"), 1);
      seg(30, 22, 46, 24, 1.2, 1, steel, -0.14);
      seg(46, 24, 57, 31, 1, 0.8, steel, -0.14);
      seg(57, 31, 61, 31, 1.3, 1.1, poli);
    });
  });
  const hinge = bake(() => {
    part(() => {
      box(13, 11, 14, 12, steelH, 3);
      ell(20, 17, 3.2, 3.2, steel);
      ell(20, 17, 2, 2, poli, 0.05);
      line(18.8, 18.2, 21.2, 15.8, P("1"), 2);
      dot(19, 15.6, P("5"), 2);
      dot(14.5, 13, P("1"), 2); dot(25, 21, P("1"), 2);
    });
  });

  function scene(f) {
    let a = 0;
    if (f >= 24 && f < 30) a = (f - 23) / 6;
    else if (f >= 30 && f < 39) a = 1;
    else if (f === 39) a = 0.7;
    else if (f === 40) a = 0.25;
    else if (f === 41) a = -0.09;
    const lit0 = f < 24 || f >= 42, ang = a * 0.98;
    stamp(handle);
    spin(blade, ang, 20, 18);
    stamp(hinge);
    xf(ang, 20, 18);
    part(() => {
      ell(47, 25, 2.8, 2.8, lit0 ? M("gold", 9) : M("steel", 9), lit0 ? 0.35 : -0.1);
    });
    if (lit0) {
      const r = (f >> 2) % 2;
      fx(() => {
        oval(47, 25, 1.5, 1.5, P("5"));
        dot(46, 24, P("5"), 3);
        for (const d of [[0.2, 1], [0.75, 0.75], [-0.4, 1], [1, 0.3]]) {
          const n = Math.hypot(d[0], d[1]), ux = d[0] / n, uy = d[1] / n;
          line(47 + ux * 6, 25 + uy * 6, 47 + ux * (8.5 + r * 2), 25 + uy * (8.5 + r * 2), P("p"), 3);
          line(47 + ux * (8.5 + r * 2), 25 + uy * (8.5 + r * 2), 47 + ux * (10.5 + r * 3), 25 + uy * (10.5 + r * 3), P("o"), 1);
          dot(47 + ux * 4.8, 25 + uy * 4.8, P("q"), 2);
        }
      });
      spark(52, 36 + r, 1.8, P("o"), P("q"));
    }
    xf();
    if (f >= 41 && f < 45) spark(33, 30, 3, P("o"), P("p"));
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
return laryngoscope_hi;
},
function(){
const ambu_bag_hi = (() => {
  // 手押し蘇生バッグ　12fps・48コマ
  const GRID = 76, MX = 4, MY = -1;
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

  const steel = M("steel", 1), teal = M("teal", 9), glass = M("glass", 9), blue = M("blue", 9);
  const tail = bake(() => {
    part(() => {
      cyl(58, 22, 6, 12, steel, true);
      cyl(62, 24, 4, 8, teal, true);
      for (let x = 62; x < 66; x++) line(x, 24, x, 31, P("x"), 1);
    });
  });
  const front = bake(() => {
    // 弁
    part(() => {
      cyl(14, 23, 9, 14, steel);
      cyl(19, 23, 9, 10, steel, true);
      cyl(25, 21, 5, 14, teal, true);
      for (let y = 23; y <= 33; y += 2) { line(25, y, 29, y, P("x"), 1); line(25, y + 0.5, 29, y + 0.5, P("z"), 1); }
      cyl(16, 17, 5, 7, teal);
      line(15.6, 19, 20.4, 19, P("x"), 1); line(15.6, 21, 20.4, 21, P("x"), 1);
      cyl(12, 35, 13, 5, teal);
      line(12, 37, 24, 37, P("x"), 1);
    });
    // 口当て（やわらかい三角）
    part(() => {
      poly([[14, 40], [23, 40], [33, 53], [4, 53]], M("glass", 9), (x, y) => (x < 15 && y > 43 ? 0.12 : x > 25 ? -0.34 : -0.14), 1.6);
      seg(15.5, 41.5, 9, 50, 0.6, 0.6, glass, 0.2);
      line(18.5, 41, 17, 51, P("D"), 1);
    });
    part(() => {
      ell(18.5, 54, 15, 4.6, blue, 0.08);
      ell(18.5, 53, 11, 2.2, blue, -0.28);
      ell(18.5, 53.4, 8.5, 1.2, blue, -0.45);
      line(6, 54, 11, 56.6, P("E"), 1);
    });
  });

  function scene(f) {
    const t = f / 48 * Math.PI * 4;
    const sq = Math.max(0, Math.sin(t));
    const ry = 16 - 6 * sq, rx = 18 + 1.5 * sq - 1;
    stamp(tail);
    // 透明な袋
    part(() => {
      shape(44 - rx - 0.4, 28 - ry - 0.4, 44 + rx + 0.4, 28 + ry + 0.4, (lx, ly, x, y) => {
        const nx = (lx - 44) / (rx + 0.3), ny = (ly - 28) / (ry + 0.3), d = nx * nx + ny * ny;
        if (d > 1) return 0;
        const nz = Math.sqrt(1 - d);
        let v = 0.34 + 0.42 * lit(nx, ny, nz) + (d > 0.84 ? -0.22 : 0);
        if (nx + ny > 0.55 && d > 0.55 && d < 0.84) v += 0.3;
        // 中の弁ばねが透ける
        const u = nx / Math.sqrt(Math.max(0.05, 1 - ny * ny));
        if (Math.abs(u + 0.45) < 0.03 || Math.abs(u - 0.35) < 0.03) v -= 0.18;
        else if (Math.abs(u + 0.39) < 0.02 || Math.abs(u - 0.41) < 0.02) v += 0.2;
        return col(glass, v, lx, ly, x, y);
      });
      oval(37, 28 - ry * 0.52, 4.2, ry * 0.15 + 0.6, P("5"));
      oval(31.6, 28 - ry * 0.18, 1, 1.4, P("5"));
      line(49, 28 + ry * 0.68, 56, 28 + ry * 0.5, P("5"), 2);
      // しぼり跡のしわ
      if (sq > 0.3) {
        line(40, 28 - ry * 0.75, 43, 28 - ry * 0.3, P("C"), 1);
        line(48, 28 + ry * 0.2, 45, 28 + ry * 0.75, P("C"), 1);
      }
    });
    stamp(front);
    // 空気の流れ
    if (sq > 0.15) {
      const p = (f % 12) / 12;
      fx(() => {
        for (let k = 0; k < 3; k++) {
          const x = 10 + k * 8, y = 60 + p * 3 + (k === 1 ? 1 : 0);
          line(x, y, x - 1.5 + k * 1.5, y + 1.6, P("D"), 3);
          line(x - 1.5 + k * 1.5, y + 1.6, x - 2 + k * 2, y + 3.4, P("C"), 2);
          dot(x + 1.2, y, P("E"), 2);
        }
        line(3, 59 + p * 2, 1.5, 63 + p * 2, P("D"), 2);
        line(35, 58 + p * 2, 37.5, 62 + p * 2, P("D"), 2);
      });
    }
    if (sq > 0.6) {
      fx(() => {
        for (const s of [-1, 1]) {
          const y = 28 + s * (ry + 4);
          line(39, y, 37, y + s * 3, P("2"), 2);
          line(45, y, 45, y + s * 3.4, P("2"), 2);
          line(51, y, 53, y + s * 3, P("2"), 2);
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
return ambu_bag_hi;
},
function(){
const insulin_pump_hi = (() => {
  // 携帯インスリンポンプ　12fps・48コマ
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

  const PTS = [[25, 20], [30, -1], [60, 6], [52, 42]];
  function bez(t) {
    const u = 1 - t;
    const k = (i) => u * u * u * PTS[0][i] + 3 * u * u * t * PTS[1][i] + 3 * u * t * t * PTS[2][i] + t * t * t * PTS[3][i];
    return [k(0), k(1)];
  }
  const steel = M("steel", 1), body = M("blue", 0), screen = M("dark", 9), tubeM = M("glass", 9);
  const tubing = bake(() => {
    part(() => {
      const pts = [];
      for (let k = 0; k <= 30; k++) pts.push(bez(k / 30));
      tube(pts, 1.4, tubeM, 0.05);
      for (let k = 0; k < 44; k++) { const q = bez(k / 44); dot(q[0] - 0.5, q[1] - 0.6, P("5"), 1); }
    });
  });
  const pump = bake(() => {
    // 貼り付け部
    part(() => {
      ell(51, 47, 13, 11, M("white", 5), 0);
      ell(51, 47, 10, 8, M("bone", 5), 0.12);
      for (let k = 0; k < 18; k++) {
        const a = k / 18 * Math.PI * 2;
        dot(51 + Math.cos(a) * 11.5, 47 + Math.sin(a) * 9.5, P("2"), 2);
      }
    });
    part(() => {
      ell(52, 45, 5.5, 5, M("blue", 9));
      box(49, 38, 7, 6, steel, 2);
      line(49.5, 40, 54.5, 40, P("2"), 1); line(49.5, 42, 54.5, 42, P("2"), 1);
    });
    part(() => {
      box(5, 24, 36, 37, body, 6, -0.04);
      line(8, 27, 8, 57, P("D"), 1);
      line(10, 58.6, 36, 58.6, P("A"), 1);
      box(11, 18, 16, 8, steel, 2);
      for (let x = 13; x <= 24; x += 2) line(x, 19, x, 23, P("2"), 1);
      for (const [x, y] of [[8, 58], [37, 27]]) { oval(x, y, 1, 1, P("A")); dot(x - 0.3, y - 0.3, P("D"), 1); }
    });
    part(() => {
      box(9, 28, 28, 19, screen, 2, -0.12);
      shape(10.5, 29.5, 34.5, 44.5, (lx, ly, x, y) => col(M("blue", 9), 0.12 + ((lx + ly > 45 && lx + ly < 49) ? 0.12 : 0) + (y % 3 === 0 ? -0.08 : 0), lx, ly, x, y));
    });
  });

  function scene(f) {
    stamp(tubing);
    for (let k = 0; k < 3; k++) {
      const p = bez(((f % 16) / 16 + k) / 3);
      ell(p[0], p[1], 1.2, 1.2, M("blue", 9), 0.05);
      dot(p[0] - 0.3, p[1] - 0.6, P("E"), 2);
    }
    stamp(pump);
    const on = f % 16 < 10;
    part(() => {
      const m = M("blue", 9), b = on ? 0.14 : -0.22;
      poly([[20, 31.6], [24.3, 38.4], [15.7, 38.4]], m, null, 0.8, b);
      ell(20, 39.5, 4.4, 3.7, m, b);
      if (on) { line(17.6, 39, 18.6, 41, P("E"), 2); dot(18, 38, P("5"), 2); }
    });
    for (let k = 0; k < 4; k++) {
      const lv = k <= (f >> 3) % 4;
      box(28, 41 - k * 3, 6, 2, M("green", 9), 0.5, lv ? 0.18 : -0.35);
    }
    for (let k = 0; k < 3; k++) {
      part(() => {
        const x = 13 + k * 10, m = k === 1 ? M("gold", 9) : M("steel", 9);
        ell(x, 54.2, 3.4, 3.2, m, -0.18);
        ell(x, 53.6, 2.7, 2.4, m, 0.05);
        dot(x - 1, 52.6, P("5"), 2);
      });
    }
    spark(34, 26, f % 24 < 6 ? 2 : 1, P("D"), P("5"));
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
return insulin_pump_hi;
},
function(){
const blood_pack_hi = (() => {
  // 輸血用の血液パック　12fps・48コマ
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

  const steel = M("steel", 1), red = M("red", 9), bag = M("white", 9), paper = M("bone", 8), tubeM = M("red", 9);

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const th = 0.085 * Math.sin(ph);
    const sx = -th * 46;
    part(() => {
      tube([[34 + sx, 54], [34 + sx * 0.5, 58], [40, 62], [50, 61], [54, 55]], 1.2, tubeM, 0.04);
      line(36, 59.4, 40, 61.2, P("e"), 1); line(42, 61.2, 49, 60.2, P("e"), 1);
    });
    part(() => {
      box(51, 50, 7, 6, steel, 1);
      line(52, 52, 56, 52, P("2"), 1); line(52, 53.5, 56, 53.5, P("2"), 1);
    });
    xf(th, 34, 4);
    part(() => {
      ell(34, 6, 3.5, 3.5, M("steel", 9));
      oval(34, 6, 1.5, 1.5, HOLE);
    });
    part(() => {
      box(27, 8, 15, 7, bag, 2);
      box(31, 10, 7, 2, M("steel", 0), 1, -0.3);
    });
    // 透明な外袋と血液
    part(() => {
      box(16, 13, 37, 30, bag, 6, 0.06);
      shape(18, 15.5, 50, 40.5, (x, y, px, py) => {
        const ex = Math.max(22 - x, x - 46, 0), ey = Math.max(y - 36, 0);
        if (ex * ex + ey * ey > 19) return 0;
        const wave = 18.5 + 1.2 * Math.sin(x * 0.35 + ph * 3);
        if (y < wave) return 0;
        if (y < wave + 0.8) return P("e");
        const n = (x - 34) / 17;
        let v = 0.55 - 0.16 * n - 0.2 * ((y - 28) / 14) - (Math.abs(n) > 0.82 ? 0.16 : 0) - (y > 37 ? 0.14 : 0);
        v += (vn(x * 0.3 + Math.sin(ph), y * 0.3 - ph) - 0.5) * 0.12;
        return col(red, v, x, y, px, py);
      });
      seg(20.2, 21, 20.2, 33, 0.55, 0.55, M("red", 9), 0.3);
      dot(20.2, 36, P("T"), 3);
      line(18, 16, 30, 15.2, P("5"), 2);
      // 下側の接合部
      line(19, 41.2, 50, 41.2, P("3"), 1);
      for (let x = 21; x <= 48; x += 3) dot(x, 14.5, P("2"), 1);
    });
    part(() => {
      box(25, 23, 22, 15, paper, 1, 0.14);
      poly([[30, 25.8], [33, 31], [27, 31]], red, null, 0.6);
      ell(30, 31.5, 3, 2.7, red);
      dot(29, 30.6, P("e"), 2);
      for (let k = 0; k < 3; k++) line(36, 27 + k * 3, 36 + (k === 2 ? 5 : 8), 27 + k * 3, P(k ? "2" : "1"), 2);
      // バーコード
      for (let x = 27; x < 45; x++) if ((x * 7) % 3 !== 1) line(x, 35.4, x, 36.6, P("1"), x % 4 === 0 ? 2 : 1);
    });
    // 点滴の筒
    part(() => {
      cyl(31, 42, 7, 4, steel);
      box(29, 45, 11, 11, M("glass", 9), 3, -0.02);
      box(30.5, 51.5, 8, 4, red, 1.5);
      line(31, 51.4, 37, 51.4, P("e"), 2);
      line(31, 47, 31, 50, P("5"), 2);
    });
    const d = f % 16;
    if (d < 10) {
      const y = 46.4 + Math.min(4.6, d * d * 0.08 + d * 0.1);
      poly([[34, y - 1.8], [35.3, y + 0.6], [32.7, y + 0.6]], red, null, 0);
      ell(34, y + 0.8, 1.2, 1.1, red, -0.05);
      dot(33.6, y + 0.4, P("e"), 1);
    } else {
      dot(32, 51, P("e"), 3); dot(36, 51, P("e"), 3);
    }
    xf();
    spark(12, 20, 1 + ((f >> 3) % 2), P("E"), P("5"));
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
return blood_pack_hi;
},
function(){
const pelvis_bone_hi = (() => {
  // 骨盤の骨　12fps・48コマ
  const GRID = 70, MX = 1, MY = -1;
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

  const bone = M("bone", 6), boneS = M("bone", 0);
  const L = [[5, 18], [8, 12], [15, 10], [23, 12], [28, 18], [29, 28], [23, 33], [23, 40], [28, 46], [34, 48], [34, 55], [29, 53], [26, 58], [19, 60], [13, 55], [13, 49], [17, 42], [11, 35], [6, 27]];
  const mirror = (p) => p.map((q) => [67 - q[0], q[1]]);
  const bones = bake(() => {
    for (const side of [0, 1]) {
      const m = (x) => (side ? 67 - x : x);
      part(() => {
        poly(side ? mirror(L) : L, bone, (x, y) => {
          const u = side ? 67 - x : x;
          // 腸骨稜は明るく、内側は影
          let v = y < 14 || (u < 10 && y < 26) ? 0.16 : 0;
          if (side ? u < 10 : u > 25 && y < 36) v -= 0.12;
          if (y > 54) v -= 0.08;
          return v - (side ? 0.05 : 0);
        }, 2);
        // 腸骨のくぼみ
        shape(m(16) - 7, 15, m(16) + 7, 31, (x, y, px, py) => {
          const nx = (x - m(16)) / 6.6, ny = (y - 23) / 8, d = nx * nx + ny * ny;
          if (d > 1) return 0;
          return col(bone, 0.52 + (nx * 0.55 + ny * 0.45) * 0.34 - (d > 0.8 && nx + ny < 0 ? 0.14 : 0), x, y, px, py);
        }, true);
        seg(m(8), 15, m(15), 12.5, 0.6, 0.6, boneS, 0.2);
        seg(m(15), 12.5, m(24), 15.5, 0.6, 0.6, boneS, 0.2);
        seg(m(9), 20, m(19), 36, 0.55, 0.55, boneS, 0.14);
        for (let k = 0; k < 7; k++) dot(m(9 + k * 2.6), 16.5 - Math.sin(k / 6 * Math.PI) * 2.6, P("r"), 2);
        oval(m(20.5), 51.5, 4.3, 3.7, HOLE);
      });
    }
    part(() => {
      poly([[24, 14], [43, 14], [41, 26], [36, 39], [33.5, 42], [31, 39], [26, 26]], bone, (x) => (x < 30 ? 0.1 : x > 38 ? -0.14 : 0.02), 1.6);
      for (let k = 0; k < 4; k++) {
        const y = 19 + k * 5, dx = 4.5 - k * 0.8;
        for (const s of [-1, 1]) {
          oval(33.5 + s * dx, y, 1.3, 1.1, P("r"));
          dot(33.5 + s * dx - 0.3, y - 0.4, c("6e5250"), 2);
          line(33.5 + s * dx - 1, y + 1.4, 33.5 + s * dx + 1, y + 1.4, P("w"), 1);
        }
        line(31, y + 2.5, 36, y + 2.5, P("r"), 1);
      }
      box(29, 14, 10, 2, boneS, 1, 0.3);
      line(33.5, 17, 33.5, 37, P("k"), 1);
    });
    // 恥骨結合
    line(33.5, 49, 33.5, 54, P("D"), 3);
    line(33, 49, 33, 54, P("E"), 1);
  });
  const ring = L.slice(0, 5).concat([[34, 13]], mirror(L.slice(0, 5)).reverse(), mirror(L.slice(5)), L.slice(5).reverse());

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    stamp(bones);
    const glow = Math.sin(ph * 2);
    for (const side of [0, 1]) {
      const x = side ? 52 : 15, on = side ? glow < 0 : glow >= 0;
      part(() => {
        ell(x, 43, 5.4, 5.4, bone, 0.02);
        oval(x, 43, 3.4, 3.4, P("r"));
        ell(x, 43, 2.8, 2.8, on ? M("gold", 9) : boneS, on ? 0.22 : -0.22);
        if (on) dot(x - 0.8, 42.2, P("5"), 3);
      });
      if (on) spark(x, 43, 3 + (Math.abs(glow) > 0.7 ? 2 : 0), P("p"), P("5"));
    }
    const total = ring.length;
    const at = (t) => {
      const i = Math.floor(t), a = ring[i % total], b = ring[(i + 1) % total], u = t - i;
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    };
    for (let s = 0; s < 2; s++) {
      const head = (f / 48 + s / 2) * total;
      fx(() => {
        for (let k = 9; k > 0; k--) {
          const q = at((head - k * 0.14 + total * 2) % total);
          dot(q[0], q[1], P(k < 3 ? "E" : k < 6 ? "D" : "C"), k < 4 ? 3 : 2);
        }
      });
      const q = at(head % total);
      spark(q[0], q[1], 2, P("D"), P("5"));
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
return pelvis_bone_hi;
},
function(){
const mohawk_hair_hi = (() => {
  // 逆立つモヒカン　12fps・48コマ
  const GRID = 72, MX = -1, MY = 1;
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

  const skin = M("skin", 7), purple = M("purple", 0), leather = M("dark", 6);
  // 筋の入った髪（tは毛の流れに直交する位置）
  const base = bake(() => {
    part(() => {
      box(28, 56, 12, 6, skin, 1, -0.2);
      box(19, 59, 30, 6, leather, 3, 0.06);
      for (let x = 22; x <= 46; x += 4) { oval(x, 61.5, 0.9, 0.9, P("3")); dot(x - 0.3, 61.1, P("5"), 1); }
      line(21, 59.6, 47, 59.6, P("Z"), 1);
    });
    for (const x of [16, 52]) {
      part(() => {
        ell(x, 46, 4, 5, skin);
        ell(x, 46, 1.7, 2.8, skin, -0.28);
        oval(x, 50, 0.9, 0.9, P("p"));
        dot(x - 0.3, 49.6, P("5"), 1);
      });
    }
    part(() => {
      ell(34, 44, 17.5, 18, skin, 0.08);
      // 刈り込み
      shape(16, 26, 52, 42, (x, y, px, py) => {
        const nx = (x - 34) / 17.6, ny = (y - 44) / 18.2;
        if (nx * nx + ny * ny > 1 || y > 33 + Math.abs(x - 34) * 0.35 || Math.abs(x - 34) < 6) return 0;
        const h = vn(x * 3.1, y * 3.1);
        if (h > 0.62) return c("4a3448");
        return col(skin, 0.36 - nx * 0.2 - ny * 0.2 + (h < 0.3 ? 0.1 : 0), x, y, px, py);
      });
    });
    for (const x of [27, 41]) {
      oval(x, 45, 2.8, 3.2, P("K"));
      oval(x, 45.8, 2, 2, c("5a2850"));
      oval(x, 45.6, 1.1, 1.3, P("V"));
      dot(x - 0.9, 43.8, P("5"), 4);
      dot(x + 1, 46.6, P("5"), 2);
    }
    seg(22, 40, 30, 41.5, 0.6, 1, purple, -0.18);
    seg(46, 40, 38, 41.5, 0.6, 1, purple, -0.18);
    for (const x of [22.5, 45.5]) {
      ell(x, 51, 2.6, 1.5, M("pink", 0), 0.05);
      line(x - 1.2, 51.6, x - 0.4, 50.4, P("R"), 1); line(x + 0.4, 51.6, x + 1.2, 50.4, P("R"), 1);
    }
    line(34, 48, 34.4, 50, P("t"), 2); line(34.4, 50.2, 33, 50.4, P("s"), 2);
    poly([[28, 53], [40, 53], [37, 57], [31, 57]], M("red", 0), null, 0.6, -0.3);
    box(29, 53, 11, 1.4, M("white", 9), 0.3, 0.2);
    oval(34, 56, 2.6, 1, P("d"));
  });
  const crown = bake(() => {
    part(() => {
      ell(34, 32, 9.5, 4, purple, -0.1);
      for (let k = -4; k <= 4; k++) line(34 + k * 2, 34.4 - Math.abs(k) * 0.2, 34 + k * 2.4, 29.6 + Math.abs(k) * 0.3, P(k < 0 ? "O" : "M"), 1);
      seg(29, 31, 33, 29.5, 0.6, 0.6, M("purple", 9), 0.3);
    });
  });

  function scene(f) {
    stamp(base);
    for (const i of [0, 6, 1, 5, 2, 4, 3]) {
      const d = i - 3;
      const t = (f - i * 4 + 48) % 48;
      const hop = t < 12 ? Math.sin(t / 12 * Math.PI) : 0;
      const a = d * 0.36;
      const len = 26 - Math.abs(d) * 1.2 + hop * 2.2;
      const bx = 34 + d * 2.2, by = 32 + Math.abs(d) * 0.8;
      const tx = bx + Math.sin(a) * len, ty = by - Math.cos(a) * len;
      const nx = Math.cos(a), ny = Math.sin(a);
      part(() => {
        const pts = [[bx - nx * 4.5, by - ny * 4.5], [(bx + tx) / 2 - nx * 3.8, (by + ty) / 2 - ny * 3.8], [tx + nx * hop * 2.5, ty + ny * hop * 2.5], [(bx + tx) / 2 + nx * 3.8, (by + ty) / 2 + ny * 3.8], [bx + nx * 4.5, by + ny * 4.5]];
        poly(pts, purple, (x, y) => {
          const s = (x - bx) * nx + (y - by) * ny;
          const along = (x - bx) * Math.sin(a) - (y - by) * Math.cos(a);
          let v = s < 0 ? 0.04 : -0.22;
          const q = vn(s * 1.6 + i * 11, along * 0.12);
          v += (q - 0.5) * 0.5;
          if (Math.abs(along - len * 0.62 - s * 0.6) < 1.6) v += 0.2;
          v += (along / len - 0.5) * 0.22;
          return v;
        }, 0.8);
        if (hop > 0.4) line((bx + tx) / 2 - nx, (by + ty) / 2 - ny, tx - Math.sin(a) * 4, ty + Math.cos(a) * 4, P("Q"), 2);
      });
      if (hop > 0.8) spark(tx + nx * 4, ty + ny * 4 + 2, 2, P("Q"), P("5"));
    }
    stamp(crown);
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
return mohawk_hair_hi;
},
function(){
const yawn_mouth_hi = (() => {
  // 大あくびの口　12fps・48コマ
  const GRID = 72, MX = 2, MY = 1;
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

  const skin = M("skin", 7), lip = M("pink", 9), mouth = M("red", 0), tongue = M("pink", 6), tooth = M("white", 9);
  const face = bake(() => {
    part(() => {
      ell(31, 34, 27, 29, skin, 0.1);
      for (const x of [12, 50]) {
        shape(x - 4.5, 31.5, x + 4.5, 36.5, (lx, ly, px, py) => {
          const d = ((lx - x) / 4.5) ** 2 + ((ly - 34) / 2.5) ** 2;
          if (d > 1 || (d > 0.45 && (px + py) % 2)) return 0;
          return P(d < 0.4 ? "S" : "T");
        });
        for (let k = -1; k <= 1; k++) line(x + k * 2 - 0.6, 35, x + k * 2 + 0.6, 33, P("R"), 1);
      }
      line(16, 13, 22, 8, P("w"), 2);
    });
  });

  function scene(f) {
    let o = 1;
    if (f >= 14 && f < 22) o = 1 - (f - 13) / 9 * 0.85;
    else if (f >= 22 && f < 36) o = 0.15;
    else if (f >= 36) o = 0.15 + (f - 35) / 13 * 0.85;
    stamp(face);
    const lift = o > 0.6 ? 0 : 1;
    for (const s of [-1, 1]) {
      const cx = 31 + s * 12;
      seg(cx - s * 5, 21 + lift, cx, 23, 0.7, 0.9, M("dark", 0), -0.1);
      seg(cx, 23, cx + s * 5, 20 + lift, 0.9, 0.6, M("dark", 0), -0.1);
      line(cx - s * 2, 24.4, cx - s * 3, 25.8, P("K"), 1);
      line(cx + s * 2.4, 23.6, cx + s * 3.6, 25, P("K"), 1);
      line(cx - s * 4, 19.4 + lift, cx + s * 3, 19.2 + lift, P("t"), 1);
      seg(cx - s * 5, 15 - o * 2, cx + s * 4, 13 - o * 2 + lift, 1, 0.6, M("wood", 3), -0.05);
    }
    line(29.6, 28.6, 31, 30.2, P("t"), 2); line(31, 30.2, 33, 28.8, P("t"), 2);
    dot(30.6, 26, P("w"), 3);
    const rx = 8 + 8 * o, ry = 2.5 + 13 * o, cy = 36 + ry * 0.75;
    part(() => {
      ell(31, cy, rx + 1.5, ry + 1.5, lip, -0.04);
      shape(31 - rx, cy - ry, 31 + rx, cy + ry, (x, y, px, py) => {
        const nx = (x - 31) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) return 0;
        return col(mouth, 0.2 + ny * 0.14 - (d < 0.4 ? 0.12 : 0), x, y, px, py);
      });
      if (o > 0.35) {
        oval(31, cy - ry * 0.18, rx * 0.55, ry * 0.45, P("V"), true);
        ell(31, cy - ry * 0.45, 1.6, ry * 0.24, tongue, -0.04, true);
        ell(31, cy + ry * 0.62, rx * 0.72, ry * 0.42, tongue, -0.06, true);
        line(31, cy + ry * 0.36, 31, cy + ry * 0.82, P("c"), 2);
        line(31 - rx * 0.42, cy + ry * 0.45, 31 - rx * 0.2, cy + ry * 0.38, P("T"), 2);
      }
      shape(31 - rx, cy - ry, 31 + rx, cy + ry, (x, y, px, py) => {
        const nx = (x - 31) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 0.95) return 0;
        const top = cy - ry * Math.sqrt(Math.max(0, 1 - nx * nx * 0.8));
        const bot = cy + ry * Math.sqrt(Math.max(0, 1 - nx * nx * 0.9));
        const u = ((x - 31 + 2.5) % 4.4 + 4.4) % 4.4;
        const edge = u < 0.45;
        const th = 1.5 + 2.6 * Math.min(1, o * 1.5) - (u < 0.9 || u > 3.6 ? 0.5 : 0);
        if (y < top + th) return col(tooth, edge ? 0.25 : y > top + th - 0.9 ? 0.6 : 0.95 - Math.abs(nx) * 0.25, x, y, px, py);
        if (y > bot - 2.8 + (u < 0.9 || u > 3.6 ? 0.5 : 0) && Math.abs(nx) > 0.35 && o > 0.35) return col(tooth, edge ? 0.2 : 0.78 - Math.abs(nx) * 0.2, x, y, px, py);
        return 0;
      });
      line(31 - rx * 0.6, cy + ry + 0.6, 31 + rx * 0.1, cy + ry + 1, P("T"), 2);
    });
    if (o - 0.3 > 0) {
      for (const s of [-1, 1]) {
        const x = 31 + s * 19, y = 23 + (f % 12) * 0.15;
        part(() => {
          poly([[x, y - 1.2], [x + 2.5, y + 4], [x - 2.5, y + 4]], M("blue", 9), null, 0.5, 0.1);
          ell(x, y + 4, 2.5, 2.3, M("blue", 9), 0.14);
          dot(x - 0.9, y + 3.2, P("5"), 3);
        });
      }
    }
    if (f >= 18 && f < 36) {
      const t = (f - 18) / 18;
      const x = 51 + t * 6, y = 46 - t * 16, r = 3 + Math.sin(t * Math.PI) * 2;
      part(() => {
        const m = M("white", 0);
        ell(x, y, r, r * 0.85, m, 0.2);
        ell(x + r * 0.9, y - r * 0.4, r * 0.75, r * 0.65, m, 0.22);
        ell(x - r * 0.6, y + r * 0.6, r * 0.55, r * 0.5, m, 0.18);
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
return yawn_mouth_hi;
},
function(){
const pinched_fingers_hi = (() => {
  // 指先をすぼめた手　12fps・48コマ
  const GRID = 74, MX = 2, MY = 4;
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

  const skin = M("skin", 7), jeans = M("blue", 5), cuff = M("white", 5), nail = M("pink", 9);
  const sleeve = bake(() => {
    part(() => {
      poly([[24, 55], [46, 55], [49, 64], [21, 64]], jeans, (x) => (x < 28 ? 0.08 : x > 42 ? -0.22 : -0.06), 1.4);
      line(25, 61.4, 45, 61.4, P("D"), 1);
      line(35, 57, 36, 63, P("A"), 1);
    });
  });
  const finger = (a, b, cc, r) => {
    part(() => {
      seg(a[0], a[1], b[0], b[1], r + 0.7, r + 0.1, skin);
      seg(b[0], b[1], cc[0], cc[1], r + 0.1, r - 1.1, skin);
      // 関節のしわ
      const dx = cc[0] - a[0], dy = cc[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      line(b[0] - nx * (r - 1.2), b[1] - ny * (r - 1.2), b[0] + nx * (r - 1.6), b[1] + ny * (r - 1.6), P("t"), 1);
      line(b[0] - nx * (r - 2), b[1] - ny * (r - 2) + 1.2, b[0] + nx * (r - 2.6), b[1] + ny * (r - 2.6) + 1.2, P("t"), 1);
    });
  };
  const nailAt = (x, y, rx, ry) => {
    ell(x, y, rx + 0.4, ry + 0.4, skin, -0.25);
    ell(x, y, rx, ry, nail, 0.1);
    line(x - rx * 0.5, y - ry * 0.5, x - rx * 0.5, y + ry * 0.3, P("5"), 1);
  };
  const hand = bake(() => {
    part(() => {
      poly([[26, 44], [45, 44], [43, 55], [27, 55]], skin, (x) => (x < 31 ? 0.04 : x > 40 ? -0.2 : -0.04), 1.8);
    });
    part(() => {
      ell(35, 40, 14, 11, skin);
      line(30, 49, 33, 53, P("t"), 1);
    });
    finger([45, 40], [46, 25], [39, 14], 3.3);
    finger([41, 36], [42, 20], [37, 9], 3.6);
    finger([25, 37], [24, 21], [30, 9], 3.8);
    finger([33, 35], [33, 18], [34, 7], 3.8);
    for (const n of [[34, 7.8], [30.3, 9.8], [37, 10.2]]) nailAt(n[0], n[1], 1.5, 2);
    finger([24, 46], [17, 33], [28, 17], 4.2);
    nailAt(27, 18.2, 1.7, 2.3);
    line(29, 44, 33.5, 46.4, P("t"), 2); line(33.5, 46.4, 37, 46, P("t"), 2);
    line(30, 36, 38, 40, P("t"), 1);
  });

  function scene(f) {
    const s = Math.sin(f / 48 * Math.PI * 8);
    const dy = Math.round(-3 * s);
    stamp(sleeve);
    part(() => {
      const y = 52 + Math.round(dy * 0.4);
      box(22, y, 27, 6, cuff, 2, 0.08);
      line(23, y + 0.8, 47, y + 0.8, P("3"), 1);
      line(23, y + 3.6, 47, y + 3.6, P("3"), 1);
      oval(43, y + 2.4, 1.2, 1.2, P("o"));
      dot(42.6, y + 2, P("q"), 1);
    });
    stamp(hand, 0, dy);
    const big = Math.abs(s) > 0.4;
    fx(() => {
      for (const sd of [-1, 1]) {
        const x = 34 + sd * 23;
        const off = s > 0 ? 3 : -3;
        line(x, 20 + off, x + sd * 2.4, 23 + off, P("2"), 2);
        line(x + sd * 2.4, 23 + off, x + sd * 3.2, 28 + off, P("2"), 3);
        line(x + sd * 3.2, 28 + off, x + sd * 2.6, 32 + off, P("2"), 2);
        if (big) {
          line(x + sd * 5.6, 18 + off, x + sd * 7.8, 23 + off, P("3"), 2);
          line(x - sd * 2, 36 + off, x + sd * 2, 40 + off, P("3"), 2);
        }
      }
      line(15, 10 - dy, 19, 14 - dy, P("o"), 3);
      line(52, 8 - dy, 48, 13 - dy, P("o"), 3);
      dot(15, 10 - dy, P("p"), 2); dot(52, 8 - dy, P("p"), 2);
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
return pinched_fingers_hi;
},
function(){
const wimshurst_machine_hi = (() => {
  // ウィムズハースト起電機　12fps・48コマ
  const GRID = 72, MX = 2, MY = 2;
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

  const wood = M("wood", 3), woodV = M("wood", 4), brass = M("gold", 9), steel = M("steel", 9), rod = M("steel", 2);
  const stand = bake(() => {
    part(() => {
      box(6, 56, 56, 8, wood, 2, -0.02);
      line(8, 60.4, 60, 60.4, P("g"), 2);
      for (const x of [9, 59]) { oval(x, 58.4, 1.1, 1.1, P("o")); dot(x - 0.3, 58, P("q"), 1); }
    });
    part(() => {
      box(18, 40, 6, 17, woodV, 1, -0.06);
      box(44, 40, 6, 17, woodV, 1, -0.06);
    });
  });
  const hub = bake(() => {
    part(() => {
      ell(31, 37, 5, 5, brass);
      ell(31, 37, 3.4, 3.4, brass, -0.2);
      ell(31, 37, 1.9, 1.9, steel);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; dot(31 + Math.cos(a) * 4.1, 37 + Math.sin(a) * 4.1, P("m"), 2); }
    });
    seg(22, 24, 40, 50, 0.5, 0.5, brass, -0.05);
    ell(22, 24, 1.5, 1.5, brass);
    ell(40, 50, 1.5, 1.5, brass);
    part(() => {
      seg(11, 38, 13, 14, 1.2, 1.2, rod);
      seg(13, 38, 18, 38, 1.2, 1.2, M("steel", 1));
      seg(58, 36, 55, 14, 1.2, 1.2, rod);
      seg(51, 36, 57, 36, 1.2, 1.2, M("steel", 1));
      for (const x of [18, 51]) for (let k = -1; k <= 1; k++) line(x, x < 30 ? 38 + k : 36 + k, x + (x < 30 ? 2 : -2), x < 30 ? 38 + k * 1.6 : 36 + k * 1.6, P("2"), 1);
    });
    for (const x of [16, 52]) {
      part(() => {
        ell(x, 11, 7, 7, steel);
        shape(x - 6, 12, x + 6, 17.5, (lx, ly) => {
          const d = ((lx - x) / 6) ** 2 + ((ly - 11) / 6) ** 2;
          return d < 1 && d > 0.62 && ly > 13 ? P("3") : 0;
        });
        oval(x - 2.8, 8, 1.8, 1.4, P("5"));
        dot(x - 3.6, 11, P("5"), 2);
      });
    }
  });

  function scene(f) {
    const spin0 = f / 48 * Math.PI * 2;
    stamp(stand);
    const disc = (cx, cy, r, dir, m) => {
      part(() => {
        shape(cx - r - 0.3, cy - r - 0.3, cx + r + 0.3, cy + r + 0.3, (x, y, px, py) => {
          const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
          if (d > r + 0.3) return 0;
          if (d > r - 1.4) return col(m, dx + dy < 0 ? 0.82 : 0.24, x, y, px, py);
          const a = Math.atan2(dy, dx) + dir * spin0 * 0.5;
          const u = (a / (Math.PI / 4) % 1 + 1) % 1;
          if (d > r * 0.45 && d < r - 3 && u < 0.34) {
            return col(brass, 0.62 - (dx + dy) / r * 0.22 + (u < 0.1 ? 0.3 : u > 0.28 ? -0.2 : 0), x, y, px, py);
          }
          let v = 0.52 - (dx + dy) / r * 0.2;
          if (Math.abs(d - r * 0.38) < 0.3 || Math.abs(d - r + 2.6) < 0.25) v -= 0.18;
          const g0 = dx - dy * 0.5;
          if (d < r - 2 && (Math.abs(g0 + 9) < 1.4 || Math.abs(g0 + 5.6) < 0.5)) v += 0.22;
          return col(m, v, x, y, px, py);
        });
      });
    };
    disc(38, 33, 19, -1, M("blue", 0));
    disc(31, 37, 19, 1, M("teal", 0));
    stamp(hub);
    if (f % 8 < 6) {
      const seed = f >> 1;
      const pts = [[23, 11]];
      for (let k = 1; k < 9; k++) {
        const j = ((seed * 7 + k * 13) % 9) - 4;
        pts.push([23 + k * 2.45, 11 + j * (k % 2 ? 1 : -1) * 0.8]);
      }
      pts.push([45, 11]);
      fx(() => {
        for (let k = 0; k < 9; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], P("C"), 6);
        for (let k = 0; k < 9; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], P("E"), 3);
        for (let k = 0; k < 9; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], P("5"), 1);
        line(pts[4][0], pts[4][1], pts[4][0] + 2.4, pts[4][1] + 6, P("D"), 2);
        line(pts[6][0], pts[6][1], pts[6][0] + 1.6, pts[6][1] - 4, P("D"), 1);
      });
      spark(23, 11, 2, P("D"), P("5"));
      spark(45, 11, 2, P("D"), P("5"));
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
return wimshurst_machine_hi;
},
function(){
const bell_jar_vacuum_hi = (() => {
  // 真空ベル鐘の実験　12fps・48コマ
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

  const steel = M("steel", 1), dark = M("dark", 0), red = M("red", 9), wood = M("wood", 3), glass = M("glass", 9), brass = M("gold", 1);
  const stand = bake(() => {
    part(() => {
      box(4, 52, 48, 7, steel, 2);
      box(9, 58, 38, 6, dark, 1);
      line(6, 55.6, 49, 55.6, P("2"), 1);
      for (let x = 12; x <= 44; x += 8) { oval(x, 61, 0.9, 0.9, P("3")); dot(x - 0.3, 60.6, P("5"), 1); }
    });
    part(() => { seg(50, 55, 58, 55, 1.5, 1.5, dark, 0.15); });
    part(() => {
      cyl(55, 38, 8, 20, M("red", 9));
      cyl(54, 36, 10, 4, steel, true);
      cyl(54, 57, 10, 5, steel, true);
      line(56.4, 41, 56.4, 54, P("T"), 2);
    });
  });
  const inside = (x, y, m) => {
    const rr = 21 - m;
    if (y > 51) return false;
    if (y >= 29) return Math.abs(x - 28) <= rr;
    return (x - 28) * (x - 28) + (y - 29) * (y - 29) <= rr * rr;
  };
  const jar = bake(() => {
    part(() => {
      shape(6, 7, 50, 51, (x, y, px, py) => {
        if (!inside(x, y, 0) || inside(x, y, 1.9)) return 0;
        return col(glass, x < 20 ? 0.62 : x > 40 ? 0.14 : 0.36, x, y, px, py);
      });
      box(8, 49, 41, 4, M("glass", 1), 1.4, -0.08);
    });
    part(() => {
      ell(28, 6, 4, 3, glass, 0.04);
      dot(26.5, 5, P("5"), 3);
    });
  });
  const shine = bake(() => {
    fx(() => {});
    line(11.4, 29, 11.4, 43, P("5"), 3);
    line(13.4, 31, 13.4, 39, P("E"), 1);
    for (let a = 3.45; a < 4.3; a += 0.03) dot(28 + Math.cos(a) * 17, 29 + Math.sin(a) * 17, P("5"), 3);
    for (let a = 4.45; a < 4.7; a += 0.03) dot(28 + Math.cos(a) * 17, 29 + Math.sin(a) * 17, P("5"), 2);
    line(45, 34, 45, 45, P("E"), 2);
  });

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const k = 0.5 - 0.5 * Math.cos(ph + 1.9);
    const stroke = Math.sin(ph * 4);
    stamp(stand);
    const hy = 24 + Math.round(5 * stroke);
    part(() => {
      cyl(58, hy, 3, 37 - hy, steel);
      box(54, hy - 4, 11, 5, wood, 2);
    });
    const r = 7 + 9 * k;
    const by = 45 - r;
    part(() => {
      ell(28, by, r, r * 1.08, red, -0.02 - k * 0.02);
      ell(28 - r * 0.4, by - r * 0.45, r * 0.2 + 0.3, r * 0.28 + 0.3, M("pink", 9), 0.2);
      dot(28 - r * 0.42, by - r * 0.52, P("5"), 4);
      dot(28 - r * 0.62, by - r * 0.08, P("T"), 3);
      poly([[28, by + r - 0.2], [31, by + r + 4], [25, by + r + 4]], red, null, 0.8, -0.12);
      line(26, by + r + 3, 30, by + r + 3, P("a"), 1);
    });
    part(() => {
      line(28, by + r + 4, 26, 51, P("r"), 2);
      box(22, 49, 13, 4, wood, 1);
    });
    stamp(jar);
    fx(() => {
      comp(shine.d, shine.x0, shine.y0, shine.x1, shine.y1, 0, 0, g);
      if (Math.cos(ph * 4) > 0) {
        const p = (f % 6) / 6;
        dot(37 + p * 6, 47, P("D"), 3); dot(39 + p * 6, 46, P("E"), 2);
        dot(14 + p * 5, 47, P("D"), 3); dot(11 + p * 5, 45.6, P("E"), 2);
      }
      if (k > 0.85) {
        line(3, 18, 6, 21, P("o"), 3); line(2.6, 30, 6, 30, P("o"), 3);
        line(53, 18, 50, 21, P("o"), 3);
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
return bell_jar_vacuum_hi;
}
]);
