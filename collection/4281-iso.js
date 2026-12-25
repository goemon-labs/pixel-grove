window.pixelBatch("4281-iso",[
function(){
const solar_bobble_doll_iso = (() => {
  // ソーラー首振り人形　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 61, K = 1.04;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul3(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function ngon(cx, cy, r, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + r * Math.cos(i * TAU / n), cy + r * Math.sin(i * TAU / n)]); return p; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = [0, 0, 0], baseM = null, gid = 0, nid = 0;
  function world(p) { // 部品座標 → 立体空間
    let q = curM ? add3(ap(curM, p), curT) : p;
    return baseM ? ap(baseM, q) : q;
  }
  function total() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function add(o, c, r, M, t) {
    o.M = M; o.t = t; o.r = r; o.id = gid || ++nid;
    o.bc = M ? add3(ap(M, c), t) : c;
    prims.push(o);
  }
  function addCur(o, c, r) { const M = total(); add(o, c, r, M, M ? world([0, 0, 0]) : null); }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の順番はどちら回りでもよい）
  function sides(pts, axis) {
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const w = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = w * ey / l, b = -w * ex / l, d = a * p[0] + b * p[1];
      if (axis === 0) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) {
    const cap = axis === 0 ? [0, 0, 1, hi, 0, 0, -1, -lo] : axis === 1 ? [0, 1, 0, hi, 0, -1, 0, -lo] : [1, 0, 0, hi, -1, 0, 0, -lo];
    const at = (p, h) => axis === 0 ? [p[0], p[1], h] : axis === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => at(p, lo)).concat(pts.map(p => at(p, hi))));
    addCur({ k: 0, pl: sides(pts, axis).concat(cap), mat, pat }, c, r);
  }

  const S = {
    base(M) { baseM = M; },
    xf(M, pivot, T) { // pivot を中心に回して T だけ動かす
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = add3(sub3(p, ap(M, p)), T || [0, 0, 0]);
    },
    group(fn) { gid = ++nid; fn(); gid = 0; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      addCur({ k: 0, pl, mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦に伸びる角柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（xz多角形）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（yz多角形）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addCur({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    rod(p0, p1, r0, r1, mat, pat) { // 任意の向きの丸棒。模様の lz は p0 からの長さ
      const d = sub3(p1, p0), L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], M = total();
      add({ k: 1, q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat }, [0, 0, L / 2], Math.hypot(Math.max(r0, r1), L / 2), M ? mul(M, R) : R, world(p0));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addCur({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・管・輪）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub3(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), own = !gid;
      if (own) gid = ++nid;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, q = add3(pts[i], mul3(sub3(pts[i + 1], pts[i]), k)), r = r0 + (r1 - r0) * j / n;
        S.ell(q[0], q[1], q[2], r, r, r, mat, pat);
      }
      if (own) gid = 0;
    },
    proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, c, w = 1, h = 1) { post.push([Math.round(x), Math.round(y), c, w, h, 1e9]); }, // 画面の点
    dot3(p, c, w = 1, h = 1) { // 立体に隠れる点
      const q = world(p), s = S.proj(p);
      post.push([s[0], s[1], c, w, h, q[0] + q[1] + q[2] + 2]);
    },
    line3(a, b, c, w = 1) {
      const s = S.proj(a), e = S.proj(b), n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) S.dot3(add3(a, mul3(sub3(b, a), i / n)), c, w, w);
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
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
      if (D < 0 || A < 1e-9) return false;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = [0, 0, 0]; baseM = null; gid = 0; nid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1, M = p.M;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, o = oid[i];
          const edge = (oid[l] !== o && dep[l] > z) || (oid[r] !== o && dep[r] > z) || (oid[u] !== o && dep[u] > z) || (oid[d] !== o && dep[d] > z);
          px[i] = edge ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const [x0, y0, c, w, h, d] of post) {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (d < 1e9 && col[i] && dep[i] > d) continue;
          px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const stand = ramp("#9aa4bd"), standD = ramp("#6f7590"), cell = ramp("#2b4c96", 0.45), cellL = ramp("#3579cc"), shine = ramp("#b4e8ff", 0.2), line = ramp("#c6d0e2");
  const shirt = ramp("#3a9e42"), jeans = ramp("#3579cc"), skin = ramp("#f6cda0", 0.38), shoe = ramp("#9a5529"), petal = ramp("#ffcb3d", 0.4), petalD = ramp("#f0a21e", 0.45), seed = ramp("#8a4a22");
  const ink = flat("#251728"), white = flat("#ffffff"), pink = flat("#ff9ab0"), mouth = flat("#a3162a");
  function build(t, S) {
    const ang = [0, 0.11, 0.19, 0.23, 0.19, 0.11, 0, -0.11, -0.19, -0.23, -0.19, -0.11][t % 12];
    const panel = (u, v) => {
      if (((u + 40) % 6) < 0.9 || ((v + 40) % 4) < 0.8) return line;
      const s = ((u + v * 2 - t * 2) % 48 + 48) % 48;
      return s < 4 ? shine : s < 9 ? cellL : cell;
    };
    S.box(0, 0, 5, 14, 14, 5, stand, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.max(Math.abs(x), Math.abs(y)) > 12 ? stand : panel(x, y);
      if (z < 2) return standD;
      const u = ny > 0.5 ? x : y;
      return Math.abs(u) < 11.5 && z < 8.5 ? panel(u, z) : stand;
    });
    S.base(Rz(0.95));
    for (const s of [-1, 1]) {
      S.rod([0, s * 3, 16], [6, s * 6, 12.5], 2.6, 2.6, jeans);
      S.ell(8, s * 6.5, 12.4, 3.6, 2.8, 2.4, shoe);
    }
    S.ell(0, 0, 18, 6, 7, 6.6, shirt, (x, y, z, nx) => z < 17 || (nx > 0.4 && Math.abs(y) < 3.5 && z < 21) ? jeans : shirt);
    for (const s of [-1, 1]) {
      S.ell(5.7, s * 3.2, 20.5, 0.8, 0.9, 0.9, petal);
      S.rod([0, s * 6, 21], [3, s * 11, 16], 2.2, 2, shirt);
      S.ell(3.4, s * 11.6, 15.2, 2.3, 2.3, 2.3, skin);
    }
    S.cyl(0, 0, 23, 24.4, 3.4, 3.4, stand);
    S.cyl(0, 0, 25.4, 26.8, 3.4, 3.4, stand);
    // 向日葵帽の頭
    S.xf(Rx(ang), [0, 0, 26]);
    const c = 37;
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + 0.26, y = Math.cos(a), z = Math.sin(a);
      S.rod([-0.5 - (k % 2), y * 8, c + z * 8], [-0.5 - (k % 2), y * 15, c + z * 15], 3.6, 1, k % 2 ? petalD : petal);
    }
    S.ell(-2, 0, c, 6, 11, 11, seed, (x, y, z) => (Math.floor(y * 0.9 + 30) + Math.floor(z * 0.9 + 30)) % 3 === 0 ? petalD : seed);
    S.ell(2, 0, c - 2, 7, 8.6, 8.4, skin);
    S.ell(3, 0, c + 4.4, 6, 7.2, 3.4, seed);
    for (const s of [-1, 1]) {
      if (t % 24 === 20 || t % 24 === 21) S.box(8.8, s * 3.3, c - 2.5, 0.5, 1.7, 0.5, ink);
      else {
        S.ell(8.4, s * 3.3, c - 2, 0.9, 1.4, 2.2, ink);
        S.ell(9.2, s * 3.3 + 0.4, c - 1, 0.5, 0.6, 0.6, white);
      }
      S.ell(7.6, s * 5.6, c - 5, 1.1, 1.6, 1, pink);
    }
    S.ell(8.6, 0, c - 6, 0.8, 1.8, 1, mouth);
    S.xf(null);
    if (t % 24 < 8) S.spark(65, 52, 2 + (t % 8 > 3 ? 1 : 0), hex("#ffcb3d"));
    if (t % 24 >= 12 && t % 24 < 20) S.spark(14, 50, 2, hex("#ffcb3d"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return solar_bobble_doll_iso;
},
function(){
const snowy_japanese_garden_iso = (() => {
  // 雪見の日本庭園　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 55.9, K = 0.858;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul3(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function ngon(cx, cy, r, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + r * Math.cos(i * TAU / n), cy + r * Math.sin(i * TAU / n)]); return p; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = [0, 0, 0], baseM = null, gid = 0, nid = 0;
  function world(p) { // 部品座標 → 立体空間
    let q = curM ? add3(ap(curM, p), curT) : p;
    return baseM ? ap(baseM, q) : q;
  }
  function total() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function add(o, c, r, M, t) {
    o.M = M; o.t = t; o.r = r; o.id = gid || ++nid;
    o.bc = M ? add3(ap(M, c), t) : c;
    prims.push(o);
  }
  function addCur(o, c, r) { const M = total(); add(o, c, r, M, M ? world([0, 0, 0]) : null); }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の順番はどちら回りでもよい）
  function sides(pts, axis) {
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const w = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = w * ey / l, b = -w * ex / l, d = a * p[0] + b * p[1];
      if (axis === 0) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) {
    const cap = axis === 0 ? [0, 0, 1, hi, 0, 0, -1, -lo] : axis === 1 ? [0, 1, 0, hi, 0, -1, 0, -lo] : [1, 0, 0, hi, -1, 0, 0, -lo];
    const at = (p, h) => axis === 0 ? [p[0], p[1], h] : axis === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => at(p, lo)).concat(pts.map(p => at(p, hi))));
    addCur({ k: 0, pl: sides(pts, axis).concat(cap), mat, pat }, c, r);
  }

  const S = {
    base(M) { baseM = M; },
    xf(M, pivot, T) { // pivot を中心に回して T だけ動かす
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = add3(sub3(p, ap(M, p)), T || [0, 0, 0]);
    },
    group(fn) { gid = ++nid; fn(); gid = 0; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      addCur({ k: 0, pl, mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦に伸びる角柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（xz多角形）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（yz多角形）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addCur({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    rod(p0, p1, r0, r1, mat, pat) { // 任意の向きの丸棒。模様の lz は p0 からの長さ
      const d = sub3(p1, p0), L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], M = total();
      add({ k: 1, q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat }, [0, 0, L / 2], Math.hypot(Math.max(r0, r1), L / 2), M ? mul(M, R) : R, world(p0));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addCur({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・管・輪）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub3(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), own = !gid;
      if (own) gid = ++nid;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, q = add3(pts[i], mul3(sub3(pts[i + 1], pts[i]), k)), r = r0 + (r1 - r0) * j / n;
        S.ell(q[0], q[1], q[2], r, r, r, mat, pat);
      }
      if (own) gid = 0;
    },
    proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, c, w = 1, h = 1) { post.push([Math.round(x), Math.round(y), c, w, h, 1e9]); }, // 画面の点
    dot3(p, c, w = 1, h = 1) { // 立体に隠れる点
      const q = world(p), s = S.proj(p);
      post.push([s[0], s[1], c, w, h, q[0] + q[1] + q[2] + 2]);
    },
    line3(a, b, c, w = 1) {
      const s = S.proj(a), e = S.proj(b), n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) S.dot3(add3(a, mul3(sub3(b, a), i / n)), c, w, w);
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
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
      if (D < 0 || A < 1e-9) return false;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = [0, 0, 0]; baseM = null; gid = 0; nid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1, M = p.M;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, o = oid[i];
          const edge = (oid[l] !== o && dep[l] > z) || (oid[r] !== o && dep[r] > z) || (oid[u] !== o && dep[u] > z) || (oid[d] !== o && dep[d] > z);
          px[i] = edge ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const [x0, y0, c, w, h, d] of post) {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (d < 1e9 && col[i] && dep[i] > d) continue;
          px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const snow = ramp("#dbe6f8", 0.36), snowS = ramp("#b4c4e4", 0.4), earth = ramp("#3b3458"), stoneD = ramp("#4a4a63"), stone = ramp("#8a93ad");
  const water = ramp("#1c2a5e", 0.4), water2 = ramp("#3579cc"), trunk = ramp("#6b3620"), pine = ramp("#23703a"), pineD = ramp("#17472f", 0.4), red = ramp("#d02432"), gold = ramp("#ffcb3d");
  const glowA = flat("#ffcb3d"), glowB = flat("#fff09a"), glowC = flat("#ffab3d");
  function build(t, S) {
    const fl = [0, 1, 2, 1, 0, 2, 1, 2][Math.floor(t / 3) % 8];
    const pond = (x, y) => Math.hypot((x - y - 4) / 19, (x + y - 6) / 14);
    S.box(0, 0, 0, 17.5, 17.5, 3, earth, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const d = pond(x, y);
        if (d < 0.86) {
          const w = x + y + Math.sin((x - y) * 0.5 + t * TAU / 24) * 1.5;
          if (Math.hypot(x - 10, y - 1) < 5 + fl && (Math.floor(w) % 3 === 0)) return gold;
          return Math.floor(w + 40) % 6 === 0 && Math.sin((x - y) * 0.7 - t * TAU / 24) > 0.3 ? water2 : water;
        }
        if (d < 1) return stone;
        return Math.sin(x * 0.45) + Math.cos(y * 0.5) < -0.7 ? snowS : snow;
      }
      return z > 1.4 + Math.sin((x + y) * 0.8) ? snow : earth;
    });
    // 松
    S.chain([[-9, -5, 3], [-11, -7, 12], [-9, -9, 20], [-8, -9, 30]], 2.6, 1.4, trunk);
    S.rod([-10, -7, 14], [-4, -12, 18], 1.2, 1, trunk);
    for (const [x, y, z, r] of [[-8, -9, 34, 7], [-13, -4, 26, 7], [-5, -13, 22, 6], [-11, -10, 18, 7]]) {
      S.ell(x, y, z, r, r, r * 0.46, pine, (lx, ly, lz, nx, ny, nz) => nz > 0.62 ? snow : lz < z - 1 || (Math.floor(lx * 1.3) + Math.floor(ly * 1.3)) % 4 === 0 ? pineD : pine);
    }
    // 赤い橋
    const deck = (u) => 4.5 + 7 * (1 - u * u);
    S.group(() => {
      for (let i = -6; i <= 6; i++) {
        const u = i / 6.3, x = i * 2.4 + 1;
        S.box(x, 6.5, deck(u) - 1, 1.3, 3.2, 0.9, red, (lx, ly, lz, nx, ny, nz) => nz > 0.5 && Math.abs(ly - 6.5) < 2.4 ? trunk : red);
      }
    });
    for (const y of [3.8, 9.2]) {
      for (let i = -12; i < 12; i++) {
        const u = i / 12.6, v = (i + 1) / 12.6;
        S.line3([i * 1.2 + 1, y, deck(u) + 4], [(i + 1) * 1.2 + 1, y, deck(v) + 4], hex(y > 6 ? "#ec3d3c" : "#a3162a"));
      }
      for (let i = -2; i <= 2; i++) {
        const u = i / 2.1, x = i * 6.6 + 1;
        S.line3([x, y, deck(u)], [x, y, deck(u) + 4], hex("#d02432"));
        if (Math.abs(i) === 2) S.ell(x, y, deck(u) + 4.6, 1.2, 1.2, 1.3, gold);
      }
    }
    // 石灯籠
    const lx = 11, ly = -8;
    S.cyl(lx, ly, 3, 5, 5, 4.4, stoneD);
    S.cyl(lx, ly, 5, 12, 2, 2, stone);
    S.box(lx, ly, 13, 4, 4, 1.2, stone);
    S.box(lx, ly, 17, 3, 3, 3, stone, (x, y, z, nx, ny) => {
      const u = nx > 0.5 ? y - ly : x - lx;
      if (Math.abs(u) < 2.2 && z > 15 && z < 19.3 && (nx > 0.5 || ny > 0.5)) return fl === 0 ? glowC : fl === 1 ? glowA : glowB;
      return stone;
    });
    S.cyl(lx, ly, 20, 24, 7, 2, stone, (x, y, z, nx, ny, nz) => z > 20.9 ? snow : stone);
    S.ell(lx, ly, 25, 2, 2, 1.8, snow);
    // 雪の小山と石
    S.ell(12, 12, 3, 4, 4, 3, stone, (x, y, z) => z > 4.4 ? snow : stone);
    S.ell(-13, 11, 3, 3.4, 3.4, 2.4, snow);
    // 月
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 17 && (x - 2) * (x - 2) + (y + 2) * (y + 2) > 9) S.dot(61 + x, 14 + y, hex(x + y < -1 ? "#fff09a" : "#ffd57a"));
    // 降る雪
    for (let i = 0; i < 40; i++) {
      const z = 46 - ((i * 29 + t * 60 / 48 * 1) % 60) * 0.72;
      const x = -15 + (i * 23) % 31 + Math.sin(t * TAU / 24 + i), y = -15 + (i * 17 + 5) % 31;
      S.dot3([x, y, z], WHITE, i % 4 ? 1 : 2, i % 4 ? 1 : 2);
      if (i % 4 !== 0) S.dot3([x, y, z - 1], hex("#9ab0dc"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return snowy_japanese_garden_iso;
},
function(){
const skyscraper_dusk_iso = (() => {
  // 摩天楼の夕暮れ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39.9, OY = 56.5, K = 0.837;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul3(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function ngon(cx, cy, r, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + r * Math.cos(i * TAU / n), cy + r * Math.sin(i * TAU / n)]); return p; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = [0, 0, 0], baseM = null, gid = 0, nid = 0;
  function world(p) { // 部品座標 → 立体空間
    let q = curM ? add3(ap(curM, p), curT) : p;
    return baseM ? ap(baseM, q) : q;
  }
  function total() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function add(o, c, r, M, t) {
    o.M = M; o.t = t; o.r = r; o.id = gid || ++nid;
    o.bc = M ? add3(ap(M, c), t) : c;
    prims.push(o);
  }
  function addCur(o, c, r) { const M = total(); add(o, c, r, M, M ? world([0, 0, 0]) : null); }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の順番はどちら回りでもよい）
  function sides(pts, axis) {
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const w = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = w * ey / l, b = -w * ex / l, d = a * p[0] + b * p[1];
      if (axis === 0) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) {
    const cap = axis === 0 ? [0, 0, 1, hi, 0, 0, -1, -lo] : axis === 1 ? [0, 1, 0, hi, 0, -1, 0, -lo] : [1, 0, 0, hi, -1, 0, 0, -lo];
    const at = (p, h) => axis === 0 ? [p[0], p[1], h] : axis === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => at(p, lo)).concat(pts.map(p => at(p, hi))));
    addCur({ k: 0, pl: sides(pts, axis).concat(cap), mat, pat }, c, r);
  }

  const S = {
    base(M) { baseM = M; },
    xf(M, pivot, T) { // pivot を中心に回して T だけ動かす
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = add3(sub3(p, ap(M, p)), T || [0, 0, 0]);
    },
    group(fn) { gid = ++nid; fn(); gid = 0; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      addCur({ k: 0, pl, mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦に伸びる角柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（xz多角形）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（yz多角形）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addCur({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    rod(p0, p1, r0, r1, mat, pat) { // 任意の向きの丸棒。模様の lz は p0 からの長さ
      const d = sub3(p1, p0), L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], M = total();
      add({ k: 1, q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat }, [0, 0, L / 2], Math.hypot(Math.max(r0, r1), L / 2), M ? mul(M, R) : R, world(p0));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addCur({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・管・輪）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub3(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), own = !gid;
      if (own) gid = ++nid;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, q = add3(pts[i], mul3(sub3(pts[i + 1], pts[i]), k)), r = r0 + (r1 - r0) * j / n;
        S.ell(q[0], q[1], q[2], r, r, r, mat, pat);
      }
      if (own) gid = 0;
    },
    proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, c, w = 1, h = 1) { post.push([Math.round(x), Math.round(y), c, w, h, 1e9]); }, // 画面の点
    dot3(p, c, w = 1, h = 1) { // 立体に隠れる点
      const q = world(p), s = S.proj(p);
      post.push([s[0], s[1], c, w, h, q[0] + q[1] + q[2] + 2]);
    },
    line3(a, b, c, w = 1) {
      const s = S.proj(a), e = S.proj(b), n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) S.dot3(add3(a, mul3(sub3(b, a), i / n)), c, w, w);
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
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
      if (D < 0 || A < 1e-9) return false;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = [0, 0, 0]; baseM = null; gid = 0; nid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1, M = p.M;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, o = oid[i];
          const edge = (oid[l] !== o && dep[l] > z) || (oid[r] !== o && dep[r] > z) || (oid[u] !== o && dep[u] > z) || (oid[d] !== o && dep[d] > z);
          px[i] = edge ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const [x0, y0, c, w, h, d] of post) {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (d < 1e9 && col[i] && dep[i] > d) continue;
          px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const sky = ["#ffd57a", "#ffab3d", "#ff7a64", "#c46cc0", "#8a4aa6", "#59307e", "#33195a"].map(flat);
  const tower = ramp("#3a2a62", 0.45), towerB = ramp("#2a2450", 0.45), roof = ramp("#59407e");
  const lit = [flat("#ffcb3d"), flat("#fff09a"), flat("#b4e8ff")], dim = flat("#1c1640");
  const river = flat("#2b2566"), river2 = flat("#4a3484"), wave = flat("#8a4aa6"), orange = flat("#ffab3d"), pale = flat("#ffd57a"), bank = ramp("#2e2a3e"), side = ramp("#1c2a5e");
  const towers = [[-12, 8, 3.2, 17], [-12, 0, 3.4, 29], [-12, -9, 3.6, 22], [-4, -12, 3.4, 33], [4, -12, 3.2, 19], [11, -12, 2.8, 13], [-4, -4, 3, 15]];
  function build(t, S) {
    const skyAt = (z, u) => {
      const v = (z - 3) / 6.2 + ((Math.floor(z) + Math.floor(u)) % 2) * 0.2;
      return sky[Math.max(0, Math.min(6, Math.floor(v)))];
    };
    const cloud = (u, z) => [[-6, 34, 8], [8, 25, 7]].some(c => Math.abs(z - c[1]) < 1.1 && Math.abs(u - c[0] - 2 * Math.sin(t * TAU / 48 + c[1])) < c[2] - Math.abs(z - c[1]) * 3);
    S.group(() => {
      S.box(-17, 0, 22, 1, 18, 20, side, (x, y, z, nx) => {
        if (nx < 0.5) return side;
        if (cloud(y, z)) return sky[3];
        return skyAt(z, y);
      });
      S.box(1, -17, 22, 17, 1, 20, side, (x, y, z, nx, ny) => {
        if (ny < 0.5) return side;
        if (Math.hypot(x - 8, z - 8) < 7) return Math.floor(z) % 3 === 0 && z < 8 ? orange : pale;
        if (cloud(x, z)) return sky[2];
        return skyAt(z, x);
      });
    });
    const shore = (x, y) => x + y;
    S.box(0, 0, -0.5, 18, 18, 2.5, side, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return side;
      const s = shore(x, y), d = x - y;
      if (s < -1) return bank;
      if (s < 1) return roof;
      const w = Math.sin(t * TAU / 12 + s * 1.3) * s / 16;
      if (Math.abs(d + w * 2) < 4.5 - s * 0.08 && Math.floor(s + 50) % 3 !== 0) return s < 12 ? pale : orange;
      for (let i = 0; i < towers.length; i++) {
        const b = towers[i], c = b[0] - b[1] + w * 2;
        if (Math.abs(d - c) < b[2] + 0.5 && s < b[3] * 0.75) {
          if (Math.floor(s + 50) % 3 === 0) break;
          const h = (i * 13 + Math.floor(s) * 7) % 48;
          return Math.abs(d - c) < 1.5 && Math.floor(s) % 2 && (t + h) % 48 < 27 ? orange : dim;
        }
      }
      return Math.floor(s + 50) % 4 === 0 && Math.sin((d + Math.floor(t / 2)) * 0.45 + s) > 0.6 ? wave : s > 14 ? river : river2;
    });
    towers.forEach((b, n) => {
      const [x, y, r, h] = b;
      S.box(x, y, h / 2 + 2, r, r, h / 2, n % 2 ? tower : towerB, (lx, ly, lz, nx, ny, nz) => {
        const base = n % 2 ? tower : towerB;
        if (nz > 0.5) return roof;
        const u = nx > 0.5 ? ly - y + r : lx - x + r;
        const row = Math.floor((lz - 3) / 3), c = Math.floor((u - 0.6) / 2);
        if (lz > h - 0.5 || lz < 3 || row < 0 || u < 0.6 || u > r * 2 - 0.6 || Math.floor(lz - 3) % 3 === 2 || Math.floor(u - 0.6) % 2) return base;
        const k = (n * 31 + row * 17 + c * 11 + row * c * 5 + (nx > 0.5 ? 23 : 0)) % 48;
        return (t + k) % 48 < 25 ? lit[k % 5 === 0 ? 2 : k % 3 ? 0 : 1] : dim;
      });
    });
    for (const [i, h] of [[1, 29], [3, 33]]) {
      const b = towers[i];
      S.rod([b[0], b[1], h + 2], [b[0], b[1], h + 7], 0.7, 0.5, towerB);
      if (t % 12 < 6) S.dot3([b[0], b[1], h + 8], hex("#ff5a5a"), 2, 2);
    }
    for (let i = 0; i < 7; i++) if ((t + i * 7) % 16 < 11) S.dot3([-15.5, -13 + i * 4.6, 34 + (i * 5) % 7], i % 2 ? hex("#f4a6d8") : WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return skyscraper_dusk_iso;
},
function(){
const underground_lake_iso = (() => {
  // 地底湖の鍾乳洞　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39.9, OY = 54.7, K = 0.896;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul3(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function ngon(cx, cy, r, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + r * Math.cos(i * TAU / n), cy + r * Math.sin(i * TAU / n)]); return p; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = [0, 0, 0], baseM = null, gid = 0, nid = 0;
  function world(p) { // 部品座標 → 立体空間
    let q = curM ? add3(ap(curM, p), curT) : p;
    return baseM ? ap(baseM, q) : q;
  }
  function total() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function add(o, c, r, M, t) {
    o.M = M; o.t = t; o.r = r; o.id = gid || ++nid;
    o.bc = M ? add3(ap(M, c), t) : c;
    prims.push(o);
  }
  function addCur(o, c, r) { const M = total(); add(o, c, r, M, M ? world([0, 0, 0]) : null); }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の順番はどちら回りでもよい）
  function sides(pts, axis) {
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const w = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = w * ey / l, b = -w * ex / l, d = a * p[0] + b * p[1];
      if (axis === 0) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) {
    const cap = axis === 0 ? [0, 0, 1, hi, 0, 0, -1, -lo] : axis === 1 ? [0, 1, 0, hi, 0, -1, 0, -lo] : [1, 0, 0, hi, -1, 0, 0, -lo];
    const at = (p, h) => axis === 0 ? [p[0], p[1], h] : axis === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => at(p, lo)).concat(pts.map(p => at(p, hi))));
    addCur({ k: 0, pl: sides(pts, axis).concat(cap), mat, pat }, c, r);
  }

  const S = {
    base(M) { baseM = M; },
    xf(M, pivot, T) { // pivot を中心に回して T だけ動かす
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = add3(sub3(p, ap(M, p)), T || [0, 0, 0]);
    },
    group(fn) { gid = ++nid; fn(); gid = 0; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      addCur({ k: 0, pl, mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦に伸びる角柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（xz多角形）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（yz多角形）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addCur({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    rod(p0, p1, r0, r1, mat, pat) { // 任意の向きの丸棒。模様の lz は p0 からの長さ
      const d = sub3(p1, p0), L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], M = total();
      add({ k: 1, q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat }, [0, 0, L / 2], Math.hypot(Math.max(r0, r1), L / 2), M ? mul(M, R) : R, world(p0));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addCur({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・管・輪）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub3(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), own = !gid;
      if (own) gid = ++nid;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, q = add3(pts[i], mul3(sub3(pts[i + 1], pts[i]), k)), r = r0 + (r1 - r0) * j / n;
        S.ell(q[0], q[1], q[2], r, r, r, mat, pat);
      }
      if (own) gid = 0;
    },
    proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, c, w = 1, h = 1) { post.push([Math.round(x), Math.round(y), c, w, h, 1e9]); }, // 画面の点
    dot3(p, c, w = 1, h = 1) { // 立体に隠れる点
      const q = world(p), s = S.proj(p);
      post.push([s[0], s[1], c, w, h, q[0] + q[1] + q[2] + 2]);
    },
    line3(a, b, c, w = 1) {
      const s = S.proj(a), e = S.proj(b), n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) S.dot3(add3(a, mul3(sub3(b, a), i / n)), c, w, w);
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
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
      if (D < 0 || A < 1e-9) return false;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = [0, 0, 0]; baseM = null; gid = 0; nid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1, M = p.M;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, o = oid[i];
          const edge = (oid[l] !== o && dep[l] > z) || (oid[r] !== o && dep[r] > z) || (oid[u] !== o && dep[u] > z) || (oid[d] !== o && dep[d] > z);
          px[i] = edge ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const [x0, y0, c, w, h, d] of post) {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (d < 1e9 && col[i] && dep[i] > d) continue;
          px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const rock = ramp("#4a4a6e"), rockD = ramp("#2e2a4a"), rockL = ramp("#6f7590"), cream = ramp("#d8cdb8", 0.46), white = ramp("#eef3fc", 0.45);
  const w0 = flat("#0f3d4a"), w1 = flat("#16687a"), w2 = flat("#22a0a4"), w3 = flat("#55d6c4"), w4 = flat("#b8fbe6"), edge = ramp("#3a3a5c");
  const stal = [[-11, 4, 17, 4], [-11, -5, 21, 3.4], [-12, -12, 14, 4.5], [-4, -12, 20, 3.4], [6, -12, 13, 3.6], [12, -12, 8, 2.6], [-12, 12, 9, 2.8]];
  function build(t, S) {
    const u = t % 48, dx = -2, dy = -2;
    const refl = [[-9, 6, 9], [7, -9, 8], [-8, -8, 12], [10, 8, 6]];
    S.box(0, 0, -0.5, 18, 18, 3, rock, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 1 ? rock : (Math.floor(x + y + z * 3 + 60) % 7 === 0 ? rockL : rockD);
      const q = Math.hypot((x - 2) / 14.5, (y - 2) / 14.5) + Math.sin(Math.atan2(y - 2, x - 2) * 5) * 0.05;
      if (q > 1) return q > 1.07 ? rock : rockL;
      const d = Math.hypot(x - dx, y - dy);
      if (u >= 16) for (let k = 0; k < 3; k++) {
        const r = (u - 16 - k * 7) * 0.55 + 1.5;
        if (r > 1.5 && r < 15 && Math.abs(d - r) < 0.75) return r < 6 ? w4 : r < 10 ? w3 : w2;
      }
      for (let n = 0; n < refl.length; n++) {
        const c = refl[n], s = (x + y) - (c[0] + c[1]), side = (x - y) - (c[0] - c[1]) + Math.sin(t * TAU / 16 + s * 1.1 + n) * 1.2;
        if (s > 2 && s < c[2] * 1.6 && Math.abs(side) < 3 * (1 - s / (c[2] * 1.8)) && Math.floor(s + 40) % 3) return w3;
      }
      if (q > 0.93) return w3;
      if (Math.floor(x + y + 50) % 5 === 0 && Math.sin((x - y) * 0.6 + t * TAU / 24 + (x + y)) > 0.7) return w2;
      return q > 0.72 ? w2 : q > 0.4 ? w1 : w0;
    });
    // 奥の岩壁
    const rough = (a, z) => (Math.floor(a * 0.45 + Math.sin(z * 0.5) + 30) + Math.floor(z * 0.3 + Math.sin(a * 0.4))) % 3;
    S.group(() => {
      S.box(-17, -1, 18, 2, 17, 17, rock, (x, y, z) => [rock, rockD, rock][rough(y, z)]);
      S.box(0, -17, 18, 17, 2, 17, rock, (x, y, z) => [rock, rockD, rockD][rough(x, z)]);
      for (let i = 0; i < 6; i++) {
        S.ell(-14, -13 + i * 6, 35 + (i % 2), 4, 4.4, 3.4, rockL);
        S.ell(-13 + i * 6, -14, 35 + ((i + 1) % 2), 4.4, 4, 3.4, rockL);
      }
    });
    // 上から垂れる石柱
    for (const [x, y, len, r] of stal) {
      S.cyl(x, y, 35 - len, 36, 0.6, r, len % 2 ? cream : white);
      S.ell(x, y, 34, r + 0.4, r + 0.4, 2, cream);
    }
    for (let i = 0; i <= 3; i++) S.ell(-12 + i * 3.3, -12 + i * 3.3, 36, 4.2 - i * 0.2, 4.2 - i * 0.2, 2.6, rockL);
    S.cyl(dx, dy, 24, 35, 0.6, 3.6, white);
    // 石筍
    for (const [x, y, h, r] of [[-12, 9, 11, 4], [-13, 14, 6, 3], [10, -11, 9, 3.6], [-7, -10, 14, 3.4]]) S.cyl(x, y, 2, 2 + h, r, 0.7, cream);
    // 水滴
    if (u < 16) {
      const z = 22.5 - u * u * 20 / 225;
      S.dot3([dx, dy, z], WHITE, 2, 2);
      S.dot3([dx, dy, z + 1.5], hex("#b4e8ff"), 1, 2);
    } else if (u < 21) {
      for (const [a, b] of [[-3, 1], [3, 0], [0, 3]]) S.dot3([dx + a, dy - a, 3 + b + (20 - u) * 0.4], WHITE);
    }
    for (let i = 0; i < 6; i++) if ((t + i * 8) % 48 < 10) {
      const p = S.proj([-8 + (i * 7) % 18, -6 + (i * 11) % 19, 4 + (i % 3) * 5]);
      S.spark(p[0], p[1], 1, hex("#55d6c4"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return underground_lake_iso;
},
function(){
const rotating_gear_floor_iso = (() => {
  // 回る歯車の足場　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40.4, OY = 49.4, K = 0.896;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul3(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function ngon(cx, cy, r, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + r * Math.cos(i * TAU / n), cy + r * Math.sin(i * TAU / n)]); return p; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = [0, 0, 0], baseM = null, gid = 0, nid = 0;
  function world(p) { // 部品座標 → 立体空間
    let q = curM ? add3(ap(curM, p), curT) : p;
    return baseM ? ap(baseM, q) : q;
  }
  function total() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function add(o, c, r, M, t) {
    o.M = M; o.t = t; o.r = r; o.id = gid || ++nid;
    o.bc = M ? add3(ap(M, c), t) : c;
    prims.push(o);
  }
  function addCur(o, c, r) { const M = total(); add(o, c, r, M, M ? world([0, 0, 0]) : null); }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の順番はどちら回りでもよい）
  function sides(pts, axis) {
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const w = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = w * ey / l, b = -w * ex / l, d = a * p[0] + b * p[1];
      if (axis === 0) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) {
    const cap = axis === 0 ? [0, 0, 1, hi, 0, 0, -1, -lo] : axis === 1 ? [0, 1, 0, hi, 0, -1, 0, -lo] : [1, 0, 0, hi, -1, 0, 0, -lo];
    const at = (p, h) => axis === 0 ? [p[0], p[1], h] : axis === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => at(p, lo)).concat(pts.map(p => at(p, hi))));
    addCur({ k: 0, pl: sides(pts, axis).concat(cap), mat, pat }, c, r);
  }

  const S = {
    base(M) { baseM = M; },
    xf(M, pivot, T) { // pivot を中心に回して T だけ動かす
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = add3(sub3(p, ap(M, p)), T || [0, 0, 0]);
    },
    group(fn) { gid = ++nid; fn(); gid = 0; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      addCur({ k: 0, pl, mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦に伸びる角柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（xz多角形）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（yz多角形）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addCur({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    rod(p0, p1, r0, r1, mat, pat) { // 任意の向きの丸棒。模様の lz は p0 からの長さ
      const d = sub3(p1, p0), L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], M = total();
      add({ k: 1, q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat }, [0, 0, L / 2], Math.hypot(Math.max(r0, r1), L / 2), M ? mul(M, R) : R, world(p0));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addCur({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・管・輪）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub3(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), own = !gid;
      if (own) gid = ++nid;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, q = add3(pts[i], mul3(sub3(pts[i + 1], pts[i]), k)), r = r0 + (r1 - r0) * j / n;
        S.ell(q[0], q[1], q[2], r, r, r, mat, pat);
      }
      if (own) gid = 0;
    },
    proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, c, w = 1, h = 1) { post.push([Math.round(x), Math.round(y), c, w, h, 1e9]); }, // 画面の点
    dot3(p, c, w = 1, h = 1) { // 立体に隠れる点
      const q = world(p), s = S.proj(p);
      post.push([s[0], s[1], c, w, h, q[0] + q[1] + q[2] + 2]);
    },
    line3(a, b, c, w = 1) {
      const s = S.proj(a), e = S.proj(b), n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) S.dot3(add3(a, mul3(sub3(b, a), i / n)), c, w, w);
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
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
      if (D < 0 || A < 1e-9) return false;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = [0, 0, 0]; baseM = null; gid = 0; nid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1, M = p.M;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, o = oid[i];
          const edge = (oid[l] !== o && dep[l] > z) || (oid[r] !== o && dep[r] > z) || (oid[u] !== o && dep[u] > z) || (oid[d] !== o && dep[d] > z);
          px[i] = edge ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const [x0, y0, c, w, h, d] of post) {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (d < 1e9 && col[i] && dep[i] > d) continue;
          px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const brass = ramp("#e0a32c"), brassD = ramp("#a86c16"), deep = ramp("#6b3620"), steel = ramp("#6f7590"), steelD = ramp("#4a4a63"), steelL = ramp("#9aa4bd");
  function build(t, S) {
    const a = t / 48 * TAU;
    const gear = (cx, cy, R, teeth, rot, z0, z1, holes) => {
      const face = (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return brassD;
        const r = Math.hypot(x - cx, y - cy);
        let q = ((Math.atan2(y - cy, x - cx) - rot) * holes / TAU) % 1;
        if (q < 0) q += 1;
        if (r > R * 0.34 && r < R * 0.68 && q > 0.2 && q < 0.8) return r < R * 0.42 || q < 0.27 ? brassD : deep;
        return Math.abs(r - R * 0.78) < 0.7 ? brassD : brass;
      };
      S.group(() => {
        S.cyl(cx, cy, z0, z1, R - 3, R - 3, brass, face);
        const w = TAU / teeth;
        for (let i = 0; i < teeth; i++) {
          const m = rot + i * w;
          const p = (r, da) => [cx + Math.cos(m + da) * r, cy + Math.sin(m + da) * r];
          S.vpr(z0, z1, [p(R - 4, -w * 0.3), p(R + 0.6, -w * 0.18), p(R + 0.6, w * 0.18), p(R - 4, w * 0.3)], brass, (x, y, z, nx, ny, nz) => nz < 0.5 ? brassD : brass);
        }
      });
    };
    const bx = -6, by = 6, sx = 11, sy = -11.5;
    // 軸の台
    for (const [x, y, r, h] of [[bx, by, 11, 14], [sx, sy, 6, 14]]) {
      S.cyl(x, y, -4, 0, r, r, steelD);
      S.cyl(x, y, 0, 2, r * 0.8, r * 0.7, steelL);
      S.cyl(x, y, 2, h - 2, r * 0.45, r * 0.45, steel);
      S.cyl(x, y, h - 2, h, r * 0.65, r * 0.65, steelL);
      for (let i = 0; i < 6; i++) S.ell(x + Math.cos(i * TAU / 6) * r * 0.8, y + Math.sin(i * TAU / 6) * r * 0.8, 0.6, 1.2, 1.2, 1.2, steelL);
    }
    gear(bx, by, 18, 12, a / 6 + 0.1, 14, 20, 6);
    gear(sx, sy, 9.5, 8, -a / 4 + 0.35, 14, 19, 4);
    for (const [x, y, r, z, sp] of [[bx, by, 5, 20, a / 6], [sx, sy, 3, 19, -a / 4]]) {
      S.cyl(x, y, z, z + 2, r, r, steelL);
      S.cyl(x, y, z + 2, z + 5, r * 0.55, r * 0.5, steel, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? steelL : steel);
      const g = sp * (r > 4 ? 6 : 4);
      S.dot3([x + Math.cos(g) * r * 0.5, y + Math.sin(g) * r * 0.5, z + 5.6], WHITE, 2, 1);
    }
    if (t % 24 < 6) S.spark(10, 30, 2 + (t % 24 > 2 ? 1 : 0), hex("#fff09a"));
    if (t % 24 >= 12 && t % 24 < 18) S.spark(68, 46, 2, hex("#fff09a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rotating_gear_floor_iso;
},
function(){
const terraced_earth_strata_iso = (() => {
  // 地層の断面　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 38, OY = 53, K = 1;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul3(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function ngon(cx, cy, r, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + r * Math.cos(i * TAU / n), cy + r * Math.sin(i * TAU / n)]); return p; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = [0, 0, 0], baseM = null, gid = 0, nid = 0;
  function world(p) { // 部品座標 → 立体空間
    let q = curM ? add3(ap(curM, p), curT) : p;
    return baseM ? ap(baseM, q) : q;
  }
  function total() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function add(o, c, r, M, t) {
    o.M = M; o.t = t; o.r = r; o.id = gid || ++nid;
    o.bc = M ? add3(ap(M, c), t) : c;
    prims.push(o);
  }
  function addCur(o, c, r) { const M = total(); add(o, c, r, M, M ? world([0, 0, 0]) : null); }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の順番はどちら回りでもよい）
  function sides(pts, axis) {
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const w = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = w * ey / l, b = -w * ex / l, d = a * p[0] + b * p[1];
      if (axis === 0) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) {
    const cap = axis === 0 ? [0, 0, 1, hi, 0, 0, -1, -lo] : axis === 1 ? [0, 1, 0, hi, 0, -1, 0, -lo] : [1, 0, 0, hi, -1, 0, 0, -lo];
    const at = (p, h) => axis === 0 ? [p[0], p[1], h] : axis === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => at(p, lo)).concat(pts.map(p => at(p, hi))));
    addCur({ k: 0, pl: sides(pts, axis).concat(cap), mat, pat }, c, r);
  }

  const S = {
    base(M) { baseM = M; },
    xf(M, pivot, T) { // pivot を中心に回して T だけ動かす
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = add3(sub3(p, ap(M, p)), T || [0, 0, 0]);
    },
    group(fn) { gid = ++nid; fn(); gid = 0; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      addCur({ k: 0, pl, mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦に伸びる角柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（xz多角形）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（yz多角形）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addCur({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    rod(p0, p1, r0, r1, mat, pat) { // 任意の向きの丸棒。模様の lz は p0 からの長さ
      const d = sub3(p1, p0), L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], M = total();
      add({ k: 1, q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat }, [0, 0, L / 2], Math.hypot(Math.max(r0, r1), L / 2), M ? mul(M, R) : R, world(p0));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addCur({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・管・輪）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub3(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), own = !gid;
      if (own) gid = ++nid;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, q = add3(pts[i], mul3(sub3(pts[i + 1], pts[i]), k)), r = r0 + (r1 - r0) * j / n;
        S.ell(q[0], q[1], q[2], r, r, r, mat, pat);
      }
      if (own) gid = 0;
    },
    proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, c, w = 1, h = 1) { post.push([Math.round(x), Math.round(y), c, w, h, 1e9]); }, // 画面の点
    dot3(p, c, w = 1, h = 1) { // 立体に隠れる点
      const q = world(p), s = S.proj(p);
      post.push([s[0], s[1], c, w, h, q[0] + q[1] + q[2] + 2]);
    },
    line3(a, b, c, w = 1) {
      const s = S.proj(a), e = S.proj(b), n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) S.dot3(add3(a, mul3(sub3(b, a), i / n)), c, w, w);
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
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
      if (D < 0 || A < 1e-9) return false;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = [0, 0, 0]; baseM = null; gid = 0; nid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1, M = p.M;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, o = oid[i];
          const edge = (oid[l] !== o && dep[l] > z) || (oid[r] !== o && dep[r] > z) || (oid[u] !== o && dep[u] > z) || (oid[d] !== o && dep[d] > z);
          px[i] = edge ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const [x0, y0, c, w, h, d] of post) {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (d < 1e9 && col[i] && dep[i] > d) continue;
          px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const grass = ramp("#6cca48"), grassD = ramp("#3a9e42"), root = ramp("#3e2019");
  const layers = [["#9a5529", "#c67c3a"], ["#cf8d1e", "#e8ac5c"], ["#6f7590", "#9aa4bd"], ["#b3362a", "#d9543a"]].map(p => p.map(h => ramp(h)));
  const shell = ramp("#ffe9cc", 0.35), shellL = ramp("#a8735a"), peb = ramp("#c6d0e2"), peb2 = ramp("#e8ac5c"), pink = ramp("#ff9ab0", 0.35), yellow = flat("#ffcb3d");
  function build(t, S) {
    const wav = (a, b) => b + Math.sin(a * 0.3 + b) * 1.5 + Math.sin(a * 0.17 + b * 2);
    S.box(0, 0, 12, 16, 16, 14, layers[0][0], (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return (Math.floor(x * 1.4 + 40) * 3 + Math.floor(y * 1.4 + 40) * 7) % 11 < 2 ? grassD : grass;
      const a = ny > 0.5 ? x : 32 - y;
      if (z > 23 - ((Math.floor(a + 40) * 7) % 5 < 2 ? 1.6 : 0)) return z > 24.5 ? grass : grassD;
      const b = [wav(a, 16.5), wav(a, 9), wav(a, 3)];
      const k = z > b[0] ? 0 : z > b[1] ? 1 : z > b[2] ? 2 : 3;
      if (b.some(v => Math.abs(z - v) < 0.6)) return root;
      const h = (Math.floor(a + 40) * 13 + Math.floor(z + 9) * 29) % 23;
      if (ny > 0.5) {
        // 貝の化石
        const u = x + 3, v = z - 8;
        const r = Math.hypot(u, v - 0.5);
        if ((r < 7 && v > -1) || (Math.abs(u) < 3 - (-1 - v) * 0.2 && v > -4 && v <= -1)) {
          const g = Math.atan2(v + 4, u) * 3.6;
          return r > 6 || Math.abs(g - Math.floor(g) - 0.5) < 0.17 ? shellL : shell;
        }
        if (Math.hypot((x - 9) / 1.5, z - 18) < 2) return peb;
      }
      if (Math.hypot((a - (ny > 0.5 ? 10 : 39)) / 1.4, z - (ny > 0.5 ? 3.5 : 12)) < 2.2) return peb;
      return layers[k][h === 0 ? 1 : h < 3 ? 0 : (b[k] !== undefined && b[k] + 1.6 > z ? 0 : (k < 3 && b[k] - z < 2.2 ? 1 : 0))];
    });
    for (const [i, p] of [[-12, -8], [-6, 3], [4, -11], [11, -2], [-2, 12], [8, 9], [-13, 11], [13, -13]].entries()) {
      const s = Math.sin(t * TAU / 24 + i);
      for (const [dx, dz] of [[-2, 4], [0, 5.5], [2, 3.5]]) S.line3([p[0], p[1], 26], [p[0] + (dx + s) * 0.6, p[1] - (dx + s) * 0.6, 26 + dz], hex(dx ? "#3a9e42" : "#b6ee6a"));
    }
    S.rod([2, -2, 26], [2, -2, 31], 0.7, 0.7, grassD);
    for (let k = 0; k < 5; k++) S.ell(2 + Math.cos(k * TAU / 5) * 2, -2 + Math.sin(k * TAU / 5) * 2, 31.5, 1.7, 1.7, 1, pink);
    S.ell(2, -2, 32.2, 1.2, 1.2, 1, yellow);
    const u = t % 24;
    if (u < 9) {
      const p = S.proj([-6, 16.5, 13]);
      S.spark(p[0], p[1], u < 3 ? 2 : u < 6 ? 4 : 2, hex("#fff09a"));
    }
    // こぼれる小石
    for (let i = 0; i < 3; i++) {
      const v = ((t + i * 16) % 48) / 48;
      S.ell(17.5 + v * (4 - i), -2 + i * 6, 23 - i * 4 - v * v * (22 - i * 4), 1.6, 1.6, 1.5, i === 1 ? peb : peb2);
    }
    for (let i = 0; i < 2; i++) {
      const v = ((t + i * 24) % 48) / 48;
      S.ell(-7 + i * 13, 17.5 + v * 2, 14 - v * v * 16, 1.4, 1.4, 1.4, peb2);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return terraced_earth_strata_iso;
},
function(){
const lotus_leaf_platform_iso = (() => {
  // 蓮の葉の足場　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39, OY = 50, K = 1;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul3(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function ngon(cx, cy, r, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + r * Math.cos(i * TAU / n), cy + r * Math.sin(i * TAU / n)]); return p; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = [0, 0, 0], baseM = null, gid = 0, nid = 0;
  function world(p) { // 部品座標 → 立体空間
    let q = curM ? add3(ap(curM, p), curT) : p;
    return baseM ? ap(baseM, q) : q;
  }
  function total() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function add(o, c, r, M, t) {
    o.M = M; o.t = t; o.r = r; o.id = gid || ++nid;
    o.bc = M ? add3(ap(M, c), t) : c;
    prims.push(o);
  }
  function addCur(o, c, r) { const M = total(); add(o, c, r, M, M ? world([0, 0, 0]) : null); }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の順番はどちら回りでもよい）
  function sides(pts, axis) {
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const w = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = w * ey / l, b = -w * ex / l, d = a * p[0] + b * p[1];
      if (axis === 0) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) {
    const cap = axis === 0 ? [0, 0, 1, hi, 0, 0, -1, -lo] : axis === 1 ? [0, 1, 0, hi, 0, -1, 0, -lo] : [1, 0, 0, hi, -1, 0, 0, -lo];
    const at = (p, h) => axis === 0 ? [p[0], p[1], h] : axis === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => at(p, lo)).concat(pts.map(p => at(p, hi))));
    addCur({ k: 0, pl: sides(pts, axis).concat(cap), mat, pat }, c, r);
  }

  const S = {
    base(M) { baseM = M; },
    xf(M, pivot, T) { // pivot を中心に回して T だけ動かす
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = add3(sub3(p, ap(M, p)), T || [0, 0, 0]);
    },
    group(fn) { gid = ++nid; fn(); gid = 0; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      addCur({ k: 0, pl, mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦に伸びる角柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（xz多角形）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（yz多角形）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addCur({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    rod(p0, p1, r0, r1, mat, pat) { // 任意の向きの丸棒。模様の lz は p0 からの長さ
      const d = sub3(p1, p0), L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], M = total();
      add({ k: 1, q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat }, [0, 0, L / 2], Math.hypot(Math.max(r0, r1), L / 2), M ? mul(M, R) : R, world(p0));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addCur({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・管・輪）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub3(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), own = !gid;
      if (own) gid = ++nid;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, q = add3(pts[i], mul3(sub3(pts[i + 1], pts[i]), k)), r = r0 + (r1 - r0) * j / n;
        S.ell(q[0], q[1], q[2], r, r, r, mat, pat);
      }
      if (own) gid = 0;
    },
    proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, c, w = 1, h = 1) { post.push([Math.round(x), Math.round(y), c, w, h, 1e9]); }, // 画面の点
    dot3(p, c, w = 1, h = 1) { // 立体に隠れる点
      const q = world(p), s = S.proj(p);
      post.push([s[0], s[1], c, w, h, q[0] + q[1] + q[2] + 2]);
    },
    line3(a, b, c, w = 1) {
      const s = S.proj(a), e = S.proj(b), n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) S.dot3(add3(a, mul3(sub3(b, a), i / n)), c, w, w);
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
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
      if (D < 0 || A < 1e-9) return false;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = [0, 0, 0]; baseM = null; gid = 0; nid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1, M = p.M;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, o = oid[i];
          const edge = (oid[l] !== o && dep[l] > z) || (oid[r] !== o && dep[r] > z) || (oid[u] !== o && dep[u] > z) || (oid[d] !== o && dep[d] > z);
          px[i] = edge ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const [x0, y0, c, w, h, d] of post) {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (d < 1e9 && col[i] && dep[i] > d) continue;
          px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const water = ramp("#3579cc"), waterD = ramp("#2b4c96"), ripple = ramp("#b4e8ff", 0.25);
  const leaf = ramp("#52b844"), leafL = ramp("#8cda55"), leafD = ramp("#23703a"), vein = ramp("#b6ee6a");
  const bead = ramp("#8fd6ff", 0.4), pink = ramp("#ff9ab0", 0.4), pinkD = ramp("#c46cc0"), stem = ramp("#3a9e42");
  function build(t, S) {
    const ph = t * TAU / 48, dy = 2 * Math.sin(ph);
    S.cyl(0, 0, -5, -1, 22.5, 24, waterD, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return waterD;
      const r = Math.hypot(x, y);
      for (let k = 0; k < 2; k++) {
        const u = ((t + k * 24) % 48) / 48;
        if (Math.abs(r - (19.5 + u * 4)) < 0.6) return ripple;
      }
      return r > 22 ? ripple : water;
    });
    const notch = -0.15;
    const cut = (x, y, r) => {
      let d = Math.atan2(y, x) - notch;
      return Math.abs(d) < 0.2 && r > 3;
    };
    const z = 5 + dy;
    S.group(() => {
      S.cyl(0, 0, z - 4, z, 15.5, 18, leafD, (x, y, lz, nx, ny, nz) => {
        const r = Math.hypot(x, y);
        if (cut(x, y, r)) return null;
        if (nz < 0.5) return leafD;
        const q = ((Math.atan2(y, x) - notch) * 11 / TAU + 11) % 1;
        if (r < 2.4) return vein;
        if (r < 15 && Math.abs(q - 0.5) * r < 1.15) return vein;
        return (x + y) < -9 ? leafL : r > 14 ? leafD : leaf;
      });
    });
    const rim = [];
    for (let i = 0; i <= 28; i++) {
      const a = notch + 0.22 + i * (TAU - 0.44) / 28;
      rim.push([Math.cos(a) * 17.6, Math.sin(a) * 17.6, z + 0.8]);
    }
    S.chain(rim, 1.8, 1.8, leafL);
    // 転がる水玉
    const x = 7 * Math.sin(ph + 1), y = -3 * Math.sin(ph + 1) + 3 * Math.cos(ph + 1);
    S.ell(x, y, z + 4, 5, 5, 4.6, bead);
    S.dot3([x - 2, y + 2, z + 8], WHITE, 3, 2);
    S.dot3([x + 3, y + 2, z + 2], WHITE);
    S.ell(-10, 7, z + 1, 1.6, 1.6, 1.4, bead);
    S.ell(4, -11, z + 1, 1.3, 1.3, 1.2, bead);
    // 蓮のつぼみ
    S.chain([[5, -21, -1], [3, -20, 10], [3, -19, 18]], 1.1, 1.1, stem);
    S.ell(3, -19, 24, 4.2, 4.2, 7, pink, (lx, ly, lz) => {
      const q = (Math.atan2(ly + 19, lx - 3) + 4) * 1.6;
      return Math.abs(q - Math.floor(q) - 0.5) < 0.14 ? pinkD : pink;
    });
    for (const [a, b] of [[-4, 1], [1, -4], [3.4, 3.4]]) S.rod([3, -19, 18], [3 + a, -19 + b, 24], 2.6, 0.6, pinkD);
    if (t % 24 < 6) S.spark(14, 58, 2, hex("#b4e8ff"));
    if (t % 24 >= 12 && t % 24 < 18) S.spark(58, 61, 2, hex("#b4e8ff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lotus_leaf_platform_iso;
},
function(){
const red_ink_pad_iso = (() => {
  // 朱肉　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39, OY = 63, K = 0.926;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul3(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function ngon(cx, cy, r, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + r * Math.cos(i * TAU / n), cy + r * Math.sin(i * TAU / n)]); return p; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = [0, 0, 0], baseM = null, gid = 0, nid = 0;
  function world(p) { // 部品座標 → 立体空間
    let q = curM ? add3(ap(curM, p), curT) : p;
    return baseM ? ap(baseM, q) : q;
  }
  function total() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function add(o, c, r, M, t) {
    o.M = M; o.t = t; o.r = r; o.id = gid || ++nid;
    o.bc = M ? add3(ap(M, c), t) : c;
    prims.push(o);
  }
  function addCur(o, c, r) { const M = total(); add(o, c, r, M, M ? world([0, 0, 0]) : null); }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の順番はどちら回りでもよい）
  function sides(pts, axis) {
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const w = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = w * ey / l, b = -w * ex / l, d = a * p[0] + b * p[1];
      if (axis === 0) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) {
    const cap = axis === 0 ? [0, 0, 1, hi, 0, 0, -1, -lo] : axis === 1 ? [0, 1, 0, hi, 0, -1, 0, -lo] : [1, 0, 0, hi, -1, 0, 0, -lo];
    const at = (p, h) => axis === 0 ? [p[0], p[1], h] : axis === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => at(p, lo)).concat(pts.map(p => at(p, hi))));
    addCur({ k: 0, pl: sides(pts, axis).concat(cap), mat, pat }, c, r);
  }

  const S = {
    base(M) { baseM = M; },
    xf(M, pivot, T) { // pivot を中心に回して T だけ動かす
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = add3(sub3(p, ap(M, p)), T || [0, 0, 0]);
    },
    group(fn) { gid = ++nid; fn(); gid = 0; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      addCur({ k: 0, pl, mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦に伸びる角柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（xz多角形）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（yz多角形）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addCur({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    rod(p0, p1, r0, r1, mat, pat) { // 任意の向きの丸棒。模様の lz は p0 からの長さ
      const d = sub3(p1, p0), L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], M = total();
      add({ k: 1, q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat }, [0, 0, L / 2], Math.hypot(Math.max(r0, r1), L / 2), M ? mul(M, R) : R, world(p0));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addCur({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・管・輪）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub3(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), own = !gid;
      if (own) gid = ++nid;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, q = add3(pts[i], mul3(sub3(pts[i + 1], pts[i]), k)), r = r0 + (r1 - r0) * j / n;
        S.ell(q[0], q[1], q[2], r, r, r, mat, pat);
      }
      if (own) gid = 0;
    },
    proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, c, w = 1, h = 1) { post.push([Math.round(x), Math.round(y), c, w, h, 1e9]); }, // 画面の点
    dot3(p, c, w = 1, h = 1) { // 立体に隠れる点
      const q = world(p), s = S.proj(p);
      post.push([s[0], s[1], c, w, h, q[0] + q[1] + q[2] + 2]);
    },
    line3(a, b, c, w = 1) {
      const s = S.proj(a), e = S.proj(b), n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) S.dot3(add3(a, mul3(sub3(b, a), i / n)), c, w, w);
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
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
      if (D < 0 || A < 1e-9) return false;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = [0, 0, 0]; baseM = null; gid = 0; nid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1, M = p.M;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, o = oid[i];
          const edge = (oid[l] !== o && dep[l] > z) || (oid[r] !== o && dep[r] > z) || (oid[u] !== o && dep[u] > z) || (oid[d] !== o && dep[d] > z);
          px[i] = edge ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const [x0, y0, c, w, h, d] of post) {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (d < 1e9 && col[i] && dep[i] > d) continue;
          px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const black = ramp("#2e2a3e"), blackL = ramp("#4a4a63"), gold = ramp("#e8ac2c"), verm = ramp("#e0362a"), vermD = ramp("#b31f24"), vermL = ramp("#ff7a64"), crest = ramp("#cf8d1e");
  function build(t, S) {
    const a = t < 28 ? 1 : t < 34 ? 1 - (t - 27) / 6 : t < 40 ? 0 : (t - 39) / 9;
    const R = 16.5;
    S.base(Rz(1.05));
    const band = (x, y, z) => {
      if (z > 8.4 || z < 2.2) return gold;
      return black;
    };
    S.group(() => {
      S.cyl(0, 0, 0, 10, R - 1, R, black, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) {
          const r = Math.hypot(x, y);
          return r > R - 2 ? gold : r > R - 3.4 ? black : vermD;
        }
        return band(x, y, z);
      });
    });
    // 朱の練り肉
    const gx = -5 + (Math.sin(t * TAU / 48) + 1) * 4.5;
    S.ell(0, 0, 9.6, R - 3.6, R - 3.6, 3, verm, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (r < 10 && Math.abs(x - gx + y * 0.3) < 1.1 && z > 11) return vermL;
      if ((Math.floor(x * 0.8 + 30) * 7 + Math.floor(y * 0.8 + 30) * 11) % 13 === 0) return vermD;
      return verm;
    });
    // 蓋（奥の蝶番を軸に開閉）
    S.xf(Ry(-a * 1.85), [-R, 0, 11]);
    S.group(() => {
      S.cyl(0, 0, 11, 16, R, R - 1, black, (x, y, z, nx, ny, nz) => {
        const r = Math.hypot(x, y);
        if (nz < -0.5) return r < R - 6 && Math.abs(x - y * 0.6 - 4) < 1.2 ? blackL : r > R - 2 ? gold : r > R - 4 ? black : r > R - 6 ? blackL : black;
        if (nz > 0.5) {
          if (r > R - 2.6) return gold;
          let q = ((Math.atan2(y, x) * 5 / TAU) % 1 + 1) % 1;
          if (r < 2.6) return verm;
          if (r < 6 + Math.abs(q - 0.5) * -5 + 2) return crest;
          return black;
        }
        return z < 12.6 ? gold : black;
      });
    });
    S.xf(null);
    S.box(-R - 0.5, 0, 10.5, 1.6, 4, 1.6, crest);
    S.box(R - 0.2, 0, 7, 1, 2.6, 1.6, crest);
    if (t < 8) {
      const p = S.proj([5, -3, 14]);
      S.spark(p[0], p[1], t < 3 ? 2 : 3, hex("#ff7a64"));
    }
    if (t >= 34 && t < 38) for (const s of [-1, 1]) {
      const p = S.proj([2, -s * 19, 13]);
      for (let i = 0; i < 4; i++) { S.dot(p[0] + s * i, p[1] - i, hex("#cf8d1e")); S.dot(p[0] + s * i, p[1] + 6 + (i >> 1), hex("#cf8d1e")); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return red_ink_pad_iso;
},
function(){
const t_square_ruler_iso = (() => {
  // T定規　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 37, OY = 44.8, K = 0.713;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul3(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function ngon(cx, cy, r, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + r * Math.cos(i * TAU / n), cy + r * Math.sin(i * TAU / n)]); return p; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = [0, 0, 0], baseM = null, gid = 0, nid = 0;
  function world(p) { // 部品座標 → 立体空間
    let q = curM ? add3(ap(curM, p), curT) : p;
    return baseM ? ap(baseM, q) : q;
  }
  function total() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function add(o, c, r, M, t) {
    o.M = M; o.t = t; o.r = r; o.id = gid || ++nid;
    o.bc = M ? add3(ap(M, c), t) : c;
    prims.push(o);
  }
  function addCur(o, c, r) { const M = total(); add(o, c, r, M, M ? world([0, 0, 0]) : null); }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の順番はどちら回りでもよい）
  function sides(pts, axis) {
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const w = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = w * ey / l, b = -w * ex / l, d = a * p[0] + b * p[1];
      if (axis === 0) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) {
    const cap = axis === 0 ? [0, 0, 1, hi, 0, 0, -1, -lo] : axis === 1 ? [0, 1, 0, hi, 0, -1, 0, -lo] : [1, 0, 0, hi, -1, 0, 0, -lo];
    const at = (p, h) => axis === 0 ? [p[0], p[1], h] : axis === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => at(p, lo)).concat(pts.map(p => at(p, hi))));
    addCur({ k: 0, pl: sides(pts, axis).concat(cap), mat, pat }, c, r);
  }

  const S = {
    base(M) { baseM = M; },
    xf(M, pivot, T) { // pivot を中心に回して T だけ動かす
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = add3(sub3(p, ap(M, p)), T || [0, 0, 0]);
    },
    group(fn) { gid = ++nid; fn(); gid = 0; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      addCur({ k: 0, pl, mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦に伸びる角柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（xz多角形）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（yz多角形）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addCur({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    rod(p0, p1, r0, r1, mat, pat) { // 任意の向きの丸棒。模様の lz は p0 からの長さ
      const d = sub3(p1, p0), L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], M = total();
      add({ k: 1, q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat }, [0, 0, L / 2], Math.hypot(Math.max(r0, r1), L / 2), M ? mul(M, R) : R, world(p0));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addCur({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・管・輪）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub3(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), own = !gid;
      if (own) gid = ++nid;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, q = add3(pts[i], mul3(sub3(pts[i + 1], pts[i]), k)), r = r0 + (r1 - r0) * j / n;
        S.ell(q[0], q[1], q[2], r, r, r, mat, pat);
      }
      if (own) gid = 0;
    },
    proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, c, w = 1, h = 1) { post.push([Math.round(x), Math.round(y), c, w, h, 1e9]); }, // 画面の点
    dot3(p, c, w = 1, h = 1) { // 立体に隠れる点
      const q = world(p), s = S.proj(p);
      post.push([s[0], s[1], c, w, h, q[0] + q[1] + q[2] + 2]);
    },
    line3(a, b, c, w = 1) {
      const s = S.proj(a), e = S.proj(b), n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) S.dot3(add3(a, mul3(sub3(b, a), i / n)), c, w, w);
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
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
      if (D < 0 || A < 1e-9) return false;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = [0, 0, 0]; baseM = null; gid = 0; nid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1, M = p.M;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, o = oid[i];
          const edge = (oid[l] !== o && dep[l] > z) || (oid[r] !== o && dep[r] > z) || (oid[u] !== o && dep[u] > z) || (oid[d] !== o && dep[d] > z);
          px[i] = edge ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const [x0, y0, c, w, h, d] of post) {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (d < 1e9 && col[i] && dep[i] > d) continue;
          px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const paper = ramp("#fff4dc", 0.3), grid = ramp("#b4d8ee", 0.3), board = ramp("#b8804a"), lead = ramp("#4a4a63");
  const glass = ramp("#8fe4e0", 0.35), glass2 = ramp("#b8fbe6", 0.3), glassL = flat("#ffffff"), mark = ramp("#2b4c96"), edgeC = ramp("#3579cc");
  const wood = ramp("#c67c3a"), woodD = ramp("#9a5529"), brass = ramp("#f0b32e"), yellow = ramp("#ffcb3d", 0.45), tip = ramp("#f6cda0"), pink = ramp("#ff9ab0"), red = flat("#d02432");
  function build(t, S) {
    const u = (t + 16) % 48;
    let y, p1 = 0, p2 = 0, pen = 0;
    if (u < 20) { y = -8; p1 = u / 19; pen = 1; }
    else if (u < 28) { p1 = 1; y = -8 + (u - 19) * 16 / 8; }
    else if (u < 44) { p1 = 1; y = 8; p2 = (u - 28) / 15; pen = 2; }
    else { p1 = 1; p2 = 1; y = 8 - (u - 43) * 16 / 4; }
    y = Math.round(y);
    const ink = (x, yy) => (Math.abs(yy + 13) < 0.9 && x > -13 && x < -13 + p1 * 28 && p1 > 0) || (Math.abs(yy - 3) < 0.9 && x > -13 && x < -13 + p2 * 28 && p2 > 0);
    const sheet = (x, yy) => ink(x, yy) ? lead : ((x + 60) % 6 < 0.9 || (yy + 60) % 6 < 0.9) ? grid : paper;
    // 製図板と用紙
    S.box(0, 0, -2.5, 17, 16, 2.5, board, (x, yy, z, nx, ny, nz) => nz > 0.5 ? (Math.abs(x) < 15 && Math.abs(yy) < 14 ? sheet(x, yy) : board) : woodD);
    for (const [a, b] of [[-14, -13], [15, -13], [15, 13], [-14, 13]]) S.ell(a, b, 0.6, 1.5, 1.5, 1.2, pink);
    // 透明な目盛り板
    S.box(2.5, y, 1.2, 20, 4, 0.9, glass, (x, yy, z, nx, ny, nz) => {
      if (nz < 0.5) return edgeC;
      const v = yy - y;
      if (v > 3.6) return edgeC;
      if (v < -3.6) return glassL;
      const s = ((x - v - t) % 48 + 48) % 48;
      if (s < 2.5) return glassL;
      if (v > 0.6 && (x + 40) % 2.6 < 1 && v > ((x + 40) % 13 < 2.6 ? 0.6 : 2)) return mark;
      if (ink(x, yy)) return mark;
      return (Math.floor(x) + Math.floor(yy) + 80) % 2 ? glass : ((x + 60) % 6 < 0.9 ? glass : glass2);
    });
    // 木の頭
    S.box(-20, y, 3, 3.4, 13, 3.2, wood, (x, yy, z, nx, ny, nz) => nz > 0.5 && (Math.abs(x + 21.2 + Math.sin(yy * 0.35) * 0.8) < 0.5 || Math.abs(x + 18.8) < 0.4) ? woodD : wood);
    for (const d of [-3, 3]) S.ell(-18, y + d, 6.2, 1.6, 1.6, 1.2, brass);
    // 鉛筆
    const pencil = (tx, ty, tz) => {
      const d = norm([0.25, -0.62, 0.75]), at = (k) => add3([tx, ty, tz], mul3(d, k));
      S.rod(at(0), at(1.8), 0.4, 0.9, lead);
      S.rod(at(1.8), at(6), 0.9, 2.5, tip);
      S.rod(at(6), at(14), 2.3, 2.3, yellow);
      S.rod(at(14), at(15.6), 2.5, 2.5, brass);
      S.rod(at(15.6), at(18), 2.3, 2.3, pink);
    };
    if (pen) {
      const p = pen === 1 ? p1 : p2;
      pencil(-13 + p * 28, pen === 1 ? -13 : 3, 0.6);
    } else {
      pencil(10, 14 + (y > 0 ? -1 : 0), 1);
      const k = u < 28 ? -1 : 1;
      for (const x of [-4, 6, 16]) S.line3([x, y + k * 7, 3], [x, y + k * 11, 3], hex("#6f7590"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return t_square_ruler_iso;
},
function(){
const alphorn_iso = (() => {
  // アルプホルン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 37.7, OY = 47.6, K = 0.702;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h), D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function hex(h) { return pack(rgb(h)); }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul3(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function ngon(cx, cy, r, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + r * Math.cos(i * TAU / n), cy + r * Math.sin(i * TAU / n)]); return p; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = [0, 0, 0], baseM = null, gid = 0, nid = 0;
  function world(p) { // 部品座標 → 立体空間
    let q = curM ? add3(ap(curM, p), curT) : p;
    return baseM ? ap(baseM, q) : q;
  }
  function total() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function add(o, c, r, M, t) {
    o.M = M; o.t = t; o.r = r; o.id = gid || ++nid;
    o.bc = M ? add3(ap(M, c), t) : c;
    prims.push(o);
  }
  function addCur(o, c, r) { const M = total(); add(o, c, r, M, M ? world([0, 0, 0]) : null); }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（頂点の順番はどちら回りでもよい）
  function sides(pts, axis) {
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const w = area < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = w * ey / l, b = -w * ex / l, d = a * p[0] + b * p[1];
      if (axis === 0) out.push(a, b, 0, d); else if (axis === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  function prism(axis, lo, hi, pts, mat, pat) {
    const cap = axis === 0 ? [0, 0, 1, hi, 0, 0, -1, -lo] : axis === 1 ? [0, 1, 0, hi, 0, -1, 0, -lo] : [1, 0, 0, hi, -1, 0, 0, -lo];
    const at = (p, h) => axis === 0 ? [p[0], p[1], h] : axis === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => at(p, lo)).concat(pts.map(p => at(p, hi))));
    addCur({ k: 0, pl: sides(pts, axis).concat(cap), mat, pat }, c, r);
  }

  const S = {
    base(M) { baseM = M; },
    xf(M, pivot, T) { // pivot を中心に回して T だけ動かす
      if (!M) { curM = null; curT = [0, 0, 0]; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = add3(sub3(p, ap(M, p)), T || [0, 0, 0]);
    },
    group(fn) { gid = ++nid; fn(); gid = 0; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      addCur({ k: 0, pl, mat, pat }, [cx, cy, cz], Math.hypot(hx, hy, hz));
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦に伸びる角柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（xz多角形）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（yz多角形）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      addCur({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
    },
    rod(p0, p1, r0, r1, mat, pat) { // 任意の向きの丸棒。模様の lz は p0 からの長さ
      const d = sub3(p1, p0), L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = norm(d), u = norm(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], M = total();
      add({ k: 1, q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat }, [0, 0, L / 2], Math.hypot(Math.max(r0, r1), L / 2), M ? mul(M, R) : R, world(p0));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      addCur({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, [cx, cy, cz], Math.max(rx, ry, rz));
    },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる（ひも・管・輪）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub3(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / Math.max(0.7, Math.min(r0, r1) * 0.8))), own = !gid;
      if (own) gid = ++nid;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, q = add3(pts[i], mul3(sub3(pts[i + 1], pts[i]), k)), r = r0 + (r1 - r0) * j / n;
        S.ell(q[0], q[1], q[2], r, r, r, mat, pat);
      }
      if (own) gid = 0;
    },
    proj(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, c, w = 1, h = 1) { post.push([Math.round(x), Math.round(y), c, w, h, 1e9]); }, // 画面の点
    dot3(p, c, w = 1, h = 1) { // 立体に隠れる点
      const q = world(p), s = S.proj(p);
      post.push([s[0], s[1], c, w, h, q[0] + q[1] + q[2] + 2]);
    },
    line3(a, b, c, w = 1) {
      const s = S.proj(a), e = S.proj(b), n = Math.max(1, Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]));
      for (let i = 0; i <= n; i++) S.dot3(add3(a, mul3(sub3(b, a), i / n)), c, w, w);
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, c2 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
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
      if (D < 0 || A < 1e-9) return false;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = [0, 0, 0]; baseM = null; gid = 0; nid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1, M = p.M;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, o = oid[i];
          const edge = (oid[l] !== o && dep[l] > z) || (oid[r] !== o && dep[r] > z) || (oid[u] !== o && dep[u] > z) || (oid[d] !== o && dep[d] > z);
          px[i] = edge ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const [x0, y0, c, w, h, d] of post) {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
          const i = y * size + x;
          if (d < 1e9 && col[i] && dep[i] > d) continue;
          px[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#c67c3a"), woodD = ramp("#9a5529"), band = ramp("#6b3620"), red = ramp("#d02432"), inside = ramp("#3e2019"), deep = flat("#151322"), steel = ramp("#c6d0e2"), white = ramp("#eef3fc", 0.3), gold = ramp("#ffcb3d");
  const waves = ["#cf8d1e", "#ff8a2a", "#ffcb3d"].map(hex);
  function build(t, S) {
    const bez = (a, b, c, u) => [0, 1, 2].map(k => (1 - u) * (1 - u) * a[k] + 2 * (1 - u) * u * b[k] + u * u * c[k]);
    const A = [-24, 13, 31], B = [7, -4, 6], C = [13, -7, 4], D = [19, -10, 19];
    const pts = [];
    for (let i = 0; i <= 14; i++) pts.push(add3(A, mul3(sub3(B, A), i / 14)));
    for (let i = 1; i <= 10; i++) pts.push(bez(B, [19, -10, -1], D, i / 10));
    const n = pts.length - 1, rad = (i) => 1.6 + Math.pow(i / n, 2.4) * 6.4;
    // 台の支え
    S.rod([-4, 2, 15], [-9, 0, 0], 1.2, 1.2, woodD);
    S.rod([-4, 2, 15], [0, 8, 0], 1.2, 1.2, woodD);
    S.group(() => {
      for (let i = 0; i < n; i++) {
        S.rod(pts[i], pts[i + 1], rad(i), rad(i + 1) + 0.1, wood);
        S.ell(pts[i][0], pts[i][1], pts[i][2], rad(i), rad(i), rad(i), wood);
      }
    });
    for (const i of [4, 8, 12, 17, 21]) {
      const d = norm(sub3(pts[i + 1], pts[i]));
      S.rod(pts[i], add3(pts[i], mul3(d, 1.8)), rad(i) + 0.7, rad(i) + 0.7, i % 8 === 4 ? red : band);
    }
    // 開いた口
    const axis = norm(sub3(pts[n], pts[n - 1])), mouth = add3(pts[n], mul3(axis, 2.4));
    S.rod(pts[n], mouth, rad(n), 9.4, woodD, (x, y, z) => {
      if (z < 2.3) return wood;
      const r = Math.hypot(x, y);
      return r > 7.8 ? gold : r > 4.6 ? inside : deep;
    });
    // 吹き口
    const d0 = norm(sub3(A, B));
    S.rod(A, add3(A, mul3(d0, 3)), 1.6, 1.6, steel);
    S.ell(A[0] + d0[0] * 4, A[1] + d0[1] * 4, A[2] + d0[2] * 4, 2.6, 2.6, 2.6, steel);
    // 花飾り
    for (const [dx, dy, dz] of [[0, 0, 0], [3, -2, 1], [-2, 2, -1]]) {
      S.ell(9 + dx, -1 + dy, 11 + dz, 2.2, 2.2, 1.8, white);
      S.ell(10 + dx, dy, 12 + dz, 1, 1, 1, gold);
    }
    // 音の輪
    const e1 = norm(cross(axis, [1, 1, 1])), e2 = cross(e1, axis);
    for (let k = 0; k < 4; k++) {
      const u = (t + k * 12) % 48, r = 5 + u * 0.22, c = add3(mouth, mul3(axis, 8 + u * 0.3));
      for (let a = 0; a < 80; a++) {
        const an = a * TAU / 80;
        const q = add3(c, add3(mul3(e1, Math.cos(an) * r), mul3(e2, Math.sin(an) * r)));
        const col = waves[u < 16 ? 0 : u < 32 ? 1 : 2];
        S.dot3(q, col, 1, u < 30 ? 2 : 1);
      }
    }
    if (t % 24 < 8) { const p = S.proj([14, -3, 27]); S.spark(p[0] + 8, p[1] + 6, 2, hex("#ffcb3d")); };
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return alphorn_iso;
}
]);
