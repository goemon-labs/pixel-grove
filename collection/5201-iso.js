window.pixelBatch("5201-iso",[
function(){
const neti_pot_iso = (() => {
  // 鼻うがいポット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 52.158, OY = 50.421, K = 0.868, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#dde2ef", 0.5), blue = ramp("#3f6fc0"), water = ramp("#5fb0e4", 0.45);
  const inner = flat("#5a5478"), pool = flat("#3f8fd0");
  function band(lx, ly, lz) {
    const a = Math.atan2(ly, lx), w = 25 + 1.6 * Math.sin(a * 6);
    if (Math.abs(lz - w) < 1.3) return blue;
    if (lz > 19 && lz < 22 && Math.cos(a * 12) > 0.75) return blue;
  }
  function build(f, S) {
    const t = (f + 14) % 48;
    const tilt = sm(t, 0, 10) - sm(t, 36, 46);
    S.push(Rx(-0.06 - 0.3 * tilt), [0, 4, 26]);
    S.tube([[0, -10, 32], [0, -17, 33], [0, -20, 28], [0, -18, 22], [0, -10, 20]], 2.6, 2.6, white);
    S.tube([[0, 8, 22], [0, 15, 25], [0, 20, 30], [0, 26, 34]], 4.8, 1.8, white);
    S.cyl(0, 0, 14, 19, 8, 9, white);
    S.ell(0, 0, 26, 13, 13, 11, white, band);
    S.cyl(0, 0, 34, 39, 8, 9.5, white, (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.9) return;
      const d = Math.hypot(lx, ly);
      if (d < 6.5) return Math.hypot(lx - 1, ly - 1) < 4.5 ? pool : inner;
    });
    const tip = S.world([0, 27.5, 34]);
    S.pop();
    const flow = sm(t, 7, 12) - sm(t, 36, 42);
    if (flow > 0.05) {
      const head = t < 20 ? sm(t, 7, 13) : 1, start = t > 36 ? sm(t, 36, 42) : 0;
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const u = start + (head - start) * i / 8;
        pts.push([tip[0], tip[1] + 8 * Math.sqrt(u), tip[2] - (tip[2] - 1) * u]);
      }
      S.tube(pts, 1.5 * flow + 0.4, 1.4, water);
      for (let i = 0; i < 8; i++) if ((i * 3 - (f % 3) * 3 + 30) % 9 < 3) S.line([pts[i][0] + 1, pts[i][1] + 1, pts[i][2] + 1], [pts[i + 1][0] + 1, pts[i + 1][1] + 1, pts[i + 1][2] + 1], "#ffffff", 3);
    } else {
      const u = (f % 12) / 12;
      S.ell(tip[0], tip[1], tip[2] - 2 - 14 * u * u, 1.2, 1.2, 1.8, water);
    }
    const w = flow > 0.5 ? 9 + (f % 6 > 2 ? 1 : 0) : 6;
    const cy = tip[1] + 8;
    S.cyl(tip[0], cy, -1, 1, w, w, water, (lx, ly, lz, nx, ny, nz) => {
      const d = Math.hypot(lx - tip[0], ly - cy);
      if (nz > 0.9 && flow > 0.5 && Math.abs(d - 3 - (f % 6)) < 0.8) return flat("#dff5ff");
    });
    if (flow > 0.5) {
      for (let i = 0; i < 4; i++) {
        const u = ((f + i * 3) % 12) / 12, a = i * 1.7 + 0.4;
        const p = [tip[0] + Math.cos(a) * (4 + 7 * u), cy + Math.sin(a) * (4 + 7 * u), 1 + 9 * Math.sin(u * Math.PI)];
        S.ball(p, 0.9, water);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return neti_pot_iso;
},
function(){
const dental_tray_iso = (() => {
  // 歯型取りのトレー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 53.115, K = 0.846, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const metal = ramp("#aab4cc", 0.55), pink = ramp("#ee7a98", 0.5), gum = ramp("#e8688a", 0.5), tooth = ramp("#f4f2ee", 0.4);
  const pit = flat("#b83c66"), rimL = flat("#ffd5da");
  // U字の帯（開いた側は奥、前歯側が手前）
  function arch(S, z0, z1, ro, ri, mat, pat) {
    const P = (a, r) => [r * Math.cos(a) * 0.95, -4 + r * Math.sin(a)];
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * i / 12, b = Math.PI * (i + 1) / 12;
      S.vpr(z0, z1, [P(a, ro), P(b, ro), P(b, ri), P(a, ri)], mat, pat);
    }
    for (const s of [-1, 1]) S.vpr(z0, z1, [[s * ri * 0.95, -4], [s * ro * 0.95, -4], [s * ro * 0.95, -15], [s * ri * 0.95, -15]], mat, pat);
  }
  const spots = [];
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (i + 0.5) / 9;
    spots.push([15.5 * Math.cos(a) * 0.95, -4 + 15.5 * Math.sin(a)]);
  }
  function build(f, S) {
    const down = sm(f, 10, 18) - sm(f, 26, 34);
    const press = f >= 17 && f < 28 ? 1 : 0;
    const printed = f >= 26 || f < 12;
    S.push(Rz(-0.2));
    S.rod([0, 15, 2], [0, 27, 2], 2.6, 2.6, metal);
    S.ell(0, 28, 2, 5.5, 4, 2.4, metal);
    arch(S, 0, 5, 21, 10, metal);
    arch(S, 5, 7 + press, 19, 12, pink, (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.9 || !printed) return;
      for (const s of spots) {
        const d = Math.hypot(lx - s[0], ly - s[1]);
        if (d < 2) return pit;
        if (d < 2.9 && ly > s[1]) return rimL;
      }
    });
    const z = 27 - down * 17;
    for (let i = 0; i < 9; i++) {
      const s = spots[i];
      const k = 1.07;
      S.ell(s[0] * k, -4 + (s[1] + 4) * k, z, 2.6, 2.6, 3.8, tooth);
    }
    arch(S, z + 2, z + 7, 17.5, 12, gum);
    S.pop();
    if (f >= 17 && f < 23) {
      const r = (f - 17) >> 1;
      for (const [x, y] of [[26, -6], [-6, 26], [22, 14], [14, 22]]) S.line([x + x * r * 0.04, y + y * r * 0.04, 6], [x * 1.15 + x * r * 0.04, y * 1.15 + y * r * 0.04, 9], "#ffcb3d", 99);
    }
    if (f >= 34 && f < 46) S.spark([14, -4, 14], Math.min(2, (f - 34) >> 1, (45 - f) >> 1), "#ffd5da");
    if (f < 9) S.spark([-8, 14, 13], Math.min(2, f >> 1, (8 - f) >> 1), "#ffd5da");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dental_tray_iso;
},
function(){
const fetal_doppler_iso = (() => {
  // 胎児心音の聴取器　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38.835, OY = 54.365, K = 0.776, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#f2b48c", 0.45), cloth = ramp("#8fa6e8", 0.45), body = ramp("#dde2ef", 0.5);
  const cord = ramp("#2c8a92"), head = ramp("#f6f7fb", 0.5), grip = ramp("#43b8b4");
  const screen = flat("#1f3a52"), pink = flat("#ff5c8e"), pale = flat("#ffb0c8"), red = flat("#f25a82"), navel = flat("#b86a52");
  const HEART = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
  function build(f, S) {
    const beat = f % 12, thump = beat < 3 ? 1 : 0;
    S.box(0, 3, 2, 21, 17, 2, cloth);
    const cx = -3, cy = 5;
    const touch = [3, 4];
    S.ell(cx, cy, 4, 16, 13, 16, skin, (lx, ly, lz) => {
      if (lz < 4) return null;
      const d = Math.hypot(lx - touch[0], ly - touch[1]);
      for (let k = 0; k < 2; k++) {
        const r = 4 + ((beat + k * 6) % 12) * 0.9;
        if (Math.abs(d - r) < 0.8) return r < 10 ? pink : pale;
      }
      if (Math.hypot(lx + 9, ly - 12) < 1.6 && lz > 5) return navel;
    });
    // 本体（手前を向いた小さな箱と画面）
    S.box(17, -13, 17, 9, 5, 13, body, (lx, ly, lz, nx, ny) => {
      if (ny < 0.9) return;
      const u = lx - 17, v = lz - 21;
      if (Math.abs(u) < 7 && Math.abs(v) < 7) {
        const col = Math.floor((u + (thump ? 4.9 : 4.2)) / (thump ? 1.4 : 1.2));
        const row = Math.floor(((thump ? 4.2 : 3.6) - v) / (thump ? 1.4 : 1.2));
        if (row >= 0 && row < 6 && col >= 0 && col < 7 && HEART[row][col] === "#") return row < 2 ? pale : red;
        return screen;
      }
      if (lz < 11 && lz > 6.5) {
        if (Math.hypot(u - 4, lz - 9) < 2.4) return grip;
        if (u < 0 && Math.floor(u) % 3 === 0 && Math.floor(lz) % 2 === 0) return flat("#8a86a8");
      }
    });
    S.box(17, -13, 4.5, 6, 4, 1, body);
    const push = thump ? 1.2 : 0;
    const p0 = [cx + 3 - push * 0.3, cy + 3 - push * 0.3, 19.5 - push];
    const p1 = [p0[0] - 2, p0[1] - 6, p0[2] + 11];
    S.ell(p0[0], p0[1], p0[2] + 0.5, 4.8, 4.8, 2.8, head);
    S.rod(p0, p1, 3.4, 2.6, head);
    S.rod([p0[0] - 0.8, p0[1] - 2.4, p0[2] + 4.4], [p0[0] - 1.2, p0[1] - 3.6, p0[2] + 6.6], 3.7, 3.5, grip);
    const sway = Math.sin(f / 48 * TAU * 2) * 1.6;
    S.tube([p1, [p1[0] + 3, p1[1] - 6, p1[2] + 5 + sway], [p1[0] + 11, p1[1] - 9, p1[2] + 6 + sway], [22, -13, 36], [20, -13, 29]], 1.2, 1.2, cord);
    // 心拍の線
    const wave = [0, 0, 0, 1, 0, -2, 7, -4, 0, 0, 2, 2];
    let last = null;
    for (let i = 0; i <= 26; i++) {
      const p = [-24 + i, -16, 31 + wave[(i + f) % 12]];
      if (last) {
        const c = i > 22 ? "#ffb0c8" : "#f23c74";
        S.line(last, p, c, 99);
        S.line([last[0], last[1], last[2] - 0.9], [p[0], p[1], p[2] - 0.9], c, 99);
      }
      last = p;
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fetal_doppler_iso;
},
function(){
const thyroid_gland_iso = (() => {
  // 甲状腺　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 43.08, OY = 63.32, K = 0.88, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const trach = ramp("#e9c3c6", 0.45), ringM = ramp("#d3e0ee", 0.45), cart = ramp("#e4ecf6", 0.45);
  const gland = ramp("#ec6434", 0.55), vein = flat("#a0222e"), glow = ramp("#ff9444", 0.45);
  function build(f, S) {
    const p = Math.sin(f / 48 * TAU * 2), k = 1 + 0.08 * p;
    S.push(Rz(-0.35));
    S.cyl(0, -3, 0, 37, 8, 8, trach, (lx, ly, lz) => (lz % 6 < 2.6 ? ringM : undefined));
    S.vpr(36, 48, [[-9, -5], [0, 6], [9, -5], [6, -10], [-6, -10]], cart, (lx, ly, lz) => {
      if (lz > 44 && Math.abs(lx) < 3 - (48 - lz) * 0.4) return null;
      if (Math.abs(lx) < 0.8 && ly > 2 && lz < 44) return flat("#a9bcd8");
    });
    S.cyl(0, -3, 48, 51, 8, 6, cart);
    for (const s of [-1, 1]) {
      const at = (x, y, z) => [s * x * k, y * k, 23 + (z - 23) * k];
      const veins = (lx, ly, lz) => {
        const u = Math.abs(lx), w = lz;
        if (ly > 0 && (dseg(u, w, 12, 36, 11, 27) < 0.75 || dseg(u, w, 11, 27, 7, 20) < 0.75 || dseg(u, w, 11, 27, 16, 21) < 0.75)) return vein;
      };
      const lobe = (x, y, z, rx, ry, rz) => { const a = at(x, y, z); S.ell(a[0], a[1], a[2], rx * k, ry * k, rz * k, gland, veins); };
      lobe(13, 3, 31, 7, 6, 12);
      lobe(12, 4, 20, 8, 7, 9);
      lobe(8, 5, 14, 5.5, 5, 6);
      lobe(16, 3, 39, 4.5, 4.5, 7);
    }
    S.tube([[-7, 5, 19], [0, 7, 17], [7, 5, 19]], 3.4 + 0.5 * p, 3.4 + 0.5 * p, gland);
    for (let i = 0; i < 10; i++) {
      const u = ((f + i * 14) % 24) / 24;
      const side = i % 2 ? 1 : -1;
      const a = [-0.8, -0.3, 0.15, 0.6, 1.0][i >> 1];
      const q = [side * (21 + 9 * u * Math.cos(a)), 6, 27 + (10 + 12 * u) * Math.sin(a)];
      if (u < 0.3) S.spark(q, 1, "#ffcb3d", "#fff9d0");
      else if (u < 0.75) S.spark(q, u > 0.55 ? 1 : 2, "#ffb13d", "#fff09a");
      else S.dot(q, "#ffcb3d", 99);
    }
    S.pop();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return thyroid_gland_iso;
},
function(){
const dreadlocks_iso = (() => {
  // 束ねたドレッドヘア　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.621, OY = 61.241, K = 0.759, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const h1 = ramp("#7e4224", 0.55), h2 = ramp("#a96032", 0.5), h3 = ramp("#56291a", 0.5);
  const wood = ramp("#d6974a"), redB = ramp("#e03a3e"), teal = ramp("#35a898");
  const cordR = ramp("#c02a38"), cordY = ramp("#e8a82a"), cordG = ramp("#3e9a52");
  const beads = [wood, redB, teal];
  const locks = [
    [4.0, 40, 0.9, 6, 0], [5.2, 34, 0.8, 5, 2], [2.75, 39, 0.9, 5, 1], [-0.7, 40, 0.9, 6, 1],
    [1.55, 46, 0.3, 6, 0], [0.45, 43, 0.6, 5, 2], [2.1, 44, 0.6, 7, 0], [3.3, 37, 0.8, 7, 2], [1.0, 36, 0.5, 4, 1]
  ];
  function build(f, S) {
    const ph = f / 48 * TAU;
    const swing = Math.sin(ph);
    for (const [ang, drop, lag, bi, bc] of locks) {
      const s = Math.sin(ph - lag), hop = Math.abs(Math.cos(ph - lag)) * 1.8;
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        const rr = 6 + 13 * Math.sin(u * Math.PI * 0.55);
        const sx = s * 4.5 * u * u;
        pts.push([Math.cos(ang) * rr + sx * 0.7, Math.sin(ang) * rr - sx * 0.7, 46 - drop * u + hop * u * u]);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], r = 3.9 - i * 0.08;
        S.ball(a, r, i % 2 ? h1 : h2);
        S.ball([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r * 0.88, h3);
      }
      S.ball(pts[12], 2.8, h3);
      const q = pts[bi + 3];
      S.ell(q[0], q[1], q[2], 4.6, 4.6, 2.9, beads[bc]);
    }
    const top = [swing * 0.8, -swing * 0.8];
    S.ell(top[0] * 0.4, top[1] * 0.4, 45, 11, 11, 7, h1, (lx, ly) => (Math.floor(Math.atan2(ly, lx) * 4 + 20) % 2 ? h3 : undefined));
    S.cyl(top[0], top[1], 48, 55, 6.5, 6, cordY, (lx, ly, lz) => (lz < 50.3 ? cordR : lz > 52.6 ? cordG : cordY));
    S.ell(top[0] * 1.6, top[1] * 1.6, 60, 8.5, 8.5, 7, h2, (lx, ly, lz) => (Math.floor(Math.atan2(ly, lx) * 3.2 + lz * 0.45 + 40) % 2 ? h1 : undefined));
    const tail = [10 + swing * 2.5, 7 - swing, 39];
    S.tube([[5, 4, 52], [10, 7, 49], tail], 1, 1, cordR);
    S.ball(tail, 2.8, wood);
    const hit = f % 12;
    if (hit < 5) {
      const s = swing > 0 || (f % 24) < 12 ? 1 : -1;
      const d = hit > 2 ? 2 : 0;
      for (let k = -1; k <= 1; k++) S.line([s * (17 + d), -s * (17 + d), 16 + k * 5], [s * (20 + d), -s * (20 + d), 16 + k * 7], k ? "#ffcb3d" : "#fff09a", 99);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dreadlocks_iso;
},
function(){
const shush_finger_iso = (() => {
  // しーっの人差し指　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 42.718, OY = 46.6, K = 0.776, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#ffc79e", 0.42), hair = ramp("#683850", 0.55), lip = ramp("#f26c78", 0.45), hand = ramp("#f8bc92", 0.45);
  const hand2 = ramp("#e9a47c", 0.45), sleeve = ramp("#4580dc", 0.5);
  const ink = flat("#3a2040"), shine = flat("#ffffff"), brow = flat("#4c2a40"), blush = flat("#ff9a94"), nail = ramp("#ffc4bc", 0.35);
  function build(f, S) {
    const near = sm(f, 4, 12) - sm(f, 34, 44);
    const wink = f >= 14 && f < 32;
    S.push(Rz(-0.42));
    const face = (u, v) => {
      for (const s of [-1, 1]) {
        const eu = u - s * 7.5;
        if (s > 0 && wink) {
          if (Math.abs(eu) < 4 && Math.abs(v - 25 + 0.55 * Math.abs(eu)) < 0.9) return ink;
        } else if ((eu * eu) / 9 + ((v - 25) * (v - 25)) / 16 < 1) {
          return eu < -0.4 && v > 25.6 ? shine : ink;
        }
        if (Math.abs(eu) < 4 && Math.abs(v - 32.5 - near * 0.8 + s * eu * 0.18) < 0.8) return brow;
        const bu = u - s * 11;
        if ((bu * bu) / 10 + ((v - 18.5) * (v - 18.5)) / 3 < 1) return blush;
      }
      if (Math.abs(u) < 0.8 && v > 19.5 && v < 21) return flat("#d98d6a");
    };
    S.ell(0, 0, 25, 17, 15, 18, skin, (lx, ly, lz) => (ly > 4 ? face(lx, lz) : undefined));
    for (const s of [-1, 1]) S.ell(s * 16.5, 0, 24, 3.5, 3.5, 5, skin);
    S.ell(0, -1.5, 27, 19.5, 17.5, 19, hair, (lx, ly, lz) => {
      const line = 35 + 2.2 * Math.abs(((lx + 40) % 7) - 3.5) - 3.5 - Math.max(0, Math.abs(lx) - 11) * 1.6;
      if (ly > 2 && lz < line) return null;
      if (lz < 15 && ly > -5) return null;
      if (lz > 40 && Math.abs(lx + 6 - (lz - 40)) < 1.2) return flat("#a86078");
    });
    S.ell(0, 14.5, 15, 6 - near, 2.6, 3, lip, (lx, ly, lz) => (Math.abs(lz - 15) < 0.6 ? flat("#8a2a44") : undefined));
    // 首と肩（指が手前にあると分かるように奥へ置く）
    S.cyl(0, -2, -2, 10, 6, 6, skin);
    S.ell(0, -2, -9, 17, 11, 9, sleeve, (lx, ly, lz) => (lz > -4 && Math.abs(lx) < 6 - (-lz) * 0.3 && ly > 0 ? flat("#ffffff") : undefined));
    // 立てた人差し指と握った手（右手前へ伸びる腕）
    const dz = -3 * (1 - near), fy = 19 + (1 - near) * 2.5;
    const fx = 2, top = 19.5 + dz;
    S.tube([[fx, fy, 2 + dz], [fx, fy - 0.4, top]], 3, 2.4, hand);
    S.ell(fx, fy + 1.2, top - 0.4, 1.5, 1.4, 2.2, nail);
    for (const k of [-1, 1]) {
      const ox = 0.93 * 2.9 * k + 0.4, oy = -0.36 * 2.9 * k + 1;
      S.line([fx + ox, fy + oy, 2 + dz], [fx + ox * 0.85, fy + oy * 0.85, top], "#9a5040", 6);
    }
    S.line([0.5, fy + 3.2, 11 + dz], [3.5, fy + 2.6, 11 + dz], "#c97a5c", 6);
    S.ell(7, fy - 1, -2 + dz, 7.5, 5.5, 6.5, hand);
    for (let i = 0; i < 3; i++) {
      const z = 1 - i * 3.8 + dz;
      S.tube([[3, fy + 3.5, z], [11 - i * 0.6, fy + 2, z]], 2, 1.9, i === 1 ? hand2 : hand);
      S.line([3, fy + 6, z - 1.9], [11 - i * 0.6, fy + 4, z - 1.9], "#9a5040", 6);
    }
    S.tube([[-1, fy + 1, -7 + dz], [0, fy + 4.5, -1 + dz], [3.5, fy + 5.5, 1 + dz]], 2.7, 2.2, hand2);
    S.rod([9, fy - 2, -5 + dz], [19, fy - 6, -12], 4.6, 5.6, sleeve, (lx, ly, lz) => (lz < 2.5 ? flat("#ffffff") : undefined));
    if (wink && f < 22) S.spark([17, 14, 34], Math.min(2, (f - 14) >> 1, (21 - f) >> 1), "#ffcb3d");
    if (near > 0.4) {
      const k = (f % 8) >> 1;
      for (let i = -1; i <= 1; i++) S.line([-9 - k * 1.6, 19, 14 + i * 4], [-15 - k * 1.6, 19, 14 + i * 5.5], k < 2 ? "#4580dc" : "#72b4f5", 99);
    }
    S.pop();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return shush_finger_iso;
},
function(){
const forked_tongue_iso = (() => {
  // 二又の蛇の舌　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40.478, OY = 54.826, K = 0.957, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const green = ramp("#43a047", 0.55), lime = ramp("#72c84c", 0.5), belly = ramp("#f7d65a", 0.45), red = ramp("#ee3c48", 0.5);
  const mouth = ramp("#7a1c3c"), fang = ramp("#fffaf0", 0.3), eyeY = ramp("#f7d65a", 0.35);
  const dk = flat("#1a0c18"), scale = flat("#2a7240");
  function scales(lx, ly, lz) {
    const a = Math.floor((ly + lz) / 4.5), b = Math.floor((lx + 40) / 4.5 + (a & 1) * 0.5);
    if (((ly + lz) % 4.5 + 4.5) % 4.5 < 1.1 && (a + b) % 2 === 0) return scale;
  }
  function build(f, S) {
    const c = (f + 7) % 24;
    const out = c < 18 ? sm(c, 0, 4) * (1 - sm(c, 14, 18)) : 0;
    const ext = 0.25 + 0.75 * (f % 48 < 24 ? out : out * 0.9);
    const wob = Math.sin(f * TAU / 4) * 2.6 * out;
    const gape = out * 2;
    S.push(Rz(-0.3));
    // とぐろと首
    S.tube([[-13, -16, 4], [2, -23, 4], [15, -15, 4.5], [15, -3, 5], [4, 1, 6]], 2.5, 5.5, green, scales);
    S.tube([[4, 0, 6], [-4, -6, 10], [-4, -7, 20], [0, -3, 25]], 6.5, 7.5, green, scales);
    S.tube([[2, 1, 7], [-2, -1, 13], [-1, -1, 19]], 4, 4, belly, (lx, ly, lz) => (lz % 4 < 1 ? flat("#d8ac34") : undefined));
    // 下あご
    S.ell(0, 6, 18 - gape, 9, 13, 4, green, (lx, ly, lz) => (lz < 17.5 - gape ? belly : undefined));
    // 口の中
    S.ell(0, 6, 21 - gape * 0.4, 7.6, 11.5, 2.4, mouth);
    // 舌
    const y1 = 12 + 21 * ext;
    const z0 = 22.5 - gape * 0.3;
    const bz = z0 + wob * 0.4;
    S.tube([[0, 8, z0], [0, 18, z0 + 0.3], [0, y1, bz]], 2.2, 1.6, red);
    for (const s of [-1, 1]) S.tube([[0, y1, bz], [s * 3.5, y1 + 4, bz - 0.5], [s * 5.5, y1 + 8, bz - 0.5 + wob]], 1.5, 0.8, red);
    // 上あごと頭
    S.ell(0, 0, 30, 12, 12, 8.5, green, scales);
    S.ell(0, 9, 27.5, 9.5, 11.5, 5, lime, (lx, ly, lz) => (lz < 24.6 ? flat("#b4e86a") : undefined));
    for (const s of [-1, 1]) {
      S.ell(s * 4, 18.5, 30.5, 1, 1, 0.9, dk);
      S.rod([s * 5.5, 16, 24.5], [s * 5.5, 16.5, 19.5], 1.6, 0.3, fang);
    }
    const blink = f >= 34 && f < 36;
    for (const s of [-1, 1]) {
      S.ell(s * 8.8, 5, 33, 4.6, 4.6, 4.6, blink ? green : eyeY, blink
        ? (lx, ly, lz) => (Math.abs(lz - 33) < 0.7 ? dk : undefined)
        : (lx, ly, lz) => {
          if (Math.abs((ly - 5) - (lx - s * 8.8) * s * 0.45 - 1.2) < 1.1 && Math.abs(lz - 33.3) < 3.4) return lz > 35 ? flat("#ffffff") : dk;
        });
      S.tube([[s * 9, 0, 36.5], [s * 10.5, 6, 37.8], [s * 8.5, 10, 35.5]], 1.6, 1.3, green);
    }
    S.ell(9.6, 12, 27, 1.6, 2.4, 1.4, ramp("#e8805a"));
    S.pop();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return forked_tongue_iso;
},
function(){
const luminol_glow_iso = (() => {
  // ルミノール発光実験　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40.767, OY = 59.186, K = 0.767, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const dark = ramp("#2c2e58", 0.45), rim = ramp("#4a4c84", 0.45), tube = ramp("#a8bce8", 0.45);
  const E = ["#1c3a8a", "#2a68cc", "#38a8f0", "#7ce4ff", "#e6ffff"].map(flat);
  const liquid = ramp("#38a8f0", 0.4), mouth = flat("#7ce4ff");
  function build(f, S) {
    const ph = f / 48 * TAU;
    const top = 22 + Math.sin(ph * 2) * 1.2;
    const glow = (lx, ly, lz, nx, ny, nz) => {
      const u = (lx - ly) * 0.707;
      if (nz > 0.9) return dark;
      if (lz > top) return Math.abs(u + 9 - (lz - top) * 0.35) < 1 ? flat("#8fa0e0") : undefined;
      const dx = u, dy = (lz - 11) * 1.45;
      const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      let v = 0.5 + 0.3 * Math.sin(a * 2 + r * 0.42 - ph * 4) + 0.32 * (1 - r / 24);
      if (lz > top - 1.6) v = 0.95;
      const i = Math.floor((v - 0.05) * 5);
      return E[i < 0 ? 0 : i > 4 ? 4 : i];
    };
    S.cyl(0, 0, 0, 3, 18, 19.5, dark, glow);
    S.cyl(0, 0, 3, 29, 19.5, 7, dark, glow);
    S.cyl(0, 0, 29, 39, 7, 7, dark);
    S.cyl(0, 0, 39, 42, 9, 9, rim, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 && Math.hypot(lx, ly) < 6.5 ? mouth : undefined));
    // 注ぐ試験管
    const a = [3, -3, 49], b = [15, -15, 58];
    const mid = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    S.rod(a, b, 4.4, 4.4, tube, (lx, ly, lz) => (lz > 2 && lz < 13 ? liquid : undefined));
    S.ball(b, 4.4, tube);
    S.rod(mid(-0.04), mid(0.06), 5.4, 5.4, tube);
    S.tube([mid(-0.02), [0.8, -0.8, 46], [0, 0, 42]], 1.4, 1.2, E[3]);
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 4) % 12) / 12;
      S.dot([3 - 3 * u + 1, -3 + 3 * u + 1, 49 - 7 * u * u + 1], "#e6ffff", 99);
    }
    for (let i = 0; i < 9; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const s = i % 2 ? 1 : -1;
      const q = s * (7 + 13 * u + 1.5 * Math.sin(ph * 3 + i));
      const p = [q, -q, 42 + 9 * Math.sin(u * Math.PI) - 18 * u * u - (i % 3) * 2];
      if (i % 3 === 0) S.spark(p, u < 0.6 ? 2 : 1, "#2a68cc", "#e6ffff");
      else S.ball(p, u < 0.7 ? 1.4 : 0.9, E[3]);
    }
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 24) / 24;
      const x = -8 + i * 5 + Math.sin(u * TAU) * 1.5, z = 4 + u * 15;
      const r = 19.5 - (z - 3) * 0.48;
      S.dot([x * 0.707 + r * 0.72, -x * 0.707 + r * 0.72, z], "#e6ffff", 4);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return luminol_glow_iso;
},
function(){
const newton_disc_iso = (() => {
  // ニュートンの色円盤　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 58.615, K = 0.846, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const woodM = ramp("#b76e34"), metal = ramp("#9aa4c2"), gold = ramp("#ffcb3d", 0.45), redK = ramp("#e03a3e");
  const cols = ["#e8283c", "#ff8a1e", "#ffe030", "#38c050", "#20b4d8", "#3858d8", "#9a40c8"];
  const whiten = (c, k) => {
    const n = parseInt(c.slice(1), 16);
    return "#" + [16, 8, 0].map(s => {
      const v = (n >> s) & 255;
      return Math.round(v + (248 - v) * k).toString(16).padStart(2, "0");
    }).join("");
  };
  // 回転の速さ5段階ぶんの色を先に用意する
  const tints = [0, 1, 2, 3, 4].map(b => cols.map(c => flat(whiten(c, b * 0.21))));
  const lights = cols.map(c => flat(whiten(c, 0.45)));
  const whiteR = flat("#dfe4f4");
  const circle = (r, cz) => { const p = []; for (let i = 0; i < 28; i++) p.push([r * Math.cos(i / 28 * TAU), cz + r * Math.sin(i / 28 * TAU)]); return p; };
  function build(f, S) {
    const u = f / 48;
    const speed = (1 - Math.cos(u * TAU)) / 2;
    const ang = TAU * 3 * (u - Math.sin(u * TAU) / TAU) + 0.25;
    const blur = Math.round(sm(speed, 0.25, 0.95) * 4);
    S.box(1, 1, 2, 19, 12, 2.5, woodM);
    S.box(1, 1, 5.3, 16, 9, 1, woodM);
    S.cyl(0, -3, 6, 22, 3, 2.4, metal);
    const cz = 34;
    S.fpr(-4, 0, circle(22.5, cz), metal);
    S.fpr(0, 1, circle(20, cz), whiteR, (lx, ly, lz, nx, ny) => {
      if (ny < 0.9) return metal;
      const dx = lx, dz = lz - cz, r = Math.hypot(dx, dz);
      let a = (Math.atan2(-dz, dx) - ang) / TAU * 7;
      a = ((a % 7) + 7) % 7;
      const i = Math.floor(a);
      if (blur < 2 && a - i < 0.09 * 7 / Math.max(3, r / 3)) return lights[i];
      if (blur >= 2 && (r + 0.5) % 6 < 1) return blur < 4 ? lights[(Math.floor(r / 6) + i) % 7] : whiteR;
      return tints[blur][i];
    });
    S.ell(0, 2, cz, 4.2, 3, 4.2, metal);
    for (let a = 2.1; a <= 3.0; a += 0.05) S.dot([17 * Math.cos(a), 1.2, cz + 17 * Math.sin(a)], "#ffffff", 3);
    // 手回しハンドル
    const h = ang / 3 * 2;
    S.cyl(13, 8, 6, 9, 5.5, 5.5, gold);
    const k = [13 + 5.5 * Math.cos(h), 8 + 5.5 * Math.sin(h), 10];
    S.rod([13, 8, 10], k, 1.3, 1.3, metal);
    S.rod(k, [k[0], k[1], 14], 1.2, 1.2, metal);
    S.ball([k[0], k[1], 15], 2.6, redK);
    if (speed > 0.55) {
      const w = (f % 4) * 0.12;
      for (let a = -0.4; a <= 0.4; a += 0.05) {
        S.dot([26 * Math.cos(a + w), -1, cz + 26 * Math.sin(a + w)], "#8fa0c8", 99);
        S.dot([26 * Math.cos(a + Math.PI + w), -1, cz + 26 * Math.sin(a + Math.PI + w)], "#8fa0c8", 99);
      }
    }
    if (speed > 0.9) S.spark([17, 0, cz + 20], f % 2 + 1, "#ffcb3d", "#fff09a");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return newton_disc_iso;
},
function(){
const capillary_tubes_iso = (() => {
  // 毛細管現象の実験　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38.41, OY = 57.096, K = 0.795, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  const HEX = {};
  function hex(h) { return HEX[h] || (HEX[h] = pack(rgb(h))); }
  const FLAT = {};
  function flat(h) { return FLAT[h] || (FLAT[h] = [hex(h), hex(h), hex(h), hex(h), hex(h)]); }
  function sm(t, a, b) { let u = (t - a) / (b - a); u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = hex("#251728");
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], sparks = [], cur = null, stack = [];
  function world(p) { if (!cur) return p; const q = mv(cur.M, p); return [q[0] + cur.t[0], q[1] + cur.t[1], q[2] + cur.t[2]]; }
  function add(k, o) {
    o.k = k; o.M = cur ? cur.M : null; o.t = cur ? cur.t : null; o.bc = world(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // 凸多角形を1方向に押し出した角柱（ax=押し出す軸 0:x 1:y 2:z）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const n = [0, 0, 0]; n[u] = ey; n[v] = -ex;
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
      for (const h of [lo, hi]) { const w = [0, 0, 0]; w[u] = p[0]; w[v] = p[1]; w[ax] = h; all.push(w); }
    }
    const a = [0, 0, 0]; a[ax] = 1;
    pl.push(a[0], a[1], a[2], hi, -a[0], -a[1], -a[2], -lo);
    const [c, r] = bounds(all);
    add(0, { pl, c, r, mat, pat });
  }
  const S = {
    // 部品をまとめて回す・動かす（pivot を中心に M で回し、T だけ移動）
    push(M, pivot, T) {
      const R = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(R, p);
      const t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(t) } : { M: R, t };
    },
    pop() { cur = stack.pop(); },
    world,
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ円柱・円すい台（模様の lz は a からの距離）
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.05) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      stack.push(cur);
      cur = cur ? { M: mul(cur.M, R), t: world(a) } : { M: R, t: a };
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      cur = stack.pop();
    },
    // 折れ線に沿った管（曲がり角は球でつなぐ）
    tube(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
        S.rod(pts[i], pts[i + 1], a, b, mat, pat);
        S.ball(pts[i + 1], b, mat, pat);
      }
      S.ball(pts[0], r0, mat, pat);
    },
    // 画面に1pxの点と線を置く（立体の奥に隠れる）
    dot(p, c, bias) { const w = world(p); marks.push([w[0], w[1], w[2], hex(c), bias === undefined ? 1.6 : bias]); },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * K * 1.5));
      for (let i = 0; i <= n; i++) S.dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], c, bias);
    },
    spark(p, r, c1, c2) { if (r >= 0) { const w = world(p); sparks.push([Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), r, hex(c2 || "#ffffff"), hex(c1)]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-6) {
        if (C > 0) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        } else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function render(t) {
    prims = []; marks = []; sparks = []; cur = null; stack = [];
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n];
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = n + 1;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 外周の輪郭と、手前の部品の縁の濃い線
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
          continue;
        }
        const d = dep[i] + 6 / K;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (const m of marks) {
      const x = Math.floor(OX + K * (m[0] - m[1])), y = Math.floor(OY + K * ((m[0] + m[1]) * 0.5 - m[2]));
      if (inside(x, y) && m[0] + m[1] + m[2] + m[4] >= dep[y * size + x]) px[y * size + x] = m[3];
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (inside(x, y)) px[y * size + x] = Math.abs(k) === r && r > 0 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const glass = ramp("#a8c8ec", 0.45), lip = ramp("#d4e8fc", 0.4), liq = ramp("#ee4c9c", 0.5), liqHi = ramp("#ff8cc4", 0.35);
  const hole = flat("#6e90c0"), white = flat("#ffffff"), men = flat("#ffd0e8"), clear = ramp("#d4e8fc", 0.35);
  const tubes = [[-17, 6.6, 9], [-2, 4.8, 20], [10.5, 3.6, 31], [21, 2.6, 42]];
  function build(f, S) {
    const ph = f / 48 * TAU;
    S.box(2, 0, 2.5, 28, 11, 2.5, glass, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.9) {
        if (Math.abs(lx - 2) > 25.5 || Math.abs(ly) > 8.5) return lip;
        for (const [x, r] of tubes) {
          const d = Math.hypot(lx - x, ly);
          if (Math.abs(d - r - 2 - (f % 12 > 5 ? 0.7 : 0)) < 0.7) return liqHi;
        }
        const sx = -23 + (f % 48);
        if (Math.abs(lx - sx) < 1.5 && ly > 5) return men;
        return liq;
      }
      if (lz > 1.5 && lz < 4) return liq;
    });
    tubes.forEach(([x, r, top], i) => {
      const lv = 4 + top + 1.6 * Math.sin(ph * 2 + i * 1.4);
      S.cyl(x, 0, 4, 50, r, r, clear, (lx, ly, lz, nx, ny, nz) => {
        const u = (lx - x - ly) / (r * 1.414);
        if (nz > 0.9) return Math.hypot(lx - x, ly) < r - 1.1 ? hole : lip;
        const m = lv + u * u * (r > 4 ? 1.6 : 2.4);
        if (lz < m) return lz > m - 1.2 ? men : u < -0.55 ? liqHi : liq;
        if (u > -0.62 && u < -0.36) return white;
        if (Math.abs(u) > 0.86) return glass;
      });
      const gz = 5 + ((f + i * 12) % 24) / 24 * (lv - 6);
      S.dot([x + r * 0.72, r * 0.72, gz], "#ffd0e8", 3);
      S.dot([x + r * 0.72, r * 0.72, gz - 1], "#ff8cc4", 3);
      const k = (f + i * 12) % 48;
      S.spark([x - r * 0.3, r, lv + 1], k < 4 ? 2 : k < 8 ? 1 : -1, "#ff8cc4");
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return capillary_tubes_iso;
}
]);
