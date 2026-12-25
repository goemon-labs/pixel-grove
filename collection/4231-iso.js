window.pixelBatch("4231-iso",[
function(){
const ice_castle_iso = (() => {
  // 氷の城　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 41, OY = 57, K = 0.81;
  const N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const ice = ramp("#8fd2f4", 0.45), iceL = ramp("#c4eefc", 0.38), iceD = ramp("#56a8e0", 0.5), roof = ramp("#3f8ee0", 0.5);
  const door = ramp("#2a5cc0"), flag = ramp("#2f74e8"), white = hex("#ffffff"), flake = hex("#4aa6ea");

  function build(t, ph) {
    const sweep = -40 + 110 * (t % 48) / 48;
    const lit = (base) => (lx, ly, lz) => (Math.abs(lz * 0.75 + (lx - ly) * 0.55 - sweep) < 2 ? flat("#ffffff") : base);
    const brick = (lx, ly, lz) => {
      if (Math.abs(lz * 0.75 + (lx - ly) * 0.55 - sweep) < 2) return flat("#ffffff");
      const row = Math.floor(lz / 4);
      return lz % 4 < 0.8 || (lx + ly + row * 3 + 80) % 7 < 0.8 ? iceL : ice;
    };
    S.slab([[-24, -16, 2], [-16, -24, 2], [16, -24, 2], [24, -16, 2], [24, 16, 2], [16, 24, 2], [-16, 24, 2], [-24, 16, 2]], 4, iceL);
    const flagAt = (x, y, z, k) => {
      S.line([x, y, z], [x, y, z + 9], roof[0], 2);
      const d = Math.sin(ph * 2 + k) * 1.8;
      S.slab([[x, y, z + 9], [x + 7, y - 3 + d * 0.5, z + 8 + d * 0.4], [x + 6, y - 2.6 + d, z + 5 + d * 0.5], [x, y, z + 4]], 0.9, flag);
    };
    const tower = (x, y, r, h, hat, k) => {
      S.cyl(x, y, 4, h, r, r, ice, brick);
      S.cyl(x, y, h, h + 2, r + 1.2, r + 1.2, iceL);
      S.cyl(x, y, h + 2, h + 2 + hat, r + 0.6, 0.3, roof, lit(roof));
      S.box(x + r * 0.45, y + r * 0.9, h - 6, 1.1, 0.8, 2.4, door);
      if (k !== undefined) flagAt(x, y, h + hat, k);
    };
    tower(-14, -14, 4.6, 26, 12, 1);
    // 城壁と主塔
    S.box(0, -14, 10, 12, 2.4, 6, ice, brick);
    S.box(-14, 0, 10, 2.4, 12, 6, ice, brick);
    tower(0, -3, 7, 33, 16, 0);
    S.box(0, 3, 13, 9, 6, 9, ice, brick);
    tower(14, -13, 4.6, 24, 11, 2);
    tower(-13, 13, 4.6, 24, 11);
    S.box(14, 0, 10, 2.4, 11, 6, ice, brick);
    S.box(0, 14, 10, 11, 2.4, 6, ice, brick);
    for (let k = -2; k <= 2; k++) {
      S.box(k * 4.4, 14.6, 17.4, 1.3, 2, 1.6, iceL);
      S.box(14.6, k * 4.4, 17.4, 2, 1.3, 1.6, iceL);
    }
    // 青い扉
    S.box(0, 16, 9.4, 4.4, 1, 5.4, door, (lx) => (Math.abs(lx) < 0.6 ? roof : door));
    S.tube([0, 15.2, 14.6], [0, 17, 14.6], 4.4, 4.4, door);
    S.ball([1.8, 17.4, 9.6], 0.8, flat("#ffe36a"));
    tower(14, 14, 4.8, 22, 11, 3);
    // 氷柱の結晶
    for (const [x, y, h] of [[21, 4, 9], [-6, 21, 8], [21, -8, 6], [-19, 20, 7]]) S.cyl(x, y, 4, 4 + h, 2.2, 0.2, iceD);
    // 舞う雪片ときらめき
    const flakes = [[-22, 8, 40], [20, -18, 46], [-4, 24, 34], [24, 10, 34], [-24, -6, 46], [6, -20, 52], [18, 24, 26]];
    flakes.forEach(([x, y, z], k) => {
      const u = (t / 48 + k * 0.29) % 1;
      S.spark([x + Math.sin(ph + k) * 2, y, z - u * 22], k % 3 === 0 && u > 0.2 && u < 0.8 ? 1 : 0, k % 2 ? flake : white, flake);
    });
    for (const [x, y, z, at] of [[2, 9, 20, 4], [-13, 17, 22, 20], [16, 16, 18, 36]]) {
      const u = (t - at + 48) % 48;
      if (u < 7) S.spark([x, y, z], u < 2 || u > 4 ? 1 : 2, white, hex("#d8f6ff"));
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ice_castle_iso;
},
function(){
const yakatabune_iso = (() => {
  // 屋形船　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 41, OY = 51, K = 0.782;
  const N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#c4813c"), woodD = ramp("#7a4626"), paper = ramp("#ffe39a", 0.25), navy = ["#10162e", "#182244", "#222e56", "#2c3a66", "#384a7c"].map(hex), navyL = ["#182244", "#222e56", "#34467a", "#42568c", "#5a70a6"].map(hex);
  const red = ramp("#e8332c"), redHi = ramp("#ff7a52", 0.3), water = ramp("#2f86cc", 0.45), foam = flat("#bfe8ff"), white = hex("#ffffff"), glow = hex("#ffe36a");

  function build(t, ph) {
    const bob = Math.sin(ph) * 1.2;
    // 水面
    S.slab([[-31, -13, 1], [-21, -18, 1], [23, -18, 1], [32, -10, 1], [32, 12, 1], [22, 18, 1], [-22, 18, 1], [-31, 12, 1]], 2.4, water, (lx, ly) => {
      const w = Math.sin(lx * 0.42 + Math.sin(ly * 0.5) * 1.5 - ph * 2);
      return w > 0.93 ? foam : water;
    });
    S.with(Rz(0), null, [0, 0, bob], () => {
      // 船体（両端が尖る）
      S.slab([[-22, -10, 5], [20, -10, 5], [30, 0, 5], [20, 10, 5], [-22, 10, 5], [-27, 0, 5]], 6, wood, (lx, ly, lz) => (lz < 4 ? woodD : lz > 6.6 ? paper : wood));
      S.slab([[-23, -11, 8.6], [20, -11, 8.6], [29, 0, 8.6], [20, 11, 8.6], [-23, 11, 8.6], [-28, 0, 8.6]], 1.4, woodD);
      S.slab([[24, -4, 7], [33, -1, 14], [33, 1, 14], [24, 4, 7]], 2.4, wood);
      // 船室と障子窓
      const shoji = (lx, ly, lz, nx, ny, nz) => {
        const u = Math.abs(ny) > 0.5 ? lx + 40 : ly + 40;
        if (lz < 12.4 || lz > 21.4) return woodD;
        if (u % 7 < 1.4) return woodD;
        if (u % 3.5 < 0.7 || Math.abs(lz - 17) < 0.5) return wood;
        return paper;
      };
      S.box(-2, 0, 16, 18, 7.6, 7, woodD, shoji);
      // 寄棟の屋根
      const tile = (lx, ly, lz) => (Math.floor((lx + 60) / 3.4) % 2 ? navy : navyL);
      S.slab([[-25, 12, 23], [21, 12, 23], [15, 0, 32], [-19, 0, 32]], 1.8, navy, tile);
      S.slab([[-25, -12, 23], [21, -12, 23], [15, 0, 32], [-19, 0, 32]], 1.8, navy, tile);
      S.slab([[21, 12, 23], [21, -12, 23], [15, 0, 32]], 1.8, navyL);
      S.slab([[-25, 12, 23], [-25, -12, 23], [-19, 0, 32]], 1.8, navy);
      S.box(-2, 0, 33, 18.6, 1.4, 1.2, woodD);
      for (const x of [-20, 16]) S.box(x, 0, 34, 1.4, 2.2, 1.6, wood);
      // 軒の提灯
      const lamp = (x, y, k) => {
        const on = (Math.floor(t / 4) + k) % 4 !== 0;
        S.line([x, y, 23], [x, y, 21.6], woodD[0], 1);
        S.ell(x, y, 19.4, 2, 2, 2.6, on ? redHi : red, (lx, ly, lz) => (Math.abs(lz - 19.4) < 0.7 && on ? paper : on ? redHi : red));
        if (on && (t + k * 5) % 16 < 3) S.spark([x, y + 2.4, 19.4], 1, white, glow);
      };
      for (let k = 0; k < 6; k++) lamp(-20 + k * 7.4, 11.6, k);
      for (let k = 0; k < 3; k++) lamp(20.6, -7 + k * 6.6, k + 2);
      // 手すり
      S.line([-23, 11, 13], [20, 11, 13], woodD[0], 1);
      for (let x = -23; x <= 20; x += 6) S.line([x, 11, 9], [x, 11, 13], woodD[0], 1);
      S.line([20, 11, 13], [28, 1, 13], woodD[0], 1);
    });
    // 舳先の波
    for (let k = 0; k < 4; k++) {
      const u = (t / 24 + k / 4) % 1;
      S.spark([30 - u * 16, 12 + u * 4, 2.6], u < 0.5 ? 1 : 0, white, foam[0]);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return yakatabune_iso;
},
function(){
const aerial_work_platform_iso = (() => {
  // 高所作業車　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 38, OY = 61, K = 0.756;
  const N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#e9ebf2", 0.48), orange = ramp("#f4881c"), glass = ramp("#4aa4e0", 0.45), tire = ramp("#3a3a50", 0.45), hub = ramp("#b9bccb");
  const steel = ramp("#6c7088"), skin = ramp("#f0bc90"), helmet = ramp("#ffd11c", 0.4), blue = ramp("#2f64c0"), lamp = ramp("#ffc21c", 0.3), dark = flat("#2a1420");

  function build(t, ph) {
    const ext = 0.5 - 0.5 * Math.cos(ph);
    S.with(Rz(Math.PI / 2), null, null, () => {
      // 車体
      S.box(-4, 0, 10.5, 25, 8.6, 2, steel);
      // 荷台
      S.box(-10, 0, 15, 19, 10, 3, white, (lx, ly, lz) => (lz < 15 && lz > 13.4 ? orange : white));
      // 運転席
      S.slab([[10, 0, 9], [28, 0, 9], [28, 0, 21], [24, 0, 30], [10, 0, 30]], 20, white, (lx, ly, lz, nx, ny, nz) => {
        if (Math.abs(ny) > 0.5 && lz > 20 && lz < 27.6 && lx > 12.6 && lx < 25 - (lz - 20) * 0.35 && Math.abs(lx - 19) > 0.6) return glass;
        if (nx > 0.3 && lz > 20 && Math.abs(ly) < 8.4) return Math.abs(ly - (lz - 24)) < 1 ? flat("#d8f2ff") : glass;
        if (lz > 14 && lz < 16.6) return orange;
        if (nx > 0.8 && lz < 13) return Math.abs(ly) > 5 ? flat("#fff2a0") : steel;
        return white;
      });
      S.box(15, 0, 31.6, 3, 5, 1.2, lamp);
      if (t % 12 < 6) S.spark([15, 0, 34], 1, hex("#ffffff"), hex("#ffb000"));
      // タイヤと支え脚
      for (const sg of [-1, 1]) {
        for (const x of [-18, 18]) {
          S.tube([x, sg * 7, 7], [x, sg * 12, 7], 7, 7, tire);
          S.tube([x, sg * 11.4, 7], [x, sg * 12.8, 7], 3, 2.6, hub);
          S.ball([x, sg * 13, 7], 1, steel);
        }
        S.box(-30, sg * 8, 6, 1.4, 1.4, 6, steel);
        S.box(-30, sg * 8, 0.8, 3, 2.6, 0.9, orange);
        S.box(0, sg * 9.6, 6.6, 1.3, 1.3, 5.4, steel);
        S.box(0, sg * 9.6, 0.8, 2.8, 2.4, 0.9, orange);
      }
      // 旋回台と関節腕
      S.cyl(-20, 0, 18, 23, 6.4, 5.4, steel);
      const a = [-20, 0, 24], b = [-28 + ext * 3, 0, 36 + ext * 8], c = [-9 + ext * 5, 0, 37 + ext * 14];
      S.tube(a, b, 3, 2.6, orange);
      S.tube(b, c, 2.4, 2, orange);
      S.tube([-15, 0, 20], [a[0] + (b[0] - a[0]) * 0.6, 0, a[2] + (b[2] - a[2]) * 0.6], 1.2, 1.2, hub);
      for (const j of [a, b, c]) S.ball(j, 3.4, steel);
      // かごと作業員
      const x = c[0] + 6, z = c[2] - 1;
      S.ball([x, 0, z + 11], 3.2, blue);
      S.cyl(x, 0, z + 5, z + 11, 2.8, 2.8, blue);
      S.ball([x, 0, z + 16.4], 3.6, skin);
      S.ell(x, 0, z + 18.6, 4.4, 4.4, 3.2, helmet, (lx, ly, lz) => (lz < z + 17.8 ? null : helmet));
      S.cyl(x, 0, z + 17.4, z + 18.4, 4.8, 4.8, helmet);
      S.box(x + 3.4, -1.6, z + 16.4, 0.4, 0.5, 0.7, dark);
      S.box(x + 3.4, 1.6, z + 16.4, 0.4, 0.5, 0.7, dark);
      S.tube([x, -3.4, z + 11], [x + 5.6, -5, z + 9], 1.4, 1.2, blue);
      S.box(x, -6, z + 3.4, 6, 0.8, 4.4, orange);
      S.box(x, 6, z + 3.4, 6, 0.8, 4.4, orange);
      S.box(x + 6, 0, z + 3.4, 0.8, 6.8, 4.4, orange);
      S.box(x - 6, 0, z + 3.4, 0.8, 6.8, 4.4, orange);
      S.box(x, 0, z - 0.6, 6.8, 6.8, 0.8, steel);
    });
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return aerial_work_platform_iso;
},
function(){
const ice_axe_iso = (() => {
  // ピッケル　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 61, OY = 58, K = 0.861;
  const N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#b9c6da", 0.55), steelD = ramp("#7686a6"), grip = ramp("#34324c", 0.45), gripL = ramp("#565478"), red = ramp("#e4332c");
  const ice = ramp("#aee4fa", 0.4), iceHex = hex("#4fb4ee"), white = hex("#ffffff");

  function build(t, ph) {
    // ゆっくり振り上げて素早く打ち込む（角度は縦の面内）
    const ease = (u) => u * u * (3 - 2 * u);
    const a = t < 26 ? 0.42 * ease(t / 26) : t < 32 ? 0.42 - 0.82 * ease((t - 26) / 6) : -0.4 + 0.4 * ease((t - 32) / 16);
    const d = Math.sin(ph * 2), tilt = Ry(-0.68 + a);
    S.with(Rz(-0.12), null, null, () => {
      S.with(tilt, [0, 0, 0], null, () => {
        // 柄
        S.tube([0, 0, 0], [0, 0, 26], 3.6, 3.4, grip, (lx, ly, lz) => ((lz + Math.atan2(ly, lx) * 2 + 20) % 5.4 < 1.4 ? gripL : grip));
        S.tube([0, 0, 25], [0, 0, 44], 2.8, 2.8, steelD);
        S.tube([0, 0, -1], [0, 0, 1.4], 4.2, 4.2, steel);
        S.tube([0, 0, -1], [0, 0, -7], 2.8, 0.4, steel);
        // 頭：鋭い刃（左）と平刃（右）
        S.box(0, 0, 45, 4.4, 3.2, 4, steelD);
        S.ball([0, 3.4, 45], 1.8, steel);
        S.slab([[-3, 0, 49.4], [-14, 0, 47], [-13, 0, 41], [-3, 0, 41]], 3, steel);
        S.slab([[-14, 0, 47], [-24, 0, 32], [-13, 0, 41]], 2.8, steel);
        for (let k = 0; k < 3; k++) S.slab([[-13 - k * 2.8, 0, 41 - k * 2.8], [-15 - k * 2.8, 0, 36 - k * 3], [-16.4 - k * 2.6, 0, 40 - k * 2.8]], 2.4, steelD);
        S.slab([[3, -2.6, 48], [12, -5.6, 48], [12, 5.6, 48], [3, 2.6, 48]], 3.4, steel);
        S.slab([[12, -5.8, 49.6], [16, -6.4, 45], [16, 6.4, 45], [12, 5.8, 49.6]], 1.8, steelD);
        // 手首紐
        const s = [0, 0, 2];
        S.chain([s, [8 + d, 3, 4], [13 + 1.8 * d, 5, -4], [8 + 1.4 * d, 4, -11], [1 + d, 2, -8], s], 1.4, 1.4, red);
        if (t >= 8 && t < 16) S.spark([-2, 3, 49], t < 10 || t > 13 ? 1 : 3, white, iceHex);
      });
      // 氷片
      if (t >= 30 && t < 46) {
        const u = (t - 30) / 16;
        const parts = [[-9, 6, 15], [-12, -5, 9], [-4, 11, 8], [-9, 8, 4], [6, -9, 15], [-12, 2, 17], [4, -3, 20], [10, 6, 12]];
        parts.forEach(([x, y, z], k) => {
          const p = [-37 + x * u * 1.3, y * u * 1.5, 12 + z * u * 2 - 22 * u * u];
          if (k < 5 && u < 0.65) S.ball(p, 2.8 - u * 2.4, ice);
          else S.spark(p, u < 0.45 ? 1 : 0, white, iceHex);
        });
        if (t < 33) S.spark([-37, 0, 12], 4, white, iceHex);
      }
    });
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ice_axe_iso;
},
function(){
const gold_panning_dish_iso = (() => {
  // 砂金採りの皿　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 40, OY = 47, K = 0.723;
  const N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const pan = ramp("#4a4860", 0.5), panIn = ramp("#38364c", 0.5), rim = ramp("#77748e"), water = ramp("#2e86c8", 0.45), waterL = ramp("#6cc2ee", 0.35);
  const sand = ramp("#d0a056"), sandD = ramp("#a87434"), gold = ramp("#ffd428", 0.35), white = hex("#ffffff"), yellow = hex("#ffd11c");

  function build(t, ph) {
    const sx = Math.cos(ph) * 2.6, sy = Math.sin(ph) * 2.6;
    S.with(Rz(0), null, [sx, sy, 0], () => {
      // 外側の器と、くぼんだ内側
      S.cyl(0, 0, 0, 12, 21, 30, pan, (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.5) return lz > 6.5 && lz < 7.6 ? rim : pan;
        const r = Math.hypot(lx, ly);
        if (r > 28.2) return rim;
        if (r > 26.4) return pan;
        const fx = lx - 7, fy = ly - 7, fr = Math.hypot(fx, fy);
        if (fr > 23.5) return r > 24.6 ? panIn : pan;
        // 底：水と砂
        const dx = fx - Math.cos(ph - 1.2) * 6 - 2, dy = fy - Math.sin(ph - 1.2) * 6 - 2;
        const shore = 11 + Math.sin(Math.atan2(dy, dx) * 3 + ph) * 2.4;
        const s = Math.hypot(dx, dy);
        if (s < shore) return (Math.floor(lx * 1.3 + 40) * 7 + Math.floor(ly * 1.3 + 40) * 3) % 11 < 3 ? sandD : sand;
        if (s < shore + 1.6) return waterL;
        return Math.sin(fr * 0.75 - ph * 2) > 0.86 ? waterL : water;
      });
      // 砂の盛り上がりと金の粒
      const cx = 7 + Math.cos(ph - 1.2) * 6, cy = 7 + Math.sin(ph - 1.2) * 6;
      S.ell(cx + 1, cy + 1, 11.6, 7, 6, 2.6, sand, (lx, ly) => ((Math.floor(lx * 1.3 + 40) * 7 + Math.floor(ly * 1.3 + 40) * 3) % 11 < 3 ? sandD : sand));
      const nuggets = [[-3, 1, 2.4], [3.4, -2, 1.9], [1, 4.4, 1.7], [-7, 6, 1.4], [7, 3, 1.3]];
      nuggets.forEach(([x, y, r], k) => {
        S.ell(cx + x, cy + y, 13.4 + (r > 1.5 ? 0.6 : -0.8), r + 0.4, r, r * 0.8, gold);
        const u = (t - k * 9 + 48) % 48;
        if (u < 9) S.spark([cx + x, cy + y, 15.4], u < 2 || u > 6 ? 1 : k === 0 ? 3 : 2, white, yellow);
      });
    });
    for (let k = 0; k < 3; k++) {
      const a = ph + k * 2.1;
      S.spark([Math.cos(a) * 17 + sx, Math.sin(a) * 17 + sy, 13], 0, white, white);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gold_panning_dish_iso;
},
function(){
const kitchen_makisu_iso = (() => {
  // 巻きすと太巻き　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 40, OY = 46, K = 0.8;
  const N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const bamboo = ramp("#8cb83c"), bambooD = ramp("#6c9628"), thread = hex("#f4f0d0"), nori = ramp("#142e20", 0.45), noriL = ramp("#24442e");
  const rice = ramp("#f8f6ea", 0.3), egg = ramp("#ffcc2c", 0.35), cuc = ramp("#5cb83c"), tuna = ramp("#e23c34"), pink = ramp("#f280a0"), gourd = ramp("#8a5424");

  function build(t, ph) {
    // 巻き具合 0(開く) → 1(巻いて押さえる) → 0
    const ease = (u) => u * u * (3 - 2 * u);
    const w = t < 6 ? 0 : t < 20 ? ease((t - 6) / 14) : t < 32 ? 1 : t < 44 ? 1 - ease((t - 32) / 12) : 0;
    const press = w === 1 && t % 6 < 3 ? 0.8 : 0;
    const R = 11, RR = 13.4 - press, cz = R + 2.6;
    S.with(Rz(0.12), null, null, () => {
      // 巻きす（細い竹を糸で編む）
      for (let k = 0; k < 15; k++) {
        const y = 21 - k * 3.1;
        let p = [y, 1.4];
        if (y < -1) {
          const a = (-1 - y) / RR * 1.02;
          const wy = -1 - Math.sin(Math.min(a, 2.9)) * RR + (a > 2.9 ? (a - 2.9) * RR : 0), wz = cz - Math.cos(Math.min(a, 2.9)) * RR;
          p = [y + (wy - y) * w, 1.4 + (wz - 1.4) * w];
        }
        const m = k % 2 ? bamboo : bambooD;
        S.tube([-18, p[0], p[1]], [18, p[0], p[1]], 1.65, 1.65, m);
        for (const x of [-13, 0, 13]) S.ball([x, p[0], p[1] + 1.4], 0.8, flat("#f4f0d0"));
      }
      // 太巻き（右の端に断面）
      const face = (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.5) return Math.sin(lz * 0.6 + Math.atan2(ly, lx) * 3) > 0.8 ? noriL : nori;
        const r = Math.hypot(lx, ly);
        if (r > R - 1.6) return nori;
        const u = ly, v = -lx;
        const at = (a, b, q) => Math.abs(u - a) < q && Math.abs(v - b) < q;
        if (at(-2.6, 2.8, 2.5)) return egg;
        if (at(2.8, 2.6, 2.4)) return cuc;
        if (Math.hypot(u, v + 0.2) < 2) return pink;
        if (at(-2.8, -2.8, 2.4)) return gourd;
        if (at(2.6, -3, 2.5)) return tuna;
        return rice;
      };
      S.tube([-14, -1, cz], [15, -1, cz], R, R, nori, face);
      // できたてのきらめき
      if (t < 8 || t >= 44) S.spark([17, -9, cz + 13], t < 2 || t > 46 ? 1 : 3, hex("#fff4a0"), hex("#f0a818"));
    });
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kitchen_makisu_iso;
},
function(){
const night_noctiluca_iso = (() => {
  // 青く光る波　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 40, OY = 44, K = 0.596;
  const N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const sand = ramp("#4a4470", 0.5), sandD = ramp("#383258", 0.5), wet = ramp("#2c2c5c", 0.5), sea = ramp("#173470", 0.45), seaL = ramp("#24519c", 0.45), deep = ramp("#101c48", 0.4);
  const glow = flat("#1ec8ff"), glowL = flat("#a8f8ff"), blue = flat("#1878e8"), white = hex("#ffffff"), cyan = hex("#38e0ff"), bl = hex("#1a90f0");

  function build(t, ph) {
    // 波打ち際の位置（寄せて返す）
    const shore = 3 + 8 * Math.sin(ph);
    const line = (x) => shore + Math.sin(x * 0.28 + ph) * 2.4 + Math.sin(x * 0.63 - ph * 2) * 1.2;
    // 砂浜（手前）
    S.box(0, 0, 3, 28, 28, 3, sand, (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.5) return lz < 2.6 ? deep : sandD;
      const d = ly - line(lx);
      if (d < 0) return wet;
      if (d < 1.4) return glowL;
      if (d < 2.8) return glow;
      if (d < 9 && Math.sin(lx * 2.3 + ly * 1.7) * Math.sin(lx * 0.9 - ly * 2.9) > 0.55) return (Math.floor(t / 4) + Math.floor(lx + 40)) % 3 ? blue : glow;
      if (d < 4.6 && d > 0) return wet;
      return (Math.floor(lx + 40) * 7 + Math.floor(ly + 40) * 5) % 13 < 2 ? sandD : sand;
    });
    // 海（奥側）
    for (let x = -26; x <= 26; x += 4) {
      const y1 = line(x), cy = (y1 - 28) / 2, hy = (y1 + 28) / 2;
      S.box(x, cy, 7.4, 2, hy, 1.6, sea, (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.5) return blue;
        const w = Math.sin(ly * 0.55 - ph * 2 + Math.sin(lx * 0.2) * 1.6);
        return w > 0.93 ? blue : w > 0.5 ? seaL : sea;
      });
    }
    // 盛り上がる波頭
    const crest = (off, h, r, seed) => {
      for (let x = -26; x <= 26; x += 2.6) {
        const y = line(x) - off, z = 8.6 + h * (0.6 + 0.4 * Math.sin(x * 0.2 + ph + seed));
        S.ell(x, y, z, 2.6, r, r * 0.9, seaL, (lx, ly, lz) => (lz > z + r * 0.45 ? glowL : lz > z + r * 0.05 ? glow : ly > y + r * 0.55 ? blue : seaL));
      }
    };
    crest(2.8, 6, 3.8, 0);
    crest(17, 2.2, 2.6, 2);
    // ちらちら残る光の粒
    for (let k = 0; k < 22; k++) {
      const x = -25 + (k * 17) % 51, y = 2 + (k * 11) % 25;
      const u = (t + k * 7) % 24;
      if (u < 12) S.spark([x, y, y < line(x) ? 11 : 6.6], u > 3 && u < 8 && k % 3 === 0 ? 1 : 0, k % 2 ? white : cyan, bl);
    }
    for (let k = 0; k < 5; k++) {
      const u = (t / 24 + k / 5) % 1, x = -20 + k * 10;
      S.spark([x, line(x) - 2, 12 + u * 9], u < 0.3 ? 1 : 0, cyan, bl);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return night_noctiluca_iso;
},
function(){
const jade_vine_flower_iso = (() => {
  // ヒスイカズラ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 41, OY = 76, K = 0.872;
  const N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const jade = ramp("#1fc4ae", 0.55), jadeHi = ramp("#7ff6d8", 0.35), jadeD = ramp("#128c86"), stem = ramp("#3c7a34"), wood = ramp("#8a5a2c");
  const leaf = ramp("#4cae38"), leafD = ramp("#2f8430"), white = hex("#ffffff"), mint = hex("#b8ffe8");

  function build(t, ph) {
    edgeGap = 2.6;
    const lit = Math.floor((t % 48) / 6);
    const sway = (z) => { const k = (54 - z) / 50; return [Math.sin(ph - k * 1.6) * 3.4 * k, Math.sin(ph - k * 1.6) * -2.4 * k]; };
    // つる
    S.chain([[-27, 3, 55], [-12, -1, 58], [3, 1, 56], [16, -2, 59], [27, 1, 56]], 2.6, 2.4, wood);
    S.chain([[-20, 3, 56], [-25, 9, 60], [-20, 11, 64]], 1.2, 0.8, stem);
    // 葉
    const leafAt = (x, y, z, dx, dy, dz, m) => {
      const a = [x, y, z], tip = [x + dx, y + dy, z + dz], sx = -dy * 0.4, sy = dx * 0.4;
      const mid = [x + dx * 0.45, y + dy * 0.45, z + dz * 0.45];
      S.slab([a, [mid[0] + sx, mid[1] + sy, mid[2]], tip, [mid[0] - sx, mid[1] - sy, mid[2]]], 1.2, m);
      S.line([a[0], a[1], a[2] + 1], [tip[0], tip[1], tip[2] + 1], leafD[1], 1);
    };
    leafAt(-17, 1, 57, -10, 10, -5, leaf); leafAt(-12, -1, 59, -4, -10, 5, leafD); leafAt(-7, 0, 58, -3, 14, -2, leaf);
    leafAt(9, -1, 58, 3, 13, -3, leaf); leafAt(17, -2, 59, 11, 7, -4, leafD); leafAt(20, -1, 58, 4, -11, 5, leaf);
    // 花房の軸
    const axis = [];
    for (let z = 54; z >= 12; z -= 7) { const s = sway(z); axis.push([s[0], s[1], z]); }
    S.chain(axis, 1.6, 1, stem);
    // 爪形の花（上から順に光る）
    for (let k = 0; k < 24; k++) {
      const z = 49 - k * 1.6, a = k * 2.4;
      const s = sway(z), r = 6 + 9 * Math.sin(Math.min(1, (k + 5) / 27) * Math.PI);
      const c = Math.cos(a), sn = Math.sin(a);
      const p0 = [s[0] + c * 2, s[1] + sn * 2, z + 2], p1 = [s[0] + c * r, s[1] + sn * r, z - 0.6], p2 = [s[0] + c * (r + 1.4), s[1] + sn * (r + 1.4), z - 5.4];
      const tipP = [s[0] + c * (r - 2.6), s[1] + sn * (r - 2.6), z - 9.6];
      const on = Math.floor(k / 3) === lit;
      const m = on ? jadeHi : k % 3 === 0 ? jadeD : jade;
      S.line([s[0], s[1], z + 3], p0, stem[2], 0);
      S.tube(p0, p1, 1.2, 2.3, m);
      S.ball(p1, 2.3, m);
      S.tube(p1, p2, 2.3, 1.5, m);
      S.tube(p2, tipP, 1.5, 0.3, on ? jadeHi : jadeD);
      if (on && k % 3 === 1) S.spark(p1, t % 6 > 1 && t % 6 < 4 ? 2 : 1, white, mint);
    }
    const s = sway(8);
    S.ell(s[0], s[1], 9, 2.2, 2.2, 3.4, lit === 7 ? jadeHi : jade);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jade_vine_flower_iso;
},
function(){
const insulin_pen_iso = (() => {
  // ペン型注射器　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 38, OY = 56, K = 0.654;
  const N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const blue = ramp("#2a70d8"), blueD = ramp("#1c4c9c"), white = ramp("#eef2fa", 0.42), grey = ramp("#98a0b8"), greyD = ramp("#666c86");
  const clear = ramp("#bfe6fa", 0.4), steel = ramp("#c4cad8", 0.55), drop = ramp("#6cc4ff", 0.3), ink = hex("#ffffff"), dropHex = hex("#2e9cf0");

  function build(t, ph) {
    const turn = t < 30 ? t / 2 : 15;
    const click = t < 30 ? turn * TAU / 12 : 15 * TAU / 12 + (t - 30) / 18 * (9 * TAU / 12);
    const A = [-20, 20, 8], dir = norm([0.62, -1, 0.56]);
    const at = (d) => [A[0] + dir[0] * d, A[1] + dir[1] * d, A[2] + dir[2] * d];
    const seg = (d0, d1, r0, r1, mat, pat) => S.tube(at(d0), at(d1), r0 * 1.36, r1 * 1.36, mat, pat);
    const ang = (lx, ly) => Math.atan2(ly, lx);
    // 注入ボタンと回すダイヤル
    seg(-3, 1.4, 4.6, 4.6, blueD);
    seg(1.4, 4, 3.2, 3.2, white);
    seg(4, 13, 6.8, 6.8, grey, (lx, ly, lz) => (lz > 12 ? white : Math.floor((ang(lx, ly) + click + 20) / (TAU / 12)) % 2 ? grey : greyD));
    // 目盛り窓と本体
    seg(13, 20, 6, 6, white, (lx, ly, lz, nx, ny) => (lz > 14.4 && lz < 18.6 && Math.floor((ang(lx, ly) * 4 + click * 2 + 40)) % 2 && ang(lx, ly) > -0.4 && ang(lx, ly) < 2.4 ? greyD : white));
    seg(20, 40, 6.4, 6.4, blue, (lx, ly, lz) => {
      if (lz > 23 && lz < 35) return lz > 25 && lz < 27.4 ? blue : lz > 29.4 && lz < 31 ? greyD : white;
      return lz > 37.6 ? blueD : blue;
    });
    // 薬液の窓
    seg(40, 50, 4.8, 4.8, clear, (lx, ly, lz) => ((lz % 3.4) < 0.7 && ang(lx, ly) > 0.4 && ang(lx, ly) < 1.8 ? blueD : clear));
    seg(50, 53, 5.4, 5.4, blueD);
    seg(53, 58, 3.6, 1.6, white);
    seg(58, 69, 0.9, 0.7, steel);
    S.line(at(58), at(71), greyD[1], 2);
    // 先端の透明な一滴
    const tip = at(72);
    if (t >= 24 && t < 38) {
      const g = Math.min(1, (t - 24) / 10);
      S.ball(tip, 0.8 + 2.2 * g, drop);
      if (g > 0.6) S.spark([tip[0], tip[1] + 1, tip[2] + 1.6], 0, ink, ink);
    } else if (t >= 38) {
      const u = (t - 38) / 10;
      S.ell(tip[0], tip[1], tip[2] - u * u * 24, 2.4 - u, 2.4 - u, 3.2 - u, drop);
    }
    // 回っている合図
    if (t < 30) {
      for (let k = 0; k < 3; k++) {
        const a = -t * 0.22 + k * 0.4;
        const p = at(8);
        S.spark([p[0] + Math.cos(a) * 9, p[1] + Math.cos(a) * 9, p[2] - 9 + Math.sin(a) * 4], 0, dropHex, dropHex);
      }
    }
    if (t >= 34 && t < 40) S.spark(at(30), t < 36 || t > 37 ? 1 : 3, ink, hex("#a8dcff"));
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return insulin_pen_iso;
},
function(){
const walking_frame_iso = (() => {
  // 歩行器　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 41, OY = 58, K = 0.829;
  const N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const silver = ramp("#c4cbdc", 0.55), silverD = ramp("#959cb4"), grip = ramp("#6c6c80"), gripD = ramp("#4a4a60"), tire = ramp("#38384c"), hub = ramp("#d8dce8");
  const white = hex("#ffffff"), pale = hex("#8cc8f8");

  function build(t, ph) {
    // 持ち上げず少し進んで止まる
    const c = t % 24;
    const off = c < 8 ? c / 8 * 6 - 3 : c < 14 ? 3 : 3 - (c - 14) / 10 * 6;
    const roll = off * 0.5;
    S.with(Rz(Math.PI / 2), null, null, () => {
      S.with(Rz(0), null, [off, 0, 0], () => {
        for (const sg of [1, -1]) {
          const y = sg * 14;
          // 脚
          S.tube([14, y * 1.08, 7], [10, y, 44], 2, 2, silver);
          S.tube([-15, y * 1.12, 2], [-8, y, 44], 2, 2, silver);
          S.tube([-15.4, y * 1.13, 0], [-14.6, y * 1.11, 5], 3, 2.6, grip);
          S.tube([13, y * 1.07, 16], [12, y * 1.06, 24], 2.7, 2.7, silverD);
          // 前輪
          const wy = y * 1.1;
          S.tube([14.4, wy - 2, 5.6], [14.4, wy + 2, 5.6], 5.6, 5.6, tire);
          S.tube([14.4, wy - 2.5, 5.6], [14.4, wy + 2.5, 5.6], 2.4, 2.4, hub);
          S.ball([14.4 + Math.cos(roll) * 3.8, wy + sg * 2.6, 5.6 + Math.sin(roll) * 3.8], 0.9, hub);
          // 上の枠と握り
          S.tube([10, y, 44], [-8, y, 44], 2.2, 2.2, silver);
          S.tube([10, y, 44], [13, y, 40], 2.2, 2, silver);
          S.tube([-9, y, 44.6], [4, y, 44.6], 3.4, 3.4, grip, (lx, ly, lz) => (Math.floor(lz / 2.4) % 2 ? grip : gripD));
          S.ball([-9, y, 44.6], 3.4, gripD);
          S.tube([-11, y * 1.06, 22], [12, y * 1.04, 22], 1.5, 1.5, silverD);
          for (const j of [[10, y, 44], [-8, y, 44]]) S.ball(j, 2.6, silverD);
        }
        // 正面の横棒
        S.tube([11.6, -14.5, 34], [11.6, 14.5, 34], 2, 2, silver);
        S.tube([13.2, -15, 20], [13.2, 15, 20], 1.8, 1.8, silver);
        // 金属の光
        const u = (t % 24) / 24;
        if (t % 24 < 14) {
          const k = (t % 24) / 14;
          S.spark([14 - 4 * k, -14.6 - 0, 8 + 36 * k], k < 0.15 || k > 0.85 ? 1 : 3, white, pale);
        }
        if (u > 0.55 && u < 0.85) S.spark([11.6, 6, 36], u < 0.62 || u > 0.78 ? 1 : 2, white, pale);
      });
    });
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return walking_frame_iso;
}
]);
