window.pixelBatch("4261-iso",[
function(){
const yerba_mate_iso = (() => {
  // マテ茶　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 37, OY = 67, K = 0.944;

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

  const leather = ramp("#9a5b31"), leatherD = ramp("#6d3b23"), silver = ramp("#aab3c6"), silverL = ramp("#dfe4f0", 0.42), stitch = ramp("#f0d8b0", 0.4), gold = ramp("#e8a82a"), soil = ramp("#2c6a34");
  const LEAF = ["#369e4a", "#6cc84e", "#b8ec7e", "#1f7040"].map(h => ramp(h, 0.4));
  function build(f, ph) {
    S.cyl(0, 0, 0, 4, 11, 9, silver);
    const belly = (x, y, z) => {
      const a = Math.atan2(y, x), c = 14 - 2.5 * Math.cos(a - Math.PI / 4);
      if (Math.abs(z - c) < 4.2) {
        if (Math.abs(z - c) > 2.6) return Math.floor(a * 14 + 50) % 2 ? stitch : leatherD;
        return Math.abs(a - Math.PI / 4) * 14 + Math.abs(z - c) * 1.6 < 5 ? gold : leatherD;
      }
      return leather;
    };
    S.ell(0, 0, 17, 19, 19, 16, leather, belly);
    S.cyl(0, 0, 26, 37, 13.5, 12.5, leather, (x, y, z) => (Math.abs(Math.atan2(y, x) - Math.PI / 4) < 0.07 && Math.floor(z) % 3 ? stitch : leather));
    S.cyl(0, 0, 36, 40, 13.6, 14.4, silver);
    S.cyl(0, 0, 40, 40.6, 12, 12, soil);
    S.ring(0, 0, 41, 13.6, 13.6, silverL[3], 0, TAU, 2, 2);
    // 刻んだ茶葉
    for (let k = 0; k < 46; k++) {
      const r = 11 * Math.sqrt((k + 0.5) / 46), a = k * 2.4;
      S.ell(r * Math.cos(a), r * Math.sin(a), 41 + 2.4 * (1 - r / 11), 2.2, 2.2, 1.3, LEAF[k % 4]);
    }
    // 銀のストロー
    const A = [2, -2, 39], B = [10, -10, 58], C = [17, -17, 59];
    S.rod(A, B, 2, 2, silver);
    S.rod(B, C, 2, 2.4, silverL);
    S.ell(B[0], B[1], B[2], 2.1, 2.1, 2.1, silver);
    const t = f % 24;
    if (t < 14) {
      const u = t / 13;
      S.spark([A[0] + (B[0] - A[0]) * u + 1, A[1] + (B[1] - A[1]) * u + 1, A[2] + (B[2] - A[2]) * u + 1], t % 4 < 2 ? 2 : 1, hex("#cdeeff"));
    }
    S.steam([-9, 4, 45], 15, f, hex("#9099ad"), hex("#c3cbdb"));
    S.steam([-2, -7, 47], 14, f + 20, hex("#9099ad"), hex("#c3cbdb"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return yerba_mate_iso;
},
function(){
const chicha_morada_iso = (() => {
  // チチャ・モラーダ　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 37, OY = 55, K = 0.687;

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

  const P = ["#331650", "#562684", "#7e3eb0", "#ac68d6"], juice = ramp("#5e2a90", 0.5), juiceT = ramp("#8a48c0", 0.4), glass = ramp("#c8e8fa", 0.3), ice = ramp("#d8c8f4", 0.3), yel = ramp("#ffd447", 0.4), red = ramp("#d02432"), grn = ramp("#6cc84e"), rim = hex("#5a9ad0"), rimL = hex("#eef8ff");
  const stream = [hex("#7e3eb0"), hex("#ac68d6")];
  function outline(x, y, r0, r1, z0, z1) {
    const c = Math.SQRT1_2;
    for (const s of [-1, 1]) S.wire([[x + s * r0 * c, y - s * r0 * c, z0], [x + s * r1 * c, y - s * r1 * c, z1]], rim, 2, 3);
    S.ring(x, y, z1, r1, r1, rim, 0, TAU, 2, 2);
    S.ring(x, y, z1 + 0.4, r1 - 0.6, r1 - 0.6, rimL, 0, Math.PI * 0.75, 1, 3);
  }
  function build(f, ph) {
    const bob = Math.sin(ph * 2);
    const X = 8, Y = -10;
    // 水差し（取っ手は右上）
    S.chain([[X + 11, Y - 11, 35], [X + 17, Y - 17, 33], [X + 17, Y - 17, 18], [X + 10, Y - 10, 11]], 2.2, glass);
    S.cyl(X, Y, 0, 30, 13, 14, juice, (x, y, z, nx, ny, nz) => (nz > 0.5 ? juiceT : juice));
    const cube = (x, y, z, m, h) => S.box(x, y, z, h, h, h, m);
    [[-1.5, 13, 9, yel], [10, 9, 17, red], [2, 13, 21, grn], [13, 2, 7, yel], [-5, 12, 22, red]].forEach(([dx, dy, z, m], i) => cube(X + dx, Y + dy, z + bob * (i % 2 ? 1 : -1), m, 2.6));
    [[-5, -1, 0], [4, 3, 1], [2, -7, 0]].forEach(([dx, dy, o]) => cube(X + dx, Y + dy, 31 + (o ? bob : -bob), ice, 3.3));
    S.surf(130, 24, (u, v) => [X + Math.cos(u * TAU) * (14 + v), Y + Math.sin(u * TAU) * (14 + v), 30 + 9 * v], (u, v) => (Math.cos(u * TAU + Math.PI * 0.75) > 0.3 ? glass : null), -1);
    outline(X, Y, 14, 15, 30, 40);
    S.vpr(37, 40, [[X - 9.5, Y + 8], [X - 13, Y + 17], [X - 8, Y + 9.5]], glass);
    S.wire([[X - 2, Y + 14.6, 6], [X - 2, Y + 14.8, 30]], rimL, 2, 8);
    // 受けのグラス
    const gx = -10, gy = 17;
    const lv = 12 + 0.6 * Math.sin(ph * 6);
    S.cyl(gx, gy, 0, lv, 7.4, 8.2, juice, (x, y, z, nx, ny, nz) => (nz > 0.5 ? juiceT : juice));
    outline(gx, gy, 7.6, 9.4, 0, 22);
    S.wire([[gx + 1, gy + 8.4, 3], [gx + 1, gy + 9.2, 19]], rimL, 1, 8);
    // 注がれる流れ
    const top = [X - 12, Y + 15, 40];
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      pts.push([top[0] + (gx - top[0]) * Math.sin(u * Math.PI / 2), top[1] + (gy - top[1]) * Math.sin(u * Math.PI / 2), top[2] - (top[2] - lv) * u * u + Math.sin(k * 0.9 - ph * 8) * 0.5]);
    }
    for (let k = 0; k < 12; k++) S.wire([pts[k], pts[k + 1]], stream[(k - f + 48) % 4 < 2 ? 0 : 1], 3, 12);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 4) % 12, s = i === 1 ? -1 : 1;
      S.dot([gx + s * (2 + t * 0.6), gy - s * (2 + t * 0.6) + (i === 2 ? 3 : 0), lv + 4 + 6 * Math.sin(t * Math.PI / 12)], stream[1]);
    }
    if (f % 24 < 8) S.spark([X + 9, Y - 9, 42], 2, hex("#cdeeff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chicha_morada_iso;
},
function(){
const eggnog_cup_iso = (() => {
  // エッグノッグ　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 33, OY = 64, K = 0.904;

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

  const red = ramp("#c42430"), green = ramp("#1f7a40"), white = flat("#fff5e2"), egg = flat("#ffd860"), eggD = flat("#f0c040"), foam = ramp("#fff6dc", 0.32), cin = ramp("#9a5b31"), cinD = ramp("#6d3b23"), gold = ramp("#e8a82a");
  const spice = hex("#8a4a20");
  function build(f, ph) {
    const puff = Math.sin(ph * 2);
    // 取っ手
    const h = [];
    for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 10; const r = 18 + 10 * Math.cos(a); h.push([r * 0.707, -r * 0.707, 17 + 10 * Math.sin(a)]); }
    S.chain(h, 3, red, 1.4);
    S.cyl(0, 0, 0, 33, 17, 20, red, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) > 17.6 ? foam : egg;
      const a = Math.atan2(y, x), r = Math.hypot(x, y);
      if (z > 9 && z < 24) {
        if (z < 10.6 || z > 22.4) return white;
        const du = (((a - Math.PI / 4) / (Math.PI / 4) + 80.5) % 1 - 0.5) * r * Math.PI / 4, dv = z - 16.5;
        const d = Math.hypot(du, dv);
        if (d < 5 && (Math.abs(du) < 0.7 || Math.abs(dv) < 0.7 || Math.abs(Math.abs(du) - Math.abs(dv)) < 0.8)) return d < 1.2 ? red : white;
        return green;
      }
      if (Math.abs(z - 4.5) < 1 && Math.floor(a * 9 + 40) % 2) return gold;
      return red;
    });
    S.ring(0, 0, 33.6, 19.4, 19.4, foam[3], 0, TAU, 2, 1);
    // 肉桂の棒
    const top = [15, -15, 54];
    S.rod([1, -1, 31], top, 2.8, 2.8, cin);
    S.rod([13.8, -13.8, 52.6], [15.4, -15.4, 54.6], 3, 3, gold);
    S.ell(15.6, -15.6, 54.9, 1.7, 1.7, 1.2, cinD);
    // 泡
    S.ell(-8, 4, 34, 7.5, 7.5, 4 + puff, foam);
    S.ell(3, 4, 35, 9 - puff * 0.6, 9 - puff * 0.6, 6 + puff, foam);
    S.ell(4, -8, 34, 7, 7, 4 - puff * 0.8, foam);
    S.ell(-3, 11, 33, 5.5, 5.5, 3, foam);
    S.ell(11, 4, 33, 5.5, 5.5, 3 - puff * 0.5, foam);
    for (const [x, y, z] of [[-6, 5, 39], [1, 2, 41.5], [6, 7, 39.6], [3, -7, 38.5], [-1, 8, 39], [9, 1, 38], [-9, 2, 37.5], [5, 3, 41]]) {
      const p = [x, y, z + puff * 0.7];
      S.dot(p, spice); if ((x + y) % 2) S.dot(p, spice, 1, 0);
    }
    S.steam([-14, 2, 42], 14, f, hex("#9099ad"), hex("#c3cbdb"));
    S.steam([-2, -5, 47], 12, f + 18, hex("#9099ad"), hex("#c3cbdb"));
    S.steam([9, 2, 41], 11, f + 34, hex("#9099ad"), hex("#c3cbdb"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return eggnog_cup_iso;
},
function(){
const treasure_ship_iso = (() => {
  // 七福の宝船　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 40, OY = 59, K = 0.773;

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

  const hull = ramp("#9a5b31"), hullD = ramp("#6d3b23"), deck = ramp("#c4874c"), sail = ramp("#ffd447", 0.4), sailD = ramp("#e8a82a", 0.4), red = ramp("#d02432"), straw = ramp("#e0b060"), strawD = ramp("#a8762a"), coral = ramp("#ee4a3e"), gold = ramp("#ffc830", 0.45), goldD = ramp("#b8761a"), sea = ramp("#3b86d8", 0.35), seaL = ramp("#70c4f0", 0.3), foam = flat("#eef8ff");
  function build(f, ph) {
    const bob = 1.6 * Math.sin(ph * 2), billow = 4 + 2.4 * Math.sin(ph * 4);
    S.rot(Ry(0.06 * Math.sin(ph * 2 + 1.2)), [0, 0, 8], [0, 0, bob]);
    // 船体
    const half = x => { const t = x / 31; return 14 * Math.sqrt(Math.max(0, 1 - t * t * t * t * 0.85)); };
    const sheer = x => 16 + 7 * Math.pow(Math.abs(x) / 31, 3);
    for (const s of [-1, 1]) {
      S.surf(105, 30, (u, v) => {
        const x = -30 + 60 * u;
        return [x * (0.82 + 0.18 * v), s * half(x) * (0.55 + 0.45 * Math.sin(v * Math.PI / 2)), 3 + (sheer(x) - 3) * v];
      }, (u, v) => (v > 0.9 ? gold : v > 0.8 ? red : Math.floor(v * 7) % 2 ? hull : hullD));
    }
    for (const s of [-1, 1]) S.surf(30, 30, (u, v) => [s * 30 * (0.82 + 0.18 * v), (u * 2 - 1) * half(30) * (0.55 + 0.45 * Math.sin(v * Math.PI / 2)), 3 + (sheer(30) - 3) * v], (u, v) => (v > 0.9 ? gold : hull));
    S.surf(100, 36, (u, v) => { const x = -28 + 56 * u; return [x, (v * 2 - 1) * (half(x) - 1), 14]; }, deck);
    // 帆柱と帆
    S.rod([0, -6, 12], [0, -6, 56], 1.6, 1.3, hullD);
    const SP = (u, v) => {
      const x = (u - 0.5) * (30 + 4 * v), push = Math.sin(v * Math.PI) * billow * (1 - Math.pow(2 * u - 1, 2) * 0.5);
      return [x, -5 + push, 27 + 25 * v];
    };
    S.surf(80, 66, SP, (u, v) => {
      if (Math.hypot((u - 0.5) * 30, (v - 0.5) * 25) < 6) return red;
      return Math.floor(v * 6 + 0.02) !== Math.floor(v * 6 + 0.08) ? goldD : u < 0.12 || u > 0.88 ? sailD : sail;
    });
    S.rod([-18, -5, 52.5], [18, -5, 52.5], 1.5, 1.5, hull);
    S.fpr(-6.5, -5.5, [[1, 55], [11 + billow * 0.6, 56.5], [1, 59]], red);
    // 米俵
    const bale = (x, y, z) => {
      S.rod([x - 5, y, z], [x + 5, y, z], 4.2, 4.2, straw, (lx, ly, lz) => (Math.abs(lz - 2.4) < 0.7 || Math.abs(lz - 7.6) < 0.7 ? strawD : straw));
      S.ell(x + 5.2, y, z, 0.8, 2.4, 2.4, strawD);
    };
    bale(-18, -3, 18); bale(-17, 6, 18); bale(-19, 1.5, 25);
    // 珊瑚
    S.chain([[19, -3, 14], [20, -3, 30]], 1.6, coral);
    S.chain([[20, -3, 22], [25, -4, 27], [25, -4, 30]], 1.2, coral);
    S.chain([[20, -3, 25], [15, -2, 30]], 1.2, coral);
    // 小判
    for (const [x, y, z] of [[-4, 4, 16], [5, 6, 16], [13, 2, 16], [1, 8, 19], [9, 7, 19]]) {
      S.ell(x, y, z, 3.8, 2.4, 4.8, gold, (lx, ly, lz) => (ly > y && (Math.abs(lz - z - 1.4) < 0.6 || Math.abs(lz - z + 1.6) < 0.6) && Math.abs(lx - x) < 2.4 ? goldD : gold));
    }
    const spots = [[-4, 7, 20], [5, 9, 18], [24, -4, 31], [13, 5, 21], [-19, 4, 30], [-8, -3, 48]];
    const t = f % 48, k = Math.floor(t / 8), u = t % 8;
    if (u < 6) S.spark(spots[k], u > 1 && u < 4 ? 3 : 1, hex("#fff3a6"));
    S.rot();
    // 波
    S.surf(280, 60, (u, v) => {
      const a = u * TAU, x = Math.cos(a) * 37 * v, y = Math.sin(a) * 22 * v;
      return [x, y, 3 + 1.5 * Math.sin(x * 0.35 + y * 0.2 + ph * 4)];
    }, (u, v) => {
      const a = u * TAU, x = Math.cos(a) * 37 * v, y = Math.sin(a) * 22 * v, w = Math.sin(x * 0.35 + y * 0.2 + ph * 4);
      return v > 0.95 ? seaL : w > 0.86 ? foam : w > 0.45 ? seaL : sea;
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return treasure_ship_iso;
},
function(){
const ship_in_bottle_iso = (() => {
  // ボトルシップ　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 42, OY = 56, K = 0.747;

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

  const wood = ramp("#9a5b31"), woodD = ramp("#6d3b23"), back = ramp("#c4e4f6", 0.24), back2 = ramp("#dcf0fc", 0.2), sea = ramp("#2a68c0", 0.35), seaL = ramp("#3b86d8", 0.3), foam = flat("#eef8ff"), sailC = ramp("#fdf4e0", 0.34), sailD = ramp("#e8d4ac", 0.4), hull = ramp("#8a5230"), red = ramp("#d02432"), cork = ramp("#c4874c"), neck = ramp("#a8d4f0", 0.3);
  const edge = hex("#3a6ea8"), shine = hex("#ffffff");
  function build(f, ph) {
    const rock = Math.sin(ph * 2), R = 19, Z = 30, c = Math.SQRT1_2;
    // 木の台
    S.box(-3, 0, 2, 29, 16, 2, woodD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? wood : woodD));
    for (const x of [-20, 14]) S.fpr(-11, 11, [[x - 7, 4], [x + 7, 4], [x + 3, 13], [x - 3, 13]], wood);
    // 海
    const sh = x => 21 + 1.3 * Math.sin(x * 0.4 - ph * 4) + rock * x * 0.05;
    S.surf(120, 70, (u, v) => { const x = -25 + 46 * u; return [x, -12 + 27 * v, sh(x) + 0.6 * Math.sin(v * 12 + ph * 4)]; },
      (u, v) => { const w = Math.sin((-25 + 46 * u) * 0.4 - ph * 4 + v * 5); return w > 0.9 ? foam : w > 0.3 ? seaL : sea; });
    S.surf(120, 24, (u, v) => { const x = -25 + 46 * u; return [x, 15, 14 + (sh(x) - 14) * v]; }, (u, v) => (v > 0.9 ? foam : v > 0.5 ? seaL : sea));
    // 帆船
    const sy = sh(-3) - 21;
    S.rot(Ry(0.12 * Math.sin(ph * 2 + 0.8)), [-3, 4, 22], [0, 0, sy]);
    S.fpr(1, 9, [[-13, 21], [9, 21], [15, 27], [-15, 27]], hull, (x, y, z) => (z > 25.4 ? wood : z > 23.8 ? red : hull));
    for (const [x, top] of [[-7, 45], [5, 42]]) S.rod([x, 4, 26], [x, 4, top], 0.8, 0.8, woodD);
    for (const [x, z0, z1, w] of [[-7, 29, 36, 6], [-7, 37, 43, 4.8], [5, 29, 39, 5.2]]) {
      S.surf(40, 30, (u, v) => [x + (u - 0.5) * 2 * (w - v), 4.8 + 3 * Math.sin(u * Math.PI), z0 + (z1 - z0) * v], (u, v) => (u > 0.8 || v < 0.1 ? sailD : sailC), 2);
    }
    S.fpr(3.6, 4.4, [[11, 28], [19, 28], [6, 40]], sailC);
    S.fpr(3.6, 4.4, [[-6.5, 45], [1, 46.5], [-6.5, 49]], red);
    S.rot();
    // 瓶の奥側
    S.surf(130, 150, (u, v) => {
      const a = u * TAU, x = -28 + 52 * v;
      const r = R * (v < 0.08 ? 0.82 + 0.18 * Math.sin(v / 0.08 * Math.PI / 2) : v > 0.86 ? 1 - 0.56 * Math.pow((v - 0.86) / 0.14, 1.4) : 1);
      return [x, Math.cos(a) * r, Z + Math.sin(a) * r];
    }, (u, v) => {
      const a = u * TAU;
      if (Math.cos(a) + Math.sin(a) > 0.02) return null;
      return Math.sin(a) > -0.2 && Math.sin(a) < 0.35 ? back2 : back;
    }, -30);
    // 瓶の輪郭と光沢
    const gx = 3 * Math.sin(ph);
    for (const s of [-1, 1]) S.wire([[-25, -s * R * c, Z + s * R * c], [17, -s * R * c, Z + s * R * c]], edge, 2, 60);
    const circle = (x, r, col, a0, a1, w) => {
      const pts = [];
      for (let i = 0; i <= 40; i++) { const a = a0 + (a1 - a0) * i / 40; pts.push([x, Math.cos(a) * r, Z + Math.sin(a) * r]); }
      S.wire(pts, col, w, 60);
    };
    circle(-27, R * 0.94, edge, 0, TAU, 2);
    circle(18, R, edge, -Math.PI / 4, Math.PI * 3 / 4, 2);
    S.wire([[-21 + gx, 4, Z + R - 1], [-2 + gx, 4, Z + R - 1]], shine, 2, 70);
    S.wire([[2 + gx, 4, Z + R - 1], [6 + gx, 4, Z + R - 1]], shine, 2, 70);
    S.wire([[-18 - gx, R - 1, Z - 3], [-4 - gx, R - 1, Z - 3]], shine, 1, 70);
    // 口とコルク
    S.rod([23, 0, Z], [31, 0, Z], 7.6, 6.6, neck);
    S.rod([30, 0, Z], [33, 0, Z], 8, 8, neck);
    S.rod([33, 0, Z], [38, 0, Z], 6, 5.4, cork);
    if (f % 24 < 6) S.spark([f < 24 ? -20 : 10, 0, Z + R - 2], 2, hex("#cdeeff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ship_in_bottle_iso;
},
function(){
const shisa_statue_iso = (() => {
  // シーサー　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 40, OY = 54, K = 0.85;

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

  const clay = ramp("#c46a34"), clayD = ramp("#a04a22"), mane = ramp("#8a3418"), curl = ramp("#e0884a", 0.45), stone = ramp("#aab3c6"), stoneL = ramp("#dfe4f0", 0.42), dark = flat("#4a1018"), tongue = flat("#e0506a"), tooth = flat("#fff5e2"), eyeW = flat("#ffffff"), pupil = flat("#2c1a12"), gold = flat("#ffd447"), nose = ramp("#6d2a14");
  function build(f, ph) {
    const open = 1.8 + 2.4 * Math.max(-0.7, Math.sin(ph * 4)), tw = Math.sin(ph * 2);
    const glow = f % 24 >= 16 && f % 24 < 22;
    // 台座
    S.box(0, 0, 3, 19, 21, 3, stone, (x, y, z, nx, ny, nz) => (nz < 0.5 && Math.abs(z - 3) < 1 && Math.floor(x + y + 80) % 8 < 3 ? clayD : stone));
    S.box(0, 0, 7.4, 16, 18, 1.6, stoneL);
    // 正面を左下へ向けて組み立てる
    S.rot(Rz(Math.PI / 2));
    // しっぽ
    S.chain([[-12, 0, 12], [-17, 0, 19], [-16 + tw, 0, 27]], 3.6, clayD, 2);
    S.ell(-16 + tw, 0, 31, 5, 5, 6, mane);
    S.ell(-16 + tw * 1.6, 0, 36.5, 2.6, 2.6, 4, curl);
    // 胴と脚
    S.ell(-5, 0, 17, 11, 10, 9, clay);
    for (const sg of [-1, 1]) {
      S.ell(-6, sg * 9, 14, 6.5, 4, 6, clay);
      S.ell(-1, sg * 9.6, 11, 5.4, 3.2, 2.4, clay);
      S.cyl(8.5, sg * 6, 9, 23, 3.8, 3.4, clay);
      S.ell(10.5, sg * 6, 11, 5, 3.8, 2.6, clay, (x, y, z) => (x > 12.5 && Math.abs(Math.abs(y - sg * 6) - 1.4) < 0.5 ? clayD : clay));
    }
    S.ell(3, 0, 21, 8.5, 8, 9, clay);
    // たてがみ（渦巻き）
    const balls = [[4, 0, 45], [0, 7, 42], [0, -7, 42], [6, 11, 37], [6, -11, 37], [5, 12, 30], [5, -12, 30], [-3, 0, 39], [-2, 9, 33], [-2, -9, 33], [7, 8, 24], [7, -8, 24], [11, 0, 22]];
    for (const [x, y, z] of balls) {
      S.ell(x, y, z, 4.8, 4.8, 4.8, mane, (lx, ly, lz, nx, ny, nz) => {
        const u = (nx - ny) * 0.7, v = nz - (nx + ny) * 0.35, d = Math.hypot(u, v - 0.1), a = Math.atan2(v - 0.1, u);
        return d < 0.75 && ((d * 2.6 + a / TAU + 4) % 1) < 0.3 ? curl : mane;
      });
    }
    // 頭と開く口
    S.ell(10, 0, 34, 9, 10, 8.4, clay);
    S.ell(16, 0, 29.6 - open * 0.3, 4.4, 6.6, 2.4 + open * 0.5, dark);
    S.ell(16.4, 0, 26.6 - open, 5.4, 6.8, 2.4, clayD);
    S.ell(18, 0, 28.6 - open, 3.4, 3, 0.9, tongue);
    S.ell(17, 0, 33, 5.4, 7.4, 2.8, clay);
    S.ell(21, 0, 34.4, 2.6, 3.6, 2.2, nose);
    for (const sg of [-1, 1]) {
      for (const y of [1.6, 5]) S.ell(20.4 - y * 0.3, sg * y, 30.6, 1, 1, y > 3 ? 2.2 : 1.3, tooth);
      S.ell(20.4, sg * 4.6, 28.4 - open, 0.9, 0.9, 1.8, tooth);
      S.ell(16.4, sg * 5.4, 38.6, 3, 3.2, 3, eyeW);
      S.ell(18.6, sg * 5.6, 38.6, 1.6, 1.7, 1.9, glow ? gold : pupil);
      S.ell(16, sg * 5.6, 42, 3.4, 4, 1.5, curl);
      S.ell(7, sg * 9.6, 42, 2.4, 2.4, 3.6, clayD);
      S.dot([20.4, sg * 5.2, 39.8], hex("#ffffff"));
    }
    if (glow) for (const sg of [-1, 1]) S.spark([20, sg * 5.6, 38.8], f % 24 > 17 && f % 24 < 21 ? 3 : 2, hex("#ffd447"));
    S.rot();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return shisa_statue_iso;
},
function(){
const turkish_mosaic_lamp_iso = (() => {
  // モザイクランプ　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 40, OY = 63, K = 0.895;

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

  const brass = ramp("#e8a82a"), brassD = ramp("#9a6414"), lead = flat("#7a4a10"), leadD = flat("#4a2a08");
  const COL = [["#2a52a8", "#3b86d8", "#70c4f0", "#cdeeff"], ["#c24a14", "#f0741c", "#ff9e30", "#ffc766"], ["#1f7040", "#369e4a", "#6cc84e", "#b8ec7e"], ["#a3162a", "#d02432", "#ee4a3e", "#ff8a6c"]].map(c => c.map(flat));
  const LIT = ["#70c4f0", "#ff9e30", "#6cc84e", "#ee4a3e"].map(hex);
  const seeds = [];
  for (let k = 0; k < 62; k++) {
    const z = 1 - 2 * (k + 0.5) / 62, r = Math.sqrt(1 - z * z), a = k * 2.39996;
    seeds.push([Math.cos(a) * r, Math.sin(a) * r, z, (k * 3 + Math.floor(k / 5)) % 4, k % 3]);
  }
  function build(f, ph) {
    const active = Math.floor(f / 6) % 3, flick = Math.sin(ph * 6) * 0.04 + Math.sin(ph * 10) * 0.03;
    // 真鍮の台
    S.cyl(0, 0, 0, 3, 17, 16, brass, (x, y, z, nx, ny, nz) => (nz < 0.5 && Math.floor(Math.atan2(y, x) * 9 + 40) % 2 ? brassD : brass));
    S.cyl(0, 0, 3, 8, 14, 5, brass);
    S.cyl(0, 0, 8, 15, 4, 3.4, brassD);
    S.ell(0, 0, 11.4, 5.6, 5.6, 2.6, brass);
    S.cyl(0, 0, 14, 18, 4, 11, brass);
    // 色硝子の傘
    S.ell(0, 0, 33, 19, 19, 17.5, brass, (x, y, z, nx0, ny0, nz0) => {
      const px = x / 19, py = y / 19, pz = (z - 33) / 17.5;
      let d1 = 99, d2 = 99, s = null;
      for (const q of seeds) {
        const a = px - q[0], b = py - q[1], c = pz - q[2], v = a * a + b * b + c * c;
        if (v < d1) { d2 = d1; d1 = v; s = q; } else if (v < d2) d2 = v;
      }
      if (Math.sqrt(d2) - Math.sqrt(d1) < 0.06) return lead;
      const facing = (px + py + pz) / 1.732;
      let t = 1;
      if (Math.hypot(px - 0.55, py - 0.55, pz - 0.45) < 0.72 + flick) t = 2;
      if (s[4] === active) t++;
      if (facing < 0.55 || px - py > 0.75) t--;
      return COL[s[3]][t < 0 ? 0 : t > 3 ? 3 : t];
    });
    S.dot([6, 14, 44], WHITE); S.dot([6, 14, 44], WHITE, 1, -1); S.dot([6, 14, 44], WHITE, 0, 1);
    // 上の金具
    S.cyl(0, 0, 49, 52, 11.6, 9.4, brass);
    S.cyl(0, 0, 52, 57, 7.4, 3.4, brass);
    S.ell(0, 0, 58.4, 2.8, 2.8, 2.4, brassD);
    S.ell(0, 0, 61.4, 1.6, 1.6, 1.8, brass);
    // 漏れる色の光
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.39, on = (k + Math.floor(f / 6)) % 4, r = 27 + (f % 6 < 3 ? 0 : 1);
      const u = Math.cos(a) * r * 0.707, w = Math.sin(a) * r * 1.1;
      const p = [u, -u, 33 + w];
      if (on === 0) S.spark(p, 2, LIT[k % 4]);
      else if (on === 1) { S.dot(p, LIT[k % 4]); S.dot(p, LIT[k % 4], 1, 0); S.dot(p, LIT[k % 4], -1, 0); S.dot(p, LIT[k % 4], 0, 1); S.dot(p, LIT[k % 4], 0, -1); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return turkish_mosaic_lamp_iso;
},
function(){
const canopy_bed_iso = (() => {
  // 天蓋付きベッド　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 40, OY = 60, K = 0.667;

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

  const wood = ramp("#8a5230"), woodD = ramp("#6d3b23"), sheet = ramp("#f4eee4", 0.36), pillow = ramp("#fffaf0", 0.34), quilt = ramp("#a860d0", 0.45), quiltD = ramp("#7e3eb0"), cloth = ramp("#7e3eb0"), clothD = ramp("#562684"), clothL = ramp("#ac68d6"), gold = ramp("#e8a82a");
  function build(f, ph) {
    const sw = Math.sin(ph * 2);
    // 台と寝具（頭は右上）
    S.box(0, 0, 6, 17, 26, 4, wood, (x, y, z) => (Math.abs(z - 6) < 1 ? woodD : wood));
    S.box(0, 0, 13, 15.6, 24.6, 3, sheet);
    S.fpr(-26, -23, [[-17, 6], [17, 6], [17, 24], [8, 30], [-8, 30], [-17, 24]], woodD);
    S.ell(0, -22.6, 24, 5, 0.8, 3.6, gold);
    for (const x of [-7.4, 7.4]) S.ell(x, -17, 18, 6.8, 5, 3.2, pillow);
    S.box(0, 7.5, 16.4, 16.4, 17, 1.6, quilt, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return y < -6 ? pillow : (Math.floor(x + y + 80) % 7 === 0 || Math.floor(x - y + 80) % 7 === 0 ? quiltD : quilt);
      return Math.floor(x + y + 80 + sw * 0.6) % 6 < 2 ? quiltD : quilt;
    });
    // 柱
    for (const [x, y] of [[-17, -25], [17, -25], [-17, 25], [17, 25]]) {
      S.rod([x, y, 0], [x, y, 49], 1.9, 1.9, wood);
      for (const z of [10, 20, 46]) S.ell(x, y, z, 2.7, 2.7, 1.5, gold);
      S.ell(x, y, 55.5, 2.4, 2.4, 2.6, gold);
    }
    // 束ねた幕
    for (const [x, y, sx, sy] of [[-17, -25, 1, 0], [17, -25, 0, 1], [17, 25, -1, 0], [-17, 25, 0, -1]]) {
      const front = x + y > 40 ? 0.55 : 1;
      S.surf(36, 70, (u, v) => {
        const z = 49 - v * 33;
        const waist = v < 0.6 ? 1 - 0.78 * v / 0.6 : 0.22 + (v - 0.6) * 0.9;
        const s = (u - 0.3) * 11 * waist * front + (v > 0.6 ? sw * 1.5 * (v - 0.6) * 2.5 : 0);
        return [x + sx * s + sy * Math.sin(u * 12) * 0.8, y + sy * s + sx * Math.sin(u * 12) * 0.8, z];
      }, u => [clothL, cloth, clothD, cloth][Math.floor(u * 7) % 4], 3);
      S.ell(x + sx * 0.8, y + sy * 0.8, 29, 2.6, 2.6, 1.5, gold);
      const t = 1.8 * Math.sin(ph * 3 + x + y);
      const e = [x + sx * 2 + t, y + sy * 2 - t, 23];
      S.wire([[x + sx * 2, y + sy * 2, 29], e], hex("#b8761a"), 1, 6);
      S.cyl(e[0], e[1], 19, 23, 2.2, 0.8, gold);
    }
    // 天蓋
    S.box(0, 0, 51.5, 19, 27, 2, cloth, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(x) > 16 || Math.abs(y) > 24 ? gold : Math.floor(y + 60) % 9 < 2 ? clothD : cloth) : clothD));
    const val = (px, py, k) => { const u = (k % 9) / 9; return 47 - 3.4 * Math.sin(u * Math.PI) - 0.7 * Math.sin(ph * 2 + Math.floor(k / 9)); };
    S.surf(150, 26, (u, v) => { const x = -19 + 38 * u; return [x, 27.2, 50 - (50 - val(x, 27, x + 19)) * v]; }, (u, v) => (v > 0.8 ? gold : (38 * u) % 9 < 3 ? clothL : cloth), 1);
    S.surf(200, 26, (u, v) => { const y = 27 - 54 * u; return [19.2, y, 50 - (50 - val(19, y, 54 * u)) * v]; }, (u, v) => (v > 0.8 ? gold : (54 * u) % 9 < 3 ? cloth : clothD), 1);
    S.ell(0, 0, 55, 3.4, 3.4, 2.8, gold);
    const t = f % 48;
    if (t % 16 < 6) S.spark([[0, 0, 59], [-17, 25, 58], [17, -25, 58]][Math.floor(t / 16)], 2, hex("#ffd447"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return canopy_bed_iso;
},
function(){
const apothecary_chest_iso = (() => {
  // 百味箪笥　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 42, OY = 60, K = 0.756;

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

  const wood = ramp("#c4783a"), woodD = ramp("#8a5230"), woodL = ramp("#dc9a54"), gap = flat("#4a2414"), brass = ramp("#e8a82a"), paper = flat("#fff5e2"), inside = flat("#3a1c10");
  const HERB = ["#369e4a", "#6cc84e", "#d02432", "#ffd447"].map(h => ramp(h, 0.45));
  const order = [[1, 0], [3, 2], [0, 1], [4, 0], [2, 1], [1, 3], [4, 2], [2, 3]];
  const CW = 10, CH = 9.4;
  function build(f) {
    const k = Math.floor(f / 6), u = f % 6, amt = [2, 6, 10, 10, 6, 2][u];
    const [oc, or] = order[k];
    for (const x of [-25, 25]) for (const y of [-9, 9]) S.box(x, y, 3, 2.6, 2.6, 3, woodD);
    S.box(0, 0, 26, 27, 11, 20, wood, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        const gx = x + 25, gz = 45 - z;
        if (gx < 0 || gx >= 50 || gz < 0 || gz >= CH * 4) return woodD;
        const c = Math.floor(gx / CW), r = Math.floor(gz / CH), a = gx % CW, b = gz % CH;
        if (a < 1 || b < 1) return gap;
        if (c === oc && r === or) return inside;
        if (a > 3.6 && a < 7.4 && b > 1.8 && b < 4.2) return paper;
        if (a > 3.8 && a < 7.2 && b > 5.6 && b < 7.6) return brass;
        return woodL;
      }
      if (nx > 0.5) {
        if (Math.abs(y) < 5 && Math.abs(z - 28) < 1.2) return brass;
        return Math.abs(y) > 9 || z > 43 || z < 9 ? woodD : wood;
      }
      return wood;
    });
    S.box(0, 0, 47.6, 29.4, 13, 1.8, woodD, (x, y, z, nx, ny, nz) => (nz > 0.5 ? woodL : woodD));
    S.box(0, 0, 6.6, 28.4, 12, 1.2, woodD);
    // 引き出しがすっと開く
    const x0 = -25 + oc * CW + 1, z0 = 45 - (or + 1) * CH, cx = x0 + 4.5, cz = z0 + 4.2;
    S.box(cx, 11 + amt / 2, z0 + 0.7, 4.5, amt / 2, 0.7, woodD);
    for (const s of [-1, 1]) S.box(cx + s * 4, 11 + amt / 2, cz - 0.6, 0.6, amt / 2, 3.4, wood);
    if (amt > 3) for (let i = 0; i < 6; i++) S.ell(x0 + 1.6 + (i * 3) % 6, 12 + (i % 3) * (amt - 3) / 2.4, z0 + 3, 1.7, 1.7, 1.6, HERB[(k + i) % 4]);
    S.box(cx, 11 + amt + 0.6, cz, 4.7, 0.8, 4.2, woodL, (x, y, z, nx, ny, nz) => {
      if (ny < 0.5) return woodL;
      if (Math.abs(x - cx) < 1.9 && z > cz + 0.6 && z < cz + 3) return paper;
      if (Math.abs(x - cx) < 1.7 && z < cz - 0.8 && z > cz - 2.8) return brass;
      return woodL;
    });
    if (u === 2 || u === 3) S.spark([cx + 4, 12 + amt, cz + 4], u - 1, hex("#ffd447"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return apothecary_chest_iso;
},
function(){
const pet_dog_bed_iso = (() => {
  // ペットベッド　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 40, OY = 48, K = 0.739;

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

  const fur = ramp("#9a96a6", 0.46), furL = ramp("#bcb8c6", 0.42), furD = ramp("#61677e"), bone = ramp("#f4e8d0", 0.34), red = ramp("#d02432"), redD = ramp("#a3162a"), redL = ramp("#ee6a5a"), hem = ramp("#ffa6c4", 0.4);
  function build(f, ph) {
    const br = Math.sin(ph * 2), g = 1.3 * br;
    S.cyl(0, 0, 0, 5, 27 + g * 0.5, 29 + g * 0.5, furD);
    S.ell(0, 0, 6, 25, 25, 6 + g * 0.4, furL);
    // ふかふかのふち（手前は出入り口のように低い）
    const R = 23 + g * 0.6, r = 8 + g * 0.5;
    const front = a => Math.max(0, Math.cos(a - Math.PI / 4));
    const tall = a => (1 + 0.6 * Math.max(0, -Math.cos(a - Math.PI / 4))) * (1 - 0.55 * Math.pow(front(a), 6));
    // 毛布（手前のふちに掛かる）
    const d = Math.sin(ph * 2 - 0.7) * 1.6;
    S.surf(72, 72, (u, v) => {
      const x = -7 + 38 * u, y = -7 + 38 * v;
      const rr = Math.hypot(x, y), a = Math.atan2(y, x), q = (rr - R) / r;
      let z = 11.5 + d * Math.sin(u * 5 + 1) * Math.sin(v * 4 + 0.5) + br * 1.2 * Math.sin(u * 3) * Math.sin(v * 3);
      if (Math.abs(q) < 1.1) z = Math.max(z, 10 + r * 1.1 * Math.sqrt(1 - q * q / 1.21) * tall(a));
      return [x, y, z];
    }, (u, v) => {
      const x = -7 + 38 * u, y = -7 + 38 * v;
      if (Math.hypot(x, y) > R + 1 || Math.abs(x - y) > 27 - 3 * Math.sin((x + y) * 0.2 + d) || x + y > 48 + 2 * Math.sin(x - y + d)) return null;
      if (x + y < -1) return hem;
      const s = Math.floor(u * 8) % 2, t = Math.floor(v * 8) % 2;
      return s && t ? redD : s || t ? red : redL;
    });
    for (let k = 0; k < 36; k++) {
      const a = k * TAU / 36;
      S.ell(Math.cos(a) * R, Math.sin(a) * R, 8, r, r, r * tall(a), fur);
    }
    // ふちに掛けて垂らした部分
    S.surf(64, 48, (u, v) => {
      const a = Math.PI / 4 - 0.5 + 1.05 * u;
      const low = -0.25 + 0.2 * Math.sin(u * 9 + ph * 2);
      const b = Math.PI / 2 + (low - Math.PI / 2) * v;
      const rr = R + (r + 1) * Math.cos(b);
      return [Math.cos(a) * rr, Math.sin(a) * rr, 8.6 + (r + 1) * Math.sin(b) * tall(a)];
    }, (u, v) => {
      if (v > 0.87) return hem;
      const s = Math.floor(u * 6) % 2, t = Math.floor(v * 4) % 2;
      return s && t ? redD : s || t ? red : redL;
    }, 2);
    // 骨の枕
    S.rod([-12, 2, 17], [2, -12, 17], 3.2, 3.2, bone);
    for (const [x, y] of [[-14.6, 1.6], [-10.6, 5.6], [1.6, -14.6], [5.6, -10.6]]) S.ell(x, y, 17.4, 4, 4, 3.8, bone);
    const t = f % 24;
    if (t < 8) S.spark(f < 24 ? [-30, 6, 26] : [8, -28, 28], t > 2 && t < 6 ? 2 : 1, hex("#cdeeff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pet_dog_bed_iso;
}
]);
