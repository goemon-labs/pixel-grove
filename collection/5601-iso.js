window.pixelBatch("5601-iso",[
function(){
const mole_poblano_iso = (() => {
  // 濃厚モレソースの鶏　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 59, K = 0.986;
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
    // 彩色皿（青い帯と橙の点）
    S.cyl(0, 0, 0, 2, 17, 21, m("t"));
    S.cyl(0, 0, 2, 4, 23, 24, m("stuvv"), (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz < 0.5) return m("stuvv");
      if (r > 21) return Math.floor((Math.atan2(y, x) + 4) * 5) % 2 ? f1("o") : f1("i");
      if (r > 17.5) return f1(r > 19.5 ? "C" : "B");
      return m("stuvv");
    });
    S.ell(0, 1, 4, 15, 14, 1.4, m("11233"));
    // 鶏肉と骨
    const meat = m("11234");
    S.ell(1, -2, 9, 10, 9, 6.5, meat);
    S.ell(3, 6, 8, 8, 7, 5.5, meat);
    S.chain([[-4, 4, 9], [-9, 10, 12]], 3.6, 2, m("2"));
    S.chain([[-9, 10, 12], [-11, 13, 14]], 1.6, 1.6, m("u"));
    S.ball([-12.5, 12.5, 15], 2.2, m("u"));
    S.ball([-10.5, 14.5, 15], 2.2, m("u"));
    [[-3, -5, 15.5], [3, -3, 15.6], [7, 1, 13], [1, 3, 14], [4, 8, 13.5], [8, 6, 11.5], [-2, 0, 15.6], [9, -4, 12], [1, 10, 12]].forEach((q, i) => {
      S.ink(q, [q[0] + 1, q[1] - (i % 3 ? 1 : 0), q[2]], i % 4 ? "v" : "p", 5);
    });
    S.ink([-2, -7, 15], [6, -6, 14], "4", 4);
    // 彩り（香草と唐辛子）
    S.ell(13, -8, 5.5, 3.6, 2.6, 2, m("8"));
    S.ell(15, -4, 5, 2.6, 3, 1.8, m("7"));
    S.chain([[10, 11, 5.5], [15, 6, 6], [17, 3, 5.5]], 1.9, 0.9, m("c"));
    // 匙とたれるソース
    const bob = Math.sin(t);
    const sx = 2, sy = -6, sz = 32 + bob;
    S.ell(sx, sy, sz, 6.5, 5.5, 3.6, m("23455"), (x, y, z) => z > sz + 1.6 && Math.hypot(x - sx, y - sy) < 4.4 ? m("11122") : m("23455"));
    S.chain([[sx + 1, sy - 5, sz + 1], [sx + 3, sy - 17, sz + 9]], 1.6, 2.2, m("4"));
    const k = f % 24;
    const lq = Math.min(9, k);
    S.chain([[sx + 1, sy + 4, sz - 1], [sx + 1, sy + 4, sz - 2 - lq * 0.8]], 1.6, 1.1, m("2"));
    if (k > 8) {
      const z = sz - 9 - (k - 8) * (k - 8) * 0.1;
      if (z > 17) S.ball([sx + 1, sy + 4, z], 1.8, m("2"));
      else { S.dot([sx - 3, sy + 4, 18], "3", 2, 1); S.dot([sx + 4, sy + 3, 18], "3", 2, 1); S.dot([sx + 1, sy + 4, 20], "4"); }
    }
    // 湯気
    for (let s = 0; s < 2; s++) {
      for (let j = 0; j < 9; j++) {
        if ((j + Math.floor(f / 3) + s * 2) % 6 > 3) continue;
        const w = Math.sin(j * 0.8 - t * 2 + s * 2) * 1.6;
        S.dot([-10 + w + s * 2, 2 + s * 10 - w, 18 + j + s * 2], j > 5 ? "N" : "M");
      }
    }
    S.spark([20, 10, 7], f % 24 < 6 ? 1 : 0, "W");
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
return mole_poblano_iso;
},
function(){
const hot_rollers_iso = (() => {
  // 温めるヘアカーラー台　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 59, K = 0.873;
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
    const hot = Math.floor(f / 8);
    for (const [x, y] of [[-20, -11], [18, -11], [-20, 9], [18, 9]]) S.box(x, x + 3, y, y + 3, 0, 2, m("J"));
    S.box(-23, 23, -13, 13, 2, 11, m("QQRSS"), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return m("stuvv");
      if (z > 9.6) return f1("v");
      if (z < 4) return m("Q");
      return m("QQRSS");
    });
    // 前面の目盛りと電源灯
    S.fpr(13, 14, [[-18, 4.5], [-7, 4.5], [-7, 8], [-18, 8]], f1("J"));
    for (let i = 0; i < 6; i++) S.ink([-2 + i * 3, 14, 6.5], [-1 + i * 3, 14, 6.5], i <= hot ? (i === hot ? "p" : "i") : "L", 3);
    S.ell(19, 13.5, 6.5, 2.8, 1.4, 2.8, m("o"));
    S.dot([19, 15, 7], f % 12 < 6 ? "e" : "a");
    const pos = [[-15, -6, 18], [0, -6, 19], [15, -6, 18], [-15, 6, 14], [0, 6, 15], [15, 6, 14]];
    pos.forEach(([x, y, h], i) => {
      const on = i === hot, body = on ? m("abcde") : m("PQRRS");
      S.cyl(x, y, 11, 13, 4.2, 4.2, m("n"));
      S.cyl(x, y, 13, 13 + h, 5.6, 5.6, body, (lx, ly, lz, nx, ny, nz) => {
        if (nz > 0.5) return Math.hypot(lx - x, ly - y) < 3.4 ? m("mnnop") : on ? m("d") : m("S");
        const a = Math.floor((Math.atan2(ly - y, lx - x) + 4) * 3.2), b = Math.floor(lz / 2.6);
        if ((a + b) % 3 === 0 && lz % 2.6 < 1.2) return f1(on ? "k" : "v");
        return body;
      });
      S.cyl(x, y, 13 + h, 16 + h, 1.8, 1.8, m("o"));
      S.ball([x, y, 17 + h], 2.1, m("mnopv"));
    });
    // 空いた金の芯
    S.cyl(23, 3, 11, 24, 1.8, 1.8, m("o"));
    S.ball([23, 3, 24.5], 2.2, m("mnopv"));
    const q = pos[hot], k = f % 8;
    for (let s = -1; s <= 1; s++) {
      for (let j = 0; j < 9; j++) {
        if ((j + k) % 7 === 6) continue;
        const w = Math.round(Math.sin(j * 0.9 - f * 0.8 + s) * 1.3);
        S.dot([q[0] + s * 2 + w * 0.5, q[1] - s * 2 - w * 0.5, q[2] + 21 + j + (s ? 0 : 2) + Math.floor(k / 3)], j < 3 ? "M" : "N");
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
return hot_rollers_iso;
},
function(){
const brush_rest_iso = (() => {
  // 陶器の筆置き　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 39, OY = 57, K = 0.958;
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
    const k = f % 24;
    const flip = k >= 16 ? Math.sin((k - 16) * Math.PI / 8) * 4 : 0;
    for (const x of [-21, 17]) S.box(x, x + 4, -8, 8, 0, 2, m("2"));
    S.box(-24, 26, -10, 10, 2, 5, m("12345"));
    // 青磁の魚
    const skin = m("llqrw");
    S.fpr(-2, 2, [[-13, 10], [-25, 17 + flip], [-21, 11 + flip * 0.5]], skin);
    S.fpr(-2, 2, [[-13, 10], [-21, 11 + flip * 0.5], [-25, 5 + Math.max(0, flip)]], skin);
    S.ell(1, 0, 11, 17, 8, 6.5, skin, (x, y, z) => {
      if (x < 6 && x > -13 && z < 15) {
        const u = (x + z * 0.5 + 40) % 6, v = (z + 40) % 4;
        if (u < 1.2 && v < 3) return f1("l");
      }
      if (x > 6 && x < 7.4) return f1("l");
      return skin;
    });
    S.fpr(7, 9.5, [[-2, 8], [6, 8], [0, 3.6]], m("q"));
    S.ball([11.5, 6.2, 13], 2.4, f1("v"));
    S.ball([12.3, 7.6, 13.2], 1.3, f1("x"));
    S.ink([15, 5, 9], [17.5, 2, 10], "6", 4);
    // 細筆
    const a = [-19, -1, 31], b = [8, 1, 20];
    S.chain([a, b], 2.1, 2.1, m("12345"));
    S.ball([-14, -0.6, 29], 2.6, m("3"));
    S.ball([-20, -1.1, 31.4], 2.6, m("a"));
    S.chain([[-20, -1, 32], [-24, 0, 36], [-21, -1, 39], [-18, -2, 35], [-21, -1, 32]], 1, 1, m("c"));
    S.chain([b, [12, 1.3, 18.3]], 3, 3, m("v"));
    S.chain([[13, 1.4, 18], [17, 1.8, 16.5]], 3.3, 2.8, m("y"));
    S.chain([[17, 1.8, 16.5], [24, 3, 14]], 2.6, 0.8, m("y"));
    // 墨の滴
    if (k < 15) {
      const r = 0.9 + k * 0.11;
      S.ball([23, 4, 13 - r], r, m("xxyzM"));
    } else if (k < 20) {
      S.ball([23, 4, Math.max(7, 11 - (k - 15) * (k - 15) * 0.4)], 1.8, m("xxyzM"));
    } else {
      const w = k - 19;
      S.ell(23, 4, 5.4, 1.6 + w, 1.6 + w * 0.7, 0.8, f1("y"));
      S.dot([23 - w, 6 + w, 8], "y"); S.dot([25 + w, 3 - w, 8], "y");
    }
    if (k >= 17) { S.dot([-26, 0, 19 + flip], "D"); S.dot([-24, -3, 21 + flip], "D", 1, 2); }
    S.spark([-4, 7, 16], f % 48 < 8 ? 2 : 0, "W", "w");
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
return brush_rest_iso;
},
function(){
const kilometer_post_iso = (() => {
  // 街道の距離標　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 61, K = 0.908;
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
    S.cyl(0, 0, 0, 4, 18, 19, m("12344"), (x, y, z, nx, ny, nz) => nz > 0.5 ? m("6789" + "9") : z > 2.6 ? m("7") : m("12344"));
    const post = m("stuvv");
    S.box(-7, 7, -7, 7, 3, 32, post, (x, y, z, nx, ny, nz) => {
      if (z > 23 && z < 29) return m("abcde");
      if (ny > 0.5) { // 前面の矢印
        const dx = x, dz = z - 15;
        if ((dx >= -5 && dx <= 0 && Math.abs(dz) <= 1.6) || (dx > 0 && dx <= 5.5 && Math.abs(dz) <= (5.5 - dx) * 0.9)) return m("c");
        if ((Math.abs(x + 4) < 0.8 && Math.abs(z - 7) < 0.8) || (Math.abs(x - 4) < 0.8 && Math.abs(z - 20) < 0.8)) return m("s");
      }
      return post;
    });
    S.frus(0, 0, 32, 35, 7, 7, 4, 4, post);
    const sw = Math.round(Math.sin(t * 2));
    [[-13, 3, 8], [-9, 11, 6], [-12, -8, 7], [13, -6, 7], [9, 11, 9], [3, 14, 5], [15, 4, 5]].forEach(([x, y, h]) => {
      S.chain([[x, y, 3], [x - 2.5 + sw, y + 1, 3 + h - 2]], 1.3, 0.8, m("8"));
      S.chain([[x, y, 3], [x + sw, y, 3 + h]], 1.3, 0.8, m("9"));
      S.chain([[x, y, 3], [x + 2.5 + sw, y - 1, 3 + h - 3]], 1.3, 0.8, m("7"));
    });
    S.ball([13 + sw, 5, 11], 2.6, m("p"));
    S.dot([13 + sw, 6, 13], "i", 2, 1);
    // 小鳥
    const flap = f >= 30 && f < 46;
    const hop = flap ? Math.sin((f - 30) * Math.PI / 16) * 4 : 0;
    const tilt = f >= 8 && f < 22 ? 0.4 : 0;
    const z = 35 + hop;
    S.chain([[-2, 2, z], [-2, 2, z + 4]], 0.9, 0.9, m("h"));
    S.chain([[2, -2, z], [2, -2, z + 4]], 0.9, 0.9, m("h"));
    S.fpr(-2, 2, [[-6, z + 6], [-16, z + 13], [-15, z + 8], [-7, z + 4]], m("ABCDD"));
    S.ell(0, 0, z + 8, 8, 5.6, 5.6, m("ABCDE"), (x, y, q) => q < z + 6.6 && x > -4 ? m("stuvv") : m("ABCDE"));
    S.xf(Rx(tilt), [5, 0, z + 11]);
    S.ball([6, 0, z + 14], 5.4, m("BBCDE"), (x, y, q) => q < z + 13 && x > 6 ? m("tuvvW") : m("BBCDE"));
    S.chain([[10.5, 1, z + 13.5], [15, 1.5, z + 12.5]], 1.9, 0.8, m("j"));
    S.ball([9.2, 4.2, z + 15.4], 1.4, f1("x"));
    S.dot([9, 5.5, z + 17], "W");
    S.ball([7.6, 5, z + 12.4], 1.2, f1("R"));
    S.xf(null);
    const wz = flap ? (Math.floor(f / 2) % 2 ? 11 : -3) : -1;
    S.fpr(5.4, 7, [[3, z + 10], [-7, z + 9 + wz], [-9, z + 6 + wz * 0.6], [1, z + 4]], m("AABCD"));
    S.ink([-6, 7.2, z + 8 + wz * 0.8], [1, 7.2, z + 8], "D", 3);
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
return kilometer_post_iso;
},
function(){
const nurarihyon_iso = (() => {
  // 妖怪の総大将ぬらりひょん　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 39, OY = 59, K = 0.908;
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
    const sip = f >= 6 && f < 20;
    const lift = f >= 4 && f < 22 ? Math.min(6, Math.min(f - 3, 22 - f) * 2) : 0;
    const br = Math.sin(t) > 0.3 ? 0.7 : 0;
    // 座布団
    S.box(-15, 17, -15, 15, 0, 4, m("PPQRS"));
    for (const [x, y] of [[17, 15], [-15, 15], [17, -15]]) S.ball([x, y, 3], 2, m("o"));
    S.ghost(f >= 30 && f < 46 ? Math.sin((f - 30) * Math.PI / 16) * 0.65 : 0);
    // 羽織姿の体（左手前向きにして、長い頭が右後ろへ突き出る）
    const turn = Rz(0.8);
    S.xf(turn);
    const haori = m("AABCC");
    S.ell(1, 0, 7, 13, 13, 4.5, haori);
    S.cyl(-1, 0, 6, 23 + br, 11.5, 7, haori, (x, y, z) => {
      const a = Math.atan2(y, x + 1);
      if (a > 0.45 && a < 1.0) return z < 10 ? m("3") : a > 0.6 && a < 0.85 ? m("stuvv") : m("o");
      if ((Math.abs(a - 1.9) < 0.18 || Math.abs(a + 0.6) < 0.18) && Math.abs(z - 15) < 2) return f1("u");
      return haori;
    });
    // 顔と後ろに長い頭
    S.xf(Rz(1.25), [1, 0, 30], [-0.3, 0.72, 0]);
    const skin = m("TUVVX");
    S.chain([[1, 0, 33], [-9, 0, 35.5], [-18, 0, 36]], 7, 8.4, skin, null, 1.6);
    S.ell(2, 0, 30, 8, 8, 8.5, skin);
    S.ink([-18, 7.6, 39], [-10, 7.4, 38], "U", 4);
    S.ball([1, 7.4, 29], 2.4, skin);
    S.ball([10, 0.5, 29], 1.8, m("U"));
    S.chain([[9, 1.5, 34], [6, 6.5, 33.5]], 1, 0.9, f1("O"));
    S.chain([[9, -2, 34], [8, -5, 33]], 1, 0.9, f1("O"));
    S.ink([10, 2, 32], [8.6, 4.4, 31.5], "x", 5);
    S.ink([10, -1.5, 32], [9.5, -3.5, 31.5], "x", 5);
    S.ink([9.5, -2, 25.5], [10, 1, 25], "1", 5);
    S.ink([10, 1, 25], [8, 5, 27], "1", 5);
    S.dot([7, 6.6, 28], "R", 2, 1);
    S.chain([[4, 7, 28], [2, 8, 22]], 1.4, 0.6, m("N"));
    S.xf(turn);
    // 袖と湯呑み
    const cz = 14 + lift * 1.9, cx = 13, cy = 7;
    S.chain([[-2, 9, 19], [5, 13, 13 + lift], [cx - 2, cy + 3, cz]], 4.2, 3.2, m("B"));
    S.chain([[3, -8, 19], [10, -4, 13 + lift], [cx + 1, cy - 4, cz]], 4.2, 3, m("A"));
    S.cyl(cx, cy, cz - 1, cz + 7, 3.6, 4.3, m("Glqrw"), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x - cx, y - cy) < 3 ? f1("7") : f1("w");
      return z > cz + 2 && z < cz + 3.6 ? f1("A") : m("Glqrw");
    });
    S.ball([cx - 2, cy + 3.8, cz + 1], 2.3, skin);
    S.ball([cx + 3, cy - 3.6, cz + 1], 2.3, skin);
    if (!sip) {
      for (let s = 0; s < 2; s++) {
        for (let j = 0; j < 7; j++) {
          if ((j + Math.floor(f / 3)) % 5 === 4) continue;
          const w = Math.sin(j + t * 3 + s * 2) * 0.8;
          S.dot([cx + s * 2 + w, cy - s * 2 - w, cz + 10 + j], "N");
        }
      }
    }
    S.xf(null);
    S.ghost(0);
    if (f >= 28) { S.spark([8, -18, 38], f % 8 < 4 ? 2 : 1, "g", "f"); S.spark([-8, 16, 18], f % 8 < 4 ? 1 : 2, "g", "f"); }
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
return nurarihyon_iso;
},
function(){
const engine_driver_iso = (() => {
  // 蒸気機関士　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 35, OY = 65, K = 0.932;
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
    const pull = f % 24 >= 8 && f % 24 < 19;
    const d = pull ? 3 : 0;
    // 運転台の外板（開口部の奥は暗い内部）
    const iron = m("xyzzL");
    S.box(-17, 13, -12, -9, 4, 38, m("xxxyy"));
    S.box(-21, 17, -6, 0, 2, 42, iron, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        if (x > -16 && x < 12 && z > 13 && z < 37) return null;
        if (((x + 30) % 6 < 1.2 && (z < 5 || z > 39)) || (x < -18 && (z % 7) < 1.2) || (x > 14 && (z % 7) < 1.2)) return f1("M");
      }
      return iron;
    });
    S.box(-23, 19, -12, 1, 42, 46, m("abcde"));
    S.box(-17, 13, 0, 3, 11, 13.5, m("mnopp"));
    // 汽笛
    S.box(17, 22, -5, -2, 24, 27, m("LMNOO"));
    S.cyl(24, -3.5, 24, 28, 3, 3, m("n"));
    S.cyl(24, -3.5, 28, 37, 3.4, 3.4, m("mnopv"));
    S.cyl(24, -3.5, 37, 39, 4.4, 4.4, m("nnopv"));
    S.ball([24, -3.5, 40.5], 2, m("o"));
    // 身を乗り出す機関士
    const l = Math.sin(t);
    S.frus(-4 + l, 2, 12, 23, 10, 6, 7.5, 5, m("ABBCC"));
    S.vpr(22, 24.5, [[-11 + l, -2], [3 + l, -2], [2 + l, 7.5], [-8 + l, 7.5]], m("bbcde"));
    S.chain([[-9 + l, 5, 22], [-12 + l, 8, 16]], 2.2, 1, m("c"));
    S.ink([-4 + l, 8, 13], [-4 + l, 7.4, 20], "o", 4);
    const hz = 30.5;
    S.ball([-3 + l, 3, hz], 7.4, m("TUVVX"));
    S.ball([-10 + l, 2, hz - 0.5], 2.4, m("UVVXX"));
    S.ball([4.4 + l, 4.4, hz - 1], 1.9, m("U"));
    S.chain([[3 + l, 7.4, hz - 3], [-0.5 + l, 9.4, hz - 4.6]], 1.8, 1, m("2"));
    S.chain([[5 + l, 5.6, hz - 3.4], [6.4 + l, 3, hz - 4.6]], 1.5, 0.9, m("2"));
    S.ball([0.2 + l, 9.6, hz + 1.6], 1.6, f1("x"));
    S.ball([5 + l, 6.2, hz + 2], 1.4, f1("x"));
    S.dot([0 + l, 11.4, hz + 3], "W");
    S.ball([-3 + l, 9.6, hz - 1.6], 1.3, f1("R"));
    // 縞の帽子
    const stripe = (x, y) => Math.floor((x - l + y * 0.5 + 40) / 3) % 2 ? m("AABCC") : m("NNOvv");
    S.cyl(-3 + l, 3, 36.5, 39, 7.6, 8.2, m("A"));
    S.ell(-3.5 + l, 2.6, 39.4, 8.6, 8.6, 4.4, m("O"), (x, y) => stripe(x, y));
    S.vpr(36.2, 37.4, [[-6 + l, 8], [4 + l, 8], [8 + l, 3], [9 + l, 9], [3 + l, 13], [-4 + l, 13]].slice(0, 2).concat([[7 + l, 6], [6 + l, 9], [2 + l, 10.6], [-4 + l, 10]]), m("xyyzz"));
    S.ball([1 + l, 9.6, 39], 1.9, m("mnopv"));
    // 紐を引く腕
    const hand = [17, 8, 19 - d];
    S.chain([[23, -1, 30], [hand[0] + 2, hand[1] - 2, hand[2] + 3]], 0.9, 0.9, m("u"));
    S.chain([hand, [hand[0] + 1, hand[1], hand[2] - 7]], 0.9, 0.9, m("u"));
    S.box(hand[0], hand[0] + 3, hand[1] - 1, hand[1] + 2, hand[2] - 10, hand[2] - 7, m("c"));
    S.chain([[2 + l, 7, 20], [9, 11, 14 - d * 0.4]], 3.4, 3, m("C"));
    S.chain([[9, 11, 14 - d * 0.4], [hand[0] - 1, hand[1] + 1, hand[2] - 1]], 3, 2.4, m("B"));
    S.ball([hand[0], hand[1] + 0.5, hand[2]], 3, m("UUVXX"));
    if (pull) {
      const k = f % 24 - 8, steam = m("NNOvW");
      S.ball([24, -3.5, 44 + k * 0.4], 2.4 + Math.min(k, 4) * 0.5, steam);
      if (k > 2) S.ball([22 - k * 0.8, -3, 47 + Math.min(k, 6) * 0.3], 2 + k * 0.25, steam);
      if (k > 5) S.ball([16 - k, -2.5, 49], 3, steam);
      S.dot([29, -5, 43], "p"); S.dot([29, -4, 39], "p");
    } else {
      const k = (f + 5) % 24;
      if (k < 8) S.ball([24, -3.5, 43 + k * 0.5], 1.6, m("NNOvW"));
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
return engine_driver_iso;
},
function(){
const shepherd_crook_iso = (() => {
  // 羊飼いの曲がり杖　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 39, OY = 67, K = 1.015;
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
    const tilt = 0.09 * Math.sin(t * 2);
    const swing = 0.55 * Math.sin(t * 2 - 1.2) + 0.15 * Math.sin(t * 4);
    // 草の生えた足元
    S.cyl(-6, 0, 0, 3, 13, 14, m("12344"), (x, y, z, nx, ny, nz) => nz > 0.5 ? m("7") : m("12344"));
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4, r = 5 + (i % 3) * 3.4;
      const x = -6 + Math.cos(a) * r, y = Math.sin(a) * r;
      S.chain([[x, y, 3], [x + (i % 3 - 1) * 1.6 + Math.sin(t + i) * 0.8, y, 7 + (i % 2) * 2]], 1.3, 0.7, m(i % 2 ? "8" : "9"));
    }
    S.xf(Ry(tilt), [-6, 0, 3]);
    const wood = m("23345");
    S.chain([[-6, 0, 3], [-6, 0, 20], [-7, 0, 34], [-6, 0, 46]], 2.9, 2.9, wood, null, 1.2);
    S.chain([[-6, 0, 46], [-3, 0, 52], [3, 0, 55], [10, 0, 54], [15, 0, 50], [17, 0, 44], [15, 0, 39], [11, 0, 38], [8, 0, 41], [9, 0, 44]], 2.9, 2, wood, null, 1.2);
    S.cyl(-6.4, 0, 27, 39, 3.8, 3.8, m("12233"), (x, y, z) => (z + Math.atan2(y, x + 6.4) * 2 + 40) % 3.4 < 1 ? m("4") : m("12233"));
    S.cyl(-6.2, 0, 42, 45.5, 3.9, 3.9, m("abcde"));
    S.ink([-6, 3, 8], [-6, 3, 12], "1", 3);
    S.xf(null);
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const at = (x, z) => [-6 + (x + 6) * c + (z - 3) * s, 3 - (x + 6) * s + (z - 3) * c];
    const a = at(-4, 43);
    const bx = a[0] + 17 + Math.sin(swing) * 6, bz = a[1] - 6 - Math.cos(swing) * 3;
    // 革紐と小鈴
    S.chain([[a[0], 3, a[1]], [a[0] + 9, 4, a[1] - 5], [bx, 4, bz]], 1, 1, m("c"));
    S.chain([[a[0], 3, a[1] - 1], [a[0] + 4 + Math.sin(swing) * 6, 4, a[1] - 17]], 1.2, 0.8, m("b"));
    S.xf(Ry(swing * 0.7), [bx, 4, bz]);
    S.ball([bx, 4, bz - 1], 2.2, m("n"));
    S.ball([bx, 4, bz - 5], 4, m("mnopv"));
    S.cyl(bx, 4, bz - 14, bz - 5, 6.6, 3.8, m("mnopv"), (x, y, z) => Math.abs(z - (bz - 10.5)) < 0.7 ? m("m") : m("mnopv"));
    S.cyl(bx, 4, bz - 16, bz - 14, 7.4, 7.4, m("mnnop"));
    S.ball([bx - swing * 3, 4, bz - 18.5], 2.1, m("mmnop"));
    S.xf(null);
    const v = Math.sin(t * 2 - 1.2);
    if (Math.abs(v) > 0.75) {
      const d = v > 0 ? 1 : -1;
      for (let r = 10; r <= 13; r += 3) {
        for (let j = -3; j <= 3; j++) {
          const q = d * (r - Math.abs(j) * 0.5) * 0.5;
          S.dot([bx + q, 4 - q, bz - 10 - j], r > 10 ? "C" : "o");
        }
      }
    }
    S.spark([bx - 1, 9, bz - 7], f % 24 < 6 ? 2 : 0, "W", "p");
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
return shepherd_crook_iso;
},
function(){
const manakin_iso = (() => {
  // 月面歩行のマイコドリ　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 65, K = 0.841;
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
    const slide = f < 36;
    const x = slide ? 7 - f * 14 / 35 : -7 + (f - 35) * 14 / 13;
    const hop = slide ? 0 : Math.sin((f - 35) * Math.PI / 13) * 7;
    const step = slide ? Math.floor(f / 4) % 2 : 0;
    const snap = (f >= 14 && f < 18) || (f >= 30 && f < 34);
    const bob = slide && step ? 1 : 0;
    // 枝と葉
    const bark = m("12345");
    S.chain([[-28, 0, 7], [-4, 0, 9], [28, 0, 8]], 4.2, 3.4, bark, (px, py, pz) => pz > 8 && (px + py * 2 + 60) % 9 < 1.4 ? m("2") : bark, 1.4);
    S.chain([[-16, 0, 6], [-20, 5, 1]], 2, 1, m("2"));
    S.ell(24, -5, 13, 5.5, 3, 2.4, m("8"));
    S.ell(29, 2, 11, 3.6, 4.6, 2, m("9"));
    S.ell(-25, 4, 11, 4.4, 3.4, 2.2, m("7"));
    const g = 12 + hop, z = g + 4;
    // 足
    const f1x = step ? -3 : 0, f2x = step ? 0 : -3;
    for (const [fx, y, dx, up] of [[-3, 3.5, f1x, step], [3, -2.5, f2x, 1 - step]]) {
      S.chain([[x + fx, y, g + 11], [x + fx + dx, y, g + 1 + (slide ? up : 0)]], 1.2, 1, m("j"));
      S.chain([[x + fx + dx - 3, y, g + 1 + (slide ? up : 0)], [x + fx + dx + 3, y, g + 1 + (slide ? up : 0)]], 1.1, 1.1, m("i"));
    }
    S.fpr(-3, 3, [[x - 7, z + 17], [x - 22, z + 16], [x - 23, z + 11], [x - 6, z + 9]], m("xyyzL"));
    const black = m("xyyzL");
    if (snap) S.fpr(-9, -7, [[x - 1, z + 19], [x - 13, z + 40], [x - 6, z + 37], [x + 4, z + 33], [x + 6, z + 18]], black);
    S.ell(x, 0, z + 14 + bob, 13, 9, 9.5, black);
    S.ball([x + 9, 0.5, z + 25 + bob], 8.6, m("abcde"), (px, py, pz) => pz < z + 21.5 + bob ? black : m("abcde"));
    S.chain([[x + 16.5, 2, z + 25 + bob], [x + 22, 3, z + 22.5 + bob]], 2.4, 0.9, m("o"));
    S.ball([x + 13.4, 6.4, z + 27 + bob], 3, f1("v"));
    S.ball([x + 14.6, 8, z + 27.2 + bob], 1.7, f1("x"));
    S.dot([x + 14.2, 9.5, z + 29 + bob], "W");
    if (snap) {
      S.fpr(8, 10.4, [[x + 3, z + 17], [x - 16, z + 34], [x - 15, z + 25], [x - 8, z + 17], [x + 3, z + 11]], m("yzzLM"));
      S.ink([x - 13, 10.6, z + 30], [x + 1, 10.6, z + 16], "M", 3);
      S.spark([x - 8, 0, z + 42], f % 2 ? 2 : 3, "p", "o");
      S.dot([x + 1, -2, z + 40], "o", 2); S.dot([x - 17, 2, z + 38], "o", 2); S.dot([x + 4, -4, z + 36], "o", 2);
    } else {
      S.fpr(8, 10.4, [[x + 4, z + 19 + bob], [x - 10, z + 18 + bob], [x - 18, z + 8 + bob], [x - 2, z + 9 + bob]], m("yzzLM"));
      S.ink([x - 10, 10.6, z + 13 + bob], [x + 1, 10.6, z + 15 + bob], "M", 3);
    }
    if (slide) {
      for (let k = 0; k < 3; k++) {
        const n = 3 + (f + k * 3) % 4;
        for (let j = 0; j < n; j++) S.dot([x + 21 + j, -1, z + 16 - k * 4], "M");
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
return manakin_iso;
},
function(){
const punch_card_reader_iso = (() => {
  // 穴あきカード読取機　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 58, K = 0.932;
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
    const k = f % 16;
    for (const [x, y] of [[-21, -12], [16, -12], [-21, 8], [16, 8]]) S.box(x, x + 5, y, y + 4, 0, 3, m("J"));
    const steel = m("JLMNO");
    S.box(-23, 23, -13, 13, 3, 19, steel, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (x > -19 && x < 5 && y > -7 && y < -1) return f1("x");
        return m("N");
      }
      if (z > 17.4) return m("O");
      return nx > 0.5 && z < 14 && (z % 2.6) < 1.1 && y > -9 && y < 9 ? m("J") : steel;
    });
    // 操作盤と豆球
    S.box(-20, 8, 13, 14, 8, 16, m("xyyzz"));
    const lit = Math.floor(f / 4) % 4;
    [["a", "e"], ["m", "p"], ["6", "9"], ["B", "E"]].forEach(([off, on], i) => {
      const x = -16 + i * 6.6, is = i === lit;
      S.ball([x, 14, 12], 2.4, is ? m(on) : m(off));
      if (is) { S.dot([x - 1, 16, 13], "W"); S.dot([x, 15, 17.4], on); S.dot([x - 4, 15, 12], on); S.dot([x + 4, 15, 12], on); }
    });
    S.box(12, 20, 13, 15, 10, 14, m(k < 8 ? "c" : "a"));
    S.ink([-20, 13.5, 5.5], [2, 13.5, 5.5], "J", 3);
    S.ink([-18, 13.5, 5.5], [-18 + 2 + k, 13.5, 5.5], "9", 3);
    S.cyl(16, -5, 19, 22, 4.4, 4.4, m("JLMNO"));
    S.ink([16, -5, 22.4], [16 + Math.cos(t) * 3.4, -5 + Math.sin(t) * 3.4, 22.4], "x");
    // 吸い込まれる厚紙
    const top = 45 - k * 1.45, seed = Math.floor(f / 16);
    if (top > 19.5) {
      const card = m("45kpu");
      S.box(-17, 3, -5, -3, 19, top, card, (x, y, z, nx, ny) => {
        if (ny < 0.5) return card;
        const c = Math.floor((x + 16) / 3), r = Math.floor((top - z - 2) / 4);
        return c >= 0 && c < 6 && r >= 0 && (c * 5 + r * 3 + seed) % 7 < 3 && (x + 16) % 3 < 1.6 && (top - z - 2) % 4 < 2.6 ? f1("2") : card;
      });
    }
    // 給紙の束
    S.box(8, 22, -13, -11, 19, 22, m("M"));
    for (let i = 0; i < 4; i++) S.box(9, 21, -12, -4 + 0, 23 + i * 3, 25.6 + i * 3, m(i % 2 ? "45kpp" : "5kpuu"));
    S.box(8, 22, -13, -3, 20, 23, m("LMNOO"));
    S.ink([11, -8, 35], [13, -8, 35], "2"); S.ink([16, -6, 35], [18, -6, 35], "2");
    if (k > 12) S.spark([-7, -2, 22], 1, "p");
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
return punch_card_reader_iso;
},
function(){
const barn_loft_iso = (() => {
  // 干し草の納屋の中　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 56, K = 0.758;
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
    const plank = (dark) => (x, y, z) => (x + y + 100) % 6 < 1.1 ? m("x") : m(dark);
    // 床と二方の板壁
    S.box(-22, 22, -22, 22, 0, 4, m("12345"), (x, y, z, nx, ny, nz) => nz > 0.5 ? ((y + 100) % 6 < 1 ? m("2") : m("4")) : (x + y + 100) % 9 < 1 ? m("1") : m("23344"));
    S.box(-22, -19, -22, 22, 4, 38, m("2"), plank("2"));
    S.box(-22, 22, -22, -19, 4, 38, m("3"), (x, y, z, nx, ny) => {
      if (ny > 0.5 && x > 2 && x < 16 && z > 17 && z < 32) {
        if (x < 3.6 || x > 14.4 || z < 18.6 || z > 30.4 || Math.abs(x - 9) < 0.8 || Math.abs(z - 24.5) < 0.8) return m("3");
        return Math.hypot(x - 12.5, z - 28) < 2 ? f1("p") : f1(z > 24 ? "E" : "D");
      }
      return plank("2")(x, y, z) === m("x") ? m("1") : m("3");
    });
    // 切妻の梁と柱
    S.xpr(-22, -19, [[-22, 38], [22, 38], [0, 49]], m("2"), plank("2"));
    const beam = m("23455");
    S.chain([[-20, 22, 39], [-20, 0, 50], [-20, -22, 39]], 2.4, 2.4, beam, null, 1.4);
    S.box(-22, -18, -22, -18, 4, 41, beam);
    S.box(-22, -18, 19, 22, 4, 40, beam);
    S.box(18, 22, -22, -18, 4, 40, beam);
    S.box(-22, 22, -22, -18, 37, 41, beam);
    S.box(-22, -18, -22, 22, 37, 41, beam);
    // 干し草
    const hay = m("mnoop");
    const straw = (x, y, z) => (Math.floor(x * 1.3 + z * 2.1) + Math.floor(y * 0.9 - x * 0.7) * 3 + 300) % 7 === 0 ? m("p") : hay;
    S.ell(-8, -6, 5, 12, 12, 13, hay, straw);
    S.ell(5, -3, 4, 13, 12, 9, hay, straw);
    S.ell(-8, 8, 4, 10, 11, 9, hay, straw);
    S.ell(6, 9, 4, 11, 9, 5, hay, straw);
    for (let i = 0; i < 14; i++) {
      const x = -12 + (i * 17) % 32, y = -8 + (i * 11) % 28;
      S.ink([x, y, 4.6], [x + (i % 2 ? 3 : -3), y + 1, 4.6], i % 3 ? "p" : "n", 0.5);
    }
    // 梁の上の猫と、垂れて揺れる尾
    S.box(-19, 2, -6, 3, 20, 23, beam);
    const fur = m("hijkk");
    const s = Math.sin(t);
    S.ell(-7, -1.5, 27, 8, 6.4, 4.8, fur, (x) => (x + 30) % 4.4 < 1.2 ? m("h") : fur);
    S.ball([0, 2, 30], 5.6, fur);
    S.pyr(-1.6, -0.6, 33.6, 39.6, 2.8, 4, 0.8, m("j"));
    S.pyr(2, 4.2, 33.6, 39.6, 2.8, 4, 0.8, m("i"));
    if (f > 38 && f < 42) { S.ink([4.2, 3.6, 31.6], [4.2, 5, 31.6], "1", 6); S.ink([2, 7, 31.6], [0.8, 7.4, 31.6], "1", 6); }
    else { S.ball([4.6, 3.8, 31.4], 1.3, f1("x")); S.ball([1.6, 7, 31.4], 1.3, f1("x")); }
    S.ball([4.8, 5.8, 29.2], 1, f1("R"));
    S.ell(3, 5.6, 25, 3, 2.6, 2, m("v"));
    const tail = [[-13, 2, 26], [-13, 5, 23]];
    for (let i = 1; i <= 7; i++) {
      const w = Math.sin(t - i * 0.4) * i * 0.6;
      tail.push([-13 + w, 5.5 - w * 0.4, 23 - i * 1.7]);
    }
    S.chain(tail, 1.9, 1.8, m("hhijk"));
    S.ball(tail[8], 2, m("v"));
    // 窓の光の帯と藁くず
    for (let j = 0; j < 46; j++) {
      const u = (j % 23) / 23, side = j < 23 ? 0 : 1;
      if (j % 2) continue;
      S.dot([5 + side * 8 + u * 2, -18 + u * 28, 22 - u * 9 + side * 2], side ? "p" : "k");
    }
    for (let i = 0; i < 9; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const x = 9 + (i * 7) % 11 - 5 + Math.sin(t * 2 + i) * 2;
      S.dot([x, -16 + p * 28, 30 - p * 16 + (i % 3) * 2], i % 2 ? "p" : "v");
      if (i % 3 === 0) S.dot([x + 1, -16 + p * 28, 30 - p * 16 + (s > 0 ? 1 : 0)], "p");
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
return barn_loft_iso;
}
]);
