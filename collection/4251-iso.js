window.pixelBatch("4251-iso",[
function(){
const cowboy_hat_iso = (() => {
  // カウボーイハット　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lit = new Int8Array(len);
  const OX = 40, OY = 46, K = 0.872;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, nid = 0;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const q = world(p);
    return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2])), q[0] + q[1] + q[2]];
  }
  function plot(x, y, d, c, id, line) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = line; oid[i] = id; lit[i] = -1;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = ++nid;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（0:xy 1:xz 2:yz）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(pts, ax, h0, h1, mat, pat) {
    const at = (p, h) => ax === 0 ? [p[0], p[1], h] : ax === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([n[0], n[1], n[2], h1, -n[0], -n[1], -n[2], -h0]);
    const all = pts.map(p => at(p, h0)).concat(pts.map(p => at(p, h1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const geo = []; let gi = 0;
  function sample(nu, nv, P, mat) {
    const fn = typeof mat === "function";
    nu = Math.ceil(nu * 0.68); nv = Math.ceil(nv * 0.68);
    const pts = new Float64Array((nu + 1) * (nv + 1) * 6), ramps = [];
    for (let i = 0, o = 0; i <= nu; i++) {
      const u = i / nu;
      for (let j = 0; j <= nv; j++, o += 6) {
        const v = j / nv, p = P(u, v), a = P(u + 0.004, v), b = P(u, v + 0.004);
        const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
        pts.set([p[0], p[1], p[2], ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx], o);
        ramps.push(fn ? mat(u, v) : mat);
      }
    }
    return { pts, ramps };
  }
  const S = {
    // 以後の部品を pivot 中心に M で回し shift だけ動かす（引数なしで解除）
    rot(M, pivot, shift) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, z0, z1, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const M = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(Math.max(-1, Math.min(1, d[2] / l)))));
      const m0 = curM, t0 = curT;
      curT = world(a); curM = m0 ? mul(m0, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    chain(pts, r, mat, step) { // 点列に沿った丸いひも・管
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (step || r)));
        for (let j = i ? 1 : 0; j <= n; j++) S.ell(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[2] + (b[2] - a[2]) * j / n, r, r, r, mat);
      }
    },
    // 曲面：P(u,v) を細かく打つ（u,v は0〜1）。mat は色の階段か (u,v)=>階段|null
    // 曲面は回るだけで形が変わらないので、点と法線は最初の1回だけ計算して使い回す
    surf(nu, nv, P, mat, bias) {
      const id = ++nid, M = curM, t = curT;
      const g = geo[gi] || (geo[gi] = sample(nu, nv, P, mat));
      gi++;
      const G = g.pts, R = g.ramps;
      for (let k = 0, o = 0; k < R.length; k++, o += 6) {
        const p0 = G[o], p1 = G[o + 1], p2 = G[o + 2];
        let X = p0, Y = p1, Z = p2;
        if (M) {
          X = M[0] * p0 + M[1] * p1 + M[2] * p2 + t[0];
          Y = M[3] * p0 + M[4] * p1 + M[5] * p2 + t[1];
          Z = M[6] * p0 + M[7] * p1 + M[8] * p2 + t[2];
        }
        const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
        const at = y * size + x, d = X + Y + Z + (bias || 0);
        // 同じ面がほぼ同じ深さで打ち済みなら省く
        if (d <= dep[at] || (oid[at] === id && d <= dep[at] + 0.7)) continue;
        const r = R[k];
        if (!r) continue;
        let nx = G[o + 3], ny = G[o + 4], nz = G[o + 5];
        if (M) {
          const qx = M[0] * nx + M[1] * ny + M[2] * nz, qy = M[3] * nx + M[4] * ny + M[5] * nz;
          nz = M[6] * nx + M[7] * ny + M[8] * nz; nx = qx; ny = qy;
        }
        let l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        if (l < 1e-9) { nx = 0; ny = 0; nz = 1; l = 1; }
        if (nx + ny + nz < 0) l = -l;
        dep[at] = d; col[at] = r[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))]; lin[at] = r[0]; oid[at] = id; lit[at] = -1;
      }
    },
    wire(pts, c, w, bias) { // 奥行き判定つきの線
      const id = ++nid;
      for (let k = 0; k < pts.length - 1; k++) {
        const a = scr(pts[k]), b = scr(pts[k + 1]);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          const d = a[2] + (b[2] - a[2]) * i / n + (bias === undefined ? 1 : bias);
          plot(x, y, d, c, id, c);
          if (w > 1) plot(x + 1, y, d, c, id, c);
          if (w > 2) plot(x, y + 1, d, c, id, c);
        }
      }
    },
    ring(cx, cy, cz, rx, ry, c, a0, a1, w, bias) { // 水平の輪（角度範囲指定）
      const pts = [];
      for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz]); }
      S.wire(pts, c, w, bias);
    },
    // 以下は一番手前に重ねる光や湯気
    dot(p, c, dx, dy) { const q = scr(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), c]); },
    spark(p, r, c) {
      const q = scr(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c || WHITE : WHITE;
        overs.push([q[0] + k, q[1], cc], [q[0], q[1] + k, cc]);
      }
    },
    steam(p, h, t, c1, c2) {
      const q = scr(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + 96) % 8 > 5) continue;
        const x = q[0] + Math.round(1.8 * Math.sin(k * 0.55 - t * TAU / 16)), y = q[1] - k;
        overs.push([x, y, c1], [x + 1, y, k < h * 0.6 ? c2 : c1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      if (A < -1e-9) { // 傾きの急な円すい：内側は [sa, sb] の外側
        if (zb >= sb || zb <= sa) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz; return true; }
        if (sa < za) return false;
        sb = sa;
      }
      if (sb >= zb && A > -1e-9) {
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

  function cast(p) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        const s = shade((nx * LX + ny * LY + nz * LZ) / LL);
        dep[i] = dv; oid[i] = p.id;
        col[i] = r[s]; lin[i] = r[0];
        lit[i] = p.k === 2 ? -1 : s;
        if (s === 3 && p.k !== 2) lin[i] = r[0];
        p.ramp = r;
      }
    }
    // 上面の手前の縁に1pxの光を入れる
    if (p.k !== 2 && !p.pat) {
      for (let y = ya; y < yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (oid[i] === p.id && lit[i] === 3 && oid[i + size] === p.id && lit[i + size] >= 0 && lit[i + size] < 3) col[i] = p.mat[4];
        }
      }
    }
  }

  function render(f) {
    prims = []; overs = []; curM = null; curT = null; nid = 0; gi = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lit.fill(-1);
    build(f, f * TAU / N);
    for (const p of prims) cast(p);
    // 曲面の打ち残し（周りより奥が透けた1点）を埋める
    for (let i = size + 1; i < len - size - 1; i++) {
      const id = oid[i - 1];
      if (!id || oid[i + 1] !== id || oid[i - size] !== id || oid[i + size] !== id) continue;
      if (Math.min(dep[i - 1], dep[i + 1], dep[i - size], dep[i + size]) - dep[i] > 3) { col[i] = col[i - 1]; lin[i] = lin[i - 1]; dep[i] = dep[i - 1]; oid[i] = id; }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const leather = ramp("#9a5b31"), crownC = ramp("#a86a3a"), under = ramp("#6d3b23"), band = ramp("#a3162a"), bandHi = ramp("#d02432"), gold = ramp("#e8a82a"), cord = hex("#b8761a"), bead = ramp("#e8a82a");
  function build(f, ph) {
    const sw = Math.sin(ph * 2 - 0.9);
    const M = mul(Rz(ph), Rx(0));
    const tilt = mul(Ry(0.1 * Math.sin(ph)), M);
    S.rot(tilt, [0, 0, 12]);
    // つば（左右が反り上がる）
    const brim = (dz) => (u, v) => {
      const a = u * TAU, r = 0.35 + 0.65 * v;
      const x = Math.cos(a) * 27 * r, y = Math.sin(a) * 23 * r;
      return [x, y, 9 + dz + 12 * Math.pow(Math.abs(y) / 23, 3) - 2 * Math.pow(Math.abs(x) / 27, 4)];
    };
    S.surf(280, 46, brim(0), (u, v) => v > 0.95 ? under : v > 0.88 && Math.floor(u * 60) % 2 ? gold : leather);
    S.surf(280, 46, brim(-1.6), under);
    // 山（中央がくぼむ）
    const rad = h => 12.6 - 3 * h;
    S.surf(150, 40, (u, v) => {
      const a = u * TAU, r = rad(v);
      return [Math.cos(a) * r * 1.08, Math.sin(a) * r * 0.94, 9 + v * 18];
    }, (u, v) => {
      if (v < 0.24) return v > 0.19 ? bandHi : band;
      return crownC;
    });
    S.surf(130, 30, (u, v) => {
      const a = u * TAU, x = Math.cos(a) * rad(1) * 1.08 * v, y = Math.sin(a) * rad(1) * 0.94 * v;
      const dent = 4.5 * Math.exp(-(y * y) / 12) * (1 - v * v * v);
      return [x, y, 27 + 2.6 * (1 - v * v) - dent];
    }, crownC);
    // 金具
    S.ell(13.4, 0, 11.8, 1.6, 3, 3, gold);
    S.ell(14.8, 0, 11.8, 0.8, 1.2, 1.2, under);
    S.rot();
    // あご紐と飾り玉
    const end = [17 + 3 * sw, 17 - 3 * sw, 0];
    for (const sg of [-1, 1]) S.wire([[13 + sg * 5, 13 - sg * 5, 9], [18 + sg * 3 + sw, 18 - sg * 3 - sw, 3], end], cord, 2, 2);
    S.ell(end[0], end[1], end[2], 2.8, 2.8, 2.8, bead);
    S.wire([end, [end[0] + 3 + sw, end[1] + 2, -6]], hex("#6d3b23"), 2);
    S.wire([end, [end[0] + 1 + sw, end[1] + 4, -6]], hex("#9a5b31"), 2);
    if (f % 24 < 6) S.spark([4, 8, 30], 2, hex("#ffd447"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cowboy_hat_iso;
},
function(){
const mexican_poncho_iso = (() => {
  // ポンチョ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lit = new Int8Array(len);
  const OX = 40, OY = 45, K = 0.694;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, nid = 0;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const q = world(p);
    return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2])), q[0] + q[1] + q[2]];
  }
  function plot(x, y, d, c, id, line) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = line; oid[i] = id; lit[i] = -1;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = ++nid;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（0:xy 1:xz 2:yz）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(pts, ax, h0, h1, mat, pat) {
    const at = (p, h) => ax === 0 ? [p[0], p[1], h] : ax === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([n[0], n[1], n[2], h1, -n[0], -n[1], -n[2], -h0]);
    const all = pts.map(p => at(p, h0)).concat(pts.map(p => at(p, h1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // 以後の部品を pivot 中心に M で回し shift だけ動かす（引数なしで解除）
    rot(M, pivot, shift) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, z0, z1, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const M = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(Math.max(-1, Math.min(1, d[2] / l)))));
      const m0 = curM, t0 = curT;
      curT = world(a); curM = m0 ? mul(m0, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    chain(pts, r, mat, step) { // 点列に沿った丸いひも・管
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (step || r)));
        for (let j = i ? 1 : 0; j <= n; j++) S.ell(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[2] + (b[2] - a[2]) * j / n, r, r, r, mat);
      }
    },
    // 曲面：P(u,v) を細かく打つ（u,v は0〜1）。mat は色の階段か (u,v)=>階段|null
    surf(nu, nv, P, mat, bias) {
      const id = ++nid, fn = typeof mat === "function", M = curM, t = curT;
      nu = Math.ceil(nu * 0.68); nv = Math.ceil(nv * 0.68);
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        for (let j = 0; j <= nv; j++) {
          const v = j / nv, p = P(u, v);
          let X = p[0], Y = p[1], Z = p[2];
          if (M) {
            X = M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0];
            Y = M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1];
            Z = M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2];
          }
          const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const at = y * size + x, d = X + Y + Z + (bias || 0);
          // 同じ面がほぼ同じ深さで打ち済みなら省く
          if (d <= dep[at] || (oid[at] === id && d <= dep[at] + 0.7)) continue;
          const r = fn ? mat(u, v) : mat;
          if (!r) continue;
          const a = P(u + 0.004, v), b = P(u, v + 0.004);
          const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          if (M) {
            const qx = M[0] * nx + M[1] * ny + M[2] * nz, qy = M[3] * nx + M[4] * ny + M[5] * nz;
            nz = M[6] * nx + M[7] * ny + M[8] * nz; nx = qx; ny = qy;
          }
          let l = Math.sqrt(nx * nx + ny * ny + nz * nz);
          if (l < 1e-9) { nx = 0; ny = 0; nz = 1; l = 1; }
          if (nx + ny + nz < 0) l = -l;
          dep[at] = d; col[at] = r[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))]; lin[at] = r[0]; oid[at] = id; lit[at] = -1;
        }
      }
    },
    wire(pts, c, w, bias) { // 奥行き判定つきの線
      const id = ++nid;
      for (let k = 0; k < pts.length - 1; k++) {
        const a = scr(pts[k]), b = scr(pts[k + 1]);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          const d = a[2] + (b[2] - a[2]) * i / n + (bias === undefined ? 1 : bias);
          plot(x, y, d, c, id, c);
          if (w > 1) plot(x + 1, y, d, c, id, c);
          if (w > 2) plot(x, y + 1, d, c, id, c);
        }
      }
    },
    ring(cx, cy, cz, rx, ry, c, a0, a1, w, bias) { // 水平の輪（角度範囲指定）
      const pts = [];
      for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz]); }
      S.wire(pts, c, w, bias);
    },
    // 以下は一番手前に重ねる光や湯気
    dot(p, c, dx, dy) { const q = scr(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), c]); },
    spark(p, r, c) {
      const q = scr(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c || WHITE : WHITE;
        overs.push([q[0] + k, q[1], cc], [q[0], q[1] + k, cc]);
      }
    },
    steam(p, h, t, c1, c2) {
      const q = scr(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + 96) % 8 > 5) continue;
        const x = q[0] + Math.round(1.8 * Math.sin(k * 0.55 - t * TAU / 16)), y = q[1] - k;
        overs.push([x, y, c1], [x + 1, y, k < h * 0.6 ? c2 : c1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      if (A < -1e-9) { // 傾きの急な円すい：内側は [sa, sb] の外側
        if (zb >= sb || zb <= sa) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz; return true; }
        if (sa < za) return false;
        sb = sa;
      }
      if (sb >= zb && A > -1e-9) {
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

  function cast(p) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        const s = shade((nx * LX + ny * LY + nz * LZ) / LL);
        dep[i] = dv; oid[i] = p.id;
        col[i] = r[s]; lin[i] = r[0];
        lit[i] = p.k === 2 ? -1 : s;
        if (s === 3 && p.k !== 2) lin[i] = r[0];
        p.ramp = r;
      }
    }
    // 上面の手前の縁に1pxの光を入れる
    if (p.k !== 2 && !p.pat) {
      for (let y = ya; y < yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (oid[i] === p.id && lit[i] === 3 && oid[i + size] === p.id && lit[i + size] >= 0 && lit[i + size] < 3) col[i] = p.mat[4];
        }
      }
    }
  }

  function render(f) {
    prims = []; overs = []; curM = null; curT = null; nid = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lit.fill(-1);
    build(f, f * TAU / N);
    for (const p of prims) cast(p);
    // 曲面の打ち残し（周りより奥が透けた1点）を埋める
    for (let i = size + 1; i < len - size - 1; i++) {
      const id = oid[i - 1];
      if (!id || oid[i + 1] !== id || oid[i - size] !== id || oid[i + size] !== id) continue;
      if (Math.min(dep[i - 1], dep[i + 1], dep[i - size], dep[i + size]) - dep[i] > 3) { col[i] = col[i - 1]; lin[i] = lin[i - 1]; dep[i] = dep[i - 1]; oid[i] = id; }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#d02432"), org = ramp("#f0741c"), yel = ramp("#ffd447"), grn = ramp("#369e4a"), cream = ramp("#fff5e2"), neck = ramp("#d9c2a6"), hole = flat("#2c1a2a");
  function build(f, ph) {
    const wind = v => Math.sin(ph * 2 - v * 3.2) * v;
    const P = (u, v) => {
      const a = u * TAU, t = a - Math.PI / 4;
      const R = (6 + 24 * v) / (Math.abs(Math.cos(t)) + Math.abs(Math.sin(t)));
      const fold = 1 + 0.085 * Math.sin(a * 10 + Math.sin(ph * 2) * 1.2) * v;
      const r = R * fold * 1.08;
      const w = wind(v);
      return [Math.cos(a) * r + w * 1.8, Math.sin(a) * r - w * 1.2, 36 - v * 17 - Math.pow(v, 1.6) * R * 0.45 + 1.6 * w * Math.sin(a * 2)];
    };
    const bands = [red, org, yel, grn];
    S.surf(260, 70, P, (u, v) => {
      const k = v * 8.2;
      if (k % 2 > 1.72 && Math.floor(u * 90) % 2) return cream;
      return bands[Math.floor(k) % 4];
    });
    // 房飾り（ばらばらに弾む）
    for (let k = 0; k < 36; k++) {
      const p = P((k + 0.5) / 36, 1);
      const sx = 1.4 * Math.sin(ph * 3 + k * 1.7), l = 6 + 1.6 * Math.sin(ph * 4 + k * 2.3);
      const c = ["#ffd447", "#ee4a3e", "#6cc84e", "#ff9e30"][k % 4];
      S.wire([p, [p[0] + sx, p[1] - sx * 0.5, p[2] - l]], hex(c), 1, 0.5);
    }
    S.cyl(0, 0, 33, 37.4, 8, 6.6, neck);
    S.cyl(0, 0, 37, 37.8, 4.8, 4.8, hole);
    for (const sg of [-1, 1]) {
      const e = [9 + sg * 4 + wind(0.6) * 1.5, 9 - sg * 4, 24];
      S.wire([[4 + sg * 2, 4 - sg * 2, 37], e], hex("#fff5e2"), 1, 3);
      S.ell(e[0], e[1], e[2], 1.8, 1.8, 1.8, red);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mexican_poncho_iso;
},
function(){
const ballet_tutu_shoes_iso = (() => {
  // バレエの衣装　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lit = new Int8Array(len);
  const OX = 42, OY = 54, K = 0.904;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, nid = 0;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const q = world(p);
    return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2])), q[0] + q[1] + q[2]];
  }
  function plot(x, y, d, c, id, line) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = line; oid[i] = id; lit[i] = -1;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = ++nid;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（0:xy 1:xz 2:yz）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(pts, ax, h0, h1, mat, pat) {
    const at = (p, h) => ax === 0 ? [p[0], p[1], h] : ax === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([n[0], n[1], n[2], h1, -n[0], -n[1], -n[2], -h0]);
    const all = pts.map(p => at(p, h0)).concat(pts.map(p => at(p, h1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // 以後の部品を pivot 中心に M で回し shift だけ動かす（引数なしで解除）
    rot(M, pivot, shift) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, z0, z1, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const M = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(Math.max(-1, Math.min(1, d[2] / l)))));
      const m0 = curM, t0 = curT;
      curT = world(a); curM = m0 ? mul(m0, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    chain(pts, r, mat, step) { // 点列に沿った丸いひも・管
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (step || r)));
        for (let j = i ? 1 : 0; j <= n; j++) S.ell(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[2] + (b[2] - a[2]) * j / n, r, r, r, mat);
      }
    },
    // 曲面：P(u,v) を細かく打つ（u,v は0〜1）。mat は色の階段か (u,v)=>階段|null
    surf(nu, nv, P, mat, bias) {
      const id = ++nid, fn = typeof mat === "function", M = curM, t = curT;
      nu = Math.ceil(nu * 0.68); nv = Math.ceil(nv * 0.68);
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        for (let j = 0; j <= nv; j++) {
          const v = j / nv, p = P(u, v);
          let X = p[0], Y = p[1], Z = p[2];
          if (M) {
            X = M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0];
            Y = M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1];
            Z = M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2];
          }
          const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const at = y * size + x, d = X + Y + Z + (bias || 0);
          // 同じ面がほぼ同じ深さで打ち済みなら省く
          if (d <= dep[at] || (oid[at] === id && d <= dep[at] + 0.7)) continue;
          const r = fn ? mat(u, v) : mat;
          if (!r) continue;
          const a = P(u + 0.004, v), b = P(u, v + 0.004);
          const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          if (M) {
            const qx = M[0] * nx + M[1] * ny + M[2] * nz, qy = M[3] * nx + M[4] * ny + M[5] * nz;
            nz = M[6] * nx + M[7] * ny + M[8] * nz; nx = qx; ny = qy;
          }
          let l = Math.sqrt(nx * nx + ny * ny + nz * nz);
          if (l < 1e-9) { nx = 0; ny = 0; nz = 1; l = 1; }
          if (nx + ny + nz < 0) l = -l;
          dep[at] = d; col[at] = r[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))]; lin[at] = r[0]; oid[at] = id; lit[at] = -1;
        }
      }
    },
    wire(pts, c, w, bias) { // 奥行き判定つきの線
      const id = ++nid;
      for (let k = 0; k < pts.length - 1; k++) {
        const a = scr(pts[k]), b = scr(pts[k + 1]);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          const d = a[2] + (b[2] - a[2]) * i / n + (bias === undefined ? 1 : bias);
          plot(x, y, d, c, id, c);
          if (w > 1) plot(x + 1, y, d, c, id, c);
          if (w > 2) plot(x, y + 1, d, c, id, c);
        }
      }
    },
    ring(cx, cy, cz, rx, ry, c, a0, a1, w, bias) { // 水平の輪（角度範囲指定）
      const pts = [];
      for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz]); }
      S.wire(pts, c, w, bias);
    },
    // 以下は一番手前に重ねる光や湯気
    dot(p, c, dx, dy) { const q = scr(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), c]); },
    spark(p, r, c) {
      const q = scr(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c || WHITE : WHITE;
        overs.push([q[0] + k, q[1], cc], [q[0], q[1] + k, cc]);
      }
    },
    steam(p, h, t, c1, c2) {
      const q = scr(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + 96) % 8 > 5) continue;
        const x = q[0] + Math.round(1.8 * Math.sin(k * 0.55 - t * TAU / 16)), y = q[1] - k;
        overs.push([x, y, c1], [x + 1, y, k < h * 0.6 ? c2 : c1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      if (A < -1e-9) { // 傾きの急な円すい：内側は [sa, sb] の外側
        if (zb >= sb || zb <= sa) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz; return true; }
        if (sa < za) return false;
        sb = sa;
      }
      if (sb >= zb && A > -1e-9) {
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

  function cast(p) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        const s = shade((nx * LX + ny * LY + nz * LZ) / LL);
        dep[i] = dv; oid[i] = p.id;
        col[i] = r[s]; lin[i] = r[0];
        lit[i] = p.k === 2 ? -1 : s;
        if (s === 3 && p.k !== 2) lin[i] = r[0];
        p.ramp = r;
      }
    }
    // 上面の手前の縁に1pxの光を入れる
    if (p.k !== 2 && !p.pat) {
      for (let y = ya; y < yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (oid[i] === p.id && lit[i] === 3 && oid[i + size] === p.id && lit[i + size] >= 0 && lit[i + size] < 3) col[i] = p.mat[4];
        }
      }
    }
  }

  function render(f) {
    prims = []; overs = []; curM = null; curT = null; nid = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lit.fill(-1);
    build(f, f * TAU / N);
    for (const p of prims) cast(p);
    // 曲面の打ち残し（周りより奥が透けた1点）を埋める
    for (let i = size + 1; i < len - size - 1; i++) {
      const id = oid[i - 1];
      if (!id || oid[i + 1] !== id || oid[i - size] !== id || oid[i + size] !== id) continue;
      if (Math.min(dep[i - 1], dep[i + 1], dep[i - size], dep[i + size]) - dep[i] > 3) { col[i] = col[i - 1]; lin[i] = lin[i - 1]; dep[i] = dep[i - 1]; oid[i] = id; }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#f4f0f6", 0.36), white2 = ramp("#dcd4e4", 0.4), white3 = ramp("#fffbf2", 0.34), pink = ramp("#ee6fa0"), pinkL = ramp("#ffa6c4", 0.45), satin = ramp("#ffc4d6", 0.45), inner = flat("#8a2455");
  function build(f, ph) {
    const sway = Math.sin(ph * 2);
    // トウシューズ（床に寝かせた左右一足）
    for (const [cx, cy, o] of [[9, 25, 0], [23, 12, 2.4]]) {
      const lift = 1.6 * Math.max(0, Math.sin(ph * 2 + o));
      const z = lift + 3.4;
      S.rod([cx - 4, cy, z], [cx + 9, cy, z - 0.8], 3.9, 2.4, satin);
      S.ell(cx - 4, cy, z, 4.6, 3.9, 3.9, satin);
      S.ell(cx - 3, cy, z + 3.2, 4.2, 2.3, 1.2, inner);
      S.wire([[cx + 1, cy - 3, z + 3], [cx + 4, cy + 3, z + 2]], hex("#c4417a"), 1, 6);
      S.wire([[cx + 4, cy - 3, z + 2], [cx + 1, cy + 3, z + 3]], hex("#c4417a"), 1, 6);
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        pts.push([cx - 5 - k * 0.9 + 1.5 * Math.sin(ph * 2 - k * 0.7 + o), cy + k * 0.5 + 2.2 * Math.sin(ph * 2 - k * 0.6 + o), Math.max(0, z + 1 - k * 0.4)]);
      }
      S.wire(pts, hex("#ee6fa0"), 2, 3);
    }
    // チュチュ（下の層から）
    const layers = [[29, 16, white3, 3], [26, 19, white3, 2], [23, 21, white, 1], [20, 22, white2, 0]];
    layers.forEach(([z, r, m, i]) => {
      const P = (u, v) => {
        const a = u * TAU;
        const rr = 4 + (r - 4) * v * (1 + 0.075 * Math.sin(a * 18 + ph * 4 + i * 2));
        const wz = Math.sin(a * 2 - ph * 2 + i * 0.7) * 2.2 * v + 1.2 * Math.sin(a * 18 + ph * 4 + i * 2 + 1.4) * v;
        return [Math.cos(a) * rr, Math.sin(a) * rr, z + wz - v * v * 3 + 3];
      };
      S.surf(210, 32, P, (u, v) => v > 0.93 ? white2 : m);
    });
    // 身ごろ
    S.cyl(0, 0, 29, 35, 5.6, 4.4, white);
    S.cyl(0, 0, 35, 45, 4.4, 7, white3, (x, y, z) => (Math.abs(x - y) < 1 && Math.floor(z) % 3 === 0 ? pinkL : white3));
    S.cyl(0, 0, 31, 34, 6, 5.8, pink);
    for (const sg of [-1, 1]) {
      S.wire([[sg * 5, -sg * 5, 45], [sg * 3.6, -sg * 3.6, 51]], hex("#d9c2a6"), 2, 3);
      S.wire([[4.5 + sg, 4.5 - sg, 32], [8 + sg * 3 + sway, 8 - sg * 3 - sway, 24]], hex("#ee6fa0"), 2, 8);
      S.ell(4.6 + sg * 2, 4.6 - sg * 2, 33, 2, 2, 1.6, pinkL);
    }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      if (t < 8) S.spark([[-22, 6, 36], [8, -22, 40], [22, -6, 14]][k], t > 2 && t < 6 ? 2 : 1, hex("#ffa6c4"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ballet_tutu_shoes_iso;
},
function(){
const cup_and_dice_chohan_iso = (() => {
  // 壺振りのサイコロ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lit = new Int8Array(len);
  const OX = 40, OY = 58, K = 0.708;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, nid = 0;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const q = world(p);
    return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2])), q[0] + q[1] + q[2]];
  }
  function plot(x, y, d, c, id, line) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = line; oid[i] = id; lit[i] = -1;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = ++nid;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（0:xy 1:xz 2:yz）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(pts, ax, h0, h1, mat, pat) {
    const at = (p, h) => ax === 0 ? [p[0], p[1], h] : ax === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([n[0], n[1], n[2], h1, -n[0], -n[1], -n[2], -h0]);
    const all = pts.map(p => at(p, h0)).concat(pts.map(p => at(p, h1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // 以後の部品を pivot 中心に M で回し shift だけ動かす（引数なしで解除）
    rot(M, pivot, shift) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, z0, z1, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const M = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(Math.max(-1, Math.min(1, d[2] / l)))));
      const m0 = curM, t0 = curT;
      curT = world(a); curM = m0 ? mul(m0, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    chain(pts, r, mat, step) { // 点列に沿った丸いひも・管
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (step || r)));
        for (let j = i ? 1 : 0; j <= n; j++) S.ell(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[2] + (b[2] - a[2]) * j / n, r, r, r, mat);
      }
    },
    // 曲面：P(u,v) を細かく打つ（u,v は0〜1）。mat は色の階段か (u,v)=>階段|null
    surf(nu, nv, P, mat, bias) {
      const id = ++nid, fn = typeof mat === "function", M = curM, t = curT;
      nu = Math.ceil(nu * 0.68); nv = Math.ceil(nv * 0.68);
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        for (let j = 0; j <= nv; j++) {
          const v = j / nv, p = P(u, v);
          let X = p[0], Y = p[1], Z = p[2];
          if (M) {
            X = M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0];
            Y = M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1];
            Z = M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2];
          }
          const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const at = y * size + x, d = X + Y + Z + (bias || 0);
          // 同じ面がほぼ同じ深さで打ち済みなら省く
          if (d <= dep[at] || (oid[at] === id && d <= dep[at] + 0.7)) continue;
          const r = fn ? mat(u, v) : mat;
          if (!r) continue;
          const a = P(u + 0.004, v), b = P(u, v + 0.004);
          const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          if (M) {
            const qx = M[0] * nx + M[1] * ny + M[2] * nz, qy = M[3] * nx + M[4] * ny + M[5] * nz;
            nz = M[6] * nx + M[7] * ny + M[8] * nz; nx = qx; ny = qy;
          }
          let l = Math.sqrt(nx * nx + ny * ny + nz * nz);
          if (l < 1e-9) { nx = 0; ny = 0; nz = 1; l = 1; }
          if (nx + ny + nz < 0) l = -l;
          dep[at] = d; col[at] = r[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))]; lin[at] = r[0]; oid[at] = id; lit[at] = -1;
        }
      }
    },
    wire(pts, c, w, bias) { // 奥行き判定つきの線
      const id = ++nid;
      for (let k = 0; k < pts.length - 1; k++) {
        const a = scr(pts[k]), b = scr(pts[k + 1]);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          const d = a[2] + (b[2] - a[2]) * i / n + (bias === undefined ? 1 : bias);
          plot(x, y, d, c, id, c);
          if (w > 1) plot(x + 1, y, d, c, id, c);
          if (w > 2) plot(x, y + 1, d, c, id, c);
        }
      }
    },
    ring(cx, cy, cz, rx, ry, c, a0, a1, w, bias) { // 水平の輪（角度範囲指定）
      const pts = [];
      for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz]); }
      S.wire(pts, c, w, bias);
    },
    // 以下は一番手前に重ねる光や湯気
    dot(p, c, dx, dy) { const q = scr(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), c]); },
    spark(p, r, c) {
      const q = scr(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c || WHITE : WHITE;
        overs.push([q[0] + k, q[1], cc], [q[0], q[1] + k, cc]);
      }
    },
    steam(p, h, t, c1, c2) {
      const q = scr(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + 96) % 8 > 5) continue;
        const x = q[0] + Math.round(1.8 * Math.sin(k * 0.55 - t * TAU / 16)), y = q[1] - k;
        overs.push([x, y, c1], [x + 1, y, k < h * 0.6 ? c2 : c1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      if (A < -1e-9) { // 傾きの急な円すい：内側は [sa, sb] の外側
        if (zb >= sb || zb <= sa) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz; return true; }
        if (sa < za) return false;
        sb = sa;
      }
      if (sb >= zb && A > -1e-9) {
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

  function cast(p) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        const s = shade((nx * LX + ny * LY + nz * LZ) / LL);
        dep[i] = dv; oid[i] = p.id;
        col[i] = r[s]; lin[i] = r[0];
        lit[i] = p.k === 2 ? -1 : s;
        if (s === 3 && p.k !== 2) lin[i] = r[0];
        p.ramp = r;
      }
    }
    // 上面の手前の縁に1pxの光を入れる
    if (p.k !== 2 && !p.pat) {
      for (let y = ya; y < yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (oid[i] === p.id && lit[i] === 3 && oid[i + size] === p.id && lit[i + size] >= 0 && lit[i + size] < 3) col[i] = p.mat[4];
        }
      }
    }
  }

  function render(f) {
    prims = []; overs = []; curM = null; curT = null; nid = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lit.fill(-1);
    build(f, f * TAU / N);
    for (const p of prims) cast(p);
    // 曲面の打ち残し（周りより奥が透けた1点）を埋める
    for (let i = size + 1; i < len - size - 1; i++) {
      const id = oid[i - 1];
      if (!id || oid[i + 1] !== id || oid[i - size] !== id || oid[i + size] !== id) continue;
      if (Math.min(dep[i - 1], dep[i + 1], dep[i - size], dep[i + size]) - dep[i] > 3) { col[i] = col[i - 1]; lin[i] = lin[i - 1]; dep[i] = dep[i - 1]; oid[i] = id; }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const cush = ramp("#c42430"), cushD = ramp("#8a1424"), gold = ramp("#e8a82a"), bam = ramp("#d9a860"), bam2 = ramp("#b98440"), rim = ramp("#8a5a2a"), die = ramp("#f4ecdc", 0.4), pipB = flat("#2c2838"), pipR = flat("#d02432");
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
  function dice(cx, cy, top, left, right) {
    const h = 5.4, cz = 6 + h;
    const has = (n, a, b, big) => PIPS[n].some(p => Math.hypot(a - p[0] * 2.8, b - p[1] * 2.8) < (big ? 2.4 : 1.25));
    S.box(cx, cy, cz, h, h, h, die, (x, y, z, nx, ny, nz) => {
      const a = x - cx, b = y - cy, c = z - cz;
      const n = nz > 0.5 ? top : ny > 0.5 ? left : right;
      const u = nz > 0.5 ? a : ny > 0.5 ? a : b, v = nz > 0.5 ? b : c;
      return has(n, u, v, n === 1) ? (n === 1 ? pipR : pipB) : die;
    });
  }
  function build(f) {
    // 座布団
    S.vpr(0, 6, [[-24, -18], [-18, -24], [18, -24], [24, -18], [24, 18], [18, 24], [-18, 24], [-24, 18]], cush, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.max(Math.abs(x), Math.abs(y)) > 19 ? cushD : (Math.floor(x + 40) % 7 === 0 && Math.floor(y + 40) % 7 === 0 ? gold : cush);
      return z < 2.5 ? cushD : cush;
    });
    for (const [x, y] of [[-22, -22], [22, -22], [-22, 22], [22, 22]]) S.ell(x, y, 5, 2.8, 2.8, 2.6, gold);
    // 壺の位置
    let x = 0, y = 0, z = 26, a = 0;
    if (f < 16) {
      x = 6 * Math.sin(f * Math.PI / 4); y = -x; z = 28 + 3 * Math.cos(f * Math.PI / 4); a = 0.35 * Math.sin(f * Math.PI / 4);
    } else if (f < 20) z = 28 - (f - 15) * 5.5;
    else if (f < 28) z = 6;
    else if (f < 34) { const u = (f - 27) / 6; z = 6 + 26 * u; x = -13 * u; y = -13 * u; a = -0.45 * u; }
    else if (f < 43) { z = 32; x = -13; y = -13; a = -0.45; }
    else { const u = (f - 42) / 6; z = 32 - 4 * u; x = -13 * (1 - u); y = -13 * (1 - u); a = -0.45 * (1 - u); }
    if (f >= 26 && f < 45) {
      dice(-7, 8, 6, 3, 2);
      dice(8, -6, 1, 2, 3);
    }
    S.rot(mul(Ry(a * 0.7), Rx(-a * 0.7)), [x, y, z + 9]);
    const weave = (lx, ly, lz) => {
      const ang = Math.atan2(ly - y, lx - x);
      const i = Math.floor((ang + 4) * 7), j = Math.floor((lz - z) / 2.6);
      return (i + j) & 1 ? bam : bam2;
    };
    S.cyl(x, y, z, z + 21, 14.5, 9.5, bam, weave);
    S.cyl(x, y, z, z + 3.5, 15.6, 14.6, rim);
    S.cyl(x, y, z + 12, z + 14, 12.6, 12.2, rim);
    S.cyl(x, y, z + 20, z + 22.5, 10.2, 9.6, rim, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 && Math.hypot(lx - x, ly - y) < 7 ? weave(lx, ly, lz + (Math.floor(lx - x + 20) % 5 < 2 ? 3 : 0)) : rim));
    S.rot();
    if (f < 16) {
      for (const s of [-1, 1]) {
        const bx = x + s * 14, by = y - s * 14;
        for (const zz of [z + 4 + (f % 4), z + 16 - (f % 4)]) S.wire([[bx, by, zz], [bx + s * 2, by - s * 2, zz + 3]], hex("#e8a82a"), 2, 40);
      }
    }
    if (f >= 20 && f < 24) for (const s of [-1, 1]) S.spark([s * (17 + f - 20), -s * (17 + f - 20), 8], 2, hex("#ffd447"));
    if (f >= 34 && f < 42) {
      S.spark([-16, 14, 26], f % 4 < 2 ? 2 : 3, hex("#ffd447"));
      S.spark([16, -12, 20], 2, hex("#ffd447"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cup_and_dice_chohan_iso;
},
function(){
const shadow_puppet_theater_iso = (() => {
  // 影絵芝居の舞台　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lit = new Int8Array(len);
  const OX = 40, OY = 60, K = 0.764;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, nid = 0;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const q = world(p);
    return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2])), q[0] + q[1] + q[2]];
  }
  function plot(x, y, d, c, id, line) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = line; oid[i] = id; lit[i] = -1;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = ++nid;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（0:xy 1:xz 2:yz）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(pts, ax, h0, h1, mat, pat) {
    const at = (p, h) => ax === 0 ? [p[0], p[1], h] : ax === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([n[0], n[1], n[2], h1, -n[0], -n[1], -n[2], -h0]);
    const all = pts.map(p => at(p, h0)).concat(pts.map(p => at(p, h1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // 以後の部品を pivot 中心に M で回し shift だけ動かす（引数なしで解除）
    rot(M, pivot, shift) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, z0, z1, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const M = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(Math.max(-1, Math.min(1, d[2] / l)))));
      const m0 = curM, t0 = curT;
      curT = world(a); curM = m0 ? mul(m0, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    chain(pts, r, mat, step) { // 点列に沿った丸いひも・管
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (step || r)));
        for (let j = i ? 1 : 0; j <= n; j++) S.ell(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[2] + (b[2] - a[2]) * j / n, r, r, r, mat);
      }
    },
    // 曲面：P(u,v) を細かく打つ（u,v は0〜1）。mat は色の階段か (u,v)=>階段|null
    surf(nu, nv, P, mat, bias) {
      const id = ++nid, fn = typeof mat === "function", M = curM, t = curT;
      nu = Math.ceil(nu * 0.68); nv = Math.ceil(nv * 0.68);
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        for (let j = 0; j <= nv; j++) {
          const v = j / nv, p = P(u, v);
          let X = p[0], Y = p[1], Z = p[2];
          if (M) {
            X = M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0];
            Y = M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1];
            Z = M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2];
          }
          const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const at = y * size + x, d = X + Y + Z + (bias || 0);
          // 同じ面がほぼ同じ深さで打ち済みなら省く
          if (d <= dep[at] || (oid[at] === id && d <= dep[at] + 0.7)) continue;
          const r = fn ? mat(u, v) : mat;
          if (!r) continue;
          const a = P(u + 0.004, v), b = P(u, v + 0.004);
          const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          if (M) {
            const qx = M[0] * nx + M[1] * ny + M[2] * nz, qy = M[3] * nx + M[4] * ny + M[5] * nz;
            nz = M[6] * nx + M[7] * ny + M[8] * nz; nx = qx; ny = qy;
          }
          let l = Math.sqrt(nx * nx + ny * ny + nz * nz);
          if (l < 1e-9) { nx = 0; ny = 0; nz = 1; l = 1; }
          if (nx + ny + nz < 0) l = -l;
          dep[at] = d; col[at] = r[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))]; lin[at] = r[0]; oid[at] = id; lit[at] = -1;
        }
      }
    },
    wire(pts, c, w, bias) { // 奥行き判定つきの線
      const id = ++nid;
      for (let k = 0; k < pts.length - 1; k++) {
        const a = scr(pts[k]), b = scr(pts[k + 1]);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          const d = a[2] + (b[2] - a[2]) * i / n + (bias === undefined ? 1 : bias);
          plot(x, y, d, c, id, c);
          if (w > 1) plot(x + 1, y, d, c, id, c);
          if (w > 2) plot(x, y + 1, d, c, id, c);
        }
      }
    },
    ring(cx, cy, cz, rx, ry, c, a0, a1, w, bias) { // 水平の輪（角度範囲指定）
      const pts = [];
      for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz]); }
      S.wire(pts, c, w, bias);
    },
    // 以下は一番手前に重ねる光や湯気
    dot(p, c, dx, dy) { const q = scr(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), c]); },
    spark(p, r, c) {
      const q = scr(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c || WHITE : WHITE;
        overs.push([q[0] + k, q[1], cc], [q[0], q[1] + k, cc]);
      }
    },
    steam(p, h, t, c1, c2) {
      const q = scr(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + 96) % 8 > 5) continue;
        const x = q[0] + Math.round(1.8 * Math.sin(k * 0.55 - t * TAU / 16)), y = q[1] - k;
        overs.push([x, y, c1], [x + 1, y, k < h * 0.6 ? c2 : c1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      if (A < -1e-9) { // 傾きの急な円すい：内側は [sa, sb] の外側
        if (zb >= sb || zb <= sa) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz; return true; }
        if (sa < za) return false;
        sb = sa;
      }
      if (sb >= zb && A > -1e-9) {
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

  function cast(p) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        const s = shade((nx * LX + ny * LY + nz * LZ) / LL);
        dep[i] = dv; oid[i] = p.id;
        col[i] = r[s]; lin[i] = r[0];
        lit[i] = p.k === 2 ? -1 : s;
        if (s === 3 && p.k !== 2) lin[i] = r[0];
        p.ramp = r;
      }
    }
    // 上面の手前の縁に1pxの光を入れる
    if (p.k !== 2 && !p.pat) {
      for (let y = ya; y < yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (oid[i] === p.id && lit[i] === 3 && oid[i + size] === p.id && lit[i + size] >= 0 && lit[i + size] < 3) col[i] = p.mat[4];
        }
      }
    }
  }

  function render(f) {
    prims = []; overs = []; curM = null; curT = null; nid = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lit.fill(-1);
    build(f, f * TAU / N);
    for (const p of prims) cast(p);
    // 曲面の打ち残し（周りより奥が透けた1点）を埋める
    for (let i = size + 1; i < len - size - 1; i++) {
      const id = oid[i - 1];
      if (!id || oid[i + 1] !== id || oid[i - size] !== id || oid[i + size] !== id) continue;
      if (Math.min(dep[i - 1], dep[i + 1], dep[i - size], dep[i + size]) - dep[i] > 3) { col[i] = col[i - 1]; lin[i] = lin[i - 1]; dep[i] = dep[i - 1]; oid[i] = id; }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#8a5230"), woodD = ramp("#6d3b23"), woodL = ramp("#b8763f"), gold = ramp("#e8a82a");
  const ink = flat("#17131f"), glow = ["#fff3a6", "#ffd447", "#ffc766", "#ff9e30", "#f0741c"].map(flat), rod = flat("#8a4a20"), eye = flat("#ffd447");
  function near(x, y, ax, ay, bx, by, r) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y) <= r;
  }
  function build(f, ph) {
    const fl = 1.5 * Math.sin(ph * 6) + Math.sin(ph * 10);
    const dx = 5 * Math.sin(ph);
    const body = k => [25 + dx + k * 3, 23 + 3.2 * Math.sin(ph * 2 - k * 0.95)];
    const segs = [];
    for (let k = 0; k < 8; k++) {
      const a = body(k), b = body(k + 1);
      segs.push([a[0], a[1], b[0], b[1], 3 - k * 0.27]);
      segs.push([a[0] + 1, a[1] - 3, a[0] + 2, a[1] - 5 + k * 0.35, 0.7]);
    }
    const [hx, hy] = body(0), jaw = 1.5 + 1.5 * Math.sin(ph * 4);
    segs.push([hx - 2, hy - 2, hx - 8, hy - 2, 1.8], [hx - 1, hy + 1, hx - 8, hy + 1 + jaw, 1], [hx, hy - 3, hx + 4, hy - 8, 0.9], [hx - 2, hy - 3, hx, hy - 8, 0.8], [hx - 1, hy - 1, hx, hy - 1, 3.4]);
    for (const k of [2, 6]) {
      const [lx, ly] = body(k), m = 2.5 * Math.sin(ph * 4 + k);
      segs.push([lx, ly + 1, lx - 2 + m, ly + 6, 1], [lx - 2 + m, ly + 6, lx - 4 + m, ly + 7, 0.6]);
    }
    const px0 = 34 - 9 * Math.sin(ph), sw = Math.sin(ph * 3);
    segs.push([px0, 37, px0, 43, 3], [px0, 41, px0, 44, 3.8], [px0, 33, px0, 33.5, 2.8], [px0, 30.5, px0, 30.5, 1.4],
      [px0 - 1, 37, px0 - 7, 37 - 4 * sw, 1], [px0 + 1, 37, px0 + 7, 37 + 4 * sw, 1],
      [px0 - 2, 45, px0 - 3 - 2 * sw, 49, 0.9], [px0 + 2, 45, px0 + 3 - 2 * sw, 49, 0.9]);
    const rods = [[px0, 45, px0, 51], [px0 - 7, 37 - 4 * sw, px0 - 9, 50], [px0 + 7, 37 + 4 * sw, px0 + 9, 50]];
    // 台座と木枠
    S.box(0, 0, 3, 28, 11, 3, woodD, (x, y, z, nx, ny, nz) => nz > 0.5 ? wood : woodD);
    S.box(0, -1, 26, 23, 2, 20, glow[1], (x, y, z, nx, ny, nz) => {
      if (ny < 0.5) return wood;
      const lx = 34 + x * 0.98, ly = 32 - (z - 26) * 0.97;
      if (Math.round(lx - 0.5) === Math.round(hx - 2) && Math.round(ly - 0.5) === Math.round(hy - 2)) return eye;
      for (const s of segs) if (near(lx, ly, s[0], s[1], s[2], s[3], s[4])) return ink;
      for (const s of rods) if (near(lx, ly, s[0], s[1], s[2], s[3], 0.6)) return rod;
      const d = Math.hypot(lx - 34, (ly - 34) * 1.2) + fl + (Math.floor(lx) % 11 === 3 ? 3 : 0);
      return glow[d < 9 ? 0 : d < 17 ? 1 : d < 23 ? 2 : d < 28 ? 3 : 4];
    });
    for (const sg of [-1, 1]) {
      S.box(sg * 25, 0, 26, 2.6, 4, 20, wood);
      S.ell(sg * 25, 0, 54, 2.6, 2.6, 2.6, gold);
      for (const z of [14, 38]) S.box(sg * 25, 4.4, z, 1.2, 0.5, 1.2, gold);
    }
    S.box(0, 0, 48.5, 29, 4.6, 2.8, woodL);
    S.box(0, 0, 7.4, 23, 3, 1.4, woodL);
    for (let x = -18; x <= 18; x += 9) S.box(x, 4.8, 48.5, 1.2, 0.4, 1.2, gold);
    // 灯
    S.cyl(0, 8, 6, 8, 4.4, 4.4, woodD);
    S.ell(0, 8, 10.6, 3.2, 3.2, 3 + (f % 8 < 4 ? 0 : 0.8), flat("#ff9e30"));
    S.ell(0.5, 9.5, 11, 2, 2, 2.2, flat("#ffd447"));
    S.ell(1, 10.5, 11.4, 1, 1, 1.2, flat("#fff3a6"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return shadow_puppet_theater_iso;
},
function(){
const crocodile_teeth_game_iso = (() => {
  // ワニの歯押しゲーム　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lit = new Int8Array(len);
  const OX = 37, OY = 48, K = 0.756;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, nid = 0;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const q = world(p);
    return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2])), q[0] + q[1] + q[2]];
  }
  function plot(x, y, d, c, id, line) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = line; oid[i] = id; lit[i] = -1;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = ++nid;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（0:xy 1:xz 2:yz）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(pts, ax, h0, h1, mat, pat) {
    const at = (p, h) => ax === 0 ? [p[0], p[1], h] : ax === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([n[0], n[1], n[2], h1, -n[0], -n[1], -n[2], -h0]);
    const all = pts.map(p => at(p, h0)).concat(pts.map(p => at(p, h1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // 以後の部品を pivot 中心に M で回し shift だけ動かす（引数なしで解除）
    rot(M, pivot, shift) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, z0, z1, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const M = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(Math.max(-1, Math.min(1, d[2] / l)))));
      const m0 = curM, t0 = curT;
      curT = world(a); curM = m0 ? mul(m0, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    chain(pts, r, mat, step) { // 点列に沿った丸いひも・管
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (step || r)));
        for (let j = i ? 1 : 0; j <= n; j++) S.ell(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[2] + (b[2] - a[2]) * j / n, r, r, r, mat);
      }
    },
    // 曲面：P(u,v) を細かく打つ（u,v は0〜1）。mat は色の階段か (u,v)=>階段|null
    surf(nu, nv, P, mat, bias) {
      const id = ++nid, fn = typeof mat === "function", M = curM, t = curT;
      nu = Math.ceil(nu * 0.68); nv = Math.ceil(nv * 0.68);
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        for (let j = 0; j <= nv; j++) {
          const v = j / nv, p = P(u, v);
          let X = p[0], Y = p[1], Z = p[2];
          if (M) {
            X = M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0];
            Y = M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1];
            Z = M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2];
          }
          const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const at = y * size + x, d = X + Y + Z + (bias || 0);
          // 同じ面がほぼ同じ深さで打ち済みなら省く
          if (d <= dep[at] || (oid[at] === id && d <= dep[at] + 0.7)) continue;
          const r = fn ? mat(u, v) : mat;
          if (!r) continue;
          const a = P(u + 0.004, v), b = P(u, v + 0.004);
          const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          if (M) {
            const qx = M[0] * nx + M[1] * ny + M[2] * nz, qy = M[3] * nx + M[4] * ny + M[5] * nz;
            nz = M[6] * nx + M[7] * ny + M[8] * nz; nx = qx; ny = qy;
          }
          let l = Math.sqrt(nx * nx + ny * ny + nz * nz);
          if (l < 1e-9) { nx = 0; ny = 0; nz = 1; l = 1; }
          if (nx + ny + nz < 0) l = -l;
          dep[at] = d; col[at] = r[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))]; lin[at] = r[0]; oid[at] = id; lit[at] = -1;
        }
      }
    },
    wire(pts, c, w, bias) { // 奥行き判定つきの線
      const id = ++nid;
      for (let k = 0; k < pts.length - 1; k++) {
        const a = scr(pts[k]), b = scr(pts[k + 1]);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          const d = a[2] + (b[2] - a[2]) * i / n + (bias === undefined ? 1 : bias);
          plot(x, y, d, c, id, c);
          if (w > 1) plot(x + 1, y, d, c, id, c);
          if (w > 2) plot(x, y + 1, d, c, id, c);
        }
      }
    },
    ring(cx, cy, cz, rx, ry, c, a0, a1, w, bias) { // 水平の輪（角度範囲指定）
      const pts = [];
      for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz]); }
      S.wire(pts, c, w, bias);
    },
    // 以下は一番手前に重ねる光や湯気
    dot(p, c, dx, dy) { const q = scr(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), c]); },
    spark(p, r, c) {
      const q = scr(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c || WHITE : WHITE;
        overs.push([q[0] + k, q[1], cc], [q[0], q[1] + k, cc]);
      }
    },
    steam(p, h, t, c1, c2) {
      const q = scr(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + 96) % 8 > 5) continue;
        const x = q[0] + Math.round(1.8 * Math.sin(k * 0.55 - t * TAU / 16)), y = q[1] - k;
        overs.push([x, y, c1], [x + 1, y, k < h * 0.6 ? c2 : c1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      if (A < -1e-9) { // 傾きの急な円すい：内側は [sa, sb] の外側
        if (zb >= sb || zb <= sa) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz; return true; }
        if (sa < za) return false;
        sb = sa;
      }
      if (sb >= zb && A > -1e-9) {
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

  function cast(p) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        const s = shade((nx * LX + ny * LY + nz * LZ) / LL);
        dep[i] = dv; oid[i] = p.id;
        col[i] = r[s]; lin[i] = r[0];
        lit[i] = p.k === 2 ? -1 : s;
        if (s === 3 && p.k !== 2) lin[i] = r[0];
        p.ramp = r;
      }
    }
    // 上面の手前の縁に1pxの光を入れる
    if (p.k !== 2 && !p.pat) {
      for (let y = ya; y < yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (oid[i] === p.id && lit[i] === 3 && oid[i + size] === p.id && lit[i + size] >= 0 && lit[i + size] < 3) col[i] = p.mat[4];
        }
      }
    }
  }

  function render(f) {
    prims = []; overs = []; curM = null; curT = null; nid = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lit.fill(-1);
    build(f, f * TAU / N);
    for (const p of prims) cast(p);
    // 曲面の打ち残し（周りより奥が透けた1点）を埋める
    for (let i = size + 1; i < len - size - 1; i++) {
      const id = oid[i - 1];
      if (!id || oid[i + 1] !== id || oid[i - size] !== id || oid[i + size] !== id) continue;
      if (Math.min(dep[i - 1], dep[i + 1], dep[i - size], dep[i + size]) - dep[i] > 3) { col[i] = col[i - 1]; lin[i] = lin[i - 1]; dep[i] = dep[i - 1]; oid[i] = id; }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const green = ramp("#369e4a"), greenL = ramp("#5cc04c"), greenD = ramp("#1f7040"), belly = ramp("#b8ec7e"), mouth = ramp("#c4304a"), tongue = ramp("#ee6fa0"), tooth = ramp("#fdfaf0", 0.34), eyeW = flat("#ffffff"), pupil = flat("#17131f");
  function build(f, ph) {
    const shut = f >= 34 && f < 42;
    let a = 0.5 + 0.03 * Math.sin(ph * 4);
    if (f === 34 || f === 41) a = 0.25; else if (shut) a = 0;
    const pressed = k => !shut && f < 42 && f >= 5 * k + 3;
    const jawPts = [[-11, -16], [11, -16], [11, 18], [7, 23], [-7, 23], [-11, 18]];
    // 胴・しっぽ・足
    S.ell(0, -19, 10, 12, 11, 9.5, green);
    S.chain([[3, -27, 7], [10, -30, 8], [15, -29, 13], [15 + Math.sin(ph * 2), -27, 20]], 3.6, green, 1.6);
    for (const [x, y] of [[9, -30], [14.5, -29]]) S.ell(x, y, y === -30 ? 12 : 17, 1.8, 1.8, 2.2, greenD);
    for (const sg of [-1, 1]) for (const y of [-13, 14]) {
      S.ell(sg * 12.5, y, 3, 4.6, 5, 3, green);
      for (const k of [-2.4, 0, 2.4]) S.ell(sg * 13.5 + 1, y + 4 + k * 0.3, 1.4, 1.1, 1.1, 1.2, tooth);
    }
    // 下あご
    S.vpr(2, 9, jawPts, green, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return !shut && Math.abs(x) < 8.4 && y < 20.5 ? mouth : greenL;
      return z < 4.5 ? belly : (Math.floor((x + y + 60) / 4) % 2 && z < 6 ? greenD : green);
    });
    if (!shut) S.ell(0, 4, 9, 5, 13, 1.6, tongue);
    // 下の歯（一本ずつ沈む）
    if (!shut) {
      for (let k = 0; k < 6; k++) {
        const side = k < 3 ? 1 : -1;
        const x = side * 8.8, y = 18 - (k % 3) * 8;
        S.cyl(x, y, 9, pressed(k) ? 10.6 : 15, 2.3, pressed(k) ? 1.6 : 0.8, tooth);
      }
      for (const x of [-3.2, 3.2]) S.cyl(x, 21, 9, 14, 2.1, 0.8, tooth);
    }
    // 上あご（蝶番を中心に開閉）
    S.rot(Rx(a), [0, -14, 10]);
    S.vpr(11, 17, jawPts, green, (x, y, z, nx, ny, nz) => {
      if (nz < -0.5) return mouth;
      if (nz > 0.5) return Math.abs(x) < 6 && (Math.floor(y / 4) + Math.floor(x / 4)) % 2 === 0 ? greenD : green;
      return z < 12.4 ? belly : greenL;
    });
    S.ell(0, -4, 17, 8, 13, 3, green, (x, y) => (Math.floor((y + 40) / 4) % 2 && Math.abs(x) < 4 ? greenD : green));
    for (let k = 0; k < 4; k++) for (const sg of [-1, 1]) S.cyl(sg * 9, 16 - k * 7.5, 8, 11, 0.6, 1.9, tooth);
    for (const x of [-3.5, 3.5]) S.cyl(x, 21.5, 7.6, 11, 0.6, 1.9, tooth);
    for (const x of [-4, 4]) { S.ell(x, 18, 17.5, 2.8, 3, 2.4, greenL); S.ell(x, 19, 19.2, 1.2, 1.2, 1, pupil); }
    for (const sg of [-1, 1]) {
      S.ell(sg * 6.5, -9, 19, 5.2, 5.2, 5.6, greenL);
      S.ell(sg * 6.5, -5.4, 20.4, 3.4, 2.4, 3.6, eyeW);
      if (shut) S.ell(sg * 6.5, -3.2, 20.4, 2.8, 0.9, 0.9, pupil);
      else S.ell(sg * 6.3, -3.2, 20.2, 1.9, 1.2, 2.4, pupil);
    }
    S.rot();
    if (f >= 35 && f < 39) {
      const d = (f - 35) * 1.2;
      for (const [x, y, z] of [[-14, 22, 20], [2, 28, 20], [15, 20, 18]]) S.wire([[x, y, z + d], [x * 1.15, y * 1.12, z + 5 + d]], hex("#ffd447"), 2, 40);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return crocodile_teeth_game_iso;
},
function(){
const food_dehydrator_iso = (() => {
  // 食品乾燥機　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lit = new Int8Array(len);
  const OX = 40, OY = 64, K = 0.666;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, nid = 0;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const q = world(p);
    return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2])), q[0] + q[1] + q[2]];
  }
  function plot(x, y, d, c, id, line) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = line; oid[i] = id; lit[i] = -1;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = ++nid;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（0:xy 1:xz 2:yz）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(pts, ax, h0, h1, mat, pat) {
    const at = (p, h) => ax === 0 ? [p[0], p[1], h] : ax === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([n[0], n[1], n[2], h1, -n[0], -n[1], -n[2], -h0]);
    const all = pts.map(p => at(p, h0)).concat(pts.map(p => at(p, h1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // 以後の部品を pivot 中心に M で回し shift だけ動かす（引数なしで解除）
    rot(M, pivot, shift) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, z0, z1, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const M = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(Math.max(-1, Math.min(1, d[2] / l)))));
      const m0 = curM, t0 = curT;
      curT = world(a); curM = m0 ? mul(m0, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    chain(pts, r, mat, step) { // 点列に沿った丸いひも・管
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (step || r)));
        for (let j = i ? 1 : 0; j <= n; j++) S.ell(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[2] + (b[2] - a[2]) * j / n, r, r, r, mat);
      }
    },
    // 曲面：P(u,v) を細かく打つ（u,v は0〜1）。mat は色の階段か (u,v)=>階段|null
    surf(nu, nv, P, mat, bias) {
      const id = ++nid, fn = typeof mat === "function", M = curM, t = curT;
      nu = Math.ceil(nu * 0.68); nv = Math.ceil(nv * 0.68);
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        for (let j = 0; j <= nv; j++) {
          const v = j / nv, p = P(u, v);
          let X = p[0], Y = p[1], Z = p[2];
          if (M) {
            X = M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0];
            Y = M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1];
            Z = M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2];
          }
          const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const at = y * size + x, d = X + Y + Z + (bias || 0);
          // 同じ面がほぼ同じ深さで打ち済みなら省く
          if (d <= dep[at] || (oid[at] === id && d <= dep[at] + 0.7)) continue;
          const r = fn ? mat(u, v) : mat;
          if (!r) continue;
          const a = P(u + 0.004, v), b = P(u, v + 0.004);
          const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          if (M) {
            const qx = M[0] * nx + M[1] * ny + M[2] * nz, qy = M[3] * nx + M[4] * ny + M[5] * nz;
            nz = M[6] * nx + M[7] * ny + M[8] * nz; nx = qx; ny = qy;
          }
          let l = Math.sqrt(nx * nx + ny * ny + nz * nz);
          if (l < 1e-9) { nx = 0; ny = 0; nz = 1; l = 1; }
          if (nx + ny + nz < 0) l = -l;
          dep[at] = d; col[at] = r[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))]; lin[at] = r[0]; oid[at] = id; lit[at] = -1;
        }
      }
    },
    wire(pts, c, w, bias) { // 奥行き判定つきの線
      const id = ++nid;
      for (let k = 0; k < pts.length - 1; k++) {
        const a = scr(pts[k]), b = scr(pts[k + 1]);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          const d = a[2] + (b[2] - a[2]) * i / n + (bias === undefined ? 1 : bias);
          plot(x, y, d, c, id, c);
          if (w > 1) plot(x + 1, y, d, c, id, c);
          if (w > 2) plot(x, y + 1, d, c, id, c);
        }
      }
    },
    ring(cx, cy, cz, rx, ry, c, a0, a1, w, bias) { // 水平の輪（角度範囲指定）
      const pts = [];
      for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz]); }
      S.wire(pts, c, w, bias);
    },
    // 以下は一番手前に重ねる光や湯気
    dot(p, c, dx, dy) { const q = scr(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), c]); },
    spark(p, r, c) {
      const q = scr(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c || WHITE : WHITE;
        overs.push([q[0] + k, q[1], cc], [q[0], q[1] + k, cc]);
      }
    },
    steam(p, h, t, c1, c2) {
      const q = scr(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + 96) % 8 > 5) continue;
        const x = q[0] + Math.round(1.8 * Math.sin(k * 0.55 - t * TAU / 16)), y = q[1] - k;
        overs.push([x, y, c1], [x + 1, y, k < h * 0.6 ? c2 : c1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      if (A < -1e-9) { // 傾きの急な円すい：内側は [sa, sb] の外側
        if (zb >= sb || zb <= sa) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz; return true; }
        if (sa < za) return false;
        sb = sa;
      }
      if (sb >= zb && A > -1e-9) {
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

  function cast(p) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        const s = shade((nx * LX + ny * LY + nz * LZ) / LL);
        dep[i] = dv; oid[i] = p.id;
        col[i] = r[s]; lin[i] = r[0];
        lit[i] = p.k === 2 ? -1 : s;
        if (s === 3 && p.k !== 2) lin[i] = r[0];
        p.ramp = r;
      }
    }
    // 上面の手前の縁に1pxの光を入れる
    if (p.k !== 2 && !p.pat) {
      for (let y = ya; y < yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (oid[i] === p.id && lit[i] === 3 && oid[i + size] === p.id && lit[i + size] >= 0 && lit[i + size] < 3) col[i] = p.mat[4];
        }
      }
    }
  }

  function render(f) {
    prims = []; overs = []; curM = null; curT = null; nid = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lit.fill(-1);
    build(f, f * TAU / N);
    for (const p of prims) cast(p);
    // 曲面の打ち残し（周りより奥が透けた1点）を埋める
    for (let i = size + 1; i < len - size - 1; i++) {
      const id = oid[i - 1];
      if (!id || oid[i + 1] !== id || oid[i - size] !== id || oid[i + size] !== id) continue;
      if (Math.min(dep[i - 1], dep[i + 1], dep[i - size], dep[i + size]) - dep[i] > 3) { col[i] = col[i - 1]; lin[i] = lin[i - 1]; dep[i] = dep[i - 1]; oid[i] = id; }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#9099ad"), bodyD = ramp("#61677e"), top = ramp("#c3cbdb"), panel = flat("#2c2838"), tray = ramp("#c4e4f8", 0.4), rim = hex("#70a8d8"), rimL = hex("#eef8ff");
  const FR = [["#f0741c", "#ffc766", "#fff5e2"], ["#369e4a", "#b8ec7e", "#fff5e2"], ["#d02432", "#ff8a6c", "#ffdbe8"], ["#e8a82a", "#ffd447", "#fff5e2"]].map(c => c.map(h => ramp(h, 0.45)));
  function fruit(x, y, z, kind) {
    const c = FR[kind];
    S.cyl(x, y, z, z + 2.2, 6.2, 6.2, c[0], (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.5) return c[0];
      const d = Math.hypot(lx - x, ly - y), a = Math.atan2(ly - y, lx - x);
      if (d > 5) return c[0];
      if (d < 1.2 || Math.abs(Math.sin(a * 3)) < 0.28) return c[2];
      return c[1];
    });
  }
  function build(f, ph) {
    const hot = f % 12 < 8;
    // 土台
    for (const [x, y] of [[-14, 14], [14, -14], [14, 14]]) S.cyl(x, y, 0, 3, 3, 3, panel);
    S.cyl(0, 0, 2, 15, 23, 22, body, (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x) - Math.PI / 4;
      if (nz < 0.5 && Math.abs(a) < 0.55 && z > 5 && z < 12) return flat(hot ? (z > 7 && z < 10 && Math.abs(a) < 0.4 ? "#ffd447" : "#ff9e30") : "#f0741c");
      if (nz > 0.5) return Math.hypot(x, y) < 19 ? flat(hot ? "#ff9e30" : "#c24a14") : top;
      return z > 13 ? top : body;
    });
    for (const sg of [-1, 1]) S.ell(sg * 14 + 11.5, -sg * 14 + 11.5, 9, 2.2, 2.2, 2.2, sg < 0 ? (hot ? ramp("#ee4a3e") : bodyD) : bodyD);
    // 透明な棚と果物
    for (let i = 0; i < 3; i++) {
      const z = 17 + i * 14;
      S.ring(0, 0, z, 22, 22, rim, 0, TAU, 2, 0);
      S.ring(0, 0, z - 1.5, 22, 22, tray[2], -Math.PI / 4, Math.PI * 3 / 4, 2, 0);
      const spots = [[-11, -3], [3, -12], [9, 7], [-5, 11]];
      spots.forEach(([x, y], k) => fruit(x, y, z + 0.5, (i + k) % 4));
      for (const a of [-Math.PI / 4, Math.PI / 4, Math.PI * 3 / 4]) {
        S.wire([[Math.cos(a) * 22, Math.sin(a) * 22, z], [Math.cos(a) * 22, Math.sin(a) * 22, z + 14]], tray[3], 2, 0);
      }
    }
    // ふた
    S.ring(0, 0, 58, 22, 22, rim, 0, TAU, 2, 0);
    S.ring(0, 0, 60, 19, 19, rimL, Math.PI * 0.4, Math.PI * 1.1, 2, 0);
    for (let k = 0; k < 3; k++) {
      const a = k * TAU / 3 + Math.PI / 4;
      S.wire([[Math.cos(a) * 22, Math.sin(a) * 22, 58], [Math.cos(a) * 5, Math.sin(a) * 5, 63]], tray[3], 2, 0);
    }
    S.cyl(0, 0, 61, 66, 6, 4.6, bodyD);
    // 温風の波線
    for (const [x, y, o] of [[-12, 8, 0], [1, -1, 5], [10, -12, 10]]) S.steam([x, y, 68], 12, f + o, hex("#f0741c"), hex("#ff9e30"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_dehydrator_iso;
},
function(){
const ultrasonic_cleaner_iso = (() => {
  // 超音波洗浄機　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lit = new Int8Array(len);
  const OX = 40, OY = 58, K = 0.64;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, nid = 0;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const q = world(p);
    return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2])), q[0] + q[1] + q[2]];
  }
  function plot(x, y, d, c, id, line) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = line; oid[i] = id; lit[i] = -1;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = ++nid;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（0:xy 1:xz 2:yz）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(pts, ax, h0, h1, mat, pat) {
    const at = (p, h) => ax === 0 ? [p[0], p[1], h] : ax === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([n[0], n[1], n[2], h1, -n[0], -n[1], -n[2], -h0]);
    const all = pts.map(p => at(p, h0)).concat(pts.map(p => at(p, h1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // 以後の部品を pivot 中心に M で回し shift だけ動かす（引数なしで解除）
    rot(M, pivot, shift) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, z0, z1, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const M = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(Math.max(-1, Math.min(1, d[2] / l)))));
      const m0 = curM, t0 = curT;
      curT = world(a); curM = m0 ? mul(m0, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    chain(pts, r, mat, step) { // 点列に沿った丸いひも・管
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (step || r)));
        for (let j = i ? 1 : 0; j <= n; j++) S.ell(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[2] + (b[2] - a[2]) * j / n, r, r, r, mat);
      }
    },
    // 曲面：P(u,v) を細かく打つ（u,v は0〜1）。mat は色の階段か (u,v)=>階段|null
    surf(nu, nv, P, mat, bias) {
      const id = ++nid, fn = typeof mat === "function", M = curM, t = curT;
      nu = Math.ceil(nu * 0.68); nv = Math.ceil(nv * 0.68);
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        for (let j = 0; j <= nv; j++) {
          const v = j / nv, p = P(u, v);
          let X = p[0], Y = p[1], Z = p[2];
          if (M) {
            X = M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0];
            Y = M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1];
            Z = M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2];
          }
          const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const at = y * size + x, d = X + Y + Z + (bias || 0);
          // 同じ面がほぼ同じ深さで打ち済みなら省く
          if (d <= dep[at] || (oid[at] === id && d <= dep[at] + 0.7)) continue;
          const r = fn ? mat(u, v) : mat;
          if (!r) continue;
          const a = P(u + 0.004, v), b = P(u, v + 0.004);
          const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          if (M) {
            const qx = M[0] * nx + M[1] * ny + M[2] * nz, qy = M[3] * nx + M[4] * ny + M[5] * nz;
            nz = M[6] * nx + M[7] * ny + M[8] * nz; nx = qx; ny = qy;
          }
          let l = Math.sqrt(nx * nx + ny * ny + nz * nz);
          if (l < 1e-9) { nx = 0; ny = 0; nz = 1; l = 1; }
          if (nx + ny + nz < 0) l = -l;
          dep[at] = d; col[at] = r[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))]; lin[at] = r[0]; oid[at] = id; lit[at] = -1;
        }
      }
    },
    wire(pts, c, w, bias) { // 奥行き判定つきの線
      const id = ++nid;
      for (let k = 0; k < pts.length - 1; k++) {
        const a = scr(pts[k]), b = scr(pts[k + 1]);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          const d = a[2] + (b[2] - a[2]) * i / n + (bias === undefined ? 1 : bias);
          plot(x, y, d, c, id, c);
          if (w > 1) plot(x + 1, y, d, c, id, c);
          if (w > 2) plot(x, y + 1, d, c, id, c);
        }
      }
    },
    ring(cx, cy, cz, rx, ry, c, a0, a1, w, bias) { // 水平の輪（角度範囲指定）
      const pts = [];
      for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz]); }
      S.wire(pts, c, w, bias);
    },
    // 以下は一番手前に重ねる光や湯気
    dot(p, c, dx, dy) { const q = scr(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), c]); },
    spark(p, r, c) {
      const q = scr(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c || WHITE : WHITE;
        overs.push([q[0] + k, q[1], cc], [q[0], q[1] + k, cc]);
      }
    },
    steam(p, h, t, c1, c2) {
      const q = scr(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + 96) % 8 > 5) continue;
        const x = q[0] + Math.round(1.8 * Math.sin(k * 0.55 - t * TAU / 16)), y = q[1] - k;
        overs.push([x, y, c1], [x + 1, y, k < h * 0.6 ? c2 : c1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      if (A < -1e-9) { // 傾きの急な円すい：内側は [sa, sb] の外側
        if (zb >= sb || zb <= sa) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz; return true; }
        if (sa < za) return false;
        sb = sa;
      }
      if (sb >= zb && A > -1e-9) {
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

  function cast(p) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        const s = shade((nx * LX + ny * LY + nz * LZ) / LL);
        dep[i] = dv; oid[i] = p.id;
        col[i] = r[s]; lin[i] = r[0];
        lit[i] = p.k === 2 ? -1 : s;
        if (s === 3 && p.k !== 2) lin[i] = r[0];
        p.ramp = r;
      }
    }
    // 上面の手前の縁に1pxの光を入れる
    if (p.k !== 2 && !p.pat) {
      for (let y = ya; y < yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (oid[i] === p.id && lit[i] === 3 && oid[i + size] === p.id && lit[i + size] >= 0 && lit[i + size] < 3) col[i] = p.mat[4];
        }
      }
    }
  }

  function render(f) {
    prims = []; overs = []; curM = null; curT = null; nid = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lit.fill(-1);
    build(f, f * TAU / N);
    for (const p of prims) cast(p);
    // 曲面の打ち残し（周りより奥が透けた1点）を埋める
    for (let i = size + 1; i < len - size - 1; i++) {
      const id = oid[i - 1];
      if (!id || oid[i + 1] !== id || oid[i - size] !== id || oid[i + size] !== id) continue;
      if (Math.min(dep[i - 1], dep[i + 1], dep[i - size], dep[i + size]) - dep[i] > 3) { col[i] = col[i - 1]; lin[i] = lin[i - 1]; dep[i] = dep[i - 1]; oid[i] = id; }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#aab3c6"), steelD = ramp("#61677e"), steelL = ramp("#dfe4f0", 0.45), panel = flat("#2c2838"), water = ramp("#70c4f0", 0.3), waterD = ramp("#3b86d8", 0.3), foam = hex("#eef8ff"), goldC = hex("#e8a82a"), goldL = hex("#ffd447"), lens = hex("#cdeeff"), frame = hex("#7a4a10");
  function build(f, ph) {
    for (const x of [-18, 18]) for (const y of [-11, 11]) S.box(x, y, 1.5, 3, 3, 1.5, panel);
    // 水槽（水面が細かく震える）
    S.box(0, 0, 13, 23, 16, 11, steel, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.abs(x) > 19.5 || Math.abs(y) > 12.5) return steelL;
        if (x < -17.5 || y < -10.5) return steelD;
        const w = Math.sin(Math.hypot(x, y) * 1.15 - ph * 8) + Math.sin(x * 0.7 - y * 0.5 + ph * 4);
        return w > 1.2 ? flat("#cdeeff") : w < -1 ? waterD : water;
      }
      if (ny > 0.5) {
        if (x > -7 && x < 9 && z > 6 && z < 12) {
          const k = Math.floor((x + 6) / 3.6);
          return z > 7 && z < 11 && (x + 6) % 3.6 < 2.4 ? flat(k <= Math.floor(f / 6) % 4 ? "#70c4f0" : "#1c2c66") : panel;
        }
        if (Math.hypot(x + 15, z - 9) < 3.6) {
          const d = Math.hypot(x + 15, z - 9);
          return d > 2.4 ? panel : flat(f % 12 < 7 ? (d < 1.2 ? "#ffffff" : "#70c4f0") : "#2a52a8");
        }
        if (Math.hypot(x - 16, z - 9) < 3.4) return Math.hypot(x - 16, z - 9) > 2 ? steelD : steelL;
      }
      return z > 20.5 ? steelL : z < 4 ? steelD : steel;
    });
    // めがね
    for (const x of [-12, -1]) {
      S.surf(40, 12, (u, v) => [x + Math.cos(u * TAU) * 4.6 * v, 1 + Math.sin(u * TAU) * 4.6 * v, 24.8], () => [lens, lens, lens, lens, lens], 2);
      S.ring(x, 1, 25, 5.4, 5.4, frame, 0, TAU, 2, 3);
      S.wire([[x - 2.5, 0, 25.2], [x, -2.5, 25.2]], WHITE, 1, 6);
    }
    S.wire([[-7, 0, 26], [-6, 0, 26]], frame, 2, 4);
    S.wire([[-17, -1, 25], [-16, -9, 25]], frame, 2, 3);
    S.wire([[4, -1, 25], [6, -9, 25]], frame, 2, 3);
    // 指輪
    S.ring(12, 3, 25, 4.2, 4.2, goldC, 0, TAU, 2, 3);
    S.ring(12, 3, 26.4, 4.2, 4.2, goldL, 0, TAU, 1, 3);
    S.ell(12, -1.6, 27.5, 2.4, 2.4, 2.4, ramp("#70c4f0", 0.35));
    // 開いた透明なふた
    const L = (x, t) => [x, -16 - 7 * t, 24 + 24 * t];
    S.surf(130, 90, (u, v) => L(-22 + 44 * u, v), (u, v) => {
      const k = u * 44 + v * 30;
      return Math.abs(k % 30 - 8) < 1.6 ? flat("#ffffff") : Math.abs(k % 30 - 12) < 0.7 ? flat("#eef8ff") : flat("#b4d8f0");
    });
    S.wire([L(-22, 0), L(-22, 1), L(22, 1), L(22, 0), L(-22, 0)], hex("#5a80b8"), 2, 2);
    // 泡
    [[-15, 7], [-6, -7], [3, 8], [15, -6], [-13, -5], [6, -3], [17, 8], [-2, 9]].forEach(([x, y], i) => {
      const t = (f + i * 5) % 16;
      const p = [x, y, 24.5 + t * 0.55];
      if (i % 3 === 0 && t > 3) { S.dot(p, foam); S.dot(p, foam, 1, 0); S.dot(p, foam, 0, 1); S.dot(p, waterD[2], 1, 1); }
      else if (t < 12) S.dot(p, foam);
    });
    // 振動の線
    const d = (f % 6) < 3 ? 0 : 1.4;
    for (const [sx, sy] of [[-27 - d, 17 + d], [27 + d, -17 - d]]) {
      for (const z of [6, 16]) S.wire([[sx, sy, z + 4], [sx + (sx < 0 ? -2 : 2), sy - (sx < 0 ? -2 : 2), z + 1], [sx, sy, z - 2]], hex("#3b86d8"), 2, 30);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ultrasonic_cleaner_iso;
},
function(){
const kerosene_fan_heater_iso = (() => {
  // 石油ファンヒーター　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lit = new Int8Array(len);
  const OX = 46, OY = 57, K = 0.791;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, nid = 0;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const q = world(p);
    return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2])), q[0] + q[1] + q[2]];
  }
  function plot(x, y, d, c, id, line) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = line; oid[i] = id; lit[i] = -1;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = ++nid;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（0:xy 1:xz 2:yz）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(pts, ax, h0, h1, mat, pat) {
    const at = (p, h) => ax === 0 ? [p[0], p[1], h] : ax === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([n[0], n[1], n[2], h1, -n[0], -n[1], -n[2], -h0]);
    const all = pts.map(p => at(p, h0)).concat(pts.map(p => at(p, h1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // 以後の部品を pivot 中心に M で回し shift だけ動かす（引数なしで解除）
    rot(M, pivot, shift) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, z0, z1, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const M = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(Math.max(-1, Math.min(1, d[2] / l)))));
      const m0 = curM, t0 = curT;
      curT = world(a); curM = m0 ? mul(m0, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    chain(pts, r, mat, step) { // 点列に沿った丸いひも・管
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (step || r)));
        for (let j = i ? 1 : 0; j <= n; j++) S.ell(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[2] + (b[2] - a[2]) * j / n, r, r, r, mat);
      }
    },
    // 曲面：P(u,v) を細かく打つ（u,v は0〜1）。mat は色の階段か (u,v)=>階段|null
    surf(nu, nv, P, mat, bias) {
      const id = ++nid, fn = typeof mat === "function", M = curM, t = curT;
      nu = Math.ceil(nu * 0.68); nv = Math.ceil(nv * 0.68);
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        for (let j = 0; j <= nv; j++) {
          const v = j / nv, p = P(u, v);
          let X = p[0], Y = p[1], Z = p[2];
          if (M) {
            X = M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0];
            Y = M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1];
            Z = M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2];
          }
          const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const at = y * size + x, d = X + Y + Z + (bias || 0);
          // 同じ面がほぼ同じ深さで打ち済みなら省く
          if (d <= dep[at] || (oid[at] === id && d <= dep[at] + 0.7)) continue;
          const r = fn ? mat(u, v) : mat;
          if (!r) continue;
          const a = P(u + 0.004, v), b = P(u, v + 0.004);
          const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          if (M) {
            const qx = M[0] * nx + M[1] * ny + M[2] * nz, qy = M[3] * nx + M[4] * ny + M[5] * nz;
            nz = M[6] * nx + M[7] * ny + M[8] * nz; nx = qx; ny = qy;
          }
          let l = Math.sqrt(nx * nx + ny * ny + nz * nz);
          if (l < 1e-9) { nx = 0; ny = 0; nz = 1; l = 1; }
          if (nx + ny + nz < 0) l = -l;
          dep[at] = d; col[at] = r[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))]; lin[at] = r[0]; oid[at] = id; lit[at] = -1;
        }
      }
    },
    wire(pts, c, w, bias) { // 奥行き判定つきの線
      const id = ++nid;
      for (let k = 0; k < pts.length - 1; k++) {
        const a = scr(pts[k]), b = scr(pts[k + 1]);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          const d = a[2] + (b[2] - a[2]) * i / n + (bias === undefined ? 1 : bias);
          plot(x, y, d, c, id, c);
          if (w > 1) plot(x + 1, y, d, c, id, c);
          if (w > 2) plot(x, y + 1, d, c, id, c);
        }
      }
    },
    ring(cx, cy, cz, rx, ry, c, a0, a1, w, bias) { // 水平の輪（角度範囲指定）
      const pts = [];
      for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz]); }
      S.wire(pts, c, w, bias);
    },
    // 以下は一番手前に重ねる光や湯気
    dot(p, c, dx, dy) { const q = scr(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), c]); },
    spark(p, r, c) {
      const q = scr(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c || WHITE : WHITE;
        overs.push([q[0] + k, q[1], cc], [q[0], q[1] + k, cc]);
      }
    },
    steam(p, h, t, c1, c2) {
      const q = scr(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + 96) % 8 > 5) continue;
        const x = q[0] + Math.round(1.8 * Math.sin(k * 0.55 - t * TAU / 16)), y = q[1] - k;
        overs.push([x, y, c1], [x + 1, y, k < h * 0.6 ? c2 : c1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      if (A < -1e-9) { // 傾きの急な円すい：内側は [sa, sb] の外側
        if (zb >= sb || zb <= sa) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz; return true; }
        if (sa < za) return false;
        sb = sa;
      }
      if (sb >= zb && A > -1e-9) {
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

  function cast(p) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        const s = shade((nx * LX + ny * LY + nz * LZ) / LL);
        dep[i] = dv; oid[i] = p.id;
        col[i] = r[s]; lin[i] = r[0];
        lit[i] = p.k === 2 ? -1 : s;
        if (s === 3 && p.k !== 2) lin[i] = r[0];
        p.ramp = r;
      }
    }
    // 上面の手前の縁に1pxの光を入れる
    if (p.k !== 2 && !p.pat) {
      for (let y = ya; y < yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (oid[i] === p.id && lit[i] === 3 && oid[i + size] === p.id && lit[i + size] >= 0 && lit[i + size] < 3) col[i] = p.mat[4];
        }
      }
    }
  }

  function render(f) {
    prims = []; overs = []; curM = null; curT = null; nid = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lit.fill(-1);
    build(f, f * TAU / N);
    for (const p of prims) cast(p);
    // 曲面の打ち残し（周りより奥が透けた1点）を埋める
    for (let i = size + 1; i < len - size - 1; i++) {
      const id = oid[i - 1];
      if (!id || oid[i + 1] !== id || oid[i - size] !== id || oid[i + size] !== id) continue;
      if (Math.min(dep[i - 1], dep[i + 1], dep[i - size], dep[i + size]) - dep[i] > 3) { col[i] = col[i - 1]; lin[i] = lin[i - 1]; dep[i] = dep[i - 1]; oid[i] = id; }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const beige = ramp("#e4d4b8", 0.45), beigeL = ramp("#fff0d8", 0.42), beigeD = ramp("#c4ac8c"), dark = flat("#2c2838"), foot = ramp("#47435a");
  const F = ["#8a2c10", "#c24a14", "#f0741c", "#ff9e30", "#ffd447", "#fff3a6"].map(flat);
  function build(f, ph) {
    for (const x of [-20, 20]) S.box(x, 0, 2.2, 4.5, 11, 2.2, foot);
    const hi = x => 4.6 + 2.4 * Math.sin(x * 0.55 + ph * 6) + 1.6 * Math.sin(x * 0.27 - ph * 10);
    S.box(0, 0, 25, 26, 10, 21, beige, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return y < -2 && y > -7 && Math.abs(x) < 20 && Math.floor(x + 40) % 4 < 2 ? beigeD : beigeL;
      if (ny > 0.5) {
        if (Math.abs(x) < 22 && z > 8 && z < 24) {
          if (x < -20.6 || x > 20.6 || z < 9.4 || z > 22.6) return dark;
          if (Math.floor(x + 40) % 7 === 0) return foot;
          const d = z - 9.4, h = hi(x) + 2;
          if (d > h + 2) return F[0];
          if (d > h) return F[1];
          if (d > h - 2.4) return F[2];
          if (d > h - 5) return F[3];
          return F[d < 2 ? 5 : 4];
        }
        if (Math.abs(x) < 22 && z > 35 && z < 43.6) {
          if (x > -18 && x < -4 && z > 37 && z < 42) return flat(z > 38.4 && z < 40.6 && (x + 18) % 3 > 1 ? "#b8ec7e" : "#14462f");
          for (const [bx, c] of [[4, f % 16 < 10 ? "#ee4a3e" : "#6e0f1e"], [10.5, "#6cc84e"], [17, "#ffd447"]]) {
            if (Math.hypot(x - bx, z - 39.4) < 2.3) return flat(Math.hypot(x - bx + 0.8, z - 40.2) < 0.9 ? "#ffffff" : c);
          }
          return dark;
        }
        if (Math.abs(x) < 21 && (Math.abs(z - 27) < 0.6 || Math.abs(z - 30) < 0.6 || Math.abs(z - 33) < 0.6)) return beigeD;
      }
      if (nx > 0.5 && z > 30 && z < 34 && Math.abs(y) < 6) return beigeD;
      return beige;
    });
    S.box(0, 10.4, 6.2, 23, 1.2, 1, ramp("#9099ad"));
    // 温風の流れ
    [[-16, -3], [-6, -1], [6, 1], [16, 3]].forEach(([x, dx], i) => {
      for (let k = 0; k < 16; k++) {
        if (((k - f + 48 + i * 3) % 8) > 4) continue;
        const p = [x + dx * k / 8 + 1.4 * Math.sin(k * 0.7 - ph * 6 + i), 12 + k, Math.max(0.5, 9 - k * 0.45)];
        const c = hex(k < 5 ? "#f0741c" : k < 11 ? "#ff9e30" : "#ffc766");
        S.dot(p, c); S.dot(p, c, 1, 0);
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kerosene_fan_heater_iso;
},
function(){
const sakura_tea_iso = (() => {
  // 桜湯　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), lit = new Int8Array(len);
  const OX = 40, OY = 55, K = 0.829;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, nid = 0;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const q = world(p);
    return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) * 0.5 - q[2])), q[0] + q[1] + q[2]];
  }
  function plot(x, y, d, c, id, line) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = line; oid[i] = id; lit[i] = -1;
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = ++nid;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（0:xy 1:xz 2:yz）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(pts, ax, h0, h1, mat, pat) {
    const at = (p, h) => ax === 0 ? [p[0], p[1], h] : ax === 1 ? [p[0], h, p[1]] : [h, p[0], p[1]];
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    const pl = planes2(pts, ax).concat([n[0], n[1], n[2], h1, -n[0], -n[1], -n[2], -h0]);
    const all = pts.map(p => at(p, h0)).concat(pts.map(p => at(p, h1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i])));
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // 以後の部品を pivot 中心に M で回し shift だけ動かす（引数なしで解除）
    rot(M, pivot, shift) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, z0, z1, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      const M = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(Math.max(-1, Math.min(1, d[2] / l)))));
      const m0 = curM, t0 = curT;
      curT = world(a); curM = m0 ? mul(m0, M) : M;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    chain(pts, r, mat, step) { // 点列に沿った丸いひも・管
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (step || r)));
        for (let j = i ? 1 : 0; j <= n; j++) S.ell(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[2] + (b[2] - a[2]) * j / n, r, r, r, mat);
      }
    },
    // 曲面：P(u,v) を細かく打つ（u,v は0〜1）。mat は色の階段か (u,v)=>階段|null
    surf(nu, nv, P, mat, bias) {
      const id = ++nid, fn = typeof mat === "function", M = curM, t = curT;
      nu = Math.ceil(nu * 0.68); nv = Math.ceil(nv * 0.68);
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        for (let j = 0; j <= nv; j++) {
          const v = j / nv, p = P(u, v);
          let X = p[0], Y = p[1], Z = p[2];
          if (M) {
            X = M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0];
            Y = M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1];
            Z = M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2];
          }
          const x = Math.floor(OX + K * (X - Y)), y = Math.floor(OY + K * ((X + Y) * 0.5 - Z));
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const at = y * size + x, d = X + Y + Z + (bias || 0);
          // 同じ面がほぼ同じ深さで打ち済みなら省く
          if (d <= dep[at] || (oid[at] === id && d <= dep[at] + 0.7)) continue;
          const r = fn ? mat(u, v) : mat;
          if (!r) continue;
          const a = P(u + 0.004, v), b = P(u, v + 0.004);
          const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          if (M) {
            const qx = M[0] * nx + M[1] * ny + M[2] * nz, qy = M[3] * nx + M[4] * ny + M[5] * nz;
            nz = M[6] * nx + M[7] * ny + M[8] * nz; nx = qx; ny = qy;
          }
          let l = Math.sqrt(nx * nx + ny * ny + nz * nz);
          if (l < 1e-9) { nx = 0; ny = 0; nz = 1; l = 1; }
          if (nx + ny + nz < 0) l = -l;
          dep[at] = d; col[at] = r[shade((nx * LX + ny * LY + nz * LZ) / (l * LL))]; lin[at] = r[0]; oid[at] = id; lit[at] = -1;
        }
      }
    },
    wire(pts, c, w, bias) { // 奥行き判定つきの線
      const id = ++nid;
      for (let k = 0; k < pts.length - 1; k++) {
        const a = scr(pts[k]), b = scr(pts[k + 1]);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          const d = a[2] + (b[2] - a[2]) * i / n + (bias === undefined ? 1 : bias);
          plot(x, y, d, c, id, c);
          if (w > 1) plot(x + 1, y, d, c, id, c);
          if (w > 2) plot(x, y + 1, d, c, id, c);
        }
      }
    },
    ring(cx, cy, cz, rx, ry, c, a0, a1, w, bias) { // 水平の輪（角度範囲指定）
      const pts = [];
      for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz]); }
      S.wire(pts, c, w, bias);
    },
    // 以下は一番手前に重ねる光や湯気
    dot(p, c, dx, dy) { const q = scr(p); overs.push([q[0] + (dx || 0), q[1] + (dy || 0), c]); },
    spark(p, r, c) {
      const q = scr(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? c || WHITE : WHITE;
        overs.push([q[0] + k, q[1], cc], [q[0], q[1] + k, cc]);
      }
    },
    steam(p, h, t, c1, c2) {
      const q = scr(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + 96) % 8 > 5) continue;
        const x = q[0] + Math.round(1.8 * Math.sin(k * 0.55 - t * TAU / 16)), y = q[1] - k;
        overs.push([x, y, c1], [x + 1, y, k < h * 0.6 ? c2 : c1]);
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
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      if (A < -1e-9) { // 傾きの急な円すい：内側は [sa, sb] の外側
        if (zb >= sb || zb <= sa) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz; return true; }
        if (sa < za) return false;
        sb = sa;
      }
      if (sb >= zb && A > -1e-9) {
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

  function cast(p) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        const s = shade((nx * LX + ny * LY + nz * LZ) / LL);
        dep[i] = dv; oid[i] = p.id;
        col[i] = r[s]; lin[i] = r[0];
        lit[i] = p.k === 2 ? -1 : s;
        if (s === 3 && p.k !== 2) lin[i] = r[0];
        p.ramp = r;
      }
    }
    // 上面の手前の縁に1pxの光を入れる
    if (p.k !== 2 && !p.pat) {
      for (let y = ya; y < yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (oid[i] === p.id && lit[i] === 3 && oid[i + size] === p.id && lit[i + size] >= 0 && lit[i + size] < 3) col[i] = p.mat[4];
        }
      }
    }
  }

  function render(f) {
    prims = []; overs = []; curM = null; curT = null; nid = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); lit.fill(-1);
    build(f, f * TAU / N);
    for (const p of prims) cast(p);
    // 曲面の打ち残し（周りより奥が透けた1点）を埋める
    for (let i = size + 1; i < len - size - 1; i++) {
      const id = oid[i - 1];
      if (!id || oid[i + 1] !== id || oid[i - size] !== id || oid[i + size] !== id) continue;
      if (Math.min(dep[i - 1], dep[i + 1], dep[i - size], dep[i + size]) - dep[i] > 3) { col[i] = col[i - 1]; lin[i] = lin[i - 1]; dep[i] = dep[i - 1]; oid[i] = id; }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of overs) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const saucer = ramp("#8a5230"), saucerD = ramp("#6d3b23"), china = ramp("#eef0f8", 0.34), chinaIn = ramp("#dcd8ea", 0.34), tea = flat("#fff0b8"), teaD = flat("#f4dc94"), petal = ramp("#ffa6c4", 0.34), petalL = ramp("#ffdbe8", 0.3), core = ramp("#e0508a", 0.4), gold = hex("#e8a82a");
  function build(f, ph) {
    S.cyl(0, 0, 0, 3.4, 27, 29, saucerD);
    S.cyl(0, 0, 3.4, 4.4, 29, 29, saucer, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(Math.hypot(x, y) - 22) < 0.8 ? saucerD : saucer);
    S.cyl(0, 0, 4, 8, 10, 10.6, china);
    const R = v => 10.6 + 12.4 * Math.sin(v * Math.PI / 2);
    const Z = v => 7.6 + 16 * v * v;
    // 茶碗の内側と外側
    S.surf(200, 40, (u, v) => [Math.cos(u * TAU) * (R(v) - 1.4), Math.sin(u * TAU) * (R(v) - 1.4), Z(v) + 0.2], chinaIn, -1.5);
    S.surf(220, 56, (u, v) => [Math.cos(u * TAU) * R(v), Math.sin(u * TAU) * R(v), Z(v)], (u, v) => {
      if (v > 0.93) return china;
      const k = Math.floor(u * 8), du = (u * 8 - k - 0.5) * 16, dv = (v - 0.55) * 14;
      if (du * du + dv * dv < 5 && du * du + dv * dv > 0.8) return petal;
      return china;
    });
    const lv = 21;
    S.surf(160, 26, (u, v) => [Math.cos(u * TAU) * 20.4 * v, Math.sin(u * TAU) * 20.4 * v, lv], (u, v) => (v > 0.84 ? teaD : tea));
    S.ring(0, 0, 23.8, 22.4, 22.4, china[4], 0, TAU, 2, 1);
    S.ring(0, 0, 24.4, 22.8, 22.8, gold, 0, TAU, 1, 1);
    // 八重桜
    const rot = 0.5 * Math.sin(ph);
    const cx = 2 * Math.sin(ph), cy = -2 * Math.sin(ph) + Math.sin(ph * 2);
    for (let k = 0; k < 5; k++) {
      const a = rot + k * TAU / 5 + 0.3;
      S.ell(cx + 8.4 * Math.cos(a), cy + 8.4 * Math.sin(a), lv + 0.6, 6, 6, 1.6, petal);
      S.ell(cx + 11 * Math.cos(a), cy + 11 * Math.sin(a), lv + 1.2, 2.6, 2.6, 1.2, petalL);
    }
    for (let k = 0; k < 5; k++) {
      const a = rot + k * TAU / 5 + 0.93;
      S.ell(cx + 4.4 * Math.cos(a), cy + 4.4 * Math.sin(a), lv + 2.4, 3.9, 3.9, 1.8, petalL);
    }
    S.ell(cx, cy, lv + 3.6, 2.6, 2.6, 1.8, core);
    for (const [x, y] of [[-1, -1], [1.4, 0], [-0.4, 1.4]]) S.dot([cx + x, cy + y, lv + 5.6], hex("#ffd447"));
    S.ell(13 + Math.sin(ph + 2), -8, lv + 0.6, 2.8, 2, 0.8, petal);
    S.ell(-9, 13 + Math.sin(ph), lv + 0.6, 2.6, 2, 0.8, petal);
    S.steam([-12, -6, 29], 17, f, hex("#9099ad"), hex("#c3cbdb"));
    S.steam([0, -4, 34], 19, f + 16, hex("#9099ad"), hex("#c3cbdb"));
    S.steam([9, -14, 28], 15, f + 32, hex("#9099ad"), hex("#c3cbdb"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sakura_tea_iso;
}
]);
