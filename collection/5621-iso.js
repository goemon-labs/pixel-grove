window.pixelBatch("5621-iso",[
function(){
const morris_board_iso = (() => {
  // 三つ並べのモリス盤　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 43, K = 0.767;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gm = new Float32Array(len);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  function rgb(ch) { const n = parseInt(PAL[ch].slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const ramps = {};
  // 1文字は自動の5段階（影は紫寄り・光は暖色寄り）、5文字は暗→明の指定
  function m(s) {
    if (ramps[s]) return ramps[s];
    if (s.length === 5) return (ramps[s] = [...s].map(ch => pack(rgb(ch))));
    const b = rgb(s), D = [36, 20, 52], L = [255, 246, 218];
    return (ramps[s] = [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.26), mix(b, L, 0.55)].map(pack));
  }
  function f1(ch) { const c = pack(rgb(ch)); return ramps["=" + ch] || (ramps["=" + ch] = [c, c, c, c, c]); }
  const OUT = pack(rgb("K"));
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, ghostK = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.g = ghostK; o.id = prims.length + 1;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const M = curM, t = curT;
    return [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function hull(faces, pts, mat, pat) { // 凸多面体：面ごとの3点から外向きの平面を作る
    const c = [0, 0, 0];
    for (const p of pts) for (let i = 0; i < 3; i++) c[i] += p[i] / pts.length;
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
    const pl = [];
    for (const [a, b, d] of faces) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      let s = 1 / l;
      if (n[0] * (c[0] - a[0]) + n[1] * (c[1] - a[1]) + n[2] * (c[2] - a[2]) > 0) s = -s;
      n = [n[0] * s, n[1] * s, n[2] * s];
      pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
    }
    add(0, { pl, c, r, mat, pat });
  }
  function loft(A, B, mat, pat) { // 対応する2つの多角形をつないだ立体
    const n = A.length, faces = [[A[0], A[1], A[2]], [B[0], B[1], B[2]]];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const flat = Math.hypot(A[i][0] - A[j][0], A[i][1] - A[j][1], A[i][2] - A[j][2]) > 1e-3;
      faces.push(flat ? [A[i], A[j], B[i]] : [B[i], B[j], A[i]]);
    }
    hull(faces, A.concat(B), mat, pat);
  }
  const S = {
    // 回転 M を pivot 中心にかけ、さらに T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    ghost(k) { ghostK = k; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { loft(pts.map(p => [p[0], p[1], z0]), pts.map(p => [p[0], p[1], z1]), mat, pat); },
    fpr(y0, y1, pts, mat, pat) { loft(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    xpr(x0, x1, pts, mat, pat) { loft(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    frus(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) {
      const q = (hx, hy, z) => [[cx - hx, cy - hy, z], [cx + hx, cy - hy, z], [cx + hx, cy + hy, z], [cx - hx, cy + hy, z]];
      loft(q(ax, ay, z0), q(bx, by, z1), mat, pat);
    },
    pyr(cx, cy, z0, z1, r, n, rot, mat, pat) {
      const b = [], top = [cx, cy, z1];
      for (let i = 0; i < n; i++) b.push([cx + Math.cos(rot + i * TAU / n) * r, cy + Math.sin(rot + i * TAU / n) * r, z0]);
      const faces = [[b[0], b[1], b[2]]];
      for (let i = 0; i < n; i++) faces.push([b[i], b[(i + 1) % n], top]);
      hull(faces, b.concat([top]), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        const r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は表面の模様や効果。ink は手前の立体に隠れ、dot と spark は常に手前
    ink(a, b, ch, bias) { over.push([0, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), pack(rgb(ch)), bias === undefined ? 1.6 : bias, ghostK]); },
    dot(p, ch, w, h) { over.push([1, screen(world(p[0], p[1], p[2])), w || 1, pack(rgb(ch)), h || w || 1]); },
    spark(p, r, c1, c2) { if (r > 0) over.push([2, screen(world(p[0], p[1], p[2])), r, pack(rgb(c1)), pack(rgb(c2 || c1))]); }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; ghostK = 0;
    build(f, f * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gm.fill(0);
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
          dep[i] = dv; oid[i] = p.id; gm[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    const edge = (j, i) => col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 6;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          px[i] = edge(i - 1, i) || edge(i + 1, i) || edge(i - size, i) || edge(i + size, i) ? lin[i] : col[i];
          continue;
        }
        let n = -1;
        if (x > 0 && col[i - 1]) n = i - 1;
        else if (x < size - 1 && col[i + 1]) n = i + 1;
        else if (y > 0 && col[i - size]) n = i - size;
        else if (y < size - 1 && col[i + size]) n = i + size;
        px[i] = n < 0 ? 0 : OUT;
        if (n >= 0) gm[i] = gm[n];
      }
    }
    for (const o of over) {
      if (o[0] === 0) {
        const a = o[1], b = o[2];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(a[0] - a[1] - b[0] + b[1]), Math.abs((a[0] + a[1] - b[0] - b[1]) * 0.5 - a[2] + b[2]))));
        for (let j = 0; j <= n; j++) {
          const w = [0, 1, 2].map(c => a[c] + (b[c] - a[c]) * j / n), q = screen(w);
          if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
          const i = q[1] * size + q[0];
          if (w[0] + w[1] + w[2] >= dep[i] - o[4]) { px[i] = o[3]; gm[i] = o[5]; }
        }
      } else if (o[0] === 1) {
        for (let y = 0; y < o[4]; y++) for (let x = 0; x < o[2]; x++) put(o[1][0] + x, o[1][1] + y, o[3]);
      } else {
        const q = o[1], r = o[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[3];
          put(q[0] + k, q[1], c); put(q[0], q[1] + k, c);
        }
      }
    }
    // 姿が薄れる表現は網点で抜く（半透明は使わない）
    for (let i = 0; i < len; i++) {
      if (gm[i] && BAYER[((i / size | 0) % 4) * 4 + (i % size) % 4] < gm[i] * 16) px[i] = 0;
    }
  }

  function build(f, t, S) {
    const G = 5.6;
    const at = i => (i - 3) * G;
    // 木の盤と三重の四角
    S.box(-21, 21, -21, 21, -3, 0, m("11233"));
    S.box(-22, 22, -22, 22, 0, 5, m("23445"), (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 3.6 ? m("5") : m("23445");
      if (Math.abs(x) > 20 || Math.abs(y) > 20) return m("4");
      return Math.sin(y * 0.7 + Math.sin(x * 0.2) * 3) > 0.72 ? m("4") : m("5");
    });
    const line = (x0, y0, x1, y1) => S.ink([at(x0), at(y0), 5.1], [at(x1), at(y1), 5.1], "2", 0.8);
    for (let i = 0; i < 3; i++) {
      line(i, i, 6 - i, i); line(i, 6 - i, 6 - i, 6 - i); line(i, i, i, 6 - i); line(6 - i, i, 6 - i, 6 - i);
    }
    line(3, 0, 3, 2); line(3, 4, 3, 6); line(0, 3, 2, 3); line(4, 3, 6, 3);
    const stone = (x, y, white, glow, z) => {
      const ramp = glow ? (white ? m("nopvW") : m("BCDEv")) : white ? m("stuvW") : m("xxyzL");
      const h = 5 + (z || 0);
      S.cyl(x, y, h, h + 2.2, 2.8, 2.8, ramp);
      S.ell(x, y, h + 2.2, 2.8, 2.8, 1.6, ramp);
      S.dot([x - 1.2, y, h + 4.2], white ? "W" : "N");
    };
    const slide = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : 1;
    const back = f >= 42 ? (f - 42) / 6 : 0;
    const mill = f >= 14 && f < 34;
    const glow = mill && Math.floor(f / 3) % 2 === 0;
    stone(at(0), at(0), true, glow);
    stone(at(6), at(0), true, glow);
    stone(at(3), at(1) + (at(0) - at(1)) * (slide - back), true, glow);
    for (const [i, j, w] of [[1, 5, 1], [5, 3, 1], [1, 3, 0], [3, 6, 0], [4, 4, 0], [6, 6, 0]]) stone(at(i), at(j), !!w, false);
    if (f < 24) stone(at(2), at(2), false, false);
    else if (f < 32) {
      const k = (f - 24) / 8;
      stone(at(2) - k * 16, at(2) + k * 2, false, false, Math.sin(k * Math.PI) * 14);
    } else if (f >= 42) stone(at(2), at(2), false, false, (1 - (f - 42) / 6) * 7);
    if (mill) {
      S.ink([at(0) + 3, at(0), 5.4], [at(3) - 3, at(0), 5.4], "p", 1);
      S.ink([at(3) + 3, at(0), 5.4], [at(6) - 3, at(0), 5.4], "p", 1);
      const r = Math.floor(f / 2) % 2 + 1;
      S.spark([at(0), at(0), 14], r, "W", "p");
      S.spark([at(3), at(0), 15], 3 - r, "W", "p");
      S.spark([at(6), at(0), 14], r, "W", "p");
    }
    if (f >= 24 && f < 30) S.spark([at(2), at(2), 8], 2 + (f % 2), "p", "o");
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return morris_board_iso;
},
function(){
const director_chair_iso = (() => {
  // 監督の折りたたみ椅子　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 36, OY = 57, K = 0.719;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gm = new Float32Array(len);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  function rgb(ch) { const n = parseInt(PAL[ch].slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const ramps = {};
  // 1文字は自動の5段階（影は紫寄り・光は暖色寄り）、5文字は暗→明の指定
  function m(s) {
    if (ramps[s]) return ramps[s];
    if (s.length === 5) return (ramps[s] = [...s].map(ch => pack(rgb(ch))));
    const b = rgb(s), D = [36, 20, 52], L = [255, 246, 218];
    return (ramps[s] = [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.26), mix(b, L, 0.55)].map(pack));
  }
  function f1(ch) { const c = pack(rgb(ch)); return ramps["=" + ch] || (ramps["=" + ch] = [c, c, c, c, c]); }
  const OUT = pack(rgb("K"));
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, ghostK = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.g = ghostK; o.id = prims.length + 1;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const M = curM, t = curT;
    return [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function hull(faces, pts, mat, pat) { // 凸多面体：面ごとの3点から外向きの平面を作る
    const c = [0, 0, 0];
    for (const p of pts) for (let i = 0; i < 3; i++) c[i] += p[i] / pts.length;
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
    const pl = [];
    for (const [a, b, d] of faces) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      let s = 1 / l;
      if (n[0] * (c[0] - a[0]) + n[1] * (c[1] - a[1]) + n[2] * (c[2] - a[2]) > 0) s = -s;
      n = [n[0] * s, n[1] * s, n[2] * s];
      pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
    }
    add(0, { pl, c, r, mat, pat });
  }
  function loft(A, B, mat, pat) { // 対応する2つの多角形をつないだ立体
    const n = A.length, faces = [[A[0], A[1], A[2]], [B[0], B[1], B[2]]];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const flat = Math.hypot(A[i][0] - A[j][0], A[i][1] - A[j][1], A[i][2] - A[j][2]) > 1e-3;
      faces.push(flat ? [A[i], A[j], B[i]] : [B[i], B[j], A[i]]);
    }
    hull(faces, A.concat(B), mat, pat);
  }
  const S = {
    // 回転 M を pivot 中心にかけ、さらに T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    ghost(k) { ghostK = k; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { loft(pts.map(p => [p[0], p[1], z0]), pts.map(p => [p[0], p[1], z1]), mat, pat); },
    fpr(y0, y1, pts, mat, pat) { loft(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    xpr(x0, x1, pts, mat, pat) { loft(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    frus(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) {
      const q = (hx, hy, z) => [[cx - hx, cy - hy, z], [cx + hx, cy - hy, z], [cx + hx, cy + hy, z], [cx - hx, cy + hy, z]];
      loft(q(ax, ay, z0), q(bx, by, z1), mat, pat);
    },
    pyr(cx, cy, z0, z1, r, n, rot, mat, pat) {
      const b = [], top = [cx, cy, z1];
      for (let i = 0; i < n; i++) b.push([cx + Math.cos(rot + i * TAU / n) * r, cy + Math.sin(rot + i * TAU / n) * r, z0]);
      const faces = [[b[0], b[1], b[2]]];
      for (let i = 0; i < n; i++) faces.push([b[i], b[(i + 1) % n], top]);
      hull(faces, b.concat([top]), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        const r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は表面の模様や効果。ink は手前の立体に隠れ、dot と spark は常に手前
    ink(a, b, ch, bias) { over.push([0, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), pack(rgb(ch)), bias === undefined ? 1.6 : bias, ghostK]); },
    dot(p, ch, w, h) { over.push([1, screen(world(p[0], p[1], p[2])), w || 1, pack(rgb(ch)), h || w || 1]); },
    spark(p, r, c1, c2) { if (r > 0) over.push([2, screen(world(p[0], p[1], p[2])), r, pack(rgb(c1)), pack(rgb(c2 || c1))]); }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; ghostK = 0;
    build(f, f * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gm.fill(0);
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
          dep[i] = dv; oid[i] = p.id; gm[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    const edge = (j, i) => col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 6;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          px[i] = edge(i - 1, i) || edge(i + 1, i) || edge(i - size, i) || edge(i + size, i) ? lin[i] : col[i];
          continue;
        }
        let n = -1;
        if (x > 0 && col[i - 1]) n = i - 1;
        else if (x < size - 1 && col[i + 1]) n = i + 1;
        else if (y > 0 && col[i - size]) n = i - size;
        else if (y < size - 1 && col[i + size]) n = i + size;
        px[i] = n < 0 ? 0 : OUT;
        if (n >= 0) gm[i] = gm[n];
      }
    }
    for (const o of over) {
      if (o[0] === 0) {
        const a = o[1], b = o[2];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(a[0] - a[1] - b[0] + b[1]), Math.abs((a[0] + a[1] - b[0] - b[1]) * 0.5 - a[2] + b[2]))));
        for (let j = 0; j <= n; j++) {
          const w = [0, 1, 2].map(c => a[c] + (b[c] - a[c]) * j / n), q = screen(w);
          if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
          const i = q[1] * size + q[0];
          if (w[0] + w[1] + w[2] >= dep[i] - o[4]) { px[i] = o[3]; gm[i] = o[5]; }
        }
      } else if (o[0] === 1) {
        for (let y = 0; y < o[4]; y++) for (let x = 0; x < o[2]; x++) put(o[1][0] + x, o[1][1] + y, o[3]);
      } else {
        const q = o[1], r = o[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[3];
          put(q[0] + k, q[1], c); put(q[0], q[1] + k, c);
        }
      }
    }
    // 姿が薄れる表現は網点で抜く（半透明は使わない）
    for (let i = 0; i < len; i++) {
      if (gm[i] && BAYER[((i / size | 0) % 4) * 4 + (i % size) % 4] < gm[i] * 16) px[i] = 0;
    }
  }

  function build(f, t, S) {
    const sway = Math.sin(t);
    const clap = f >= 20 && f < 28;
    const wood = m("23455"), leather = m("xyyzL");
    // 交差した木脚
    for (const x of [-15, 15]) {
      S.chain([[x, -10, 1], [x, 10, 25]], 1.9, 1.9, m("23344"), null, 1.1);
      S.chain([[x, 10, 1], [x, -10, 25]], 1.9, 1.9, wood, null, 1.1);
      S.box(x - 2.4, x + 2.4, -13, 13, 0, 2.6, m("12234"));
      S.ball([x + 1.6, 0, 13], 2, m("mnopv"));
      // 背の支柱と肘掛け
      S.box(x - 1.8, x + 1.8, -12, -8.5, 24, 55, wood);
      S.ball([x, -10, 56], 2.4, wood);
      S.box(x - 1.6, x + 1.6, 7, 10, 25, 34, wood);
      S.box(x - 3, x + 3, -10, 13, 34, 37, m("34455"));
    }
    // 座面
    S.box(-14, 14, -10, 10, 24, 27, leather);
    S.ink([-13, 10.2, 26], [13, 10.2, 26], "M", 3);
    // 風に揺れる背の帆布
    for (let i = 0; i < 6; i++) {
      const x0 = -13.6 + i * 27.2 / 6, x1 = x0 + 27.2 / 6 + 0.3;
      const w = (x) => Math.sin((x + 13.6) / 27.2 * Math.PI) * sway * 2.4;
      S.vpr(41, 53, [[x0, -11.4 + w(x0)], [x1, -11.4 + w(x1)], [x1, -9.4 + w(x1)], [x0, -9.4 + w(x0)]], leather,
        (x, y, z) => z > 51.4 || z < 42.4 ? m("z") : Math.abs(x - 3 - sway * 2 - (z - 47) * 0.3) < 0.8 ? m("L") : leather);
    }
    // 拍子板
    const lift = f < 12 ? 0 : f < 20 ? Math.min(1, (f - 12) / 5) : f < 22 ? (22 - f) / 3 : 0;
    const open = f >= 12 && f < 20 ? lift : f >= 20 && f < 22 ? 0.35 : f >= 36 && f < 44 ? 0.18 * Math.abs(Math.sin((f - 36) * Math.PI / 8)) : 0;
    S.box(9, 29, 15, 18, 0, 13, m("xxyyz"), (x, y, z, nx, ny) => {
      if (ny < 0.5) return m("xxyyz");
      if (Math.abs(z - 8.5) < 0.6 || Math.abs(z - 4.5) < 0.6 || (Math.abs(x - 18) < 0.6 && z < 8.5)) return f1("N");
      if ((Math.abs(z - 6.5) < 0.7 && x > 11 && x < 16) || (Math.abs(z - 2.5) < 0.7 && x > 20 && x < 26)) return f1("O");
      return m("xxyyz");
    });
    const stripe = (x, y, z) => Math.floor((x + z + 40) / 3.6) % 2 ? m("v") : m("y");
    S.box(9, 29, 15, 18, 13, 16.6, m("y"), stripe);
    S.xf(Ry(-open * 0.85), [9, 16, 17]);
    S.box(9, 29, 15, 18, 17, 20.4, m("y"), stripe);
    S.xf(null);
    S.ball([10, 18.4, 17], 1.7, m("LMNOO"));
    if (clap) {
      const k = f - 20;
      S.spark([31, 15, 18], k < 4 ? 3 : 1, "p", "o");
      for (let j = 0; j < 3; j++) S.dot([20 + j * 4, 14, 25 + k * 0.5 + (j === 1 ? 2 : 0)], "o", 1, 2);
    }
    for (let i = 0; i < 2; i++) {
      const x = 17 + ((f + i * 24) % 48) * 0.22;
      for (let j = 0; j < 5; j++) S.dot([x + j * 0.6, -10 - j * 0.4, 50 - i * 9 + (j === 4 ? 1 : 0)], "N");
    }
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return director_chair_iso;
},
function(){
const sikhye_iso = (() => {
  // 米粒浮かぶシッケ　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 60, K = 0.831;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gm = new Float32Array(len);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  function rgb(ch) { const n = parseInt(PAL[ch].slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const ramps = {};
  // 1文字は自動の5段階（影は紫寄り・光は暖色寄り）、5文字は暗→明の指定
  function m(s) {
    if (ramps[s]) return ramps[s];
    if (s.length === 5) return (ramps[s] = [...s].map(ch => pack(rgb(ch))));
    const b = rgb(s), D = [36, 20, 52], L = [255, 246, 218];
    return (ramps[s] = [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.26), mix(b, L, 0.55)].map(pack));
  }
  function f1(ch) { const c = pack(rgb(ch)); return ramps["=" + ch] || (ramps["=" + ch] = [c, c, c, c, c]); }
  const OUT = pack(rgb("K"));
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, ghostK = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.g = ghostK; o.id = prims.length + 1;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const M = curM, t = curT;
    return [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function hull(faces, pts, mat, pat) { // 凸多面体：面ごとの3点から外向きの平面を作る
    const c = [0, 0, 0];
    for (const p of pts) for (let i = 0; i < 3; i++) c[i] += p[i] / pts.length;
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
    const pl = [];
    for (const [a, b, d] of faces) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      let s = 1 / l;
      if (n[0] * (c[0] - a[0]) + n[1] * (c[1] - a[1]) + n[2] * (c[2] - a[2]) > 0) s = -s;
      n = [n[0] * s, n[1] * s, n[2] * s];
      pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
    }
    add(0, { pl, c, r, mat, pat });
  }
  function loft(A, B, mat, pat) { // 対応する2つの多角形をつないだ立体
    const n = A.length, faces = [[A[0], A[1], A[2]], [B[0], B[1], B[2]]];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const flat = Math.hypot(A[i][0] - A[j][0], A[i][1] - A[j][1], A[i][2] - A[j][2]) > 1e-3;
      faces.push(flat ? [A[i], A[j], B[i]] : [B[i], B[j], A[i]]);
    }
    hull(faces, A.concat(B), mat, pat);
  }
  const S = {
    // 回転 M を pivot 中心にかけ、さらに T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    ghost(k) { ghostK = k; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { loft(pts.map(p => [p[0], p[1], z0]), pts.map(p => [p[0], p[1], z1]), mat, pat); },
    fpr(y0, y1, pts, mat, pat) { loft(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    xpr(x0, x1, pts, mat, pat) { loft(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    frus(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) {
      const q = (hx, hy, z) => [[cx - hx, cy - hy, z], [cx + hx, cy - hy, z], [cx + hx, cy + hy, z], [cx - hx, cy + hy, z]];
      loft(q(ax, ay, z0), q(bx, by, z1), mat, pat);
    },
    pyr(cx, cy, z0, z1, r, n, rot, mat, pat) {
      const b = [], top = [cx, cy, z1];
      for (let i = 0; i < n; i++) b.push([cx + Math.cos(rot + i * TAU / n) * r, cy + Math.sin(rot + i * TAU / n) * r, z0]);
      const faces = [[b[0], b[1], b[2]]];
      for (let i = 0; i < n; i++) faces.push([b[i], b[(i + 1) % n], top]);
      hull(faces, b.concat([top]), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        const r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は表面の模様や効果。ink は手前の立体に隠れ、dot と spark は常に手前
    ink(a, b, ch, bias) { over.push([0, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), pack(rgb(ch)), bias === undefined ? 1.6 : bias, ghostK]); },
    dot(p, ch, w, h) { over.push([1, screen(world(p[0], p[1], p[2])), w || 1, pack(rgb(ch)), h || w || 1]); },
    spark(p, r, c1, c2) { if (r > 0) over.push([2, screen(world(p[0], p[1], p[2])), r, pack(rgb(c1)), pack(rgb(c2 || c1))]); }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; ghostK = 0;
    build(f, f * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gm.fill(0);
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
          dep[i] = dv; oid[i] = p.id; gm[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    const edge = (j, i) => col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 6;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          px[i] = edge(i - 1, i) || edge(i + 1, i) || edge(i - size, i) || edge(i + size, i) ? lin[i] : col[i];
          continue;
        }
        let n = -1;
        if (x > 0 && col[i - 1]) n = i - 1;
        else if (x < size - 1 && col[i + 1]) n = i + 1;
        else if (y > 0 && col[i - size]) n = i - size;
        else if (y < size - 1 && col[i + size]) n = i + size;
        px[i] = n < 0 ? 0 : OUT;
        if (n >= 0) gm[i] = gm[n];
      }
    }
    for (const o of over) {
      if (o[0] === 0) {
        const a = o[1], b = o[2];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(a[0] - a[1] - b[0] + b[1]), Math.abs((a[0] + a[1] - b[0] - b[1]) * 0.5 - a[2] + b[2]))));
        for (let j = 0; j <= n; j++) {
          const w = [0, 1, 2].map(c => a[c] + (b[c] - a[c]) * j / n), q = screen(w);
          if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
          const i = q[1] * size + q[0];
          if (w[0] + w[1] + w[2] >= dep[i] - o[4]) { px[i] = o[3]; gm[i] = o[5]; }
        }
      } else if (o[0] === 1) {
        for (let y = 0; y < o[4]; y++) for (let x = 0; x < o[2]; x++) put(o[1][0] + x, o[1][1] + y, o[3]);
      } else {
        const q = o[1], r = o[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[3];
          put(q[0] + k, q[1], c); put(q[0], q[1] + k, c);
        }
      }
    }
    // 姿が薄れる表現は網点で抜く（半透明は使わない）
    for (let i = 0; i < len; i++) {
      if (gm[i] && BAYER[((i / size | 0) % 4) * 4 + (i % size) % 4] < gm[i] * 16) px[i] = 0;
    }
  }

  function build(f, t, S) {
    S.cyl(0, 0, 0, 2.4, 22, 23, m("GGHII"), (x, y, z, nx, ny, nz) => nz > 0.5 && Math.hypot(x, y) > 19.5 ? m("H") : m("GGHII"));
    S.cyl(0, 0, 2.4, 6, 9, 9, m("stuvv"));
    const r = (f % 16) / 16;
    const china = m("sttuv");
    S.cyl(0, 0, 6, 22, 11, 23, china, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x, y);
        if (d > 20.6) return f1("v");
        if (d > 19) return f1("n");
        const rip = Math.hypot(x + 5, y - 2);
        if (Math.abs(rip - 3 - r * 8) < 0.55 && Math.floor(Math.atan2(y - 2, x + 5) * 3 + 20) % 3) return f1("v");
        return d > 17 ? f1("o") : f1("p");
      }
      if (z > 19.6) return m("stuvv");
      if (z > 13.4 && z < 17.4) {
        const a = (Math.atan2(y, x) + 4) * 4.2;
        if (Math.abs(a % 2 - 1) < 0.55 && Math.abs(z - 15.4) < 1.6) return m("BBCCD");
      }
      return z > 10 && z < 11.2 ? m("C") : china;
    });
    // 漂う米粒と松の実
    for (let i = 0; i < 12; i++) {
      const a = t + i * TAU / 12, rr = (0.45 + (i % 3) * 0.2) * 17;
      const p = [Math.cos(a) * rr, Math.sin(a) * rr, 22.4];
      S.dot(p, "W", i % 2 ? 2 : 1, 1);
      S.dot([p[0] + 0.6, p[1] + 0.6, p[2]], "n");
    }
    for (let i = 0; i < 4; i++) {
      const a = -t + i * TAU / 4 + 0.5;
      S.ell(Math.cos(a) * 11, Math.sin(a) * 11, 22.4, 2.3, 1.7, 1.3, m("34455"));
    }
    const bob = Math.sin(t * 2);
    S.box(6, 13, -7, 0, 21 + bob, 26 + bob, m("DEEvW"));
    S.ink([7, 0.2, 25 + bob], [12, 0.2, 25 + bob], "W", 2);
    // 柄杓から注ぐ
    const lx = -12, ly = 2, lz = 41;
    for (let z = 22; z < lz - 2; z += 1) {
      const w = Math.sin((z - 22) * 0.7 + f * TAU / 8) * 0.5;
      const k = (z - 22) / (lz - 24);
      S.ball([-6 - 4 * k + w, 2 - w, z], 1.3, (z + f) % 5 === 0 ? f1("W") : f1("p"));
    }
    S.ell(lx, ly, lz, 6.6, 6.6, 4.4, m("23455"), (x, y, z) => z > lz + 2 && Math.hypot(x - lx, y - ly) < 5 ? f1("o") : m("23455"));
    S.chain([[lx - 4, ly, lz + 2], [lx - 16, ly - 1, lz + 8]], 1.8, 1.8, m("34455"));
    S.dot([-4, 6, 24 + (f % 4)], "p"); S.dot([-9, 2, 24 + ((f + 2) % 4)], "p");
    S.spark([8, -16, 38], f % 24 < 12 ? 2 : 1, "p", "o");
    S.spark([-4, -16, 44], f % 24 < 12 ? 1 : 2, "p", "o");
    S.spark([8, 20, 10], f % 16 < 4 ? 1 : 0, "W");
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sikhye_iso;
},
function(){
const chattering_teeth_iso = (() => {
  // かたかた歯の玩具　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 41, OY = 60, K = 0.932;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gm = new Float32Array(len);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  function rgb(ch) { const n = parseInt(PAL[ch].slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const ramps = {};
  // 1文字は自動の5段階（影は紫寄り・光は暖色寄り）、5文字は暗→明の指定
  function m(s) {
    if (ramps[s]) return ramps[s];
    if (s.length === 5) return (ramps[s] = [...s].map(ch => pack(rgb(ch))));
    const b = rgb(s), D = [36, 20, 52], L = [255, 246, 218];
    return (ramps[s] = [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.26), mix(b, L, 0.55)].map(pack));
  }
  function f1(ch) { const c = pack(rgb(ch)); return ramps["=" + ch] || (ramps["=" + ch] = [c, c, c, c, c]); }
  const OUT = pack(rgb("K"));
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, ghostK = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.g = ghostK; o.id = prims.length + 1;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const M = curM, t = curT;
    return [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function hull(faces, pts, mat, pat) { // 凸多面体：面ごとの3点から外向きの平面を作る
    const c = [0, 0, 0];
    for (const p of pts) for (let i = 0; i < 3; i++) c[i] += p[i] / pts.length;
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
    const pl = [];
    for (const [a, b, d] of faces) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      let s = 1 / l;
      if (n[0] * (c[0] - a[0]) + n[1] * (c[1] - a[1]) + n[2] * (c[2] - a[2]) > 0) s = -s;
      n = [n[0] * s, n[1] * s, n[2] * s];
      pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
    }
    add(0, { pl, c, r, mat, pat });
  }
  function loft(A, B, mat, pat) { // 対応する2つの多角形をつないだ立体
    const n = A.length, faces = [[A[0], A[1], A[2]], [B[0], B[1], B[2]]];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const flat = Math.hypot(A[i][0] - A[j][0], A[i][1] - A[j][1], A[i][2] - A[j][2]) > 1e-3;
      faces.push(flat ? [A[i], A[j], B[i]] : [B[i], B[j], A[i]]);
    }
    hull(faces, A.concat(B), mat, pat);
  }
  const S = {
    // 回転 M を pivot 中心にかけ、さらに T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    ghost(k) { ghostK = k; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { loft(pts.map(p => [p[0], p[1], z0]), pts.map(p => [p[0], p[1], z1]), mat, pat); },
    fpr(y0, y1, pts, mat, pat) { loft(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    xpr(x0, x1, pts, mat, pat) { loft(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    frus(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) {
      const q = (hx, hy, z) => [[cx - hx, cy - hy, z], [cx + hx, cy - hy, z], [cx + hx, cy + hy, z], [cx - hx, cy + hy, z]];
      loft(q(ax, ay, z0), q(bx, by, z1), mat, pat);
    },
    pyr(cx, cy, z0, z1, r, n, rot, mat, pat) {
      const b = [], top = [cx, cy, z1];
      for (let i = 0; i < n; i++) b.push([cx + Math.cos(rot + i * TAU / n) * r, cy + Math.sin(rot + i * TAU / n) * r, z0]);
      const faces = [[b[0], b[1], b[2]]];
      for (let i = 0; i < n; i++) faces.push([b[i], b[(i + 1) % n], top]);
      hull(faces, b.concat([top]), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        const r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は表面の模様や効果。ink は手前の立体に隠れ、dot と spark は常に手前
    ink(a, b, ch, bias) { over.push([0, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), pack(rgb(ch)), bias === undefined ? 1.6 : bias, ghostK]); },
    dot(p, ch, w, h) { over.push([1, screen(world(p[0], p[1], p[2])), w || 1, pack(rgb(ch)), h || w || 1]); },
    spark(p, r, c1, c2) { if (r > 0) over.push([2, screen(world(p[0], p[1], p[2])), r, pack(rgb(c1)), pack(rgb(c2 || c1))]); }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; ghostK = 0;
    build(f, f * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gm.fill(0);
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
          dep[i] = dv; oid[i] = p.id; gm[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    const edge = (j, i) => col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 6;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          px[i] = edge(i - 1, i) || edge(i + 1, i) || edge(i - size, i) || edge(i + size, i) ? lin[i] : col[i];
          continue;
        }
        let n = -1;
        if (x > 0 && col[i - 1]) n = i - 1;
        else if (x < size - 1 && col[i + 1]) n = i + 1;
        else if (y > 0 && col[i - size]) n = i - size;
        else if (y < size - 1 && col[i + size]) n = i + size;
        px[i] = n < 0 ? 0 : OUT;
        if (n >= 0) gm[i] = gm[n];
      }
    }
    for (const o of over) {
      if (o[0] === 0) {
        const a = o[1], b = o[2];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(a[0] - a[1] - b[0] + b[1]), Math.abs((a[0] + a[1] - b[0] - b[1]) * 0.5 - a[2] + b[2]))));
        for (let j = 0; j <= n; j++) {
          const w = [0, 1, 2].map(c => a[c] + (b[c] - a[c]) * j / n), q = screen(w);
          if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
          const i = q[1] * size + q[0];
          if (w[0] + w[1] + w[2] >= dep[i] - o[4]) { px[i] = o[3]; gm[i] = o[5]; }
        }
      } else if (o[0] === 1) {
        for (let y = 0; y < o[4]; y++) for (let x = 0; x < o[2]; x++) put(o[1][0] + x, o[1][1] + y, o[3]);
      } else {
        const q = o[1], r = o[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[3];
          put(q[0] + k, q[1], c); put(q[0], q[1] + k, c);
        }
      }
    }
    // 姿が薄れる表現は網点で抜く（半透明は使わない）
    for (let i = 0; i < len; i++) {
      if (gm[i] && BAYER[((i / size | 0) % 4) * 4 + (i % size) % 4] < gm[i] * 16) px[i] = 0;
    }
  }

  function build(f, t, S) {
    const k = f % 8;
    const open = [2, 6, 10, 12, 10, 6, 2, 0][k];
    const hop = [0, 2, 4, 5, 4, 2, 0, 0][k];
    const x = Math.sin(t) * 4;
    const step = Math.floor(f / 4) % 2;
    // 足
    [[-10, step ? 3 : 0], [10, step ? 0 : 3]].forEach(([fx, up]) => {
      S.chain([[x + fx, 0, 4 + up], [x + fx, 0, 13 + hop]], 2.6, 2.6, m("o"));
      S.ell(x + fx, 3, 3 + up, 6, 9, 3.6, m("ABCDE"));
      S.box(x + fx - 5, x + fx + 5, -4, 10, up, 1.8 + up, m("A"));
    });
    const shape = (d) => [[x - 18 + d, -10], [x + 18 - d, -10], [x + 18 - d, 6], [x + 11, 15 - d], [x - 11, 15 - d], [x - 18 + d, 6]];
    const teeth = [[-13.4, 8.6], [-9, 12], [-3, 12.4], [3, 12.4], [9, 12], [13.4, 8.6]];
    const z = 11 + hop;
    // 下あご
    S.vpr(z, z + 7, shape(0), m("abccd"));
    const tooth = tx => (px) => Math.abs(px - x - tx) > 1.75 ? m("sssst") : m("tuvvW");
    for (const [tx, ty] of teeth) S.box(x + tx - 2.6, x + tx + 2.6, ty - 2.4, ty + 2.2, z + 6.6, z + 13, m("tuvvW"), tooth(tx));
    // ばねの蝶番
    S.ink([x - 11, 15.4, z + 7], [x + 11, 15.4, z + 7], "b", 3);
    if (open > 1) S.box(x - 16, x + 16, -10, -6, z + 6, z + 14 + open, m("aaabb"));
    // 上あご
    S.xf(Rx(open * 0.028), [x, -9, z + 13]);
    const uz = z + 13.4;
    for (const [tx, ty] of teeth) S.box(x + tx - 2.6, x + tx + 2.6, ty - 2.4, ty + 2.2, uz, uz + 6.8, m("tuvvW"), tooth(tx));
    S.vpr(uz + 6.6, uz + 11, shape(0), m("bccde"));
    S.ell(x, 0, uz + 10, 17, 11, 6.5, m("bccde"));
    S.ink([x - 12, 5, uz + 15], [x - 4, 5, uz + 16.4], "S", 5);
    S.xf(null);
    S.ball([x - 18, 2, z + 9], 3.4, m("mnopp"));
    // ねじ
    const turn = f * TAU / 24;
    S.chain([[x - 17, -2, z + 5], [x - 25, -2, z + 5]], 1.7, 1.7, m("n"));
    const c = Math.cos(turn) * 5, s = Math.sin(turn) * 5;
    S.ball([x - 26, -2 + s, z + 5 + c], 3.4, m("mnopp"));
    S.ball([x - 26, -2 - s, z + 5 - c], 3.4, m("mnopp"));
    if (k >= 7 || k === 0) {
      for (let j = 0; j < 4; j++) {
        S.dot([x + 22 + j, -2, z + 18 + j], "o");
        S.dot([x + 23 + j, -3, z + 12], "o");
        S.dot([x + 22 + j, -2, z + 6 - j], "o");
      }
    }
    if (x < 3) for (let j = 0; j < 4; j++) { S.dot([x - 22 - j, 6 + j, 4], "M"); if (k < 4) S.dot([x - 20 - j, 8 + j, 1], "N"); }
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chattering_teeth_iso;
},
function(){
const bmx_jump_iso = (() => {
  // BMXの宙返り技　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 57, K = 0.767;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gm = new Float32Array(len);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a",
    s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", W: "#ffffff",
    1: "#3d2018", 2: "#65351f", 3: "#8f5230", 4: "#b97a45", 5: "#dfa868",
    6: "#1e4a34", 7: "#2f7448", 8: "#4ea455", 9: "#8fd06a",
    A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff",
    F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8",
    J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee",
    P: "#8c2a5a", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc",
    T: "#a85f45", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4",
    Y: "#43245e", Z: "#6c3f8e", f: "#9c68bd", g: "#caa0e0",
    h: "#b9471c", i: "#ee7422", j: "#ff9f3a", k: "#ffc870",
    l: "#4f8a74", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4",
    x: "#15101c", y: "#2e2838", z: "#4a4256"
  };
  function rgb(ch) { const n = parseInt(PAL[ch].slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const ramps = {};
  // 1文字は自動の5段階（影は紫寄り・光は暖色寄り）、5文字は暗→明の指定
  function m(s) {
    if (ramps[s]) return ramps[s];
    if (s.length === 5) return (ramps[s] = [...s].map(ch => pack(rgb(ch))));
    const b = rgb(s), D = [36, 20, 52], L = [255, 246, 218];
    return (ramps[s] = [mix(b, D, 0.55), mix(b, D, 0.28), b, mix(b, L, 0.26), mix(b, L, 0.55)].map(pack));
  }
  function f1(ch) { const c = pack(rgb(ch)); return ramps["=" + ch] || (ramps["=" + ch] = [c, c, c, c, c]); }
  const OUT = pack(rgb("K"));
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, ghostK = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.g = ghostK; o.id = prims.length + 1;
    o.bc = curM ? world(o.c[0], o.c[1], o.c[2]) : o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const M = curM, t = curT;
    return [M[0] * x + M[1] * y + M[2] * z + t[0], M[3] * x + M[4] * y + M[5] * z + t[1], M[6] * x + M[7] * y + M[8] * z + t[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function hull(faces, pts, mat, pat) { // 凸多面体：面ごとの3点から外向きの平面を作る
    const c = [0, 0, 0];
    for (const p of pts) for (let i = 0; i < 3; i++) c[i] += p[i] / pts.length;
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
    const pl = [];
    for (const [a, b, d] of faces) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-6) continue;
      let s = 1 / l;
      if (n[0] * (c[0] - a[0]) + n[1] * (c[1] - a[1]) + n[2] * (c[2] - a[2]) > 0) s = -s;
      n = [n[0] * s, n[1] * s, n[2] * s];
      pl.push(n[0], n[1], n[2], n[0] * a[0] + n[1] * a[1] + n[2] * a[2]);
    }
    add(0, { pl, c, r, mat, pat });
  }
  function loft(A, B, mat, pat) { // 対応する2つの多角形をつないだ立体
    const n = A.length, faces = [[A[0], A[1], A[2]], [B[0], B[1], B[2]]];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const flat = Math.hypot(A[i][0] - A[j][0], A[i][1] - A[j][1], A[i][2] - A[j][2]) > 1e-3;
      faces.push(flat ? [A[i], A[j], B[i]] : [B[i], B[j], A[i]]);
    }
    hull(faces, A.concat(B), mat, pat);
  }
  const S = {
    // 回転 M を pivot 中心にかけ、さらに T だけ動かす
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    ghost(k) { ghostK = k; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { loft(pts.map(p => [p[0], p[1], z0]), pts.map(p => [p[0], p[1], z1]), mat, pat); },
    fpr(y0, y1, pts, mat, pat) { loft(pts.map(p => [p[0], y0, p[1]]), pts.map(p => [p[0], y1, p[1]]), mat, pat); },
    xpr(x0, x1, pts, mat, pat) { loft(pts.map(p => [x0, p[0], p[1]]), pts.map(p => [x1, p[0], p[1]]), mat, pat); },
    frus(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) {
      const q = (hx, hy, z) => [[cx - hx, cy - hy, z], [cx + hx, cy - hy, z], [cx + hx, cy + hy, z], [cx - hx, cy + hy, z]];
      loft(q(ax, ay, z0), q(bx, by, z1), mat, pat);
    },
    pyr(cx, cy, z0, z1, r, n, rot, mat, pat) {
      const b = [], top = [cx, cy, z1];
      for (let i = 0; i < n; i++) b.push([cx + Math.cos(rot + i * TAU / n) * r, cy + Math.sin(rot + i * TAU / n) * r, z0]);
      const faces = [[b[0], b[1], b[2]]];
      for (let i = 0; i < n; i++) faces.push([b[i], b[(i + 1) % n], top]);
      hull(faces, b.concat([top]), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.9, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        const r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は表面の模様や効果。ink は手前の立体に隠れ、dot と spark は常に手前
    ink(a, b, ch, bias) { over.push([0, world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), pack(rgb(ch)), bias === undefined ? 1.6 : bias, ghostK]); },
    dot(p, ch, w, h) { over.push([1, screen(world(p[0], p[1], p[2])), w || 1, pack(rgb(ch)), h || w || 1]); },
    spark(p, r, c1, c2) { if (r > 0) over.push([2, screen(world(p[0], p[1], p[2])), r, pack(rgb(c1)), pack(rgb(c2 || c1))]); }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; ghostK = 0;
    build(f, f * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gm.fill(0);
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
          dep[i] = dv; oid[i] = p.id; gm[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    const edge = (j, i) => col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 6;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          px[i] = edge(i - 1, i) || edge(i + 1, i) || edge(i - size, i) || edge(i + size, i) ? lin[i] : col[i];
          continue;
        }
        let n = -1;
        if (x > 0 && col[i - 1]) n = i - 1;
        else if (x < size - 1 && col[i + 1]) n = i + 1;
        else if (y > 0 && col[i - size]) n = i - size;
        else if (y < size - 1 && col[i + size]) n = i + size;
        px[i] = n < 0 ? 0 : OUT;
        if (n >= 0) gm[i] = gm[n];
      }
    }
    for (const o of over) {
      if (o[0] === 0) {
        const a = o[1], b = o[2];
        const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(a[0] - a[1] - b[0] + b[1]), Math.abs((a[0] + a[1] - b[0] - b[1]) * 0.5 - a[2] + b[2]))));
        for (let j = 0; j <= n; j++) {
          const w = [0, 1, 2].map(c => a[c] + (b[c] - a[c]) * j / n), q = screen(w);
          if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
          const i = q[1] * size + q[0];
          if (w[0] + w[1] + w[2] >= dep[i] - o[4]) { px[i] = o[3]; gm[i] = o[5]; }
        }
      } else if (o[0] === 1) {
        for (let y = 0; y < o[4]; y++) for (let x = 0; x < o[2]; x++) put(o[1][0] + x, o[1][1] + y, o[3]);
      } else {
        const q = o[1], r = o[2];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[3];
          put(q[0] + k, q[1], c); put(q[0], q[1] + k, c);
        }
      }
    }
    // 姿が薄れる表現は網点で抜く（半透明は使わない）
    for (let i = 0; i < len; i++) {
      if (gm[i] && BAYER[((i / size | 0) % 4) * 4 + (i % size) % 4] < gm[i] * 16) px[i] = 0;
    }
  }

  function build(f, t, S) {
    const air = Math.sin(t / 2);
    const lift = air * 9 - 2;
    const dx = -Math.cos(t / 2) * 2 * air;
    const twist = Math.sin(t) * air;
    const ang = -0.12 - 0.22 * Math.sin(t);
    // 土の坂
    const soil = (x, y, z, nx, ny, nz) => nz > 0.4 ? ((x * 2 + y * 3 + 200) % 11 < 1.2 ? m("3") : m("4")) : (x + z * 3 + 200) % 9 < 1 ? m("1") : m("23344");
    S.box(-26, 26, -10, 10, -4, 0, m("23344"), soil);
    S.fpr(-10, 10, [[-24, 0], [-8, 0], [-8, 12], [-14, 6]], m("23344"), soil);
    S.fpr(-10, 10, [[14, 0], [26, 0], [26, 7], [20, 4]], m("23344"), soil);
    const M = mul(Rz(twist * 0.55), Ry(ang));
    S.xf(M, [0, 0, 24], [dx, 0, lift]);
    const wz = 16;
    const wheel = wx => {
      const ring = [];
      for (let k = 0; k <= 20; k++) ring.push([wx + Math.cos(k * TAU / 20) * 9.4, 0, wz + Math.sin(k * TAU / 20) * 9.4]);
      S.chain(ring, 1.8, 1.8, m("xxyzL"), null, 1.2);
      for (let k = 0; k < 4; k++) {
        const a = f * TAU / 16 + k * Math.PI / 4;
        S.ink([wx - Math.cos(a) * 8, 0, wz - Math.sin(a) * 8], [wx + Math.cos(a) * 8, 0, wz + Math.sin(a) * 8], k % 2 ? "M" : "O", 2);
      }
      for (let k = 0; k < 4; k++) {
        const a = f * TAU / 16 + k * 0.18;
        S.ink([wx + Math.cos(a) * 9.4, 2, wz + Math.sin(a) * 9.4], [wx + Math.cos(a) * 9.4, 2, wz + Math.sin(a) * 9.4], "L", 2);
      }
      S.ball([wx, 0, wz], 2.2, m("LMNOO"));
    };
    wheel(-15);
    wheel(16);
    const tube = (a, b, c) => S.chain([[a[0], 0, a[1]], [b[0], 0, b[1]]], 1.5, 1.5, m(c), null, 1);
    tube([-15, 16], [-1, 15], "c"); tube([-15, 16], [-6, 25], "c"); tube([-6, 25], [-1, 15], "d");
    tube([-6, 25], [9, 27], "d"); tube([-1, 15], [9, 26], "c"); tube([9, 28], [16, 16], "b");
    tube([9, 27], [7, 34], "M"); tube([7, 34], [12, 35], "M");
    S.chain([[12, -5, 35], [12, 5, 35]], 1.4, 1.4, m("y"));
    S.ell(-7, 0, 27.6, 5, 2.4, 1.6, m("y"));
    S.ball([-1, 0, 15], 3, m("mnopp"));
    // 選手
    for (const y of [-4.4, 4.4]) {
      S.chain([[-7, y, 30], [5, y, 27]], 3.2, 2.6, m(y > 0 ? "B" : "A"));
      S.chain([[5, y, 27], [-1, y, 17]], 2.6, 2.2, m("A"));
      S.ell(1, y, 15, 3.8, 2.2, 1.8, m("uvvWW"));
    }
    S.chain([[-6, 0, 33], [2, 0, 41]], 5, 5.4, m("noopp"), null, 1.2);
    for (const y of [-5, 5]) {
      S.chain([[1, y, 41], [7, y, 37]], 2.4, 2, m("n"));
      S.chain([[7, y, 37], [12, y, 36]], 1.8, 1.8, m("V"));
    }
    S.ball([7, 0, 49], 6.2, m("abcde"));
    S.ball([11.4, 1.6, 47], 3, m("UVVXX"));
    S.box(9.6, 13.8, -2, 5.6, 48.4, 51, m("y"));
    S.ink([10, 6, 49.6], [13.8, 6, 49.6], "D", 3);
    S.ink([3, 4, 53.6], [9, 2, 55], "v", 4);
    S.xf(null);
    // 散る土と速度線
    for (let i = 0; i < 12; i++) {
      const p = ((f + i * 5) % 16) / 16;
      const x = -14 - p * (10 + i % 3 * 4);
      const z = 10 + Math.sin(p * Math.PI) * (6 + i % 4 * 2) - p * 6;
      if (f > 2 && f < 34) S.dot([x, -6 + (i * 5) % 13, z], i % 2 ? "3" : "4", i % 3 ? 1 : 2);
    }
    if (f > 8 && f < 40) {
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < 4 + (f + k * 3) % 4; j++) S.dot([-30 - j, 0, 28 + k * 7 + lift], "M");
      }
    }
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bmx_jump_iso;
},
function(){
const door_stopper_iso = (() => {
  // 三角のドアストッパー　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.78, OX = 37, OY = 54;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const wood = ramp("#8c4a2a"), woodD = ramp("#6b3420"), floor = ramp("#b0907c"), rub = ramp("#ffc62c", 0.45);
  const gold = ramp("#ffcb3d"), hit = flat("#ff8a3a"), wind = flat("#8893b6"), grain = ramp("#fff6b8");
  return function (t, S) {
    const slide = t < 12 ? 9 * Math.pow(1 - t / 12, 2) : t > 38 ? 9 * Math.pow((t - 38) / 10, 2) : 0;
    const push = t < 13 ? 0 : t < 20 ? (t - 13) * 4 / 6 : t < 36 ? 4 : t < 44 ? (44 - t) / 2 : 0;
    const on = t >= 20 && t < 34;
    const wob = on ? 2.6 * Math.sin((t - 20) * 1.9) * (1 - (t - 20) / 14) : 0;
    S.box(-27, 31, -12, 12, -5, 0, floor, (x) => (((x + 27) % 12) < 1 ? woodD : floor));
    const x0 = -24 + push, x1 = 4 + push;
    S.box(x0, x1, -3, 3, 6, 50, wood, (x, y, z, nx, ny) => {
      if (ny < 0.5) return wood;
      const u = x - x0;
      const inPanel = u > 4 && u < 24 && ((z > 11 && z < 26) || (z > 30 && z < 45));
      if (!inPanel) return wood;
      return u < 6 || u > 22 || (z < 13) || (z > 24 && z < 26) || (z > 30 && z < 32) || z > 43 ? woodD : wood;
    });
    S.ell(x1 - 4, 4.2, 27, 2.6, 2.6, 2.6, gold);
    const tip = -4 + slide, end = 29 + slide;
    S.ypr(-9, 9, [[tip, 0], [end, 0], [end + wob, 17 - Math.abs(wob)], [tip, 1.8]], rub, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5 && x - tip > 12 && ((x - tip) % 6) < 1.6) return gold;
      return rub;
    });
    S.line([[tip + 2, 9.2, 2], [end + wob - 1, 9.2, 16 - Math.abs(wob)]], grain);
    if (on && t < 30) {
      for (const [a, b] of [[[9, 8, 14], [13, 10, 21]], [[14, 9, 14], [21, 13, 17]], [[6, 7, 14], [6, 9, 23]]]) S.line([a, b], hit, { top: true });
    }
    if (t < 12 && slide > 1) for (const z of [3, 8, 13]) S.line([[end + 3, 0, z], [end + 9, 0, z]], wind, { top: true });
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return door_stopper_iso;
},
function(){
const giant_wave_iso = (() => {
  // 巨大化の膨張波　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.645, OX = 40, OY = 44;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const org = ramp("#ff8a1e", 0.45), org2 = ramp("#f26a18", 0.45), tipc = ramp("#ffb020", 0.45);
  const y1 = ramp("#ffd23c", 0.3), y2 = ramp("#fff29a", 0.25), white = flat("#ffffff"), pale = flat("#fff7c8");
  return function (t, S) {
    const s = (t % 24) / 24;
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24;
      const r = 12 + p * 18, th = 4.8 - p * 2.6, h = 7 - p * 5;
      S.cyl(0, 0, 0, h, r, r, p < 0.55 ? org : org2, (x, y, z, nx, ny, nz) => {
        const d = Math.hypot(x, y);
        if (nz > 0.5) {
          if (d < r - th) return null;
          if (d > r - th * 0.7 && d < r - th * 0.25) return y1;
        }
        return p < 0.55 ? org : org2;
      });
    }
    const push = 2.5 - 2.5 * Math.cos(s * TAU);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8, big = i % 2 === 0;
      const tip = (big ? 37 : 33) + push, base = tip - (big ? 9 : 7), half = big ? 5.5 : 4;
      const ux = Math.cos(a), uy = Math.sin(a);
      S.zpr(0, big ? 4 : 3, [
        [ux * tip, uy * tip],
        [ux * base - uy * half, uy * base + ux * half],
        [ux * (base + 2.5), uy * (base + 2.5)],
        [ux * base + uy * half, uy * base - ux * half]
      ], tipc);
      S.line([[ux * (base + 3), uy * (base + 3), 4.6], [ux * (tip - 2), uy * (tip - 2), 4.6]], y2);
    }
    const core = 6 + 7 * (s < 0.75 ? Math.pow(s / 0.75, 2) : 1 - (s - 0.75) / 0.25);
    S.cyl(0, 0, 0, 5, core + 2, core + 2, org, () => org);
    S.ell(0, 0, 5 + core * 0.55, core, core, core, y1, (x, y, z) => {
      const l = (x * 0.1 + y * 0.45 + (z - 5 - core * 0.55) * 0.8) / core;
      return l > 0.72 ? white : l > 0.45 ? y2 : l > -0.15 ? y1 : tipc;
    });
    if (s > 0.55 && s < 0.85) S.spark([0, 0, 6 + core * 1.3], Math.round(core * 0.8), pale);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + 0.4, p = ((t + i * 4) % 24) / 24;
      if (p < 0.6) S.dot([Math.cos(a) * (14 + p * 18), Math.sin(a) * (14 + p * 18), 12 + p * 12], p < 0.3 ? pale : y1, 1, 2);
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return giant_wave_iso;
},
function(){
const indian_pipe_iso = (() => {
  // 透き通るギンリョウソウ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.855, OX = 40, OY = 58;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const white = ramp("#dcecf4", 0.4), pale = ramp("#b4cce0", 0.45), soil = ramp("#4a3020");
  const br = ramp("#a3603a"), or = ramp("#d8802c"), ol = ramp("#8a8234"), vein = ramp("#e0b060");
  const glow = flat("#9fe8e0"), glow2 = flat("#e8ffff"), bud = ramp("#f4d478", 0.35);
  return function (t, S) {
    const sway = Math.sin(t / 48 * TAU) * 1.3;
    const pulse = (Math.sin(t / 24 * TAU) + 1) / 2;
    S.cyl(0, 0, -3, 0, 24, 22, soil);
    const leaf = (x, y, a, l, c, z) => {
      const ux = Math.cos(a), uy = Math.sin(a);
      S.zpr(z, z + 1.6, [[x - ux * l, y - uy * l], [x - uy * l * 0.45, y + ux * l * 0.45], [x + ux * l, y + uy * l], [x + uy * l * 0.45, y - ux * l * 0.45]], c);
      S.line([[x - ux * l * 0.8, y - uy * l * 0.8, z + 1.8], [x + ux * l * 0.8, y + uy * l * 0.8, z + 1.8]], vein);
    };
    leaf(-12, -10, 0.4, 11, br, 0); leaf(12, -12, 2.2, 10, ol, 0.4); leaf(-15, 8, 1.7, 10, or, 0.8);
    leaf(14, 5, 1.1, 11, br, 1.2); leaf(1, 15, 0.1, 11, or, 1.6); leaf(-4, 1, 2.6, 9, ol, 2);
    leaf(16, 16, 2.4, 7, ol, 0.6); leaf(-17, 19, 0.7, 6, br, 0.2);
    function stem(bx, by, h, dx, dy, sw, sc) {
      const hx = bx + dx * 9 + sw, hy = by + dy * 9;
      S.chain([[bx, by, 1], [bx - dx, by - dy, h * 0.55], [bx + sw * 0.6, by, h - 3], [bx + dx * 4 + sw, by + dy * 4, h + 2], [hx, hy, h]], 2.5, 2.1, white, 1.1);
      for (let z = 9, i = 0; z < h - 12; z += 8, i++) {
        const s = i % 2 ? 1 : -1;
        S.rod([bx, by, z], [bx + s * 4, by + 1, z + 7], 1.8, 0.3, pale);
      }
      const H = 13 * sc, w = 5.8 * sc;
      S.cyl(hx, hy, h - H, h + 1, w, w * 0.55, white, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return pale;
        const a = Math.atan2(y - hy, x - hx);
        if (z < h - H + 2.4 && Math.sin(a * 6) > 0.2) return null;
        return Math.sin(a * 6) > 0.8 ? pale : white;
      });
      S.ell(hx, hy, h + 0.5, w * 0.62, w * 0.62, 2.6, white);
      S.ell(hx, hy, h - H - 0.5, 1.8, 1.8, 1.8, pulse > 0.5 ? bud : or);
    }
    stem(-16, 5, 30, -0.7, 0.3, sway, 0.95);
    stem(12, -12, 34, 0.7, -0.2, -sway, 0.9);
    stem(1, 2, 49, 0.45, 0.65, sway, 1.05);
    const dots = [[-22, 4, 30], [-16, -10, 44], [2, -14, 52], [18, -14, 40], [22, 4, 22], [-8, 16, 20], [12, 12, 46], [-20, 8, 12]];
    dots.forEach(([x, y, z], i) => {
      const v = Math.sin(t / 24 * TAU + i * 1.7);
      const zz = z + 2 * Math.sin(t / 48 * TAU + i);
      if (v > 0.6) S.spark([x, y, zz], 2, glow);
      else if (v > -0.2) S.spark([x, y, zz], 1, glow, glow2);
      else S.dot([x, y, zz], glow);
    });
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return indian_pipe_iso;
},
function(){
const pozole_iso = (() => {
  // 大粒コーンの煮込みポソレ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.798, OX = 39, OY = 51;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const clay = ramp("#cc622a"), rim = ramp("#e8a058"), cream = ramp("#f8d8a0", 0.35), teal = ramp("#2e8a8a");
  const soup = ramp("#c02818", 0.45), soup2 = ramp("#d83c1e", 0.45), corn = ramp("#f4dc98", 0.4), meat = ramp("#96562c");
  const radish = ramp("#fff0f0", 0.25), red = ramp("#d8285a"), leaf = ramp("#48b040"), lime = ramp("#72c434"), limeI = ramp("#e4f8a0", 0.3);
  const wood = ramp("#a86c3c"), steam = flat("#eef4ff"), steam2 = flat("#b4c4e4");
  return function (t, S) {
    const bob = (i) => Math.sin(t / 24 * TAU + i * 2.1) * 0.7;
    S.cyl(0, 0, -5, -2, 29, 29, wood);
    S.cyl(0, 0, -2, 2, 14, 14, clay);
    S.cyl(0, 0, 2, 18, 17, 27, clay, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y), a = Math.atan2(y, x);
      if (nz > 0.5) {
        if (d > 24) return rim;
        return Math.hypot(x - 5, y - 8) < 9 ? soup2 : soup;
      }
      if (Math.abs(z - 13) < 0.8 || Math.abs(z - 6) < 0.8) return cream;
      const k = ((a * 9 / Math.PI) % 2 + 2) % 2;
      return Math.abs(k - 1) * 3.4 + Math.abs(z - 9.5) < 2.6 ? teal : clay;
    });
    const corns = [[-18, -2], [-14, -13], [-3, -19], [9, -17], [18, -6], [-11, 3], [1, -9], [11, 0], [-17, 9], [-2, 8], [17, 7], [8, 16], [-8, 17]];
    corns.forEach(([x, y], i) => S.ell(x, y, 18.6 + bob(i), 3.4, 3, 2.6, corn));
    for (const [x, y, i] of [[-8, -6, 1], [12, -9, 3], [-12, 12, 5]]) {
      S.box(x - 4, x + 4, y - 3, y + 3, 17, 21 + bob(i), meat, (a, b, c, nx, ny, nz) => (nz > 0.5 && Math.abs(a - x + b - y) < 1 ? rim : meat));
    }
    for (const [x, y, i] of [[3, -1, 2], [3, 14, 4]]) {
      S.cyl(x, y, 19 + bob(i), 21.4 + bob(i), 5.6, 5.6, radish, (a, b, c, nx, ny, nz) => {
        const d = Math.hypot(a - x, b - y);
        return nz < 0.5 || d > 4 ? red : radish;
      });
    }
    for (const [x, y, a, i] of [[-6, 7, -0.6, 0], [10, 7, 0.9, 2], [-7, -13, 0.2, 4], [17, -1, -0.3, 1]]) {
      const ux = Math.cos(a) * 5, uy = Math.sin(a) * 5, z = 22 + bob(i);
      S.zpr(z, z + 1.4, [[x - ux, y - uy], [x - uy * 0.55, y + ux * 0.55], [x + ux, y + uy], [x + uy * 0.55, y - ux * 0.55]], leaf);
    }
    S.xf(Ry(0.35), [22, -12, 20]);
    S.ypr(-15, -10, [[13, 20], [31, 20], [29, 26], [25, 30], [19, 30], [15, 26]], lime, (x, y, z, nx, ny) => {
      if (ny < 0.5) return lime;
      const d = Math.hypot(x - 22, z - 20);
      if (d > 8) return lime;
      return d > 6.8 || Math.abs(x - 22) < 0.7 || Math.abs(Math.abs(x - 22) - (z - 20)) < 0.9 ? limeI : lime;
    });
    S.xf(null);
    for (let k = 0; k < 3; k++) {
      const bx = -14 + k * 13, by = -4 - (k % 2) * 8;
      for (let j = 0; j < 18; j++) {
        const rise = (j + t / 2 + k * 3) % 24;
        if (rise > 17 && rise < 22) continue;
        const z = 27 + j;
        const off = 2.4 * Math.sin((j / 3.2) - t / 48 * TAU * 2 + k * 2);
        S.dot([bx + off, by - off, z], j < 11 ? steam : steam2, j < 11 ? 2 : 1, 1);
      }
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return pozole_iso;
},
function(){
const bowerbird_iso = (() => {
  // 青を集めるニワシドリ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.772, OX = 41, OY = 50;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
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
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const tw1 = ramp("#9a6030"), tw2 = ramp("#c48a4a"), tw3 = ramp("#6a3c1c"), straw = ramp("#b08440"), strawH = ramp("#e8c878", 0.4);
  const body = ramp("#283c8e"), wing = ramp("#1c2a70"), sheen = ramp("#4664c4"), beak = ramp("#dce0ec", 0.4), eye = ramp("#c070f0");
  const dark = flat("#180c30"), white = flat("#ffffff"), leg = ramp("#c89048"), blue = ramp("#30b4f8", 0.45), blueD = ramp("#1888d8"), pale = flat("#90e0ff");
  return function (t, S) {
    const nod = Math.sin(t / 24 * TAU) * 2;
    const turn = t >= 24 ? Math.sin(t / 12 * TAU) * 0.45 : 0;
    S.box(-25, 25, -19, 21, -4, 0, straw, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((Math.floor(x + y * 2) % 9) + 9) % 9 === 0 ? strawH : straw));
    for (let i = 0; i < 10; i++) {
      const x = -23 + i * 2.7;
      S.chain([[x, -13, 0], [x - 1 + (i % 2) * 2, -15, 18], [x + 3 + (i % 3), -10, 34 + (i % 3) * 3]], 1.3, 0.8, [tw1, tw2, tw3][i % 3], 1.2);
    }
    for (let i = 0; i < 6; i++) {
      const y = -10 + i * 3.4;
      S.chain([[-22, y, 0], [-23, y - 1, 17], [-18 + (i % 2), y + 1, 30 + (i % 3) * 3]], 1.3, 0.8, [tw2, tw3, tw1][i % 3], 1.2);
    }
    S.rod([-4, 2, 21], [-21, 8, 10], 4.6, 1.6, wing);
    for (const y of [-2, 7]) {
      S.rod([3, y, 15], [4, y, 1], 1.2, 1.2, leg);
      S.rod([3, y, 1], [8, y, 1], 1.1, 0.8, leg);
    }
    S.ell(2, 2, 22, 11.5, 9, 9.5, body);
    S.ell(-1, 9, 22.5, 9, 3.2, 6, wing);
    S.line([[-7, 12.3, 21], [3, 12.3, 23]], sheen);
    S.line([[-6, 11.8, 18], [2, 12, 19]], sheen);
    S.xf(Rz(turn), [9, 2, 28], [0, 0, 4]);
    const hz = 31 - nod;
    S.rod([7, 2, 21], [11, 2, hz], 6, 6, body);
    S.ell(12, 2, hz, 7.8, 7, 7.2, body);
    S.rod([18, 2, hz - 0.5], [27, 3, hz - 4], 3, 0.4, beak);
    S.ell(15.6, 7.8, hz + 1.6, 2.3, 1.6, 2.3, eye);
    S.ell(16.4, 9, hz + 1.6, 1.1, 0.8, 1.3, dark);
    S.dot([16, 9.8, hz + 2.6], white);
    S.cyl(27, 4, hz - 9, hz - 6.4, 3.4, 3.4, blue, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - 27, y - 4) < 1.6 ? blueD : blue));
    S.xf(null);
    S.ell(-18, 17, 3, 3.2, 3.2, 3.2, blue);
    S.rod([-13, 14, 1], [-4, 17, 1.4], 1.7, 1.7, blueD);
    S.box(0, 6, 14, 19, 0, 4, blue);
    S.cyl(14, 13, 0, 2.4, 4.2, 4.2, blue, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - 14, y - 13) < 1.8 ? blueD : blue));
    S.rod([17, 1, 1.4], [22, 11, 1.4], 1.4, 1.4, blue);
    S.ell(22, -8, 2.6, 2.8, 2.8, 2.8, blueD);
    if (t % 24 < 8) S.spark([-18, 17, 7], 1, pale);
    if ((t + 12) % 24 < 8) S.spark([22, -8, 7], 1, pale);
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return bowerbird_iso;
}
]);
