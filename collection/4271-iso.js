window.pixelBatch("4271-iso",[
function(){
const ski_jump_hill_iso = (() => {
  // スキージャンプ台　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 38, OY = 57, K = 0.673;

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

  const snow = ramp("#eef2fc", 0.4), snowS = ramp("#c4d8f4", 0.4), lane = ramp("#dcecff", 0.34), side = ramp("#3b86d8"), wood = ramp("#8a5230"), steel = ramp("#61677e"), pine = ramp("#1f7040"), suit = ramp("#d02432"), helm = ramp("#ff9e30"), ski = hex("#e8a82a"), flag = ramp("#d02432");
  const P = [[-30, 49], [-23, 42], [-17, 31], [-10, 23], [-2, 18], [5, 18]];
  function along(u) {
    const s = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), t = s - i, a = P[i], b = P[i + 1];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
  }
  const hill = x => (x < 6 ? 8 + Math.max(0, x + 8) * 0.15 : Math.max(2, 10 - (x - 6) * 0.3));
  function build(f, ph) {
    // 雪の高台と着地斜面
    for (let i = 0; i < 12; i++) {
      const x0 = -33 + i * 6, x1 = x0 + 6;
      S.fpr(-13, 13, [[x0, 0], [x1, 0], [x1, hill(x1)], [x0, hill(x0)]], snowS, (x, y, z, nx, ny, nz) => (nz > 0.5 ? snow : z > hill(x) - 3 ? snow : snowS));
    }
    // やぐら
    for (const y of [-4, 4]) {
      for (const [x, h] of [[-29, 47], [-20, 36], [-11, 23]]) S.rod([x, y, 6], [x, y, h - 2], 1.2, 1.2, wood);
      S.wire([[-29, y, 10], [-20, y, 33]], wood[3], 1, 1);
      S.wire([[-20, y, 10], [-29, y, 33]], wood[3], 1, 1);
      S.wire([[-20, y, 10], [-11, y, 22]], wood[3], 1, 1);
    }
    // 助走路
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1];
      S.surf(40, 30, (u, v) => [a[0] + (b[0] - a[0]) * u, -5.5 + 11 * v, a[1] + (b[1] - a[1]) * u], (u, v) => (v < 0.1 || v > 0.9 ? side : Math.abs(v - 0.35) < 0.05 || Math.abs(v - 0.65) < 0.05 ? snowS : lane));
      S.surf(40, 8, (u, v) => [a[0] + (b[0] - a[0]) * u, 5.6, a[1] + (b[1] - a[1]) * u - 2.6 * v], side);
    }
    S.box(-32, 0, 49, 3, 6.5, 1.4, suit);
    for (const y of [-6, 6]) S.rod([-32, y, 49], [-32, y, 55], 1, 1, steel);
    // 木
    for (const [x, y, h] of [[-4, -11, 0], [5, -10, 1], [25, 9, 2]]) {
      const z = hill(x);
      S.cyl(x, y, z, z + 4, 1.4, 1.4, wood);
      for (let k = 0; k < 3; k++) S.cyl(x, y, z + 3 + k * 3.6, z + 8 + k * 3.4 - h, 5.6 - k * 1.2, 0.4, pine);
      S.ell(x, y, z + 15 - h, 1, 1, 1.2, snow);
    }
    // 旗
    S.rod([14, 11, hill(14)], [14, 11, hill(14) + 14], 0.8, 0.8, steel);
    S.fpr(10.6, 11.4, [[14, hill(14) + 9], [21 + 1.4 * Math.sin(ph * 4), hill(14) + 11.5], [14, hill(14) + 14]], flag);
    // 選手
    let x, z, a, fly = false;
    if (f < 20) {
      [x, z, a] = along(0.12 + 0.88 * Math.pow(f / 20, 1.6));
    } else {
      fly = true;
      const u = Math.min(1, (f - 20) / 22);
      x = 5 + 23 * u; z = 18 + 30 * u * (1 - u) - 13 * u * u; a = 0.3 - 0.8 * u;
    }
    if (f < 44) {
      const M = Ry(-a);
      S.rot(M, [x, 0, z], [0, 0, 1]);
      for (const y of [-2.6, 2.6]) S.wire([[x - 8, y * (fly ? 0.7 : 1), z + (fly ? -1 : 0)], [x + 8, y * (fly ? 1.8 : 1), z + (fly ? 1 : 0)], [x + 10, y * (fly ? 2 : 1), z + 2]], ski, 2, 4);
      if (fly) {
        S.rod([x - 3, 0, z + 1], [x + 4, 0, z + 5], 2.6, 3.2, suit);
        S.ell(x + 8, 0, z + 7, 3.6, 3.6, 3.6, helm);
        S.rod([x + 2, 3, z + 4], [x - 3, 4, z + 3], 0.9, 0.9, suit);
      } else {
        S.rod([x - 1, 0, z + 1], [x - 3, 0, z + 6], 2, 2.4, suit);
        S.rod([x - 3, 0, z + 6], [x + 3, 0, z + 8], 3.2, 3.2, suit);
        S.ell(x + 6, 0, z + 11, 3.6, 3.6, 3.6, helm);
      }
      S.rot();
      if (!fly && f > 4) for (let k = 0; k < 3; k++) S.dot([x - 9 - k * 2, 0, z + 4 + k * 2 + (f + k) % 3], hex("#3b86d8"));
    } else {
      const k = f - 44;
      S.ell(28, 0, hill(28) + 2, 5 - k, 5 - k, 3.4 - k * 0.6, snow);
      for (const d of [-1, 1]) S.spark([28 + d * (3 + k), -d * (3 + k), hill(28) + 5 + k], 2, hex("#70c4f0"));
    }
    // 舞う雪
    [[-14, -14, 40], [0, -10, 36], [14, -6, 34], [-4, -20, 52], [-24, 6, 20], [26, 6, 18]].forEach(([sx, sy, sz], i) => {
      const t = (f + i * 7) % 24;
      const p = [sx + Math.sin(ph * 2 + i), sy, sz - t * 0.45];
      S.dot(p, hex("#70c4f0")); S.dot(p, hex("#cdeeff"), 1, 0);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ski_jump_hill_iso;
},
function(){
const karate_tile_break_iso = (() => {
  // 瓦割り　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 40, OY = 61, K = 0.567;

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

  const stone = ramp("#aab3c6"), tile = ramp("#6a7290", 0.55), tileL = ramp("#8c96b4", 0.5), wood = ramp("#8a5230"), skin = ramp("#e8b080", 0.45), skinL = ramp("#f4c498", 0.4), gi = ramp("#f4f2ee", 0.36), belt = ramp("#2c2838"), crackC = flat("#2c2838");
  function build(f) {
    let fz = 46, crack = 0, gap = 0;
    if (f < 12) fz = 46 + 7 * Math.sin(f / 12 * Math.PI / 2);
    else if (f < 16) fz = 53;
    else if (f < 19) fz = 53 - (f - 15) * 4.6;
    else if (f < 34) { fz = 39 - Math.min(6, (f - 19) * 1.5); crack = Math.min(5, f - 18); gap = Math.min(1, (f - 18) / 6); }
    else if (f < 42) { const u = (f - 34) / 8; fz = 33 + 13 * u; crack = Math.round(5 * (1 - u)); gap = 1 - u; }
    // 敷板と台
    S.box(0, 0, 1.4, 31, 17, 1.4, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.floor(y + 40) % 8 === 0 ? ramp("#6d3b23") : wood));
    for (const x of [-22, 22]) S.box(x, 0, 7, 5.5, 14, 4.4, stone);
    // 瓦（上から順に割れる）
    for (let i = 3; i >= 0; i--) {
      const z = 11.4 + (3 - i) * 6;
      const broken = i < crack;
      const drop = broken ? gap * (8 - i * 1.6) : 0;
      for (const s of [-1, 1]) {
        const split = broken ? 2.2 * gap : 0;
        const x0 = s * split, x1 = s * 26;
        S.fpr(-12, 12, [[x0, z - drop], [x1, z], [x1, z + 3.6], [x0, z + 3.6 - drop]], tile, (x, y, zz, nx, ny, nz) => {
          if (nz > 0.5) return Math.abs(x) > 22.5 ? tile : Math.floor(y + 36) % 8 < 3 ? tile : tileL;
          if (broken && Math.abs(x) < split + 1.2) return crackC;
          return tile;
        });
      }
    }
    // 拳と腕（指を手前に握る）
    const lift = fz - 33;
    S.box(0, -1, 38.5 + lift, 8.4, 5.6, 5.5, skin);
    for (let k = 0; k < 4; k++) {
      const x = -6.3 + k * 4.2;
      S.rod([x, 5.6, 42 + lift], [x, 5.6, 35 + lift], 2.1, 2.1, k % 2 ? skin : skinL);
      S.ell(x, 5.6, 42 + lift, 2.1, 2.1, 2, skinL);
      S.ell(x, 4.6, 34.6 + lift, 2.1, 2.4, 1.8, skin);
    }
    S.rod([-9.6, 2, 42 + lift], [-1, 8.6, 39 + lift], 2.6, 2.2, skinL);
    S.rod([0, -3, 42 + lift], [-4, -11, 52 + lift], 4.8, 5.4, skin);
    S.rod([-3.4, -9.8, 50.5 + lift], [-7.6, -18, 61 + lift], 6.8, 7.6, gi);
    S.rod([-3.2, -9.4, 50 + lift], [-4, -11, 52 + lift], 7, 7, belt);
    if (f >= 16 && f < 19) for (const [x, y] of [[-13, 6], [12, -8], [15, -3]]) S.wire([[x, y, fz + 8], [x, y, fz + 20]], hex("#70c4f0"), 2, 40);
    if (f >= 19 && f < 34) {
      const t = (f - 19) / 14;
      [[-20, 14, 14], [-6, 22, 18], [18, 14, 12], [24, -6, 20], [-26, -2, 8], [10, 24, 6]].forEach(([dx, dy, dz], i) => {
        const x = dx * (0.3 + 0.8 * t), y = dy * (0.3 + 0.8 * t), z = 26 + dz * Math.sin(t * Math.PI) - 16 * t * t;
        S.box(x, y, z, 2.2, 1.6, 1.4 + (i % 2), i % 2 ? tile : tileL);
      });
      if (f < 24) for (const s of [-1, 1]) S.spark([s * 15, -s * 12, 34], 3, hex("#ffd447"));
    }
    if (f >= 2 && f < 16) for (const s of [-1, 1]) S.spark([s * 13, -s * 11, 52 + s * (f % 4)], f % 4 < 2 ? 2 : 1, hex("#ff9e30"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return karate_tile_break_iso;
},
function(){
const gateball_set_iso = (() => {
  // ゲートボール　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 40, OY = 50, K = 0.654;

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

  const turf = ramp("#369e4a", 0.5), turfL = ramp("#4cb454", 0.45), soil = ramp("#8a5a30"), post = ramp("#e8ecf4", 0.4), red = ramp("#d02432"), white = ramp("#f4f0e8", 0.36), wood = ramp("#e0ac60", 0.45), woodD = ramp("#b8763f"), band = ramp("#8a8ea6"), shaft = ramp("#9a5b31"), grip = ramp("#2a52a8"), line = hex("#eef8ff");
  function build(f) {
    // 芝の台
    S.box(0, 0, 2.5, 30, 22, 2.5, soil, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 3.4 ? turf : soil;
      return Math.floor((x + 36) / 7) % 2 ? turf : turfL;
    });
    S.wire([[-27, -19, 5.3], [27, -19, 5.3], [27, 19, 5.3]], line, 1, 0);
    // 打棒の振り（y軸まわり）
    let a;
    if (f < 14) a = 0.36 * Math.sin(f / 14 * Math.PI / 2);
    else if (f < 18) a = 0.36 - (f - 13) * 0.124;
    else if (f < 26) a = -0.14 - 0.05 * Math.sin((f - 18) / 8 * Math.PI);
    else if (f < 40) a = -0.14 * (1 - (f - 26) / 14);
    else a = 0;
    // 赤球の位置
    let rx = -1, show = true;
    if (f >= 17 && f < 34) { const u = (f - 17) / 16; rx = -1 + 24 * (1 - (1 - u) * (1 - u)); }
    else if (f >= 34 && f < 38) rx = 23;
    else if (f >= 38 && f < 42) show = false;
    const ball = (x, y, m, mark) => {
      S.ell(x, y, 10, 5, 5, 5, m, (lx, ly, lz) => (mark !== undefined && Math.abs((lx - x) * Math.cos(mark) + (lz - 10) * Math.sin(mark)) < 0.8 ? ramp("#a3162a") : m));
      S.dot([x, y + 1.5, 14.6], WHITE); S.dot([x, y + 1.5, 14.6], WHITE, 1, 0);
    };
    ball(-4, 16, white);
    if (show) ball(rx, 0, red, -rx * 0.35);
    else for (const d of [-1, 1]) S.spark([-1 + d * (6 - f + 38), 0, 10], 2, hex("#ffd447"));
    // コの字の門
    for (const y of [-9, 9]) {
      S.rod([14, y, 5], [14, y, 27], 1.7, 1.7, post, (x, yy, z) => (Math.floor(z / 4) % 2 ? red : post));
    }
    S.rod([14, -10, 27], [14, 10, 27], 2, 2, post, (x, y, z) => (Math.floor(z / 4) % 2 ? red : post));
    // 打棒
    S.rot(Ry(a), [-12, 0, 46]);
    S.rod([-12, 0, 13], [-12, 0, 47], 1.5, 1.5, shaft);
    S.rod([-12, 0, 36], [-12, 0, 48], 2.3, 2.3, grip);
    S.rod([-21, 0, 10], [-6, 0, 10], 5, 5, wood);
    for (const x of [-21, -8]) S.rod([x, 0, 10], [x + 2.4, 0, 10], 5.4, 5.4, band);
    S.rot();
    if (f >= 16 && f < 20) S.spark([-5, 2, 13], 4, hex("#ffd447"));
    if (f >= 19 && f < 34) for (let k = 0; k < 3; k++) {
      const x = rx - 8 - k * 3;
      if (x > -3) S.wire([[x, 3 - k * 3, 9 + k], [x + 2, 3 - k * 3, 9 + k]], hex("#ffd447"), 2, 2);
    }
    if (f >= 27 && f < 35) S.spark([14, 0, 37], f > 28 && f < 33 ? 3 : 2, hex("#ffd447"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gateball_set_iso;
},
function(){
const stand_up_paddle_iso = (() => {
  // SUPボード　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 40, OY = 53, K = 0.773;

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

  const sea = ramp("#3b86d8", 0.35), seaL = ramp("#70c4f0", 0.3), seaD = ramp("#2a52a8", 0.4), foam = flat("#eef8ff"), board = ramp("#f8f0dc", 0.34), boardS = ramp("#ff9e30"), pad = ramp("#47608a"), padL = ramp("#5a78a8"), stripe = ramp("#f0741c"), pole = ramp("#aab3c6"), blade = ramp("#d02432"), grip = ramp("#2c2838");
  function build(f, ph) {
    const bob = Math.sin(ph * 2) * 1.6;
    const wave = (x, y) => 4 + 1.7 * Math.sin(x * 0.3 + y * 0.18 + ph * 4);
    // 水面
    const WP = (u, v) => { const a = u * TAU, x = Math.cos(a) * 35 * v, y = Math.sin(a) * 26 * v; return [x, y, wave(x, y) * (1 - 0.4 * v * v)]; };
    S.surf(330, 90, WP, (u, v) => {
      const p = WP(u, v), w = Math.sin(p[0] * 0.3 + p[1] * 0.18 + ph * 4);
      return v > 0.94 ? seaL : w > 0.92 ? foam : w > 0.5 ? seaL : w < -0.75 ? seaD : sea;
    });
    // 板
    S.rot(mul(Ry(0.06 * Math.sin(ph * 2 + 1.3)), Rx(0.03 * Math.sin(ph * 2))), [0, 0, 8], [0, 0, bob]);
    const half = x => { const t = x / 32; return 9.6 * Math.sqrt(Math.max(0, 1 - t * t * t * t)) * (x > 14 ? 1 - (x - 14) * 0.018 : 1); };
    const pts = [], xs = [-32, -30, -24, -12, 4, 17, 26, 30, 32];
    for (const x of xs) pts.push([x, -half(x)]);
    for (let i = xs.length - 2; i > 0; i--) pts.push([xs[i], half(xs[i])]);
    S.vpr(6.5, 10.5, pts, board, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 9 ? board : boardS;
      if (x > -16 && x < 6 && Math.abs(y) < 6.6) return (Math.floor(x + y + 60) % 3 === 0 ? padL : pad);
      if (Math.abs(y) < 1 && (x > 9 || x < -19)) return stripe;
      if (x > 17 && x < 21 || x > 23 && x < 25) return boardS;
      return board;
    });
    S.rot();
    // 櫂
    const st = Math.sin(ph * 2 - 0.6);
    const top = [-2 - 12 * st, 4, 44 + Math.abs(st)];
    const tip = [2 + 12 * st, 17, 10 - 3 * Math.cos(ph * 2 - 0.6)];
    const d = [tip[0] - top[0], tip[1] - top[1], tip[2] - top[2]];
    const at = t => [top[0] + d[0] * t, top[1] + d[1] * t, top[2] + d[2] * t];
    S.rod(top, at(0.82), 1.5, 1.5, pole);
    S.rod([top[0] - 3.4, top[1], top[2]], [top[0] + 3.4, top[1], top[2]], 1.8, 1.8, grip);
    S.rod(at(0.78), at(0.9), 1.6, 4.6, blade);
    S.rod(at(0.9), at(1.08), 4.6, 3.6, blade);
    // 飛沫
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 4) % 12, s = k % 2 ? 1 : -1;
      const p = [tip[0] + s * (3 + t * 0.8 + k % 3), tip[1] + 3 + (k % 3), 5 + Math.sin(t / 12 * Math.PI) * (8 + (k % 3) * 3)];
      S.dot(p, hex("#70c4f0")); S.dot(p, hex("#eef8ff"), 1, 0);
      if (k < 3) { S.dot(p, hex("#3b86d8"), 0, 1); S.dot(p, hex("#70c4f0"), 1, 1); }
    }
    if (f % 24 < 8) S.spark([22, -18, 24], f % 24 > 1 && f % 24 < 6 ? 3 : 1, hex("#ffd447"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return stand_up_paddle_iso;
},
function(){
const semaphore_signal_iso = (() => {
  // 腕木式信号機　12fps・48コマ（2:1アイソメトリック立体）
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
  const OX = 40, OY = 60, K = 0.708;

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

  const stone = ramp("#aab3c6"), iron = ramp("#47435a", 0.5), ironL = ramp("#61677e"), red = ramp("#d02432"), white = ramp("#f4ecdc", 0.34), green = ramp("#2f9e5a"), brass = ramp("#e8a82a"), soil = ramp("#8a7a68"), rail = ramp("#8c96b4");
  function build(f) {
    let u = 0;
    if (f >= 14 && f < 22) u = (f - 13) / 8;
    else if (f >= 22 && f < 38) u = 1;
    else if (f >= 38 && f < 46) u = 1 - (f - 37) / 8;
    const bounce = f >= 22 && f < 26 ? [0.08, -0.05, 0.03, 0][f - 22] : 0;
    const a = 0.78 * (u * u * (3 - 2 * u) + bounce), go = u > 0.6;
    // 土台と線路
    S.box(2, 2, 1.5, 22, 14, 1.5, soil);
    for (let x = -16; x <= 20; x += 7) S.box(x, 9, 3.6, 1.8, 6.4, 0.7, ramp("#6d3b23"));
    for (const y of [5, 13]) S.box(2, y, 5, 22, 0.8, 0.8, rail);
    S.box(-4, -5, 5, 8, 7, 3, stone);
    // 柱
    S.cyl(-4, -5, 8, 64, 2.9, 2.3, iron);
    for (const z of [12, 34, 58]) S.cyl(-4, -5, z, z + 2, 3.6, 3.6, ironL);
    S.ell(-4, -5, 65, 3.6, 3.6, 2.2, ironL);
    S.cyl(-4, -5, 66, 72, 2, 0.2, iron);
    // はしご
    for (const x of [-13, -9]) S.wire([[x, -5, 8], [x, -5, 48]], iron[2], 2, 0);
    for (let z = 12; z < 48; z += 5) S.wire([[-13, -5, z], [-9, -5, z]], ironL[3], 1, 0.5);
    S.wire([[-9, -5, 46], [-4, -5, 46]], iron[2], 2, 0);
    // 色ガラス灯
    S.box(-13, -3, 49, 4.6, 4.6, 7, iron);
    S.box(-13, -3, 57, 5.6, 5.6, 1.2, ironL);
    S.cyl(-13, -3, 58, 61, 2.4, 1.6, iron);
    S.wire([[-9, -5, 49], [-4, -5, 49]], iron[2], 3, 0);
    const lamp = go ? ramp("#3ccc6a", 0.3) : ramp("#f0303c", 0.3);
    S.ell(-13, 2, 49.5, 3.8, 1.6, 3.8, flat(go ? "#5ae884" : "#ff4450"));
    S.dot([-14.4, 3.6, 51], WHITE); S.dot([-14.4, 3.6, 51], WHITE, 1, 0);
    const r = f % 8 < 4 ? 0 : 1;
    for (const [dx, dz] of [[-1, 0], [-0.7, 0.7], [-0.7, -0.7]]) {
      for (let k = 7; k < 10 + r; k++) S.dot([-13 + dx * k * 0.7, 2 - dx * k * 0.1, 49.5 + dz * k], lamp[2]);
    }
    // 腕木
    S.rot(Ry(a), [-1, -2, 56]);
    S.box(13, -1.6, 56, 17, 1.2, 4.8, red, (x, y, z) => (x > 20 && x < 25 ? white : Math.abs(z - 56) > 3.8 ? ramp("#a3162a") : red));
    S.rot();
    S.ell(-1.6, -1.2, 56, 3.6, 3, 3.6, ironL);
    S.ell(-1, 1.6, 56, 1.4, 1, 1.4, brass);
    // 操作の鉄線とてこ
    const pull = u * 5;
    S.wire([[0, -2, 53 - pull], [3, -2, 13 - pull]], iron[1], 1, 2);
    S.rod([-1, -3, 10], [10, -3, 16 - pull * 1.6], 1.1, 1.1, ironL);
    S.ell(10, -3, 16 - pull * 1.6, 2.8, 2.8, 2.8, brass);
    if ((f >= 22 && f < 28) || f < 6) S.spark([28, 0, go ? 46 : 68], f % 4 < 2 ? 3 : 2, go ? lamp[2] : hex("#ff8a6c"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return semaphore_signal_iso;
},
function(){
const lawn_sprinkler_iso = (() => {
  // スプリンクラー　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 51.1, K = 0.932;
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

  const grass = ramp("#4bb045"), blade = hex("#b6ee6a"), blade2 = hex("#2f8a3c"), soil = ramp("#9a5529"), soil2 = ramp("#6b3620");
  const brass = ramp("#e0a32c"), brassD = ramp("#a86c16");
  const water = hex("#b4e8ff"), water2 = hex("#3f9fe8");
  const bow = ["#ec3d3c", "#ffcb3d", "#6cca48", "#5cb4ee"].map(hex);
  function build(t, S) {
    S.box(0, 0, 2, 17, 17, 2.5, soil, (x, y, z, nx, ny, nz) => nz > 0.5 ? ((Math.floor(x * 1.7 + 40) * 7 + Math.floor(y * 1.3 + 40) * 11) % 13 < 2 ? ramp2 : grass) : z > 2.6 + Math.sin((x + y) * 0.9) ? grass : (Math.floor(x * 2 + y * 3 + z * 5 + 90) % 11 === 0 ? soil2 : soil));
    for (let i = 0; i < 34; i++) {
      const x = -15 + (i * 13) % 31, y = -15 + (i * 19 + 7) % 31;
      if (Math.hypot(x, y) < 9) continue;
      const sw = Math.sin(t * TAU / 24 + i);
      S.line3([x, y, 4.6], [x + sw, y - sw, 8], i % 2 ? blade : blade2);
    }
    // 虹（奥の斜めの面に弧を描く）
    for (let k = 0; k < 4; k++) {
      const r = 27 - k * 1.1;
      for (let a = 34; a <= 146; a += 1.4) {
        const an = a * Math.PI / 180;
        S.dot3([-2 + Math.cos(an) * r, -11, 5 + Math.sin(an) * r], (a + t * 4 + k * 10) % 48 < 4 ? WHITE : bow[k]);
      }
    }
    // 台座と支柱
    S.cyl(0, 0, 4.5, 7.5, 8, 7, brassD);
    S.cyl(0, 0, 7.5, 9, 6, 5.4, brass);
    S.cyl(0, 0, 9, 19, 3.2, 2.8, brass);
    S.cyl(0, 0, 12, 14, 4.2, 4.2, brassD);
    S.ell(0, 0, 21, 4.6, 4.6, 4, brass);
    // かちかち回る首
    const steps = [-1, -0.8, -0.5, -0.15, 0.3, 0.65, 1, 0.65, 0.3, -0.15, -0.5, -0.8];
    const dir = steps[Math.floor(t / 4)], th = Math.PI / 4 + dir * 1.5;
    const c = Math.cos(th), s = Math.sin(th);
    S.rod([0, 0, 22], [c * 11, s * 11, 25], 2.4, 2, brass);
    S.ell(c * 12, s * 12, 25.4, 3, 3, 3, brassD);
    S.rod([0, 0, 22], [-c * 7, -s * 7, 22], 2, 2, brass);
    S.ell(-c * 7.5, -s * 7.5, 22, 2.2, 2.2, 2.2, brassD);
    S.cyl(0, 0, 24, 27, 1.8, 1.2, brass);
    // 水の粒
    for (const [side, len, z0, vz, g] of [[1, 15, 26, 40, 58], [-1, 9, 23, 24, 42]]) {
      for (let i = 0; i < 9; i++) {
        const u = (i + (t % 6) / 6) / 9;
        const r = 12 * (side > 0 ? 1 : 0.65) + len * u;
        const a = th + (side > 0 ? 0 : Math.PI) + u * u * 0.25;
        const p = [Math.cos(a) * r, Math.sin(a) * r, z0 + vz * u - g * u * u];
        S.dot3(p, water2, 2, 2);
        S.dot3([p[0], p[1], p[2] + 0.6], i % 3 ? water : WHITE);
      }
    }
    if (t % 16 < 8) S.spark(58, 18, 2, hex("#ffcb3d")); else S.spark(20, 24, 2, hex("#5cb4ee"));
  }
  const ramp2 = ramp("#3a9e42");

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lawn_sprinkler_iso;
},
function(){
const coin_laundry_dryer_iso = (() => {
  // コインランドリー機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 38.5, OY = 63.5, K = 1;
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

  const steel = ramp("#a9b3cb"), steelD = ramp("#6f7590"), steelL = ramp("#d5ddee"), dark = ramp("#2e2a3e"), drum = flat("#1c2a5e"), drum2 = flat("#2b4c96");
  const glare = flat("#eef9ff");
  const cloth = ["#d02432", "#3579cc", "#3a9e42", "#ffcb3d", "#c46cc0", "#f07e22", "#eef3fc"].map(h => ramp(h, 0.4));
  const lamps = [["#6e0f1e", "#ff7a64"], ["#8a5412", "#fff09a"], ["#23703a", "#b6ee6a"]].map(a => a.map(flat));
  function build(t, S) {
    const zs = [13.5, 34], cx = -3;
    for (const x of [-11, 11]) for (const y of [-8, 8]) S.box(x, y, 1.5, 2, 2, 1.6, dark);
    S.box(0, 0, 24.5, 14, 11, 21.5, steel, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) > 11.5 || Math.abs(y) > 8.5 ? steelL : steel;
      if (ny > 0.5) {
        if (Math.abs(z - 24) < 0.7) return steelD;
        if (x > 7.5 && x < 13) return z % 21 > 4 ? steelD : steel;
        return steel;
      }
      return Math.abs(y) < 7 && z > 7 && z < 17 && Math.floor(z) % 3 === 0 ? dark : steel;
    });
    zs.forEach((cz, n) => {
      const dirn = n ? -1 : 1, blobs = [];
      for (let i = 0; i < 6; i++) {
        const a = dirn * t * TAU / 24 + i * TAU / 6 + n;
        const r = 4.8 - (Math.sin(a) > 0 ? 1.6 * Math.abs(Math.sin(t * TAU / 12 + i)) : 0);
        blobs.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r, cloth[(i + n * 3) % 7]]);
      }
      S.fpr(10, 12.6, ngon(cx, cz, 9.8, 24), steelL, (x, y, z, nx, ny) => {
        if (ny < 0.5) return steelL;
        const d = Math.hypot(x - cx, z - cz);
        if (d > 8.3) return steelL;
        if (d > 7.2) return dark;
        const gl = Math.atan2(z - cz, x - cx);
        if (d > 5 && d < 6.3 && gl > 1.9 && gl < 2.9) return glare;
        for (let i = 5; i >= 0; i--) {
          const b = blobs[i];
          const u = x - b[0], v = z - b[1];
          if (u * u + v * v * 1.3 < 8.4) return b[2];
        }
        return d > 5.5 ? drum2 : drum;
      });
      S.box(cx + 9.6, 13, cz, 1.2, 1, 3.6, steelD);
    });
    const on = Math.floor(t / 6) % 3;
    [31, 9].forEach((z, n) => {
      for (let i = 0; i < 3; i++) {
        const lit = (on + n) % 3 === i;
        S.box(10.2, 11.2, z + 9 - i * 4, 1.6, 0.6, 1.4, lamps[i][lit ? 1 : 0]);
        if (lit) S.dot3([9.8, 12.2, z + 9.6 - i * 4], WHITE);
      }
      S.box(10.2, 11.2, z - 3, 0.6, 0.6, 2, dark);
    });
    if (t % 24 < 6) S.spark(64, 20, 2 + (t % 24 > 2 ? 1 : 0), hex("#5cb4ee"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return coin_laundry_dryer_iso;
},
function(){
const cymbal_monkey_toy_iso = (() => {
  // シンバル猿の玩具　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 42.8, OY = 62.2, K = 1.059;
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

  const fur = ramp("#9a5529"), furD = ramp("#6b3620"), skin = ramp("#f0bd85", 0.4), shirt = ramp("#d02432"), gold = ramp("#f0b32e"), goldD = ramp("#b87a18");
  const ink = flat("#251728"), white = flat("#ffffff"), pink = flat("#ff9ab0"), collar = ramp("#eef3fc", 0.3);
  function build(t, S) {
    const u = (t + 5) % 16;
    const open = [0, 0, 0.15, 0.45, 0.75, 0.95, 1, 1, 1, 1, 0.95, 0.85, 0.65, 0.4, 0.15, 0][u];
    const bob = u < 2 ? -1 : 0;
    S.base(Rz(1.0));
    // ぜんまいの鍵
    const a = t * TAU / 24, ky = Math.cos(a) * 4, kz = Math.sin(a) * 4;
    S.rod([-6, 0, 19], [-15, 0, 19], 1.4, 1.4, goldD);
    S.ell(-15.5, ky, 19 + kz, 1.4, 3, 3, gold);
    S.ell(-15.5, -ky, 19 - kz, 1.4, 3, 3, gold);
    S.chain([[-6, 0, 8], [-12, 5, 6], [-13, 10, 9], [-11, 11, 13]], 1.8, 1.5, furD);
    // 胴の赤い服
    S.ell(0, 0, 17 + bob, 8.5, 10, 11, shirt, (x, y, z, nx) => nx > 0.5 && Math.abs(y) < 0.8 ? goldD : shirt);
    for (let k = 0; k < 3; k++) S.ell(8.2 - Math.abs(k - 1) * 0.6, 0, 13 + k * 4.5 + bob, 1, 1.5, 1.5, gold);
    S.cyl(0, 0, 25.5 + bob, 27.5 + bob, 6.5, 5, collar);
    // 足
    for (const s of [-1, 1]) {
      S.rod([2, s * 6, 9], [12, s * 10, 6], 4, 3.4, fur);
      S.ell(14, s * 10.5, 6, 3.6, 4, 5, skin);
    }
    // 頭
    S.ell(0, 0, 35 + bob, 9.5, 11, 9.5, fur);
    for (const s of [-1, 1]) {
      S.ell(-1, s * 11.5, 37 + bob, 3, 4.6, 4.8, fur);
      S.ell(0.8, s * 12, 37 + bob, 2, 2.8, 3, skin);
      S.ell(7, s * 3.8, 37 + bob, 3.4, 4.4, 4.6, skin);
      if (u < 2) S.box(10.4, s * 3.8, 37 + bob, 0.5, 2, 0.6, ink);
      else {
        S.ell(10, s * 3.8, 37.5 + bob, 1.1, 1.9, 2.4, ink);
        S.ell(10.9, s * 3.8 + 0.4, 38.6 + bob, 0.6, 0.8, 0.8, white);
      }
      S.ell(7.6, s * 7.6, 32 + bob, 1.6, 1.8, 1.3, pink);
    }
    S.ell(7, 0, 31 + bob, 5, 6.6, 4.4, skin, (x, y, z, nx) => {
      if (nx < 0.35) return skin;
      if (u > 3 && u < 12) return Math.hypot(y / 2.8, (z - 29.6 - bob) / 2) < 1 ? ink : skin;
      return Math.abs(z - (29.8 + bob + y * y * 0.12)) < 0.6 && Math.abs(y) < 3.6 ? ink : skin;
    });
    S.ell(11.8, 0, 33 + bob, 0.8, 1.4, 1, furD);
    // 帽子
    S.cyl(0, 0, 43 + bob, 45 + bob, 5.8, 5.8, gold);
    S.cyl(0, 0, 45 + bob, 50 + bob, 5.2, 3.6, shirt);
    S.ell(0, 0, 50.5 + bob, 1.5, 1.5, 1.5, gold);
    // 腕とシンバル
    for (const s of [-1, 1]) {
      const cy = s * (1.2 + open * 11);
      S.rod([0, s * 9, 23 + bob], [3, s * (14 + open), 17], 3.6, 3.2, shirt);
      S.rod([3, s * (14 + open), 17], [11, cy + s * 4, 21], 3, 2.5, shirt);
      S.ell(12, cy + s * 3.2, 21, 2.6, 2.4, 2.8, skin);
      S.rod([13, cy - s * 0.8, 21], [13, cy + s * 0.8, 21], 8, 8, gold, (x, y) => {
        const d = Math.hypot(x, y);
        return d > 6.6 ? gold : d > 5.4 ? goldD : d > 3 ? gold : d > 2 ? goldD : gold;
      });
      S.ell(13, cy + s * 1.4, 21, 2, 1.4, 2, goldD);
    }
    if (u < 3) {
      const p = S.proj([16, 0, 30 + u]);
      S.spark(p[0], p[1], 2 + u, hex("#ffcb3d"));
      const q = S.proj([16, 0, 10 - u]);
      S.spark(q[0], q[1], 2, hex("#ffcb3d"), hex("#fff09a"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return cymbal_monkey_toy_iso;
},
function(){
const jumping_frog_toy_iso = (() => {
  // ぴょんぴょんカエル玩具　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36, OX = 32.6, OY = 52.8, K = 0.936;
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

  const green = ramp("#46ab40"), greenL = ramp("#72cc4a"), belly = ramp("#d9ee8a", 0.4), red = ramp("#d02432"), tube = ramp("#c6d0e2", 0.4), dk = ramp("#4a4a63");
  const ink = flat("#251728"), white = ramp("#f4f8ff", 0.2), pink = flat("#ff9ab0"), tongue = flat("#ec3d3c"), mouth = flat("#17472f");
  function build(t, S) {
    const table = [0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 7, 10, 12, 13, 13, 12, 10, 7, 3, 0];
    const h = t < table.length ? table[t] : 0;
    const sq = t >= 6 && t <= 13 ? 1 : t >= 14 && t <= 18 ? 0.5 : 0;
    const land = t >= 19 && t <= 21 ? 1 : 0;
    S.base(Rz(1.25));
    // 握りポンプ
    const pr = 6.4 + sq * 1.4, pz = 5.8 - sq * 2.8;
    S.ell(-6, -24, pz, pr, pr, pz, red);
    S.cyl(-6, -24, pz * 2 - 0.8, pz * 2 + 1.5, 2.2, 2.2, dk);
    // 管
    const P = [[-6, -19, 3], [-6, -10, -1], [-19, -10, 0], [-9, -3, 8 + h - land]], path = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, m = 1 - u, w = [m * m * m, 3 * m * m * u, 3 * m * u * u, u * u * u];
      path.push([0, 1, 2].map(k => w.reduce((s, v, j) => s + v * P[j][k], 0) + (k === 2 ? 1.5 : 0)));
    }
    S.chain(path, 1.5, 1.5, tube);
    // 後ろ脚
    for (const s of [-1, 1]) {
      const hip = [-4, s * 7, 9 + h], knee = [-10 + h * 0.35, s * (15 - h * 0.3), 10 + h * 0.45], foot = [1 - h * 0.45, s * (13 - h * 0.2), 2 + h * 0.2];
      S.rod(hip, knee, 4.8, 3.2, green);
      S.ell(knee[0], knee[1], knee[2], 3.2, 3.2, 3.2, green);
      S.rod(knee, foot, 3, 2.2, green);
      S.ell(foot[0] + 3, foot[1] + s, foot[2] - 0.5, 4.6, 3, 1.8, greenL);
      for (const k of [-2.4, 0, 2.4]) S.ell(foot[0] + 7, foot[1] + s + k, foot[2] - 0.7, 1.4, 1.4, 1.4, greenL);
    }
    // 胴と顔
    const z = 11.5 + h - land;
    S.ell(0, 0, z, 11.5 + land, 11 + land, 8.6 - land, green, (x, y, zz, nx) => {
      if (nx > 0.55) {
        const m = z - 0.5 + y * y * 0.045;
        if (Math.abs(zz - m) < 0.65 && Math.abs(y) < 7.5) return ink;
        if (h > 5 && zz < m && zz > m - 3 && Math.abs(y) < 3.5) return tongue;
      }
      if (nx > 0.2 && zz < z - 1.2 && Math.abs(y) < 7) return belly;
      return green;
    });
    for (const s of [-1, 1]) {
      S.ell(3, s * 6, z + 7.5, 5, 5, 5.2, green);
      S.ell(5.4, s * 6.2, z + 8.3, 3.4, 3.6, 3.8, white);
      S.ell(8, s * 6.2, z + 8.4 + (h > 6 ? 0.6 : 0), 1.3, 2, 2.4, ink);
      S.ell(9.2, s * 6.2 + 0.8, z + 9.6, 0.6, 0.8, 0.8, white);
      S.ell(9.2, s * 7.6, z + 0.5, 1.6, 2, 1.4, pink);
      S.ell(11, s * 1.6, z + 3.4, 0.7, 0.7, 0.6, mouth);
      // 前脚
      S.rod([6, s * 6, z - 4], [9.5, s * 8, 2 + h], 2.6, 2, green);
      S.ell(11, s * 8.4, 1.6 + h, 3.2, 2.6, 1.6, greenL);
    }
    if (sq >= 1) for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1.4]]) {
      const p = S.proj([-6, -24, 9]);
      for (let i = 4; i < 8; i++) S.dot(p[0] + dx * i, p[1] + dy * i, hex("#6f7590"));
    }
    if (h > 3) for (const s of [-1, 1]) S.line3([3, s * 9, 0], [3, s * 9, h * 0.45], hex("#9aa4bd"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jumping_frog_toy_iso;
},
function(){
const rubber_band_glider_iso = (() => {
  // ゴム動力飛行機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 45.1, OY = 55, K = 0.81;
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

  const wood = ramp("#c67c3a"), paper = ramp("#ffcb3d", 0.42), paperL = ramp("#fff09a", 0.35), rib = ramp("#cf8d1e"), red = ramp("#d02432"), steel = ramp("#9aa4bd"), tire = ramp("#2e2a3e");
  const band = hex("#8a3412"), band2 = hex("#e8ac5c"), wind = hex("#5cb4ee");
  function build(t, S) {
    const dy = 3 * Math.sin(t * TAU / 48);
    const M = Ry(-0.05 * Math.cos(t * TAU / 48));
    S.xf(M, [0, 0, 18], [0, 0, dy]);
    // 脚と車輪
    for (const s of [-1, 1]) {
      S.rod([8, 0, 17], [12, s * 7, 6], 0.9, 0.9, wood);
      S.rod([12, s * 6, 6], [12, s * 9, 6], 4.4, 4.4, tire, (x, y) => Math.hypot(x, y) < 2 ? red : tire);
      const a = t * TAU / 8;
      S.dot3([12 + Math.cos(a) * 3, s * 9.2, 6 + Math.sin(a) * 3], WHITE);
    }
    S.rod([-18, 0, 17], [-21, 0, 10], 0.8, 0.8, wood);
    S.ell(-21, 0, 9, 2.4, 1.6, 2.4, tire);
    // 胴の細い木
    S.box(0, 0, 19, 22, 1.8, 1.8, wood);
    // ゴム
    for (let x = -17; x <= 18; x += 0.7) {
      const w = Math.sin((x * 1.6 + t * 1.5) * Math.PI / 4) * 1.2;
      S.dot3([x, w, 12.5 + w], band, 2, 2);
      S.dot3([x, -w, 12.5 - w], band2);
    }
    S.box(-18, 0, 15, 1, 1, 3.2, steel);
    S.box(19, 0, 15, 1, 1, 3.2, steel);
    // 尾翼
    S.fpr(-0.7, 0.7, [[-23, 20], [-23, 34], [-19, 35], [-12, 20]], paper, (x, y, z) => z > 29 ? paperL : paper);
    S.vpr(20.8, 22, [[-23, -10], [-18, -11], [-14, 0], [-18, 11], [-23, 10]], paper, (x, y) => Math.abs(y) > 8 ? red : paper);
    // 主翼（少し上反り）
    S.rod([-2, 0, 20], [-2, 0, 29], 0.9, 0.9, wood);
    S.rod([8, 0, 20], [8, 0, 29], 0.9, 0.9, wood);
    for (const s of [-1, 1]) {
      S.xf(mul(M, Rx(s * 0.11)), [0, 0, 29], [0, 0, dy]);
      S.group(() => {
        S.vpr(28.4, 30, [[-3, 0], [9, 0], [8, s * 22], [5, s * 26], [-2, s * 24]], paper, (x, y, z, nx, ny, nz) => {
          if (nz < 0.5) return rib;
          if (Math.abs(y) > 20) return red;
          return x > 6.6 || x < -0.6 || Math.abs(Math.abs(y) % 7 - 3.5) < 0.55 ? rib : x > 3.5 ? paperL : paper;
        });
      });
    }
    S.xf(M, [0, 0, 18], [0, 0, dy]);
    // プロペラ
    S.ell(23, 0, 19, 2.6, 2.6, 2.6, steel);
    const a = t * TAU / 8 + 0.35;
    for (const s of [1, -1]) {
      const c = Math.cos(a) * s, q = Math.sin(a) * s;
      S.xf(mul(M, Rx(a + (s > 0 ? 0 : Math.PI))), [0, 0, 18], [0, 0, dy]);
      S.xf(M, [0, 0, 18], [0, 0, dy]);
      S.rod([23.5, 0, 19], [23.5, c * 5, 19 + q * 5], 1.2, 2.6, red);
      S.rod([23.5, c * 5, 19 + q * 5], [23.5, c * 10.5, 19 + q * 10.5], 2.6, 1.2, red);
    }
    S.ell(25.4, 0, 19, 1.4, 1.4, 1.4, paperL);
    S.xf(null);
    for (let i = 0; i < 3; i++) {
      const x = -24 - ((t + i * 5) % 12);
      const p = S.proj([-24, -6 + i * 8, 6 + i * 5 + dy]);
      const off = (t + i * 5) % 12;
      for (let k = 0; k < 7; k++) S.dot(p[0] - k - off + 4, p[1] - ((k + off) >> 1) + 2, k < 2 ? wind : hex("#9aa4bd"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rubber_band_glider_iso;
}
]);
