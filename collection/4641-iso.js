window.pixelBatch("4641-iso",[
function(){
const vietnamese_coffee_iso = (() => {
  // ベトナム練乳コーヒー　12fps・48コマ（2:1アイソメトリック立体）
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
  let OX = 40, OY = 61, EDGE = 2.2;
  const milk = ramp("#fbf0d8", 0.36), mid = ramp("#d8964c"), brown = ramp("#8a4a24"), coffee = ramp("#4a2418"), glassC = ramp("#d4e8fb", 0.32), steel = ramp("#aab6d4"), steelL = ramp("#e4edff", 0.4), saucer = ramp("#8893b6");
  const R = 14;
  function build(t, ph) {
    S.cyl(0, 0, 0, 2.4, 17, 19, steelL);
    S.back(true);
    S.cyl(0, 0, 2.4, 28, R, R + 1, glassC);
    S.back(false);
    // 練乳と珈琲の層（境目がゆらぐ）
    S.cyl(0, 0, 3.4, 20, R - 0.8, R - 0.2, coffee, (x, y, z) => {
      const w = Math.sin(x * 0.42 + ph * 2) * 1.6 + Math.sin(y * 0.55 - ph) * 1.2;
      if (z > 19) return Math.hypot(x - 3, y - 2) < 3 + (t % 12) / 3 && Math.hypot(x - 3, y - 2) > 1.5 + (t % 12) / 3 ? mid : coffee;
      if (z < 9 + w) return milk;
      if (z < 11.6 + w) return mid;
      if (z < 14 + w * 1.4) return brown;
      return coffee;
    });
    // 落ちる滴
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 4) % 12) / 12;
      const z = 29 - u * u * 9;
      S.dot([5 + (i - 1) * 0.4, 7, z], coffee[2], 2, 3, 40);
      S.dot([5 + (i - 1) * 0.4, 7, z + 1], mid[2], 1, 1, 41);
    }
    // ガラスの光と縁
    for (const [a, w] of [[2.15, 2], [0.35, 1]]) S.line([(R + 0.4) * Math.cos(a), (R + 0.4) * Math.sin(a), 6], [(R + 1) * Math.cos(a), (R + 1) * Math.sin(a), 26], WHITE, w, 6);
    S.ring(0, 0, 28, R + 1, hex("#8893b6"), 1, 0, TAU, 1);
    S.ring(0, 0, 3, R, hex("#eef4ff"), 1, -0.6, 2.2, 3);
    // 銀の抽出器
    S.cyl(0, 0, 28.4, 30.6, 16.5, 16.5, steel);
    S.cyl(0, 0, 30.6, 40, 10.5, 11, steel, (x, y, z) => (z > 38 || z < 32 ? steelL : null || steel));
    S.cyl(0, 0, 40, 42, 13, 12.4, steelL);
    S.cyl(0, 0, 42, 44.4, 9, 5.4, steel);
    S.ell(0, 0, 46.2, 3.6, 3.6, 2.8, steelL);
    for (let i = -1; i <= 1; i++) S.dot([9 + i * 2.4, 9 - i * 2.4, 34], coffee[2], 1, 1, 7);
    if (t % 24 < 6) S.spark([-4, 8, 43], t % 24 < 3 ? 2 : 3, hex("#b4ecff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return vietnamese_coffee_iso;
},
function(){
const tsurushi_bina_iso = (() => {
  // つるし雛　12fps・48コマ（2:1アイソメトリック立体）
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
  let OX = 40, OY = 24, EDGE = 2.5;
  const red = ramp("#d02432"), gold = ramp("#ffc838"), peach = ramp("#ff86ad"), peachL = ramp("#ffc4d6", 0.45), leaf = ramp("#3fa844"), white = ramp("#fff6f0", 0.4), blue = ramp("#2f78d4"), purple = ramp("#8a54c8");
  const thread = hex("#c02838"), ink = hex("#24102c"), eye = hex("#d0202c");
  function momo(x, y, z) {
    S.ell(x, y, z, 4.8, 4.8, 4.4, peach, (lx, ly, lz) => (lz > z + 2 ? peachL : null || peach));
    S.cyl(x, y, z + 3.4, z + 6.4, 2.6, 0.3, peach);
    S.ell(x + 3, y + 1, z - 3.4, 3.4, 2, 1.4, leaf); S.ell(x + 1, y + 3, z - 3.4, 2, 3.4, 1.4, leaf);
  }
  function usagi(x, y, z) {
    S.ell(x, y, z - 1, 4, 4, 3.6, white);
    S.ell(x + 0.6, y + 0.6, z + 3, 3.4, 3.4, 3, white);
    for (const s of [-1, 1]) S.chain([[x + s * 1.6, y - s * 1.6, z + 5], [x + s * 3, y - s * 3, z + 10]], 1.5, 1.2, white, null, 0.8);
    S.dot([x + 4, y + 1.4, z + 3.6], eye, 1, 2, 6); S.dot([x + 1.4, y + 4, z + 3.6], eye, 1, 2, 6);
  }
  function temari(x, y, z, spin) {
    const c = [blue, gold, red, leaf];
    S.ell(x, y, z, 4.6, 4.6, 4.6, red, (lx, ly, lz) => {
      if (Math.abs(lz - z) < 0.8) return white;
      const k = Math.floor((Math.atan2(ly - y, lx - x) + spin + TAU * 2) / (TAU / 8));
      return lz > z ? c[k % 4] : c[(k + 2) % 4];
    });
  }
  function build(t, ph) {
    S.line([0, 0, 17], [0, 0, 6], thread, 1, 1);
    S.ell(0, 0, 18, 2.6, 2.6, 2.6, gold);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.5; S.line([0, 0, 16], [17 * Math.cos(a), 17 * Math.sin(a), 6], thread, 1, 0); }
    for (let i = 0; i < 40; i++) { const a = i * TAU / 40; S.ell(17 * Math.cos(a), 17 * Math.sin(a), 6, 2.2, 2.2, 2, i % 5 === 0 ? gold : red); }
    const items = [[momo, usagi, temari], [temari, momo, usagi], [usagi, temari, momo], [momo, usagi, temari], [usagi, momo, temari]];
    const angles = [-0.75, 0.3, 1.45, 2.45, 3.95];
    for (let i = 0; i < 5; i++) {
      const a = angles[i], x0 = 17 * Math.cos(a), y0 = 17 * Math.sin(a);
      const sway = Math.sin(ph - i * 1.3) * 2;
      let prev = [x0, y0, 4];
      for (let k = 0; k < 3; k++) {
        const s = sway * (k + 1) / 3, z = -5 - k * 10.5 - (i % 2) * 2;
        const p = [x0 + s, y0 - s, z];
        S.line(prev, p, thread, 1, 0);
        items[i][k](p[0], p[1], p[2], ph + i);
        prev = p;
      }
      const tail = [prev[0] + sway * 0.3, prev[1] - sway * 0.3, prev[2] - 7];
      S.line(prev, tail, thread, 1, 1);
      S.dot([tail[0], tail[1], tail[2]], gold[2], 2, 2, 3);
      S.dot([tail[0], tail[1], tail[2] - 1], red[2], 3, 2, 3);
    }
    if (t % 16 < 5) S.spark([14, -14, 16], t % 16 < 2 ? 1 : 3, hex("#ffd548"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tsurushi_bina_iso;
},
function(){
const climbing_chalk_bag_iso = (() => {
  // クライミングのチョーク袋　12fps・48コマ（2:1アイソメトリック立体）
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
  let OX = 38, OY = 62, EDGE = 2.2;
  const orange = ramp("#f08018"), orangeD = ramp("#b4491a"), fur = ramp("#fff6e2", 0.38), chalk = ramp("#f4f6ff", 0.3), strap = ramp("#3b3f5c"), buckle = ramp("#aab6d4"), skin = ramp("#eeae84"), cuff = ramp("#2447a0");
  const R = 16;
  function build(t, ph) {
    const u = t % 24;
    const dip = u < 8 ? u / 8 : u < 13 ? 1 : u < 19 ? 1 - (u - 13) / 6 : 0;
    const sway = Math.sin(ph * 2) * 1.2;
    // 腰ベルトと吊りひも
    S.box(-1, -17, 30, 19, 2, 3.4, strap, (x, y, z) => (Math.floor(x + 40) % 5 === 0 && Math.abs(z - 30) < 1 ? buckle : null || strap));
    S.box(-15, -15, 30, 4.6, 2, 5, buckle, (x, y, z) => (Math.abs(x + 15) < 2.4 && Math.abs(z - 30) < 2.6 ? strap : null || buckle));
    for (const x of [-9, 9]) S.chain([[x, -16, 30], [x + sway * 0.5, -12, 27]], 2, 2, strap, null, 1);
    // 袋
    S.ell(0, 0, 7, R - 2, R - 2, 7, orange, (x, y, z) => (z < 5 ? orangeD : null || orange));
    S.cyl(0, 0, 6, 26, R - 2, R, orange, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (Math.abs(z - 9) < 1) return orangeD;
      if (Math.abs(a - 1.15) < 0.3 && z > 13 && z < 19) return Math.abs(a - 1.15) + Math.abs(z - 16) / 10 < 0.22 ? fur : strap;
      if (Math.abs((a * 8 + 40) % 6.28 - 3) < 0.35) return orangeD;
      return orange;
    });
    S.cyl(0, 0, 26, 28, R - 1, R - 1, fur, (x, y) => (Math.hypot(x, y) < R - 4 ? chalk : null || fur));
    for (let i = 0; i < 26; i++) { const a = i * TAU / 26; S.ell((R - 0.6) * Math.cos(a), (R - 0.6) * Math.sin(a), 27.4 + (i % 2), 3, 3, 2.6, fur); }
    S.ell(-2, 1, 27, 9, 9, 3, chalk);
    // 手を差し入れて粉をまぶす
    const hx = 3 - sway, hy = 2, hz = 45 - dip * 13;
    for (let i = 0; i < 3; i++) S.chain([[hx - 3 + i * 3, hy + 3 - i * 3, hz], [hx - 4 + i * 3, hy + 2 - i * 3, hz - 9]], 1.9, 1.6, skin, null, 0.9);
    S.ell(hx, hy, hz + 2, 4.8, 4.8, 4.4, skin);
    S.chain([[hx + 1, hy - 1, hz + 3], [hx + 8, hy - 8, hz + 8]], 3, 3.2, skin, null, 1);
    S.chain([[hx + 9, hy - 9, hz + 9], [hx + 12, hy - 12, hz + 11]], 3.8, 3.8, cuff, null, 1);
    if (u >= 7 && u < 22) {
      const k = (u - 7) / 15;
      for (let i = 0; i < 9; i++) {
        const a = i * TAU / 9 + 0.2, r = 9 + k * 10;
        const s = Math.max(0.8, 3.4 * (1 - k));
        S.ell(r * Math.cos(a), r * Math.sin(a), 31 + Math.sin(k * Math.PI) * 7 + (i % 3) * 2, s, s, s, chalk);
      }
    }
    for (let i = 0; i < 6; i++) S.dot([-15 + i * 6, 17 - i * 5, 4 + (i * 7 + t / 4) % 9], hex("#bcc8e4"), 1, 1, 10);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return climbing_chalk_bag_iso;
},
function(){
const neon_tetra_iso = (() => {
  // ネオンテトラの群れ　12fps・48コマ（2:1アイソメトリック立体）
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
  let OX = 40, OY = 41, EDGE = 2.5;
  const back = ramp("#3c6a88"), silver = ramp("#e4eefc", 0.36), red = ramp("#e8303c"), fin = ramp("#a9d8f4", 0.36), neon = flat("#2ee6ff"), neonL = flat("#d8ffff"), neonD = flat("#2f86e8");
  const ink = hex("#140c20");
  function fish(x, y, z, dir, k, t, idx) {
    // dir: 進む向き（0で+x）
    S.xf(Rz(dir), null, [x, y, z]);
    const wig = Math.sin(t * TAU / 8 + idx * 2) * 1.8 * k;
    const glow = ((t * 2 + idx * 9) % 32) - 14;
    S.ell(0, 0, 0, 10 * k, 3.8 * k, 5 * k, silver, (lx, ly, lz) => {
      if (lz > 2.4 * k) return back;
      if (lz > 0.2 * k) return lx < -7 * k ? neonD : Math.abs(lx - glow) < 2 ? neonL : neon;
      if (lx < 1.5 * k) return red;
      return silver;
    });
    S.fpr(-0.7, 0.7, [[-14.5 * k, -5 * k], [-8 * k, -1], [-8 * k, 1]], fin);
    S.xf(Rz(dir + wig * 0.08), null, [x, y, z]);
    S.fpr(-0.7, 0.7, [[-14.5 * k, -5 * k], [-8 * k, -1], [-8 * k, 1]], red);
    S.fpr(-0.7, 0.7, [[-8 * k, -1], [-8 * k, 1], [-14.5 * k, 5 * k]], fin);
    S.xf(Rz(dir), null, [x, y, z]);
    S.fpr(-0.7, 0.7, [[-3 * k, 4 * k], [3 * k, 4.4 * k], [-3 * k, 8 * k]], fin);
    for (const s of [-1, 1]) {
      S.dot([6.4 * k, s * 3 * k, 1.2], WHITE, 3, 3, 5);
      S.dot([7 * k, s * 3.2 * k, 0.8], ink, 2, 2, 7);
    }
    S.xf(null);
  }
  function build(t, ph) {
    // 群れ全体が一拍ずつ遅れて向きを翻す
    const homes = [[-12, -10, 12], [5, -9, 2], [-7, 9, 0], [13, 7, 11], [6, 16, -9]];
    for (let i = 0; i < 5; i++) {
      const u = (t - i * 2 + 48) % 48;
      const turn = u < 20 ? 0 : u < 26 ? (u - 20) / 6 : u < 42 ? 1 : 1 - (u - 42) / 6;
      const e = turn * turn * (3 - 2 * turn);
      const h = homes[i], drift = Math.sin(ph - i * 0.7) * 2.6;
      fish(h[0] + drift, h[1], h[2] + Math.sin(ph * 2 + i * 1.7) * 1.4, e * Math.PI / 2, i === 4 ? 0.82 : 0.94, t, i);
    }
    for (let i = 0; i < 5; i++) {
      const u = ((t + i * 12) % 48) / 48;
      const x = [20, -18, -2, 18, -22][i], y = [-10, 6, -22, 14, -6][i];
      S.dot([x, y, -12 + u * 30], hex("#55b4f0"), 2, 2, 1);
      S.dot([x, y, -11 + u * 30], WHITE, 1, 1, 2);
    }
    if (t % 12 < 5) {
      const s = [[-12, -12, 22], [6, -10, 9], [14, 7, 20], [-6, 9, 6]][Math.floor(t / 12) % 4];
      S.spark(s, t % 12 < 2 ? 1 : 2, hex("#b4ecff"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return neon_tetra_iso;
},
function(){
const kyosoku_iso = (() => {
  // 脇息　12fps・48コマ（2:1アイソメトリック立体）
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
  let OX = 40, OY = 55, EDGE = 1.8;
  K = 0.87;
  const red = ramp("#cc2434"), redD = ramp("#8c1424"), gold = ramp("#ffc838"), lac = ramp("#35284a"), green = ramp("#2f9a50"), blue = ramp("#2f78d4"), teal = ramp("#1f6a6a"), orange = ramp("#ff8a30");
  const sparkleC = hex("#fff29a");
  function cloth(x, y, z) {
    if (Math.abs(x) > 10.4 || z < 26.6) return gold;
    const u = x + (z < 36 ? 0 : 0), v = z > 37.5 ? y + 40 : z;
    const a = ((u + v) % 7 + 7) % 7, b = ((u - v) % 7 + 7) % 7;
    if (a < 1.1 || b < 1.1) return gold;
    if (Math.hypot(u, v - (z > 37.5 ? 40 : 33)) < 3.4) return Math.hypot(u, v - (z > 37.5 ? 40 : 33)) < 1.5 ? gold : red;
    return (Math.floor((u + v + 70) / 7) + Math.floor((u - v + 70) / 7)) % 2 ? green : blue;
  }
  function makie(x, y, z) {
    if (z > 36.6) return Math.abs(y) > 5.4 || Math.abs(x) > 23 ? gold : lac;
    if (Math.abs(z - 33) < 0.6 || (Math.abs(x) > 12 && Math.hypot((Math.abs(x) - 18.5), z - 35) < 2.6 && Math.hypot((Math.abs(x) - 18.5), z - 35) > 1.1)) return gold;
    return lac;
  }
  function tassel(x, y, z, sway) {
    S.line([x, y, z], [x + sway * 0.4, y, z - 5], gold[2], 1, 2);
    S.ell(x + sway * 0.5, y, z - 6, 2, 2, 2, gold);
    S.cyl(x + sway, y, z - 15, z - 7, 3.2, 1.2, red);
    S.cyl(x + sway * 1.15, y, z - 17, z - 15, 2.6, 3.2, redD);
  }
  function build(t, ph) {
    // 赤い座面
    S.box(0, 0, 3, 24, 14, 3, red, (x, y, z) => {
      if (z < 2) return gold;
      if (z > 5.5 && (Math.abs(x) > 21 || Math.abs(y) > 11)) return gold;
      if (z > 5.5 && (Math.floor(x + 50) % 6 === 0 && Math.floor(y + 50) % 6 === 0)) return gold;
      return red;
    });
    // 脚と台
    for (const s of [-1, 1]) {
      S.box(s * 17, 0, 8, 3.6, 8, 2, lac);
      S.box(s * 17, 0, 19, 2.6, 3.4, 12, lac, (x, y, z) => (Math.abs(z - 13) < 0.9 || Math.abs(z - 27) < 0.9 ? gold : null || lac));
    }
    S.box(0, 0, 13, 16, 1.6, 1.8, lac, (x, y, z) => (z > 12.6 && z < 13.6 ? gold : null || lac));
    S.box(0, 0, 34.6, 25, 7, 3.4, lac, makie);
    S.ell(-25, 0, 35, 2.4, 7.4, 4, gold); S.ell(25, 0, 35, 2.4, 7.4, 4, gold);
    // 掛けた錦
    S.box(0, 0, 38.8, 11.5, 8, 1, gold, cloth);
    S.box(0, 7.9, 31.6, 11.5, 0.8, 7.6, gold, cloth);
    for (let i = -5; i <= 5; i++) S.dot([i * 2.1, 9, 23], i % 2 ? gold[2] : gold[1], 1, 3, 2);
    const sw = Math.sin(ph * 2) * 2;
    tassel(-21, 9.5, 34, sw);
    tassel(21, 9.5, 34, Math.sin(ph * 2 - 1) * 2);
    const spots = [[-19, 8, 37], [3, 9, 35], [19, 8, 34], [-4, -3, 41]];
    const k = Math.floor(t / 12) % 4;
    if (t % 12 < 7) S.spark(spots[k], t % 12 < 2 || t % 12 > 4 ? 2 : 4, sparkleC);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kyosoku_iso;
},
function(){
const deer_crossing_sign_iso = (() => {
  // 動物注意の標識　12fps・48コマ（2:1アイソメトリック立体）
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
  let OX = 40, OY = 67, EDGE = 2;
  const yellow = ramp("#ffc820", 0.3), yellowL = ramp("#ffe040", 0.22), black = flat("#1c1024"), edge = ramp("#e8a010"), steel = ramp("#aab6d4"), steelD = ramp("#6c7494"), white = flat("#fff8c8");
  const R = 25, CZ = 37;
  const DEER = [ // 跳ねる鹿（右向き）の骨組み：[x1, z1, x2, z2, 太さ]
    [-7, 0, 4, 2, 4], [3, 2, 7, 9, 2.4], [7, 9.5, 11, 8, 2], [-7, 0, -10, 2, 1.8],
    [6, 11, 1, 15, 1], [3, 13.4, 4, 18, 0.9], [8, 11, 10, 17, 1], [9, 14, 13, 16, 0.9],
    [3, -1, 9, -3, 1.2], [9, -3, 9, -8, 1], [1, -1, 5, -6, 1.1], [5, -6, 4, -9, 0.9],
    [-7, -1, -11, -6, 1.5], [-11, -6, -15, -7, 1], [-4, -2, -6, -7, 1.3], [-6, -7, -10, -11, 1]
  ];
  function deer(x, z) {
    for (const [ax, az, bx, bz, w] of DEER) {
      const dx = bx - ax, dz = bz - az;
      const k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      if (Math.hypot(ax + k * dx - x, az + k * dz - z) < w) return true;
    }
    return false;
  }
  function build(t, ph) {
    const u = t % 24;
    const hop = u < 12 ? Math.sin(u / 12 * Math.PI) * 3 : 0;
    const face = (x, y, z) => {
      const dz = z - CZ, d = Math.abs(x) + Math.abs(dz);
      if (y < 1.9) return steelD;
      if (d > R - 2) return edge;
      if (d > R - 4) return black;
      if (deer(x * 1.02 + 0.5, dz - hop + 1)) return black;
      return x - dz < -8 ? yellowL : yellow;
    };
    S.box(0, -1, 1.6, 9, 7, 1.6, steelD);
    S.cyl(0, -1.6, 3, CZ - 8, 3.2, 3.2, steel);
    S.fpr(-2, 2, [[-R, CZ], [0, CZ - R], [R, CZ], [0, CZ + R]], edge, face);
    // 縁の反射材が順に光る
    const c = [[-R + 3, CZ], [0, CZ + R - 3], [R - 3, CZ], [0, CZ - R + 3]];
    for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) {
      const a = c[k], b = c[(k + 1) % 4], f = j / 4;
      const on = (k * 4 + j - Math.floor(t / 2) + 48) % 8 < 2;
      S.dot([a[0] + (b[0] - a[0]) * f, 2.2, a[1] + (b[1] - a[1]) * f], on ? WHITE : hex("#c07e1c"), on ? 2 : 1, on ? 2 : 1, 4);
    }
    if (t % 16 < 6) S.spark([-18, 3, CZ + 9], t % 16 < 3 ? 2 : 3, hex("#fff29a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return deer_crossing_sign_iso;
},
function(){
const night_market_lanterns_iso = (() => {
  // 夜市の提灯通り　12fps・48コマ（2:1アイソメトリック立体）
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
  let OX = 41, OY = 48, EDGE = 2;
  K = 0.86;
  const road = ramp("#a86a48"), roadL = ramp("#c88a58"), stone = ramp("#4a3a68"), wood = ramp("#7a3c22"), red = ramp("#d02432"), white = ramp("#f4ead4", 0.4), blue = ramp("#2f60c4"), yellow = ramp("#ffc838"), lan = ramp("#ff4a2a", 0.4), lanG = ramp("#ffb030", 0.3), green = ramp("#3fa844"), skin = ramp("#ffd2a8"), dk = ramp("#2a1c4e");
  function stall(x, y, roofA, roofB, i, t) {
    S.box(x, y, 7, 4, 5.4, 3, wood, (lx, ly, lz) => (lz > 9 ? roadL : Math.floor(ly + 40) % 4 === 0 ? ramp("#54241a") : null || wood));
    S.box(x - 3, y, 13, 1, 5.4, 8, flat("#ffc85a"));
    for (let k = -1; k <= 1; k++) S.ell(x + 2, y + k * 3, 11, 1.4, 1.4, 1.4, [red, green, yellow][(k + i + 3) % 3]);
    S.ell(x - 1, y + 1, 13, 2, 2, 2.4, skin);
    for (const s of [-1, 1]) S.box(x + 3.6, y + s * 5.4, 13, 0.6, 0.6, 9, wood);
    // 傾いた屋根（通り側へ下がる縞の布）
    S.xf(Ry(0.34), null, [x + 0.6, y, 22]);
    S.box(0, 0, 0, 6.6, 6.2, 1.2, roofA, (lx, ly) => (Math.floor((ly + 40) / 2.6) % 2 ? roofB : null || roofA));
    S.xf(null);
  }
  function lantern(x, y, z, r, mat) {
    S.cyl(x, y, z + r, z + r + 1.6, r * 0.6, r * 0.6, dk);
    S.ell(x, y, z, r, r, r * 1.05, mat, (lx, ly, lz) => (Math.abs(lz - z) < 0.5 ? yellow : null || mat));
    S.cyl(x, y, z - r - 1.4, z - r, r * 0.55, r * 0.55, dk);
    S.dot([x, y, z - r - 3], yellow[2], 1, 2, 3);
    S.dot([x + r * 0.3, y + r, z + 1], lanG[4], 1, 2, 3);
  }
  function build(t, ph) {
    // 通り（奥は右上へ続く）
    S.box(0, 0, -2, 17, 22, 2, stone, (x, y, z) => {
      if (z < -0.2) return stone;
      if (Math.abs(x - 2) < 9) return (Math.floor((y + 40) / 4) + Math.floor((x + 40) / 4.5)) % 2 ? road : roadL;
      return stone;
    });
    S.box(-16, 0, 17, 1, 22, 17, stone, (x, y, z) => (Math.floor(z + (Math.floor((y + 40) / 6) % 2) * 2) % 5 === 0 || Math.floor(y + 40) % 6 === 0 ? dk : z > 31 ? wood : null || stone));
    const roofs = [[red, white], [blue, white], [green, white]];
    for (let i = 0; i < 3; i++) stall(-10, -13 + i * 13, roofs[i][0], roofs[i][1], i, t);
    // 右手の屋台
    for (let i = 0; i < 2; i++) {
      const y = -12 + i * 19;
      S.box(14, y, 4, 3, 5, 4, wood, (lx, ly, lz) => (lz > 7 ? roadL : null || wood));
      for (let k = -1; k <= 1; k++) S.ell(13.6, y + k * 3, 9, 1.4, 1.4, 1.6, [yellow, red, green][k + 1]);
    }
    // 提灯の列（手前ほど大きい）
    for (let row = 0; row < 3; row++) {
      const y = -15 + row * 13;
      const z = 31 - row * 0.5;
      S.line([-15, y, z + 4], [2, y, z + 1], wood[1], 1, 0);
      S.line([2, y, z + 1], [16, y, z + 4], wood[1], 1, 0);
      S.line([16, y, 4], [16, y, z + 4], wood[2], 1, 0);
      for (let k = 0; k < 3; k++) {
        const x = -6 + k * 9, sw = Math.sin(ph * 2 - row * 1.4 - k * 0.8) * 1.2;
        const lit = (t + row * 7 + k * 5) % 24 < 12;
        lantern(x + sw, y, z - 3 + (k === 1 ? -1 : 0), 2.5 + row * 0.4, lit ? lan : red);
      }
    }
    // 湯気と光の粒
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 48) / 48;
      S.dot([-6 + Math.sin(u * 8 + i) * 2, -14 + (i % 3) * 13, 13 + u * 16], u < 0.5 ? WHITE : hex("#bcc8e4"), u < 0.6 ? 2 : 1, u < 0.6 ? 2 : 1, 12);
    }
    for (let i = 0; i < 5; i++) if ((t + i * 10) % 24 < 8) S.spark([[-12, -20, 37], [4, -12, 40], [14, 2, 30], [-8, 14, 40], [12, 18, 26]][i], 1, hex("#fff29a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return night_market_lanterns_iso;
},
function(){
const rolling_boulder_slope_iso = (() => {
  // 大岩が転がる坂　12fps・48コマ（2:1アイソメトリック立体）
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
  let OX = 39, OY = 59, EDGE = 2;
  K = 0.83;
  const stone = ramp("#8893b6"), stoneD = ramp("#5c6484"), wall = ramp("#6c7494"), trim = ramp("#d8c49a"), rock = ramp("#b08050"), rockD = ramp("#6b4024"), hole = flat("#241434"), dust = ramp("#e8d8b0", 0.3);
  const SL = 0.34;
  const hz = x => 18 - x * SL; // 坂の上面の高さ
  function ramp3(y0, y1, lift0, lift1, mat, pat) { // 坂に沿った角柱
    const l = Math.hypot(SL, 1);
    const pl = [SL / l, 0, 1 / l, (18 + lift1) / l, -SL / l, 0, -1 / l, -(18 + lift0) / l, 0, 1, 0, y1, 0, -1, 0, -y0, 1, 0, 0, 21, -1, 0, 0, 21];
    S.poly(pl, [0, (y0 + y1) / 2, 18 + (lift0 + lift1) / 2], Math.hypot(21, (y1 - y0) / 2, (lift1 - lift0) / 2 + 21 * SL), mat, pat);
  }
  function brick(x, y, z, along) {
    const h = z - hz(x), row = Math.floor((h + 60) / 5);
    if (((h + 60) % 5) < 0.9 || ((x + (row % 2) * 4 + 60) % 8) < 0.9) return stoneD;
    return along;
  }
  function build(t, ph) {
    // 坂の土台（石積み）
    const l = Math.hypot(SL, 1);
    S.poly([SL / l, 0, 1 / l, 18 / l, 0, 0, -1, 0, 0, 1, 0, 11, 0, -1, 0, 12, 1, 0, 0, 21, -1, 0, 0, 21], [0, 0, 13], 30, stone, (x, y, z) => {
      if (Math.abs(z - hz(x)) < 0.5) return ((x + 60) % 8 < 1 || (y + 60) % 8 < 1) ? stoneD : stone;
      return brick(x, y, z, wall);
    });
    // 奥の壁と手前の縁石
    ramp3(-16, -12, -18, 22, wall, (x, y, z) => (z < 0 ? null : z - hz(x) > 20 ? trim : brick(x, y, z, wall)));
    ramp3(11, 14, -2, 4, trim, (x, y, z) => ((x + 60) % 9 < 1 ? rockD : null || trim));
    for (const [x, y] of [[-21, -14], [21, -14]]) S.box(x, y, (hz(x) + 24) / 2, 2.4, 3, (hz(x) + 24) / 2, trim);
    // 転がる大岩（上から現れて下の穴へ）
    const k = ((t + 24) % 48) / 48;
    const bx = -22 + k * 44;
    const grow = k < 0.12 ? 0.4 + k / 0.12 * 0.6 : k > 0.88 ? 0.4 + (1 - k) / 0.12 * 0.6 : 1;
    const r = 11 * grow;
    const cz = hz(bx) + r + 0.5, a = k * TAU * 2;
    const c = Math.cos(a), s = Math.sin(a);
    S.ell(bx, 0, cz, r, r, r, rock, (x, y, z) => {
      const dx = x - bx, dz = z - cz, u = dx * c + dz * s, v = -dx * s + dz * c;
      if (Math.hypot(u - 4, v - 3, y - r * 0.8) < 3.2 || Math.hypot(u + 5, v + 2, y - r * 0.7) < 2.6) return rockD;
      if (Math.abs(u + Math.sin(v * 0.7) * 1.6) < 0.7 && v > -2) return rockD;
      if (Math.hypot(u, v + 6, y - r * 0.6) < 3 || Math.hypot(u - 2, v - 8, y - r * 0.3) < 3.4) return trim;
      return rock;
    });
    for (let i = 0; i < 5; i++) {
      const u = ((t * 2 + i * 24 / 5) % 24) / 24;
      const x = bx - 9 - u * 9;
      if (x < -20) continue;
      const s2 = 3 * (1 - u) + 0.6;
      S.ell(x, -6 + i * 3.2, hz(x) + 2 + u * 7, s2, s2, s2, dust);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rolling_boulder_slope_iso;
},
function(){
const talking_drum_iso = (() => {
  // トーキングドラム　12fps・48コマ（2:1アイソメトリック立体）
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
  let OX = 41, OY = 61, EDGE = 2;
  K = 0.85;
  const wood = ramp("#8a4a24"), skin = ramp("#f2e2bc", 0.42), skinD = ramp("#c8a878"), cord = ramp("#ffc838"), sash = ramp("#d02432"), stick = ramp("#c88a3c"), ball = ramp("#f6c09a");
  function build(t, ph) {
    const u = t % 12;
    const hit = u < 2 ? 1 : u < 4 ? 0.4 : 0;
    const sq = 0.5 - 0.5 * Math.cos(ph * 2);
    const waist = 11.5 - sq * 4.5, R = 18, Z0 = 4, ZM = 22, Z1 = 40 - hit * 0.6;
    const half = z => { const k = (z - ZM) / (Z1 - ZM); return waist + (R - 3 - waist) * k * k; };
    // くびれた胴
    for (let i = 0; i < 12; i++) {
      const a = Z0 + (Z1 - Z0) * i / 12, b = Z0 + (Z1 - Z0) * (i + 1) / 12;
      S.cyl(0, 0, a, b, half(a) - 1, half(b) - 1, wood);
    }
    // 上下の皮
    S.cyl(0, 0, 0, Z0 + 1, R, R, skinD);
    S.cyl(0, 0, Z1, Z1 + 3.4, R, R, skin, (x, y, z) => {
      if (z < Z1 + 3) return Math.floor((Math.atan2(y, x) + 4) * 5) % 2 ? skinD : skin;
      const r = Math.hypot(x, y);
      if (r > R - 2) return skinD;
      return hit > 0.5 && Math.abs(r - 8) < 1 ? flat("#ffffff") : skin;
    });
    // 皮を結ぶ紐（両面の縁を斜めに結び、くびれに寄る）
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + 0.1, b = a + (i % 2 ? 0.2 : -0.2);
      const m = (a + b) / 2, rm = waist + 0.4;
      const top = [(R - 1.6) * Math.cos(a), (R - 1.6) * Math.sin(a), Z1], mid = [rm * Math.cos(m), rm * Math.sin(m), ZM], bot = [(R - 2) * Math.cos(b), (R - 2) * Math.sin(b), Z0 + 1.4];
      const c = i % 2 ? cord[2] : cord[3];
      S.line(top, mid, c, 1, 1.2); S.line(mid, bot, c, 1, 1.2);
    }
    S.cyl(0, 0, ZM - 2.6, ZM + 2.6, waist + 1.4, waist + 1.4, sash, (x, y, z) => (Math.abs(z - ZM) < 0.7 ? cord : null || sash));
    // 肩ひも
    S.chain([[-14, 11, Z1], [-18, 14, 32], [-19, 14, 20], [-14, 11, Z0 + 1]], 1.7, 1.7, sash, null, 1.2);
    // 曲がった撥
    const lift = u < 2 ? 0 : u < 8 ? Math.min(1, (u - 1) / 5) : Math.max(0, 1 - (u - 7) / 5);
    const hx = 5, hy = -2, hz = Z1 + 6.6 + lift * 9;
    S.chain([[hx + 1, hy - 1, hz], [hx + 7, hy - 7, hz + 4 + lift * 2], [hx + 10, hy - 10, hz + 3 + lift * 5]], 2, 2.2, stick, null, 1);
    S.ell(hx, hy, hz - 1, 3.2, 3.2, 2.8, stick);
    S.ell(hx + 11, hy - 11, hz + 3 + lift * 5, 3.6, 3.6, 3.4, ball);
    if (u < 4) {
      for (const [dx, dy] of [[-9, 4], [4, -10], [-6, -5], [9, 7]]) S.dot([hx + dx * (1 + u * 0.12), hy + dy * (1 + u * 0.12), Z1 + 7 + u], cord[3], 2, 2, 20);
    }
    if (sq > 0.75) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
      const q = S.proj(s * 13, -s * 13, ZM);
      S.px(q[0] + s * (2 + k * 4), q[1], hex("#55b4f0"), 1, 1);
      S.px(q[0] + s * (3 + k * 4), q[1] - 1, hex("#55b4f0"), 1, 3);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return talking_drum_iso;
},
function(){
const hatching_egg_toy_iso = (() => {
  // 水でふ化する恐竜卵　12fps・48コマ（2:1アイソメトリック立体）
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
  let OX = 40, OY = 52, EDGE = 2;
  K = 0.93;
  const glassC = ramp("#cfeaff", 0.3), water = ramp("#55b4f0", 0.36), waterD = ramp("#2f78d4"), surf = ramp("#b4ecff", 0.3), shell = ramp("#fff6e2", 0.42), spot = ramp("#46b84a"), dino = ramp("#5cc84c"), dinoD = ramp("#2c8a3c"), pebble = [ramp("#8893b6"), ramp("#e8a860"), ramp("#d8c4ff")], stand = ramp("#8893b6");
  const ink = hex("#1c1430"), pink = hex("#ff7faa"), ink2 = flat("#3a2a4c");
  const R = 25;
  function spots(cz) {
    return (x, y, z) => {
      const a = Math.atan2(y, x), h = z - cz;
      for (const [sa, sh, r] of [[0.7, 6, 2.6], [1.9, -2, 2.2], [0.3, -6, 2], [1.4, 10, 1.8], [2.6, 5, 2]]) if (Math.hypot((a - sa) * 9, h - sh) < r) return spot;
      return shell;
    };
  }
  function build(t, ph) {
    const u = (t + 22) % 48;
    const rise = u < 14 ? 0 : u < 22 ? (u - 14) / 8 : u < 38 ? 1 : u < 46 ? 1 - (u - 38) / 8 : 0;
    const crack = u < 4 ? 0 : u < 14 ? (u - 4) / 10 : 1;
    S.cyl(0, 0, 0, 3, 18, 16, stand);
    // 器と水
    S.back(true);
    S.cyl(0, 0, 3, 30, R - 6, R, water, (x, y, z) => (z < 8 ? waterD : null || water));
    S.cyl(0, 0, 30, 36, R, R, glassC);
    S.back(false);
    for (let i = 0; i < 11; i++) {
      const a = 0.1 + i * 0.29 - 0.5 * (i % 2), r = 13 + (i % 3) * 2;
      S.ell(r * Math.cos(a), r * Math.sin(a), 6, 3, 3, 2.2, pebble[i % 3]);
    }
    const split = 18, open = rise * 12;
    const sp = spots(split);
    const zig = (x, y) => split + Math.abs(((Math.atan2(y, x) * 4 + 40) % 2) - 1) * 4 - 2;
    // 下の殻
    S.ell(0, 0, split, 12, 12, 13, shell, (x, y, z) => (z > zig(x, y) && rise > 0.02 ? null : crack > 0 && Math.abs(z - zig(x, y)) < 0.8 && Math.atan2(y, x) > 0.8 - crack * 1.8 && Math.atan2(y, x) < 0.8 + crack * 1.8 ? ink2 : sp(x, y, z)));
    if (rise > 0.02) {
      S.cyl(0, 0, split - 2, split - 1, 11, 11, ramp("#c8b490"));
      const hz = split + rise * 9;
      S.ell(0, 0, hz - 3, 7, 7, 7, dino);
      S.ell(1, 1, hz + 4, 8, 8, 6.6, dino, (x, y, z) => (z > hz + 8 && (Math.floor(x) + Math.floor(y)) % 4 === 0 ? spot : null || dino));
      for (const [a, b] of [[8.4, 2.6], [2.6, 8.4]]) {
        S.dot([a, b, hz + 6], ink, 3, 3, 6); S.dot([a, b, hz + 6], WHITE, 1, 1, 9);
      }
      S.dot([9, 5, hz + 2], pink, 2, 1, 6); S.dot([5, 9, hz + 2], pink, 2, 1, 6);
      S.line([8, 6.4, hz + 0.6], [6.4, 8, hz + 0.6], ink, 1, 6);
      for (const [x, y] of [[9, 0], [0, 9]]) S.ell(x * 1.1, y * 1.1, split + 1.6, 2.4, 2.4, 2, dinoD);
      // 持ち上がる上の殻
      S.xf(Ry(-0.25 * rise), [0, 0, split + 10], [-2 * rise, -2 * rise, open]);
      S.ell(0, 0, split, 12, 12, 13, shell, (x, y, z) => (z < zig(x, y) + 3.4 ? null : sp(x, y, z)));
      S.xf(null);
    }
    // 水面と器の縁
    S.ring(0, 0, 30, R, surf[4], 1, 0, TAU, 0);
    S.ring(0, 0, 36, R + 0.6, hex("#8893b6"), 2, 0, TAU, 0);
    for (const [a, w] of [[2.2, 2], [0.2, 1]]) S.line([(R - 3.6) * Math.cos(a), (R - 3.6) * Math.sin(a), 10], [R * Math.cos(a), R * Math.sin(a), 27], WHITE, w, 30);
    for (let i = 0; i < 7; i++) {
      const k = ((t + i * 16 / 3) % 16) / 16;
      const a = [2.4, 0.0, 2.0, -0.3, 1.0, 2.8, -0.6][i], r = 16 + (i % 3);
      const z = 9 + k * 20;
      S.dot([r * Math.cos(a), r * Math.sin(a), z], surf[3], i % 2 ? 2 : 3, i % 2 ? 2 : 3, 20);
      S.dot([r * Math.cos(a), r * Math.sin(a), z + 1], WHITE, 1, 1, 21);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hatching_egg_toy_iso;
}
]);
