window.pixelBatch("5611-iso",[
function(){
const cirque_bowl_iso = (() => {
  // 氷河が削ったすり鉢谷　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 39, OY = 54, K = 0.683;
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
    const sx = -44 + f * 88 / 48; // 雲の影の中心
    const shadow = (x, y) => Math.hypot(x - sx, (y + x * 0.2) * 1.2) < 12;
    const skin = (base, shade) => (x, y) => shadow(x, y) ? m(shade) : m(base);
    S.cyl(0, 0, 0, 3, 24, 25, m("JJLLM"), skin("JJLLM", "yJJLL"));
    // 三方を囲む鋭い岩壁
    const peaks = [[-17, -13, 38, 11], [-6, -20, 33, 10], [-21, 0, 30, 10], [-18, -21, 26, 9], [7, -20, 26, 9], [-18, 12, 22, 9], [17, -15, 19, 8], [-11, 19, 13, 7]];
    peaks.forEach(([x, y, h, r], i) => {
      const line = h * (0.62 + (i % 3) * 0.04);
      S.pyr(x, y, 2, h + 3, r, 5, i * 1.3, m("JLMNO"), (px, py, pz, nx, ny, nz) => {
        const jag = ((px * 1.7 - py * 2.3 + 200) % 6);
        const sh = shadow(px, py);
        if (pz > line + jag - 2) return sh ? m("LMMNN") : m("NOvvW");
        if ((px + py * 0.6 + pz * 0.35 + 200) % 8 < 1.3) return m("J");
        return sh ? m("yJJLL") : m("JLMNN");
      });
    });
    // 残雪
    for (const [x, y, rx, ry] of [[-10, -9, 7, 5], [-13, 5, 5, 4], [6, -13, 4.5, 3.5]]) {
      S.ell(x, y, 3, rx, ry, 2.4, m("NOvvW"), skin("NOvvW", "LMMNN"));
    }
    // 碧い池
    S.cyl(4, 4, 2, 3.6, 13, 13, m("t"), skin("t", "s"));
    const r = f % 24;
    S.cyl(4, 4, 3.6, 4, 11.4, 11.4, f1("H"), (x, y) => {
      const d = Math.hypot(x - 4, y - 4), sh = shadow(x, y);
      if (Math.abs(d - 2 - r * 0.36) < 0.6 && r < 22) return f1(sh ? "H" : "I");
      if (d < 6) return f1(sh ? "F" : "G");
      return f1(sh ? "G" : "H");
    });
    // 手前の岩と草
    for (const [x, y, rr] of [[18, 8, 4], [9, 19, 4.5], [20, -3, 3], [-3, 21, 3.4]]) S.pyr(x, y, 2, 3 + rr * 1.4, rr, 5, x, m("JLMNO"), skin("JLMNO", "yJJLL"));
    [[16, 14], [14, 16], [22, 3], [3, 22], [-7, 18], [19, -9]].forEach(([x, y]) => {
      S.chain([[x, y, 3], [x - 1, y, 6]], 0.9, 0.7, m("8"));
      S.chain([[x + 1, y - 1, 3], [x + 2, y - 1, 7]], 0.9, 0.7, m("9"));
    });
    // 雲
    const u = ((f + 8) % 48) / 48, cx = -20 + u * 40, size = Math.min(1, Math.min(u, 1 - u) * 6 + 0.35);
    const cloud = m("MNOvW");
    S.ell(cx - 6, -cx - 8, 47, 5 * size, 5 * size, 2.8 * size, cloud);
    S.ell(cx - 2, -cx - 12, 48, 4 * size, 4 * size, 3.4 * size, cloud);
    S.ell(cx - 10, -cx - 4, 46, 3.5 * size, 3.5 * size, 2 * size, cloud);
    S.spark([8, 3, 5], f % 16 < 4 ? 1 : 0, "W");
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
return cirque_bowl_iso;
},
function(){
const hamsa_charm_iso = (() => {
  // 手のひら形の護符ハムサ　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 39, OY = 62, K = 0.972;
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
    const silver = m("LMNOv");
    // 吊り輪
    S.chain([[-4, 0, 50], [-3, 0, 54], [0, 0, 55.5], [3, 0, 54], [4, 0, 50], [0, 0, 47], [-4, 0, 50]], 1.5, 1.5, m("MNOvW"));
    // 左右対称の手（厚みのある銀板）
    const finger = (cx, w, top) => [[cx - w, 24], [cx + w, 24], [cx + w, top - 3], [cx + w * 0.5, top], [cx - w * 0.5, top], [cx - w, top - 3]];
    S.fpr(-3, 3, finger(0, 4, 51), silver);
    S.fpr(-3.4, 2.6, finger(-10.6, 3.7, 41), silver);
    S.fpr(-3.4, 2.6, finger(10.6, 3.7, 41), silver);
    S.fpr(-2.6, 2.4, [[-11, 16], [-11, 26], [-19, 30], [-24, 33], [-23, 27], [-18, 19]], silver);
    S.fpr(-2.6, 2.4, [[11, 16], [11, 26], [19, 30], [24, 33], [23, 27], [18, 19]], silver);
    S.fpr(-3.2, 3.2, [[-14, 30], [14, 30], [16, 19], [12, 10], [0, 6], [-12, 10], [-16, 19]], silver);
    for (const x of [-5, 5]) S.ink([x, 3.4, 27], [x, 3.4, 33], "J", 2);
    S.ink([-21, 2.8, 31], [-15, 2.8, 24], "v", 2);
    // 青い象嵌
    for (const [x, z] of [[0, 41], [-10.4, 36], [10.4, 36], [0, 34], [-10.4, 30.5], [10.4, 30.5]]) {
      S.ell(x, 3, z, 2.3, 1.4, 2.6, m("ABCDE"));
      S.dot([x - 1, 4.8, z + 1], "E");
    }
    for (const x of [-13.6, 13.6]) S.ell(x, 3, 20, 2, 1.4, 2, m("ABCDD"));
    for (let k = 0; k < 9; k++) {
      const a = 0.25 + k * (Math.PI - 0.5) / 8, x = Math.cos(a) * 12.5, z = 19 - Math.sin(a) * 9;
      S.ink([x, 3.5, z], [x, 3.5, z], k % 2 ? "B" : "L", 2);
    }
    // 中央の目
    const blink = f >= 36 && f < 40;
    const almond = (w, h) => [[-w, 19.5], [-w * 0.55, 19.5 + h * 0.8], [0, 19.5 + h], [w * 0.55, 19.5 + h * 0.8], [w, 19.5], [w * 0.55, 19.5 - h * 0.8], [0, 19.5 - h], [-w * 0.55, 19.5 - h * 0.8]];
    S.fpr(3, 4.2, almond(12.6, 7.6), m("B"));
    if (!blink) {
      S.fpr(4.2, 5, almond(9.6, 5.4), f1("v"));
      S.ell(0, 5, 19.5, 4.6, 1.2, 4.6, f1("C"), (x, y, z) => Math.hypot(x, z - 19.5) < 2.4 ? f1("x") : Math.hypot(x, z - 19.5) > 3.8 ? f1("A") : f1("C"));
      S.dot([-1.6, 6.6, 21.6], "W", 2);
    } else {
      S.ink([-8, 4.6, 19.5], [0, 4.6, 17], "E", 2);
      S.ink([0, 4.6, 17], [8, 4.6, 19.5], "E", 2);
      for (const x of [-4, 0, 4]) S.ink([x, 4.6, 17.4], [x * 1.2, 4.6, 14.6], "E", 2);
    }
    // 小鈴の房
    [[-10, 10.5, 9], [0, 7, 7], [10, 10.5, 9]].forEach(([x0, z0, l], i) => {
      const a = 0.22 * Math.sin(t * 2 + i * 1.1);
      const x = x0 + Math.sin(a) * l, z = z0 - Math.cos(a) * l;
      S.chain([[x0, 0, z0], [x, 0, z]], 0.8, 0.8, m("M"));
      S.ball([x0 + (x - x0) * 0.45, 0, z0 + (z - z0) * 0.45], 1.6, m("ABCDD"));
      S.cyl(x, 0, z - 5, z, 3.6, 2, m("LMNOv"));
      S.ball([x, 0, z - 5.6], 1.3, m("n"));
    });
    const k = f % 24;
    if (k < 8) S.spark([3, 6, 23], k < 3 ? 2 : k < 6 ? 4 : 2, "W", "E");
    if (k >= 12 && k < 20) S.spark([-20, 4, 44], k < 16 ? 2 : 1, "v", "D");
    if (k >= 6 && k < 14) S.spark([20, -4, 44], k < 10 ? 2 : 1, "v", "D");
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
return hamsa_charm_iso;
},
function(){
const khaen_pipes_iso = (() => {
  // 竹を束ねた笙ケーン　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 38, OY = 65, K = 0.767;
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
    const xs = [-17.5, -10.5, -3.5, 3.5, 10.5, 17.5];
    const pipe = (x, y, z0, z1, ramp) => {
      S.cyl(x, y, z0, z1, 2.8, 2.8, m(ramp), (px, py, pz, nx, ny, nz) => {
        if (nz > 0.5) return Math.hypot(px - x, py - y) < 1.7 ? f1("1") : m("5");
        return (pz + x * 0.7 + 60) % 13 < 1.2 ? m("3") : m(ramp);
      });
    };
    xs.forEach((x, i) => pipe(x, -5, 2 + (i % 2), 53 - Math.abs(i - 2.5) * 3.4, "23445"));
    xs.forEach((x, i) => pipe(x, 4, i % 2, 48 - i * 2.2 - (i % 2), "45kpk"));
    // 吹き口の木胴
    S.ell(0, -0.5, 21, 24, 10, 7, m("11234"));
    S.xpr(21, 28, [[-4, 19], [-2, 17], [2, 17], [4, 19], [4, 23], [2, 25], [-2, 25], [-4, 23]], m("23345"));
    S.ell(28.4, 0, 21.4, 2, 2.6, 2.6, m("5"));
    S.ell(29.8, 0.6, 21.6, 1.2, 1.4, 1.4, f1("x"));
    for (const x of [-10.5, 3.5, 14]) S.ell(x, -0.5, 21, 1.3, 10.4 * Math.sqrt(1 - x * x / 576) + 0.3, 7.6 * Math.sqrt(1 - x * x / 576) + 0.3, m("nnopp"));
    const lit = Math.floor(f / 4) % 6;
    xs.forEach((x, i) => {
      const on = i === lit, z = 9.5 + (i % 2);
      S.ball([x, 6.6, z], 1.4, on ? f1("v") : f1("1"));
      if (on) { S.dot([x - 2, 8, z + 1], "D"); S.dot([x + 2, 8, z + 1], "D"); S.dot([x, 8, z + 3], "E"); S.dot([x, 8, z - 2], "C"); }
    });
    // 音の粒
    for (let i = 0; i < 6; i++) {
      const age = (f - i * 4 + 48) % 24;
      if (age > 17) continue;
      const w = Math.sin(age * 0.45 + i) * 1.2;
      const p = [xs[i] + w, -2 - w, 54 - i * 1.6 + age * 0.75];
      const c = ["D", "R", "o", "9", "g", "j"][i];
      if (age < 12) {
        S.dot(p, c, 2);
        S.dot([p[0] + 1, p[1] - 1, p[2] + 2], c, 1, 3);
        S.dot([p[0] + 1.5, p[1] - 1.5, p[2] + 2], c, 2, 1);
      } else { S.dot(p, c); S.dot([p[0] + 1, p[1], p[2] + 1], "W"); }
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
return khaen_pipes_iso;
},
function(){
const radiation_apron_iso = (() => {
  // 放射線防護エプロン　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 64, K = 0.945;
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
    const a = 0.055 * Math.sin(t);
    // フックと首のかけ金
    S.chain([[0, 0, 55], [0, 0, 59], [3, 0, 61.5], [6, 0, 59], [5, 0, 57]], 1.2, 1.2, m("LMNOv"));
    S.xf(Ry(a), [0, 0, 55]);
    S.chain([[-20, 0, 46], [0, 0, 55], [20, 0, 46]], 2, 2, m("23455"), null, 1.2);
    S.chain([[-20, 0, 46], [20, 0, 46]], 1.2, 1.2, m("M"));
    const lead = m("FGHHI");
    S.fpr(-2.6, 2.6, [[-18, 2], [-14, -1], [14, -1], [18, 2], [21, 27], [-21, 27]], lead);
    S.fpr(-2.6, 2.6, [[-21, 27], [21, 27], [15, 36], [-15, 36]], lead);
    S.fpr(-2.6, 2.6, [[-15, 35], [-7, 35], [-7, 47], [-14, 48]], lead);
    S.fpr(-2.6, 2.6, [[15, 35], [7, 35], [7, 47], [14, 48]], lead);
    // 縫い目と鈍いつや
    const stitch = (x0, z0, x1, z1) => {
      const n = Math.round(Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)));
      for (let i = 0; i <= n; i++) {
        if (i % 3 === 2) continue;
        const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n;
        const d = Math.abs(x + (50 - z) * 0.6 - (-22 + f * 2.2));
        S.ink([x, 2.8, z], [x, 2.8, z], d < 4 ? "v" : d < 7 ? "w" : "I", 1.5);
      }
    };
    stitch(-17, 30, -16, 4); stitch(17, 30, 16, 4); stitch(-16, 3, 16, 3);
    stitch(-16, 45, -15, 35); stitch(16, 45, 15, 35);
    S.ink([0, 2.8, 4], [0, 2.8, 30], "F");
    S.box(-20, 20, -3, 3.6, 16, 22, m("FFGHI"));
    S.box(-5, 5, 3.6, 5, 15, 24, m("LMNOv"), (x, y, z) => Math.abs(x) < 2.8 && Math.abs(z - 19.5) < 2.4 ? (Math.abs(x) < 1 ? m("N") : m("J")) : m("LMNOv"));
    S.ink([-14, 2.8, 12], [-5, 2.8, 12], "F"); S.ink([-14, 2.8, 12], [-14, 2.8, 6], "F"); S.ink([-14, 2.8, 11], [-5, 2.8, 11], "I");
    // 首当て
    S.chain([[-8, 2, 46], [-6, 4, 40], [0, 4.5, 37]], 2.4, 2.4, m("GHIIw"), null, 1.1);
    S.chain([[8, 2, 46], [6, 4, 40], [0, 4.5, 37]], 2.4, 2.4, m("GHIIw"), null, 1.1);
    S.ink([-6, 6.5, 41], [0, 7, 38], "F", 4);
    S.ink([0, 7, 38], [6, 6.5, 41], "F", 4);
    if (f % 24 < 8) S.spark([-12, 5, 29], f % 24 < 4 ? 2 : 1, "W", "w");
    S.xf(null);
    if (Math.abs(Math.sin(t)) > 0.8) {
      const s = Math.sin(t) > 0 ? 1 : -1;
      for (let j = 0; j < 8; j++) {
        S.dot([s * 25, 0, 14 - j], "M");
        if (j > 1 && j < 6) S.dot([s * 27, 0, 14 - j], "N");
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
return radiation_apron_iso;
},
function(){
const parchment_roll_iso = (() => {
  // 生成りの羊皮紙の巻き　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 45, OY = 43, K = 0.726;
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
    let u = 0;
    if (f >= 8 && f < 20) u = (f - 8) / 12;
    else if (f >= 20 && f < 32) u = 1;
    else if (f >= 32 && f < 44) u = 1 - (f - 32) / 12;
    u = u * u * (3 - 2 * u);
    const circle = (cy, cz, r) => {
      const p = [];
      for (let i = 0; i < 16; i++) p.push([cy + Math.cos(i * TAU / 16) * r, cz + Math.sin(i * TAU / 16) * r]);
      return p;
    };
    const skin = m("45kkp");
    // 端の渦巻き
    const spiral = (cy, cz, r) => (x, y, z, nx) => {
      if (nx < 0.9) return (Math.floor(x * 1.3 + z * 2.7) + Math.floor(y * 1.9) * 5 + 500) % 23 === 0 ? m("4") : skin;
      const d = Math.hypot(y - cy, z - cz), a = Math.atan2(z - cz, y - cy);
      if (d > r - 1.3) return f1("p");
      return (d * 1.0 + a * 0.55 + 20) % 3.4 < 1.1 ? f1("2") : f1("k");
    };
    const h = u * 24;
    if (h > 0.5) {
      const n = 7;
      for (let i = 0; i < n; i++) {
        const x0 = -22 + i * 44 / n, x1 = x0 + 44 / n;
        const e0 = 4 + h + Math.sin(x0 * 0.3 + t) * 1.8, e1 = 4 + h + Math.sin(x1 * 0.3 + t) * 1.8;
        S.vpr(0, 1.6, [[x0, -6], [x1, -6], [x1, e1], [x0, e0]], skin, (x, y) => ((y + 40) % 5 < 1 && x > -16 && x < 16 ? m("k") : x < -19 || x > 19 || y > Math.min(e0, e1) - 3 ? m("5") : m("kkppu")));
      }
      for (let i = 0; i < n; i++) {
        const x0 = -22 + i * 44 / n, x1 = x0 + 44 / n;
        const e = 4 + h + Math.sin((x0 + x1) * 0.15 + t) * 1.8;
        S.xpr(x0, x1 + 0.2, circle(e + 1, 3, 3), skin);
      }
    }
    S.xpr(-23, 23, circle(-6, 10, 10.4), skin, spiral(-6, 10, 10.4));
    S.ink([-20, -5, 20.6], [20, -5, 20.6], "v", 3);
    S.ink([-20, 2.6, 17], [18, 2.6, 17], "3", 3);
    if (u < 0.15) {
      S.xpr(-4, 3, circle(-6, 10, 11.4), m("12233"), (x, y, z, nx) => nx > 0.9 ? null : x > -1 && x < 0.4 ? m("4") : m("12233"));
      S.ball([-0.5, 4.8, 13], 3.2, m("12344"));
      S.chain([[-0.5, 6, 14], [-7, 5, 19]], 1.8, 1, m("3"));
      S.chain([[-0.5, 6, 14], [6, 5, 19]], 1.8, 1, m("3"));
      S.chain([[-0.5, 7, 12], [-4, 10, 1]], 1.4, 1, m("2"));
      S.chain([[-0.5, 7, 12], [5, 10, 1.5]], 1.4, 1, m("3"));
    } else {
      S.chain([[-2, -6, 22], [-9 - u * 6, -7, 24 - u * 2], [-24, -4 + u * 8, 24 - u * 21]], 1.5, 1, m("3"));
      S.chain([[2, -6, 22], [10 + u * 6, -8, 24 - u * 2], [26, -3 + u * 8, 24 - u * 21]], 1.5, 1, m("2"));
    }
    if (f < 8) S.spark([-12, -2, 21], f < 4 ? 2 : 1, "W", "v");
    if (f >= 22 && f < 30) S.spark([10, 14, 5], f < 26 ? 2 : 1, "W", "v");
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
return parchment_roll_iso;
},
function(){
const ice_resurfacer_iso = (() => {
  // 氷を整える製氷車　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 42, OY = 50, K = 0.742;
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
    const x = Math.sin(t) * 3;
    const bob = f % 12 < 6 ? 0 : 0.8;
    // 氷の面と後ろに残る濡れた帯
    S.box(-32, 27, -16, 16, 0, 3, m("DDEvv"), (px, py, pz, nx, ny, nz) => {
      if (nz < 0.5) return m("CDEEv");
      if (px < -12 + x && Math.abs(py) < 11.5) {
        const g = ((px * 1.0 + py * 0.3 + f * 0.5) % 12 + 12) % 12;
        return g < 1.6 && Math.abs(py % 5) < 2.5 ? f1("W") : f1("D");
      }
      return (px - py + 100) % 23 < 1 ? f1("E") : f1("v");
    });
    // 後ろの整氷装置
    S.box(x - 22, x - 16, -12, 12, 3.4, 9, m("JLMNO"));
    S.box(x - 23, x - 15, -13, 13, 3, 5, m("xyyzz"));
    S.ink([x - 19, 12.5, 9], [x - 14, 10, 12], "J", 3);
    // 車体
    const body = (px, py, pz, nx, ny, nz) => {
      const z = pz - bob;
      if (nz > 0.5) return m("NOvvW");
      if (z > 12 && z < 17) return m("ABCDD");
      if (z >= 17 && z < 18.4) return m("o");
      return z < 9 ? m("JLLMM") : m("NOvvv");
    };
    S.box(x - 15, x + 23, -11, 11, 6, 21 + bob, m("NOvvW"), body);
    S.frus(x + 13, 0, 21 + bob, 32 + bob, 10, 11, 8.5, 9.5, m("NOvvW"));
    for (const z of [24, 28]) S.ink([x + 7, 11.6, z + bob], [x + 18, 11.6, z + bob], "M", 3);
    S.ball([x + 23.4, 6, 16 + bob], 1.8, m("p"));
    S.ball([x + 23.4, -6, 16 + bob], 1.8, m("p"));
    // 運転手と席
    S.box(x - 14, x - 10, -6, 4, 21 + bob, 31 + bob, m("xyyzz"));
    S.ell(x - 6, -1, 26 + bob, 5, 5.5, 6.5, m("abcde"));
    S.ball([x - 5, -1, 35 + bob], 5, m("UUVXX"));
    S.ell(x - 5.5, -1.4, 38.4 + bob, 5.8, 5.8, 3, m("ABBCD"));
    S.box(x - 2, x + 3, -3.5, 1.5, 37 + bob, 38.6 + bob, m("A"));
    S.ball([x - 1, 2.6, 35 + bob], 1.1, f1("x"));
    S.chain([[x - 4, 4, 28 + bob], [x + 2, 3, 26 + bob]], 2, 1.8, m("c"));
    S.chain([[x + 3, 1, 21 + bob], [x + 3, 1, 27 + bob]], 1, 1, m("J"));
    S.ball([x + 3, 2, 27 + bob], 2, m("yzzLM"));
    // 車輪
    const wheel = (cx, y0, y1) => {
      const p = [];
      for (let i = 0; i < 16; i++) p.push([cx + Math.cos(i * TAU / 16) * 7, 10 + Math.sin(i * TAU / 16) * 7]);
      const a = -f * TAU / 12;
      S.fpr(y0, y1, p, m("xxyzL"), (px, py, pz, nx, ny) => {
        const d = Math.hypot(px - cx, pz - 10);
        if (ny < 0.9 || d > 4) return m("xyyzL");
        const q = Math.abs((px - cx) * Math.sin(a) - (pz - 10) * Math.cos(a));
        return q < 0.8 && d > 1 ? f1("J") : f1(d < 1.2 ? "O" : "N");
      });
    };
    wheel(x - 7, 9, 13.5);
    wheel(x + 14, 9, 13.5);
    // 回る黄色い灯
    const k = Math.floor(f / 3) % 4;
    S.box(x + 9, x + 17, -4, 4, 32 + bob, 34 + bob, m("J"));
    S.ell(x + 13, 0, 36.5 + bob, 3.4, 3.4, 4, m("mnopp"));
    S.dot([x + 12 + [0, 2, 4, 2][k] * 0.6, 3, 39 + bob], k === 2 ? "n" : "v", 1, 3);
    if (k === 0) for (let i = 0; i < 4; i++) S.dot([x + 6 - i, 3 + i, 37 + bob + (i > 1 ? 1 : 0)], "o");
    if (k === 2) for (let i = 0; i < 4; i++) S.dot([x + 19 + i, -3 - i, 37 + bob + (i > 1 ? 1 : 0)], "o");
    if (k % 2) { S.dot([x + 13, 0, 44 + bob], "o", 1, 2); S.dot([x + 9, 3, 42 + bob], "o"); S.dot([x + 17, -3, 42 + bob], "o"); }
    S.spark([-27, 12, 5], f % 16 < 4 ? 1 : 0, "W");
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
return ice_resurfacer_iso;
},
function(){
const hanging_temple_iso = (() => {
  // 断崖に浮かぶ懸空の寺　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 39, OY = 56, K = 0.683;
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
    // 切り立つ岩壁
    const rock = (x, y, z) => (y * 1.2 + x * 0.7 + Math.sin(z * 0.25) * 4 + 100) % 10 < 3.4 ? m("3") : m("4");
    S.frus(-18, 0, 0, 30, 9, 18, 8, 17, m("4"), rock);
    S.frus(-18.5, -1, 30, 50, 8, 17, 6.5, 14, m("4"), rock);
    S.frus(-19, -5, 49, 57, 6, 9, 4, 6, m("4"), rock);
    S.frus(-16, 13, 0, 22, 9, 7, 6, 5, m("3"));
    S.frus(-15, -13, 0, 36, 7, 7, 4, 4, m("3"), rock);
    for (const [x, y, z, r] of [[-19, -5, 57, 5.4], [-17, 10, 50.5, 4.6], [-11, 16, 22, 3.6], [-12, -16, 36, 3.4]]) S.ell(x, y, z, r, r, r * 0.55, m("6789" + "9"));
    S.ink([-9.6, 6, 8], [-10, 9, 26], "2", 4);
    S.ink([-10, -10, 36], [-11, -7, 48], "2", 4);
    // 支える細い柱と梁
    for (const [x, y] of [[9, 10], [9, 0], [9, -10]]) {
      S.chain([[x, y, 8 - (y === 0 ? 4 : 0)], [x, y, 22]], 1.3, 1.3, m("b"));
      S.chain([[x, y, 13], [-9, y, 20]], 0.9, 0.9, m("a"));
    }
    const floor = (x0, x1, y0, y1, z) => {
      S.box(x0 - 1, x1 + 2, y0 - 2, y1 + 2, z, z + 2, m("abcde"));
      S.box(x0, x1, y0, y1, z + 2, z + 11, m("abcde"), (x, y, q, nx, ny, nz) => {
        const s = nx > 0.5 ? y : x;
        const u = (s + 100) % 6;
        if (q > z + 3 && q < z + 9 && u > 1.2 && u < 4.8) return u < 2.4 ? f1("1") : m("o");
        return m("abcde");
      });
      for (let y = y0 - 1; y <= y1 + 1; y += 4) S.chain([[x1 + 2, y, z + 2], [x1 + 2, y, z + 5]], 0.8, 0.8, m("d"));
      S.chain([[x1 + 2, y0 - 2, z + 5], [x1 + 2, y1 + 2, z + 5]], 0.8, 0.8, m("d"));
    };
    const roof = (cx, z, hx, hy) => {
      const tile = (x, y, q, nx, ny) => (Math.abs(nx) > Math.abs(ny) ? y + 100 : x + 100) % 3.6 < 1.3 ? m("F") : m("FGGHI");
      S.box(cx - hx, cx + hx, -hy, hy, z, z + 1.4, m("mnopp"));
      S.frus(cx, 0, z + 1.4, z + 6, hx, hy, hx - 6, hy - 6, m("FGGHI"), tile);
      S.chain([[cx, -hy + 6, z + 6.4], [cx, hy - 6, z + 6.4]], 1.2, 1.2, m("mnopv"));
    };
    floor(-10, 8, -12, 12, 20);
    roof(0, 31, 13, 17);
    floor(-10, 4, -8, 8, 35);
    roof(-3, 46, 11, 13);
    S.ball([-3, 0, 55], 2.2, m("o"));
    S.ball([-3, 0, 58], 1.4, m("mnopv"));
    // 軒の鈴
    [[13, 17, 31], [13, -17, 31], [8, 13, 46], [8, -13, 46]].forEach(([x, y, z], i) => {
      const s = Math.sin(t * 2 + i * 1.6) * 1.6;
      S.ink([x, y, z], [x + s * 0.5, y - s * 0.5, z - 3], "n", 3);
      S.cyl(x + s * 0.5, y - s * 0.5, z - 6, z - 3, 2, 1.2, m("mnopv"));
      if (Math.abs(s) > 1.4) S.dot([x + s, y - s, z - 6], "p");
    });
    // 下を流れる雲
    const a = f / 48 * 72;
    for (const [off, x, z, w] of [[0, 14, 5, 7], [24, 18, 1, 8], [48, 10, 7, 6], [60, 20, 9, 4.5]]) {
      const y = ((off + a) % 72) - 36;
      const k = Math.min(1, (36 - Math.abs(y)) / 12);
      if (k < 0.25) continue;
      const r = w * k, cloud = m("MNOvW");
      S.ell(x, -y * 0.75, z, r * 0.8, r, 3 * k, cloud);
      S.ell(x - 1, -y * 0.75 - r * 0.5, z + 1.5, r * 0.55, r * 0.6, 3 * k, cloud);
      S.ell(x + 1, -y * 0.75 + r * 0.7, z - 0.6, r * 0.5, r * 0.6, 2.2 * k, cloud);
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
return hanging_temple_iso;
},
function(){
const water_displacement_iso = (() => {
  // 水上置換の気体集め　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 53, K = 0.784;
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
    const u = f < 40 ? f / 40 : 1 - (f - 40) / 8;
    const gas = 45 - (5 + u * 22);
    // 台と水槽
    S.box(-24, 24, -19, 19, 0, 3, m("12345"));
    S.box(-21, 21, -16, 16, 3, 4, f1("C"), () => f1("C"));
    const water = (x, y, z) => {
      const h = 19 + Math.sin((x - y) * 0.5 + t * 2) * 0.7;
      if (z > h + 1.2) return f1(z > 24.6 ? "W" : "v");
      return z > h ? f1("W") : f1(z < 10 ? "C" : "D");
    };
    S.box(-21, -20, -16, 16, 4, 26, m("D"), water);
    S.box(-21, 21, -16, -15, 4, 26, m("D"), water);
    // ゴム管と栓
    const tube = m("hijkk");
    S.chain([[-22, 14, 44], [-20, 13, 30], [-15, 11, 14], [-10, 7, 6], [-2, 3, 5], [2, 0, 7]], 1.9, 1.9, tube, null, 1.1);
    S.cyl(-22, 14, 43, 50, 3, 3.4, m("23445"));
    // 伏せた瓶
    const glass = (x, y, z, nx, ny) => {
      const front = nx * 0.5 + ny * 0.85;
      if (Math.abs(z - gas) < 0.9) return f1("W");
      if (z < 19 && z > 17.6) return f1("W");
      if (front > 0.9 && nx < 0.3 && z > 9 && z < 42) return f1("W");
      if (z > gas) return m("DEEvv");
      return z < 19 ? m("ABCCD") : m("BCCDD");
    };
    S.cyl(2, 0, 8, 13, 4.4, 4.4, m("BCCDD"), glass);
    S.cyl(2, 0, 13, 17, 4.4, 10.5, m("BCCDD"), glass);
    S.cyl(2, 0, 17, 44, 10.5, 10.5, m("BCCDD"), glass);
    S.ell(2, 0, 44, 10.5, 10.5, 5, m("BCCDD"), glass);
    if (f < 42) {
      for (let i = 0; i < 4; i++) {
        const age = (f + i * 3) % 12;
        const z = 10 + age * (gas - 11) / 12;
        const w = Math.sin(age * 0.9 + i * 2) * 2.6;
        const p = [2 + 8 + w, 7 - w, z];
        const big = i % 2 ? 3 : 2;
        S.dot(p, "W", big);
        if (i % 2) S.dot([p[0], p[1], p[2] - 1], "D");
      }
    }
    // ガラスの手前の枠
    const frame = [[21, -16], [21, 16], [-21, 16]];
    S.ink([21, -16, 26], [21, 16, 26], "v", 99);
    S.ink([21, 16, 26], [-21, 16, 26], "O", 99);
    for (const [x, y] of frame) S.ink([x, y, 4], [x, y, 26], "E", 99);
    S.ink([21, -16, 4], [21, 16, 4], "E", 99);
    S.ink([21, 16, 4], [-21, 16, 4], "E", 99);
    S.ink([-17, 16, 22], [-17, 16, 8], "v", 99);
    S.ink([21, 11, 22], [21, 11, 14], "E", 99);
    if (gas < 30) S.spark([4, 9, 42], f % 16 < 4 ? 2 : 0, "W", "v");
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
return water_displacement_iso;
},
function(){
const bingata_dress_iso = (() => {
  // 紅型の琉球衣装　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 39, OY = 62, K = 0.821;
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
    const s = Math.sin(t) * 2.5;
    const flowers = [[-6, 17], [8, 6], [-20, 29], [20, 27], [6, 31]];
    const waves = [[6, 20], [-7, 6], [-19, 20], [19, 36]];
    const cloth = (x, y, z) => {
      for (const [cx, cz] of flowers) {
        const d = Math.hypot(x - cx, z - cz);
        if (d < 1.4) return f1("p");
        if (d < 3.2 + Math.cos(Math.atan2(z - cz, x - cx) * 5) * 0.8) return m("abcde");
      }
      for (const [cx, cz] of waves) {
        const d = Math.hypot(x - cx, (z - cz) * 1.5);
        if (z >= cz - 1 && ((d > 3.4 && d < 5) || d < 1.6)) return m("ABCDE");
      }
      return Math.sin((x + s * 0.4) * 0.55) > 0.8 ? m("p") : m("nnopp");
    };
    // 台と衣
    S.box(-16, 16, -7, 7, -3, 0, m("12345"));
    S.fpr(-3.4, 3.4, [[-14 + s * 0.3, 1], [14 + s * 0.3, 1], [10, 38], [-10, 38]], m("nnopp"), cloth);
    const up = s * 0.8;
    S.fpr(-2.6, 2, [[-9, 38], [-28, 37 + up], [-29, 20 + up - s * 0.4], [-17, 18 + up], [-10, 26]], m("nnopp"), cloth);
    S.fpr(-2.6, 2, [[9, 38], [28, 37 - up], [29, 20 - up + s * 0.4], [17, 18 - up], [10, 26]], m("nnopp"), cloth);
    S.ink([-28, 2.4, 21 + up], [-18, 2.4, 19 + up], "c", 2);
    S.ink([28, 2.4, 21 - up], [18, 2.4, 19 - up], "c", 2);
    // 襟と帯
    S.fpr(3.4, 4.6, [[-7, 38], [-2.5, 38], [3.5, 24], [0, 22]], m("abcde"));
    S.fpr(3.4, 4.2, [[7, 38], [2.5, 38], [-1.5, 30], [1, 27]], m("bcdde"));
    S.ink([-2, 5, 37], [3, 5, 25], "v", 2);
    S.box(-12, 12, -4.4, 5, 13, 18, m("ABCDD"), (x, y, z) => Math.abs(z - 15.5) < 0.7 ? f1("o") : m("ABCDD"));
    // 花笠
    const hb = Math.sin(t * 2) > 0.5 ? 0 : 1;
    const hz = 44 + hb;
    S.cyl(0, 0, hz, hz + 2, 16, 17, m("abcde"), (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y), a = Math.atan2(y, x);
        if (r > 14.6) return f1("p");
        return Math.floor((a + 4) * 2.6) % 2 ? m("c") : m("d");
      }
      return Math.floor((Math.atan2(y, x) + 4) * 7) % 2 ? m("c") : m("D");
    });
    S.cyl(0, 0, hz + 2, hz + 7, 10, 4, m("bcdde"));
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      S.ball([Math.cos(a) * 4, Math.sin(a) * 4, hz + 8], 2.8, m("QRRSS"));
    }
    S.ball([0, 0, hz + 10], 2, m("p"));
    S.chain([[-8, 7, hz], [-9, 6, hz - 6]], 0.9, 0.9, m("c"));
    S.chain([[8, 5, hz], [10, 4, hz - 6]], 0.9, 0.9, m("c"));
    // 舞う花びら
    for (let i = 0; i < 4; i++) {
      const p = (f + i * 12) % 48;
      const x = [-25, 24, -22, 25][i] + Math.sin(p * 0.3 + i) * 3;
      const z = [56, 58, 14, 12][i] - p * 0.25;
      S.dot([x, 0, z], "R", 2, 1); S.dot([x + 0.5, -0.5, z - 1], "Q");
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
return bingata_dress_iso;
},
function(){
const achilles_tendon_iso = (() => {
  // アキレス腱　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 39, OY = 56, K = 0.75;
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
    const u = (1 - Math.cos(t * 2)) / 2;
    const a = u * 0.36;
    const tense = u > 0.6;
    S.box(-22, 26, -11, 12, -4, 0, m("LMNOO"));
    const P = [19, 0, 2];
    const R = (x, y, z) => [P[0] + (x - P[0]) * Math.cos(a) + (z - P[2]) * Math.sin(a), y, P[2] - (x - P[0]) * Math.sin(a) + (z - P[2]) * Math.cos(a)];
    const skin = m("TUVVX");
    const heel = R(-13, 0, 8), ankle = R(-4, 0, 16);
    // すね
    S.chain([[ankle[0] - 2, 0, 53], [ankle[0] - 1, 0, 40], [ankle[0], 0, ankle[2] + 9], [ankle[0], 0, ankle[2]]], 9, 6, skin, null, 1.6);
    // 足
    S.xf(Ry(a), P);
    S.ell(-9, 0, 9, 9, 7.4, 8, skin);
    S.ell(-13, 3, 7.4, 7, 6.6, 6.6, skin);
    S.chain([[-7, 0, 10], [4, 0, 8], [16, 0, 4.5]], 8, 4.4, skin, null, 1.5);
    S.xf(null);
    S.ball(ankle, 7, skin);
    S.ell(20, 2, 3.4, 5.4, 4.4, 3.2, m("UVVXX"));
    S.ell(22, -4, 3, 4.4, 3, 2.8, skin);
    S.dot([24, 5, 5.4], "v", 2);
    S.ink([17, 7, 6], [17, 6, 1], "U", 4);
    S.ball([ankle[0] + 2, 6.4, ankle[2] + 1], 2, m("UVVXX"));
    // ふくらはぎの筋肉
    const cx = ankle[0] - 7, cz = 41 + u * 3;
    S.ell(cx, 4, cz, 6.4 + u * 1.6, 7 + u, 11 - u * 1.6, m("abcde"), (x, y, z) => Math.abs(x - cx - (z - cz) * 0.12) < 0.9 || (y > 9 && Math.abs(x - cx + 3) < 0.8) ? m("b") : m("abcde"));
    // 腱
    const top = [cx - 1, 8, cz - 8], end = [heel[0] - 1, 6, heel[2] + 7];
    const mid = [(top[0] + end[0]) / 2 + (1 - u) * 3.4, 9, (top[2] + end[2]) / 2];
    const col = tense ? m("NOvWW") : m("sttuv");
    S.chain([top, mid], 3.6 - u * 0.6, 2.6 - u * 0.6, col, null, 1.1);
    S.chain([mid, end], 2.6 - u * 0.6, 3.2, col, null, 1.1);
    S.ink([top[0], 12, top[2]], [mid[0], 12.4, mid[2]], tense ? "W" : "v", 3);
    S.ink([mid[0], 12.4, mid[2]], [end[0], 11, end[2]], tense ? "W" : "v", 3);
    if (tense) {
      const k = Math.floor(f / 2) % 2;
      for (let j = 0; j < 3; j++) {
        S.dot([mid[0] - 8 - j - k, 9, mid[2] + 5 + j], "o", 2, 1);
        S.dot([mid[0] - 9 - j - k, 9, mid[2]], "p", 2, 1);
        S.dot([mid[0] - 8 - j - k, 9, mid[2] - 5 - j], "o", 2, 1);
      }
    }
    if (u > 0.85) S.spark([end[0] - 6, 9, end[2] - 2], 1, "p");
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
return achilles_tendon_iso;
}
]);
