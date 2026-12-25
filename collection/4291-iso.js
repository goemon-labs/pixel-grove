window.pixelBatch("4291-iso",[
function(){
const tabla_drums_iso = (() => {
  // タブラ　12fps・24コマ（アイソメトリック立体）
  const size = 80, N = 24, OX = 40.4, OY = 57.4, K = 0.943;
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

  const metal = ramp("#8a93ad"), wood = ramp("#c67c3a"), lace = ramp("#ffe9cc", 0.35), strap = ramp("#9a5529"), skin = ramp("#f6cda0", 0.35), skinHi = ramp("#fff6e0", 0.25), rim = ramp("#a8735a"), black = ramp("#2e2a3e");
  const cloth = ["#d02432", "#3579cc", "#ffcb3d"].map(h => ramp(h, 0.45));
  function build(t, S) {
    const hitL = t % 12 < 4, hitR = t % 12 >= 6 && t % 12 < 10;
    const drum = (cx, cy, r0, r1, r2, top, mid, mat, hit) => {
      for (let i = 0; i < 22; i++) {
        const a = i * TAU / 22;
        S.ell(cx + Math.cos(a) * (r0 + 1), cy + Math.sin(a) * (r0 + 1), 3, 3.3, 3.3, 3, cloth[Math.floor(i / 2) % 3]);
      }
      const d = hit ? (t % 2 ? 1.2 : 0.4) : 0;
      const body = (x, y, z) => {
        const q = ((Math.atan2(y - cy, x - cx) * 7 / TAU) % 1 + 1) % 1;
        const v = (z - 5) / (top - 5);
        if (v > 0.9) return strap;
        if (Math.abs(z - mid) < 1.2) return (Math.floor(q * 8) % 2) ? strap : lace;
        if (z > mid && Math.abs(Math.abs(q - 0.5) * 2 - (z - mid) / (top - mid)) < 0.17) return lace;
        return mat;
      };
      S.group(() => {
        S.cyl(cx, cy, 4, mid, r0, r1, mat, body);
        S.cyl(cx, cy, mid, top, r1, r2, mat, body);
      });
      S.cyl(cx, cy, top - d, top + 2 - d, r2 + 1.2, r2 + 1.2, rim, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return (Math.floor(Math.atan2(y - cy, x - cx) * 6 + 30) % 2) ? lace : rim;
        const r = Math.hypot(x - cx, y - cy);
        if (r > r2 - 0.6) return rim;
        if (r < r2 * 0.5) return black;
        return hit ? skinHi : skin;
      });
      S.dot3([cx - r2 * 0.2, cy + r2 * 0.05, top + 3 - d], hex(hit ? "#9aa4bd" : "#6f7590"), 2, 1);
      if (hit) {
        const p = S.proj([cx, cy, top + 2]), u = t % 6;
        for (const s of [-1, 0, 1]) for (let i = 0; i < 4; i++) S.dot(p[0] + s * (9 + u + i), p[1] - 7 - u - (s ? 0 : 4) - i * (s ? 1 : 2), hex("#cf8d1e"), 2, 1);
      }
    };
    drum(-7, 11, 9, 13, 11, 20, 11, metal, hitL);
    drum(8, -10, 8, 10.5, 8.6, 27, 14, wood, hitR);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tabla_drums_iso;
},
function(){
const hand_crank_organ_iso = (() => {
  // 手回しオルガン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 36.6, OY = 64.6, K = 0.825;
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

  const red = ramp("#c9242e"), redD = ramp("#8a1224"), gold = ramp("#f0b32e"), goldD = ramp("#b87a18"), wood = ramp("#9a5529"), steel = ramp("#9aa4bd"), dark = ramp("#2e2a3e"), green = ramp("#3a9e42");
  const petals = ["#f4a6d8", "#fff09a", "#b4e8ff"].map(h => ramp(h, 0.3));
  const notes = ["#3579cc", "#d02432", "#3a9e42", "#8a4aa6"].map(h => ramp(h, 0.4));
  function build(t, S) {
    const bloom = (u, v, cu, cv, pm) => {
      const x = u - cu, z = v - cv, r = Math.hypot(x, z);
      if (r < 1.3) return goldD;
      return r < 2.6 + 1.2 * Math.cos(Math.atan2(z, x) * 5 - 1.6) ? pm : null;
    };
    // 金の管
    [10, 14, 18, 18, 14, 10].forEach((h, i) => {
      const x = -12.5 + i * 5;
      S.cyl(x, -2, 31, 31 + h, 1.8, 1.8, gold, (lx, ly, z, nx, ny, nz) => nz > 0.5 ? dark : z > 29 + h && z < 30.6 + h ? wood : gold);
      S.ell(x, -0.2, 34.5, 0.8, 0.8, 1.6, dark);
    });
    // 赤い箱
    S.box(0, 0, 20, 15, 8, 9.5, red, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return red;
      const u = ny > 0.5 ? x : y, half = ny > 0.5 ? 15 : 8;
      if (Math.abs(u) > half - 1.4 || z > 27.5 || z < 12.5) return gold;
      if (Math.abs(u) > half - 2.6 || z > 26.3 || z < 13.7) return redD;
      if (ny > 0.5) {
        return bloom(x, z, 0, 20, petals[0]) || bloom(x, z, -8, 20, petals[1]) || bloom(x, z, 8, 20, petals[2]) ||
          (Math.hypot((Math.abs(x) - 4) / 2.2, (z - 17 - (x > 0 ? 6 : 0)) / 1.2) < 1 ? green : red);
      }
      return bloom(y, z, 0, 20, petals[1]) || red;
    });
    S.box(0, 0, 30.4, 16, 9, 1.2, gold);
    S.box(0, 0, 9.6, 16, 9, 1.4, wood);
    // 車輪
    for (const wx of [-9, 9]) {
      S.rod([wx, -9, 8], [wx, -7, 8], 7.4, 7.4, wood);
      S.fpr(8.6, 11, ngon(wx, 8, 7.8, 20), wood, (x, y, z, nx, ny) => {
        if (ny < 0.5) return wood;
        const r = Math.hypot(x - wx, z - 8);
        if (r > 5.8) return wood;
        if (r < 2) return gold;
        const q = ((Math.atan2(z - 8, x - wx) * 6 / TAU) % 1 + 1) % 1;
        return Math.min(q, 1 - q) * r < 0.65 ? goldD : dark;
      });
    }
    // ハンドル
    const a = t * TAU / 24, ky = Math.cos(a) * 7.5, kz = 20 + Math.sin(a) * 7.5;
    S.rod([15, 0, 20], [19, 0, 20], 2, 2, steel);
    S.ell(19, 0, 20, 2.4, 2.4, 2.4, goldD);
    S.rod([19, 0, 20], [19, ky, kz], 1.5, 1.5, steel);
    S.rod([19, ky, kz], [26, ky, kz], 2.6, 2.6, wood);
    // 音符
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48, left = i % 2 === 0, m = notes[i];
      const x = left ? -19 - u : 14 + u * 3, y = left ? 4 - u : -6 - u * 2, z = 34 + u * 18 + Math.sin(u * 9) * 1.5;
      S.group(() => {
        S.ell(x, y, z, 3.2, 2.2, 2.4, m);
        S.box(x + 2.4, y, z + 5.5, 0.6, 0.6, 5.5, m);
        S.rod([x + 2.4, y, z + 11], [x + 6.4, y, z + 6.5], 1.2, 0.8, m);
      });
      S.dot3([x - 1, y + 1, z + 2.6], WHITE);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hand_crank_organ_iso;
},
function(){
const tape_reel_deck_iso = (() => {
  // オープンリールデッキ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40.9, OY = 61.2, K = 1.059;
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

  const steel = ramp("#a9b3cb"), steelD = ramp("#6f7590"), steelL = ramp("#d5ddee"), dark = ramp("#2e2a3e"), tape = ramp("#8a4a22"), tapeD = ramp("#6b3620"), face = ramp("#ffe9cc", 0.3);
  const needle = flat("#d02432"), ink = flat("#2e2a3e"), red = flat("#ec3d3c"), lampOn = flat("#b6ee6a"), lampOff = flat("#23703a"), wood = ramp("#9a5529");
  function build(t, S) {
    const rot = t * TAU / 24;
    for (const x of [-15, 15]) for (const y of [-4, 4]) S.box(x, y, 1.2, 2, 2, 1.3, dark);
    S.box(0, 0, 21, 19, 7, 19, steel, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) > 16.5 || Math.abs(y) > 5 ? steelL : steel;
      if (nx > 0.5) return Math.abs(y) < 4.5 && z > 10 && z < 30 && Math.floor(z) % 3 === 0 ? dark : wood;
      if (Math.abs(x) > 17.6 || z > 38.6 || z < 3.4) return steelL;
      // テープ経路
      const seg = (ax, az, bx, bz) => {
        const dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
        return Math.hypot(ax + k * dx - x, az + k * dz - z) < 0.75;
      };
      if (seg(-16.5, 30.5, -10, 19.5) || seg(16.5, 30.5, 10, 19.5) || seg(-10, 19.5, 10, 19.5)) return tape;
      // 針の計器
      for (const cx of [-8, 8]) {
        const u = x - cx, v = z - 9;
        if (Math.abs(u) < 6.6 && v > -1 && v < 7) {
          const n = cx < 0 ? 0 : 1, sw = 1.57 + 0.6 * Math.sin(t * TAU / 12 + n * 1.7) + 0.25 * Math.sin(t * TAU / 8 + n);
          const c = Math.cos(sw), s = Math.sin(sw), k = Math.max(0, Math.min(6, u * c + v * s));
          if (Math.hypot(u - c * k, v - s * k) < 0.65) return needle;
          const r = Math.hypot(u, v);
          if (r > 5 && r < 6.2 && Math.floor(Math.atan2(v, u) * 5 + 20) % 2) return u > 2.5 ? red : ink;
          return face;
        }
        if (Math.abs(u) < 7.6 && v > -2 && v < 8) return dark;
      }
      return steel;
    });
    for (const [cx, full, n] of [[-9.4, 6.8, 0], [9.4, 5.2, 1]]) {
      S.fpr(7, 9.4, ngon(cx, 30.5, 7.8, 24), steelL, (x, y, z, nx, ny) => {
        if (ny < 0.5) return steelD;
        const u = x - cx, v = z - 30.5, r = Math.hypot(u, v);
        if (r > 6.8) return steelL;
        if (r < 2) return needle;
        if (r < 3.2) return steelL;
        let q = ((Math.atan2(v, u) + rot + n) * 3 / TAU) % 1;
        if (q < 0) q += 1;
        if (q < 0.4) return q < 0.08 ? steelL : steel;
        return r < full - 1.6 ? tapeD : r < full ? tape : dark;
      });
      S.ell(cx, 9.6, 30.5, 1.5, 1.2, 1.5, steelL);
    }
    S.box(0, 8, 21, 5, 1.6, 2.6, steelD);
    for (const x of [-2.2, 2.2]) S.box(x, 9.8, 21, 1, 0.5, 1.6, dark);
    for (const x of [-10, 10]) S.ell(x, 8, 19, 2, 1.8, 2, steelL);
    // つまみ
    [-12, -6, 6, 12].forEach((x, i) => {
      S.rod([x, 7, 5.6], [x, 10, 5.6], 2, 1.8, dark);
      S.dot3([x + (i % 2 ? 0.8 : -0.8), 10.4, 6.6], WHITE);
    });
    const on = Math.floor(t / 6) % 2;
    S.box(0, 7.4, 36, 1.4, 0.6, 1.4, on ? lampOn : lampOff);
    if (on) S.dot3([0, 8.4, 36.6], WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tape_reel_deck_iso;
},
function(){
const barcode_scanner_gun_iso = (() => {
  // バーコードリーダー　12fps・24コマ（アイソメトリック立体）
  const size = 80, N = 24, OX = 32.9, OY = 52.4, K = 0.915;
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

  const body = ramp("#9aa4bd"), bodyL = ramp("#c6d0e2"), grip = ramp("#3a3650"), gripD = ramp("#2e2a3e"), black = ramp("#1e1a2e"), card = ramp("#eef3fc", 0.3), bar = ramp("#2e2a3e");
  const redOn = flat("#ff7a64"), redOff = flat("#a3162a"), green = flat("#b6ee6a"), greenOff = flat("#23703a");
  const beam = hex("#ec3d3c"), beam2 = hex("#ff7a64"), pale = hex("#ffd0da");
  function build(t, S) {
    // バーコードの札
    S.box(21, 0, 0, 9, 14, 1, card, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return bodyL;
      if (x > 14 && x < 27 && Math.abs(y) < 11.5) {
        const k = Math.floor(y + 12);
        if ([0, 1, 3, 5, 6, 7, 10, 12, 13, 15, 18, 19, 21, 22].includes(k)) return bar;
      }
      return card;
    });
    // 台座
    S.box(-13, 0, 1.5, 9, 7, 1.8, gripD);
    S.box(-13, 0, 4, 7, 5.5, 1, grip);
    // 握り
    S.fpr(-4, 4, [[-16, 5], [-6, 5], [1, 26], [-11, 26]], grip, (x, y, z, nx, ny) => {
      const v = x - z * 0.33;
      return ny > 0.5 && v > -15 && v < -10 && Math.floor(z) % 4 === 0 && z < 22 ? black : grip;
    });
    // 引き金
    const pull = t >= 6 && t < 14 ? 1.8 : 0;
    S.chain([[0, 0, 25], [6, 0, 19], [1, 0, 13], [-4, 0, 13]], 1.1, 1.1, gripD);
    S.rod([1 - pull, 0, 25], [1.5 - pull, 0, 17], 1.8, 1.3, redOff);
    // 頭部
    S.group(() => {
      S.fpr(-6.5, 6.5, [[-18, 27], [-18, 36], [-13, 40], [7, 40], [13, 36], [13, 26], [6, 23], [-12, 24]], body, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return bodyL;
        if (ny > 0.5) {
          if (Math.abs(z - 29.5) < 0.6) return gripD;
          if (x < -8 && x > -15 && z > 31.5 && z < 37 && Math.floor(x * 0.9 - z * 0.3 + 60) % 3 === 0) return grip;
          if (z < 27) return grip;
        }
        return body;
      });
    });
    S.fpr(-7, 7, [[12, 25], [17, 27], [17, 37], [12, 39]], grip, (x, y, z, nx) => nx > 0.5 && Math.abs(y) < 5 && z > 28.5 && z < 35.5 ? (t >= 6 && t < 16 ? redOn : redOff) : grip);
    // 緑の灯
    const pip = t >= 14 && t < 20;
    S.box(-4, 0, 40.8, 3.6, 2.6, 1.2, pip ? green : greenOff);
    if (pip) { const p = S.proj([-4, 0, 45]); S.spark(p[0], p[1], 3, hex("#6cca48"), hex("#b6ee6a")); }
    // 扇形の赤い光
    const sweep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1][(t + 5) % 24];
    const src = [17.6, 0, 32], at = (y) => [22, y, 1.6];
    for (const y of [-12, 12]) S.line3(src, at(y), beam2);
    for (let y = -10; y <= 10; y += 4) for (let k = 2 + (t + y + 40) % 4; k < 30; k += 4) S.dot3(add3(src, mul3(sub3(at(y), src), k / 30)), beam2);
    const yy = -12 + sweep * 2;
    S.line3(src, at(yy), beam, 2);
    S.line3([17, yy, 1.8], [27, yy, 1.8], beam, 2);
    S.dot3(src, WHITE, 2, 2);
    S.dot3(add3(src, [0.5, 0, -1.5]), pale);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return barcode_scanner_gun_iso;
},
function(){
const silicon_wafer_iso = (() => {
  // シリコンウエハー　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 46, K = 1;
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

  const steel = ramp("#6f7590"), steelD = ramp("#4a4a63"), steelL = ramp("#c6d0e2"), edge = ramp("#9aa4bd"), rimL = ramp("#eef3fc", 0.35), gap = ramp("#4a4a63", 0.35);
  const bands = ["#8a4aa6", "#3579cc", "#5cb4ee", "#55d6c4", "#b6ee6a", "#fff09a", "#ffab3d", "#ff9ab0", "#c46cc0", "#8a4aa6", "#2b4c96", "#3579cc"].map(h => ramp(h, 0.35));
  const lighter = ["#c46cc0", "#5cb4ee", "#b4e8ff", "#b8fbe6", "#fff09a", "#ffffff", "#ffd57a", "#ffd0da", "#f4a6d8", "#c46cc0", "#3579cc", "#5cb4ee"].map(h => ramp(h, 0.35));
  function build(t, S) {
    const R = 24, th = t * TAU / 48, dir = -0.4 + 0.6 * Math.sin(th), ux = Math.cos(dir), uy = Math.sin(dir);
    // 吸着台
    S.cyl(0, 0, -9, -5, 16, 16, steelD);
    S.cyl(0, 0, -5, 0, 8, 8, steel);
    S.cyl(0, 0, 0, 2, 13, 13, steelL);
    const pts = [], cut = 0.785, half = 0.3;
    for (let i = 0; i <= 26; i++) {
      const a = cut + half + i * (TAU - 2 * half) / 26;
      pts.push([Math.cos(a) * R, Math.sin(a) * R]);
    }
    S.vpr(2, 6, pts, edge, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 4.6 ? rimL : edge;
      const d = Math.hypot(x, y);
      if (d > R - 2.2 || (x + y) * 0.707 > R * 0.955 - 1.8) return x + y < -12 ? rimL : steelL;
      const gx = (x + 60) % 6, gy = (y + 60) % 6;
      const s = x * ux - y * uy;
      const k = Math.floor(((s / 4 + t / 4) % 12 + 12) % 12);
      if (gx < 1 || gy < 1) return gap;
      if (gx < 2 || gy < 2) return lighter[k];
      if (gx > 3 && gx < 5 && gy > 3 && gy < 5) return bands[(k + 11) % 12];
      return bands[k];
    });
    const u = t % 24;
    if (u < 8) { const p = S.proj([-12, 4, 7]); S.spark(p[0], p[1], u < 3 ? 2 : u < 5 ? 4 : 2, hex("#b4e8ff")); }
    if (u >= 12 && u < 20) { const p = S.proj([12, -6, 7]); S.spark(p[0], p[1], u < 15 ? 2 : u < 17 ? 3 : 2, hex("#b4e8ff")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return silicon_wafer_iso;
},
function(){
const beeswax_cakes_iso = (() => {
  // 蜜蝋の塊　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39.5, OY = 47.1, K = 1.021;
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

  const wax = ramp("#f2b127", 0.46), waxL = ramp("#ffcf4a", 0.4), waxD = ramp("#cf8418", 0.45), glow = ramp("#ffe680", 0.25);
  const honey = ramp("#ff9a1c", 0.42), hole = ramp("#a8520f"), comb = ramp("#ffc232", 0.45);
  function build(t, S) {
    const hexa = (cx, cy, r, a0 = 0.26) => ngon(0, 0, r, 6).map(p => [cx + p[0] * Math.cos(a0) - p[1] * Math.sin(a0), cy + p[0] * Math.sin(a0) + p[1] * Math.cos(a0)]);
    const cake = (cx, cy, z, r, phase) => {
      const s = (t + phase) % 48, pos = -r * 2 + s * 1.5;
      S.vpr(z, z + 10, hexa(cx, cy, r), wax, (x, y, lz, nx, ny, nz) => {
        const d = Math.hypot(x - cx, y - cy);
        const band = (x - cx) - (y - cy) * 0.4 - pos;
        const shine = band >= 0 && band < 2.4;
        if (nz > 0.5) {
          if (d > r * 0.78) return waxL;
          if (d > r * 0.45 && d < r * 0.6) return waxD;
          return shine ? glow : wax;
        }
        if (lz > z + 8.8) return glow;
        if (lz < z + 1.4) return waxD;
        return shine ? glow : wax;
      });
    };
    cake(-9, 7, 0, 11.5, 8);
    cake(6, -11, 0, 11.5, 0);
    cake(-4, -4, 10, 11, 16);
    // 蜜
    const u = t % 24;
    const ex = 2.5, ey = 2;
    S.chain([[-3, -3, 20.6], [1, 0, 20.4], [ex, ey, 19.8]], 2.2, 1.8, honey);
    S.chain([[ex, ey, 20], [ex + 0.6, ey + 0.8, 14]], 1.6, 1.1, honey);
    const grow = u < 8 ? u : 0;
    S.ell(ex + 0.7, ey + 1, 13.4 - grow * 0.45, 1.5 + grow * 0.1, 1.5 + grow * 0.1, 1.8 + grow * 0.15, honey);
    if (u >= 8) {
      const z = 11 - (u - 8) * (u - 8) * 0.06;
      if (z > 1) {
        S.ell(ex + 1, ey + 2, z, 1.8, 1.8, 2.4, honey);
        S.dot3([ex + 0.5, ey + 3, z + 1.5], WHITE);
      } else S.ell(ex + 1, ey + 2, 0.4, 3.2, 3.2, 1, honey);
    }
    S.dot3([0, 1, 23], WHITE, 2, 1);
    // 蜂の巣片
    for (const [x, y, h] of [[12, 3, 5], [16.5, 8.5, 3], [10, 10, 4], [14.5, 15, 2.6], [8, 16.5, 3.4]]) {
      S.vpr(0, h, hexa(x, y, 3.7, 0.52), comb, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? (Math.hypot(lx - x, ly - y) < 1.9 ? hole : waxL) : comb);
    }
    if (u < 8) { const p = S.proj([-10, -1, 24]); S.spark(p[0], p[1], u < 4 ? 2 : 3, hex("#fff09a")); }
    if (u >= 12 && u < 20) { const p = S.proj([9, -18, 13]); S.spark(p[0], p[1], 2, hex("#fff09a")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return beeswax_cakes_iso;
},
function(){
const hunger_gauge_meat_iso = (() => {
  // 満腹度ゲージ　12fps・60コマ（アイソメトリック立体）
  const size = 80, N = 60, OX = 39.7, OY = 50.4, K = 0.816;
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

  const wood = ramp("#c67c3a"), woodD = ramp("#6b3620"), inlay = ramp("#2e2a3e"), gold = ramp("#f0b32e");
  const meat = ramp("#c4551a", 0.5), meatD = ramp("#8a3412"), shine = ramp("#ffab3d", 0.35), bone = ramp("#fff0d8", 0.36), empty = ramp("#4a4a63", 0.45), emptyB = ramp("#6f7590", 0.45), flash = ramp("#fff09a", 0.2);
  const lampG = ramp("#6cca48"), lampR = ramp("#ec3d3c");
  function build(t, S) {
    let filled = 0;
    const level = [], jump = [];
    for (let i = 0; i < 5; i++) {
      const gone = 4 + (4 - i) * 5, back = 33 + i * 5;
      level[i] = t >= gone && t < back ? (t < gone + 2 ? 2 : 0) : 1;
      const u = t - back;
      jump[i] = u >= 0 && u < 6 ? [2, 5, 6, 5, 2, -1][u] : 0;
      if (level[i] === 1) filled++;
    }
    // 表示台
    S.box(0, 0, 0, 33, 8, 3, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) < 31 && Math.abs(y) < 6 ? inlay : gold;
      return Math.abs(z - 1.8) < 0.5 ? woodD : wood;
    });
    for (let i = 0; i < 5; i++) {
      const x = -23 + i * 11.6;
      S.box(x, 8.2, 0, 3.4, 0.8, 1.8, i < filled ? (filled < 3 ? lampR : lampG) : empty);
    }
    for (let i = 0; i < 5; i++) {
      const x = -24 + i * 12.3, z = 16 + jump[i];
      const full = level[i] === 1, fl = level[i] === 2;
      const m = full ? meat : fl ? flash : empty, b = full ? bone : fl ? flash : emptyB;
      // 骨
      S.group(() => {
        S.rod([x - 0.5, 1, z - 2], [x - 2.4, 4, z - 8], 1.5, 1.4, b);
        S.ell(x - 4.2, 3.6, z - 8.4, 2.1, 2, 2, b);
        S.ell(x - 1.8, 5.4, z - 9.6, 2.1, 2, 2, b);
      });
      S.group(() => {
        S.ell(x + 0.5, -0.5, z + 3.5, 5.4, 5.6, 6.2, m, (lx, ly, lz) => {
          if (!full) return m;
          if (Math.hypot(lx - x + 1.5, ly + 0.5 - 3, lz - z - 6) < 3.6) return shine;
          return Math.abs(lx - x - (lz - z - 2) * 0.9 - 1) < 0.7 ? meatD : meat;
        });
        S.rod([x - 0.8, 1.6, z - 2.6], [x + 0.5, -0.5, z + 2], 2.2, 4.4, m);
      });
      if (full) S.dot3([x - 2, 4, z + 7], hex("#fbd891"), 2, 2);
      if (jump[i] > 3) { const p = S.proj([x + 4, -2, z + 14]); S.spark(p[0], p[1], 2, hex("#ffcb3d")); }
      if (fl) {
        const p = S.proj([x, 0, z + 13]);
        S.dot(p[0], p[1] - 2, hex("#ec3d3c"), 1, 3); S.dot(p[0] - 5, p[1] + 1, hex("#ec3d3c"), 2, 2); S.dot(p[0] + 5, p[1] + 1, hex("#ec3d3c"), 2, 2);
      }
    }
    if (filled === 5 && t % 12 < 6) { S.spark(13, 17, 2, hex("#ffcb3d")); S.spark(68, 30, 3, hex("#ffcb3d")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hunger_gauge_meat_iso;
},
function(){
const music_note_flurry_iso = (() => {
  // 音符の舞　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40.9, OY = 62.7, K = 0.908;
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

  const inks = ["#d02432", "#3579cc", "#ffb81c", "#3a9e42", "#ec3d6c", "#2bb0c4"].map(h => ramp(h, 0.45));
  const ring = hex("#8a4aa6"), ring2 = hex("#c46cc0");
  const stars = ["#ffcb3d", "#5cb4ee", "#ff9ab0", "#6cca48"].map(hex);
  function build(t, S) {
    const pos = (u) => {
      const a = u * TAU * 1.5 + 0.4, r = 10 + u * 9;
      return [Math.cos(a) * r, Math.sin(a) * r, 4 + u * 33];
    };
    // 足元の光の輪
    for (const [r, c] of [[13 + (t % 12) * 0.3, ring2], [8, ring]]) {
      for (let a = 0; a < 90; a++) S.dot3([Math.cos(a * TAU / 90) * r, Math.sin(a * TAU / 90) * r, 0], c);
    }
    // 星の軌跡
    for (let i = 0; i < 12; i++) {
      const u = ((t + i * 4) % 48) / 48, p = pos(Math.max(0, u - 0.09));
      const q = [p[0] + ((i * 7) % 5) - 2, p[1], p[2] - 2], s = S.proj(q);
      if ((i + Math.floor(t / 3)) % 3 === 0) S.spark(s[0], s[1], 2, stars[i % 4]);
      else S.dot3(q, stars[i % 4], 2, 2);
    }
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 48) / 48, p = pos(u), m = inks[i];
      const x = p[0], y = p[1], z = p[2] + Math.abs(Math.sin(u * TAU * 4)) * 2;
      const k = u < 0.08 ? 0.7 : 1;
      S.xf(Ry(0.28 * Math.sin(u * TAU * 4)), [x, y, z + 4]);
      S.group(() => {
        if (i % 3 === 1) {
          for (const d of [-4.5, 4.5]) {
            S.ell(x + d, y, z, 3.4 * k, 2.6 * k, 2.8 * k, m);
            S.box(x + d + 2.4, y, z + 5 * k, 0.8, 1, 5 * k, m);
          }
          S.box(x + 2.6, y, z + 10 * k, 5.4, 1.2, 1.6, m);
        } else {
          S.ell(x - 1, y, z, 4.4 * k, 3 * k, 3.3 * k, m);
          S.box(x + 2.4, y, z + 6 * k, 0.8, 1, 6 * k, m);
          S.rod([x + 2.4, y, z + 11.4 * k], [x + 6.4, y, z + 7.4 * k], 1.6, 1.3, m);
          S.rod([x + 6.4, y, z + 7.4 * k], [x + 5.4, y, z + 4 * k], 1.3, 0.8, m);
        }
      });
      S.dot3([x - (i % 3 === 1 ? 5 : 2), y + 3, z + 2], WHITE);
      S.xf(null);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return music_note_flurry_iso;
},
function(){
const kongo_jitte_iso = (() => {
  // 十手　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41.4, OY = 56.1, K = 0.857;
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

  const iron = ramp("#6f7590", 0.62), ironL = ramp("#c6d0e2", 0.5), black = ramp("#2e2a3e"), wrap = ramp("#3a3650"), red = ramp("#d02432"), redD = ramp("#a3162a"), gold = ramp("#e8ac2c");
  function build(t, S) {
    const sw = Math.sin(t * TAU / 24);
    const G = [-15, 9, 15], d = norm([1, -0.72, 0.78]), up = norm(sub3([0, 0, 1], mul3(d, d[2]))), at = (k, h = 0) => add3(add3(G, mul3(d, k)), mul3(up, h));
    // 房紐
    const knot = [G[0] + 1 + sw * 2, G[1] + 3 - sw * 2, G[2] - 8];
    for (const s of [-1, 1]) S.chain([at(-1), [(G[0] + knot[0]) / 2 + s * 2, (G[1] + knot[1]) / 2 + 2 + s, (G[2] + knot[2]) / 2 - 1], knot], 1.2, 1.2, red);
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7;
      const end = [knot[0] + Math.cos(a) * 3 + sw * 3, knot[1] + Math.sin(a) * 3 - sw * 3, knot[2] - 12];
      S.rod([knot[0], knot[1], knot[2] - 2], end, 1.4, 1.1, i % 2 ? red : redD);
    }
    S.ell(knot[0], knot[1], knot[2], 3, 3, 2.8, red);
    S.cyl(knot[0], knot[1], knot[2] - 3.4, knot[2] - 2, 2.8, 2.8, gold);
    // 柄
    S.rod(at(0), at(15), 3, 3, wrap, (x, y, z) => {
      const a = Math.atan2(y, x) * 2 / Math.PI * 2, k = ((z + a) % 4 + 4) % 4, j = ((z - a) % 4 + 4) % 4;
      return k < 1.2 || j < 1.2 ? red : wrap;
    });
    S.ell(at(-1)[0], at(-1)[1], at(-1)[2], 3.6, 3.6, 3.6, gold);
    S.rod(at(14.5), at(18), 4, 4, gold);
    // 鉤
    S.group(() => {
      const hook = [at(19, 0), at(20, 7.5), at(23, 8.6), at(33, 8.4)];
      S.chain(hook, 2.2, 1.7, iron);
    });
    // 棒身
    S.rod(at(18), at(49), 3, 2.3, iron, (x, y) => Math.abs(Math.atan2(y, x) - 0.9) < 0.3 ? ironL : iron);
    S.ell(at(49)[0], at(49)[1], at(49)[2], 2.4, 2.4, 2.4, ironL);
    // 走る光
    if (t < 20) {
      const k = 20 + t * 1.5;
      for (let i = 0; i < 5; i++) S.dot3(at(k - i, 3.4), i < 2 ? WHITE : hex("#b4e8ff"), 2, 1);
      if (t > 14) { const p = S.proj(at(49, 2)); S.spark(p[0], p[1], t < 17 ? 3 : 4, hex("#b4e8ff")); }
    }
    if (t >= 26 && t < 34) { const p = S.proj(at(33, 10)); S.spark(p[0], p[1], t < 30 ? 2 : 3, hex("#5cb4ee")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kongo_jitte_iso;
},
function(){
const back_scratcher_iso = (() => {
  // 孫の手　12fps・24コマ（アイソメトリック立体）
  const size = 80, N = 24, OX = 39.2, OY = 53.2, K = 0.852;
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

  const bamboo = ramp("#d8903c", 0.52), bambooL = ramp("#f0bd68", 0.45), node = ramp("#9a5529"), red = ramp("#d02432"), redD = ramp("#a3162a"), dark = ramp("#3e2019");
  function build(t, S) {
    const dy = [0, 1, 3, 3, 1, 0, -1, -3, -3, -1, 0, 0][t % 12] * 0.9;
    const sw = Math.sin(t * TAU / 12 - 1);
    const d = norm([1, -0.75, 0.8]), side = norm(cross(d, [0, 0, 1])), up = norm(cross(side, d));
    const G = add3([-17, 13, 9], mul3(d, dy));
    const at = (k, s = 0, h = 0) => add3(add3(add3(G, mul3(d, k)), mul3(side, s)), mul3(up, h));
    // 赤い紐飾り
    const eye = at(3), knot = [eye[0] + 5 + sw * 2, eye[1] + 5 - sw * 2, eye[2] - 7];
    for (const s of [-1, 1]) S.chain([eye, [(eye[0] + knot[0]) / 2 + 1.5 * s, (eye[1] + knot[1]) / 2 + 1.5, (eye[2] + knot[2]) / 2 + s * 2], knot], 1.1, 1.1, red);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      S.rod(knot, [knot[0] + Math.cos(a) * 2.6 + sw * 2, knot[1] + Math.sin(a) * 2.6 - sw * 2, knot[2] - 9], 1.3, 1, i % 2 ? red : redD);
    }
    S.ell(knot[0], knot[1], knot[2], 2.6, 2.6, 2.4, red);
    // 柄
    S.rod(G, at(34), 2.8, 2.8, bamboo, (x, y, z) => Math.abs(z - 10) < 0.8 || Math.abs(z - 24) < 0.8 ? node : bamboo);
    S.ell(G[0], G[1], G[2], 2.9, 2.9, 2.9, bamboo);
    S.ell(eye[0], eye[1], eye[2] + 2.6, 1.2, 1.2, 1.2, dark);
    // 掌
    S.group(() => {
      for (const s of [-1.5, -0.5, 0.5, 1.5]) S.rod(at(32), at(41, s * 4.6), 2.8, 2.5, bambooL);
    });
    // 小さな指
    for (const s of [-1.5, -0.5, 0.5, 1.5]) {
      S.chain([at(41, s * 4.6), at(46, s * 5.2, 1.8), at(50, s * 5.4, 0.4), at(50.5, s * 5.4, -4), at(48.5, s * 5.4, -6)], 2.2, 1.5, bambooL);
    }
    // こする線
    if (Math.abs(dy) >= 0.9) for (const [s, h] of [[-13, -2], [13, -1], [0, -11]]) {
      S.line3(at(45, s, h), at(50, s, h), hex("#6f7590"));
    }
    if (t % 24 < 6) { const p = S.proj(at(36, 0, 8)); S.spark(p[0], p[1], 2 + (t % 24 > 2 ? 1 : 0), hex("#ffcb3d"), hex("#fff09a")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return back_scratcher_iso;
}
]);
