window.pixelBatch("5221-iso",[
function(){
const step_stool_iso = (() => {
  // 折りたたみ踏み台　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.63, OY = 57.519, K = 0.815, TAU = Math.PI * 2;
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

  const redM = ramp("#e03a36", 0.55), redD = ramp("#a81c2c", 0.55), tread = ramp("#c8cee0", 0.45), lit = ramp("#ffc83a", 0.35);
  const foot = ramp("#504a68"), groove = ramp("#8f96b0"), bolt = ramp("#b4bed6");
  function build(f, S) {
    const t = (f + 4) % 48;
    const o = t < 28 ? 1 : t < 34 ? 1 - sm(t, 27, 34) : t < 38 ? 0 : sm(t, 37, 43);
    const li = f < 8 ? 0 : f < 16 ? 1 : f < 22 ? 2 : -1;
    const topZ = 44 + (1 - o) * 3;
    const front = 4 + 18 * o, back = -4 - 14 * o;
    const legAt = (y1, h) => [y1 + (-3 - y1) * 0, h];
    const yOn = (end, z) => end + (0 - end) * (z / topZ);
    for (const x of [-12, 12]) {
      S.rod([x, -2, topZ], [x, back, 2], 2.3, 2.3, redD);
      S.rod([x, 2, topZ], [x, front, 2], 2.6, 2.6, redM);
      S.ell(x, front, 1.5, 3.2, 3.6, 1.8, foot);
      S.ell(x, back, 1.5, 3.2, 3.6, 1.8, foot);
      S.rod([x, yOn(front, 24), 24], [x, yOn(back, 24), 24], 1.2, 1.2, redD);
      S.ball([x * 1.18, 0, topZ - 5], 1.8, bolt);
    }
    S.rod([-12, yOn(back, 18), 18], [12, yOn(back, 18), 18], 1.6, 1.6, redD);
    // 踏み板（手前の脚に取り付き、畳むと立ち上がる）
    [[14, 0], [28, 1]].forEach(([z, n]) => {
      const y = yOn(front, z);
      const m = li === n ? lit : tread;
      S.push(Rx((1 - o) * 1.3), [0, y - 2, z]);
      S.box(0, y + 1.5, z, 13.5, 6, 1.7, redM, (lx, ly, lz, nx, ny, nz) => {
        if (nz > 0.9) {
          if (Math.abs(lx) > 12 || Math.abs(ly - y - 1.5) > 4.8) return redM;
          return ((lx + 40) % 4) < 1 ? groove : m;
        }
      });
      S.pop();
      if (li === n) {
        S.spark([16, y + 6, z + 5], 1 + (f % 4 < 2 ? 1 : 0), "#ffb830", "#fffbd0");
        S.spark([-15, y + 8, z + 2], 1, "#ffb830", "#fffbd0");
      }
    });
    // 天板
    S.box(0, 0, topZ + 1.5, 14.5, 8, 2.4, redM, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.9) {
        if (Math.abs(lx) > 12 || Math.abs(ly) > 5.6) return redM;
        return li === 2 ? lit : tread;
      }
    });
    if (li === 2) { S.spark([-18, 2, topZ + 5], 2, "#ffb830", "#fffbd0"); S.spark([17, -4, topZ + 7], 2, "#ffb830", "#fffbd0"); }
    if (t >= 42 || t < 2) {
      const k = t >= 42 ? t - 42 : t + 6;
      for (const s of [-1, 1]) {
        const y = s > 0 ? front + 5 + k * 0.6 : back - 5 - k * 0.6;
        for (const x of [-9, 0, 9]) S.line([x, y, 1], [x, y + s * 2.5, 4], "#8fa0c8", 99);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return step_stool_iso;
},
function(){
const technical_pen_iso = (() => {
  // 製図用の極細ペン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 37.462, OY = 52.058, K = 0.635, TAU = Math.PI * 2;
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

  const paper = ramp("#f4f2ec", 0.3), fold = ramp("#b7b9d2", 0.4), black = ramp("#34344e", 0.6), metal = ramp("#b4bed6", 0.5);
  const gold = ramp("#ffcb3d", 0.4), redB = ramp("#f2554a"), shineC = flat("#b8b8e0");
  function build(f, S) {
    const t = (f + 30) % 48;
    const prog = Math.min(1, t / 40);
    S.vpr(0, 3, [[-24, -24], [24, -24], [24, 15], [15, 24], [-24, 24]], paper);
    S.vpr(3, 4, [[24, 15], [15, 24], [15, 15]], fold);
    const spiral = u => {
      const a = u * TAU * 2.6, r = 1.2 + 17 * u;
      return [-2 + r * Math.cos(a), 1 + r * Math.sin(a), 3.2];
    };
    const fade = sm(t, 44, 48);
    let prev = spiral(0);
    for (let i = 1; i <= 90; i++) {
      const u = prog * i / 90, p = spiral(u);
      if (i / 90 >= fade) {
        S.line(prev, p, "#1a1440");
        S.line([prev[0] + 0.8, prev[1] + 0.8, prev[2]], [p[0] + 0.8, p[1] + 0.8, p[2]], "#35287a");
      }
      prev = p;
    }
    const lift = sm(t, 40, 44) - sm(t, 45, 48);
    const end = spiral(prog), start = spiral(0);
    const back = sm(t, 41, 48);
    const x = end[0] + (start[0] - end[0]) * back, y = end[1] + (start[1] - end[1]) * back;
    const at = d => [x + d * 0.28, y - d * 0.6, 3.5 + lift * 3 + d * 0.75];
    S.rod(at(0), at(6), 0.7, 0.7, metal);
    S.rod(at(6), at(11), 1.8, 3.2, metal);
    S.rod(at(11), at(15), 3.6, 3.6, metal);
    S.rod(at(15), at(36), 4.4, 4.4, black);
    S.rod(at(19), at(23), 4.8, 4.8, gold);
    S.rod(at(26), at(28), 4.8, 4.8, redB);
    S.rod(at(36), at(40), 3.4, 3.4, metal);
    S.ball(at(40), 3.4, metal);
    for (let d = 29; d <= 34; d++) { const q = at(d); S.dot([q[0] + 0.5, q[1] + 3.2, q[2] + 2.6], "#b8b8e0", 6); }
    S.spark([at(30)[0] - 7, at(30)[1], at(30)[2] + 4], f % 24 < 8 ? [1, 2, 2, 1][(f % 8) >> 1] : -1, "#72b4f5");
    if (t < 40) { S.dot([x + 2.5, y + 2, 3.5], "#4a3c90", 6); if (f % 4 < 2) S.dot([x + 3.5, y + 0.5, 4], "#4a3c90", 6); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return technical_pen_iso;
},
function(){
const watoji_book_iso = (() => {
  // 和綴じの帳面　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 50.267, K = 0.733, TAU = Math.PI * 2;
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

  const navy = ramp("#1e2e78", 0.55), dots = ramp("#38509c", 0.5), pages = ramp("#f2e6c8", 0.35), lineP = ramp("#d8c8a4", 0.35);
  const white = ramp("#fffaea", 0.25), red = flat("#c02a38"), seal = flat("#e8b0a8"), thread = ramp("#f2e2c0", 0.3);
  const hole = flat("#10163a"), ink = flat("#8a7a9a"), leafM = ramp("#f6ecd2", 0.3);
  function build(f, S) {
    const tight = f < 20 ? sm(f, 3, 8) - sm(f, 12, 18) : 0;
        // 裏表紙・本文・表紙
    S.box(0, 0, 1.2, 19, 26, 1.2, navy);
    S.box(-0.6, 0, 6, 18.2, 25.4, 3.6, pages, (lx, ly, lz) => (((lz * 1.4) % 2) < 0.8 ? lineP : undefined));
    const cover = (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.9) return;
      // 題簽
      const u = lx + 9, v = ly + 6;
      if (Math.abs(u) < 5 && Math.abs(v) < 15) {
        if (Math.abs(u) > 3.8 || Math.abs(v) > 13.8) return hole;
        if (Math.abs(Math.abs(u) - 2.4) < 0.6 && Math.abs(v) < 12 || Math.abs(Math.abs(v) - 11.5) < 0.6 && Math.abs(u) < 2.6) return red;
        if (Math.hypot(u, v - 4) < 1.8) return seal;
        return white;
      }
      if ((Math.floor(lx) * 3 + Math.floor(ly) * 5 + 200) % 17 === 0) return dots;
    };
    S.box(0, 0, 10.8, 19, 26, 1.2, navy, cover);
    // 綴じ糸（右の背）
    const xs = 13 - tight * 1.8;
    const tc = tight > 0.6 ? "#ffffff" : "#f2e2c0";
    const T = (a, b) => {
      S.line(a, b, tc, 3);
      S.line([a[0], a[1] + 0.9, a[2]], [b[0], b[1] + 0.9, b[2]], tc, 3);
    };
    T([xs, -26, 12.4], [xs, 26, 12.4]);
    for (const y of [-19, -7, 7, 19]) {
      T([xs, y, 12.4], [19.3, y, 12.4]);
      T([19.3, y, 12.4], [19.3, y, 0.5]);
      S.ball([xs, y, 12.8], 1.2, hole);
    }
    if (tight > 0.8) {
      S.spark([8, -7, 16], 2, "#ffcb3d", "#fffbd0");
      S.spark([22, 10, 13], 2, "#ffcb3d", "#fffbd0");
    }
    const sw = Math.sin(f / 48 * TAU * 2) * 2;
    S.tube([[13, 26, 12], [16 + sw * 0.5, 30, 7], [15 + sw, 33, 1]], 0.7, 0.7, thread);
    // ぱらぱらめくれる頁
    if (f >= 20 && f < 46) {
      for (let k = 2; k >= 0; k--) {
        const u = (f - 20 - k * 4) / 16;
        if (u <= 0 || u >= 1) continue;
        S.push(Ry(u * Math.PI * 0.5), [12, 0, 13 + k * 0.2]);
        S.box(-3, 0, 13.4 + k * 0.2, 15, 25, 0.5, leafM, (lx, ly, lz, nx, ny, nz) => {
          if (nz < 0.9 && nz > -0.9) return lineP;
          if (lx < -16 || lx > 10 || Math.abs(ly) > 23.6) return lineP;
          if (Math.abs(ly) < 19 && ((lx + 40) % 5) < 1 && lx < 8 && lx > -14) return ink;
        });
        S.pop();
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return watoji_book_iso;
},
function(){
const wax_tablet_iso = (() => {
  // 蝋板と尖筆　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.692, OY = 41.85, K = 0.617, TAU = Math.PI * 2;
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

  const wood = ramp("#dc9a4e", 0.5), woodD = ramp("#b76e34"), wax = ramp("#2e2a3c", 0.4), waxD = flat("#14121e"), waxL = flat("#4a4458");
  const leather = ramp("#8a3a28"), metal = ramp("#b4bed6", 0.5), old = flat("#b0a080"), S1 = flat("#f4e4b0"), groove = flat("#5a5470"), white = flat("#ffffff");
  const rows = [-11, -4, 3, 10];
  const wav = (x, seed) => Math.sin((Math.floor(x) + seed) * 1.7) * 1.1;
  const gap = (x, seed) => (Math.floor(x) + seed + 70) % 7 === 5;
  function build(f, S) {
    const t = (f + 16) % 48;
    const written = Math.min(4, t / 7);
    const wipe = sm(t, 32, 45);
    const edge = -15 + 31 * wipe;
    for (const s of [-1, 1]) {
      const cx = s * 17;
      S.box(cx, 0, 3, 15, 21, 3, wood, (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.9) return lz < 2 ? woodD : undefined;
        const u = lx - cx;
        if (Math.abs(u) > 11.5 || Math.abs(ly) > 17) return (ly + 40 + u) % 11 < 1 ? woodD : undefined;
        if (u < -10.3 || ly < -15.8) return waxD;
        if (u > 10.3 || ly > 15.8) return waxL;
        const x = u + 9;
        if (s < 0) {
          for (let i = 0; i < 5; i++) {
            const y = -12 + i * 6, seed = i * 3;
            if (x >= 0 && x <= (i === 4 ? 11 : 18) && !gap(x, seed) && Math.abs(ly - y - wav(x, seed)) < 0.95) return old;
          }
        } else {
          for (let i = 0; i < 4; i++) {
            const q = Math.max(0, Math.min(1, written - i)), seed = i * 5 + 1;
            if (q <= 0 || (rows[i] < edge - 1 && t >= 32)) continue;
            if (x >= 0 && x <= q * 17 && !gap(x, seed) && Math.abs(ly - rows[i] - wav(x, seed)) < 0.95) return S1;
          }
          if (t >= 32 && t < 45 && Math.abs(ly - edge + 4) < 0.8 && Math.floor(x) % 3 === 0) return groove;
        }
        return wax;
      });
    }
    // 革ひもの蝶番
    for (const y of [-12, 12]) S.box(0, y, 6.4, 5, 2.6, 1, leather);
    let tx, ty, flatEnd = false;
    if (t < 28) {
      const i = Math.min(3, Math.floor(t / 7));
      const q = (t % 7) / 7;
      tx = 8 + q * 17; ty = rows[i] + wav(q * 17, i * 5 + 1);
    } else if (t < 32) {
      tx = 25 - (t - 28) * 2.5; ty = 10 - (t - 28) * 5;
    } else if (t < 45) {
      tx = 17 + Math.round(Math.sin(t * TAU / 4) * 4); ty = edge; flatEnd = true;
    } else {
      tx = 16 - (t - 45) * 2.5; ty = -10 + (t - 45) * 6;
    }
    const at = d => [tx + d * 0.45, ty - d * 0.3, 6.5 + d * 0.84];
    if (flatEnd) {
      S.box(tx, ty, 7.6, 5, 2, 1.4, metal);
      S.rod(at(2), at(18), 1.5, 1.5, metal);
      S.ball(at(20), 2.4, metal);
    } else {
      S.rod(at(0), at(6), 0.4, 1.6, metal);
      S.rod(at(6), at(20), 1.6, 1.6, metal);
      S.rod(at(20), at(23), 3, 2.4, metal);
      for (let d = 9; d <= 16; d++) { const q = at(d); S.dot([q[0] - 0.6, q[1] + 1.2, q[2] + 1], "#ffffff", 4); }
      if (t < 28 && f % 4 < 2) { S.spark([tx - 2, ty - 1, 7], 0, "#fff0c0"); S.spark([tx + 2, ty + 2, 7], 0, "#fff0c0"); }
    }
    if (t >= 45) S.spark([29, -18, 10], t - 45 < 2 ? 1 : 2, "#ffcb3d", "#fffbd0");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wax_tablet_iso;
},
function(){
const library_card_stamp_iso = (() => {
  // 図書の貸出票と日付印　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 46.658, K = 0.579, TAU = Math.PI * 2;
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

  const green = ramp("#2e8264", 0.5), page = ramp("#dccca4", 0.4), pageD = ramp("#b8a680", 0.4), card = ramp("#fff8e0", 0.25);
  const pocket = ramp("#c4904e", 0.45), pocketL = ramp("#dcae70", 0.4), stitch = flat("#8a5a30");
  const wood = ramp("#b76e34"), redP = ramp("#c02a38"), RED = flat("#d8283c"), redLine = flat("#d85060"), blueLine = flat("#8ab0d8"), hole = flat("#6a6480");
  function build(f, S) {
    S.box(0, 0, 1.5, 27, 30, 1.5, green);
    S.box(0, 0, 3.6, 24, 27, 0.8, page, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.9 && lx < -19 && lx > -23 && ((ly + 40) % 6) < 1) return pageD;
    });
    const down = sm(f, 30, 38) - sm(f, 39, 46);
    const top = -23 + 24 * down;
    const fresh = f >= 14 && f < 39;
    S.box(0, (top + 22) / 2, 5, 16, (22 - top) / 2, 0.7, card, (u, y, z, nx, ny, nz) => {
      if (nz < 0.9) return;
      const v = y - top;
      const mark = (cx, cy, thick) => {
        const x = u - cx, w = v - cy, r = Math.hypot(x, w);
        return Math.abs(r - 5.2) < thick || (r < 5 && (Math.abs(w + 1.8) < 0.7 || Math.abs(w - 1.8) < 0.7)) || (Math.abs(x) < 0.8 && Math.abs(w) < 0.8);
      };
      if (mark(-9, 16, 0.8) && !(y > 1 && down > 0.5)) return RED;
      if (fresh && mark(8, 16, 1.1) && !(y > 1 && down > 0.5)) return RED;
      if (v > 2 && v < 5 && Math.abs(u) < 10 && ((u + 40) % 3.4) < 2) return hole;
      if (Math.abs(v - 7) < 0.7) return redLine;
      if (v > 9 && ((v - 13) % 7 + 7) % 7 < 0.9) return blueLine;
      if (v > 8 && Math.abs(Math.abs(u) - 1) < 0.5) return blueLine;
    });
    // ポケット（手前）
    const flap = (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.9) {
        if (Math.abs(ly - 21) < 0.6 && Math.floor(lx + 40) % 4 < 2) return stitch;
        if (ly < 7) return pocketL;
      }
    };
    S.vpr(5.8, 7.6, [[-20, 4], [-12, 4], [-7, 11], [-7, 25], [-20, 25]], pocket, flap);
    S.vpr(5.8, 7.6, [[-7, 11], [7, 11], [7, 25], [-7, 25]], pocket, flap);
    S.vpr(5.8, 7.6, [[12, 4], [20, 4], [20, 25], [7, 25], [7, 11]], pocket, flap);
    // 日付印
    const press = sm(f, 6, 12) - sm(f, 18, 25);
    const hover = Math.sin(f / 48 * TAU * 3) * 1.5 * (1 - press);
    const away = sm(f, 24, 31) - sm(f, 43, 48);
    const x = 8 + 12 * away + 2 * (1 - press) * (1 - away);
    const y = -7 - 9 * away;
    const z = 6 + (1 - press) * 18 + hover + away * 3;
    S.box(x, y, z + 1.4, 7, 6, 1.4, redP);
    S.box(x, y, z + 5.5, 7.5, 6.5, 2.8, wood);
    S.cyl(x, y, z + 8, z + 15, 2.6, 2.4, wood);
    S.ball([x, y, z + 18], 5.2, wood);
    S.dot([x - 1, y + 2, z + 22], "#fff0d0", 6);
    if (f >= 12 && f < 17) {
      const k = f - 12;
      for (const s of [-1, 1]) {
        for (let j = -1; j <= 1; j++) S.line([x + s * (10 + k), y - s * (10 + k) + j * 3, 8], [x + s * (13 + k), y - s * (13 + k) + j * 5, 8 + 2], "#ff8a1e", 99);
      }
    }
    if (f >= 20 && f < 28) S.spark([15, top + 8, 8], Math.min(2, (f - 20) >> 1, (27 - f) >> 1), "#ffcb3d", "#fffbd0");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return library_card_stamp_iso;
},
function(){
const rain_gauge_iso = (() => {
  // 雨量観測の転倒ます　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 59;
  const stone = ramp("#858398"), white = ramp("#dfe2ec", 0.5), metal = ramp("#b4b5c6"), inner = ramp("#3a3648", 0.4);
  const brass = ramp("#ffcb3d"), water = flat("#66bdea"), dk = ramp("#5b576b");
  const cW = ink("#bfeaff"), cD = ink("#66bdea"), cC = ink("#2f83c6");
  // 手前を切り欠いた円筒の背中側
  function backShell() {
    const R = 14, cut = -6, a0 = Math.PI * 1.25 - Math.acos(-cut / (R * 1.4143)), a1 = Math.PI * 2.5 - a0, pts = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; pts.push([R * Math.cos(a), R * Math.sin(a)]); }
    return pts;
  }
  function still(S) {
    S.cyl(0, 0, 0, 3, 18, 17, stone);
    S.cyl(0, 0, 3, 9, 14, 14, white);
    const pts = backShell();
    prism(pts.map(p => [p[0], p[1], 9]), pts.map(p => [p[0], p[1], 34]), white, (x, y) => (x + y > -6.4 ? (Math.abs(x - y) < 16 ? inner : metal) : white));
    S.cyl(0, 0, 34, 40, 14, 14, white, (x, y, z) => (z < 35.2 ? metal : white));
    // 受水口
    S.cyl(0, 0, 40, 43, 14.6, 16, metal, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return metal;
      const r = Math.hypot(x, y);
      return r > 13.5 ? white : r > 4 ? (r > 9 ? dk : inner) : metal;
    });
    S.box(-1, 2, -1, 2, 30, 34, metal);
    // 軸の支え
    S.box(1, 4, 1, 4, 9, 18, dk);
    for (const s of [-1, 1]) S.cyl(s * 12, -s * 5 + 3, 3, 5, 1.6, 1.6, dk);
  }
  function move(t, S) {
    const half = Math.floor(t / 24), k = t % 24, sign = half ? -1 : 1;
    // 傾いて流した直後に反対側へ
    const th = sign * 0.3 * (k < 19 ? 1 : Math.max(-1, 1 - (k - 18) * 0.4));
    S.turn(Ry(-th), [2.5, 2.5, 19]);
    S.ell(2.5, 6, 19, 2, 1.2, 2, metal);
    for (const s of [-1, 1]) {
      const x = 2.5 + s * 11;
      S.spr(Math.min(2.5 + s * 0.6, x), Math.max(2.5 + s * 0.6, x), [[-2, 20], [7, 20], [6, 19], [-1, 19]], brass);
      S.fpr(-2, 7, [[2.5 + s * 0.6, 19], [x, 24], [x + s * 0.4, 25], [2.5 + s * 0.6, 20]], brass);
      S.fpr(-2.6, -1.4, [[2.5 + s * 0.6, 19], [x, 24], [2.5 + s * 0.6, 24]], brass);
      S.fpr(6.4, 7.6, [[2.5 + s * 0.6, 19], [x, 24], [2.5 + s * 0.6, 21]], brass);
    }
    S.fpr(-2, 7, [[1.9, 19], [3.1, 19], [3.1, 27], [1.9, 27]], brass);
    // たまっていく水（左右交互）
    if (k < 19) {
      const lv = 1.2 + Math.floor(k / 3) * 0.55, s = half ? -1 : 1;
      const x0 = 2.5 + s * 0.8, x1 = 2.5 + s * (3.5 + lv * 1.3);
      S.fpr(-1.4, 6.4, [[x0, 20], [x1, 19 + lv * 0.9], [x1, 20 + lv], [x0, 20 + lv]], water);
    }
    S.end();
    if (k < 19) {
      const s = half ? -1 : 1;
      for (let i = 0; i < 2; i++) {
        const z = 31 - ((t + i * 2) % 4) * 1.6;
        S.dot(2.5 + s * 2.4, 3, z, cW, 6); S.dot(2.5 + s * 2.4, 3, z - 1, cD, 6);
      }
    }
    // 流れ出る水
    if (k >= 20 || (k < 5 && t >= 1)) {
      const s = k >= 20 ? (half ? -1 : 1) : (half ? 1 : -1);
      for (let i = 0; i < 12; i++) {
        const u = i / 11, x = 2.5 + s * (10 + u * 3), z = 20 - u * u * 15;
        S.dot(x, 4, z, (i + t) % 3 ? cD : cW, 6); S.dot(x, 5, z - 0.6, (i + t) % 3 === 1 ? cW : cC, 6);
        S.dot(x + s, 3, z, cC, 6);
      }
      for (let i = -2; i <= 2; i++) S.dot(2.5 + s * 12 + i * 1.5, 5 - i, 5 + ((t + i * 2) % 3), cW, 6);
    }
    // 空からの雨
    for (let i = 0; i < 8; i++) {
      const x = [-9, -3, 5, 9, -6, 2, -18, 17][i], y = [3, -8, -5, 4, 9, 7, 8, -12][i];
      const z = 53 - ((i * 7 + t) % 12) * (i > 5 ? 4 : 1.1) - (i % 3);
      S.dot(x, y, z, cD, 2); S.dot(x, y, z - 1, cC, 2); S.dot(x, y, z + 1, cW, 2);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return rain_gauge_iso;
},
function(){
const snowmelt_nozzle_iso = (() => {
  // 道路の融雪ノズル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 45;
  const asphalt = ramp("#5b576b"), wet = ramp("#3a3648", 0.4), snow = ramp("#e8eef8", 0.4), slush = ramp("#b4b5c6"), earth = ramp("#73402a");
  const brass = ramp("#ffcb3d"), paint = ramp("#fff09a"), hole = flat("#4a2418");
  const cE = ink("#bfeaff"), cD = ink("#66bdea"), cC = ink("#2f83c6"), cW = ink("#ffffff");
  function still(S) {
    S.box(-18, 18, -17, 17, 0, 4, earth, (x, y, z) => (z > 2.6 ? asphalt : (Math.floor(x * 0.7) + Math.floor(y * 0.7) + Math.floor(z)) % 7 === 0 ? slush : earth));
  }
  function move(t, S) {
    const ph = t / N * TAU, melt = 0.5 - 0.5 * Math.cos(ph);
    S.box(-18, 18, -17, 17, 4, 5.2, snow, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return snow;
      const d = Math.abs(y), clear = 4.5 + melt * 6 + Math.sin(x * 0.6) * 1.4 + Math.sin(x * 1.7 + y * 0.4) * 0.7;
      if (d < clear - 1) return mod(Math.floor(x) * 7 + Math.floor(y) * 13, 19) === 0 ? asphalt : wet;
      if (d < clear + 0.5) return asphalt;
      if (d < clear + 2) return slush;
      return snow;
    });
    // 路肩の雪山
    for (const [x, y, rx, rz] of [[-13, -14, 6, 5], [-3, -15, 7, 6], [8, -15, 5, 4], [15, -13, 4, 4], [-14, 14, 5, 4], [-4, 15, 6, 3.6], [7, 15, 6, 4], [15, 14, 3.5, 3]]) {
      S.ell(x, y, 5, rx, 3.6, rz, snow);
    }
    // ノズル
    for (const nx of [-12, 0, 12]) {
      S.cyl(nx, 0, 5, 6, 3.6, 3.6, asphalt);
      S.cyl(nx, 0, 6, 8, 2.8, 2.2, brass);
      S.ell(nx, 0, 8, 1.6, 1.6, 1, paint);
      S.dot(nx, 0, 9.4, ink("#4a2418"), 2);
    }
    // 扇形の噴水
    let n = 0;
    for (const x of [-12, 0, 12]) {
      for (const side of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const spread = (j - 1) * 0.42, far = j === 1 ? 14 : 11, top = j === 1 ? 10 : 8;
          for (let i = 2; i <= 30; i++) {
            const u = i / 30, flow = mod(i - t * 2 + j * 5 + n * 3, 12);
            if (flow > 7) continue;
            const wx = x + spread * u * far, wy = side * u * far, z = 8 + top * 4 * u * (1 - u) - u * 2.4;
            S.dot(wx, wy, z, flow < 2 ? cE : cD, 3); S.dot(wx, wy, z - 1, flow < 2 ? cD : cC, 3);
          }
          if (mod(t + j * 2 + n, 4) < 2) { S.dot(x + spread * far, side * (far + 1.5), 6.5, cD, 3); S.dot(x + spread * far + 1, side * (far - 1), 6, cE, 3); }
        }
        n++;
      }
    }
    // 舞う雪
    for (let i = 0; i < 12; i++) {
      const x = -16 + (i * 23) % 33 + Math.sin(ph + i), y = -14 + (i * 11) % 29;
      const z = 34 - ((i * 7 + t) % 24);
      S.dot(x, y, z, i % 3 ? cW : cE, 2);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return snowmelt_nozzle_iso;
},
function(){
const fish_ladder_iso = (() => {
  // 川の魚道　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 37, OY = 50;
  const conc = ramp("#858398"), lip = ramp("#b4b5c6"), dark = ramp("#5b576b");
  const blue = ramp("#2f83c6"), light = ramp("#66bdea"), foam = flat("#bfeaff"), white = flat("#ffffff"), deep = ramp("#24508f");
  const silver = ramp("#dfe2ec", 0.5), belly = ramp("#ffffff", 0.35), back = ramp("#5f9ccc"), eye = flat("#251728");
  const cE = ink("#bfeaff"), cW = ink("#ffffff");
  const tops = [7, 13, 19, 25], xs = [13, 4, -5, -14];
  function still(S) {
    const speck = (x, y, z) => (mod(Math.floor(x) * 3 + Math.floor(y) * 5 + Math.floor(z) * 7, 17) === 0 ? dark : conc);
    for (let i = 0; i < 4; i++) {
      const x0 = xs[i] - 4, x1 = xs[i] + 5, h = tops[i];
      S.box(x0, x1, -9, 9, 0, h - 1.5, conc, speck);
      // 奥の側壁と手前の縁石
      S.box(x0, x1, -13, -9, 0, h + 5, conc, speck);
      S.box(x0, x1, -13.4, -8.8, h + 5, h + 6.6, lip);
      S.box(x0, x1, 9, 11.5, 0, h + 0.6, conc, speck);
      S.box(x0, x1, 8.8, 11.8, h + 0.6, h + 1.8, lip);
    }
  }
  function move(t, S) {
    for (let i = 0; i < 4; i++) {
      const x0 = xs[i] - 4, x1 = xs[i] + 5, h = tops[i];
      S.box(x0, x1, -9, 9, h - 1.5, h, blue, (x, y) => {
        const v = mod(Math.floor(x + y * 0.5 - t / 2), 7);
        return x > x1 - 1.6 ? foam : v < 1 ? light : blue;
      });
      // 落水
      const low = i ? tops[i - 1] : 3;
      S.box(x1, x1 + 1.4, -6, 6, low - 1, h - 0.4, light, (x, y, z) => {
        const v = mod(Math.floor(z + t + Math.floor(y + 20) * 3), 6);
        return v < 2 ? white : v < 4 ? foam : light;
      });
      for (let k = 0; k < 5; k++) {
        const a = (t + k * 3 + i) % 6;
        S.dot(x1 + 2, -5 + k * 2.6, low + (a < 3 ? a : 6 - a), k % 2 ? cW : cE, 4);
      }
    }
    // 下の水面
    S.box(18, 23, -13, 11.5, 0, 3, deep, (x, y, z, nx, ny, nz) => (mod(Math.floor(y - x - t / 2), 9) < 2 ? light : nz > 0.5 ? blue : deep));
    // 跳ねる銀の魚（1段ずつ順番に）
    const start = [[20, 3], [12, tops[0]], [3, tops[1]], [-6, tops[2]], [-13, tops[3]]];
    for (let j = 0; j < 3; j++) {
      const k = mod(t - j * 16, 48);
      if (k >= 16) continue;
      const a = start[j + 1], b = start[j + 2];
      const u = (k + 0.5) / 16;
      const pos = (v) => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + 38 * v * (1 - v) + 1];
      const p = pos(u), q = pos(u + 0.02);
      S.pop(true);
      S.at(Ry(Math.atan2(q[1] - p[1], p[0] - q[0])), [p[0], 3, p[1]]);
      S.ell(0, 0, 0, 7.4, 2.4, 3, silver, (x, y, z) => (z > 1.2 ? back : z < -1.2 ? belly : mod(Math.floor(x + z), 3) === 0 ? belly : silver));
      S.fpr(-0.7, 0.7, [[6, 0.6], [11.5, 4.4], [9.4, 0], [11.5, -4.4], [6, -0.6]].slice(0, 3), dark);
      S.fpr(-0.7, 0.7, [[6, -0.6], [9.4, 0], [11.5, -4.4]], dark);
      S.fpr(-0.5, 0.5, [[-1, 2.8], [2, 4.6], [2.6, 2.6]], back);
      S.ell(-4, 2.3, 0.8, 1, 1, 1, eye);
      S.end();
      S.pop(false);
      // 水しぶき
      if (k < 5) for (let n = -2; n <= 2; n++) S.dot(a[0], n * 2.6 + 2, a[1] + 1 + k - Math.abs(n), cE, 6);
      if (k > 11) for (let n = -2; n <= 2; n++) S.dot(b[0], n * 2.6 + 2, b[1] + 2 + (15 - k) - Math.abs(n), cW, 6);
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return fish_ladder_iso;
},
function(){
const garbage_net_iso = (() => {
  // ごみ集積所の防鳥ネット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 36, OY = 50;
  const pave = ramp("#858398"), line2 = ramp("#b4b5c6"), bagC = ramp("#dfe2ec", 0.46), knot = ramp("#b4b5c6");
  const net = ramp("#2f83c6"), netD = ramp("#24508f"), weight = ramp("#5b576b");
  const crow = ramp("#2b2540", 0.4), wingC = ramp("#1f1a30", 0.4), sheen = ramp("#35457e", 0.4), beak = ramp("#858398"), leg = ramp("#cf8d1e"), white = flat("#ffffff"), black = flat("#251728");
  const cG = ink("#3f3a55"), cH = ink("#24508f");
  function still(S) {
    S.cyl(0, 0, 0, 2, 20, 19, pave, (x, y, z, nx, ny, nz) => (nz > 0.5 && (mod(Math.floor(x), 9) === 0 || mod(Math.floor(y), 9) === 0) ? line2 : pave));
  }
  function move(t, S) {
    const hitting = t >= 14 && t < 20;
    const bulge = hitting ? [3, 4, 3, 2, 1, 1][t - 14] : 0;
    const bag = (x, y, z, rx, ry, rz) => {
      S.ell(x, y, z, rx, ry, rz, bagC);
      S.cyl(x, y, z + rz - 1, z + rz + 2.4, 1.4, 2.8, knot);
    };
    bag(-10, -6, 10, 7.5, 7.5, 8);
    bag(-3, -9, 9, 6.5, 6.5, 7);
    bag(-11, 4, 9, 6.5, 6.5, 7);
    bag(-1 - bulge * 0.5, 0, 9, 7.5, 7.5, 7.5);
    // 青い網（隙間から袋が見える）
    S.ell(-6, -3, 1, 15 - bulge * 0.3, 15, 22, net, (x, y, z) => {
      if (z < 1.4) return null;
      if (z < 2.8) return netD;
      const a = mod(x * 0.9 + z * 0.75 + y * 0.2, 6), b = mod(y * 0.9 - z * 0.75 - x * 0.2, 6);
      if (a < 1 && b < 1) return net;
      return a < 1 || b < 1 ? (z > 17 ? net : netD) : null;
    });
    for (const [x, y] of [[11, -4], [8, 8], [-2, 14], [-15, 11], [-18, -2]]) S.ell(x, y, 3, 2.4, 2.4, 1.8, weight);
    // 烏
    let dx = 0, dz = 0, lean = 0, flap = 0;
    if (t < 10) dx = 3;
    else if (t < 14) { dx = 3 - (t - 9); lean = t - 9; }
    else if (t < 18) { dx = -1; lean = 5; }
    else if (t < 36) {
      const u = (t - 18) / 18;
      dx = -1 + 7 * Math.sin(u * Math.PI * 0.75); dz = 14 * Math.sin(u * Math.PI); flap = 1;
    } else dx = 3 + 1.2 * (1 - (t - 36) / 12);
    const bx = 15 + dx * 0.6, by = -2, bz = 9 + dz;
    S.pop(true);
    for (const s of [-1, 1]) {
      const foot = flap ? bz - 5 : 2;
      S.chain([[bx, by + s * 2, bz - 2], [bx - (flap ? 1.5 : 0), by + s * 2, foot + 0.6]], 0.8, 0.8, leg);
      S.box(bx - 2.4, bx + 0.6, by + s * 2 - 0.8, by + s * 2 + 0.8, foot, foot + 0.9, leg);
    }
    S.ell(bx + 1, by, bz, 5.4, 4, 4.2, crow);
    S.fpr(by - 2, by + 2, [[bx + 4, bz + 1.5], [bx + 11.5, bz - 2 + lean * 0.6], [bx + 10.5, bz - 4 + lean * 0.6], [bx + 3, bz - 2]], wingC);
    const hx = bx - 3 - lean * 0.8, hz = bz + 5 - lean * 0.9;
    S.ell(hx, by, hz, 3.6, 3.4, 3.4, crow);
    S.chain([[bx - 1, by, bz + 1], [hx, by, hz]], 2.6, 2.6, crow);
    S.fpr(by - 1, by + 1, [[hx - 2.4, hz + 1.4], [hx - 8.5, hz - 1 - lean * 0.3], [hx - 2.4, hz - 1.4]], beak);
    S.ell(hx - 1, by + 2.9, hz + 1, 1.2, 0.9, 1.2, white);
    S.dot(hx - 1, by + 4, hz + 1, black[0], 4);
    const up = flap && t % 4 < 2;
    for (const s of [-1, 1]) {
      if (!flap) {
        S.ell(bx + 2.4, by + s * 3.6, bz + 0.5, 4.8, 1.2, 2.8, wingC, (x, y, z) => (z > bz + 1.6 ? sheen : wingC));
      } else {
        const tip = up ? 9 : -5;
        prism([[bx - 2, by + s * 3, bz + 1], [bx + 4, by + s * 3, bz + 1], [bx + 7, by + s * 11, bz + tip], [bx + 4, by + s * 11, bz + tip]],
          [[bx - 2, by + s * 3, bz + 2.6], [bx + 4, by + s * 3, bz + 2.6], [bx + 7, by + s * 11, bz + tip + 1.2], [bx + 4, by + s * 11, bz + tip + 1.2]], s > 0 ? sheen : wingC);
      }
    }
    S.pop(false);
    if (hitting) S.spark(9 - bulge * 0.6, -1, 13, t < 17 ? 3 : 2, ink("#fff09a"));
    if (t >= 18 && t < 40) {
      const u = t - 18;
      for (const [ox, oy, oz] of [[12, 8, 22], [18, -6, 20]]) {
        const x = ox + Math.sin(u * 0.5) * 2, z = oz - u * 0.8;
        S.dot(x, oy, z, cG, 8); S.dot(x + 1, oy, z + 1, cH, 8); S.dot(x + 2, oy, z + 1, cG, 8);
      }
    }
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return garbage_net_iso;
},
function(){
const bunad_iso = (() => {
  // 北欧の刺繍民族衣装　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  let K = 1;
  const size = 80, N = 48, TAU = Math.PI * 2, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");
  const mod = (a, b) => ((a % b) + b) % b;

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.975;
    return l > 0.92 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0;
  }

  let prims = [], post = [], curM = null, curT = null, nextId = 1, popping = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = (p) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])];
  function add(o, pts) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) {
      const s = scr(world(q[0], q[1], q[2]));
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(size - 2, Math.ceil(c)), Math.min(size - 2, Math.ceil(d))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  function addRound(o, c, r) {
    const w = world(c[0], c[1], c[2]), s = scr(w), rx = K * r * 1.4143 + 1, ry = K * r * 1.2248 + 1;
    o.bb = [Math.max(1, Math.floor(s[0] - rx)), Math.max(1, Math.floor(s[1] - ry)), Math.min(size - 2, Math.ceil(s[0] + rx)), Math.min(size - 2, Math.ceil(s[1] + ry))];
    o.M = curM; o.t = curT; o.id = popping ? 20000 + nextId++ : nextId++;
    prims.push(o);
  }
  // 凸多面体：頂点の並びから面を作る（法線は重心の外向き）
  function solid(pts, faces, mat, pat) {
    let gx = 0, gy = 0, gz = 0;
    for (const p of pts) { gx += p[0] / pts.length; gy += p[1] / pts.length; gz += p[2] / pts.length; }
    const pl = [];
    for (const f of faces) {
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < f.length; i++) {
        const p = pts[f[i]], q = pts[f[(i + 1) % f.length]];
        nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]);
      }
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) continue;
      nx /= l; ny /= l; nz /= l;
      const p = pts[f[0]];
      let d = nx * p[0] + ny * p[1] + nz * p[2];
      if (nx * gx + ny * gy + nz * gz > d) { nx = -nx; ny = -ny; nz = -nz; d = -d; }
      pl.push(nx, ny, nz, d);
    }
    add({ k: 0, pl, mat, pat }, pts);
  }
  // 底面と上面の頂点列をつなぐ柱
  function prism(lo, hi, mat, pat) {
    const n = lo.length, faces = [lo.map((p, i) => i), hi.map((p, i) => n + i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n + (i + 1) % n, n + i]);
    solid(lo.concat(hi), faces, mat, pat);
  }

  const S = {
    at(M, T) { curM = M; curT = T || [0, 0, 0]; },
    // pivot を動かさずに M で回す
    turn(M, p) { curM = M; curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])]; },
    end() { curM = null; curT = null; },
    pop(on) { popping = on; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mat, pat);
    },
    // 楕円の多角すい台。b=[cx,cy,z,rx,ry] を底面と上面に指定
    fr(b, t, mat, pat, n, rot) {
      const m = n || 16, ring = (c) => {
        const a = [];
        for (let i = 0; i < m; i++) { const g = (i + 0.5) * TAU / m + (rot || 0); a.push([c[0] + c[3] * Math.cos(g), c[1] + c[4] * Math.sin(g), c[2]]); }
        return a;
      };
      prism(ring(b), ring(t), mat, pat);
    },
    // 横向きの多角柱：xz の形を y0〜y1 に押し出す
    fpr(y0, y1, pts, mat, pat) { prism(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    // yz の形を x0〜x1 に押し出す
    spr(x0, x1, pts, mat, pat) { prism(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addRound({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addRound({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    // 点列に沿って球を並べる（ひも・枝・取っ手）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.9)));
      const first = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = first;
      }
    },
    // 高さマップの地形。h(x,y) が z0 以下の場所は空白
    field(x0, x1, y0, y1, z0, z1, h, mat, pat) {
      const w = x1 - x0 + 1, d = y1 - y0 + 1, G = new Float32Array(w * d);
      for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) G[j * w + i] = Math.min(z1, h(x0 + i, y0 + j));
      const pts = [];
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
      add({ k: 3, f: [x0, x1, y0, y1, z0, z1], G, w, d, mat, pat }, pts);
    },
    // 輪郭を付けずに重ねる1px の粒と線（手前の立体には隠れる）
    dot(x, y, z, c, bias) {
      const w = world(x, y, z), s = scr(w);
      post.push([Math.floor(s[0]), Math.floor(s[1]), c, w[0] + w[1] + w[2] + (bias || 0)]);
    },
    line(a, b, c, bias) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])) * 1.4));
      for (let i = 0; i <= n; i++) S.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, bias);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), X = Math.floor(s[0]), Y = Math.floor(s[1]);
      post.push([X, Y, WHITE, 1e9]);
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        post.push([X - k, Y, q, 1e9], [X + k, Y, q, 1e9], [X, Y - k, q, 1e9], [X, Y + k, q, 1e9]);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function height(p, x, y) {
    const f = p.f;
    let u = x - f[0], v = y - f[2];
    u = u < 0 ? 0 : u > p.w - 1.001 ? p.w - 1.001 : u;
    v = v < 0 ? 0 : v > p.d - 1.001 ? p.d - 1.001 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * p.w + i, G = p.G;
    return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + p.w] * (1 - a) + G[k + p.w + 1] * a) * b;
  }
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      const f = p.f;
      const hi = Math.min(f[1] - X0, f[3] - Y0, f[5]), lo = Math.max(f[0] - X0, f[2] - Y0, f[4]);
      let prev = -1e9;
      for (let s = hi; s >= lo; s -= 0.5) {
        const x = X0 + s, y = Y0 + s, h = height(p, x, y);
        if (s <= h && h > f[4] + 0.05) {
          hs = s; hlx = x; hly = y; hlz = s;
          const first = prev === -1e9;
          if (first && hi < f[5] - 0.01) { hnx = f[1] - X0 < f[3] - Y0 ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          if (!first && h - prev > 3) { hnx = height(p, x + 0.7, y) < s ? 1 : 0; hny = 1 - hnx; hnz = 0; return true; }
          let gx = (height(p, x + 1, y) - height(p, x - 1, y)) / 2, gy = (height(p, x, y + 1) - height(p, x, y - 1)) / 2;
          gx = gx < -2 ? -2 : gx > 2 ? 2 : gx; gy = gy < -2 ? -2 : gy > 2 ? 2 : gy;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
          return true;
        }
        prev = h;
      }
      return false;
    }
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, top = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < top) { top = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (top < lo) return false;
      }
      if (bi < 0) return false;
      s = top; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function raster(list) {
    for (const p of list) {
      const b = p.bb, M = p.M;
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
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
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx, ny, nz)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(t) {
    if (!base) {
      prims = []; post = []; curM = null; nextId = 1;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      still(S);
      raster(prims);
      base = [col.slice(), lin.slice(), dep.slice(), oid.slice(), post];
    }
    col.set(base[0]); lin.set(base[1]); dep.set(base[2]); oid.set(base[3]);
    prims = []; post = base[4].slice(); curM = null; nextId = 1000; popping = false;
    move(t, S);
    raster(prims);
    // 立体どうしの境目と外周に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          px[i] = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
          if (o < 20000 && ((x > 0 && oid[i - 1] >= 20000 && dep[i - 1] > d - 7) || (x < size - 1 && oid[i + 1] >= 20000 && dep[i + 1] > d - 7) ||
              (y > 0 && oid[i - size] >= 20000 && dep[i - size] > d - 7) || (y < size - 1 && oid[i + size] >= 20000 && dep[i + size] > d - 7))) px[i] = OUT;
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      if (q[3] < dep[y * size + x] - 1.5) continue;
      px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 62;
  const navy = ramp("#24508f", 0.5), black = ramp("#2a2f55", 0.45), white = ramp("#eef0f8", 0.42), red = ramp("#d02432"), deepR = ramp("#a3162a");
  const gold = ramp("#ffcb3d"), pink = flat("#ffa9c0"), rose = flat("#ec3d3c"), leaf = flat("#57a844"), yellow = flat("#fff09a");
  const silver = ramp("#b4b5c6"), silverHi = ramp("#dfe2ec"), wood = ramp("#c98f57"), pale = flat("#d2ee8a");
  function still(S) {}
  function move(t, S) {
    const sway = 2 * Math.sin(t / N * TAU);
    S.cyl(0, 0, 0, 1.6, 10, 9, wood);
    // スカート（ひだと花刺繍）
    S.fr([sway * 0.6, -sway * 0.6, 1.6, 17, 18], [0, 0, 27, 6, 8], navy, (x, y, z) => {
      const a = Math.atan2(y, x), fold = Math.sin(a * 16);
      if (z < 4) return fold > 0.3 ? red : deepR;
      if (z > 6 && z < 13) {
        const u = mod(a * 9 / TAU * 2.4 + 0.5, 1) - 0.5, v = z - 9.5;
        const d = Math.abs(u) * 9 + Math.abs(v);
        if (d < 1.1) return gold;
        if (d < 3) return Math.floor(a * 9 / TAU * 2.4 + 0.5) % 2 ? pink : rose;
        if (d < 4.6 && v < 0) return leaf;
      }
      if (z > 14 && z < 15.2 && mod(a * 30, 2) < 1) return gold;
      return fold > 0.55 ? navy : fold < -0.55 ? black : navy;
    }, 24);
    // 胴衣
    const front = (x, y, z) => {
      if (x < 2.5) return black;
      const ay = Math.abs(y);
      if (z > 37 && ay < (z - 37) * 1.3) return white;
      if (z > 36.5 && ay < (z - 37) * 1.3 + 1.4) return red;
      if (z > 36 && ay < (z - 37) * 1.3 + 2.8) return gold;
      if (ay < 2.2) return red;
      if (z > 29 && z < 34 && Math.abs(ay - 5) < 1.8) return Math.abs(ay - 5) + Math.abs(z - 31.5) < 1 ? gold : y > 0 ? pink : rose;
      return black;
    };
    S.fr([0, 0, 27, 5.4, 8], [0, 0, 41, 6, 10], black, front, 16);
    S.fr([0, 0, 26.6, 6.6, 8.8], [0, 0, 29.4, 6.4, 8.8], deepR, (x, y, z) => (mod(Math.atan2(y, x) * 5, 1) < 0.5 && z > 27.2 && z < 29 ? silverHi : black), 16);
    // 白い袖と赤い袖口
    for (const s of [-1, 1]) {
      S.ell(-1.5, s * 11.4, 37.5, 4.6, 4.4, 4.4, white);
      S.chain([[-1.5, s * 12.4, 36], [0, s * 14.8, 24]], 3, 2.1, white);
      S.chain([[0, s * 14.8, 23.6], [0.2, s * 15, 22.6]], 2.3, 2.3, red);
      S.ell(0.4, s * 15.2, 20.6, 1.7, 1.6, 2, wood);
    }
    // 襟と首の支え
    S.cyl(0, 0, 41, 43.5, 4.6, 3, white, (x, y, z) => (mod(Math.atan2(y, x) * 6, 1) < 0.25 ? silver : white));
    S.cyl(0, 0, 43.5, 46, 1.8, 1.8, wood);
    S.ell(0, 0, 47.5, 2.8, 2.8, 2.4, wood);
    // 銀の留め具（順にきらめく）
    const pins = [[7.6, 0, 35.5], [7.2, 0, 31.2], [6.4, -5.4, 28], [7, 0, 28], [6.4, 5.4, 28], [7.4, 1.6, 37]];
    S.pop(true);
    S.ell(6.2, 0, 35.5, 2, 3.4, 3.4, silver, (x, y, z) => { const r = Math.hypot(y, z - 35.5); return r < 1.2 ? gold : r < 2.2 ? silver : silverHi; });
    S.ell(6.2, 0, 31.2, 1.4, 1.8, 1.8, silverHi);
    S.pop(false);
    S.dot(8.4, 0, 35.5, gold[3], 4);
    for (const p of pins) S.dot(p[0] + 0.8, p[1], p[2], silverHi[4], 4);
    const i = Math.floor(t / 8), p = pins[i];
    S.spark(p[0] + 0.8, p[1], p[2], [1, 2, 3, 3, 2, 1, 1, 0][t % 8], ink("#bfeaff"));
  }

  return function(frame = 0) {
    render(mod(Math.floor(frame), N));
    return canvas;
  };
})();
return bunad_iso;
}
]);
