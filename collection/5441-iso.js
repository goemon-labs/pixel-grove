window.pixelBatch("5441-iso",[
function(){
const quarry_steps_iso = (() => {
  // 段々に削られた石切り場　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 50.3, K = 0.688;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
    }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function render(t) {
    prims = []; post = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const top = ramp("#d6d4d6", 0.4), face = ramp("#c2c1c8"), seam = ramp("#8e8fa0"), floorC = ramp("#aaa7ac"), soil = ramp("#85879a");
  const warm = ramp("#e8cc94", 0.45), warmS = ramp("#c8a870"), moss = ramp("#46823a"), wood = ramp("#9c5a2a"), steel = ramp("#8a90a8");
  const rope = hex("#4a3a30"), rope2 = hex("#8a6a48"), dust = hex("#f4f2ea"), dust2 = hex("#c2c1c8");

  function build(t, S) {
    const ph = t * TAU / 48;
    const cut = (m, s) => (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return (x + 100) % 9 < 0.8 || (y + 100) % 9 < 0.8 ? seam : top;
      const h = ((z % 6) + 6) % 6, u = nx > 0.5 ? y : x;
      if (h < 0.9) return s;
      return (u + (Math.floor(z / 6) % 2) * 5 + 100) % 10 < 0.9 ? s : m;
    };
    const stone = cut(face, seam);
    S.box(0, 0, -3, 24, 24, 3, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 ? ((Math.round(x) * 7 + Math.round(y) * 13) % 17 === 0 ? seam : floorC) : soil));
    // 奥の二面を階段状に
    const blk = (x0, y0, x1, y1, h) => S.box((x0 + x1) / 2, (y0 + y1) / 2, h / 2, (x1 - x0) / 2, (y1 - y0) / 2, h / 2, face, stone);
    blk(-24, -24, -13, -13, 36);
    blk(-13, -24, -1, -14, 30);
    blk(-1, -24, 11, -16, 22);
    blk(11, -24, 24, -18, 12);
    blk(-24, -13, -14, -1, 27);
    blk(-24, -1, -16, 11, 18);
    blk(-24, 11, -18, 24, 9);
    blk(-13, -14, -5, -7, 18);
    blk(-5, -16, 5, -10, 10);
    blk(-14, -7, -8, 4, 9);
    for (const [x, y, z] of [[-20, -18, 36], [-7, -20, 30], [-19, 5, 18]]) S.ell(x, y, z, 4, 3, 2, moss);
    // 切り出した石
    const small = (x, y, h) => S.box(x, y, h / 2, 4, 3.4, h / 2, face, stone);
    small(-9, 17, 6); small(19, -5, 6); small(20, 4, 4);
    // クレーン
    S.chain([[16, -9, 0], [16, -9, 40]], 1.6, 1.5, wood, null, 1);
    S.chain([[16, -9, 39], [1, 8, 39]], 1.4, 1.3, wood, null, 1);
    S.chain([[16, -9, 28], [10, -2, 39]], 0.9, 0.9, wood, null, 1);
    S.ell(1, 8, 39, 2.2, 2.2, 2.2, steel);
    const lift = (1 - Math.cos(ph)) / 2, z = 2 + lift * 18, sw = Math.sin(ph * 2) * 1.2;
    const bx = 1 + sw, by = 9 - sw, hz = z + 14;
    S.line([[1, 8, 38], [bx, by, hz]], rope, 3);
    S.line([[bx, by, hz], [bx - 6, by, z + 8]], rope2, 3); S.line([[bx, by, hz], [bx + 6, by, z + 8]], rope2, 3);
    S.line([[bx, by, hz], [bx + 6, by + 4, z + 8]], rope2, 3);
    S.box(bx, by, z + 4, 6.5, 4.5, 4, warm, (x, y, zz, nx, ny, nz) => (nz > 0.5 ? warm : Math.abs((nx > 0.5 ? y - by : x - bx)) < 0.6 ? warmS : warm));
    // 粉じん
    for (let i = 0; i < 14; i++) {
      const u = ((t + i * 4) % 24) / 24;
      const a = i * TAU / 14, x = 1 + Math.cos(a) * (6 + u * 7) + 2, y = 9 + Math.sin(a) * (5 + u * 5) + 2, zz = 1 + u * 9;
      S.dot(x, y, zz, u < 0.5 ? dust : dust2, u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return quarry_steps_iso;
},
function(){
const spike_needle_mountain_iso = (() => {
  // 鋭い針の山　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.3, OY = 54.6, K = 0.75;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
    }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function render(t) {
    prims = []; post = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const hill = ramp("#3e2854"), hillD = ramp("#2a1a3a"), n0 = ramp("#3c2a56"), n1 = ramp("#584080"), n2 = ramp("#7a58a8"), tipC = ramp("#b49ae0", 0.5);
  const mist = ramp("#1c1230", 0.4), mistL = ramp("#33224e", 0.4), smoke = hex("#2a1a42"), smoke2 = hex("#3e2854");

  function build(t, S) {
    const ph = t * TAU / 48;
    S.cyl(0, 0, -3, 2, 25, 24, hillD, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.sin(x * 0.7) + Math.sin(y * 0.8)) > 0.9 ? hill : hillD));
    S.cyl(0, 0, 2, 7, 22, 14, hill);
    const spikes = [[-13, -13, 40, 5.5, n0], [-4, -16, 33, 5, n0], [-16, -3, 34, 5, n0], [-4, -4, 52, 7.5, n1], [8, -13, 30, 5, n1], [-13, 8, 31, 5, n1],
      [7, 2, 36, 6.5, n2], [2, 9, 29, 5.5, n2], [18, -6, 20, 4, n2], [-6, 17, 19, 4, n1], [15, 9, 21, 4.5, n2], [9, 17, 16, 3.6, n2], [-1, 1, 24, 4, n1]];
    for (const [x, y, h, r, m] of spikes) {
      const pat = (a, b, z) => (z > h - 6 ? tipC : m);
      const lean = 0.08;
      S.loft(x + x * lean * 0.3, y + y * lean * 0.3, 2, 2 + h * 0.45, r, r, r * 0.55, r * 0.55, m, null, 5);
      S.loft(x + x * lean * 0.3, y + y * lean * 0.3, 2 + h * 0.45, 2 + h, r * 0.55, r * 0.55, 0.25, 0.25, m, pat, 5);
    }
    // 先端の光（順にぎらり）
    const order = [1, 4, 8, 3, 6, 10, 0, 5, 9];
    for (let i = 0; i < order.length; i++) {
      const k = (t - i * 5 + 48) % 48, s = spikes[order[i]];
      if (k < 8) {
        const r = [1, 2, 3, 3, 3, 2, 1, 1][k | 0], x = s[0] * 1.024, y = s[1] * 1.024;
        S.spark(x, y, 2 + s[2], r, hex("#e8b8ff"));
        S.dot(x, y, s[2], hex("#ffffff"), 1, 2);
      }
    }
    // 黒い霧
    for (let i = 0; i < 11; i++) {
      const a = i * TAU / 11 + ph / 11 * 3, r = 23 + Math.sin(ph + i * 1.7) * 1.5;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (x + y < -14) continue;
      S.ell(x, y, 3 + (i % 3), 4.6 + (i % 2), 4.6 + (i % 2), 2.6, mist, (a2, b, z) => (z > 4.6 + (i % 3) ? mistL : mist));
    }
    for (let i = 0; i < 8; i++) {
      const u = ((t + i * 6) % 24) / 24;
      const [x, y] = W(-28 + i * 8 + Math.sin(u * 5 + i) * 3, 18);
      S.dot(x, y, 4 + u * 20, smoke, 2, 1); if (u < 0.6) S.dot(x, y, 5 + u * 20, smoke2);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return spike_needle_mountain_iso;
},
function(){
const spring_water_iso = (() => {
  // 岩間の湧き水　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.2, OY = 53.7, K = 0.805;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
    }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function render(t) {
    prims = []; post = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const rock = ramp("#7c8094"), rockD = ramp("#5c6076"), rockL = ramp("#a0a3b2"), moss = ramp("#5ca23e"), mossD = ramp("#39743a");
  const w0 = ramp("#1e88ac", 0.45), w1 = ramp("#36b4d0", 0.45), w2 = ramp("#74dcea", 0.4), w3 = flat("#d0faff"), sand = ramp("#b0a880", 0.4), grassG = ramp("#609c42");
  const g1 = hex("#5ca23e"), g2 = hex("#94cc4a");

  function build(t, S) {
    const ph = t * TAU / 48;
    S.cyl(0, 0, -4, 0, 26, 27, rockD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? grassG : rockD));
    const mossy = (m, lim) => (x, y, z) => (z > lim + Math.sin(x * 0.8) * 2 + Math.sin(y * 0.9) * 2 ? (Math.sin(x * 2.1 + y * 1.3) > 0.6 ? mossD : moss) : m);
    S.loft(-16, 1, 0, 24, 8, 9, 5, 6, rock, mossy(rock, 19), 7);
    S.loft(1, -16, 0, 26, 9, 8, 6, 5, rock, mossy(rock, 21), 7);
    S.loft(-13, -13, 0, 36, 10, 10, 6, 6, rockL, mossy(rockL, 29), 8);
    S.loft(-8, -8, 0, 25, 6, 6, 4, 4, rockD, mossy(rockD, 23), 6);
    S.ell(-18, 12, 4, 6, 6, 6, rock, mossy(rock, 6));
    S.ell(12, -18, 4, 6, 6, 6, rockL, mossy(rockL, 6));
    // 池
    const fx = -2, fy = -2;
    const water = (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return rockD;
      const r = Math.hypot(x - fx, y - fy), k = ((r - t * 8 / 24 * 1.6) % 6.4 + 64) % 6.4;
      if (r < 5) return w3;
      if (k < 1.1 && r < 22) return r < 14 ? w3 : w2;
      if (Math.hypot(x - 6, y - 6) < 8) return (Math.round(x) * 5 + Math.round(y) * 3) % 13 === 0 ? sand : w2;
      return Math.hypot(x - 3, y - 3) < 15 ? w1 : w0;
    };
    S.cyl(3, 3, 0, 2, 18.5, 18.5, rockD, water);
    for (let i = 0; i < 17; i++) {
      const a = i * TAU / 17 + 0.1, x = 3 + Math.cos(a) * 20, y = 3 + Math.sin(a) * 20;
      if (x + y < -10) continue;
      const m = i % 3 === 0 ? rockL : i % 3 === 1 ? rock : rockD;
      S.ell(x, y, 1.5, 3.6 + (i * 7 % 3) * 0.5, 3.6 + (i * 5 % 3) * 0.5, 3, m, i % 4 === 0 ? mossy(m, 2.8) : null);
    }
    // 湧き水（岩の割れ目から流れ落ちる）
    const spout = [-8 + 2.6, -8 + 2.6, 19];
    const fall = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; fall.push([spout[0] + (fx - spout[0]) * u, spout[1] + (fy - spout[1]) * u, 19 - 17 * u * u]); }
    S.ell(spout[0] - 0.5, spout[1] - 0.5, 19.5, 2.8, 2.8, 2, flat("#20222e"));
    S.chain(fall, 1.8, 2.6, w1, (x, y, z) => {
      const s = ((z + t * 1.5 + x * 0.7) % 6 + 6) % 6;
      return s < 1.6 ? w3 : s < 3 ? w2 : w1;
    }, 0.9);
    // 砂がぽこぽこ
    for (const [u, d, p] of [[-9, 14, 0], [10, 10, 8], [1, 19, 16]]) {
      const k = (t + p) % 24, [x, y] = W(u, d);
      if (k < 12) {
        for (const s of [-2, -1, 1, 2]) S.dot(x + s * 0.7 * (1 + k / 5), y - s * 0.7 * (1 + k / 5), 3 + Math.sin(k / 12 * Math.PI) * (4 - Math.abs(s)), hex("#e8dcae"), 1, 1);
        S.dot(x, y, 2 + k * 0.6, hex("#ffffff"), 2, 1);
      }
    }
    // しぶき
    for (let i = 0; i < 7; i++) {
      const u = ((t + i * 4) % 12) / 12, a = i * TAU / 7;
      S.dot(fx + Math.cos(a) * (3 + u * 6) + 1, fy + Math.sin(a) * (3 + u * 6) + 1, 3 + Math.sin(u * Math.PI) * (4 + i % 3), w3[0], u < 0.5 ? 2 : 1, 1);
    }
    // 草
    for (const [x, y, z, p] of [[-13, -13, 36, 0], [-20, 15, 0, 2], [16, -20, 0, 4], [-16, 1, 24, 1]]) {
      const s = Math.sin(ph + p);
      for (const [a, b, h, c] of [[-2, 1.5, 5, g1], [0, 0, 7, g2], [2, -1.5, 4, g1]]) S.line([[x + a * 0.5, y + b * 0.5, z], [x + a + s, y + b - s, z + h]], c, 3);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return spring_water_iso;
},
function(){
const dashcam_iso = (() => {
  // ドライブレコーダー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40.9, OY = 62.1, K = 0.904;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
    }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function render(t) {
    prims = []; post = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#3a3e58"), bodyL = ramp("#585e7e"), bodyD = ramp("#24263a"), silver = ramp("#868eac"), cup = ramp("#98a4c4", 0.45), cupL = ramp("#ccd6ee", 0.35);
  const lensD = ramp("#141422"), lens = ramp("#2c50a8"), lensL = flat("#8cc8ff"), white = flat("#ffffff"), orange = ramp("#f75218");
  const sky = flat("#8cc0f0"), skyD = flat("#4c84d8"), grass = flat("#3c8a3c"), grass2 = flat("#52a446"), road = flat("#55586c"), edge = flat("#e8ecf8"), mid = flat("#ffe466"), tree = flat("#1f6a3c");
  const recOn = flat("#ff3028"), recOff = flat("#5a1418"), black = flat("#0a0c18");

  function build(t, S) {
    const ph = t * TAU / 48, on = t % 16 < 9;
    // 吸盤と腕
    S.cyl(0, -3, 48, 50.5, 13, 12, cup);
    S.cyl(0, -3, 50.5, 54, 8, 4.5, cupL);
    S.cyl(0, -3, 54, 57, 3, 3, silver);
    S.chain([[0, -3, 48], [0, -3, 30]], 2.4, 2.4, body, null, 1);
    S.ell(0, -3, 35, 4.4, 4.4, 4.4, bodyL);
    S.chain([[4, -1, 34], [11, 3, 33]], 1.3, 1.6, orange, null, 1);
    // 本体
    const screen = (x, z) => {
      const u = x - 9.5, v = z - 15;
      if (Math.abs(u) > 11.5 || Math.abs(v) > 10) return null;
      if (Math.abs(u) > 10 || Math.abs(v) > 8.6) return silver;
      const h = 1.5 - v;
      if (h < 0) {
        for (const s of [-1, 1]) {
          const k = ((t + (s > 0 ? 8 : 0)) % 16) / 16;
          if (Math.hypot(u - s * (2 + k * k * 7), v - 2 - k * 2) < 0.8 + k * 1.8) return tree;
        }
        return v > 5 ? skyD : sky;
      }
      const half = 1 + h * 0.85;
      if (Math.abs(u) > half + 1) return (Math.floor(v + t / 2) % 4 + 4) % 4 < 2 ? grass : grass2;
      if (Math.abs(u) > half) return edge;
      if (Math.abs(u) < 0.8 && ((Math.sqrt(h + 1) * 8 - t) % 8 + 8) % 8 < 4) return mid;
      return road;
    };
    S.vpr(3, 29, [[-23, -7], [23, -7], [24, -5], [24, 5], [23, 7], [-23, 7], [-24, 5], [-24, -5]], body, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) return screen(x, z) || (z < 6 && x > 6 && x < 19 && Math.floor(x) % 3 !== 0 ? bodyD : z > 27 ? bodyL : body);
      if (nz > 0.5) return x > -19 && x < -11 && Math.abs(y) < 2.4 ? orange : bodyL;
      return nx > 0.5 && Math.abs(y) < 3 && z > 12 && z < 20 && Math.floor(z) % 3 === 0 ? black : body;
    });
    // 手前へ突き出したレンズ
    const lx = -12, lz = 16;
    const front = aim(0, 1, 0);
    S.xf(front, [lx, 7, lz]);
    S.cyl(lx, 7, lz - 1, lz + 3.6, 10, 9.4, silver);
    S.cyl(lx, 7, lz + 3.6, lz + 5.4, 7.6, 7.2, bodyD);
    S.xf(null);
    S.ell(lx, 12.2, lz, 5.6, 2.6, 5.6, lens, (x, y, z) => {
      const gl = Math.sin(ph) * 1.6, r = Math.hypot(x - lx, z - lz);
      if (Math.hypot(x - lx + 2 - gl, z - lz - 2.2) < 1.3) return white;
      if (Math.hypot(x - lx - 2 + gl, z - lz + 2.4) < 0.9) return lensL;
      return r < 2.2 ? lensD : r > 4.6 ? lensD : lens;
    });
    // 録画灯
    S.ell(-1, 7.2, 6.5, 2.2, 1.4, 2.2, on ? recOn : recOff);
    if (on) {
      S.dot(-1.6, 9, 7.5, hex("#ffc4b4"));
      for (const du of [-5, 5]) S.dot(-1 + du * 0.707, 8 + du * 0.1, 6.5, hex("#ff6a58"), 2, 1);
      S.dot(3, 7.6, 22, hex("#ff3028"), 2, 2);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dashcam_iso;
},
function(){
const bauble_ornament_iso = (() => {
  // 硝子の飾り玉　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 68.8, K = 1.065;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
    }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function render(t) {
    prims = []; post = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const blue = ramp("#1c3ca0"), blueL = ramp("#2c60d0", 0.55), blueD = ramp("#122470"), pale = ramp("#a8dcff", 0.3), silver = ramp("#c8d4f0", 0.5);
  const gold = ramp("#ffcb3d", 0.5), goldD = ramp("#cf8d1e"), white = flat("#ffffff"), shadow = flat("#8c92ae");

  function build(t, S) {
    const spin = t / 48 * TAU / 5, step = TAU / 5, R = 21;
    const skin = (x, y, z) => {
      const zz = z - 22, lat = Math.asin(clamp(zz / R, -1, 1)), lon = Math.atan2(y, x) - Math.PI / 4 + spin;
      // 左上の映り込み（回転しない）
      if (Math.hypot((x + 1) - 0.0, y - 17, zz - 10) < 4.2) return white;
      if (Math.hypot(x + 4, y - 18, zz - 8) < 6.5) return pale;
      const du = ((lon % step) + step * 1.5) % step - step / 2;
      const a = du * Math.cos(lat) * R, b = (lat - 0.02) * R, r = Math.hypot(a, b);
      if (r < 8.4) {
        const th = Math.atan2(b, a);
        const k = Math.abs((((th % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3)) - Math.PI / 6);
        const off = (Math.PI / 6 - k) * r;
        if (off < 0.9 || r < 2 || (Math.abs(r - 4.8) < 0.8 && off < 2.4)) return silver;
      }
      const zig = 0.62 + Math.abs(((lon * 9 / Math.PI) % 2 + 2) % 2 - 1) * 0.1;
      if (Math.abs(lat - zig) < 0.055 || Math.abs(lat + zig) < 0.055) return silver;
      const dl = (((lon + step / 2) % step) + step) % step - step / 2;
      if (Math.hypot(dl * Math.cos(lat) * R, (lat - 0.34) * R) < 1.4 || Math.hypot(dl * Math.cos(lat) * R, (lat + 0.42) * R) < 1.4) return silver;
      return zz < -12 ? blueD : zz > 9 ? blueL : blue;
    };
    S.ell(0, 0, 22, R, R, R, blue, skin);
    // 金具と吊り輪
    S.cyl(0, 0, 41, 49, 7, 7, gold, (x, y, z) => (z < 47 && Math.floor(Math.atan2(y, x) * 14 / Math.PI + 40) % 2 ? goldD : gold));
    S.cyl(0, 0, 40, 42, 8.4, 8.4, gold);
    const ring = [];
    for (let i = 0; i <= 16; i++) { const a = i * TAU / 16; const [x, y] = W(Math.cos(a) * 4.4, 0); ring.push([x, y, 52.5 + Math.sin(a) * 4.4]); }
    S.chain(ring, 1.2, 1.2, gold, null, 0.9);
    // 流れる光点
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48, a = u * Math.PI;
      if (u > 0.08 && u < 0.92) {
        const an = Math.PI * 0.75 - a, z = 14 - Math.sin(a) * 5 - k * 2, rr = Math.sqrt(R * R - (z - 22) * (z - 22));
        const an2 = Math.PI / 4 + Math.PI / 2 - a;
        S.dot(Math.cos(an2) * rr * 1.01, Math.sin(an2) * rr * 1.01, z, white[0], 2, 1);
        S.dot(Math.cos(an2 - 0.12) * rr * 1.01, Math.sin(an2 - 0.12) * rr * 1.01, z, pale[2]);
      }
    }
    if (t % 24 < 10) { const [x, y] = W(17, 4); S.spark(x, y, 36, [1, 2, 3, 3, 4, 4, 3, 2, 2, 1][t % 24 | 0], hex("#a8dcff")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bauble_ornament_iso;
},
function(){
const gingerbread_house_iso = (() => {
  // お菓子の家の置き飾り　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55.2, K = 0.742;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
    }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function render(t) {
    prims = []; post = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const bread = ramp("#b86c28"), breadD = ramp("#96501a"), ice = ramp("#eef2ff", 0.34), iceD = ramp("#cfd8f4", 0.38), snow = ramp("#e2e8fc", 0.4);
  const cR = ramp("#f75218"), cG = ramp("#2fb56a"), cP = ramp("#b476ee"), cY = ramp("#ffd84a", 0.45), red = ramp("#d02432"), door = ramp("#a3162a");
  const lit = flat("#ffe466"), dim = flat("#ffc52e"), warm = flat("#ffa81e"), white = flat("#ffffff"), bar = flat("#96501a");

  function build(t, S) {
    const glow = t % 24 < 12;
    S.cyl(0, 0, -4, 0, 28, 28, iceD);
    S.cyl(0, 0, 0, 2, 28, 25, snow);
    const pane = (u, z, w, h) => {
      if (Math.abs(u) > w + 1.2 || Math.abs(z - h.z) > h.h + 1.2) return null;
      if (Math.abs(u) > w || Math.abs(z - h.z) > h.h) return white;
      if (Math.abs(u) < 0.6 || Math.abs(z - h.z) < 0.6) return bar;
      return z < h.z - h.h * 0.5 ? warm : glow ? lit : dim;
    };
    const wall = (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        for (const c of [-10, 10]) { const p = pane(x - c, z, 3.8, { z: 12, h: 4.5 }); if (p) return p; }
        const top = 14 + Math.sqrt(Math.max(0, 25 - x * x)) * 0.9;
        if (Math.abs(x) < 5 && z < top) {
          if (Math.abs(x) > 3.8 || z > top - 1.2) return white;
          if (Math.hypot(x - 2, z - 9) < 1.1 || Math.hypot(x, z - 14) < 1.6) return cY;
          return door;
        }
      }
      if (nx > 0.5) {
        const p = pane(y, z, 4, { z: 12, h: 4.5 }); if (p) return p;
        const r = Math.hypot(y, z - 25);
        if (r < 4.6) return r > 3.2 ? white : Math.abs(y) < 0.6 || Math.abs(z - 25) < 0.6 ? bar : glow ? lit : dim;
      }
      return (Math.round(x * 0.9) * 7 + Math.round(z * 0.9) * 11 + Math.round(y * 0.9) * 5) % 29 === 0 ? breadD : bread;
    };
    // 煙突
    S.box(-8, -5, 31, 3.5, 3.5, 10, breadD, (x, y, z) => (Math.floor(z) % 4 === 0 ? bread : breadD));
    S.box(-8, -5, 42, 4.5, 4.5, 1.5, ice);
    S.box(0, 0, 11, 17, 12, 9.5, bread, wall);
    S.xpr(-17, 17, [[-12, 20], [12, 20], [0, 34]], bread, wall);
    // 糖衣の屋根（二枚の板）
    for (const s of [-1, 1]) {
      S.xpr(-20, 20, [[s * 15.5, 18.5], [s * 15.5, 21.5], [0, 37.5], [0, 34.5]], s > 0 ? ice : iceD, (x, y, z, nx) => (Math.abs(nx) > 0.5 ? ice : s > 0 && (z < 23 && Math.sin(x * 1.1) > 0.3) ? iceD : ice));
    }
    for (let i = 0; i < 12; i++) {
      const x = -18 + i * 3.3;
      S.ell(x, 15.6, 18.8 - (i % 2), 1.7, 1.4, 2.4, ice);
    }
    const candy = [cR, cG, cP, cY];
    for (let i = 0; i < 4; i++) S.ell(-13 + i * 8.6, 9, 29, 2.4, 2.4, 2.4, candy[i]);
    for (let i = 0; i < 3; i++) S.ell(-8.6 + i * 8.6, 4, 34.5, 2.2, 2.2, 2.2, candy[(i + 2) % 4]);
    for (let i = 0; i < 9; i++) S.ell(-18 + i * 4.5, 0, 37.8, 2.2, 1.8, 1.8, i % 2 ? red : ice);
    // 飴の杖と飴玉
    const stripes = (x, y, z) => (((z * 0.7 + x * 0.3) % 3) + 3) % 3 < 1.4 ? red : white;
    for (const x of [-21, 21]) {
      const s = x < 0 ? 1 : -1;
      S.chain([[x, 14, 2], [x, 14, 13], [x + s, 14, 15.5], [x + s * 3.5, 14, 15.5], [x + s * 4.5, 14, 13]], 1.5, 1.5, red, stripes, 0.8);
    }
    [[-13, 17, cG], [-7, 19, cR], [8, 18, cP], [14, 16, cY]].forEach(([x, y, m]) => S.ell(x, y, 3.4, 2.4, 2.4, 2, m));
    // 煙突から舞う白い粉
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      const x = -8 + u * 9 + Math.sin(u * 6 + i) * 2.4, y = -5 - u * 7, z = 46 + u * 12, r = u < 0.5 ? 1.6 : 1;
      S.ell(x, y, z, r, r, r, white);
      S.dot(x + 4, y - 1, z - 1, iceD[2]);
    }
    S.dot(2, 0, 40, white[0]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gingerbread_house_iso;
},
function(){
const tiki_statue_iso = (() => {
  // 南の島の木彫り神像　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 54.5, K = 0.805;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
    }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function render(t) {
    prims = []; post = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#85461e"), woodD = ramp("#602e14"), woodL = ramp("#aa642c"), woodH = ramp("#cc8a44", 0.5), deep = flat("#3c1c0c"), mouth = flat("#2a0c08");
  const eye = ramp("#d8b078"), gold = ramp("#ffcb3d", 0.4), tooth = ramp("#f4e4c0", 0.45), tongue = flat("#a3242a"), stone = ramp("#8c869a"), bamboo = ramp("#c0892e"), basket = ramp("#85461e");
  const f1 = flat("#c12d18"), f2 = flat("#f75218"), f3 = flat("#ffbf2f"), f4 = flat("#fff09a");

  function build(t, S) {
    const ph = t * TAU / 48, shine = t % 24 >= 8 && t % 24 < 20;
    S.cyl(0, 0, -5, 0, 26, 25, stone, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(Math.hypot(x, y) - 20) < 0.7 ? flat("#6a6478") : stone));
    const face = (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        // 渦彫りの目
        for (const c of [-6, 6]) {
          const u = x - c, v = z - 32, r = Math.hypot(u, v * 1.08);
          if (r < 5.6) {
            if (r > 4.7) return deep;
            if (r < 1.2) return shine ? f4 : deep;
            const sp = ((r - Math.atan2(v, u) * 0.4) % 2.4 + 4.8) % 2.4;
            return sp < 0.95 ? (shine ? woodD : deep) : shine ? gold : eye;
          }
        }
        // 口と歯
        if (z > 8 && z < 20 && Math.abs(x) < 9 + (z - 8) * 0.2) {
          if (z > 16.5 || z < 11.5) return ((x + 100) % 4) < 0.8 ? mouth : tooth;
          return Math.abs(x) < 5 && z < 13.5 ? tongue : mouth;
        }
        if (z > 6.5 && z < 21.5 && Math.abs(x) < 11) return woodH;
        if (z < 6 && Math.abs(((x + 100) % 6) - 3) < z * 0.5 - 0.2 && Math.abs(((x + 100) % 6) - 3) > z * 0.5 - 1.4) return deep;
        if (Math.abs(Math.abs(x) - 9) < 0.8 && z > 22 && z < 26) return deep;
      }
      if (z > 40 && z < 41.5) return deep;
      if (z > 41.5 && z < 43) return woodH;
      return Math.abs(Math.sin((x + y) * 1.3)) < 0.12 ? woodD : wood;
    };
    S.vpr(0, 46, [[-9, -7], [9, -7], [12, -4], [12, 4], [9, 7], [-9, 7], [-12, 4], [-12, -4]], wood, face);
    // 頭の飾り
    for (const x of [-9, -3, 3, 9]) S.fpr(-3, 5, [[x - 3, 46], [x + 3, 46], [x, 53 + (Math.abs(x) < 5 ? 2 : 0)]], woodL);
    // 太い眉・鼻
    S.fpr(6, 10, [[-12, 39], [-1, 36], [-1, 39.5], [-12, 43]], woodL);
    S.fpr(6, 10, [[1, 36], [12, 39], [12, 43], [1, 39.5]], woodL);
    S.fpr(6, 10.5, [[-3.6, 22], [3.6, 22], [1.6, 36], [-1.6, 36]], woodH, (x, y, z, nx, ny) => (ny > 0.5 && z < 24 && Math.abs(Math.abs(x) - 2) < 0.8 ? deep : woodH));
    if (shine && t % 24 < 14) { S.spark(-9, 9, 36, 2, hex("#fff09a")); S.spark(9, 9, 36, 2, hex("#fff09a")); }
    // 松明
    for (const s of [-1, 1]) {
      const [x, y] = W(s * 21, 3);
      S.cyl(x, y, 0, 24, 1.6, 1.6, bamboo, (a, b, z) => (Math.floor(z) % 8 === 0 ? woodD : bamboo));
      S.cyl(x, y, 24, 30, 2.6, 4.8, basket, (a, b, z) => (z > 28.6 ? gold : basket));
      const p = ph * 4 + (s > 0 ? 2 : 0), sw = Math.sin(p) * 1.8, h = 11 + Math.sin(ph * 3 + s) * 2;
      S.ell(x, y, 32.5, 4.4, 4.4, 3.6, f2);
      S.loft(x + sw * 0.3, y - sw * 0.3, 33, 33 + h * 0.6, 3.8, 3.8, 1.8, 1.8, f2, (a, b, z) => (z < 35 ? f3 : f2), 7);
      S.loft(x + sw, y - sw, 33 + h * 0.6, 33 + h, 1.8, 1.8, 0.2, 0.2, f1, null, 6);
      S.ell(x + 1.4, y + 1.4, 33, 2.6, 2.6, 3.6, f3);
      S.ell(x + 2.4, y + 2.4, 32.2, 1.4, 1.4, 2, f4);
      const u = (t + (s > 0 ? 12 : 0)) % 24;
      S.dot(x + Math.sin(u * 0.5) * 2.5, y - Math.sin(u * 0.5) * 2.5, 40 + u * 0.6, u < 12 ? f3[0] : f2[0]);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tiki_statue_iso;
},
function(){
const onigawara_iso = (() => {
  // 屋根の鬼瓦　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40.7, OY = 54.4, K = 0.688;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
    }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function render(t) {
    prims = []; post = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const tile = ["#2e3448", "#465066", "#647088", "#8a96ac", "#b4c0d2", "#e4ecf8"].map(c => ramp(c, 0.5));
  const dark = flat("#161826"), fang = ramp("#f4f8ff", 0.35), tongue = ramp("#8a3c4c"), eyeW = flat("#eef2fc"), eyeF = flat("#ffe466"), pupil = flat("#1c2030");

  function build(t, S) {
    const sheen = (t / 48) * 110 - 55;
    const sil = k => (x, y, z) => {
      const d = x * 0.9 - z * 0.45 + 16 - sheen;
      return tile[Math.min(5, k + (d > 0 && d < 8 ? 1 : 0) + (d > 2.5 && d < 5 ? 1 : 0))];
    };
    // 屋根の下地と丸瓦
    S.xpr(-27, 27, [[-13, -6], [15, -6], [15, -3], [-13, 4]], tile[1], sil(1));
    const up = aim(0, 1, -0.22);
    for (let i = 0; i < 6; i++) {
      const x = -22.5 + i * 9;
      S.xf(up, [x, 3, 1]);
      S.cyl(x, 3, -12, 14, 3.8, 3.8, tile[2], (a, b, z, nx, ny, nz) => {
        if (nz > 0.5) { const r = Math.hypot(a - x, b - 3); return r < 1.4 ? tile[1] : r < 2.6 ? tile[3] : tile[2]; }
        return z > 11.5 ? tile[3] : tile[2];
      });
      S.xf(null);
    }
    // 瓦の本体
    const plate = [[-20, 2], [-24, 12], [-19, 16], [-23, 24], [-18, 29], [-19, 39], [-10, 44], [0, 47], [10, 44], [19, 39], [18, 29], [23, 24], [19, 16], [24, 12], [20, 2]];
    const P = i => plate[i];
    const rim = (x, y, z, nx, ny) => (ny > 0.5 && (Math.abs(x) > 17.5 - Math.max(0, z - 36) * 0.9 || z > 43 - Math.abs(x) * 0.35) ? sil(3)(x, y, z) : sil(2)(x, y, z));
    S.fpr(-8, 0, [P(0), P(3), P(11), P(14)], tile[2], rim);
    S.fpr(-8, 0, [P(3), P(5), P(7), P(9), P(11)], tile[2], rim);
    for (const s of [-1, 1]) {
      S.fpr(-8, 0, [[s * 19, 2], [s * 24, 12], [s * 19, 16]], tile[2], sil(2));
      S.fpr(-8, 0, [[s * 19, 16], [s * 23, 24], [s * 18, 29]], tile[2], sil(2));
      // 角
      S.chain(s < 0 ? [[-8, 0, 38], [-12, 3, 49], [-17, 4, 55], [-23, 4, 59]] : [[8, -2, 40], [13, -3, 52], [17, -6, 60], [22, -10, 65]], 3.6, 0.8, tile[4], (x, y, z) => (Math.floor(z * 0.55) % 3 === 0 ? tile[3] : tile[4]), 0.8);
      // 眉・頬・渦
      S.chain([[s * 3, 2, 30], [s * 8, 3, 34], [s * 14, 2, 33]], 2.6, 2, tile[3], sil(3), 1);
      S.ell(s * 13, 0, 18, 6.5, 4, 6, tile[2], sil(2));
      S.ell(s * 17, 0, 8, 5.6, 2.6, 5.6, tile[3], (x, y, z) => { const u = x - s * 17, v = z - 8, r = Math.hypot(u, v), k = ((r - Math.atan2(v, u * s) * 0.45) % 2.6 + 5.2) % 2.6; return k < 1 ? tile[0] : sil(3)(x, y, z); });
    }
    // 目
    const glance = t < 12 ? 0 : t < 22 ? -1.6 : t < 34 ? 1.6 : 0, flash = t >= 38 && t < 45;
    for (const s of [-1, 1]) {
      S.ell(s * 8.6, 0, 27, 5.8, 3.6, 5, tile[1], sil(1));
      S.ell(s * 8.6, 2, 27, 4.6, 3, 3.8, flash ? eyeF : eyeW, (x, y, z) => {
        const u = x - s * 8.6 - glance, v = z - 26.6;
        if (Math.hypot(u + 0.9, v - 1.1) < 0.9) return fang;
        return Math.hypot(u, v) < 2.3 ? pupil : flash ? eyeF : eyeW;
      });
      if (flash) S.spark(s * 11.5, 7, 31, t % 2 ? 2 : 3, hex("#ffe466"));
    }
    // 鼻
    S.ell(0, 2, 21, 4.6, 5, 4.4, tile[3], sil(3));
    S.ell(-4, 2.5, 19, 2.8, 3, 2.4, tile[3], sil(2));
    S.ell(4, 2.5, 19, 2.8, 3, 2.4, tile[3], sil(2));
    // 口と牙
    S.fpr(-1, 1.6, [[-13, 16], [13, 16], [9, 6], [-9, 6]], dark);
    for (let x = -6; x <= 6; x += 4) { S.box(x, 1.8, 14.6, 1.5, 0.8, 1.4, fang); S.box(x, 1.8, 7.4, 1.5, 0.8, 1.2, fang); }
    for (const s of [-1, 1]) {
      S.loft(s * 10.5, 3, 9, 16, 0.3, 0.3, 2.2, 1.8, fang, null, 6);
      S.loft(s * 6.5, 3.5, 7, 13.5, 1.9, 1.6, 0.2, 0.2, fang, null, 6);
    }
    S.ell(0, 1, 8.6, 4.4, 2.6, 1.6, tongue);
    S.chain([[-12, 2, 15.6], [0, 2.4, 17], [12, 2, 15.6]], 1.4, 1.4, tile[3], sil(3), 1);
    S.chain([[-10, 2, 6], [0, 2.4, 4.4], [10, 2, 6]], 1.8, 1.8, tile[3], sil(3), 1);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return onigawara_iso;
},
function(){
const african_wood_mask_iso = (() => {
  // 彫刻の祭礼仮面　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.5, OY = 65.7, K = 0.917;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
    }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function render(t) {
    prims = []; post = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#844420"), woodD = ramp("#5e2c14"), woodL = ramp("#a86030"), edge = flat("#3a1a0c"), stand = ramp("#5e2c14");
  const red = ramp("#d02432"), redH = ramp("#ff6a58", 0.45), cream = ramp("#f4e8c8", 0.4), white = ramp("#ffffff", 0.25), gold = ramp("#e8a418", 0.45), goldH = ramp("#fff09a", 0.3);
  const blue = ramp("#2b6fc0"), blueH = ramp("#8fd8ff", 0.35), black = flat("#1a0c08"), raff = [ramp("#c0892e"), ramp("#e8bc5c", 0.45)];

  function build(t, S) {
    const ph = t * TAU / 48, tilt = Math.sin(ph) * 0.13, lit = Math.floor(t / 8) % 6;
    const hl = (i, c, h) => (lit === i ? h : c);
    const M = Ry(tilt), pivot = [0, 0, 30];
    // 繊維の房
    for (let i = 0; i < 15; i++) {
      const a = Math.PI + 0.1 + i / 14 * (Math.PI - 0.2);
      const bx = Math.cos(a) * 14.5, bz = 27 + Math.sin(a) * 19;
      const x = bx * Math.cos(tilt) + (bz - 30) * Math.sin(tilt), z = 30 - bx * Math.sin(tilt) + (bz - 30) * Math.cos(tilt);
      const sway = Math.sin(ph + i * 0.4) * 2 - Math.cos(ph) * 1.2;
      const ex = x + Math.cos(a) * 8 + sway, ez = z - 9 - (i % 3);
      S.chain([[x, -1, z], [ex, 0, ez]], 1.5, 1.2, raff[i % 2], (u, v, w) => (w > ez + 1.6 && w < ez + 3.4 ? red : raff[i % 2]), 1.1);
    }
    S.xf(M, pivot);
    const face = (x, y, z, nx, ny) => {
      if (ny < 0.15) return woodD;
      const ax = Math.abs(x);
      if (z > 44 && z < 50) {
        const k = Math.floor((x + 100) / 4.4), f = ((x + 100) % 4.4) / 4.4;
        if (50 - z > Math.abs(f - 0.5) * 9) return k % 2 ? hl(0, red, redH) : hl(0, cream, white);
      }
      if (z > 41 && z < 43.4) return hl(1, gold, goldH);
      // 目
      const eu = ax - 7, ev = z - 36;
      if (Math.abs(eu) / 5.2 + Math.abs(ev) / 3.6 < 1) return Math.abs(ev) < 0.8 && Math.abs(eu) < 3 ? black : hl(2, cream, goldH);
      if (Math.abs(eu) / 6.2 + Math.abs(ev) / 4.6 < 1) return edge;
      // 頬の縞
      if (ax > 4.5 && z > 17 && z < 30) {
        const v = z - (30 - ax) * 0.35 - 14, k = Math.floor(v / 3.2), f = v - k * 3.2;
        if (k >= 0 && k < 4 && f < 2) return k % 2 ? hl(3, blue, blueH) : hl(3, cream, white);
      }
      // 口
      const mu = ax / 6.4 + Math.abs(z - 14.5) / 3.8;
      if (mu < 1) return Math.abs(z - 14.5) < 0.6 || Math.abs(ax - 2) < 0.5 ? black : cream;
      if (mu < 1.3) return edge;
      // 顎の点
      for (const c of [-3.6, 0, 3.6]) if (Math.hypot(x - c, z - 8.6) < 1.5) return hl(5, gold, goldH);
      return Math.abs(Math.sin(x * 0.9 + Math.sin(z * 0.2))) < 0.12 ? woodD : wood;
    };
    // 頭頂の櫛飾り
    for (const [x, h] of [[-7, 58], [0, 61], [7, 58]]) S.fpr(-3, 0.5, [[x - 3.4, 50], [x + 3.4, 50], [x, h]], woodL);
    // 面
    S.ell(0, 0, 29, 15, 8, 26, wood, face);
    // 耳と耳飾り
    for (const s of [-1, 1]) {
      S.fpr(-3, 1, [[s * 13, 28], [s * 19, 31], [s * 18, 40], [s * 13, 39]], woodL);
      S.ell(s * 16.5, 1.5, 26, 2.2, 2.2, 2.4, gold);
    }
    // 鼻筋
    S.fpr(4, 10, [[-3.4, 22], [3.4, 22], [1.4, 40], [-1.4, 40]], red, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(x) < 1 && z % 5 < 2 ? hl(4, cream, white) : hl(4, red, redH)));
    S.ell(0, 8, 22, 3.6, 2.6, 2.4, woodL);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return african_wood_mask_iso;
},
function(){
const carillon_bells_iso = (() => {
  // 鐘を連ねたカリヨン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.6, OY = 58.4, K = 0.635;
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
  // 基準色から5段階（暗→明）の色の階段。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.58, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.55), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // 画面の右方向 u・手前方向 d から床面座標を作る
  const W = (u, d) => [(u + d) * 0.7071, (d - u) * 0.7071];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // 上向きの軸を指定方向へ向ける回転
  function aim(x, y, z) { const l = Math.hypot(x, y, z); return Rax(-y, x, 0, Math.acos(z / l)); }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], lines = [], curM = null, curT = null;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  const scr = q => [Math.round(OX + K * (q[0] - q[1])), Math.round(OY + K * ((q[0] + q[1]) * 0.5 - q[2]))];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を押し出した立体。u,v は多角形を置く2軸、w は押し出す軸
  function prism(u, v, w, a, b, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const f = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      f[u] = ey / l; f[v] = -ex / l;
      pl.push(f[0], f[1], f[2], f[3]);
    }
    const t = [0, 0, 0, b], s = [0, 0, 0, -a];
    t[w] = 1; s[w] = -1;
    pl.push(t[0], t[1], t[2], t[3], s[0], s[1], s[2], s[3]);
    const vs = [];
    for (const p of P) for (const z of [a, b]) { const q = [0, 0, 0]; q[u] = p[0]; q[v] = p[1]; q[w] = z; vs.push(q); }
    const bb = bounds(vs);
    add(0, { pl, c: bb[0], r: bb[1], mat, pat });
  }
  const S = {
    // 以降の部品を pivot まわりに回転し、pivot を T へ移す
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // 上へ押し出し(xy)
    fpr(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // 手前へ押し出し(xz)
    xpr(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // 右へ押し出し(yz)
    loft(cx, cy, z0, z1, a0, b0, a1, b1, mat, pat, sides) { // 上下で大きさの違う楕円断面（衣服など奥行きの薄い筒）
      const n = sides || 12, lo = [], hi = [], pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < n; i++) {
        const c = Math.cos(i * TAU / n), s = Math.sin(i * TAU / n);
        lo.push([cx + a0 * c, cy + b0 * s, z0]); hi.push([cx + a1 * c, cy + b1 * s, z1]);
      }
      const face = (p, q, r) => {
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
        const x = u[1] * v[2] - u[2] * v[1], y = u[2] * v[0] - u[0] * v[2], z = u[0] * v[1] - u[1] * v[0], l = Math.hypot(x, y, z);
        if (l > 1e-6) pl.push(x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l);
      };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(lo[i], lo[j], hi[i]); face(lo[j], hi[j], hi[i]); }
      const bb = bounds(lo.concat(hi));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      const id = prims.length + 1;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        prims[prims.length - 1].id = id;
      }
    },
    // 1ドット幅の線（奥行き判定あり・縁取りの対象）
    line(pts, c, bias) {
      const q = pts.map(p => world(p[0], p[1], p[2]));
      lines.push([q, c, bias === undefined ? 1.5 : bias]);
    },
    // 縁取りの後に載せる光・粒
    dot(x, y, z, c, w, h) {
      const s = scr(world(x, y, z));
      post.push([s[0], s[1], c, w || 1, h || 1]);
    },
    spark(x, y, z, r, c) {
      const s = scr(world(x, y, z)), w = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        const cc = k === r && r > 1 ? c : w;
        post.push([s[0] - k, s[1], cc, 1, 1], [s[0] + k, s[1], cc, 1, 1], [s[0], s[1] - k, cc, 1, 1], [s[0], s[1] + k, cc, 1, 1]);
      }
      post.push([s[0], s[1], w, 1, 1]);
    }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap;
      if (A > 0) {
        const lo = sa > za ? sa : za;
        cap = zb <= sb; s = cap ? zb : sb;
        if (s < lo) return false;
      } else { // 傾きのゆるい円すい（傘・つば等）は解の外側が中身
        if (zb >= sb) { s = zb; cap = true; }
        else if (sa >= za) { cap = zb <= sa; s = cap ? zb : sa; }
        else return false;
      }
      if (cap) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  function render(t) {
    prims = []; post = []; lines = []; curM = null; curT = null;
    build(t, S);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [q, c, bias] of lines) {
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k], sa = scr(a), sb = scr(b);
        const n = Math.max(1, Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.round(sa[0] + (sb[0] - sa[0]) * u), y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + bias;
          if (dv < dep[i]) continue;
          dep[i] = dv; col[i] = c; lin[i] = c; oid[i] = -1;
        }
      }
    }
    // 手前の部品の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7, o = oid[i];
        if (o > 0 && ((col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d))) px[i] = lin[i];
        else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of post) {
      for (let b = 0; b < q[4]; b++) {
        for (let a = 0; a < q[3]; a++) {
          const x = q[0] + a, y = q[1] + b;
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q[2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#9c5a2a"), woodD = ramp("#743c1a"), woodL = ramp("#c88440"), teal = ramp("#2e6e78"), tealL = ramp("#46969c"), gold = ramp("#ffcb3d", 0.45);
  const bronze = ramp("#d0982c"), bronzeL = ramp("#f4c850", 0.45), bronzeD = ramp("#a86c1c"), pat = ramp("#4cac90"), iron = ramp("#8a90a8"), dk = flat("#2c2a3a"), stone = ramp("#aaa7b6");

  function build(t, S) {
    S.box(0, 0, -2, 26, 11, 2.5, stone);
    S.box(0, 0, 2, 23, 9, 1.6, woodD);
    for (const x of [-20, 20]) for (const y of [-6, 6]) S.box(x, y, 29, 1.8, 1.8, 27, wood, (a, b, z) => (Math.abs(z - 27) < 1 || Math.abs(z - 54) < 1 ? gold : wood));
    S.box(0, 0, 28, 20, 1.3, 1.3, woodL);
    for (const y of [-6, 6]) S.box(0, y, 55.5, 22, 1.5, 1.2, woodL);
    for (const x of [-20, 20]) { S.box(x, 0, 28, 1.3, 6, 1.3, woodD); S.box(x, 0, 55, 1.5, 7, 1.5, woodD); }
    S.box(0, 0, 49, 20, 1.3, 1.3, woodD);
    // 屋根
    S.xpr(-26, 26, [[-8, 56.5], [8, 56.5], [0, 66]], teal, (x, y, z, nx) => (nx > 0.5 ? tealL : Math.floor(z * 0.55) % 2 || z < 57.5 ? teal : tealL));
    S.box(0, 0, 67.2, 25, 1, 1, gold);
    S.ell(0, 0, 71, 2.4, 2.4, 2.8, gold);
    const bells = [[-12.5, 46, 4, 10, 0], [0, 46, 4, 10, 24], [12.5, 46, 4, 10, 8], [-8.5, 26, 6.4, 14, 32], [9, 26, 6.4, 14, 16]];
    for (const [x, z, w, h, start] of bells) {
      const u = (t - start + 48) % 48;
      const ang = u < 24 ? Math.sin(u * Math.PI / 5) * 0.34 * (1 - u / 24) : 0;
      const y = 3;
      S.xf(Ry(ang), [x, y, z]);
      S.cyl(x, y, z - 3, z, 0.8, 0.8, dk);
      S.ell(x, y, z - 4.5, w * 0.66, w * 0.66, w * 0.5, bronze);
      S.cyl(x, y, z - h + 2.5, z - 4.5, w * 0.82, w * 0.62, bronze, (a, b, zz) => {
        const an = Math.atan2(b - y, a - x);
        if (an > 1.7 && an < 2.15) return bronzeL;
        return Math.abs(zz - (z - h * 0.55)) < 0.9 ? pat : bronze;
      });
      S.cyl(x, y, z - h, z - h + 2.5, w * 1.12, w * 0.82, bronzeL, (a, b, zz, nx, ny, nz) => (nz < -0.5 ? bronzeD : bronzeL));
      S.xf(null);
      // 撞木（下から当てて戻る）
      const gap = u < 3 ? 0 : u < 8 ? (u - 3) * 0.7 : u < 44 ? 3.5 : (48 - u) * 0.8;
      const hx = x + w + 1.2 + gap * 0.5, hy = y + 3 + gap * 0.3, hz = z - h + 1.6;
      S.line([[hx + 1.5, hy, hz - 1], [hx + 3, hy, hz - 6]], iron[2], 2);
      S.ell(hx, hy, hz, 1.7, 1.7, 1.7, iron);
      if (u < 3) S.spark(x + w, y + 5, hz, 2, hex("#fff09a"));
      // 金の輪（画面に向かって広がる）
      if (u < 16) {
        const r = w + 1.5 + u * 0.55, c = hex(u < 7 ? "#ffe466" : "#f0a830");
        for (let i = 0; i < 40; i++) {
          const a = i * TAU / 40;
          if (Math.abs(Math.sin(a)) > 0.72 || (u > 9 && i % 2)) continue;
          const [du, dv] = W(Math.cos(a) * r, 0);
          S.dot(x + du, y + 8 + dv, z - h * 0.6 + Math.sin(a) * r, c);
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return carillon_bells_iso;
}
]);
