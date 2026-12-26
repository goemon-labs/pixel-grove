window.pixelBatch("5431-iso",[
function(){
const moccasins_iso = (() => {
  // ビーズ刺繍のモカシン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 38.9, OY = 49.9, K = 1.1;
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
    const bb = bounds(vs), c = bb[0];
    let hx = 0, hy = 0; // 画面上の実寸（走査範囲を絞る）
    for (const q of vs) {
      hx = Math.max(hx, Math.abs(q[0] - c[0] - q[1] + c[1]));
      hy = Math.max(hy, Math.abs((q[0] - c[0] + q[1] - c[1]) * 0.5 - q[2] + c[2]));
    }
    add(0, { pl, c, r: bb[1], hx, hy, mat, pat });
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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), hx: rm * 1.4143, hy: rm * 0.7072 + (z1 - z0) / 2, mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), hx: Math.hypot(rx, ry), hy: Math.hypot(rx * 0.5, ry * 0.5, rz), mat, pat });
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
      const tight = !p.M && p.hx !== undefined;
      const rx = K * (tight ? p.hx : p.r * 1.4143) + 1, ry = K * (tight ? p.hy : p.r * 1.2248) + 1;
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

  const tan = ramp("#cc8844"), tanL = ramp("#e6ab62", 0.5), sole = ramp("#6e381c"), dark = flat("#3c1c0e"), inner = ramp("#8c4c26");
  const cream = ramp("#f4ead8", 0.35), red = flat("#d02432"), blue = flat("#2b6fd8"), gold = flat("#ffcb3d"), white = flat("#ffffff");
  const fr = ramp("#e6ab62"), redR = ramp("#d02432"), blueR = ramp("#2b6fd8"), stitch = flat("#f8cd88");

  function build(t, S) {
    const ph = t * TAU / 48, step = Math.floor(t / 3) % 8;
    const shoe = (ox, oy, p) => {
      const oval = (rx, ry, cy) => { const o = []; for (let i = 0; i < 14; i++) { const a = i * TAU / 14; o.push([ox + rx * Math.cos(a), oy + cy + ry * Math.sin(a)]); } return o; };
      // 靴底と胴
      S.vpr(0, 2.5, oval(8.6, 17, 0), sole);
      S.vpr(2.5, 7, oval(8, 16.2, 0), tan, (x, y, z) => (z > 5.4 && z < 6.4 && Math.floor((x + y) * 0.55 + 100) % 2 === 0 ? stitch : tan));
      // 甲（ビーズ飾り）
      const vamp = (x, y, z) => {
        const u = x - ox, v = y - oy - 7.5, r = Math.hypot(u / 5.4, v / 6.6);
        if (r > 1.14 || z < 8) return tan;
        if (r > 0.94) return Math.floor(Math.atan2(v, u) * 5 + 20) % 2 ? stitch : dark;
        const i = ((Math.floor((Math.atan2(v, u) + Math.PI) / TAU * 8) % 8) + 8) % 8;
        if (r > 0.62) return i === step ? white : i % 2 ? blue : red;
        if (Math.abs(u) < 1.2 && Math.abs(v) < 1.6) return gold;
        if (Math.abs(u) + Math.abs(v) * 0.8 < 3.2) return i % 2 ? red : blue;
        return cream;
      };
      S.ell(ox, oy + 6, 6.5, 8, 10.4, 7.4, tan, vamp);
      // かかとと足首の折り返し
      S.cyl(ox, oy - 7, 6, 15, 7.8, 7.4, tan);
      S.cyl(ox, oy - 7, 14, 17.5, 8.6, 9, tanL, (x, y, z, nx, ny, nz) => {
        const r = Math.hypot(x - ox, y - oy + 7);
        if (nz > 0.5) return r < 6 ? dark : r < 7 ? inner : tanL;
        return Math.floor(Math.atan2(y - oy + 7, x - ox) * 8 + 40) % 4 === 0 && z < 15.5 ? sole : tanL;
      });
      // 房紐
      for (let i = 0; i < 9; i++) {
        const a = -0.5 + i * 0.36, s = Math.sin(ph * 2 + i * 0.7 + p) * 1.3;
        const x = ox + 9 * Math.cos(a), y = oy - 7 + 9 * Math.sin(a);
        S.chain([[x, y, 14.5], [x + Math.cos(a) * 1.6 + s * 0.6, y + Math.sin(a) * 1.6 - s * 0.6, 7.5]], 0.9, 0.8, fr, null, 1.4);
      }
      // 結び紐とビーズ
      const s = Math.sin(ph + p) * 1.6;
      S.ell(ox, oy + 2.5, 17.5, 2.2, 2, 1.8, redR);
      S.line([[ox, oy + 3, 18], [ox - 5 + s, oy + 8, 17], [ox - 8 + s, oy + 10, 8]], hex("#d02432"), 2);
      S.ell(ox - 8 + s, oy + 10, 7, 1.7, 1.7, 2, blueR);
      const a = step * TAU / 8 - Math.PI + TAU / 16;
      S.spark(ox + 4.4 * Math.cos(a), oy + 7.5 + 5.4 * Math.sin(a), 17, t % 3 === 1 ? 2 : 1, hex("#bfe4ff"));
    };
    shoe(-10, -3, 2);
    shoe(10, 3, 0);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return moccasins_iso;
},
function(){
const boater_hat_iso = (() => {
  // カンカン帽　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.4, OY = 51.2, K = 0.93;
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

  const straw = ramp("#dcac44"), strawD = ramp("#bd8a2c"), strawL = ramp("#f2cc68", 0.5), band = ramp("#232f66"), red = ramp("#c8222e");
  const shadow = flat("#8c92ae"), dust = hex("#c8c7d0"), gold = hex("#ffcb3d");

  function build(t, S) {
    let hop = 0, spin = 0, tilt = 0;
    if (t >= 8 && t < 36) {
      const u = (t - 8) / 28;
      hop = Math.sin(u * Math.PI) * 17; spin = u * TAU * 2; tilt = Math.sin(u * TAU) * 0.28;
    } else if (t >= 36 && t < 42) {
      hop = [0, 2, 3, 2, 1, 0][t - 36 | 0]; tilt = [0.08, 0.05, 0, -0.05, -0.02, 0][t - 36 | 0];
    }
    const sh = 1 - hop / 40;
    S.cyl(0, 0, -2, -1, 21 * sh, 21 * sh, shadow);
    const z = hop;
    S.xf(Rax(1, -1, 0, tilt), [0, 0, z + 6]);
    S.cyl(0, 0, z, z + 2.6, 24, 24, straw, (x, y, zz, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz < 0.5) return strawD;
      if (r > 22.4) return strawL;
      return Math.floor(r * 0.7) % 2 ? straw : Math.floor((Math.atan2(y, x) - spin) * 14 + 200) % 2 ? strawL : strawD;
    });
    const side = (x, y, zz, nx, ny, nz) => {
      const a = Math.atan2(y, x) - spin, r = Math.hypot(x, y);
      if (nz > 0.5) return r > 12.2 ? strawL : Math.floor(r * 0.65) % 2 ? straw : strawL;
      const h = zz - z;
      if (h < 7.5) {
        if (h > 4.4 && h < 6.2) return ((a % (TAU / 7)) + TAU / 7) % (TAU / 7) < 0.14 ? strawL : red;
        return band;
      }
      return (Math.floor(a * 14 + 100) + Math.floor(h * 0.6)) % 2 ? straw : strawD;
    };
    S.cyl(0, 0, z + 2.6, z + 14, 14.5, 14, straw, side);
    // 帯の上を回るリボンの結び目
    const ka = spin + 1.9, kx = 14.6 * Math.cos(ka), ky = 14.6 * Math.sin(ka);
    S.chain([[kx, ky, z + 6], [kx * 1.2 - ky * 0.3, ky * 1.2 + kx * 0.3, z + 2.8]], 1.8, 1.4, band);
    S.chain([[kx, ky, z + 6], [kx * 1.2 + ky * 0.3, ky * 1.2 - kx * 0.3, z + 2.8]], 1.8, 1.4, band);
    S.ell(kx, ky, z + 6.2, 2.8, 2.8, 2.6, red);
    S.xf(null);
    if (t >= 6 && t < 11) S.spark(-18, 18, 3, 1 + (t % 2 | 0), gold);
    if (t >= 36 && t < 41) { const d = t - 36; for (const s of [-1, 1]) { const [x, y] = W(s * (19 + d), 4); S.dot(x, y, -3 + d, dust, 2, 1); const [a, b] = W(s * (17 + d), 8); S.dot(a, b, -4, dust, 2, 1); } }
    if (hop === 0 && t % 16 < 6) S.spark(-5, 5, 17, t % 16 < 3 ? 1 : 2, hex("#fff09a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return boater_hat_iso;
},
function(){
const inverness_cape_iso = (() => {
  // 二重仕立てのインバネス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 46, OY = 57.5, K = 1;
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

  const cl = ramp("#bc8450", 0.5), c0 = ramp("#9a643a"), c1 = ramp("#7a4a2c"), c2 = ramp("#55311c"), line = ramp("#d8a45a", 0.5), lining = ramp("#d02432");
  const hand = ramp("#f0b890", 0.4), lapel = ramp("#d8a45a", 0.55), collar = ramp("#6e4228"), gold = ramp("#ffcb3d", 0.45), dark = flat("#2a160e"), wind = hex("#8fb6ff");

  function build(t, S) {
    const ph = t * TAU / 48;
    const lift = Math.max(0, Math.sin(ph) + 0.14 * Math.sin(ph * 4)), flut = Math.sin(ph * 3);
    const front = (x, y) => Math.atan2(y, x) - Math.PI / 2;
    const plaid = (u, z, tone) => {
      const a = ((u % 8) + 8) % 8, b = ((z % 8) + 8) % 8;
      if ((a >= 4.6 && a < 5.8) || (b >= 4.6 && b < 5.8)) return line;
      const m = (a < 2.4 ? 1 : 0) + (b < 2.4 ? 1 : 0);
      return tone ? [cl, c0, c1][m] : [c1, c2, c2][m];
    };
    S.loft(0, 0, 0, 34, 13.5, 10, 8, 6, c1, (x, y, z, nx, ny) => {
      if (ny > 0.4) {
        if (Math.abs(x) < 0.8) return dark;
        if (x > 1.6 && x < 4.4 && z < 26 && z % 6 < 2.6) return gold;
      }
      if (z < 1.6) return c2;
      return plaid(Math.abs(nx) > 0.6 ? y : x, z, 0);
    });
    for (const s of [-1, 1]) {
      S.chain([[s * 12, 0, 30], [s * 18, 3, 13]], 3.2, 3.6, c1, (x, y, z) => (z < 12.5 ? line : plaid(x, z, 0)), 1.2);
      S.ell(s * 18.5, 3.5, 9, 2.1, 2.1, 2.1, hand);
    }
    // 肩の外掛け（左右に分かれ、右側は風でめくれ上がる）
    const half = s => (x, y, z, nx, ny, nz) => {
      if (x * s < 0) return null;
      const hem = 21 + Math.abs(x) * 0.12 + Math.max(0, y) * 0.1;
      const roll = s > 0 ? lift * 3.6 : 0;
      if (nz < -0.5) return lining;
      if (z < hem) return line;
      if (z < hem + roll) return lining;
      if (ny > 0.25) {
        const open = 0.8 + Math.max(0, 37 - z) * 0.36;
        if (Math.abs(x) < open) return null;
        if (Math.abs(x) < open + 1.2) return dark;
      }
      return plaid(Math.abs(nx) > 0.6 ? y : x, z, 1);
    };
    S.loft(0, 0, 21, 38, 17.5, 12, 7, 5.5, c0, half(-1));
    S.xf(Ry(-lift * 0.5 - (lift > 0.2 ? flut * 0.04 : 0)), [2, 0, 37]);
    S.loft(0, 0, 21, 38, 17.5, 12, 7, 5.5, c0, half(1));
    S.xf(null);
    // 首と折り襟
    S.cyl(0, 0, 37, 40.5, 3.6, 3.2, collar, (x, y, z, nx, ny, nz) => (nz > 0.5 ? dark : collar));
    for (const s of [-1, 1]) S.fpr(5, 7, [[s * 0.6, 33], [s * 7, 37], [s * 5, 40], [s * 1.5, 39]], lapel);
    for (const s of [-1, 1]) S.ell(s * 2.6, 2.5, 40, 2.8, 2, 2, collar);
    // 風
    if (lift > 0.35) {
      const d = (t * 2) % 10;
      for (let i = 0; i < 6; i++) { const [x, y] = W(-28 + i + d * 0.6, 8); S.dot(x, y, 16, wind); }
      for (let i = 0; i < 4; i++) { const [x, y] = W(-26 + i + d * 0.6, 12); S.dot(x, y, 10, wind); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return inverness_cape_iso;
},
function(){
const blue_hawaii_iso = (() => {
  // 青い常夏カクテル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.8, OY = 65, K = 0.892;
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

  const blue = ramp("#2694e8"), blueD = ramp("#1b66c4"), blueL = ramp("#4cc4ff", 0.45), pale = ramp("#9ce8ff", 0.35), glass = ramp("#c4dcf6", 0.4), white = flat("#ffffff");
  const ice = ramp("#a8e4ff", 0.4), pine = ramp("#ffc21f", 0.45), rind = ramp("#8a6a12"), leaf = ramp("#46923a"), purple = ramp("#a452de"), gold = ramp("#ffcb3d", 0.45);
  const um1 = ramp("#ff4f8c", 0.45), um2 = ramp("#ffcb3d", 0.45), stick = ramp("#d29a54");

  function build(t, S) {
    const ph = t * TAU / 48;
    S.cyl(0, 0, 0, 2.4, 12, 11, glass);
    S.cyl(0, 0, 2.4, 13, 2.4, 2.4, glass);
    const body = (x, y, z) => {
      const a = Math.atan2(y, x);
      if (a > 1.95 && a < 2.2 && z > 19 && z < 31) return white;
      return z < 20 ? blueD : z > 29 + Math.sin(a * 5 + ph) * 0.8 ? blueL : blue;
    };
    S.cyl(0, 0, 12, 18, 5, 14, blue, body);
    S.cyl(0, 0, 18, 25, 14, 18, blue, body);
    S.cyl(0, 0, 25, 32, 18, 17.6, blue, body);
    S.cyl(0, 0, 32, 36, 17.6, 17, glass, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz > 0.5) {
        if (r > 15.6) return white;
        if (r > 14.4) return glass;
        return Math.sin(r * 0.9 - ph * 2) > 0.8 ? pale : blueL;
      }
      return z > 35 ? white : glass;
    });
    for (const [u, d, p, a] of [[-5, 1, 0, 0.3], [4, -5, 2, 0.9], [4, 7, 4, 1.4]]) {
      const [x, y] = W(u, d), b = Math.sin(ph * 2 + p);
      S.xf(Rax(0.3, 0.2, 1, a), [x, y, 36 + b]);
      S.box(x, y, 36.5 + b, 3.6, 3.6, 3.2, ice);
      S.xf(null);
    }
    // 泡
    for (let i = 0; i < 9; i++) {
      const z = 16 + ((t * (i % 2 + 1) * 17 / 48 + i * 5) % 17), a = 0.3 + (i * 7 % 22) / 22 * 2;
      S.dot(18.2 * Math.cos(a), 18.2 * Math.sin(a), z, hex(i % 3 ? "#9ce8ff" : "#ffffff"), i % 3 ? 1 : 2, 1);
    }
    // パイン片（左のふち）
    const [px0, py0] = W(-17, 2);
    S.xf(Rz(-Math.PI / 4), [px0, py0, 36]);
    S.fpr(py0 - 2.2, py0 + 2.2, [[px0 - 9, 46], [px0 + 5, 40], [px0 + 1, 32], [px0 - 4, 31], [px0 - 9, 36]], pine, (x, y, z) => (x < px0 - 7.2 ? rind : (Math.floor(x * 0.7) + Math.floor(z * 0.7)) % 4 === 0 ? gold : pine));
    for (const [dx, dz] of [[-9, 12], [-4, 15], [1, 10]]) S.chain([[px0 - 6, py0, 44], [px0 - 6 + dx * 0.5, py0, 44 + dz * 0.8]], 2.2, 0.5, leaf, null, 1);
    S.xf(null);
    // 紫の花
    const [fx, fy] = W(13, 9);
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + Math.sin(ph) * 0.14;
      S.ell(fx + Math.cos(a) * 4.2, fy + Math.sin(a) * 4.2, 36.5, 3.4, 3.4, 1.8, purple);
    }
    S.ell(fx, fy, 38.5, 2.2, 2.2, 1.8, gold);
    // 傘
    const [ux, uy] = W(12, -7), tx = ux + 4, ty = uy - 4;
    S.chain([[5, -2, 33], [ux, uy, 49], [tx, ty, 57]], 0.8, 0.8, stick, null, 1.1);
    const spin = t / 48 * 4;
    S.xf(Rax(1, 1, 0, 0.3), [ux, uy, 51]);
    S.cyl(ux, uy, 48, 56, 15, 1, um1, (x, y, z) => {
      const k = Math.atan2(y - uy, x - ux) / TAU * 8 + spin + 80;
      if (z < 49 + Math.abs(k - Math.floor(k) - 0.5) * 3) return z < 48.6 + Math.abs(k - Math.floor(k) - 0.5) * 2 ? null : (Math.floor(k) % 2 ? um2 : um1);
      return Math.floor(k) % 2 ? um2 : um1;
    });
    S.ell(ux, uy, 57, 1.6, 1.6, 1.8, um2);
    S.xf(null);
    if (t % 24 < 8) S.spark(-5, 18, 24, t % 24 < 4 ? 1 : 2, hex("#9ce8ff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return blue_hawaii_iso;
},
function(){
const cider_bottle_glass_iso = (() => {
  // りんごの発泡酒シードル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 32.2, OY = 64.3, K = 0.971;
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

  const cer = ramp("#dcae82"), cerD = ramp("#b9835a"), cerL = ramp("#f4d4a8", 0.45), blue = flat("#2b5fb8"), gold = ramp("#ffc52e", 0.45), goldD = ramp("#e09a14"), foam = ramp("#fff6b8", 0.25);
  const grn = ramp("#2f9450"), grnL = ramp("#5cc46c", 0.45), label = ramp("#f0dcb0", 0.4), red = ramp("#d02432"), foil = ramp("#cf8d1e"), stem = ramp("#6e3a1c"), leaf = ramp("#46923a");

  function build(t, S) {
    const ph = t * TAU / 48;
    S.cyl(0, 0, 0, 3, 8, 8, cerD);
    S.cyl(0, 0, 3, 14, 10, 18, cer, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        if (r > 15.8) return cerL;
        if (r > 14.4) return cerD;
        return Math.sin(Math.hypot(x + 3, y - 3) * 0.9 - ph * 3) > 0.75 ? foam : gold;
      }
      return (z > 8 && z < 9.6) || (z > 10.5 && z < 12 && Math.floor(Math.atan2(y, x) * 9 + 40) % 2) ? blue : cer;
    });
    // 瓶（右上で傾けて高く注ぐ）
    const [bx, by] = W(14, -5), dir = [-0.707 * 0.82, 0.707 * 0.82, -0.57];
    const bz = 40;
    S.xf(aim(dir[0], dir[1], dir[2]), [bx, by, bz]);
    S.cyl(bx, by, bz - 13, bz + 4, 7, 7, grn, (x, y, z) => {
      if (z > bz - 9 && z < bz + 1) return Math.hypot(Math.atan2(y - by, x - bx) * 7 - 5, z - bz + 4) < 3 ? red : label;
      const a = Math.atan2(y - by, x - bx);
      return a > 1.2 && a < 1.8 ? grnL : grn;
    });
    S.cyl(bx, by, bz + 4, bz + 10, 7, 2.8, grn);
    S.cyl(bx, by, bz + 10, bz + 16, 2.6, 2.6, grn, (x, y, z) => (z > bz + 14 ? foil : grnL));
    S.xf(null);
    const m = [bx + dir[0] * 16.5, by + dir[1] * 16.5, bz + dir[2] * 16.5], end = [-4, 4, 14];
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, w = Math.sin(u * 9 - ph * 4) * 0.5 * u;
      pts.push([m[0] + (end[0] - m[0]) * u + w, m[1] + (end[1] - m[1]) * u - w, m[2] + (end[2] - m[2]) * (u * u * 0.55 + u * 0.45)]);
    }
    S.chain(pts, 1.3, 1.6, gold, null, 0.9);
    for (let i = 0; i < 4; i++) { const p = pts[Math.floor((t / 3 + i * 3) % 11)]; S.dot(p[0] + 1, p[1] + 1, p[2] + 1, hex("#ffffff")); }
    // 泡
    for (let i = 0; i < 7; i++) {
      const r = 2 + Math.sin(ph * 3 + i * 2.1) * 0.8, a = i * TAU / 7;
      S.ell(end[0] + Math.cos(a) * 3.8, end[1] + Math.sin(a) * 3.8, 14.3, r, r, r * 0.8, foam);
    }
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 16) / 16, a = i * TAU / 6 + 0.4;
      S.dot(end[0] + Math.cos(a) * u * (7 + i), end[1] + Math.sin(a) * u * (7 + i), 16 + Math.sin(u * Math.PI) * (6 + i % 3 * 2), hex(i % 3 ? "#ffc52e" : "#fff6b8"), 2, 2);
    }
    // りんご
    const [ax, ay] = W(17, 10);
    S.ell(ax - 1.5, ay + 1.5, 7.5, 7, 7, 7.5, red);
    S.ell(ax + 1.5, ay - 1.5, 7.5, 7, 7, 7.5, red);
    S.chain([[ax, ay, 14], [ax + 1.5, ay - 1.5, 20]], 0.9, 0.9, stem, null, 1);
    S.ell(ax + 4, ay - 3.5, 18, 3.6, 3.6, 1.4, leaf);
    if (t % 16 < 6) S.spark(ax - 2, ay + 5, 14, t % 16 < 3 ? 1 : 2, hex("#ffffff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return cider_bottle_glass_iso;
},
function(){
const buttered_rum_iso = (() => {
  // ホットバタードラム　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 33.9, OY = 62.6, K = 0.943;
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

  const rum = ramp("#c06414"), rumL = ramp("#e48a20", 0.45), rumH = ramp("#ffc86a", 0.3), glass = ramp("#c4dcf6", 0.4), white = flat("#ffffff");
  const cin = ramp("#a85424"), cinD = ramp("#7a3416"), butter = ramp("#ffdc48", 0.4), butterD = ramp("#ffc52e", 0.45), steam = hex("#ffffff"), steam2 = hex("#c8cce4");

  function build(t, S) {
    const ph = t * TAU / 48, melt = (1 - Math.cos(ph)) / 2;
    S.cyl(0, 0, 0, 4, 15, 15.5, glass);
    S.cyl(0, 0, 4, 29, 15.5, 16, rum, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (a > 1.85 && a < 2.05 && z > 9 && z < 26) return rumH;
      if (a > 2.15 && a < 2.25 && z % 7 > 2 && z > 9 && z < 26) return rumH;
      return z > 24 ? rumL : rum;
    });
    S.cyl(0, 0, 29, 34, 16, 16.4, glass, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz > 0.5) {
        if (r > 15) return white;
        if (r > 13.6) return glass;
        if (Math.hypot(x + 2, y - 2) < 5.5 + melt * 6) return butterD;
        return rum;
      }
      return glass;
    });
    // 取っ手（画面右）
    const h = [];
    for (let i = 0; i <= 8; i++) {
      const a = -1.45 + i * 0.362, u = 15.5 + 8 * Math.cos(a);
      const [x, y] = W(u, 2);
      h.push([x, y, 18 + 10.5 * Math.sin(a)]);
    }
    S.chain(h, 2.4, 2.4, glass, null, 1);
    // 泡
    for (let i = 0; i < 7; i++) {
      const z = 6 + ((t * 16 / 48 + i * 6) % 16), a = 0.2 + (i * 5 % 7) * 0.32;
      S.dot(16.2 * Math.cos(a), 16.2 * Math.sin(a), z, hex("#ffd27a"));
    }
    // 肉桂棒
    const [a1, a2] = W(5, -4), [b1, b2] = W(18, -10);
    S.chain([[a1, a2, 32], [b1, b2, 49]], 2.6, 2.6, cin, (x, y, z) => (z > 47.5 ? cinD : cin), 1);
    S.chain([[a1 + 1, a2 + 1, 33.5], [b1 + 1, b2 + 1, 50.5]], 1, 1, cinD, null, 1);
    // 溶けるバター
    const bx = Math.sin(ph) * 1.6 - 3, size = 5.6 - melt * 2, hh = 6 - melt * 3;
    S.ell(bx, 3, 34, 6 + melt * 5, 6 + melt * 5, 1.2, butterD);
    S.xf(Rz(ph), [bx, 3, 34]);
    S.box(bx, 3, 34 + hh / 2, size, size, hh / 2 + 0.4, butter);
    S.xf(null);
    // 湯気
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 16; i++) {
        if ((i + 32 - Math.floor(t * 32 / 48) - k * 5) % 16 > 9) continue;
        const u = -11 + k * 8 + Math.sin(i * 0.42 - ph * 2 + k * 2) * 2.4;
        const [x, y] = W(u, -6);
        S.dot(x, y, 39 + i * 1.1, steam, 1, 1); S.dot(x + 0.8, y - 0.8, 39 + i * 1.1, steam2);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return buttered_rum_iso;
},
function(){
const honey_lemonade_jar_iso = (() => {
  // はちみつレモンの仕込み湯　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 34, OY = 65.3, K = 0.857;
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

  const mug = ramp("#46b4b0"), mugD = ramp("#2e8e96"), mugL = ramp("#76d4c4", 0.45), tea = ramp("#f2ae1a", 0.45), teaL = ramp("#ffc83c", 0.4);
  const lem = ramp("#ffd21f", 0.4), pith = ramp("#fff6c8", 0.2), pulp = ramp("#ffe466", 0.35), wood = ramp("#c98440"), woodD = ramp("#9c5a2a");
  const honey = ramp("#ffcb3d", 0.45), steam = hex("#ffffff"), steam2 = hex("#c8cce4");

  function build(t, S) {
    const ph = t * TAU / 48, sink = (1 - Math.cos(ph)) / 2;
    S.cyl(0, 0, 0, 3, 13, 16.5, mugD);
    S.cyl(0, 0, 3, 25, 16.5, 17, mug, (x, y, z) => {
      const a = Math.atan2(y, x), step = TAU / 9, k = ((a % step) + step * 1.5) % step - step / 2;
      const r = Math.hypot(k * 17, z - 12);
      if (r < 4.6) {
        if (r > 3.6) return mugD;
        if (r > 2.7) return pith;
        return Math.abs(Math.sin(Math.atan2(z - 12, k * 17) * 3)) < 0.3 || r < 0.8 ? pith : lem;
      }
      return z > 21.5 ? mugL : mug;
    });
    S.cyl(0, 0, 25, 28, 17, 17.2, mugL, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return mugL;
      const r = Math.hypot(x, y);
      if (r > 14.6) return mugL;
      return Math.sin(Math.hypot(x + 3, y + 3) * 0.8 - ph * 3) > 0.85 ? teaL : tea;
    });
    const h = [];
    for (let i = 0; i <= 8; i++) {
      const a = -1.45 + i * 0.362, u = 16.5 + 8 * Math.cos(a);
      const [x, y] = W(u, 2);
      h.push([x, y, 14 + 9 * Math.sin(a)]);
    }
    S.chain(h, 2.5, 2.5, mug, null, 1);
    // 輪切りレモン
    const slice = (u, d, p) => {
      const [cx, cy] = W(u, d), bob = Math.sin(ph * 2 + p) * 0.9;
      S.cyl(cx, cy, 27 + bob, 29.6 + bob, 6.6, 6.6, lem, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return lem;
        const r = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx) * 7 / TAU;
        if (r > 5.6) return lem;
        if (r > 4.4) return pith;
        return Math.abs(a - Math.round(a)) < 0.12 || r < 1.1 ? pith : pulp;
      });
    };
    slice(-7, 2, 0);
    slice(6, 6, 2);
    // 蜜すくいと金の糸
    const [hx, hy] = W(1 - sink * 1.5, -5), hz = 50 - sink * 8;
    const [ex, ey] = W(19, -9);
    S.chain([[hx, hy, hz], [ex, ey, hz + 9]], 1.6, 1.9, wood, null, 1);
    const d = [(hx - ex), (hy - ey), -9], l = Math.hypot(d[0], d[1], d[2]);
    const dir = d.map(v => v / l);
    S.xf(aim(dir[0], dir[1], dir[2]), [hx, hy, hz]);
    for (let i = 0; i < 4; i++) S.cyl(hx, hy, hz - 1 + i * 2.4, hz + 0.6 + i * 2.4, 4.8, 4.8, wood);
    S.cyl(hx, hy, hz - 1, hz + 9, 2.8, 2.8, woodD);
    S.xf(null);
    const sx = hx + dir[0] * 5, sy = hy + dir[1] * 5, sz = hz + dir[2] * 5 - 4;
    S.ell(sx, sy, sz, 2.2, 2.2, 3, honey);
    const thread = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, w = Math.sin(u * 8 - ph * 3) * 0.6 * u;
      thread.push([sx + w, sy - w, sz - 2 - (sz - 30) * u]);
    }
    S.chain(thread, 1.1, 1.1, honey, null, 0.8);
    for (let i = 0; i < 3; i++) { const p = thread[Math.floor((t / 2 + i * 4) % 11)]; S.dot(p[0] + 1, p[1] + 1, p[2], hex("#ffffff")); }
    S.ell(sx, sy, 28.2, 3.4 + Math.sin(ph * 3), 3.4 + Math.sin(ph * 3), 1, honey);
    // 湯気
    for (const [bu, p] of [[-13, 0], [-6, 2.4]]) {
      for (let i = 0; i < 17; i++) {
        if (((i + 36 - Math.floor(t * 36 / 48) + p * 3) | 0) % 18 > 11) continue;
        const a = i * 0.45 - ph * 2 + p, [x, y] = W(bu + Math.sin(a) * (1 + i * 0.16), -7);
        S.dot(x, y, 34 + i * 1.1, steam); S.dot(x + 0.8, y - 0.8, 34 + i * 1.1, steam2);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return honey_lemonade_jar_iso;
},
function(){
const lamp_alley_night_iso = (() => {
  // ガス灯の石畳路地　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.6, OY = 52, K = 0.725;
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

  const wall = ramp("#4c5288"), wallB = ramp("#424878"), mortar = ramp("#343a66"), roof = ramp("#2a2c50"), roofL = ramp("#6a70a4");
  const stone = ramp("#646c9c"), stoneD = ramp("#464c78"), edge = ramp("#8c94c8", 0.45), pool = ramp("#b09468", 0.4), pool2 = ramp("#837888", 0.45);
  const lit = flat("#ffc450"), litT = flat("#fff09a"), off = flat("#2a3058"), bar = flat("#8a4a14"), frame = flat("#14142e");
  const pole = ramp("#4a466a"), lampC = flat("#ffdc50"), lampD = flat("#ffb428"), white = flat("#ffffff"), gold = ramp("#ffcb3d"), cat = flat("#07060f");

  function build(t, S) {
    const ph = t * TAU / 48;
    const fl = [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0][t % 12 | 0];
    const [lx0, ly0] = W(10, 6);
    const paving = (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return stoneD;
      const r = Math.hypot(x - lx0, y - ly0);
      const gap = ((Math.floor(x / 5) + Math.floor(y / 5)) % 2) ? 0 : 1;
      if (((x + 100) % 5) < 0.8 || ((y + 100 + gap * 2.5) % 5) < 0.8) return r < 8 - fl ? pool2 : stoneD;
      return r < 8 - fl ? pool : r < 12 - fl ? pool2 : stone;
    };
    S.box(0, 0, -3, 22, 22, 3, stone, paving);
    // 奥へ上がる石段
    for (let i = 0; i < 5; i++) {
      const c = 6 - i * 6, z = (i + 1) * 3;
      const pts = c > 0 ? [[-13, -13], [c + 13, -13], [-13, c + 13]] : [[-13, -13], [c + 13, -13], [-13, c + 13]];
      S.vpr(z - 3, z, pts, stone, (x, y, zz, nx, ny, nz) => (nz > 0.5 ? (x + y > c - 1.6 ? edge : stone) : stoneD));
    }
    const win = (u, z, u0, z0, w, h, on) => {
      const a = u - u0, b = z - z0;
      if (a < -1 || a > w + 1 || b < -2 || b > h + 1) return null;
      if (b < 0) return roofL;
      if (a < 0 || a > w || b > h) return frame;
      if (Math.abs(a - w / 2) < 0.6 || Math.abs(b - h / 2) < 0.6) return bar;
      return on ? (b > h - 1.6 ? litT : lit) : off;
    };
    const brick = (u, z, base) => (z % 5 < 0.9 || (((u + (Math.floor(z / 5) % 2) * 4 + 100) % 8) < 0.9) ? mortar : base);
    // 左の建物（路地側は右面）
    S.box(-17.5, -1, 18, 4.5, 19, 18, wall, (x, y, z, nx, ny, nz) => {
      if (nx > 0.5) return win(y, z, -2, 20, 7, 9, true) || win(y, z, 9, 6, 7, 8, t % 48 < 30) || brick(y, z, wall);
      return brick(x, z, wallB);
    });
    S.box(-17, -1, 37.5, 5.8, 20, 1.8, roof, (x, y, z, nx, ny, nz) => (nz > 0.5 && x > -12.6 ? roofL : roof));
    // 右の建物（路地側は左面）
    S.box(5, -17.5, 15, 17, 4.5, 15, wall, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) return win(x, z, -5, 17, 7, 8, true) || win(x, z, 9, 16, 7, 8, false) || win(x, z, 9, 4, 7, 7, t % 48 > 10) || brick(x, z, wall);
      return brick(y, z, wallB);
    });
    S.box(5, -17, 31.5, 18, 5.8, 1.8, roof, (x, y, z, nx, ny, nz) => (nz > 0.5 && y > -12.6 ? roofL : roof));
    // ガス灯
    S.cyl(lx0, ly0, 0, 2.5, 3.4, 3, pole);
    S.cyl(lx0, ly0, 2.5, 26, 1.3, 1.1, pole);
    S.box(lx0, ly0, 26.5, 3.4, 3.4, 1, pole);
    S.box(lx0, ly0, 31.5, 3, 3, 4, lampD, (x, y, z, nx, ny, nz) => {
      const u = ny > 0.5 ? x - lx0 : y - ly0;
      if (Math.abs(u) > 2.2) return pole;
      if (Math.abs(u) < 0.7 && z < 33) return white;
      return fl ? lampD : lampC;
    });
    S.cyl(lx0, ly0, 35.5, 40, 5.6, 0.8, pole);
    S.ell(lx0, ly0, 40.8, 1.2, 1.2, 1.4, gold);
    for (let i = 0; i < 14; i++) {
      const a = i * TAU / 14, r = 8 - fl;
      if (i % 2 === 0) S.dot(lx0 + Math.cos(a) * r * 0.707 + Math.sin(a) * r * 0.4, ly0 - Math.cos(a) * r * 0.707 + Math.sin(a) * r * 0.4, 32 + Math.sin(a) * r * 0.8, hex("#c89848"));
    }
    // 黒猫の影
    if (t > 3 && t < 46) {
      const u = -23 + (t - 3) * 1.08, gait = Math.floor(t / 3) % 2;
      const P = (du, z) => { const [x, y] = W(u + du, 15); return [x, y, z]; };
      const e = (du, z, r) => { const p = P(du, z); S.ell(p[0], p[1], p[2], r, r, r, cat); };
      for (const du of [-3, -1, 1, 3]) e(du, 5.5, 2.8);
      e(6, 8.5, 3.2);
      S.line([P(4.6, 10), P(4.6, 14)], cat[2], 3); S.line([P(8, 10), P(8, 14)], cat[2], 3);
      [-4, -2, 2, 4].forEach((du, i) => { const s = (i + gait) % 2; S.line([P(du, 5), P(du + (s ? 1.4 : 0), 0.6)], cat[2], 3); });
      S.chain([P(-5, 6), P(-9, 9), P(-9, 14), P(-7, 16)], 0.9, 0.9, cat, null, 1);
      const a = P(5, 9), b = P(8, 9);
      S.dot(a[0] + 2.5, a[1] + 2.5, a[2], hex("#c8ff5a")); S.dot(b[0] + 2.5, b[1] + 2.5, b[2], hex("#c8ff5a"));
    }
    // 月と星
    const [mx, my] = W(-22, -8);
    S.ell(mx, my, 47, 3.2, 3.2, 3.2, flat("#fff0b0"), (x, y, z) => (x - mx - (y - my) + (z - 47) > 1.6 ? null : flat("#fff0b0")));
    for (const [u, z, p] of [[-14, 45, 0], [8, 40, 2], [19, 36, 4]]) { const [x, y] = W(u, -12); if ((t + p * 8) % 24 < 18) S.spark(x, y, z, 1, hex("#fff6d0")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lamp_alley_night_iso;
},
function(){
const lava_forge_cavern_iso = (() => {
  // 溶岩の大鍛冶洞　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 52.7, K = 0.725;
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

  const rock = ramp("#6e3c34"), rockD = ramp("#4e2a2c"), rockL = ramp("#8e5440"), glowR = ramp("#7a2c18", 0.45);
  const l0 = flat("#a81c08"), l1 = flat("#e03c08"), l2 = flat("#ff7010"), l3 = flat("#ffb020"), l4 = flat("#ffe860");
  const iron = ramp("#5c6078"), ironL = ramp("#8a90a8", 0.5), wood = ramp("#9c5a2a"), hot = flat("#ffe860"), warm = flat("#ff7010");

  function build(t, S) {
    const ph = t * TAU / 48, u = t % 24;
    const floor = (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return rockD;
      const c = x + y - 20 + Math.sin((x - y) * 0.22 + ph) * 2.2;
      if (Math.abs(c) < 8) {
        if (Math.abs(c) > 6.4) return l4;
        const v = Math.sin((x - y) * 0.36 - ph * 2 + c * 0.6) + Math.sin((x - y) * 0.15 + ph - c * 0.9);
        return v > 1.1 ? l3 : v > 0.1 ? l2 : v > -1 ? l1 : l0;
      }
      if (Math.abs(c) < 9.6) return glowR;
      return (Math.floor(x / 6) * 5 + Math.floor(y / 6) * 3) % 4 === 0 ? rockL : rock;
    };
    S.box(0, 0, -3, 22, 22, 3, rock, floor);
    // 奥の岩壁
    const wallPat = (x, y, z) => (z < 9 ? glowR : (Math.floor(z / 7) + Math.floor((x + y) / 9)) % 3 === 0 ? rockD : rock);
    const hs = [34, 27, 38, 30, 24, 18];
    for (let i = 0; i < 6; i++) {
      const v = -19 + i * 7.4;
      S.loft(-19, v, 0, hs[i], 5, 5, 3, 3.4, rock, wallPat, 7);
      S.loft(-19, v, hs[i], hs[i] + 6, 3, 3.4, 0.4, 0.4, rockL, null, 6);
      S.loft(v, -19, 0, hs[(i + 2) % 6], 5, 5, 3.4, 3, rock, wallPat, 7);
      S.loft(v, -19, hs[(i + 2) % 6], hs[(i + 2) % 6] + 5, 3.4, 3, 0.4, 0.4, rockL, null, 6);
    }
    S.loft(-19, -19, 0, 42, 7, 7, 3, 3, rockD, wallPat);
    // 鎖と輪
    for (let z = 33; z > 17; z -= 3.6) S.ell(-13, -1, z, 1.3, 1.3, 2.2, ironL);
    S.ell(-13, -1, 15.5, 3, 3, 3, iron);
    // 台座の岩と金床
    S.loft(-2, -1, 0, 7, 10, 9, 8, 7, rockL);
    S.loft(-2, -1, 7, 10, 7, 5.5, 4, 3.5, iron);
    S.box(-2, -1, 11.5, 4, 3.5, 2, iron);
    S.box(-2, -1, 16, 9.5, 5.5, 3, ironL);
    S.xf(Ry(Math.PI / 2), [-11, -1, 16.5]);
    S.cyl(-11, -1, 16.5, 25, 3.4, 0.4, ironL);
    S.xf(null);
    S.box(-1, -1, 20, 6.5, 2.4, 1, u >= 10 && u < 16 ? hot : warm);
    // 槌（右から振り下ろす）
    const ang = u < 8 ? 0.75 + u * 0.04 : u < 10 ? [0.6, 0.05][u - 8 | 0] : u < 14 ? (u - 10) * 0.03 : 0.1 + (u - 14) * 0.065;
    const p = [17, -1, 23], d = [-Math.cos(ang), 0, Math.sin(ang)];
    const h = [p[0] + d[0] * 17, p[1], p[2] + d[2] * 17];
    S.chain([p, h], 1.3, 1.3, wood, null, 0.9);
    S.xf(Ry(ang), h);
    S.box(h[0], h[1], h[2], 4, 4.2, 5, iron, (x, y, z) => (Math.abs(z - h[2]) > 3.6 ? ironL : iron));
    S.xf(null);
    // 火花
    if (u >= 10 && u < 18) {
      const k = u - 9;
      for (let i = 0; i < 11; i++) {
        const a = i * TAU / 11 + 0.3, r = k * (2 + i % 3 * 0.7);
        const x = -1 + Math.cos(a) * r, y = -1 + Math.sin(a) * r, z = 22 + k * (3 + i % 4) - k * k * 0.5;
        S.dot(x, y, z, hex(k < 4 ? "#ffffff" : "#ffe860"), 2, 2); S.dot(x - Math.cos(a), y - Math.sin(a), z - 1, hex("#ffb020"));
      }
      if (k < 3) S.spark(3, 3, 22, 4, hex("#ffe860"));
    }
    // 溶岩の泡
    for (const [bu, pz] of [[-17, 0], [13, 17], [-1, 33]]) {
      const [x, y] = W(bu, 14.2), k = (t + pz) % 24;
      if (k < 14) S.ell(x, y, 0, 1.6 + k / 6, 1.6 + k / 6, 1 + k / 5, k < 8 ? l3 : l4);
      else if (k < 19) for (const s of [-1, 0, 1]) { const [a, b] = W(bu + s * (k - 12), 14.2); S.dot(a, b, 3 + (k - 13) * 1.5 + (s === 0 ? 2 : 0), hex("#ffe860"), 2, 1); }
    }
    for (let i = 0; i < 6; i++) {
      const [x, y] = W(-22 + i * 8.6 + Math.sin(ph * 2 + i) * 2, 13);
      S.dot(x, y, 3 + ((t + i * 8) % 24) * 1.1, hex(i % 2 ? "#ffb020" : "#ff7010"), 1, 2);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lava_forge_cavern_iso;
},
function(){
const world_tree_hamlet_iso = (() => {
  // 大樹の根元の村　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 56.8, K = 0.702;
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

  const bark = ramp("#7e4c2c"), barkD = ramp("#5c3420"), barkL = ramp("#a2683a"), grass = ramp("#609c42"), soil = ramp("#6e5038"), path = ramp("#e0c890", 0.4);
  const leafA = ramp("#34823c"), leafB = ramp("#469a3e"), leafC = ramp("#2a6c3c"), leafL = ramp("#8cc850", 0.5);
  const wallH = ramp("#f2d29c", 0.45), red = ramp("#c2382a"), blue = ramp("#2b6fc0"), gold = ramp("#cf8d1e");
  const win = flat("#ffe060"), win2 = flat("#f0a830"), frame = flat("#5c3420"), door = flat("#ffcb50");

  function build(t, S) {
    const ph = t * TAU / 48;
    S.cyl(0, 0, -5, 0, 26, 27, soil);
    S.cyl(0, 0, 0, 2, 27, 25, grass, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5 && Math.abs(x - y - 2 * Math.sin((x + y) * 0.25)) < 2.6 && x + y > 14) return path;
      return grass;
    });
    // 幹と根
    const barkPat = (x, y, z) => {
      const a = Math.atan2(y + 4, x + 4);
      return Math.abs(Math.sin(a * 9 + z * 0.12)) < 0.25 ? barkD : Math.abs(Math.sin(a * 9 + z * 0.12 + 1.2)) < 0.14 ? barkL : bark;
    };
    S.cyl(-4, -4, 2, 14, 12, 7.5, bark, (x, y, z) => {
      const u = (x + 4 - (y + 4)) * 0.707, d = x + y + 8;
      if (d > 0 && Math.abs(u) < 3.6 && z < 9 + Math.sqrt(Math.max(0, 13 - u * u))) return Math.abs(u) < 0.6 || Math.abs(u) > 2.8 ? frame : door;
      return barkPat(x, y, z);
    });
    S.cyl(-4, -4, 14, 34, 7.5, 9, bark, barkPat);
    for (const [ex, ey] of [[13, -6], [-6, 13], [8, 9], [-19, 2], [2, -19]]) {
      S.chain([[-4, -4, 12], [-4 + (ex + 4) * 0.55, -4 + (ey + 4) * 0.55, 4], [ex, ey, 2]], 4, 1.4, bark, barkPat, 1.2);
    }
    // 葉の茂み
    const br = Math.sin(ph) * 0.8;
    const clumps = [[-16, 4, 36, 9, leafC], [4, -16, 36, 9, leafC], [-13, -13, 46, 12, leafA], [-4, -4, 49, 13, leafB], [-13, 9, 41, 9, leafB], [9, -13, 41, 9, leafA], [3, 3, 40, 9.5, leafA]];
    for (let i = 0; i < clumps.length; i++) {
      const [cx, cy, cz, r, m] = clumps[i], s = i % 2 ? br : -br;
      S.ell(cx + s, cy - s, cz, r, r, r * 0.74, m, (x, y, z) => {
        const k = Math.sin(x * 0.95 + z * 0.6) + Math.sin(y * 0.9 - z * 0.8);
        return k > 1.35 ? leafL : k < -1.45 ? leafC : m;
      });
    }
    // 小さな家
    const house = (u, d, s, roof, p) => {
      const [x, y] = W(u, d), on = (t + p) % 24 < 18 ? win : win2;
      S.box(x, y, 2 + s, s, s, s, wallH, (a, b, z, nx, ny) => {
        if (ny > 0.5 || nx > 0.5) {
          const v = ny > 0.5 ? a - x : b - y, r = Math.hypot(v, z - 2 - s);
          if (r < s * 0.55) return Math.abs(v) < 0.5 || Math.abs(z - 2 - s) < 0.5 ? frame : on;
          if (r < s * 0.55 + 1) return frame;
        }
        return wallH;
      });
      S.xpr(x - s - 1.2, x + s + 1.2, [[y - s - 1.6, 2 + 2 * s - 0.5], [y + s + 1.6, 2 + 2 * s - 0.5], [y, 2 + 3.3 * s]], roof, (a, b, z, nx) => (nx > 0.5 ? (Math.abs(b - y) < (2 + 3.3 * s - z) * 0.7 ? wallH : roof) : Math.floor(z * 0.9) % 2 ? roof : roof));
    };
    house(-18, 8, 5, red, 0);
    house(18, 8, 5, blue, 9);
    house(-5, 17, 3.6, gold, 17);
    // 木漏れ日
    for (const [u, z, d, p] of [[-12, 50, 8, 0], [9, 55, 2, 12], [18, 42, 6, 24], [-3, 41, 14, 36]]) {
      const k = (t + p) % 48;
      if (k < 18) { const [x, y] = W(u, d); S.spark(x, y, z, k < 5 || k > 13 ? 1 : 2, hex("#fff6a0")); }
    }
    // 蛍
    for (let i = 0; i < 9; i++) {
      const bu = [-24, -13, -9, 7, 13, 24, 9, -20, 21][i], bz = [14, 20, 25, 18, 26, 17, 8, 5, 4][i];
      const [x, y] = W(bu + Math.sin(ph + i * 2.3) * 3, 14), z = bz + Math.cos(ph * 2 + i) * 2;
      if ((t + i * 5) % 16 < 11) {
        S.dot(x, y, z, hex("#f4ff8c"));
        if ((t + i * 5) % 16 < 6) { S.dot(x + 0.8, y - 0.8, z, hex("#b8e040")); S.dot(x - 0.8, y + 0.8, z, hex("#b8e040")); S.dot(x, y, z + 1.2, hex("#b8e040")); S.dot(x, y, z - 1.2, hex("#b8e040")); }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return world_tree_hamlet_iso;
}
]);
