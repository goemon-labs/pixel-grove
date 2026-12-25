window.pixelBatch("4241-iso",[
function(){
const dentures_model_iso = (() => {
  // 入れ歯　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 39, OY = 60, K = 0.932;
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

  const gum = ramp("#f2788e"), gumD = ramp("#c4466a"), tooth = ramp("#f8f6ee", 0.34), toothB = ramp("#ece6d4", 0.4), seam = ramp("#a8a0a8", 0.4);
  const white = hex("#ffffff"), gold = hex("#ffd84a");

  function build(t, ph) {
    const c = t % 16;
    const open = t >= 34 && t < 44 ? 7 : c < 6 ? 7 * Math.sin((c / 6) * Math.PI / 2) : c < 10 ? 7 : c < 12 ? 4 : 0;
    // 馬蹄形の歯列（+X が前歯）
    const pos = (a, r) => [Math.cos(a) * r * 1.08 - 3, Math.sin(a) * r, 0];
    const arch = (z, r, rad, mat) => {
      const pts = [];
      for (let a = -2.05; a <= 2.06; a += 0.41) { const p = pos(a, r); pts.push([p[0], p[1], z]); }
      S.chain(pts, rad, rad, mat);
    };
    const teeth = (z0, z1, up) => {
      for (let k = -6; k <= 6; k++) {
        const a = k * 0.3, p = pos(a, 20.4), front = Math.abs(k) < 3;
        const w = front ? 2.8 : 3.1, d = front ? 2 : 2.9;
        S.with(Rz(a), null, [p[0], p[1], 0], () => {
          const face = (lx, ly, lz) => (Math.abs(ly) > w - 0.9 || Math.abs(lz - 17.2) < 0.7 ? seam : k % 2 ? tooth : toothB);
          S.box(0, 0, (z0 + z1) / 2, d, w, (z1 - z0) / 2, tooth, face);
          const e = up ? z0 : z1;
          S.ell(0, 0, e, d, w, 1.6, tooth, face);
        });
      }
    };
    S.with(Rz(0.95), null, null, () => {
      // 下の義歯
      arch(6, 19, 6.2, gum);
      arch(2.6, 18, 4.6, gumD);
      teeth(9, 16.4, false);
      for (let k = -5; k <= 4; k++) { const p = pos(k * 0.34 + 0.17, 21.6); S.ball([p[0], p[1], 9.6], 2.9, gum); }
      // 上の義歯
      S.with(Ry(-open * 0.028), [-18, 0, 20], [0, 0, open * 0.75], () => {
        S.slab([[-11, -15, 33], [-1, -19, 33], [15, -10, 33], [19, 0, 33], [15, 10, 33], [-1, 19, 33], [-11, 15, 33]], 3.4, gum);
        arch(31.4, 19, 6, gum);
        teeth(17.6, 26.6, true);
        for (let k = -5; k <= 4; k++) { const p = pos(k * 0.34 + 0.17, 21.6); S.ball([p[0], p[1], 27.4], 2.9, gum); }
      });
    });
    // 歯がきらり
    if (open === 0 || (t >= 28 && t < 34)) {
      const u = t % 16;
      S.spark([14, 17, 17], u === 12 || u === 15 ? 1 : 3, white, gold);
    }
    if (t >= 36 && t < 43) S.spark([22, 2, 14], t < 38 || t > 40 ? 1 : 3, white, gold);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dentures_model_iso;
},
function(){
const medicine_grinder_yagen_iso = (() => {
  // 薬研　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 40, OY = 51, K = 0.85;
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

  const iron = ramp("#55566e", 0.5), ironD = ramp("#3a3a52", 0.45), ironL = ramp("#83849e"), wood = ramp("#b4793a"), woodD = ramp("#80502a");
  const herb = ramp("#8cb83a"), herbD = ramp("#5e8828"), gHex = hex("#a8d048"), gD = hex("#5e8828"), white = hex("#ffffff");

  function build(t, ph) {
    const x = Math.sin(ph) * 9, roll = x / 11.5;
    // 舟形の受け皿（奥の縁と底）
    const side = (y) => [[-29, y, 21], [-21, y, 9], [-10, y, 4], [10, y, 4], [21, y, 9], [29, y, 21]];
    S.slab(side(-9), 2.6, iron);
    S.slab(side(-6.6), 2.2, ironD);
    S.slab([[-19, -7, 6], [19, -7, 6], [19, 7, 6], [-19, 7, 6]], 3, ironD);
    S.slab([[-29, -8, 20], [-18, -8, 7], [-18, 8, 7], [-29, 8, 20]], 2.4, ironL);
    S.slab([[29, -8, 20], [18, -8, 7], [18, 8, 7], [29, 8, 20]], 2.4, iron);
    // 薬草と粉
    for (let k = 0; k < 16; k++) {
      const hx = -17 + (k * 13) % 35, hy = -3.6 + (k * 7) % 9;
      if (Math.abs(hx - x) > 4) S.ell(hx, hy, 8.4, 2.6, 2.2, 1.6, k % 3 ? herb : herbD);
    }
    // 円盤の車輪と軸
    const z = 19;
    S.tube([x, -2.2, z], [x, 2.2, z], 12.6, 12.6, iron, (lx, ly, lz) => {
      const r = Math.hypot(lx, ly);
      return r > 11 ? ironL : r > 9.6 ? ironD : r < 5 && r > 3.6 ? ironD : iron;
    });
    for (let k = 0; k < 4; k++) {
      const a = roll + k * Math.PI / 2;
      S.ball([x + Math.cos(a) * 7.4, 2.4, z + Math.sin(a) * 7.4], 1.3, ironL);
    }
    S.tube([x, -17, z], [x, 17, z], 2.4, 2.4, woodD);
    for (const sg of [-1, 1]) S.tube([x, sg * 10, z], [x, sg * 21, z], 3.6, 3.6, wood, (lx, ly, lz) => (lz > 9.4 || lz < 1.4 ? woodD : wood));
    // 手前の縁と脚
    S.slab(side(9), 2.6, iron, (lx, ly, lz) => (lz > 19 - 0.01 || (lz > 7 && lz < 8.4) ? ironL : iron));
    for (const fx of [-14, 14]) S.box(fx, 0, 2, 3.4, 11.6, 2, woodD);
    // こぼれる粉
    for (let k = 0; k < 7; k++) {
      const u = (t / 24 + k / 7) % 1, sg = k % 2 ? 1 : -1;
      S.spark([x + sg * (8 + u * 10), 7 + (k % 3), 12 + Math.sin(u * Math.PI) * 11], u < 0.5 && k % 3 === 0 ? 1 : 0, gHex, gD);
    }
    for (const [px, py] of [[-6, 16], [-1, 18], [5, 16], [9, 19], [-11, 18]]) S.ell(px, py, 0.8, 2.4, 1.8, 1, herb);
    if (t % 24 < 6) S.spark([x - 4, 2.6, z + 8], t % 24 < 2 || t % 24 > 3 ? 1 : 2, white, hex("#b8bcd8"));
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return medicine_grinder_yagen_iso;
},
function(){
const skin_cross_section_iso = (() => {
  // 皮膚の断面　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 40, OY = 57, K = 0.739;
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

  const skin = ramp("#ffd9bc", 0.38), epi = ramp("#f8b89a", 0.42), derm = ramp("#f08a86", 0.45), fat = ramp("#ffc92c", 0.42), fatL = ramp("#ffe578", 0.35);
  const hair = ramp("#5a3424"), vein = flat("#4a70d8"), artery = flat("#d8303c"), gland = flat("#a0468a"), pore = flat("#c87868"), sweat = ramp("#6cc8ff", 0.3), white = hex("#ffffff");

  function build(t, ph) {
    const sw = Math.sin(ph);
    S.box(0, 0, 21, 22, 22, 21, skin, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) {
        for (const [a, b] of [[-12, -4], [2, -14], [-2, 6], [12, 2], [-14, 14], [14, -10], [6, 14]]) if (Math.hypot(lx - a, ly - b) < 1.5) return pore;
        return skin;
      }
      const u = nx > 0.5 ? ly : lx;
      const wave = Math.sin(u * 0.55 + (nx > 0.5 ? 2 : 0)) * 1.4;
      if (lz > 38) return skin;
      if (lz > 33 + wave) return epi;
      if (lz < 15 + wave * 0.6) {
        const row = Math.floor(lz / 5), cu = ((u + row * 3 + 66) % 6) - 3, cv = (lz % 5) - 2.5;
        const d = Math.hypot(cu, cv);
        return d < 1.3 ? fatL : d < 2.9 ? fat : ramp2;
      }
      if (Math.abs(lz - (20 + Math.sin(u * 0.4) * 1.8)) < 0.9) return artery;
      if (Math.abs(lz - (17.6 + Math.sin(u * 0.4 + 1) * 1.8)) < 0.9) return vein;
      if (nx < 0.5) {
        // 汗腺と毛根（正面）
        const g = Math.hypot(lx - 9, lz - 25);
        if (g < 4.6 && Math.sin(g * 2.4 + Math.atan2(lz - 25, lx - 9) * 2) > -0.1) return gland;
        if (lz > 25 && Math.abs(lx - 9 - Math.sin(lz * 0.9) * 1.3) < 0.8) return gland;
        for (const hx of [-13, -3]) {
          if (lz > 25 && Math.abs(lx - hx - (38 - lz) * 0.25) < 0.9) return hair;
          if (Math.hypot(lx - hx - 3.4, lz - 25) < 2) return hair;
        }
      }
      return derm;
    });
    // 毛
    const h = (x, y, len, k) => {
      const s = Math.sin(ph + k) * 2.4;
      S.chain([[x, y, 41], [x - 1 + s * 0.4, y, 41 + len * 0.55], [x + 2 + s, y - s * 0.4, 41 + len], [x + 6 + s * 1.3, y - s * 0.6, 40 + len * 0.95]], 1.5, 0.7, hair);
    };
    h(-13, -6, 17, 0); h(-3, 12, 15, 1.2); h(3, -10, 19, 2.1); h(13, -2, 12, 3);
    // ぷくりと出る汗の粒
    const u = (t % 48) / 48;
    const g = u < 0.55 ? u / 0.55 : u < 0.85 ? 1 : 1 - (u - 0.85) / 0.15;
    if (g > 0.05) {
      const r = 1 + 4 * g;
      S.ell(9, 10, 42 + r * 0.5, r, r, r * 0.85, sweat);
      if (g > 0.6) S.spark([8, 11, 42 + r * 1.3], 0, white, white);
    }
    S.ball([-9, 14, 42.6], 1.4 + 0.5 * sw, sweat);
    if (u > 0.55 && u < 0.72) S.spark([11, 10, 52], u < 0.6 || u > 0.67 ? 1 : 2, white, hex("#48a8f0"));
  }
  const ramp2 = ramp("#e09820", 0.45);
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return skin_cross_section_iso;
},
function(){
const ahoge_hair_iso = (() => {
  // ぴょこんとアホ毛　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 38, OY = 65, K = 0.747;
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

  const hair = ramp("#8c4e24"), hairD = ramp("#673618"), hairL = ramp("#b87434"), skin = ramp("#ffcba0", 0.42), shirt = ramp("#2a98a4"), collar = ramp("#e8f4f4", 0.38);
  const white = hex("#ffffff"), yellow = hex("#ffc820");

  function build(t, ph) {
    // ばねのように弾む
    const c = t % 24, b = Math.exp(-c / 9) * Math.cos(c / 24 * TAU * 2.5);
    S.with(Rz(0.18), null, null, () => {
      // 肩と首
      S.ell(0, 0, 4, 22, 13, 8, shirt, (lx, ly, lz) => (lz < 1 ? null : shirt));
      S.cyl(0, 0, 9, 13.4, 9.4, 8.4, collar);
      S.cyl(0, -1, 10, 18, 6.6, 6.6, skin);
      // 耳
      for (const sg of [-1, 1]) {
        S.ell(sg * 18.6, -2, 27, 3.6, 4, 5.4, skin);
        S.ell(sg * 20.4, -0.6, 27, 1.8, 2, 3, ramp("#f09c80", 0.4));
      }
      // 後ろ頭
      const strands = (lx, ly, lz) => {
        const a = Math.atan2(ly, lx), top = Math.hypot(lx, ly);
        if (lz < 21 && ly < -6) return null;
        const v = Math.sin(a * 11 + top * 0.16);
        if (lz > 41 && lz < 46 && v > -0.4 && ly > -6) return hairL;
        return v > 0.9 ? hairD : hair;
      };
      S.ell(0, 0, 31, 19, 17, 17.4, hair, strands);
      // 毛先
      for (let k = -5; k <= 5; k++) {
        const a = Math.PI / 2 + k * 0.34, x = Math.cos(a) * 14, y = Math.sin(a) * 12.6;
        S.tube([x, y, 22], [x * 1.04, y * 1.02, 14.6 + (k % 2) * 1.6], 3.8, 0.4, k % 2 ? hairD : hair);
      }
      // アホ毛
      const sx = b * 6, sz = -Math.abs(b) * 2 + b * 4;
      S.chain([[0, 0, 47], [-1 + sx * 0.15, 1 - sx * 0.15, 55 + sz * 0.3], [2 + sx * 0.6, -2 - sx * 0.6, 62 + sz * 0.7], [8 + sx, -8 - sx, 63 + sz], [12 + sx * 1.3, -12 - sx * 1.3, 58 + sz * 1.3]], 2.7, 0.9, hair);
      S.ball([0, 0, 47.6], 3.2, hairD);
      // ぴょこんの合図
      if (c < 7) {
        const r = 7 + c;
        for (const [dx, dz] of [[-1, 0.5], [-0.5, 1], [1, 0.6]]) {
          S.line([dx * r, -dx * r, 58 + dz * r], [dx * (r + 4), -dx * (r + 4), 58 + dz * (r + 4)], yellow, 40);
        }
      }
    });
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ahoge_hair_iso;
},
function(){
const third_eye_iso = (() => {
  // 額の第三の目　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 46, OY = 61, K = 0.81;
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

  const skin = ramp("#ffd6b4", 0.38), skinD = ramp("#f0ac8c", 0.4), hair = ramp("#5a2c8c", 0.5), hairL = ramp("#8a54c0", 0.4), gold = ramp("#ffc418", 0.4);
  const lash = flat("#3a1c38"), blush = flat("#f29096"), lip = flat("#d05468"), iris = flat("#ffd21c"), irisL = flat("#fff3a0"), white = hex("#ffffff");
  const violet = hex("#a050f0"), violetL = hex("#e0b4ff");

  function build(t, ph) {
    const ease = (u) => u * u * (3 - 2 * u);
    const open = t < 8 ? 0 : t < 22 ? ease((t - 8) / 14) : t < 38 ? 1 : t < 46 ? 1 - ease((t - 38) / 8) : 0;
    edgeGap = 5;
    // 顔は手前左下向き
    S.with(Rz(1.22), null, null, () => {
      S.cyl(-2, 0, 0, 8, 7, 7, skinD);
      S.ell(-6, 0, 29, 17, 21, 21, hair);
      // 顔（目・頬・口・第三の目を描き込む）
      S.ell(0, 0, 24, 16, 17, 19, skin, (lx, ly, lz, nx) => {
        if (nx < 0.25) return skin;
        const ay = Math.abs(ly);
        // 第三の目
        const q = Math.abs(lz - 34) / 6.6, w = 0.6 + 3.6 * open;
        const e = (ly / w) * (ly / w) + q * q;
        if (e < 1) {
          if (open < 0.12) return lash;
          if (Math.abs(ly) < 0.8 && q < 0.6) return lash;
          return e < 0.34 ? irisL : iris;
        }
        if ((ly / (w + 1.4)) * (ly / (w + 1.4)) + (q / 1.2) * (q / 1.2) < 1) return gold;
        // 閉じた両目
        if (ay > 3.4 && ay < 10.6 && Math.abs(lz - 21.4 - (ay - 7) * (ay - 7) * 0.16) < 0.9) return lash;
        if (ay > 3 && ay < 10 && Math.abs(lz - 26.6) < 0.6) return hair;
        if (Math.hypot(ay - 10, lz - 16) < 2.6) return blush;
        if (ay < 2.6 && Math.abs(lz - 11.6 - ly * ly * 0.1) < 0.8) return lip;
        if (ay < 0.8 && lz > 16.4 && lz < 18.4) return skinD;
        return skin;
      });
      // 前髪（中央を分ける）
      S.ell(-1, 0, 33, 17.4, 19, 15.4, hair, (lx, ly, lz) => {
        const ay = Math.abs(ly);
        if (lx > 2 && ay < 14.6 && lz < 43 - ay * 0.5) return null;
        if (lx > 0 && lz < 27) return null;
        return lz > 40 && lz < 45 && Math.sin(ly * 0.7) > -0.3 ? hairL : hair;
      });
      for (const sg of [-1, 1]) {
        S.chain([[4, sg * 15, 36], [6, sg * 17.6, 22], [5, sg * 18, 5]], 3.6, 2.2, hair);
        S.chain([[-4, sg * 18, 32], [-6, sg * 20, 16], [-7, sg * 21, 3]], 4, 2, hair);
        S.ball([6.6, sg * 18, 14], 2.2, gold);
      }
      S.ball([11.6, 0, 46], 2.4, gold);
      // 放たれる紫の光
      if (open > 0.5) {
        const k = t % 6;
        for (let i = 0; i < 7; i++) {
          const a = -0.35 + i * (Math.PI + 0.7) / 6;
          const r0 = 22 + (i % 2) * 2, r1 = r0 + 2 + 2 * open + (k + i * 2) % 3;
          const p = (r) => [14, Math.cos(a) * r, 34 + Math.sin(a) * r * 0.8];
          S.line(p(r0), p(r1), violet, 60);
          S.spark(p(r1 + 2), (i + Math.floor(t / 3)) % 2, violetL, violet);
        }
        S.spark([17, 0, 34], t % 8 < 4 ? 2 : 1, white, violetL);
      }
    });
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return third_eye_iso;
},
function(){
const electromagnet_coil_iso = (() => {
  // 電磁石の実験　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 39, OY = 51, K = 0.739;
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

  const iron = ramp("#8c96b0", 0.55), ironD = ramp("#646c88"), copper = ramp("#e26a24"), copperD = ramp("#a83c18"), copperL = ramp("#ffc040", 0.3);
  const green = ramp("#35b44c"), black = ramp("#3a3650", 0.45), cap = ramp("#cdd2e0", 0.5), clip = hex("#b4bed6"), white = hex("#ffffff"), yellow = hex("#ffc418"), red = flat("#c8281c"), blk = flat("#2c2840");

  function build(t, ph) {
    const on = t < 30, z = 30;
    S.with(Rz(0.1), null, null, () => {
      // 乾電池（手前）
      const y = 13;
      S.tube([-20, y, 7], [6, y, 7], 7, 7, green, (lx, ly, lz) => (lz > 16 ? black : lz > 14.6 ? cap : green));
      S.tube([6, y, 7], [9, y, 7], 3, 3, cap);
      S.box(-12, y, 14.2, 3.6, 1, 0.5, flat("#ffffff"));
      S.box(-12, y, 14.2, 1, 3.6, 0.5, flat("#ffffff"));
      // 鉄の釘
      S.tube([-27, -4, z], [-23.6, -4, z], 6.4, 6.4, ironD);
      S.tube([-24, -4, z], [19, -4, z], 3, 3, iron);
      S.tube([19, -4, z], [27, -4, z], 3, 0.3, iron);
      // 銅線のコイル
      const run = (t * 2) % 36 - 18;
      for (let k = 0; k < 11; k++) {
        const x = -18 + k * 3.1;
        const lit = on && Math.abs(((x + 2) - run + 72) % 18 - 9) < 2.2;
        S.tube([x, -4, z], [x + 2.2, -4, z], 6.6, 6.6, lit ? copperL : k % 2 ? copper : copperD);
      }
      // 導線
      const wire = (pts) => {
        S.chain(pts, 1.1, 1.1, copper);
        if (on) {
          const u = (t % 10) / 10;
          for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i], b = pts[i + 1];
            S.spark([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 1.6, a[2] + (b[2] - a[2]) * u], 0, yellow, yellow);
          }
        }
      };
      wire([[-18, 0, z - 4], [-24, 5, 22], [-26, 11, 10], [-20, 13, 7]]);
      wire([[13, 0, z - 4], [17, 4, 20], [15, 11, 10], [9, 13, 7]]);
      S.ball([-20.4, 13, 7], 2, red);
      S.ball([9.4, 13, 7], 1.8, blk);
      // クリップ（通電で吸い付き、切れると落ちる）
      const paper = (cx, cy, cz, tilt) => {
        const P = (u, v) => [cx + (u * Math.cos(tilt) - v * Math.sin(tilt)) * 1.35, cy, cz + (u * Math.sin(tilt) + v * Math.cos(tilt)) * 1.35];
        const path = [[1, -4], [1, -8], [-1.5, -8], [-1.5, -1], [4, -1], [4, -12], [-4.5, -12], [-4.5, -4]];
        for (let i = 0; i < path.length - 1; i++) S.line(P(path[i][0], path[i][1]), P(path[i + 1][0], path[i + 1][1]), clip, 4);
      };
      const ease = (u) => u * u;
      const drop = t >= 30 && t < 40 ? ease((t - 30) / 10) : t >= 40 ? 1 : 0;
      const rise = t < 5 ? 1 - t / 5 : 0;
      const d = Math.max(drop, rise);
      paper(24, -4, 27 - d * 14, Math.sin(ph * 2) * 0.12 + d * 1.3);
      paper(26, 12, 13 - d * 6, 0.9 + d * 0.4);
      if (on) {
        for (let k = 0; k < 4; k++) {
          const s = (Math.floor(t / 3) + k) % 4;
          const p = [[-10, -4, z + 13], [6, -4, z + 14], [28, -4, z + 6], [-26, -4, z + 11]][k];
          if (s < 2) S.spark(p, s + 1, white, yellow);
        }
      }
    });
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return electromagnet_coil_iso;
},
function(){
const pet_bottle_rocket_iso = (() => {
  // ペットボトルロケット　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 40, OY = 62, K = 0.716;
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

  const pet = ramp("#c4ecfc", 0.34), petD = ramp("#8cccee", 0.4), water = ramp("#2e9ce8", 0.45), red = ramp("#e8362c"), label = ramp("#ffc81c"), capC = ramp("#2c64c0");
  const wood = ramp("#c88a40"), woodD = ramp("#8a5a2c"), metal = ramp("#8a90a8"), white = hex("#ffffff"), foam = hex("#8cd4ff"), blue = hex("#2e8ce0");

  function build(t, ph) {
    let h = 0, jet = 0;
    if (t >= 10 && t < 36) { const u = (t - 10) / 26; h = 15 * Math.sin(u * Math.PI); jet = 1 - u * 0.5; }
    const shake = t >= 4 && t < 10 ? (t % 2 ? 0.7 : -0.7) : 0;
    // 発射台
    S.box(0, 0, 2, 17, 17, 2, wood, (lx, ly, lz) => (lz < 1.6 ? woodD : wood));
    for (const [x, y] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) S.tube([x, y, 4], [x * 0.55, y * 0.55, 14], 1.5, 1.5, metal);
    S.cyl(0, 0, 8, 10, 4.4, 4.4, metal);
    S.with(Rz(0), null, [shake, -shake, h], () => {
      const fin = (dx, dy) => S.slab([[dx * 9, dy * 9, 33], [dx * 19, dy * 19, 16], [dx * 19, dy * 19, 10], [dx * 7, dy * 7, 19]], 2, red);
      fin(-1, 0); fin(0, -1);
      S.cyl(0, 0, 12, 17, 3.4, 3.4, capC);
      S.cyl(0, 0, 17, 25, 4, 10, petD);
      const level = 36 - (h > 0 ? Math.min(1, (t - 10) / 12) * 11 : 0);
      S.cyl(0, 0, 25, 46, 10, 10, pet, (lx, ly, lz, nx, ny, nz) => {
        const a = Math.atan2(ly, lx);
        if (lz > 39 && lz < 43.6) return label;
        if (nz < 0.5 && Math.abs(a - 1.75) < 0.14) return flat("#ffffff");
        if (lz < level + Math.sin(a * 3 + ph * 3) * 0.7) return water;
        if (lz > 29.4 && lz < 30.4) return petD;
        return pet;
      });
      S.cyl(0, 0, 46, 52, 10, 5.6, pet);
      S.cyl(0, 0, 52, 57, 6.4, 3.6, red);
      S.ell(0, 0, 57, 3.6, 3.6, 3.4, red);
      fin(1, 0); fin(0, 1);
    });
    // 噴き出す水
    if (jet > 0) {
      for (let k = 0; k < 22; k++) {
        const u = ((t * 3 + k * 5) % 16) / 16, a = k * 2.4;
        const r = 1 + u * 13;
        const p = [Math.cos(a) * r, Math.sin(a) * r, Math.max(5, 11 + h - u * (h + 8))];
        if (u < 0.55 && k % 2) S.ball(p, 2.4 - u * 2.4, water);
        else S.spark(p, u < 0.7 && k % 3 === 0 ? 1 : 0, k % 2 ? white : foam, blue);
      }
      S.tube([0, 0, Math.max(5, h - 2)], [0, 0, 12.4 + h], 2.6, 2.8, water);
    }
    if (t >= 36 && t < 44) {
      const u = (t - 36) / 8;
      for (let k = 0; k < 8; k++) S.spark([Math.cos(k * 0.8) * (10 + u * 11), Math.sin(k * 0.8) * (10 + u * 11), 5 + Math.sin(u * Math.PI) * 5], u < 0.4 ? 1 : 0, foam, blue);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pet_bottle_rocket_iso;
},
function(){
const anemometer_iso = (() => {
  // 風速計　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 44, OY = 64, K = 0.764;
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

  const pole = ramp("#b4bcd0", 0.55), poleD = ramp("#747c98"), red = ramp("#e83a2e"), cupIn = ramp("#8c1c28", 0.45), orange = ramp("#ff7a40", 0.4), white = hex("#ffffff"), wind = hex("#4ca8ec");

  function build(t, ph) {
    // 回転の速さが変わる
    const spin = ph * 2 + 0.9 * Math.sin(ph), vane = 0.55 * Math.sin(ph) + 0.12 * Math.sin(ph * 3);
    // 台座と柱
    S.cyl(0, 0, 0, 3, 13, 12, poleD);
    S.cyl(0, 0, 3, 7, 8, 5, pole);
    S.cyl(0, 0, 7, 48, 2.6, 2.4, pole);
    // 矢羽根
    S.with(Rz(vane + 0.25), null, null, () => {
      const z = 24;
      S.cyl(0, 0, z - 3, z + 3, 3.8, 3.8, poleD);
      S.tube([-19, 0, z], [16, 0, z], 1.6, 1.6, pole);
      S.tube([15, 0, z], [25, 0, z], 5, 0.3, red);
      S.slab([[-13, 0, z], [-19, 0, z + 9], [-27, 0, z + 9], [-22, 0, z]], 2, red);
      S.slab([[-13, 0, z], [-22, 0, z], [-27, 0, z - 9], [-19, 0, z - 9]], 2, red);
    });
    // 回る三つの椀
    S.cyl(0, 0, 46, 52, 4.2, 4.2, poleD);
    S.ball([0, 0, 52.6], 2.6, pole);
    for (let k = 0; k < 3; k++) {
      const a = spin + k * TAU / 3, c = Math.cos(a), s = Math.sin(a);
      const x = c * 20, y = s * 20;
      S.tube([0, 0, 49], [x, y, 49], 1.4, 1.4, pole);
      // 半球の椀（開いた側は回転の後ろ向き）
      const tx = -s, ty = c;
      S.ell(x, y, 49, 7.4, 7.4, 7.4, red, (lx, ly) => ((lx - x) * tx + (ly - y) * ty < 0 ? null : orange));
      S.with(Rz(a), null, [x, y, 49], () => S.slab([[0, 0, -7], [5, 0, -5], [7, 0, 0], [5, 0, 5], [0, 0, 7], [-5, 0, 5], [-7, 0, 0], [-5, 0, -5]], 1, cupIn));
    }
    // 風の筋
    for (let k = 0; k < 3; k++) {
      const u = (t / 24 + k / 3) % 1;
      const x = -30 + u * 34, z = 10 + k * 13;
      if (u > 0.08 && u < 0.85) S.line([x, 20 - k * 3, z], [x + 7, 20 - k * 3, z], wind, 0);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return anemometer_iso;
},
function(){
const paramecium_iso = (() => {
  // ゾウリムシ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 40, OY = 52, K = 0.731;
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

  const body = ramp("#9ee072", 0.45), bodyL = ramp("#cdf6a0", 0.35), bodyD = ramp("#62b04c"), red = ramp("#d8343c"), vac = ramp("#5ac8b8", 0.4), nucleus = ramp("#4c9440");
  const cil = hex("#3c8a3c"), cilL = hex("#6cbc50"), white = hex("#ffffff"), bubble = hex("#6cc4e8");

  function build(t, ph) {
    edgeGap = 30;
    const yaw = -1.38 + 0.24 * Math.sin(ph), roll = ph;
    const bob = Math.sin(ph * 2) * 1.6;
    S.with(Rz(yaw), null, [Math.cos(ph) * 1.5, -Math.cos(ph) * 1.5, bob], () => {
      // 草履形の体（前が丸く後ろがやや細い、片側がくびれる）
      const lobes = [[8, 18, 14.6], [-9, 17, 12]];
      const wid = (x) => Math.max(...lobes.map(([c, rx, ry]) => ry * Math.sqrt(Math.max(0, 1 - (x - c) * (x - c) / (rx * rx)))));
      const dots = [[14, 0, red], [6, 1.6, red], [-10, -2, red], [-18, 1, vac], [18, -2.2, vac], [-2, -0.4, nucleus], [-5, 2.6, red]];
      const mat = (lx, ly, lz) => {
        if (lz > 17) {
          for (let k = 0; k < dots.length; k++) {
            const [x, p, m] = dots[k], y = Math.sin(p + roll) * 7, r = m === nucleus ? 6 : m === vac ? 4 : 3.2;
            if (Math.cos(p + roll) > -0.55 && Math.hypot(lx - x, ly - y) < r) return Math.hypot(lx - x + 0.9, ly - y + 0.3) < r * 0.4 ? bodyL : m;
          }
          if (Math.abs(ly - Math.sin(roll + lx * 0.16) * 7) < 1 && Math.abs(lx) < 17) return bodyL;
        }
        return lz < 12 ? bodyD : body;
      };
      for (const [c, rx, ry] of lobes) S.ell(c, 0, 16, rx, ry, 9, body, mat);
      // 波打つ繊毛
      const hair = (x, y, dx, dy, k) => {
        const wave = Math.sin(ph * 4 - k * 0.8) * 2;
        const l = Math.hypot(dx, dy) || 1, nx = dx / l, ny = dy / l;
        S.line([x, y, 16], [x + nx * 5.6 - ny * wave, y + ny * 5.6 + nx * wave, 16], k % 2 ? cil : cilL, -1);
      };
      for (let i = 0; i <= 20; i++) {
        const x = -25.4 + i * 2.55, slope = (wid(x - 1) - wid(x + 1)) / 2;
        hair(x, wid(x), slope, 1, i);
        hair(x, -wid(x), slope, -1, i + 3);
      }
      for (let k = -2; k <= 2; k++) {
        hair(25.6, k * 2.4, 1, k * 0.25, k + 30);
        hair(-25, k * 1.8, -1, k * 0.25, k + 40);
      }
    });
    for (let k = 0; k < 5; k++) {
      const u = (t / 48 + k * 0.23) % 1;
      S.spark([-22 + k * 11, 22 - k * 9 - 4, 8 + u * 30], k % 2 && u > 0.2 && u < 0.8 ? 1 : 0, k % 2 ? white : bubble, bubble);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return paramecium_iso;
},
function(){
const vietnam_aodai_iso = (() => {
  // アオザイ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 50, OY = 69, K = 0.895;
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

  const silk = ramp("#8cd4f0", 0.45), silkD = ramp("#5cacdc"), silkL = ramp("#c4eefc", 0.35), pants = ramp("#f4f4fa", 0.42), skin = ramp("#ffd0a8", 0.4), hair = ramp("#2c2440", 0.45);
  const hat = ramp("#eac468", 0.45), hatD = ramp("#b8903c"), shoe = ramp("#c89c48"), eye = flat("#2a1830"), lip = flat("#d85868"), pink = flat("#f2809c"), wind = hex("#4ca8ec");

  function build(t, ph) {
    const sw = Math.sin(ph), sw2 = Math.sin(ph * 2 - 1.2);
    S.with(Rz(1.3), null, null, () => {
      // 後ろの長い裾
      S.slab([[-4, -7, 31], [-4, 7, 31], [-16 - 3 * sw, 11 + sw2, 9 + sw2 * 2], [-22 - 3 * sw, 0, 6 + sw * 2], [-16 - 3 * sw, -11 + sw2, 9 - sw2]], 2, silkD);
      // 後ろ髪
      S.chain([[-4, 0, 49], [-7, sw, 40], [-10 - sw2, 2 * sw, 30]], 6.4, 3, hair);
      // 白い下衣と靴
      for (const sg of [-1, 1]) {
        S.cyl(sg * 0.6, sg * 4.4, 2, 29, 5, 3.6, pants);
        S.ell(2.6 + sg * 0.6, sg * 4.6, 1.8, 4.4, 2.6, 1.8, shoe);
      }
      // 胴と立ち襟
      S.cyl(0, 0, 28, 41, 6.4, 7, silk);
      S.ell(0, 0, 40, 6.8, 8, 3.4, silk);
      S.cyl(0, 0, 41.4, 45, 3.6, 3.4, silkL);
      // 前の裾（風にしなる）
      S.slab([[6, -6.4, 31], [6, 6.4, 31], [10 + sw, 7.6 + sw2, 17], [12 + 2.4 * sw, 8.6 + 2 * sw2, 6], [12 + 2.4 * sw, -7 + 2 * sw2, 6], [10 + sw, -7 + sw2, 17]], 1.6, silk, (lx, ly, lz) => {
        if (lz < 7.8) return silkL;
        for (const [a, b] of [[-3, 10], [-1, 13], [1, 9], [-4.4, 15]]) if (Math.hypot(ly - a, lz - b) < 1.3) return pink;
        return silk;
      });
      S.line([7, 4, 41], [8, -6, 33], silkD[1], 3);
      // 袖と手
      for (const sg of [-1, 1]) {
        S.tube([0, sg * 7.4, 39], [2, sg * 13, 27], 3, 2.2, silk);
        S.ball([2.4, sg * 13.6, 25], 2, skin);
      }
      // 頭
      S.ell(0.6, 0, 51, 8, 8, 7.6, skin);
      S.ell(-1, 0, 52, 8.8, 9.2, 8, hair, (lx, ly, lz) => (lx > 2 && lz < 55 && Math.abs(ly) < 7 ? null : hair));
      for (const sg of [-1, 1]) {
        S.box(8.5, sg * 3, 51.4, 0.5, 0.9, 1.1, eye);
        S.ball([7.8, sg * 5, 48.6], 1, pink);
      }
      S.box(8.3, 0, 47.4, 0.4, 1.2, 0.5, lip);
      // 三角の笠
      S.cyl(0, 0, 59, 69, 14, 0.6, hat, (lx, ly, lz, nx, ny, nz) => (nz < -0.5 ? hatD : (lz - 59) % 3.4 < 0.8 ? hatD : hat));
    });
    // 風の筋
    for (let k = 0; k < 3; k++) {
      const u = (t / 24 + k / 3) % 1;
      const x = 6 - u * 30, z = 10 + k * 12;
      if (u > 0.1 && u < 0.85) S.line([x, 22 - k * 2, z], [x - 6, 22 - k * 2, z], wind, -20);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return vietnam_aodai_iso;
}
]);
