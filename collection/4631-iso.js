window.pixelBatch("4631-iso",[
function(){
const ibex_iso = (() => {
  // アイベックス　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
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
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 38, OY = 59, EDGE = 3;
  const fur = ramp("#b0793f"), furD = ramp("#6b4024"), belly = ramp("#e8c690"), horn = ramp("#d8c49a"), hornD = ramp("#a8906a"), rock = ramp("#8893b6"), rockD = ramp("#6c7494"), hoof = ramp("#3c2a2c"), ink = flat("#241418");
  function peak(x, y, r, h, mat) {
    const pts = [];
    for (let i = 0; i < 5; i++) pts.push([x + r * Math.cos(i * TAU / 5 + x), y + r * Math.sin(i * TAU / 5 + x)]);
    const n = pts.map((p, i) => [p, pts[(i + 1) % 5]]);
    const pl = [0, 0, -1, 0, 0, 0, 1, h];
    for (const [p, q] of n) {
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = ey / l, b = -ex / l;
      const d0 = a * p[0] + b * p[1], dIn = d0 - (a * x + b * y), k = dIn * 0.6 / h, m = Math.hypot(1, k);
      pl.push(a / m, b / m, k / m, d0 / m);
    }
    S.poly(pl, [x, y, h / 2], Math.hypot(r, h / 2), mat);
  }
  function build(t, ph) {
    const u = t % 24;
    const hop = u < 12 ? Math.sin(u / 12 * Math.PI) * 5 : 0;
    const nod = Math.sin(ph * 2);
    peak(-9, 0, 14, 9, rock); peak(8, 3, 14, 9, rockD); peak(3, -10, 10, 8, rock);
    peak(14, -4, 9, 7, rock);
    const z = 10 + hop, tuck = hop > 2 ? 3 : 0;
    for (const [lx, ly] of [[-11, -5], [9, -5], [-10, 5], [10, 5]]) {
      const fwd = lx > 0 ? tuck : -tuck;
      S.chain([[lx, ly, z + 11], [lx + fwd + (lx > 0 ? 1 : -1), ly, z + 5], [lx + fwd * 0.4, ly, z + 1]], 2.8, 1.8, furD, null, 1);
      S.box(lx + fwd * 0.4 + 0.6, ly, z + 0.5, 2.2, 1.9, 1.6, hoof);
    }
    S.ell(-4, 0, z + 14, 12.5, 7.6, 7.6, fur, (x, y, zz) => (zz < z + 10 ? belly : null || fur));
    S.ell(5, 0, z + 15, 9, 7.2, 8.4, fur, (x, y, zz) => (zz < z + 10 ? belly : null || fur));
    S.chain([[-15, 0, z + 17], [-19, 0, z + 20 + nod]], 2.6, 1.4, furD, null, 1);
    const hz = z + 24 + nod;
    S.chain([[8, 0, z + 17], [13, 0, hz - 1]], 5.6, 4.6, fur);
    S.ell(15, 0, hz, 6, 5, 5.2, fur);
    S.ell(20, 0, hz - 2.4, 4.6, 3.6, 3.2, belly);
    S.ell(24, 0, hz - 2, 1.4, 2, 1.4, hoof);
    S.chain([[17, 0, hz - 5], [17, 0, hz - 10 + nod]], 2, 0.8, furD, null, 1);
    for (const s of [-1, 1]) {
      S.ell(12, s * 6.4, hz + 1, 1.8, 3.4, 1.6, furD);
      const pts = [[15, s * 2.6, hz + 4], [13, s * 4, hz + 9], [8, s * 5.5, hz + 12], [2, s * 7, hz + 11], [-2, s * 8, hz + 7], [-3, s * 8.5, hz + 3]];
      S.chain(pts, 2.8, 1, [horn, horn, hornD], null, 1.3);
      S.dot([18, s * 4.6, hz + 1.4], ink[0], 2, 2, 5);
      S.dot([18, s * 4.6, hz + 1.4], WHITE, 1, 1, 7);
    }
    if (u >= 12 && u < 18) {
      const k = (u - 12) / 6;
      for (const [dx, dy] of [[-14, 8], [13, 8], [16, -3], [-4, 12]]) S.dot([dx + Math.sign(dx) * k * 4, dy + k * 2, 12 + k * 2], hex("#eef4ff"), 2, 1, 20);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ibex_iso;
},
function(){
const jiangshi_iso = (() => {
  // 跳ねる僵尸キョンシー　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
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
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 44, OY = 65, EDGE = 2;
  const skin = ramp("#aeb8d8"), navy = ramp("#2a4fa8"), navy2 = ramp("#1b2c66"), purple = ramp("#4a3180"), red = ramp("#d02432"), gold = ramp("#ffd548"), hat = ramp("#3b3f5c"), cuff = ramp("#eef4ff"), black = ramp("#2a1c33"), shadow = flat("#59607e");
  const ink = hex("#241438"), pink = hex("#ff7faa");
  function build(t, ph) {
    const u = t % 24;
    const air = u < 16 ? Math.sin(u / 16 * Math.PI) : 0;
    const z = air * 6 - (u >= 17 && u < 20 ? 2 : u >= 20 && u < 22 ? 1 : 0);
    S.back(true);
    S.cyl(0, 0, 0, 0.6, 12 - air * 3, 12 - air * 3, shadow);
    S.back(false);
    for (const s of [-1, 1]) {
      S.box(s * 4.6, 1.5, z + 2.5, 3.4, 4.6, 2.2, black);
      S.box(s * 4.6, 1.5, z + 0.8, 3.6, 4.8, 0.8, cuff);
      S.box(s * 4.4, 0, z + 7, 2.8, 2.8, 3, black);
    }
    // 官服
    S.cyl(0, 0, z + 7, z + 27, 11.5, 8, navy, (x, y, zz) => {
      if (zz < z + 10) return Math.floor((Math.atan2(y, x) + 4) * 6) % 2 ? gold : red;
      if (zz < z + 16) return purple;
      if (zz > z + 16 && zz < z + 18.6) return gold;
      if (y > 0 && Math.abs(x) < 1) return gold;
      return navy;
    });
    // 前へ伸ばした両腕
    const wave = Math.sin(ph * 2) * 1.5;
    for (const s of [-1, 1]) {
      S.chain([[s * 9, 0, z + 26], [s * 9, 12, z + 25 + wave]], 3.9, 3.5, navy, null, 1);
      S.chain([[s * 9, 13, z + 25 + wave], [s * 9, 15, z + 25 + wave]], 3.9, 3.9, gold, null, 1);
      S.ell(s * 9, 18, z + 24.5 + wave, 2.6, 3.2, 2.2, skin);
      for (let f = -1; f <= 1; f++) S.line([s * 9 + f * 1.8, 20, z + 24 + wave], [s * 9 + f * 1.8, 23, z + 22.5 + wave], skin[1], 1, 2);
    }
    // 頭と帽子（顔は少し手前へ向ける）
    S.xf(Rz(-0.42));
    S.ell(0, 0, z + 35, 9.6, 9.4, 9, skin);
    for (const s of [-1, 1]) S.ell(s * 9.4, 0, z + 34, 1.8, 2.4, 2.8, skin);
    S.cyl(0, 0, z + 44.6, z + 46.4, 11, 10.6, hat);
    S.ell(0, 0, z + 45.6, 7.2, 7.2, 5, hat, (x, y, zz) => (zz < z + 47.4 ? red : null || hat));
    S.ell(0, 0, z + 51, 2.4, 2.4, 2.2, red);
    // 顔
    for (const s of [-1, 1]) {
      S.dot([s * 5.4 - 0.5, 9, z + 35.6], ink, 3, 3, 9);
      S.dot([s * 5.4 - 0.5, 9, z + 35.6], WHITE, 1, 1, 11);
      S.dot([s * 6.4, 8, z + 31.6], pink, 2, 1, 7);
    }
    S.dot([0, 9.6, z + 30], ink, 3, 1, 8);
    S.dot([-1, 9.6, z + 29], WHITE, 1, 2, 9);
    S.dot([2, 9.6, z + 29], WHITE, 1, 2, 9);
    // 額の無地の札
    const flip = u < 16 ? air * 3 : Math.sin(u) * 0.8;
    const paper = ramp("#ffdc3a");
    S.vpr(z + 36, z + 44.4, [[-2, 10.6], [2.4, 10.6], [2.4, 11.6], [-2, 11.6]], paper, (x, y, zz) => (zz > z + 42.6 ? red : null || paper));
    if (flip > 1) S.line([-1.8, 12.2, z + 35.4], [2.2, 12.2 + flip, z + 34.6], paper[3], 1, 4);
    S.xf(null);
    if (u >= 16 && u < 21) for (const s of [-1, 1]) { const k = (u - 16) / 5; S.dot([s * (10 + k * 8), 5 - s * 3, 1.5 + k * 3], hex("#bcc8e4"), 3, 2, 20); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jiangshi_iso;
},
function(){
const animal_onesie_iso = (() => {
  // 着ぐるみパジャマ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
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
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 44, OY = 65, EDGE = 2;
  const g = ramp("#4cb848"), gD = ramp("#2c8a3c"), gL = ramp("#8cdc60"), cream = ramp("#f0e2b4"), inner = ramp("#4a3180"), yellow = ramp("#ffc838"), pink = ramp("#ff7faa");
  const ink = hex("#20142c"), fluff = hex("#b0ee72");
  function spike(x, y, z, r, h) { S.cyl(x, y, z, z + h, r, 0.4, yellow); }
  function build(t, ph) {
    const bob = Math.max(0, Math.sin(ph * 4)) * 1.6, wag = Math.sin(ph * 2) * 4;
    // 尾
    const tail = [[-2, -9, 9], [-9, -14, 7], [-17 - wag * 0.3, -13 + wag, 8], [-21, -10 + wag * 1.4, 14 + bob]];
    S.chain(tail, 6, 2.6, g, null, 1.6);
    spike(-10, -15 + wag * 0.4, 11, 2.6, 6); spike(-18, -12 + wag, 11, 2.2, 5);
    // 足
    for (const s of [-1, 1]) {
      S.ell(s * 8, 3, 5, 6, 7.6, 5, g);
      S.ell(s * 8, 9.6, 4.5, 3.6, 1.6, 3, gL);
    }
    // 胴
    S.ell(0, -1, 19, 12.4, 10.6, 13, g, (x, y, z) => ((Math.floor(x * 1.3) * 5 + Math.floor(z * 1.7) * 3 + 300) % 17 === 0 ? gL : null || g));
    S.ell(0, 6.4, 17.4, 8, 4.6, 10, cream, (x, y, z) => (Math.floor(z) % 5 === 0 ? ramp("#d4bc84") : null || cream));
    // 腕
    for (const s of [-1, 1]) {
      S.chain([[s * 10, 1, 25 + bob * 0.3], [s * 16, 5, 17 + s * bob]], 4.6, 4, s < 0 ? g : gD, null, 1.2);
      S.ell(s * 16.6, 6, 15.6 + s * bob, 3.8, 3.8, 3.6, gL);
    }
    // フードと顔の開口部
    const z = 37 + bob;
    S.ell(0, -1, z, 13.6, 12, 11.6, g, (x, y, zz) => {
      const d = Math.hypot(x / 9, (zz - z + 2) / 7.4);
      if (y > 4 && d < 1) return inner;
      if (y > 4 && d < 1.22) return cream;
      return g;
    });
    for (const s of [-1, 1]) {
      S.ell(s * 10.6, -2, z + 10, 4.8, 3.2, 4.8, g);
      S.ell(s * 10.6, 1, z + 10, 2.6, 1, 2.6, pink);
      // フードの目
      S.ell(s * 4.6, 8.4, z + 7.6, 2.6, 2, 2.8, cream);
      S.dot([s * 4.6 - 0.5, 11, z + 8.6], ink, 3, 3, 8);
      S.dot([s * 4.6 - 0.5, 11, z + 8.4], WHITE, 1, 1, 10);
    }
    for (const x of [-4, 3]) S.cyl(x, 10.4, z + 1.6, z + 4.6, 0.3, 1.5, ramp("#fffaf0"));
    spike(0, -2, z + 10, 3, 7); spike(0, -9.5, z + 6, 3, 6.5); spike(0, -12.6, z - 3, 2.6, 6); spike(0, -11, 22, 2.6, 6);
    // 合わせ目とボタン
    for (const bz of [25, 19, 13]) S.dot([0, 11.4, bz], yellow[2], 2, 2, 6);
    if (t % 16 < 6) S.spark([17, 0, 46], t % 16 < 3 ? 2 : 1, fluff);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return animal_onesie_iso;
},
function(){
const galette_des_rois_iso = (() => {
  // 王様のパイ菓子　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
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
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 37, OY = 49, EDGE = 2.5;
  const crust = ramp("#e8901f"), crustD = ramp("#a8521a"), crustL = ramp("#ffc04a"), cream = ramp("#ffe3a0"), layer = ramp("#d0761c"), gold = ramp("#ffd23c"), plate = ramp("#bcc8e4"), china = ramp("#eef4ff"), blue = ramp("#2f78d4"), red = ramp("#e0303c"), skin = ramp("#ffd2b0");
  const ink = hex("#24143a");
  const R = 20;
  function face(x, y, z) {
    const r = Math.hypot(x, y);
    if (z < 11.9) return z > 9 ? crust : z > 7.6 ? layer : z > 5.6 ? cream : z > 4.4 ? layer : crustD;
    if (r > R - 2.6) return Math.floor((Math.atan2(y, x) + 4) * 8) % 2 ? crustD : crust;
    const a = (Math.atan2(y, x) + TAU) % (TAU / 8) - TAU / 16;
    const across = Math.abs(a) * r;
    if (across < 0.8 && r > 5) return crustD;
    if (Math.abs(((r - across * 1.4) % 5 + 5) % 5) < 1.1 && across < 6.5 && r > 8) return crustD;
    if (Math.hypot(x + 9, y - 3) < 4) return crustL;
    return crust;
  }
  function wedge(a, b) {
    const pts = [[0, 0]];
    const n = Math.max(2, Math.ceil((b - a) / 0.35));
    for (let i = 0; i <= n; i++) { const p = a + (b - a) * i / n; pts.push([R * Math.cos(p), R * Math.sin(p)]); }
    S.vpr(3, 12.4, pts, crust, face);
  }
  function build(t, ph) {
    const out = 5 + (0.5 - 0.5 * Math.cos(ph + 2)) * 7;
    S.cyl(0, 0, 0, 3, 20, 23, plate);
    const a = 0.0, b = 0.9, m = (a + b) / 2;
    wedge(b, b + (TAU - 0.9) / 2); wedge(b + (TAU - 0.9) / 2, a + TAU);
    S.move(Math.cos(m) * out, Math.sin(m) * out, 0);
    wedge(a, b);
    S.xf(null);
    // 切れ目から顔を出す陶器の人形
    const fx = Math.cos(m) * (8 + out * 0.3), fy = Math.sin(m) * (8 + out * 0.3);
    S.cyl(fx, fy, 3, 11, 3.6, 2.2, blue);
    S.ell(fx, fy, 14, 3.2, 3.2, 3.2, skin);
    S.ell(fx, fy, 16.6, 3.2, 3.2, 1.8, china);
    S.dot([fx + 3, fy + 1, 14.5], ink, 1, 1, 6); S.dot([fx + 1, fy + 3, 14.5], ink, 1, 1, 6);
    if (t % 24 >= 8 && t % 24 < 18) S.spark([fx + 3, fy - 2, 21], t % 24 < 11 || t % 24 > 14 ? 2 : 4, hex("#fff29a"));
    // 紙の冠（奥寄りに置く）
    const cx = -4, cy = -4, cr = 10;
    S.cyl(cx, cy, 12.4, 19, cr, cr + 0.6, gold, (x, y, z) => {
      const r = Math.hypot(x - cx, y - cy);
      if (z > 18.8 && r < cr - 1.2) return ramp("#8c5410");
      return z < 14 ? ramp("#c8881c") : null || gold;
    });
    for (let i = 0; i < 8; i++) {
      const p = i * TAU / 8 + 0.4, x = cx + cr * Math.cos(p), y = cy + cr * Math.sin(p);
      S.cyl(x, y, 19, 24, 2.3, 0.3, gold);
      S.ell(x, y, 24.6, 1.2, 1.2, 1.2, ramp("#fff29a"));
      if (i % 2 === 0) S.dot([cx + (cr + 0.8) * Math.cos(p), cy + (cr + 0.8) * Math.sin(p), 16.4], i % 4 ? blue[2] : red[2], 2, 2, 3);
    }
    S.ell(cx + 7.4, cy + 7.4, 15.6, 1.8, 1.8, 2.2, red);
    if (t % 16 < 6) S.spark([cx - 6, cy + 2, 30], t % 16 < 3 ? 2 : 1, hex("#fff29a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return galette_des_rois_iso;
},
function(){
const snake_charmer_iso = (() => {
  // 笛の蛇使い　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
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
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 41, OY = 53, EDGE = 2;
  const skin = ramp("#e8a878"), turban = ramp("#d8302e"), shirt = ramp("#ff9c32"), pants = ramp("#f2e6c8"), beard = ramp("#eef4ff"), basket = ramp("#c88a3c"), basketD = ramp("#8a5424"), snake = ramp("#3fa844"), belly = ramp("#c8e860"), rug = ramp("#7250b4"), gold = ramp("#ffd23c"), wood = ramp("#7a3c22");
  const ink = hex("#241438"), note1 = hex("#c0266a"), note2 = hex("#2447a0"), tongue = hex("#ff4060");
  function weave(x, y, z) {
    if (z > 15) return basket;
    const a = Math.floor((Math.atan2(y - BY, x - BX) + 4) * 4.5);
    return (a + Math.floor(z / 3)) % 2 ? basket : basketD;
  }
  const BX = 13, BY = -9;
  function note(q, c) { S.px(q[0], q[1], c, 3, 3); S.px(q[0] + 2, q[1] - 6, c, 1, 7); S.px(q[0] + 3, q[1] - 6, c, 2, 2); }
  function build(t, ph) {
    const sw = Math.sin(ph), sw2 = Math.sin(ph * 2);
    S.box(-2, 1, 1, 17, 13.5, 1, rug, (x, y) => (Math.abs(x + 2) > 14.5 || Math.abs(y - 1) > 11 ? gold : null || rug));
    // 笛吹き（籠のほうを向いて座る）
    const cx = -8, cy = 4;
    S.ell(cx + 2, cy, 6, 10, 10, 4.6, pants);
    S.ell(cx + 10, cy + 6, 5, 3.6, 3.6, 2.8, skin);
    S.cyl(cx, cy, 7, 23, 8.4, 6, shirt, (x, y, z) => (z < 10 ? turban : null || shirt));
    S.ell(cx, cy, 30, 7.4, 7.4, 7.2, skin);
    S.ell(cx + 3.4, cy - 1, 26, 5, 5, 4, beard);
    S.ell(cx - 0.6, cy - 0.4, 36.5, 8.6, 8.6, 5.4, turban, (x, y, z) => (Math.abs((x + y * 0.4 + z * 1.2) % 5) < 1.2 ? ramp("#ff6a48") : null || turban));
    S.ell(cx + 4, cy + 3, 39.5, 2, 2, 2, gold);
    S.chain([[cx, cy, 41], [cx - 1, cy - 1, 46]], 1.6, 0.6, beard, null, 1);
    S.dot([cx + 6.6, cy - 3, 32], ink, 2, 2, 8); S.dot([cx + 7.2, cy + 2, 32], ink, 2, 2, 8);
    // 笛
    const fx = cx + 6, fy = cy - 1.5;
    S.chain([[fx, fy, 27], [fx + 9, fy - 6, 21]], 1.1, 1.1, wood, null, 0.8);
    S.ell(fx + 5, fy - 3.4, 23.8, 2.6, 2.6, 2.4, gold);
    S.ell(fx + 10.5, fy - 7, 20, 2.4, 2.4, 2.2, gold);
    for (const s of [-1, 1]) {
      S.chain([[cx + 1, cy + s * 6.4, 20], [cx + 6, cy + s * 6 - 1, 17], [fx + 4.5 + s * 1.5, fy - 3 - s, 22]], 2.8, 2, shirt, null, 1);
      S.ell(fx + 4.5 + s * 1.5, fy - 3 - s, 23, 2, 2, 2, skin);
    }
    // 籠
    S.cyl(BX, BY, 2, 17, 7.4, 9.6, basket, weave);
    S.cyl(BX, BY, 17, 18, 9.8, 9.8, basketD, (x, y) => (Math.hypot(x - BX, y - BY) < 8 ? ramp("#3a2028") : null || basket));
    // 蛇
    const pts = [[BX, BY, 17], [BX + 2 + sw * 3, BY - 2 - sw * 3, 23], [BX - sw * 3.5, BY + sw * 3.5, 30], [BX + sw * 3, BY - sw * 3, 36 + sw2]];
    S.chain(pts, 3.4, 3, [snake, snake, belly], null, 1.6);
    const h = [pts[3][0] - 1.5, pts[3][1] + 1.5, pts[3][2] + 2];
    S.ell(h[0], h[1], h[2], 4.8, 4.8, 3.8, snake);
    for (const [a, b] of [[4.4, 0.4], [0.4, 4.4]]) { S.dot([h[0] + a, h[1] + b, h[2] + 1], WHITE, 2, 2, 8); S.dot([h[0] + a, h[1] + b, h[2] + 0.6], ink, 1, 1, 10); }
    if (t % 12 < 5) S.line([h[0] + 3, h[1] + 3, h[2] - 1], [h[0] + 6, h[1] + 6, h[2] - 2], tongue, 1, 6);
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24) % 48) / 48;
      const q = S.proj(1 + Math.sin(u * 9) * 2, -9 - u * 6 * i, 32 + u * 18);
      note(q, i ? note2 : note1);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return snake_charmer_iso;
},
function(){
const dry_ice_fog_iso = (() => {
  // ドライアイスの白煙　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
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
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 40, OY = 55, EDGE = 3;
  const glass = ramp("#bfe4ff", 0.4), water = ramp("#3ea0e8"), surf = ramp("#9ee0ff"), ice = ramp("#eef4ff", 0.3), fog = ramp("#e2ecfa", 0.34), fog2 = ramp("#fbfdff", 0.3), fogD = ramp("#bccbe8", 0.34), rim = hex("#8893b6");
  function build(t, ph) {
    // 丸底の器（台座つき）
    S.cyl(0, 0, 0, 3.4, 11, 9, ramp("#8893b6"));
    const CZ = 19, R = 18;
    S.ell(0, 0, CZ, R, R, 17, glass, (x, y, z) => {
      if (x + y > 6 && Math.abs(Math.atan2(y, x) - 1.45) < 0.11 && z > 9 && z < 30) return flat("#ffffff");
      if (z > 26) return glass;
      if (z > 24.4) return surf;
      return water;
    });
    S.cyl(0, 0, 32, 37, 9, 9.6, glass);
    S.cyl(0, 0, 37, 39, 12, 12, glass, (x, y) => (Math.hypot(x, y) < 9 ? fog : null || glass));
    S.ring(0, 0, 39, 12, rim, 1, 0, TAU, 1.4);
    // 沈んだ白い塊と泡
    for (const [x, y, z, r] of [[10, 12, 9, 4.6], [14, 7, 8, 3.6], [7, 14, 13, 3]]) S.dot([x, y, z], ice[2], r * 2 | 0, r + 1 | 0, 8);
    S.dot([9, 11, 11], ice[4], 4, 2, 10);
    for (let i = 0; i < 8; i++) {
      const u = ((t * 2 + i * 11) % 48) / 48;
      const a = 0.3 + (i * 5 % 8) * 0.14, r = 17 - u * u * 3;
      const s = i % 3 ? 2 : 3;
      S.dot([r * Math.cos(a), r * Math.sin(a), 8 + u * 15], u > 0.8 ? fog2[4] : surf[3], s, s, 9);
    }
    // 縁の上の白煙
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7 + ph * 0.5 / 3.5, b = Math.sin(ph * 2 + i * 2);
      S.ell(6 * Math.cos(a), 6 * Math.sin(a), 40 + b * 1.5, 5.6 + b * 0.6, 5.6 + b * 0.6, 4.6, i % 2 ? fog : fog2);
    }
    S.ell(0, 0, 43 + Math.sin(ph * 2), 6.5, 6.5, 5.4, fog2);
    // 縁から流れ落ちる
    for (const [a0, off] of [[0.35, 0], [1.9, 0.4], [3.9, 0.65], [5.6, 0.2]]) {
      for (let k = 0; k < 4; k++) {
        const u = (t / 24 + off + k / 4) % 1;
        const r = 11 + Math.sin(Math.min(1, u * 1.5) * Math.PI / 2) * 8 + u * 2;
        const z = u < 0.75 ? 39 - Math.pow(u / 0.75, 1.5) * 35 : 4;
        const s = 2.2 + Math.sin(u * Math.PI) * 2.6;
        S.ell(r * Math.cos(a0 + u * 0.4), r * Math.sin(a0 + u * 0.4), z, s, s, s * 0.75, k % 2 ? fog : fogD);
      }
    }
    if (t % 16 < 6) S.spark([7, -7, 52], t % 16 < 3 ? 2 : 1, hex("#b4ecff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dry_ice_fog_iso;
},
function(){
const dental_braces_iso = (() => {
  // 歯の矯正ワイヤー　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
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
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 39, OY = 56, EDGE = 1.6;
  const gum = ramp("#e0508a"), gumD = ramp("#a8305e"), tooth = ramp("#fff6e2", 0.4), metal = ramp("#bcc8e4"), wire = hex("#5c6484");
  const bands = ["#e0303c", "#2f78d4", "#46b84a", "#ffc828", "#8a54c8", "#ff8a30", "#ff6aa8"].map(c => ramp(c));
  const DIR = 1.12; // 歯並びの正面の向き（手前左寄り）
  function arch(a) { // a=-1..1 の馬蹄形
    const th = a * 1.95, u = 16.5 * Math.sin(th), v = 14.5 * Math.cos(th) - 3;
    const c = Math.cos(DIR), s = Math.sin(DIR);
    return [v * c + u * s, v * s - u * c, Math.atan2(Math.sin(th) / 16.5, Math.cos(th) / 14.5)];
  }
  function jaw(z, up, t) {
    const gz = up ? z + 8 : z - 8;
    const path = [];
    for (let i = 0; i <= 12; i++) { const p = arch(i / 6 - 1); path.push([p[0] * 0.95, p[1] * 0.95, gz]); }
    S.chain(path, 4.4, 4.4, gum, null, 1.6);
    S.chain(path.map(p => [p[0] * 0.86, p[1] * 0.86, p[2] + (up ? 1 : -1)]), 4, 4, gumD, null, 2);
    const front = [];
    for (let i = 0; i < 8; i++) {
      const a = (i - 3.5) / 3.8, p = arch(a), na = DIR - p[2];
      S.xf(Rz(na), null, [p[0], p[1], z]);
      const w = i === 3 || i === 4 ? 3 : 2.5;
      S.box(0, 0, up ? 1 : -1, 2.6, w - 0.4, 4.6, tooth);
      S.ell(0.2, 0, up ? -3.4 : 3.4, 2.7, w - 0.4, 2, tooth);
      const n = i + (up ? 0 : 8);
      S.box(3, 0, 0, 0.9, 1.9, 2.1, bands[n % 7]);
      S.box(3.9, 0, 0, 0.6, 1.1, 1.2, metal);
      S.xf(null);
      const f = [p[0] + Math.cos(na) * 4.8, p[1] + Math.sin(na) * 4.8, z];
      front.push(f);
      if (Math.floor(t / 3) % 16 === n) S.spark([f[0] + 1, f[1] + 1, f[2] + 1], t % 3 === 1 ? 4 : 3, hex("#fff29a"));
    }
    for (let i = 0; i < 7; i++) S.line(front[i], front[i + 1], wire, 1, 1.5);
  }
  function build(t, ph) {
    const open = 1.5 - 1.5 * Math.cos(ph * 2);
    jaw(11 - open * 0.6, false, t);
    jaw(28 + open * 0.8, true, t);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dental_braces_iso;
},
function(){
const ram_curl_horns_iso = (() => {
  // 羊の巻き角　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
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
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  let OX = 40, OY = 50, EDGE = 2;
  const ivory = ramp("#e8cc96"), ivoryD = ramp("#b8854e"), brown = ramp("#8a5430"), hl = ramp("#fff0b8", 0.3), hl2 = ramp("#ffd548"), wool = ramp("#f4ead4", 0.4), skull = ramp("#c8a070");
  function horn(s, t) {
    const n = 58, head = (t % 24) / 24;
    for (let i = 0; i <= n; i++) {
      const k = i / n, a = 1.75 - k * 5.7;
      const rr = 14.5 * (1 - 0.6 * k);
      const x = s * (12.5 + rr * Math.cos(a) * 0.95 + k * 2);
      const y = -3 + k * 13;
      const z = 17 + rr * Math.sin(a);
      const r = 7.4 * (1 - k * 0.8);
      let m = Math.floor(i / 3) % 2 ? ivory : (k < 0.45 ? ivoryD : ivory);
      if (i % 6 === 0) m = brown;
      const d = Math.abs(k - head);
      if (d < 0.055 || d > 0.945) m = i % 6 === 0 ? hl2 : hl;
      S.ell(x, y, z, r, r, r, m);
    }
  }
  function build(t, ph) {
    // 頭の付け根
    S.ell(0, -4, 25, 8.6, 7.4, 7.4, skull);
    for (const [x, y, z, r] of [[0, -3, 31, 5], [-4.6, -2, 29.5, 3.8], [4.6, -3, 29.5, 3.8], [0, 1, 29, 3.6]]) S.ell(x, y, z, r, r, r * 0.8, wool);
    S.cyl(0, -4, 13, 22, 4.6, 7, skull);
    horn(-1, t);
    horn(1, t);
    const u = t % 24;
    if (u < 8) S.spark([-19, 4, 35], u < 2 || u > 5 ? 1 : 3, hex("#fff29a"));
    if (u >= 12 && u < 20) S.spark([24, -8, 28], u < 14 || u > 17 ? 1 : 3, hex("#fff29a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ram_curl_horns_iso;
},
function(){
const paper_sumo_iso = (() => {
  // 紙相撲　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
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
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  K = 0.92;
  let OX = 40, OY = 58, EDGE = 1.6;
  const boxR = ramp("#a8662e"), boxTop = ramp("#d09a58"), ringC = ramp("#f6e2a8"), red = ramp("#d02432"), redD = ramp("#8c1420"), blue = ramp("#2f78d4"), blueD = ramp("#1c3c8c"), face = ramp("#ffe0bc"), hair = ramp("#2e2038"), white = ramp("#fff6e6", 0.4);
  const ink = hex("#1c1024"), pink = hex("#ff7faa");
  function wrestler(x, z, side, mat, dk, jit) {
    const lean = side * 0.14 + jit * 0.05;
    S.xf(Ry(-lean), [x, 0, z]);
    // 折り紙の脚（左右に開いた三角）
    for (const s of [-1, 1]) {
      S.fpr(s * 5.4 - 2, s * 5.4 + 2, [[x - 5, z], [x + 5, z], [x + 1.6, z + 10], [x - 2.6, z + 10]], dk);
    }
    S.vpr(z + 8, z + 13, [[x - 4.4, -8], [x + 4.4, -8], [x + 4.4, 8], [x - 4.4, 8]], white);
    // 胴は山折りの紙
    S.fpr(-7.6, 7.6, [[x - 6, z + 13], [x + 6, z + 13], [x + 3.4, z + 24], [x - 3.4, z + 24]], mat, (lx, ly) => (Math.abs(ly) < 0.6 ? dk : null || mat));
    S.ell(x, 0, z + 29, 5.6, 5.8, 5.6, face);
    S.ell(x - side * 0.8, 0, z + 32.6, 5.6, 5.8, 3.2, hair);
    S.ell(x - side * 2, 0, z + 35.6, 3.6, 1.8, 1.8, hair);
    S.dot([x + side * 3.2, 5.2, z + 30], ink, 2, 2, 7);
    S.dot([x + side * 1.4, 5.8, z + 27], pink, 2, 1, 7);
    // 組み合う腕
    for (const y of [-7.4, 7.4]) S.chain([[x, y, z + 21], [x + side * 7, y * 0.8, z + 18], [x + side * 12, y * 0.45, z + 17]], 2.6, 2, mat, null, 1.2);
    S.xf(null);
  }
  function build(t, ph) {
    const jit = t % 4 < 2 ? 1 : 0;
    const push = Math.sin(ph) * 2.6;
    const by = t % 8 < 2 ? 0.8 : 0;
    S.box(0, 0, 5 - by, 20, 13, 5, boxR, (x, y, z) => (z > 9 - by ? boxTop : Math.abs(z - 5 + by) < 1 ? ramp("#7a4420") : null || boxR));
    S.cyl(0, 0, 10 - by, 10.8 - by, 13.5, 13.5, boxTop, (x, y) => { const r = Math.hypot(x, y); return r > 10.6 ? ringC : (Math.abs(Math.abs(x) - 4) < 0.8 && Math.abs(y) < 4 ? white : boxTop); });
    const z = 11 - by;
    wrestler(-9.5 + push, z + jit * 0.7, 1, red, redD, jit);
    wrestler(9.5 + push, z + (1 - jit) * 0.7, -1, blue, blueD, -jit);
    if (t % 16 >= 8 && t % 16 < 13) S.spark([push, 2, 42], t % 16 < 10 ? 2 : 4, hex("#ffd548"));
    if (t % 8 < 3) for (const [x, y] of [[-21, 12], [-15, 16], [21, -12], [22, 6]]) S.dot([x, y, 7], hex("#ffd548"), 1, 3, 30);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return paper_sumo_iso;
},
function(){
const sensor_trash_bin_iso = (() => {
  // 自動開閉ゴミ箱　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.55), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null, isBack = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.back = isBack;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function sx(p) { return Math.round(OX + K * (p[0] - p[1])); }
  function sy(p) { return Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2])); }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function prism(pts, a0, a1, axis) { // 凸多角形（反時計回り）を押し出した立体
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (axis === 2) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (axis === 2) pl.push(0, 0, 1, a1, 0, 0, -1, -a0); else pl.push(0, 1, 0, a1, 0, -1, 0, -a0);
    const v = [];
    for (const p of pts) for (const q of [a0, a1]) v.push(axis === 2 ? [p[0], p[1], q] : [p[0], q, p[1]]);
    return [pl, v];
  }

  const S = {
    // world = M * (local - pivot) + pivot + T
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    move(x, y, z) { S.xf(I3, null, [x, y, z]); },
    back(on) { isBack = on; }, // 背景扱い：後から置く物が必ず手前になる
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const [pl, v] = prism(pts, z0, z1, 2), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    fpr(y0, y1, pts, mat, pat) { const [pl, v] = prism(pts, y0, y1, 1), [c, r] = bounds(v); add(0, { pl, c, r, mat, pat }); },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); }, // 面 [nx,ny,nz,d] の列
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, c, w = 1, bias = 1) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), c, w, bias]); }, // 奥行き判定つきの線
    dot(p, c, w = 1, h = 1, bias = 2) { const q = world(p[0], p[1], p[2]); lines.push([q, q, c, w, bias, h]); },
    ring(cx, cy, z, r, c, w = 1, a0 = 0, a1 = TAU, bias = 1) {
      const n = Math.max(8, Math.round(r * (a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
        S.line([cx + r * Math.cos(p), cy + r * Math.sin(p), z], [cx + r * Math.cos(q), cy + r * Math.sin(q), z], c, w, bias);
      }
    },
    proj(x, y, z) { const p = world(x, y, z); return [sx(p), sy(p)]; },
    px(x, y, c, w = 1, h = 1) { overs.push([Math.round(x), Math.round(y), c, w, h]); }, // 最前面の点
    spark(p, r, c = WHITE) {
      const q = S.proj(p[0], p[1], p[2]);
      if (r > 0) { S.px(q[0] - r, q[1], c, r * 2 + 1, 1); S.px(q[0], q[1] - r, c, 1, r * 2 + 1); S.px(q[0], q[1], WHITE); }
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
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = sa > za ? sa : za;
      // A<0（急な円すい）は内側が2つの解の外になる
      if (A < 0 ? (zb >= sb || zb <= sa) : sb >= zb) {
        if (zb < (A < 0 ? za : lo)) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A < 0 ? sa : sb;
        if (s < (A < 0 ? za : lo)) return false;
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

  function plot(x, y, d, c, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; lin[i] = c; oid[i] = id;
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null; isBack = false;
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
          const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs - (p.back ? 10000 : 0);
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (r === null) continue; if (!r) r = p.mat; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, c, w, bias, h] of lines) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(sx(b) - sx(a)), Math.abs(sy(b) - sy(a)))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        const x = sx(q), y = sy(q), d = q[0] + q[1] + q[2] + bias;
        for (let m = 0; m < w; m++) for (let l = 0; l < (h || w); l++) plot(x + m, y + l, d, c, -1);
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        px[i] = o > 0 && ((col[i - 1] && oid[i - 1] !== o && oid[i - 1] > 0 && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && oid[i + 1] > 0 && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && oid[i - size] > 0 && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && oid[i + size] > 0 && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const [x, y, c, w, h] of overs) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 1 && j >= 1 && i < size - 1 && j < size - 1) px[j * size + i] = c;
    }
    ctx.putImageData(img, 0, 0);
  }

  let K = 1; // 画面への拡大率
  K = 0.97;
  let OX = 41, OY = 65, EDGE = 2.5;
  const steel = ramp("#aab6d4"), steelD = ramp("#5c6484"), steelL = ramp("#dfe8fb", 0.4), dk = ramp("#2e2a4c"), blue = ramp("#55b4f0", 0.3), glow = flat("#b4ecff"), glove = ramp("#7250b4");
  function build(t, ph) {
    const open = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 32) / 8 : 0;
    const hand = t < 10 ? t / 10 : t < 30 ? 1 : t < 42 ? 1 - (t - 30) / 12 : 0;
    S.box(0, 0, 2, 11.6, 11.6, 2, steelD);
    S.box(0, 0, 20, 11, 11, 16, steel, (x, y, z) => {
      if (Math.abs(x + 7) < 1.1 && y > 10) return steelL;
      if (Math.abs(z - 8) < 0.7) return steelD;
      return steel;
    });
    S.box(0, 0, 37.2, 11.4, 11.4, 1.4, steelD, (x, y, z) => (z > 38 && Math.abs(x) < 9 && Math.abs(y) < 9 ? dk : null || steelD));
    // 感知窓
    S.box(1, 11.2, 27, 6.4, 0.8, 6, dk);
    const lit = open > 0 || hand > 0.7;
    S.ell(1, 12.2, 27, 3.6, 1, 3.6, lit ? blue : steelD);
    S.dot([0, 13.4, 28], lit ? WHITE : steel[4], 2, 2, 5);
    if (open > 0.3) {
      S.ring(0, 0, 38.8, 7, t % 4 < 2 ? glow[0] : blue[2], 1, 0, TAU, 2);
      for (let k = 0; k < 3; k++) S.dot([-5 + k * 5, 3 - k * 3, 40 + ((t + k * 5) % 10)], glow[0], 1, 2, 30);
    }
    // 奥の蝶番で開くふた
    S.xf(Rx(open * 0.65), [0, -11, 38.6]);
    S.box(0, 0, 41, 11.6, 11.6, 2.4, steelL, (x, y, z) => (z > 43 && Math.abs(x) < 7 && Math.abs(y) < 2 ? steelD : null || steelL));
    S.xf(null);
    if (hand > 0.05) {
      const d = (1 - hand) * 5, x = -1 - d, y = 19 + d, z = 45 + d * 0.3;
      S.ell(x, y, z, 5.4, 4.4, 2.6, glove);
      for (let i = 0; i < 4; i++) S.chain([[x + 2 + i * 0.4, y - 4 + i * 2.6, z], [x + 9, y - 6 + i * 2.8, z - 1]], 1.4, 1.1, glove, null, 0.9);
      S.chain([[x - 2, y + 1, z], [x - 4, y + 2, z + 1]], 3, 3.2, dk, null, 1);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sensor_trash_bin_iso;
}
]);
