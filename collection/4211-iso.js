window.pixelBatch("4211-iso",[
function(){
const nightjar_bird_iso = (() => {
  // ヨタカ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  const rc = {};
  function ramp(h, dk) {
    const key = h + (dk || "");
    if (rc[key]) return rc[key];
    const b = rgb(h), d = dk || 0.52, D = [52, 20, 56], L = [255, 248, 224];
    return (rc[key] = [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack));
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function noise(a, b, c) {
    const n = Math.sin(Math.floor(a) * 127.1 + Math.floor(b) * 311.7 + Math.floor(c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 画面基準の配置：u=右、v=手前、z=高さ
  function P(u, v, z) { return [(v + u) * 0.7071, (v - u) * 0.7071, z]; }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 8); i++) { const t = i / (n || 8); p.push(lerp(lerp(a, b, t), lerp(b, c, t), t)); }
    return p;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.91 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, G = null, gid = 0, curId = 0, OX = 40, OY = 56, K = 1; // K=画面への拡大率
  function add(k, o) {
    o.k = k;
    let M = curM, t = curT || [0, 0, 0];
    if (G) { M = M ? mul(G, M) : G; t = mv(G, t); }
    o.M = M; o.t = t; o.id = curId || ++gid;
    if (M) { const w = mv(M, o.c); o.bc = [w[0] + t[0], w[1] + t[1], w[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    let v = p;
    if (curM) { const w = mv(curM, v); v = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
    return G ? mv(G, v) : v;
  }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1]) + 0.001), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) + 0.001), w[0] + w[1] + w[2]];
  }
  function set2(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function setD(x, y, c, d) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && dep[y * size + x] <= d) px[y * size + x] = c; }

  const S = {
    yaw(a) { G = a ? Rz(a) : null; },
    // pivot を中心に M で回し、さらに move だけ動かす
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    group(fn) { const old = curId; curId = old || ++gid; fn(); curId = old; },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平面上の凸多角形に厚みを付けた板。o=原点、u・v=面の向き
    slab(o, u, v, pts, th, mat, pat) {
      u = unit(u); v = unit(v);
      const n = unit(cross(u, v));
      const q = pts.map(p => [o[0] + u[0] * p[0] + v[0] * p[1], o[1] + u[1] * p[0] + v[1] * p[1], o[2] + u[2] * p[0] + v[2] * p[1]]);
      const c = [0, 0, 0];
      for (const p of q) for (let k = 0; k < 3; k++) c[k] += p[k] / q.length;
      const dn = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      const pl = [n[0], n[1], n[2], dn + th / 2, -n[0], -n[1], -n[2], th / 2 - dn];
      let r = 0;
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        let m = unit(cross(sub(b, a), n));
        if (m[0] * (c[0] - a[0]) + m[1] * (c[1] - a[1]) + m[2] * (c[2] - a[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * a[0] + m[1] * a[1] + m[2] * a[2]);
        r = Math.max(r, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]));
      }
      add(0, { pl, c, r: r + th, mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, top) { // 楕円体。top より上は平らに切る
      add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, top });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); const l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
        const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const p = lerp(pts[i], pts[i + 1], seg[i] ? Math.min(1, d / seg[i]) : 0);
          S.ball(p, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    // ここから下は立体を描いた後に重ねる小物。3D座標は手前の立体に隠れる
    stamp(p, rows, map, tol) {
      const q = proj(p), d = q[2] + (tol === undefined ? 4 : tol);
      over.push(() => {
        const x0 = q[0] - (rows[0].length >> 1), y0 = q[1] - (rows.length >> 1);
        rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) setD(x0 + i, y0 + j, C(map[row[i]]), d); });
      });
    },
    line(a, b, color, tol) {
      const p = proj(a), q = proj(b), t = tol === undefined ? 4 : tol;
      over.push(() => {
        const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) || 1, c = C(color);
        for (let i = 0; i <= n; i++) setD(Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + t);
      });
    },
    path(pts, color, tol) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, tol); },
    // 画面座標の丸の集まり（湯気・しずく・泡など）
    blob(list, fill, edge) {
      over.push(() => {
        const inside = (x, y) => list.some(q => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) <= q[2] * q[2] + 0.3);
        let a = 99, b = 99, c = -99, d = -99;
        for (const q of list) { a = Math.min(a, q[0] - q[2]); b = Math.min(b, q[1] - q[2]); c = Math.max(c, q[0] + q[2]); d = Math.max(d, q[1] + q[2]); }
        for (let y = Math.floor(b) - 1; y <= Math.ceil(d) + 1; y++) {
          for (let x = Math.floor(a) - 1; x <= Math.ceil(c) + 1; x++) {
            if (inside(x, y)) set2(x, y, C(fill));
            else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) set2(x, y, C(edge));
          }
        }
      });
    },
    dot(x, y, color) { over.push(() => set2(x, y, C(color))); },
    steam(p, f, off, h) {
      const q = proj(p), t = (f / N * 2 + off) % 1, r = 1 + 2.2 * Math.sin(t * Math.PI);
      const x = Math.round(q[0] + Math.sin(t * TAU + off * 9) * 2.5), y = Math.round(q[1] - t * h);
      S.blob([[x, y, r], [x + Math.round(r * 0.8), y - Math.round(r * 0.8), r * 0.65]], "#f4f7ff", "#9aa4c6");
    },
    // +X を向いた頭（中心h・半径r）に目とほほ紅を置く
    face(h, r, closed) {
      for (const sg of [-1, 1]) {
        const e = [h[0] + r * 0.92, h[1] + sg * r * 0.4, h[2] - 0.5];
        if (closed) S.stamp(e, ["KKK"], { K: "#251728" }, 7);
        else S.stamp(e, ["WK", "KK", "KK"], { K: "#251728", W: "#ffffff" }, 7);
        S.stamp([h[0] + r * 0.76, h[1] + sg * r * 0.64, h[2] - r * 0.38], ["aa"], { a: "#ff8c82" }, 5);
      }
    },
    sparkle(p, f, off, color) {
      const t = (f + off) % 24;
      if (t >= 9) return;
      const q = proj(p), r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t], c = color || "#ffe680";
      over.push(() => {
        for (let k = 1; k <= r; k++) { set2(q[0] - k, q[1], C(c)); set2(q[0] + k, q[1], C(c)); set2(q[0], q[1] - k, C(c)); set2(q[0], q[1] + k, C(c)); }
        set2(q[0], q[1], C("#ffffff"));
      });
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      if (p.top !== undefined && oz + s * dz > p.top) {
        s = (p.top - oz) / dz;
        const a = x + s * ex, b = y + s * ey, d = z + s * ez;
        if (a * a + b * b + d * d > 1) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; G = null; gid = 0; curId = 0;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目（手前の部品の縁の外側）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 5, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const fn of over) fn();
    ctx.putImageData(img, 0, 0);
  }

  const feather = ramp("#8a6a50"), featD = ramp("#544034"), featL = ramp("#c4a882"), pale = ramp("#eddcb8", 0.4), wood = ramp("#845630"), moss = ramp("#4e8a32"), foot = ramp("#d99a7a");
  const beak = ramp("#7a5c48"), mouth = ramp("#8a1e34"), tongue = ramp("#ff7a8a");
  function build(f, ph) {
    OY = 48; K = 0.91; OX = 39;
    const bark = (x, y, z) => { const n = noise(x / 2.4, y / 1.4, z / 1.4); return n < 0.24 ? featD : n > 0.77 ? featL : feather; };
    S.yaw(0.12);
    S.chain([[-31, 0, 4], [30, 0, 6]], 4.8, 4.2, wood, (x, y, z) => (noise(x / 5, y / 1.3, z / 1.3) > 0.78 ? featD : wood));
    S.chain([[-20, -2, 4], [-25, -10, 9]], 2.4, 1.6, wood);
    S.chain([[20, 2, 4], [23, 11, 1]], 2.4, 1.6, wood);
    S.ball([23, 12, 2], 3, moss);
    // 尾
    S.slab([-19, 1, 13], [1, 0, 0.14], [0, 1, 0], [[-14, -5], [4, -7], [4, 6], [-13, 6]], 3, feather,
      (x) => (((Math.floor(x / 3) % 2) + 2) % 2 ? featD : feather));
    const br = Math.sin(ph * 2) * 0.6 + 0.4;
    S.ell(-4, 0, 16 + br * 0.5, 20, 11, 10 + br, feather, bark);
    for (const sg of [-1, 1]) {
      S.group(() => {
        S.ell(-7, sg * 9.4, 17 + br, 15, 3.6, 7, featD, (x, y, z) => {
          const a = ((x + (z - 17) * 1.4) % 7 + 7) % 7;
          return a < 1.3 ? pale : a < 3.5 ? featD : bark(x, y, z);
        });
        S.chain([[-16, sg * 9, 13], [-27, sg * 5, 11]], 3, 1.2, featD);
      });
    }
    const H = [14, 0, 23 + br];
    S.ell(H[0], H[1], H[2], 11, 11, 10, feather, bark);
    S.slab([H[0] - 1, 6, H[2] + 8], [1, 0.2, 0], [0, 0.2, 1], [[-4, 0], [3, 0], [-3, 7]], 2.4, featD);
    S.slab([H[0] - 1, -6, H[2] + 8], [1, -0.2, 0], [0, -0.2, 1], [[-4, 0], [3, 0], [-3, 7]], 2.4, featD);
    S.chain([[H[0] + 8, 8, H[2] - 3], [H[0] + 1, 11, H[2] - 3.5]], 1.3, 1.3, pale);
    // 大きな口
    const m = Math.max(0, Math.min(1, (f - 16) / 5, (36 - f) / 5));
    const up = m * 5, dn = m * 7;
    const jx = H[0] + 7, jz = H[2] - 3;
    if (m > 0) S.ell(jx + 2, 0, jz - dn * 0.3, 5, 6, 1 + (up + dn) * 0.42, mouth);
    if (m > 0.5) S.ell(jx + 4.5, 0, jz - dn * 0.6, 3.4, 3, 1.4, tongue);
    S.group(() => {
      S.ell(jx + 2, 0, jz + 1 + up * 0.6, 7, 6.6, 2.2, beak);
      S.chain([[jx + 6, 0, jz + 1.5 + up], [jx + 11, 0, jz + up * 1.1]], 2, 0.9, beak);
    });
    S.ell(jx + 1.5, 0, jz - 1.4 - dn, 6.5, 6, 1.7, featL);
    for (const sg of [-1, 1]) S.path([[jx + 5, sg * 6, jz + 2 + up], [jx + 11, sg * 10, jz + 7 + up]], "#33241f");
    // 目（片目を開く）
    const open = Math.max(0, Math.min(1, (f - 6) / 3, (42 - f) / 3));
    const eye = [H[0] + 6.6, 8.2, H[2] + 3];
    if (open < 0.34) {
      S.stamp(eye, ["a.....a", ".aaaaa."], { a: "#251728" }, 9);
      S.stamp([eye[0], eye[1], eye[2] + 3], [".aaaaa."], { a: "#eddcb8" }, 9);
    } else if (open < 0.75) {
      S.stamp(eye, [".KKKKK.", "KOOKKOK", ".KKKKK."], { K: "#251728", O: "#ffb21e" }, 9);
    } else {
      S.stamp(eye, ["..KKK..", ".KOOOK.", "KOWKKOK", "KOKKKOK", "KOKKKOK", ".KOOOK.", "..KKK.."], { K: "#251728", O: "#ffb21e", W: "#ffffff" }, 9);
    }
    S.stamp([H[0] + 10.5, -3.5, H[2] + 3], [".KK", "KOK", "KKK"], { K: "#251728", O: "#c4822c" }, 5);
    for (const x of [-4, 8]) S.chain([[x, 4, 9], [x + 2, 4.5, 8]], 1.8, 1.8, foot);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nightjar_bird_iso;
},
function(){
const serval_cat_iso = (() => {
  // サーバル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  const rc = {};
  function ramp(h, dk) {
    const key = h + (dk || "");
    if (rc[key]) return rc[key];
    const b = rgb(h), d = dk || 0.52, D = [52, 20, 56], L = [255, 248, 224];
    return (rc[key] = [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack));
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function noise(a, b, c) {
    const n = Math.sin(Math.floor(a) * 127.1 + Math.floor(b) * 311.7 + Math.floor(c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 画面基準の配置：u=右、v=手前、z=高さ
  function P(u, v, z) { return [(v + u) * 0.7071, (v - u) * 0.7071, z]; }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 8); i++) { const t = i / (n || 8); p.push(lerp(lerp(a, b, t), lerp(b, c, t), t)); }
    return p;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.91 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, G = null, gid = 0, curId = 0, OX = 40, OY = 56, K = 1; // K=画面への拡大率
  function add(k, o) {
    o.k = k;
    let M = curM, t = curT || [0, 0, 0];
    if (G) { M = M ? mul(G, M) : G; t = mv(G, t); }
    o.M = M; o.t = t; o.id = curId || ++gid;
    if (M) { const w = mv(M, o.c); o.bc = [w[0] + t[0], w[1] + t[1], w[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    let v = p;
    if (curM) { const w = mv(curM, v); v = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
    return G ? mv(G, v) : v;
  }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1]) + 0.001), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) + 0.001), w[0] + w[1] + w[2]];
  }
  function set2(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function setD(x, y, c, d) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && dep[y * size + x] <= d) px[y * size + x] = c; }

  const S = {
    yaw(a) { G = a ? Rz(a) : null; },
    // pivot を中心に M で回し、さらに move だけ動かす
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    group(fn) { const old = curId; curId = old || ++gid; fn(); curId = old; },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平面上の凸多角形に厚みを付けた板。o=原点、u・v=面の向き
    slab(o, u, v, pts, th, mat, pat) {
      u = unit(u); v = unit(v);
      const n = unit(cross(u, v));
      const q = pts.map(p => [o[0] + u[0] * p[0] + v[0] * p[1], o[1] + u[1] * p[0] + v[1] * p[1], o[2] + u[2] * p[0] + v[2] * p[1]]);
      const c = [0, 0, 0];
      for (const p of q) for (let k = 0; k < 3; k++) c[k] += p[k] / q.length;
      const dn = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      const pl = [n[0], n[1], n[2], dn + th / 2, -n[0], -n[1], -n[2], th / 2 - dn];
      let r = 0;
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        let m = unit(cross(sub(b, a), n));
        if (m[0] * (c[0] - a[0]) + m[1] * (c[1] - a[1]) + m[2] * (c[2] - a[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * a[0] + m[1] * a[1] + m[2] * a[2]);
        r = Math.max(r, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]));
      }
      add(0, { pl, c, r: r + th, mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, top) { // 楕円体。top より上は平らに切る
      add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, top });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); const l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
        const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const p = lerp(pts[i], pts[i + 1], seg[i] ? Math.min(1, d / seg[i]) : 0);
          S.ball(p, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    // ここから下は立体を描いた後に重ねる小物。3D座標は手前の立体に隠れる
    stamp(p, rows, map, tol) {
      const q = proj(p), d = q[2] + (tol === undefined ? 4 : tol);
      over.push(() => {
        const x0 = q[0] - (rows[0].length >> 1), y0 = q[1] - (rows.length >> 1);
        rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) setD(x0 + i, y0 + j, C(map[row[i]]), d); });
      });
    },
    line(a, b, color, tol) {
      const p = proj(a), q = proj(b), t = tol === undefined ? 4 : tol;
      over.push(() => {
        const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) || 1, c = C(color);
        for (let i = 0; i <= n; i++) setD(Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + t);
      });
    },
    path(pts, color, tol) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, tol); },
    // 画面座標の丸の集まり（湯気・しずく・泡など）
    blob(list, fill, edge) {
      over.push(() => {
        const inside = (x, y) => list.some(q => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) <= q[2] * q[2] + 0.3);
        let a = 99, b = 99, c = -99, d = -99;
        for (const q of list) { a = Math.min(a, q[0] - q[2]); b = Math.min(b, q[1] - q[2]); c = Math.max(c, q[0] + q[2]); d = Math.max(d, q[1] + q[2]); }
        for (let y = Math.floor(b) - 1; y <= Math.ceil(d) + 1; y++) {
          for (let x = Math.floor(a) - 1; x <= Math.ceil(c) + 1; x++) {
            if (inside(x, y)) set2(x, y, C(fill));
            else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) set2(x, y, C(edge));
          }
        }
      });
    },
    dot(x, y, color) { over.push(() => set2(x, y, C(color))); },
    steam(p, f, off, h) {
      const q = proj(p), t = (f / N * 2 + off) % 1, r = 1 + 2.2 * Math.sin(t * Math.PI);
      const x = Math.round(q[0] + Math.sin(t * TAU + off * 9) * 2.5), y = Math.round(q[1] - t * h);
      S.blob([[x, y, r], [x + Math.round(r * 0.8), y - Math.round(r * 0.8), r * 0.65]], "#f4f7ff", "#9aa4c6");
    },
    // +X を向いた頭（中心h・半径r）に目とほほ紅を置く
    face(h, r, closed) {
      for (const sg of [-1, 1]) {
        const e = [h[0] + r * 0.92, h[1] + sg * r * 0.4, h[2] - 0.5];
        if (closed) S.stamp(e, ["KKK"], { K: "#251728" }, 7);
        else S.stamp(e, ["WK", "KK", "KK"], { K: "#251728", W: "#ffffff" }, 7);
        S.stamp([h[0] + r * 0.76, h[1] + sg * r * 0.64, h[2] - r * 0.38], ["aa"], { a: "#ff8c82" }, 5);
      }
    },
    sparkle(p, f, off, color) {
      const t = (f + off) % 24;
      if (t >= 9) return;
      const q = proj(p), r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t], c = color || "#ffe680";
      over.push(() => {
        for (let k = 1; k <= r; k++) { set2(q[0] - k, q[1], C(c)); set2(q[0] + k, q[1], C(c)); set2(q[0], q[1] - k, C(c)); set2(q[0], q[1] + k, C(c)); }
        set2(q[0], q[1], C("#ffffff"));
      });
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      if (p.top !== undefined && oz + s * dz > p.top) {
        s = (p.top - oz) / dz;
        const a = x + s * ex, b = y + s * ey, d = z + s * ez;
        if (a * a + b * b + d * d > 1) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; G = null; gid = 0; curId = 0;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目（手前の部品の縁の外側）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 5, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const fn of over) fn();
    ctx.putImageData(img, 0, 0);
  }

  const fur = ramp("#e6a438"), spot = ramp("#3a221a", 0.4), cream = ramp("#fdeccb", 0.36), pinkE = ramp("#f09a92", 0.36), nose = ramp("#d85a6a");
  function build(f, ph) {
    OY = 58;
    S.yaw(0.42);
    const spots = (s, rad) => (x, y, z) => {
      const a = x / s + Math.floor(z / s) * 0.5, b = y / s + Math.floor(z / s) * 0.3;
      const d = Math.hypot(a - Math.floor(a) - 0.5, b - Math.floor(b) - 0.5, z / s - Math.floor(z / s) - 0.5);
      return d < rad ? spot : fur;
    };
    const tw = Math.max(0, Math.sin(ph * 3)) * (f < 32 ? 1 : 0);
    S.chain([[-14, -3, 5], [-17, 7, 3], [-9, 15, 3], [1, 16, 4], [8 + tw * 2, 16, 5 + tw * 6]], 3.6, 2.8,
      t => (t > 0.84 || (t > 0.45 && Math.floor(t * 16) % 3 === 0) ? spot : fur), null, 1.1);
    // 後ろ脚（おしりを落として座る）
    for (const sg of [-1, 1]) {
      S.ell(-6, sg * 7.5, 9, 9, 5, 9, fur, spots(5.4, 0.4));
      S.ell(0, sg * 8.5, 2.5, 7, 3.2, 2.5, cream);
    }
    S.xf(Ry(-0.5), [-1, 0, 16]);
    S.ell(-2, 0, 17, 9, 8.6, 13, fur, spots(5.4, 0.4));
    S.xf(null);
    S.ell(4.5, 0, 19, 5, 5.8, 9, cream);
    for (const sg of [-1, 1]) {
      S.chain([[6, sg * 5, 21], [9, sg * 5, 3]], 3.5, 2.8, fur, spots(4.4, 0.4));
      S.ell(10.5, sg * 5, 2.2, 4.4, 3.2, 2.2, cream);
      S.line([14.8, sg * 5 - 1, 2], [14.8, sg * 5 - 1, 0.5], "#8a4c14");
    }
    // 大きな耳
    const rot = Math.max(-1, Math.min(1, Math.sin(ph) * 1.8));
    const ear = (sg, turn) => {
      const base = [6, sg * 7, 38];
      const u = unit([Math.sin(turn), Math.cos(turn) * sg, 0]), v = unit([-0.12, sg * 0.34, 1]);
      S.group(() => {
        S.slab(base, u, v, [[-6.5, -2], [5.5, -2], [6.5, 7], [2.5, 16], [-0.5, 16], [-6, 8]], 2.8, fur,
          (x, y, z) => (z - base[2] > 11.5 ? spot : fur));
        S.slab([base[0] + 1.8, base[1], base[2]], u, v, [[-4, 0], [3.4, 0], [4, 6], [1, 11.5], [-3.4, 7]], 1.2, pinkE);
      });
    };
    ear(-1, rot * 0.7);
    ear(1, 0);
    const H = [8, 0, 34];
    S.ell(H[0], H[1], H[2], 9.6, 10, 8.6, fur);
    S.ell(14.5, 0, 30, 5, 6, 4, cream);
    const blink = f > 44;
    for (const sg of [-1, 1]) {
      const e = [H[0] + 8.4, sg * 4.8, H[2] + 1.8];
      if (blink) S.stamp(e, ["aaaaa"], { a: "#2e1a14" }, 9);
      else S.stamp(e, [".KKK.", "KWKGK", "KGKGK", ".KKK."], { K: "#2e1a14", G: "#c8e040", W: "#ffffff" }, 9);
      S.line([H[0] + 9.4, sg * 2.2, H[2] + 3.5], [H[0] + 7.5, sg * 1.6, H[2] + 8], "#3a221a", 6);
      for (const dz of [0, -2]) S.line([18.5, sg * 4, 29.5 + dz], [18.5, sg * 8.5, 29 + dz * 1.6], "#fff8e8", 3);
      S.stamp([H[0] + 3, sg * 9.4, H[2] - 1], ["aa"], { a: "#3a221a" }, 6);
    }
    S.stamp([19.6, 0, 31.5], ["aaa", ".a."], { a: "#d85a6a" }, 8);
    S.stamp([19.4, 0, 28.8], [".a.", "a.a"], { a: "#2e1a14" }, 8);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return serval_cat_iso;
},
function(){
const fossa_animal_iso = (() => {
  // フォッサ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  const rc = {};
  function ramp(h, dk) {
    const key = h + (dk || "");
    if (rc[key]) return rc[key];
    const b = rgb(h), d = dk || 0.52, D = [52, 20, 56], L = [255, 248, 224];
    return (rc[key] = [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack));
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function noise(a, b, c) {
    const n = Math.sin(Math.floor(a) * 127.1 + Math.floor(b) * 311.7 + Math.floor(c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 画面基準の配置：u=右、v=手前、z=高さ
  function P(u, v, z) { return [(v + u) * 0.7071, (v - u) * 0.7071, z]; }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 8); i++) { const t = i / (n || 8); p.push(lerp(lerp(a, b, t), lerp(b, c, t), t)); }
    return p;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.91 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, G = null, gid = 0, curId = 0, OX = 40, OY = 56, K = 1; // K=画面への拡大率
  function add(k, o) {
    o.k = k;
    let M = curM, t = curT || [0, 0, 0];
    if (G) { M = M ? mul(G, M) : G; t = mv(G, t); }
    o.M = M; o.t = t; o.id = curId || ++gid;
    if (M) { const w = mv(M, o.c); o.bc = [w[0] + t[0], w[1] + t[1], w[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    let v = p;
    if (curM) { const w = mv(curM, v); v = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
    return G ? mv(G, v) : v;
  }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1]) + 0.001), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) + 0.001), w[0] + w[1] + w[2]];
  }
  function set2(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function setD(x, y, c, d) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && dep[y * size + x] <= d) px[y * size + x] = c; }

  const S = {
    yaw(a) { G = a ? Rz(a) : null; },
    // pivot を中心に M で回し、さらに move だけ動かす
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    group(fn) { const old = curId; curId = old || ++gid; fn(); curId = old; },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平面上の凸多角形に厚みを付けた板。o=原点、u・v=面の向き
    slab(o, u, v, pts, th, mat, pat) {
      u = unit(u); v = unit(v);
      const n = unit(cross(u, v));
      const q = pts.map(p => [o[0] + u[0] * p[0] + v[0] * p[1], o[1] + u[1] * p[0] + v[1] * p[1], o[2] + u[2] * p[0] + v[2] * p[1]]);
      const c = [0, 0, 0];
      for (const p of q) for (let k = 0; k < 3; k++) c[k] += p[k] / q.length;
      const dn = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      const pl = [n[0], n[1], n[2], dn + th / 2, -n[0], -n[1], -n[2], th / 2 - dn];
      let r = 0;
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        let m = unit(cross(sub(b, a), n));
        if (m[0] * (c[0] - a[0]) + m[1] * (c[1] - a[1]) + m[2] * (c[2] - a[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * a[0] + m[1] * a[1] + m[2] * a[2]);
        r = Math.max(r, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]));
      }
      add(0, { pl, c, r: r + th, mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, top) { // 楕円体。top より上は平らに切る
      add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, top });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); const l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
        const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const p = lerp(pts[i], pts[i + 1], seg[i] ? Math.min(1, d / seg[i]) : 0);
          S.ball(p, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    // ここから下は立体を描いた後に重ねる小物。3D座標は手前の立体に隠れる
    stamp(p, rows, map, tol) {
      const q = proj(p), d = q[2] + (tol === undefined ? 4 : tol);
      over.push(() => {
        const x0 = q[0] - (rows[0].length >> 1), y0 = q[1] - (rows.length >> 1);
        rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) setD(x0 + i, y0 + j, C(map[row[i]]), d); });
      });
    },
    line(a, b, color, tol) {
      const p = proj(a), q = proj(b), t = tol === undefined ? 4 : tol;
      over.push(() => {
        const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) || 1, c = C(color);
        for (let i = 0; i <= n; i++) setD(Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + t);
      });
    },
    path(pts, color, tol) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, tol); },
    // 画面座標の丸の集まり（湯気・しずく・泡など）
    blob(list, fill, edge) {
      over.push(() => {
        const inside = (x, y) => list.some(q => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) <= q[2] * q[2] + 0.3);
        let a = 99, b = 99, c = -99, d = -99;
        for (const q of list) { a = Math.min(a, q[0] - q[2]); b = Math.min(b, q[1] - q[2]); c = Math.max(c, q[0] + q[2]); d = Math.max(d, q[1] + q[2]); }
        for (let y = Math.floor(b) - 1; y <= Math.ceil(d) + 1; y++) {
          for (let x = Math.floor(a) - 1; x <= Math.ceil(c) + 1; x++) {
            if (inside(x, y)) set2(x, y, C(fill));
            else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) set2(x, y, C(edge));
          }
        }
      });
    },
    dot(x, y, color) { over.push(() => set2(x, y, C(color))); },
    steam(p, f, off, h) {
      const q = proj(p), t = (f / N * 2 + off) % 1, r = 1 + 2.2 * Math.sin(t * Math.PI);
      const x = Math.round(q[0] + Math.sin(t * TAU + off * 9) * 2.5), y = Math.round(q[1] - t * h);
      S.blob([[x, y, r], [x + Math.round(r * 0.8), y - Math.round(r * 0.8), r * 0.65]], "#f4f7ff", "#9aa4c6");
    },
    // +X を向いた頭（中心h・半径r）に目とほほ紅を置く
    face(h, r, closed) {
      for (const sg of [-1, 1]) {
        const e = [h[0] + r * 0.92, h[1] + sg * r * 0.4, h[2] - 0.5];
        if (closed) S.stamp(e, ["KKK"], { K: "#251728" }, 7);
        else S.stamp(e, ["WK", "KK", "KK"], { K: "#251728", W: "#ffffff" }, 7);
        S.stamp([h[0] + r * 0.76, h[1] + sg * r * 0.64, h[2] - r * 0.38], ["aa"], { a: "#ff8c82" }, 5);
      }
    },
    sparkle(p, f, off, color) {
      const t = (f + off) % 24;
      if (t >= 9) return;
      const q = proj(p), r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t], c = color || "#ffe680";
      over.push(() => {
        for (let k = 1; k <= r; k++) { set2(q[0] - k, q[1], C(c)); set2(q[0] + k, q[1], C(c)); set2(q[0], q[1] - k, C(c)); set2(q[0], q[1] + k, C(c)); }
        set2(q[0], q[1], C("#ffffff"));
      });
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      if (p.top !== undefined && oz + s * dz > p.top) {
        s = (p.top - oz) / dz;
        const a = x + s * ex, b = y + s * ey, d = z + s * ez;
        if (a * a + b * b + d * d > 1) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; G = null; gid = 0; curId = 0;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目（手前の部品の縁の外側）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 5, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const fn of over) fn();
    ctx.putImageData(img, 0, 0);
  }

  const fur = ramp("#b4582a"), furD = ramp("#7c3418"), belly = ramp("#e89a5c"), wood = ramp("#845630"), woodD = ramp("#5c3a22"), moss = ramp("#4e8a32"), earIn = ramp("#f2a48a", 0.36), nose = ramp("#4a2a30");
  function build(f, ph) {
    OY = 53; K = 0.8; OX = 40;
    S.yaw(0.2);
    const bob = Math.sin(ph * 4) * 0.8, sway = Math.sin(ph * 2);
    S.chain([[-30, 0, 4], [27, 0, 4]], 4.6, 4.4, wood, (x, y, z) => (noise(x / 6, y / 1.3, z / 1.3) > 0.78 ? woodD : wood));
    S.chain([[18, 2, 3], [23, 10, -3]], 2.6, 1.7, wood);
    S.ball([23, 11, -2], 3, moss);
    S.chain([[-14, 0, 21 + bob], [-24, sway * 3, 22], [-26, sway * 5, 31], [-20 + sway * 2, sway * 6, 39], [-13 + sway * 4, sway * 5, 42 - sway]], 4.6, 2.8, fur, null, 1.3);
    const leg = (x, sg, off, mat) => {
      const s = Math.sin(ph * 4 + off), lift = Math.max(0, Math.cos(ph * 4 + off)) * 3;
      const fx = x + s * 4, fz = 9.5 + lift;
      S.group(() => {
        S.chain([[x, sg * 4.6, 19 + bob], [x + s * 1.5 - 1.5, sg * 5, 14 + lift * 0.5], [fx, sg * 4.4, fz]], 3.8, 2.3, mat);
        S.ell(fx + 2, sg * 4.2, fz - 0.6, 3.6, 2.4, 1.8, mat);
      });
    };
    leg(-10, -1, Math.PI, furD);
    leg(10, -1, 0, furD);
    S.group(() => {
      S.chain([[-12, 0, 20 + bob], [9, 0, 20 + bob]], 7.4, 7, fur, (x, y, z) => (z < 17 + bob ? belly : fur), 1.4);
      S.chain([[8, 0, 21 + bob], [17, 0, 27 + bob]], 6.2, 5, fur);
    });
    leg(-11, 1, 0, fur);
    leg(9, 1, Math.PI, fur);
    const hz = 30 + bob;
    for (const sg of [-1, 1]) {
      S.ell(16.5, sg * 5.6, hz + 6.6, 2.2, 3.8, 4, fur);
      S.ell(18, sg * 5.6, hz + 6.4, 1.2, 2.3, 2.5, earIn);
    }
    S.ell(19, 0, hz, 8, 7.6, 7, fur);
    S.ell(25, 0, hz - 2, 5.6, 4.6, 3.8, fur, (x, y, z) => (z < hz - 2.4 ? belly : fur));
    S.ell(30, 0, hz - 0.8, 2, 2.4, 2, nose);
    for (const sg of [-1, 1]) {
      S.stamp([25.2, sg * 4.4, hz + 2.6], [".KK.", "KYWK", "KYKK", ".KK."], { K: "#251728", Y: "#ffc22e", W: "#ffffff" }, 8);
      S.line([28.5, sg * 3.6, hz - 2], [29, sg * 9, hz - 1], "#ffe6cc", 6);
      S.line([28.5, sg * 3.6, hz - 3], [28, sg * 9, hz - 5], "#ffe6cc", 6);
    }
    S.line([29, 0, hz - 3.5], [25, 4.4, hz - 3.5], "#5a2414", 6);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fossa_animal_iso;
},
function(){
const emperor_tamarin_iso = (() => {
  // コウテイタマリン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  const rc = {};
  function ramp(h, dk) {
    const key = h + (dk || "");
    if (rc[key]) return rc[key];
    const b = rgb(h), d = dk || 0.52, D = [52, 20, 56], L = [255, 248, 224];
    return (rc[key] = [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack));
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function noise(a, b, c) {
    const n = Math.sin(Math.floor(a) * 127.1 + Math.floor(b) * 311.7 + Math.floor(c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 画面基準の配置：u=右、v=手前、z=高さ
  function P(u, v, z) { return [(v + u) * 0.7071, (v - u) * 0.7071, z]; }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 8); i++) { const t = i / (n || 8); p.push(lerp(lerp(a, b, t), lerp(b, c, t), t)); }
    return p;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.91 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, G = null, gid = 0, curId = 0, OX = 40, OY = 56, K = 1; // K=画面への拡大率
  function add(k, o) {
    o.k = k;
    let M = curM, t = curT || [0, 0, 0];
    if (G) { M = M ? mul(G, M) : G; t = mv(G, t); }
    o.M = M; o.t = t; o.id = curId || ++gid;
    if (M) { const w = mv(M, o.c); o.bc = [w[0] + t[0], w[1] + t[1], w[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    let v = p;
    if (curM) { const w = mv(curM, v); v = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
    return G ? mv(G, v) : v;
  }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1]) + 0.001), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) + 0.001), w[0] + w[1] + w[2]];
  }
  function set2(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function setD(x, y, c, d) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && dep[y * size + x] <= d) px[y * size + x] = c; }

  const S = {
    yaw(a) { G = a ? Rz(a) : null; },
    // pivot を中心に M で回し、さらに move だけ動かす
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    group(fn) { const old = curId; curId = old || ++gid; fn(); curId = old; },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平面上の凸多角形に厚みを付けた板。o=原点、u・v=面の向き
    slab(o, u, v, pts, th, mat, pat) {
      u = unit(u); v = unit(v);
      const n = unit(cross(u, v));
      const q = pts.map(p => [o[0] + u[0] * p[0] + v[0] * p[1], o[1] + u[1] * p[0] + v[1] * p[1], o[2] + u[2] * p[0] + v[2] * p[1]]);
      const c = [0, 0, 0];
      for (const p of q) for (let k = 0; k < 3; k++) c[k] += p[k] / q.length;
      const dn = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      const pl = [n[0], n[1], n[2], dn + th / 2, -n[0], -n[1], -n[2], th / 2 - dn];
      let r = 0;
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        let m = unit(cross(sub(b, a), n));
        if (m[0] * (c[0] - a[0]) + m[1] * (c[1] - a[1]) + m[2] * (c[2] - a[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * a[0] + m[1] * a[1] + m[2] * a[2]);
        r = Math.max(r, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]));
      }
      add(0, { pl, c, r: r + th, mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, top) { // 楕円体。top より上は平らに切る
      add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, top });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); const l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
        const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const p = lerp(pts[i], pts[i + 1], seg[i] ? Math.min(1, d / seg[i]) : 0);
          S.ball(p, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    // ここから下は立体を描いた後に重ねる小物。3D座標は手前の立体に隠れる
    stamp(p, rows, map, tol) {
      const q = proj(p), d = q[2] + (tol === undefined ? 4 : tol);
      over.push(() => {
        const x0 = q[0] - (rows[0].length >> 1), y0 = q[1] - (rows.length >> 1);
        rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) setD(x0 + i, y0 + j, C(map[row[i]]), d); });
      });
    },
    line(a, b, color, tol) {
      const p = proj(a), q = proj(b), t = tol === undefined ? 4 : tol;
      over.push(() => {
        const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) || 1, c = C(color);
        for (let i = 0; i <= n; i++) setD(Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + t);
      });
    },
    path(pts, color, tol) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, tol); },
    // 画面座標の丸の集まり（湯気・しずく・泡など）
    blob(list, fill, edge) {
      over.push(() => {
        const inside = (x, y) => list.some(q => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) <= q[2] * q[2] + 0.3);
        let a = 99, b = 99, c = -99, d = -99;
        for (const q of list) { a = Math.min(a, q[0] - q[2]); b = Math.min(b, q[1] - q[2]); c = Math.max(c, q[0] + q[2]); d = Math.max(d, q[1] + q[2]); }
        for (let y = Math.floor(b) - 1; y <= Math.ceil(d) + 1; y++) {
          for (let x = Math.floor(a) - 1; x <= Math.ceil(c) + 1; x++) {
            if (inside(x, y)) set2(x, y, C(fill));
            else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) set2(x, y, C(edge));
          }
        }
      });
    },
    dot(x, y, color) { over.push(() => set2(x, y, C(color))); },
    steam(p, f, off, h) {
      const q = proj(p), t = (f / N * 2 + off) % 1, r = 1 + 2.2 * Math.sin(t * Math.PI);
      const x = Math.round(q[0] + Math.sin(t * TAU + off * 9) * 2.5), y = Math.round(q[1] - t * h);
      S.blob([[x, y, r], [x + Math.round(r * 0.8), y - Math.round(r * 0.8), r * 0.65]], "#f4f7ff", "#9aa4c6");
    },
    // +X を向いた頭（中心h・半径r）に目とほほ紅を置く
    face(h, r, closed) {
      for (const sg of [-1, 1]) {
        const e = [h[0] + r * 0.92, h[1] + sg * r * 0.4, h[2] - 0.5];
        if (closed) S.stamp(e, ["KKK"], { K: "#251728" }, 7);
        else S.stamp(e, ["WK", "KK", "KK"], { K: "#251728", W: "#ffffff" }, 7);
        S.stamp([h[0] + r * 0.76, h[1] + sg * r * 0.64, h[2] - r * 0.38], ["aa"], { a: "#ff8c82" }, 5);
      }
    },
    sparkle(p, f, off, color) {
      const t = (f + off) % 24;
      if (t >= 9) return;
      const q = proj(p), r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t], c = color || "#ffe680";
      over.push(() => {
        for (let k = 1; k <= r; k++) { set2(q[0] - k, q[1], C(c)); set2(q[0] + k, q[1], C(c)); set2(q[0], q[1] - k, C(c)); set2(q[0], q[1] + k, C(c)); }
        set2(q[0], q[1], C("#ffffff"));
      });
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      if (p.top !== undefined && oz + s * dz > p.top) {
        s = (p.top - oz) / dz;
        const a = x + s * ex, b = y + s * ey, d = z + s * ez;
        if (a * a + b * b + d * d > 1) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; G = null; gid = 0; curId = 0;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目（手前の部品の縁の外側）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 5, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const fn of over) fn();
    ctx.putImageData(img, 0, 0);
  }

  const grey = ramp("#6c6a7c"), greyL = ramp("#a8a4b6"), rust = ramp("#c4501e"), white = ramp("#eef1fb", 0.36), face = ramp("#3a2a38"), ear = ramp("#d8a0a0"), wood = ramp("#845630"), woodD = ramp("#5c3a22"), leafT = ramp("#4e8a32"), claw = ramp("#3a3844");
  function build(f, ph) {
    OY = 53; K = 0.82; OX = 39;
    S.yaw(0.5);
    const sw = Math.sin(ph), tilt = 0.24 * Math.max(-1, Math.min(1, Math.sin(ph) * 1.7));
    S.chain([[2, -27, 8], [2, 24, 8]], 3.8, 3.8, wood, (x, y, z) => (noise(x / 1.3, y / 6, z / 1.3) > 0.78 ? woodD : wood));
    S.ell(0, -22, 13, 5, 6, 2.4, leafT);
    S.ell(5, 19, 4, 4, 5, 2.2, leafT);
    // 長い赤茶の尾
    S.chain(bez([-6, 3, 14], [-12, 24, 12], [5 + sw * 2, 19, -1], 10).concat(bez([5 + sw * 2, 19, -1], [16 + sw * 3, 12, -9], [9 + sw * 5, 1, -7], 8).slice(1)), 4, 2.4, rust, null, 1.2);
    S.ell(-1, 0, 21, 9, 9.6, 12, grey);
    S.ell(4.5, 0, 20, 5, 6, 8, greyL);
    for (const sg of [-1, 1]) {
      S.ell(0, sg * 8.5, 15, 7, 4.4, 6, grey);
      S.chain([[5, sg * 9, 12], [8, sg * 8, 11]], 2.6, 2.2, rust);
      S.chain([[5, sg * 6, 25], [9, sg * 6.5, 13]], 3, 2.2, grey);
      S.ell(9.5, sg * 6.5, 11.6, 3.2, 2.6, 2, claw);
    }
    S.xf(Rx(tilt), [2, 0, 31]);
    for (const sg of [-1, 1]) {
      S.ell(1, sg * 10.5, 47, 2.4, 4.4, 4.6, grey);
      S.ell(2.4, sg * 10.6, 46.8, 1.4, 2.6, 2.8, ear);
    }
    S.ell(2, 0, 40, 11, 11.5, 10.5, grey);
    S.ell(8, 0, 38, 6.4, 8, 7, face);
    S.ell(13, 0, 37, 2.6, 3.4, 2.4, claw);
    for (const sg of [-1, 1]) {
      S.stamp([14, sg * 5, 41.5], [".KKK.", "KWKKK", "KKBKK", ".KKK."], { K: "#1c141c", B: "#8a4a20", W: "#ffffff" }, 8);
    }
    // 左右に垂れる白い口ひげ
    const lag = Math.sin(ph - 0.8) * 3;
    for (const sg of [-1, 1]) {
      const a = [13.5, sg * 2, 34], b = [13, sg * 17, 40], c = [10, sg * 18 + lag * 0.8, 17 - sg * lag * 0.5];
      S.group(() => {
        S.chain(bez(a, b, c, 12), 2.8, 0.9, white, null, 1);
        S.chain(bez([13, sg * 2, 32.5], [13, sg * 11, 31], [12, sg * 11 + lag * 0.6, 22], 8), 1.8, 0.7, white, null, 0.9);
      });
    }
    S.line([15, -2, 31], [15, 2, 31], "#2a1620", 7);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return emperor_tamarin_iso;
},
function(){
const thorny_devil_iso = (() => {
  // モロクトカゲ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  const rc = {};
  function ramp(h, dk) {
    const key = h + (dk || "");
    if (rc[key]) return rc[key];
    const b = rgb(h), d = dk || 0.52, D = [52, 20, 56], L = [255, 248, 224];
    return (rc[key] = [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack));
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function noise(a, b, c) {
    const n = Math.sin(Math.floor(a) * 127.1 + Math.floor(b) * 311.7 + Math.floor(c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 画面基準の配置：u=右、v=手前、z=高さ
  function P(u, v, z) { return [(v + u) * 0.7071, (v - u) * 0.7071, z]; }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 8); i++) { const t = i / (n || 8); p.push(lerp(lerp(a, b, t), lerp(b, c, t), t)); }
    return p;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.91 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, G = null, gid = 0, curId = 0, OX = 40, OY = 56, K = 1; // K=画面への拡大率
  function add(k, o) {
    o.k = k;
    let M = curM, t = curT || [0, 0, 0];
    if (G) { M = M ? mul(G, M) : G; t = mv(G, t); }
    o.M = M; o.t = t; o.id = curId || ++gid;
    if (M) { const w = mv(M, o.c); o.bc = [w[0] + t[0], w[1] + t[1], w[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    let v = p;
    if (curM) { const w = mv(curM, v); v = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
    return G ? mv(G, v) : v;
  }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1]) + 0.001), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) + 0.001), w[0] + w[1] + w[2]];
  }
  function set2(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function setD(x, y, c, d) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && dep[y * size + x] <= d) px[y * size + x] = c; }

  const S = {
    yaw(a) { G = a ? Rz(a) : null; },
    // pivot を中心に M で回し、さらに move だけ動かす
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    group(fn) { const old = curId; curId = old || ++gid; fn(); curId = old; },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平面上の凸多角形に厚みを付けた板。o=原点、u・v=面の向き
    slab(o, u, v, pts, th, mat, pat) {
      u = unit(u); v = unit(v);
      const n = unit(cross(u, v));
      const q = pts.map(p => [o[0] + u[0] * p[0] + v[0] * p[1], o[1] + u[1] * p[0] + v[1] * p[1], o[2] + u[2] * p[0] + v[2] * p[1]]);
      const c = [0, 0, 0];
      for (const p of q) for (let k = 0; k < 3; k++) c[k] += p[k] / q.length;
      const dn = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      const pl = [n[0], n[1], n[2], dn + th / 2, -n[0], -n[1], -n[2], th / 2 - dn];
      let r = 0;
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        let m = unit(cross(sub(b, a), n));
        if (m[0] * (c[0] - a[0]) + m[1] * (c[1] - a[1]) + m[2] * (c[2] - a[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * a[0] + m[1] * a[1] + m[2] * a[2]);
        r = Math.max(r, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]));
      }
      add(0, { pl, c, r: r + th, mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, top) { // 楕円体。top より上は平らに切る
      add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, top });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); const l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
        const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const p = lerp(pts[i], pts[i + 1], seg[i] ? Math.min(1, d / seg[i]) : 0);
          S.ball(p, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    // ここから下は立体を描いた後に重ねる小物。3D座標は手前の立体に隠れる
    stamp(p, rows, map, tol) {
      const q = proj(p), d = q[2] + (tol === undefined ? 4 : tol);
      over.push(() => {
        const x0 = q[0] - (rows[0].length >> 1), y0 = q[1] - (rows.length >> 1);
        rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) setD(x0 + i, y0 + j, C(map[row[i]]), d); });
      });
    },
    line(a, b, color, tol) {
      const p = proj(a), q = proj(b), t = tol === undefined ? 4 : tol;
      over.push(() => {
        const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) || 1, c = C(color);
        for (let i = 0; i <= n; i++) setD(Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + t);
      });
    },
    path(pts, color, tol) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, tol); },
    // 画面座標の丸の集まり（湯気・しずく・泡など）
    blob(list, fill, edge) {
      over.push(() => {
        const inside = (x, y) => list.some(q => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) <= q[2] * q[2] + 0.3);
        let a = 99, b = 99, c = -99, d = -99;
        for (const q of list) { a = Math.min(a, q[0] - q[2]); b = Math.min(b, q[1] - q[2]); c = Math.max(c, q[0] + q[2]); d = Math.max(d, q[1] + q[2]); }
        for (let y = Math.floor(b) - 1; y <= Math.ceil(d) + 1; y++) {
          for (let x = Math.floor(a) - 1; x <= Math.ceil(c) + 1; x++) {
            if (inside(x, y)) set2(x, y, C(fill));
            else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) set2(x, y, C(edge));
          }
        }
      });
    },
    dot(x, y, color) { over.push(() => set2(x, y, C(color))); },
    steam(p, f, off, h) {
      const q = proj(p), t = (f / N * 2 + off) % 1, r = 1 + 2.2 * Math.sin(t * Math.PI);
      const x = Math.round(q[0] + Math.sin(t * TAU + off * 9) * 2.5), y = Math.round(q[1] - t * h);
      S.blob([[x, y, r], [x + Math.round(r * 0.8), y - Math.round(r * 0.8), r * 0.65]], "#f4f7ff", "#9aa4c6");
    },
    // +X を向いた頭（中心h・半径r）に目とほほ紅を置く
    face(h, r, closed) {
      for (const sg of [-1, 1]) {
        const e = [h[0] + r * 0.92, h[1] + sg * r * 0.4, h[2] - 0.5];
        if (closed) S.stamp(e, ["KKK"], { K: "#251728" }, 7);
        else S.stamp(e, ["WK", "KK", "KK"], { K: "#251728", W: "#ffffff" }, 7);
        S.stamp([h[0] + r * 0.76, h[1] + sg * r * 0.64, h[2] - r * 0.38], ["aa"], { a: "#ff8c82" }, 5);
      }
    },
    sparkle(p, f, off, color) {
      const t = (f + off) % 24;
      if (t >= 9) return;
      const q = proj(p), r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t], c = color || "#ffe680";
      over.push(() => {
        for (let k = 1; k <= r; k++) { set2(q[0] - k, q[1], C(c)); set2(q[0] + k, q[1], C(c)); set2(q[0], q[1] - k, C(c)); set2(q[0], q[1] + k, C(c)); }
        set2(q[0], q[1], C("#ffffff"));
      });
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      if (p.top !== undefined && oz + s * dz > p.top) {
        s = (p.top - oz) / dz;
        const a = x + s * ex, b = y + s * ey, d = z + s * ez;
        if (a * a + b * b + d * d > 1) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; G = null; gid = 0; curId = 0;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目（手前の部品の縁の外側）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 5, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const fn of over) fn();
    ctx.putImageData(img, 0, 0);
  }

  const sand = ramp("#e2ac54"), red = ramp("#b04a24"), tip = ramp("#fff0c4", 0.35), ground = ramp("#eccd84", 0.4), groundD = ramp("#b88844"), claw = ramp("#7a3a18");
  function build(f, ph) {
    OY = 45; K = 0.84; OX = 40;
    S.cyl(0, 0, -5, 0, 25, 27, ground, (x, y, z, nx, ny, nz) => (noise(x / 2.2, y / 2.2) > 0.86 ? groundD : ground));
    S.yaw(0.12);
    const rock = [0, 1, 2, 2, 1, 0, -1, -1][(f >> 1) % 8], step = Math.max(0, Math.sin(ph)) * 4;
    const dx = rock + Math.round(Math.sin(ph));
    const hide = (x, y, z) => (Math.sin((x - dx) * 0.42) + Math.sin(y * 0.55 + (x - dx) * 0.14) > 0.45 ? red : sand);
    const cone = (p, q, r, mat) => {
      const a = unit(sub(q, p)), axis = unit(cross([0, 0, 1], a)), ang = Math.acos(Math.max(-1, Math.min(1, a[2])));
      const c = Math.cos(ang), s = Math.sin(ang), k = 1 - c, X = axis[0], Y = axis[1], Z = axis[2];
      const M = [c + X * X * k, X * Y * k - Z * s, X * Z * k + Y * s, Y * X * k + Z * s, c + Y * Y * k, Y * Z * k - X * s, Z * X * k - Y * s, Z * Y * k + X * s, c + Z * Z * k];
      const h = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
      S.xf(M, p);
      S.cyl(p[0], p[1], p[2], p[2] + h, r, 0.3, mat, (x, y, z) => (z - p[2] > h * 0.68 ? tip : mat));
      S.xf(null);
    };
    const leg = (x, sg, fx, lift, mat) => {
      S.group(() => {
        S.chain([[x + dx, sg * 7, 11], [(x + fx) / 2 + dx * 0.5, sg * 16, 9 + lift], [fx, sg * 17, 1.6 + lift]], 3.4, 2, mat);
        for (const k of [-3, 0, 3]) S.chain([[fx, sg * 17, 1.4 + lift], [fx + k + 2, sg * (20 - Math.abs(k) * 0.4), 0.8 + lift]], 0.8, 0.8, claw);
      });
    };
    leg(-9, -1, -14, 4 - step, red);
    leg(9, -1, 16, step, red);
    S.chain([[-12 + dx, 0, 11], [-21 + dx * 0.5, 2, 8], [-26, 3, 12], [-27, 4, 18 + Math.abs(rock)]], 5.4, 1.4, sand, hide, 1.2);
    S.ell(dx, 0, 12, 17, 11.5, 8.5, sand, hide);
    for (const [sx, sy] of [[-11, 0], [-3, 0], [5, 0], [-8, -6], [0, -7], [8, -5], [-8, 6], [0, 7], [8, 5]]) {
      const u = sx / 17, v = sy / 11.5, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const p = [sx + dx, sy, 12 + 8.5 * w - 1.5], h = sy === 0 ? 9 : 7;
      cone(p, [p[0] + u * 6 - 1.5, p[1] + v * 7, p[2] + h * (0.4 + w * 0.6)], 3, sy === 0 ? red : sand);
    }
    S.ball([13 + dx, 0, 22], 4.6, red);
    cone([13 + dx, 2.5, 25], [10 + dx, 6, 32], 2.2, red);
    cone([13 + dx, -2.5, 25], [10 + dx, -6, 32], 2.2, red);
    S.ell(20 + dx, 0, 15, 7.6, 7.4, 6, sand, hide);
    S.ell(26 + dx, 0, 13.5, 4, 4.6, 3.6, sand);
    for (const sg of [-1, 1]) {
      cone([19 + dx, sg * 4.5, 19], [16 + dx, sg * 8, 27], 2.6, sand);
      S.stamp([24 + dx, sg * 6, 17], [".KK.", "KWOK", "KOKK", ".KK."], { K: "#251728", O: "#ffcc30", W: "#ffffff" }, 8);
    }
    S.line([29 + dx, 2, 12], [24 + dx, 6.5, 11.5], "#6a2416", 6);
    S.stamp([30 + dx, 1.5, 15], ["a"], { a: "#6a2416" }, 6);
    leg(-10, 1, -15, step, sand);
    leg(8, 1, 13, 4 - step, sand);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return thorny_devil_iso;
},
function(){
const soft_shell_turtle_iso = (() => {
  // スッポン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  const rc = {};
  function ramp(h, dk) {
    const key = h + (dk || "");
    if (rc[key]) return rc[key];
    const b = rgb(h), d = dk || 0.52, D = [52, 20, 56], L = [255, 248, 224];
    return (rc[key] = [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack));
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function noise(a, b, c) {
    const n = Math.sin(Math.floor(a) * 127.1 + Math.floor(b) * 311.7 + Math.floor(c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 画面基準の配置：u=右、v=手前、z=高さ
  function P(u, v, z) { return [(v + u) * 0.7071, (v - u) * 0.7071, z]; }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 8); i++) { const t = i / (n || 8); p.push(lerp(lerp(a, b, t), lerp(b, c, t), t)); }
    return p;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.91 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, G = null, gid = 0, curId = 0, OX = 40, OY = 56, K = 1; // K=画面への拡大率
  function add(k, o) {
    o.k = k;
    let M = curM, t = curT || [0, 0, 0];
    if (G) { M = M ? mul(G, M) : G; t = mv(G, t); }
    o.M = M; o.t = t; o.id = curId || ++gid;
    if (M) { const w = mv(M, o.c); o.bc = [w[0] + t[0], w[1] + t[1], w[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    let v = p;
    if (curM) { const w = mv(curM, v); v = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
    return G ? mv(G, v) : v;
  }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1]) + 0.001), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) + 0.001), w[0] + w[1] + w[2]];
  }
  function set2(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function setD(x, y, c, d) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && dep[y * size + x] <= d) px[y * size + x] = c; }

  const S = {
    yaw(a) { G = a ? Rz(a) : null; },
    // pivot を中心に M で回し、さらに move だけ動かす
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    group(fn) { const old = curId; curId = old || ++gid; fn(); curId = old; },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平面上の凸多角形に厚みを付けた板。o=原点、u・v=面の向き
    slab(o, u, v, pts, th, mat, pat) {
      u = unit(u); v = unit(v);
      const n = unit(cross(u, v));
      const q = pts.map(p => [o[0] + u[0] * p[0] + v[0] * p[1], o[1] + u[1] * p[0] + v[1] * p[1], o[2] + u[2] * p[0] + v[2] * p[1]]);
      const c = [0, 0, 0];
      for (const p of q) for (let k = 0; k < 3; k++) c[k] += p[k] / q.length;
      const dn = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      const pl = [n[0], n[1], n[2], dn + th / 2, -n[0], -n[1], -n[2], th / 2 - dn];
      let r = 0;
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        let m = unit(cross(sub(b, a), n));
        if (m[0] * (c[0] - a[0]) + m[1] * (c[1] - a[1]) + m[2] * (c[2] - a[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * a[0] + m[1] * a[1] + m[2] * a[2]);
        r = Math.max(r, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]));
      }
      add(0, { pl, c, r: r + th, mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, top) { // 楕円体。top より上は平らに切る
      add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, top });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); const l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
        const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const p = lerp(pts[i], pts[i + 1], seg[i] ? Math.min(1, d / seg[i]) : 0);
          S.ball(p, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    // ここから下は立体を描いた後に重ねる小物。3D座標は手前の立体に隠れる
    stamp(p, rows, map, tol) {
      const q = proj(p), d = q[2] + (tol === undefined ? 4 : tol);
      over.push(() => {
        const x0 = q[0] - (rows[0].length >> 1), y0 = q[1] - (rows.length >> 1);
        rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) setD(x0 + i, y0 + j, C(map[row[i]]), d); });
      });
    },
    line(a, b, color, tol) {
      const p = proj(a), q = proj(b), t = tol === undefined ? 4 : tol;
      over.push(() => {
        const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) || 1, c = C(color);
        for (let i = 0; i <= n; i++) setD(Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + t);
      });
    },
    path(pts, color, tol) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, tol); },
    // 画面座標の丸の集まり（湯気・しずく・泡など）
    blob(list, fill, edge) {
      over.push(() => {
        const inside = (x, y) => list.some(q => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) <= q[2] * q[2] + 0.3);
        let a = 99, b = 99, c = -99, d = -99;
        for (const q of list) { a = Math.min(a, q[0] - q[2]); b = Math.min(b, q[1] - q[2]); c = Math.max(c, q[0] + q[2]); d = Math.max(d, q[1] + q[2]); }
        for (let y = Math.floor(b) - 1; y <= Math.ceil(d) + 1; y++) {
          for (let x = Math.floor(a) - 1; x <= Math.ceil(c) + 1; x++) {
            if (inside(x, y)) set2(x, y, C(fill));
            else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) set2(x, y, C(edge));
          }
        }
      });
    },
    dot(x, y, color) { over.push(() => set2(x, y, C(color))); },
    steam(p, f, off, h) {
      const q = proj(p), t = (f / N * 2 + off) % 1, r = 1 + 2.2 * Math.sin(t * Math.PI);
      const x = Math.round(q[0] + Math.sin(t * TAU + off * 9) * 2.5), y = Math.round(q[1] - t * h);
      S.blob([[x, y, r], [x + Math.round(r * 0.8), y - Math.round(r * 0.8), r * 0.65]], "#f4f7ff", "#9aa4c6");
    },
    // +X を向いた頭（中心h・半径r）に目とほほ紅を置く
    face(h, r, closed) {
      for (const sg of [-1, 1]) {
        const e = [h[0] + r * 0.92, h[1] + sg * r * 0.4, h[2] - 0.5];
        if (closed) S.stamp(e, ["KKK"], { K: "#251728" }, 7);
        else S.stamp(e, ["WK", "KK", "KK"], { K: "#251728", W: "#ffffff" }, 7);
        S.stamp([h[0] + r * 0.76, h[1] + sg * r * 0.64, h[2] - r * 0.38], ["aa"], { a: "#ff8c82" }, 5);
      }
    },
    sparkle(p, f, off, color) {
      const t = (f + off) % 24;
      if (t >= 9) return;
      const q = proj(p), r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t], c = color || "#ffe680";
      over.push(() => {
        for (let k = 1; k <= r; k++) { set2(q[0] - k, q[1], C(c)); set2(q[0] + k, q[1], C(c)); set2(q[0], q[1] - k, C(c)); set2(q[0], q[1] + k, C(c)); }
        set2(q[0], q[1], C("#ffffff"));
      });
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      if (p.top !== undefined && oz + s * dz > p.top) {
        s = (p.top - oz) / dz;
        const a = x + s * ex, b = y + s * ey, d = z + s * ez;
        if (a * a + b * b + d * d > 1) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; G = null; gid = 0; curId = 0;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目（手前の部品の縁の外側）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 5, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const fn of over) fn();
    ctx.putImageData(img, 0, 0);
  }

  const shell = ramp("#677a32"), shellD = ramp("#4a5a24"), shellL = ramp("#9aa84c"), skin = ramp("#8aa040"), belly = ramp("#e8d488", 0.4), claw = ramp("#fdf4c8", 0.3);
  function build(f, ph) {
    OY = 43; K = 0.81; OX = 39;
    S.yaw(0.2);
    const e = Math.max(0, Math.min(1, 0.5 - 0.8 * Math.cos(ph)));
    const flipper = (x, sg, mat) => {
      S.group(() => {
        S.chain([[x, sg * 11, 6], [x + 4, sg * 19, 3]], 4, 3, mat);
        S.slab([x + 4, sg * 19, 2], [1, 0, 0], [0, sg, 0], [[-4, -3], [5, -3], [9, 3], [5, 3], [4, 7], [0, 4], [-5, 5]], 2.6, mat);
        for (const [a, b] of [[8, 3], [4, 6], [-3, 5]]) S.ball([x + 4 + a, sg * (19 + b), 2.4], 0.9, claw);
      });
    };
    flipper(-11, -1, shellD);
    flipper(7, -1, shellD);
    S.chain([[-18, 0, 7], [-25, 0, 5]], 3, 1, skin);
    S.ell(-1, 0, 7, 19, 16.5, 5, belly);
    S.ell(-1.5, 0, 10, 18.5, 16, 8, shell, (x, y, z) => {
      if (z < 9) return shellL;
      const n = noise(x / 2.6, y / 2.6, z / 2);
      if (Math.abs(y) < 1.2 && x < 12) return shellL;
      return n < 0.16 ? shellD : n > 0.9 ? shellL : shell;
    });
    const hx = 21 + e * 8, hz = 17 + e * 11;
    S.group(() => {
      S.chain(bez([11, 0, 9], [22 - e * 2, 0, 8 + e * 4], [hx - 1, 0, hz - 2], 10), 6, 4.4, skin, (x, y, z) => (z < 8 + e * 3 ? belly : skin), 1.2);
      S.ell(hx + 1, 0, hz, 7, 6, 5.4, skin);
      S.chain([[hx + 5, 0, hz], [hx + 12, 0, hz]], 2.8, 1.8, skin);
    });
    for (const sg of [-1, 1]) {
      S.ell(hx + 2, sg * 4.6, hz + 3.6, 2.6, 2, 2.4, skin);
      S.stamp([hx + 4, sg * 5.6, hz + 4.4], [".YY.", "YWKY", "YKKY", ".YY."], { Y: "#ffd84a", K: "#251728", W: "#ffffff" }, 8);
      S.line([hx + 3, sg * 5.6, hz - 2], [hx + 10, sg * 2, hz - 1], "#2f3a18", 7);
      S.stamp([hx + 13.5, sg * 1.2, hz + 0.5], ["a"], { a: "#251728" }, 6);
    }
    flipper(-12, 1, skin);
    flipper(6, 1, skin);
    // 水しぶき
    for (const [u, v, z, o] of [[28, 12, 8, 0], [29, -2, 12, 0.3], [15, 18, 6, 0.6], [-20, 14, 5, 0.15], [22, -10, 8, 0.75]]) {
      const t = (f / 24 + o) % 1, p = proj(P(u + (t - 0.5) * 6, v, Math.sin(t * Math.PI) * z - 2));
      const x = p[0], y = p[1];
      S.blob([[x, y, 1.6], [x, y - 2, 0.6]], "#7fd0ff", "#2a5a9a");
      S.dot(x - 1, y - 1, "#ffffff");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return soft_shell_turtle_iso;
},
function(){
const frogfish_iso = (() => {
  // カエルアンコウ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  const rc = {};
  function ramp(h, dk) {
    const key = h + (dk || "");
    if (rc[key]) return rc[key];
    const b = rgb(h), d = dk || 0.52, D = [52, 20, 56], L = [255, 248, 224];
    return (rc[key] = [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack));
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function noise(a, b, c) {
    const n = Math.sin(Math.floor(a) * 127.1 + Math.floor(b) * 311.7 + Math.floor(c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 画面基準の配置：u=右、v=手前、z=高さ
  function P(u, v, z) { return [(v + u) * 0.7071, (v - u) * 0.7071, z]; }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 8); i++) { const t = i / (n || 8); p.push(lerp(lerp(a, b, t), lerp(b, c, t), t)); }
    return p;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.91 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, G = null, gid = 0, curId = 0, OX = 40, OY = 56, K = 1; // K=画面への拡大率
  function add(k, o) {
    o.k = k;
    let M = curM, t = curT || [0, 0, 0];
    if (G) { M = M ? mul(G, M) : G; t = mv(G, t); }
    o.M = M; o.t = t; o.id = curId || ++gid;
    if (M) { const w = mv(M, o.c); o.bc = [w[0] + t[0], w[1] + t[1], w[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    let v = p;
    if (curM) { const w = mv(curM, v); v = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
    return G ? mv(G, v) : v;
  }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1]) + 0.001), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) + 0.001), w[0] + w[1] + w[2]];
  }
  function set2(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function setD(x, y, c, d) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && dep[y * size + x] <= d) px[y * size + x] = c; }

  const S = {
    yaw(a) { G = a ? Rz(a) : null; },
    // pivot を中心に M で回し、さらに move だけ動かす
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    group(fn) { const old = curId; curId = old || ++gid; fn(); curId = old; },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平面上の凸多角形に厚みを付けた板。o=原点、u・v=面の向き
    slab(o, u, v, pts, th, mat, pat) {
      u = unit(u); v = unit(v);
      const n = unit(cross(u, v));
      const q = pts.map(p => [o[0] + u[0] * p[0] + v[0] * p[1], o[1] + u[1] * p[0] + v[1] * p[1], o[2] + u[2] * p[0] + v[2] * p[1]]);
      const c = [0, 0, 0];
      for (const p of q) for (let k = 0; k < 3; k++) c[k] += p[k] / q.length;
      const dn = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      const pl = [n[0], n[1], n[2], dn + th / 2, -n[0], -n[1], -n[2], th / 2 - dn];
      let r = 0;
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        let m = unit(cross(sub(b, a), n));
        if (m[0] * (c[0] - a[0]) + m[1] * (c[1] - a[1]) + m[2] * (c[2] - a[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * a[0] + m[1] * a[1] + m[2] * a[2]);
        r = Math.max(r, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]));
      }
      add(0, { pl, c, r: r + th, mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, top) { // 楕円体。top より上は平らに切る
      add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, top });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); const l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
        const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const p = lerp(pts[i], pts[i + 1], seg[i] ? Math.min(1, d / seg[i]) : 0);
          S.ball(p, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    // ここから下は立体を描いた後に重ねる小物。3D座標は手前の立体に隠れる
    stamp(p, rows, map, tol) {
      const q = proj(p), d = q[2] + (tol === undefined ? 4 : tol);
      over.push(() => {
        const x0 = q[0] - (rows[0].length >> 1), y0 = q[1] - (rows.length >> 1);
        rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) setD(x0 + i, y0 + j, C(map[row[i]]), d); });
      });
    },
    line(a, b, color, tol) {
      const p = proj(a), q = proj(b), t = tol === undefined ? 4 : tol;
      over.push(() => {
        const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) || 1, c = C(color);
        for (let i = 0; i <= n; i++) setD(Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + t);
      });
    },
    path(pts, color, tol) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, tol); },
    // 画面座標の丸の集まり（湯気・しずく・泡など）
    blob(list, fill, edge) {
      over.push(() => {
        const inside = (x, y) => list.some(q => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) <= q[2] * q[2] + 0.3);
        let a = 99, b = 99, c = -99, d = -99;
        for (const q of list) { a = Math.min(a, q[0] - q[2]); b = Math.min(b, q[1] - q[2]); c = Math.max(c, q[0] + q[2]); d = Math.max(d, q[1] + q[2]); }
        for (let y = Math.floor(b) - 1; y <= Math.ceil(d) + 1; y++) {
          for (let x = Math.floor(a) - 1; x <= Math.ceil(c) + 1; x++) {
            if (inside(x, y)) set2(x, y, C(fill));
            else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) set2(x, y, C(edge));
          }
        }
      });
    },
    dot(x, y, color) { over.push(() => set2(x, y, C(color))); },
    steam(p, f, off, h) {
      const q = proj(p), t = (f / N * 2 + off) % 1, r = 1 + 2.2 * Math.sin(t * Math.PI);
      const x = Math.round(q[0] + Math.sin(t * TAU + off * 9) * 2.5), y = Math.round(q[1] - t * h);
      S.blob([[x, y, r], [x + Math.round(r * 0.8), y - Math.round(r * 0.8), r * 0.65]], "#f4f7ff", "#9aa4c6");
    },
    // +X を向いた頭（中心h・半径r）に目とほほ紅を置く
    face(h, r, closed) {
      for (const sg of [-1, 1]) {
        const e = [h[0] + r * 0.92, h[1] + sg * r * 0.4, h[2] - 0.5];
        if (closed) S.stamp(e, ["KKK"], { K: "#251728" }, 7);
        else S.stamp(e, ["WK", "KK", "KK"], { K: "#251728", W: "#ffffff" }, 7);
        S.stamp([h[0] + r * 0.76, h[1] + sg * r * 0.64, h[2] - r * 0.38], ["aa"], { a: "#ff8c82" }, 5);
      }
    },
    sparkle(p, f, off, color) {
      const t = (f + off) % 24;
      if (t >= 9) return;
      const q = proj(p), r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t], c = color || "#ffe680";
      over.push(() => {
        for (let k = 1; k <= r; k++) { set2(q[0] - k, q[1], C(c)); set2(q[0] + k, q[1], C(c)); set2(q[0], q[1] - k, C(c)); set2(q[0], q[1] + k, C(c)); }
        set2(q[0], q[1], C("#ffffff"));
      });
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      if (p.top !== undefined && oz + s * dz > p.top) {
        s = (p.top - oz) / dz;
        const a = x + s * ex, b = y + s * ey, d = z + s * ez;
        if (a * a + b * b + d * d > 1) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; G = null; gid = 0; curId = 0;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目（手前の部品の縁の外側）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 5, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const fn of over) fn();
    ctx.putImageData(img, 0, 0);
  }

  const yel = ramp("#f6b812"), yelL = ramp("#ffd832"), orange = ramp("#e8900e"), fin = ramp("#fcae22"), mouth = ramp("#8a2a1a"), tongueF = ramp("#e8606a"), white = ramp("#f8ecc8", 0.3), tooth = ramp("#ffffff", 0.2);
  const sand = ramp("#ead092", 0.4), sandD = ramp("#b89458"), coral = ramp("#e0506a"), rock = ramp("#9484b0"), pinkL = ramp("#ee4c80");
  function build(f, ph) {
    OY = 51; K = 0.87; OX = 39;
    S.cyl(0, 0, -4, 0, 24, 26, sand, (x, y, z) => (noise(x / 2.2, y / 2.2) > 0.86 ? sandD : sand));
    S.group(() => {
      S.chain([P(22, -4, 0), P(23, -5, 14)], 2.2, 1.6, coral);
      S.chain([P(22.5, -4.5, 8), P(27, -4, 13)], 1.6, 1.2, coral);
      S.chain([P(22.5, -4.5, 5), P(18, -5, 11)], 1.4, 1.1, coral);
    });
    S.ell(...P(-22, 6, 2), 4.5, 4.5, 3.6, rock);
    S.yaw(0.38);
    const bob = Math.sin(ph * 4) * 1, s = Math.sin(ph * 2);
    const hand = (x, sg, off) => {
      const c = Math.sin(ph * 2 + off) * 3, lift = Math.max(0, Math.cos(ph * 2 + off)) * 3;
      const fx = x + c, fz = 1.8 + lift;
      S.group(() => {
        S.chain([[x, sg * 9, 11 + bob], [fx, sg * 15, fz + 1]], 4, 2.6, fin);
        for (const k of [-4, 0, 4]) S.chain([[fx, sg * 15, fz + 1], [fx + 5, sg * 15 + k, fz]], 1.8, 1.2, fin);
      });
    };
    hand(5, -1, Math.PI);
    hand(-7, -1, 0);
    // 尾びれと背びれ
    S.slab([-16, 0, 18 + bob], [1, 0, 0], [0, 0, 1], [[2, -5], [2, 5], [-10, 10 + s * 2], [-8, 0], [-11, -9 - s * 2]], 2.6, fin);
    S.slab([-6, 0, 31 + bob], [1, 0, 0], [0, 0, 1], [[-9, -2], [-8, 7], [-3, 3], [1, 9], [5, 1], [6, -2]], 2.4, fin);
    S.ell(0, 0, 19 + bob, 18, 15, 15.5, yel, (x, y, z) => {
      for (const [a, b, c, r] of [[-8, 12, 24, 4], [-2, 8, 33, 3.4], [-12, 9, 14, 3.4], [2, 14, 15, 3], [-13, -2, 29, 3], [6, -9, 31, 3], [8, 11, 25, 2.4]]) {
        const d = Math.hypot(x - a, y - b, z - c - bob);
        if (d < r) return orange;
      }
      return noise(x / 2, y / 2, z / 2) > 0.9 ? yelL : yel;
    });
    // 口
    S.ell(14, 0, 14.5 + bob, 6.4, 9, 5.6, mouth);
    S.ell(18, 0, 12 + bob, 3.4, 5.4, 2, tongueF);
    S.chain([[15, -8, 17 + bob], [20.5, -3, 20 + bob], [20.5, 3, 20 + bob], [15, 8, 17 + bob]], 1.8, 1.8, yelL);
    S.chain([[13, -9, 12 + bob], [19, -4, 9 + bob], [19, 4, 9 + bob], [13, 9, 12 + bob]], 2.4, 2.4, yelL);
    for (const y of [-4, 0, 4]) S.ball([21, y, 17.6 + bob], 1.2, tooth);
    for (const sg of [-1, 1]) {
      S.ball([11, sg * 8.5, 27 + bob], 5, white);
      S.stamp([15.5, sg * 10.4, 28 + bob], [".KKK.", "KWKKK", "KKKKK", "KKKKK", ".KKK."], { K: "#251728", W: "#ffffff" }, 7);
    }
    hand(6, 1, 0);
    hand(-8, 1, Math.PI);
    // 胸びれ
    S.slab([0, 15.5, 17 + bob], [1, 0, 0], [0, 0.25, 1], [[4, 2], [-2, 4], [-8, 0], [-5, -4], [1, -3]], 2, fin);
    // 疑似餌
    const sw = Math.sin(ph * 2) * 5;
    const end = [16, sw, 43 - Math.abs(sw) * 0.3];
    S.chain(bez([7, 0, 33 + bob], [8, sw * 0.4, 52], end, 12), 0.9, 0.8, orange, null, 0.8);
    S.group(() => {
      S.ball(end, 3.2, pinkL);
      for (const [a, b] of [[-3, -4], [3, -4], [0, -6]]) S.chain([end, [end[0], end[1] + a + sw * 0.15, end[2] + b]], 1.3, 0.9, pinkL);
    });
    S.yaw(0);
    for (let k = 0; k < 3; k++) {
      const t = (f / 48 + k / 3) % 1, q = proj(P(23, -2, 22 + t * 22));
      const x = q[0] + Math.round(Math.sin(t * 12 + k) * 2), y = q[1];
      S.blob([[x, y, 1.7]], "#bfeaff", "#3a70b0");
      S.dot(x - 1, y - 1, "#ffffff");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return frogfish_iso;
},
function(){
const chambered_nautilus_iso = (() => {
  // オウムガイ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  const rc = {};
  function ramp(h, dk) {
    const key = h + (dk || "");
    if (rc[key]) return rc[key];
    const b = rgb(h), d = dk || 0.52, D = [52, 20, 56], L = [255, 248, 224];
    return (rc[key] = [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack));
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function noise(a, b, c) {
    const n = Math.sin(Math.floor(a) * 127.1 + Math.floor(b) * 311.7 + Math.floor(c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 画面基準の配置：u=右、v=手前、z=高さ
  function P(u, v, z) { return [(v + u) * 0.7071, (v - u) * 0.7071, z]; }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 8); i++) { const t = i / (n || 8); p.push(lerp(lerp(a, b, t), lerp(b, c, t), t)); }
    return p;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.91 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, G = null, gid = 0, curId = 0, OX = 40, OY = 56, K = 1; // K=画面への拡大率
  function add(k, o) {
    o.k = k;
    let M = curM, t = curT || [0, 0, 0];
    if (G) { M = M ? mul(G, M) : G; t = mv(G, t); }
    o.M = M; o.t = t; o.id = curId || ++gid;
    if (M) { const w = mv(M, o.c); o.bc = [w[0] + t[0], w[1] + t[1], w[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    let v = p;
    if (curM) { const w = mv(curM, v); v = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
    return G ? mv(G, v) : v;
  }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1]) + 0.001), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) + 0.001), w[0] + w[1] + w[2]];
  }
  function set2(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function setD(x, y, c, d) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && dep[y * size + x] <= d) px[y * size + x] = c; }

  const S = {
    yaw(a) { G = a ? Rz(a) : null; },
    // pivot を中心に M で回し、さらに move だけ動かす
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    group(fn) { const old = curId; curId = old || ++gid; fn(); curId = old; },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平面上の凸多角形に厚みを付けた板。o=原点、u・v=面の向き
    slab(o, u, v, pts, th, mat, pat) {
      u = unit(u); v = unit(v);
      const n = unit(cross(u, v));
      const q = pts.map(p => [o[0] + u[0] * p[0] + v[0] * p[1], o[1] + u[1] * p[0] + v[1] * p[1], o[2] + u[2] * p[0] + v[2] * p[1]]);
      const c = [0, 0, 0];
      for (const p of q) for (let k = 0; k < 3; k++) c[k] += p[k] / q.length;
      const dn = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      const pl = [n[0], n[1], n[2], dn + th / 2, -n[0], -n[1], -n[2], th / 2 - dn];
      let r = 0;
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        let m = unit(cross(sub(b, a), n));
        if (m[0] * (c[0] - a[0]) + m[1] * (c[1] - a[1]) + m[2] * (c[2] - a[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * a[0] + m[1] * a[1] + m[2] * a[2]);
        r = Math.max(r, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]));
      }
      add(0, { pl, c, r: r + th, mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, top) { // 楕円体。top より上は平らに切る
      add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, top });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); const l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
        const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const p = lerp(pts[i], pts[i + 1], seg[i] ? Math.min(1, d / seg[i]) : 0);
          S.ball(p, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    // ここから下は立体を描いた後に重ねる小物。3D座標は手前の立体に隠れる
    stamp(p, rows, map, tol) {
      const q = proj(p), d = q[2] + (tol === undefined ? 4 : tol);
      over.push(() => {
        const x0 = q[0] - (rows[0].length >> 1), y0 = q[1] - (rows.length >> 1);
        rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) setD(x0 + i, y0 + j, C(map[row[i]]), d); });
      });
    },
    line(a, b, color, tol) {
      const p = proj(a), q = proj(b), t = tol === undefined ? 4 : tol;
      over.push(() => {
        const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) || 1, c = C(color);
        for (let i = 0; i <= n; i++) setD(Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + t);
      });
    },
    path(pts, color, tol) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, tol); },
    // 画面座標の丸の集まり（湯気・しずく・泡など）
    blob(list, fill, edge) {
      over.push(() => {
        const inside = (x, y) => list.some(q => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) <= q[2] * q[2] + 0.3);
        let a = 99, b = 99, c = -99, d = -99;
        for (const q of list) { a = Math.min(a, q[0] - q[2]); b = Math.min(b, q[1] - q[2]); c = Math.max(c, q[0] + q[2]); d = Math.max(d, q[1] + q[2]); }
        for (let y = Math.floor(b) - 1; y <= Math.ceil(d) + 1; y++) {
          for (let x = Math.floor(a) - 1; x <= Math.ceil(c) + 1; x++) {
            if (inside(x, y)) set2(x, y, C(fill));
            else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) set2(x, y, C(edge));
          }
        }
      });
    },
    dot(x, y, color) { over.push(() => set2(x, y, C(color))); },
    steam(p, f, off, h) {
      const q = proj(p), t = (f / N * 2 + off) % 1, r = 1 + 2.2 * Math.sin(t * Math.PI);
      const x = Math.round(q[0] + Math.sin(t * TAU + off * 9) * 2.5), y = Math.round(q[1] - t * h);
      S.blob([[x, y, r], [x + Math.round(r * 0.8), y - Math.round(r * 0.8), r * 0.65]], "#f4f7ff", "#9aa4c6");
    },
    // +X を向いた頭（中心h・半径r）に目とほほ紅を置く
    face(h, r, closed) {
      for (const sg of [-1, 1]) {
        const e = [h[0] + r * 0.92, h[1] + sg * r * 0.4, h[2] - 0.5];
        if (closed) S.stamp(e, ["KKK"], { K: "#251728" }, 7);
        else S.stamp(e, ["WK", "KK", "KK"], { K: "#251728", W: "#ffffff" }, 7);
        S.stamp([h[0] + r * 0.76, h[1] + sg * r * 0.64, h[2] - r * 0.38], ["aa"], { a: "#ff8c82" }, 5);
      }
    },
    sparkle(p, f, off, color) {
      const t = (f + off) % 24;
      if (t >= 9) return;
      const q = proj(p), r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t], c = color || "#ffe680";
      over.push(() => {
        for (let k = 1; k <= r; k++) { set2(q[0] - k, q[1], C(c)); set2(q[0] + k, q[1], C(c)); set2(q[0], q[1] - k, C(c)); set2(q[0], q[1] + k, C(c)); }
        set2(q[0], q[1], C("#ffffff"));
      });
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      if (p.top !== undefined && oz + s * dz > p.top) {
        s = (p.top - oz) / dz;
        const a = x + s * ex, b = y + s * ey, d = z + s * ez;
        if (a * a + b * b + d * d > 1) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; G = null; gid = 0; curId = 0;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目（手前の部品の縁の外側）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 5, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const fn of over) fn();
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#f4e8da", 0.4), orange = ramp("#dc621c"), flesh = ramp("#eea88a"), fleshD = ramp("#c47058"), hood = ramp("#8a3414"), eyeR = ramp("#dcc050");
  function build(f, ph) {
    OY = 55; K = 0.8; OX = 35;
    S.yaw(0.25);
    const dz = Math.sin(ph) * 3;
    const cx = -6, cz = 26 + dz;
    const tent = (i, side) => {
      const w = Math.sin(ph * 2 + i * 1.3) * 3;
      const y0 = side * (2 + (i % 4) * 2), z0 = 24 - i * 2 + dz;
      const end = [27 - Math.abs(i - 3) * 1.2 + Math.sin(ph * 2 + i) * 1.5, y0 + side * 7, z0 + (2.5 - i) * 4 + w];
      S.chain(bez([12, y0, z0], [21, y0 + side * 3, z0 - w], end, 9), 2, 1, side < 0 ? fleshD : flesh, (x) => ((Math.floor(x / 3) % 3) === 0 ? fleshD : side < 0 ? fleshD : flesh), 0.9);
    };
    for (const i of [0, 2, 4, 6]) tent(i, -1);
    const shellPat = (x, y, z) => {
      const u = x - cx - 2, v = z - cz + 4;
      const r = Math.hypot(u, v), a = Math.atan2(v, u);
      const spiral = ((r - 2.6 * (a + Math.PI)) % 16 + 16) % 16;
      if (r < 3) return orange;
      if (r < 14 && spiral < 1.4) return hood;
      return Math.sin(a * 9 - r * 0.2) > 0.3 && r > 8 && (a > 0.1 || a < -2.6) ? orange : white;
    };
    S.ell(cx, 0, cz, 20, 11.5, 20, white, shellPat);
    S.ell(cx - 1, 0, cz - 1, 16, 13, 16, white, shellPat);
    S.ell(9, 0, 20 + dz, 8, 9, 10, flesh);
    for (const i of [1, 3, 5]) tent(i, 1);
    // 頭巾
    S.group(() => {
      S.ell(11, 0, 29 + dz, 9, 9.6, 5, hood, (x, y, z) => (noise(x / 2.6, y / 2.6, z / 2.6) > 0.78 ? white : hood));
      S.chain([[16, 0, 29 + dz], [22, 0, 25 + dz]], 4, 2, hood);
    });
    S.ell(12, 9, 21 + dz, 5, 3.6, 5.4, eyeR);
    S.stamp([13.5, 12.6, 21.5 + dz], [".KKK.", "KWKKK", "KKKKK", "KKKKK", ".KKK."], { K: "#251728", W: "#ffffff" }, 7);
    S.yaw(0);
    for (let k = 0; k < 3; k++) {
      const t = (f / 48 + k / 3) % 1, q = proj(P(24, -10, 30 + t * 22));
      const x = q[0] + Math.round(Math.sin(t * 10 + k * 2) * 2.5), y = q[1];
      S.blob([[x, y, 1.2 + k * 0.5]], "#bfeaff", "#3a70b0");
      S.dot(x - 1, y - 1, "#ffffff");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chambered_nautilus_iso;
},
function(){
const stick_insect_iso = (() => {
  // ナナフシ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  const rc = {};
  function ramp(h, dk) {
    const key = h + (dk || "");
    if (rc[key]) return rc[key];
    const b = rgb(h), d = dk || 0.52, D = [52, 20, 56], L = [255, 248, 224];
    return (rc[key] = [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack));
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function noise(a, b, c) {
    const n = Math.sin(Math.floor(a) * 127.1 + Math.floor(b) * 311.7 + Math.floor(c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 画面基準の配置：u=右、v=手前、z=高さ
  function P(u, v, z) { return [(v + u) * 0.7071, (v - u) * 0.7071, z]; }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 8); i++) { const t = i / (n || 8); p.push(lerp(lerp(a, b, t), lerp(b, c, t), t)); }
    return p;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.91 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, G = null, gid = 0, curId = 0, OX = 40, OY = 56, K = 1; // K=画面への拡大率
  function add(k, o) {
    o.k = k;
    let M = curM, t = curT || [0, 0, 0];
    if (G) { M = M ? mul(G, M) : G; t = mv(G, t); }
    o.M = M; o.t = t; o.id = curId || ++gid;
    if (M) { const w = mv(M, o.c); o.bc = [w[0] + t[0], w[1] + t[1], w[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    let v = p;
    if (curM) { const w = mv(curM, v); v = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
    return G ? mv(G, v) : v;
  }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1]) + 0.001), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) + 0.001), w[0] + w[1] + w[2]];
  }
  function set2(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function setD(x, y, c, d) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && dep[y * size + x] <= d) px[y * size + x] = c; }

  const S = {
    yaw(a) { G = a ? Rz(a) : null; },
    // pivot を中心に M で回し、さらに move だけ動かす
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    group(fn) { const old = curId; curId = old || ++gid; fn(); curId = old; },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平面上の凸多角形に厚みを付けた板。o=原点、u・v=面の向き
    slab(o, u, v, pts, th, mat, pat) {
      u = unit(u); v = unit(v);
      const n = unit(cross(u, v));
      const q = pts.map(p => [o[0] + u[0] * p[0] + v[0] * p[1], o[1] + u[1] * p[0] + v[1] * p[1], o[2] + u[2] * p[0] + v[2] * p[1]]);
      const c = [0, 0, 0];
      for (const p of q) for (let k = 0; k < 3; k++) c[k] += p[k] / q.length;
      const dn = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      const pl = [n[0], n[1], n[2], dn + th / 2, -n[0], -n[1], -n[2], th / 2 - dn];
      let r = 0;
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        let m = unit(cross(sub(b, a), n));
        if (m[0] * (c[0] - a[0]) + m[1] * (c[1] - a[1]) + m[2] * (c[2] - a[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * a[0] + m[1] * a[1] + m[2] * a[2]);
        r = Math.max(r, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]));
      }
      add(0, { pl, c, r: r + th, mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, top) { // 楕円体。top より上は平らに切る
      add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, top });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); const l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
        const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const p = lerp(pts[i], pts[i + 1], seg[i] ? Math.min(1, d / seg[i]) : 0);
          S.ball(p, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    // ここから下は立体を描いた後に重ねる小物。3D座標は手前の立体に隠れる
    stamp(p, rows, map, tol) {
      const q = proj(p), d = q[2] + (tol === undefined ? 4 : tol);
      over.push(() => {
        const x0 = q[0] - (rows[0].length >> 1), y0 = q[1] - (rows.length >> 1);
        rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) setD(x0 + i, y0 + j, C(map[row[i]]), d); });
      });
    },
    line(a, b, color, tol) {
      const p = proj(a), q = proj(b), t = tol === undefined ? 4 : tol;
      over.push(() => {
        const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) || 1, c = C(color);
        for (let i = 0; i <= n; i++) setD(Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + t);
      });
    },
    path(pts, color, tol) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, tol); },
    // 画面座標の丸の集まり（湯気・しずく・泡など）
    blob(list, fill, edge) {
      over.push(() => {
        const inside = (x, y) => list.some(q => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) <= q[2] * q[2] + 0.3);
        let a = 99, b = 99, c = -99, d = -99;
        for (const q of list) { a = Math.min(a, q[0] - q[2]); b = Math.min(b, q[1] - q[2]); c = Math.max(c, q[0] + q[2]); d = Math.max(d, q[1] + q[2]); }
        for (let y = Math.floor(b) - 1; y <= Math.ceil(d) + 1; y++) {
          for (let x = Math.floor(a) - 1; x <= Math.ceil(c) + 1; x++) {
            if (inside(x, y)) set2(x, y, C(fill));
            else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) set2(x, y, C(edge));
          }
        }
      });
    },
    dot(x, y, color) { over.push(() => set2(x, y, C(color))); },
    steam(p, f, off, h) {
      const q = proj(p), t = (f / N * 2 + off) % 1, r = 1 + 2.2 * Math.sin(t * Math.PI);
      const x = Math.round(q[0] + Math.sin(t * TAU + off * 9) * 2.5), y = Math.round(q[1] - t * h);
      S.blob([[x, y, r], [x + Math.round(r * 0.8), y - Math.round(r * 0.8), r * 0.65]], "#f4f7ff", "#9aa4c6");
    },
    // +X を向いた頭（中心h・半径r）に目とほほ紅を置く
    face(h, r, closed) {
      for (const sg of [-1, 1]) {
        const e = [h[0] + r * 0.92, h[1] + sg * r * 0.4, h[2] - 0.5];
        if (closed) S.stamp(e, ["KKK"], { K: "#251728" }, 7);
        else S.stamp(e, ["WK", "KK", "KK"], { K: "#251728", W: "#ffffff" }, 7);
        S.stamp([h[0] + r * 0.76, h[1] + sg * r * 0.64, h[2] - r * 0.38], ["aa"], { a: "#ff8c82" }, 5);
      }
    },
    sparkle(p, f, off, color) {
      const t = (f + off) % 24;
      if (t >= 9) return;
      const q = proj(p), r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t], c = color || "#ffe680";
      over.push(() => {
        for (let k = 1; k <= r; k++) { set2(q[0] - k, q[1], C(c)); set2(q[0] + k, q[1], C(c)); set2(q[0], q[1] - k, C(c)); set2(q[0], q[1] + k, C(c)); }
        set2(q[0], q[1], C("#ffffff"));
      });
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      if (p.top !== undefined && oz + s * dz > p.top) {
        s = (p.top - oz) / dz;
        const a = x + s * ex, b = y + s * ey, d = z + s * ez;
        if (a * a + b * b + d * d > 1) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; G = null; gid = 0; curId = 0;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目（手前の部品の縁の外側）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 5, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const fn of over) fn();
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#88a232"), bodyD = ramp("#5a7020"), wood = ramp("#845630"), woodD = ramp("#5c3a22"), leaf = ramp("#54b046"), leafD = ramp("#318838");
  function build(f, ph) {
    OY = 53; K = 0.86; OX = 37;
    const sx = Math.sin(ph) * 2.5, sz = Math.sin(ph * 2) * 1;
    S.chain([[-27, 2, 0], [27, 0, 8]], 3.8, 2.6, wood, (x, y, z) => (noise(x / 5, y / 1.3, z / 1.3) > 0.76 ? woodD : wood));
    S.chain([[-12, 1, 3], [-16, -12, 13]], 2, 1.2, wood);
    S.chain([[13, 1, 6], [17, 13, 2]], 2, 1.2, wood);
    const leafAt = (a, b) => {
      const d = sub(b, a), side = unit(cross(d, [0, 0, 1])), l = Math.hypot(d[0], d[1], d[2]);
      S.slab(a, d, side, [[0, 0], [l * 0.45, l * 0.3], [l, 0], [l * 0.45, -l * 0.3]], 1.4, leaf, (x, y, z, nx, ny, nz) => {
        const w = (x - a[0]) * side[0] + (y - a[1]) * side[1] + (z - a[2]) * side[2];
        return Math.abs(w) < 0.8 ? leafD : leaf;
      });
    };
    leafAt([-16, -12, 13], [-22, -20, 22]);
    leafAt([17, 13, 2], [27, 18, 2]);
    leafAt([25, 0, 8], [31, -10, 16]);
    const Q = (x, y, z, k) => [x + sx * 0.3 * (k === undefined ? 1 : k), y + sx * (k === undefined ? 1 : k), z + sz * (k === undefined ? 1 : k)];
    const leg = (root, knee, foot, mat) => {
      S.group(() => {
        S.chain([root, knee], 1.3, 1.1, mat, null, 0.7);
        S.chain([knee, foot], 1.1, 0.8, mat, null, 0.7);
        S.ball(knee, 1.6, mat);
        S.chain([foot, [foot[0] + 3, foot[1], foot[2]]], 0.8, 0.8, bodyD);
      });
    };
    leg(Q(-10, 0, 16), Q(-13, -12, 23, 0.6), [-17, -5, 2], bodyD);
    leg(Q(2, 0, 20), Q(5, -13, 28, 0.6), [3, -5, 6], bodyD);
    const up = Math.max(0, Math.sin(ph * 2)) * 8;
    leg(Q(13, 0, 24), Q(19, -11, 33 + up * 0.5, 0.8), [23, -3, 9 + up], bodyD);
    S.group(() => {
      S.chain([Q(-26, 1, 19, 0.3), Q(-13, 0, 16)], 1.4, 2.8, body);
      S.chain([Q(-13, 0, 16), Q(2, 0, 21)], 2.9, 2.4, body, (x) => ((Math.floor((x + 40) / 5) % 2) ? body : bodyD));
      S.chain([Q(2, 0, 21), Q(18, 0, 27)], 2.2, 2.2, body);
    });
    const h = Q(21, 0, 28);
    S.ell(h[0], h[1], h[2], 4.6, 4, 3.8, body);
    S.stamp([h[0] + 2.5, h[1] + 3.4, h[2] + 1.6], [".KK.", "KWKK", "KKKK", ".KK."], { K: "#251728", W: "#ffffff" }, 7);
    const aw = Math.sin(ph * 2) * 2;
    S.chain([[h[0] + 3, h[1] - 1.5, h[2] + 2], [h[0] + 6, h[1] - 8, h[2] + 14 + aw], [h[0] + 10, h[1] - 10, h[2] + 16 + aw]], 0.7, 0.7, bodyD);
    S.chain([[h[0] + 3, h[1] + 1.5, h[2] + 2], [h[0] + 10, h[1] + 4, h[2] + 9 - aw], [h[0] + 14, h[1] + 4, h[2] + 7 - aw]], 0.7, 0.7, bodyD);
    leg(Q(-10, 0, 16), Q(-15, 13, 21, 0.6), [-19, 7, 1], body);
    leg(Q(1, 0, 20), Q(-2, 14, 24, 0.6), [2, 7, 5], body);
    leg(Q(14, 0, 25), Q(16, 13, 29, 0.6), [20, 5, 8], body);
    S.sparkle([-6, -10, 42], f, 5, "#d6f09a");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return stick_insect_iso;
},
function(){
const longhorn_beetle_iso = (() => {
  // カミキリムシ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  const cc = {};
  function C(h) { return cc[h] || (cc[h] = pack(rgb(h))); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  const rc = {};
  function ramp(h, dk) {
    const key = h + (dk || "");
    if (rc[key]) return rc[key];
    const b = rgb(h), d = dk || 0.52, D = [52, 20, 56], L = [255, 248, 224];
    return (rc[key] = [mix(b, D, d), mix(b, D, d * 0.52), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack));
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function noise(a, b, c) {
    const n = Math.sin(Math.floor(a) * 127.1 + Math.floor(b) * 311.7 + Math.floor(c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }
  const OUT = C("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function unit(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 画面基準の配置：u=右、v=手前、z=高さ
  function P(u, v, z) { return [(v + u) * 0.7071, (v - u) * 0.7071, z]; }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 8); i++) { const t = i / (n || 8); p.push(lerp(lerp(a, b, t), lerp(b, c, t), t)); }
    return p;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.91 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null, G = null, gid = 0, curId = 0, OX = 40, OY = 56, K = 1; // K=画面への拡大率
  function add(k, o) {
    o.k = k;
    let M = curM, t = curT || [0, 0, 0];
    if (G) { M = M ? mul(G, M) : G; t = mv(G, t); }
    o.M = M; o.t = t; o.id = curId || ++gid;
    if (M) { const w = mv(M, o.c); o.bc = [w[0] + t[0], w[1] + t[1], w[2] + t[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function world(p) {
    let v = p;
    if (curM) { const w = mv(curM, v); v = [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]]; }
    return G ? mv(G, v) : v;
  }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1]) + 0.001), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) + 0.001), w[0] + w[1] + w[2]];
  }
  function set2(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function setD(x, y, c, d) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && dep[y * size + x] <= d) px[y * size + x] = c; }

  const S = {
    yaw(a) { G = a ? Rz(a) : null; },
    // pivot を中心に M で回し、さらに move だけ動かす
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    group(fn) { const old = curId; curId = old || ++gid; fn(); curId = old; },
    box(x, y, z, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, x + hx, -1, 0, 0, hx - x, 0, 1, 0, y + hy, 0, -1, 0, hy - y, 0, 0, 1, z + hz, 0, 0, -1, hz - z];
      add(0, { pl, c: [x, y, z], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 平面上の凸多角形に厚みを付けた板。o=原点、u・v=面の向き
    slab(o, u, v, pts, th, mat, pat) {
      u = unit(u); v = unit(v);
      const n = unit(cross(u, v));
      const q = pts.map(p => [o[0] + u[0] * p[0] + v[0] * p[1], o[1] + u[1] * p[0] + v[1] * p[1], o[2] + u[2] * p[0] + v[2] * p[1]]);
      const c = [0, 0, 0];
      for (const p of q) for (let k = 0; k < 3; k++) c[k] += p[k] / q.length;
      const dn = n[0] * c[0] + n[1] * c[1] + n[2] * c[2];
      const pl = [n[0], n[1], n[2], dn + th / 2, -n[0], -n[1], -n[2], th / 2 - dn];
      let r = 0;
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length];
        let m = unit(cross(sub(b, a), n));
        if (m[0] * (c[0] - a[0]) + m[1] * (c[1] - a[1]) + m[2] * (c[2] - a[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * a[0] + m[1] * a[1] + m[2] * a[2]);
        r = Math.max(r, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]));
      }
      add(0, { pl, c, r: r + th, mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, top) { // 楕円体。top より上は平らに切る
      add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, top });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      S.group(() => {
        const seg = []; let tot = 0;
        for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); const l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
        const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const p = lerp(pts[i], pts[i + 1], seg[i] ? Math.min(1, d / seg[i]) : 0);
          S.ball(p, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    // ここから下は立体を描いた後に重ねる小物。3D座標は手前の立体に隠れる
    stamp(p, rows, map, tol) {
      const q = proj(p), d = q[2] + (tol === undefined ? 4 : tol);
      over.push(() => {
        const x0 = q[0] - (rows[0].length >> 1), y0 = q[1] - (rows.length >> 1);
        rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) setD(x0 + i, y0 + j, C(map[row[i]]), d); });
      });
    },
    line(a, b, color, tol) {
      const p = proj(a), q = proj(b), t = tol === undefined ? 4 : tol;
      over.push(() => {
        const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) || 1, c = C(color);
        for (let i = 0; i <= n; i++) setD(Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, p[2] + (q[2] - p[2]) * i / n + t);
      });
    },
    path(pts, color, tol) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, tol); },
    // 画面座標の丸の集まり（湯気・しずく・泡など）
    blob(list, fill, edge) {
      over.push(() => {
        const inside = (x, y) => list.some(q => (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) <= q[2] * q[2] + 0.3);
        let a = 99, b = 99, c = -99, d = -99;
        for (const q of list) { a = Math.min(a, q[0] - q[2]); b = Math.min(b, q[1] - q[2]); c = Math.max(c, q[0] + q[2]); d = Math.max(d, q[1] + q[2]); }
        for (let y = Math.floor(b) - 1; y <= Math.ceil(d) + 1; y++) {
          for (let x = Math.floor(a) - 1; x <= Math.ceil(c) + 1; x++) {
            if (inside(x, y)) set2(x, y, C(fill));
            else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) set2(x, y, C(edge));
          }
        }
      });
    },
    dot(x, y, color) { over.push(() => set2(x, y, C(color))); },
    steam(p, f, off, h) {
      const q = proj(p), t = (f / N * 2 + off) % 1, r = 1 + 2.2 * Math.sin(t * Math.PI);
      const x = Math.round(q[0] + Math.sin(t * TAU + off * 9) * 2.5), y = Math.round(q[1] - t * h);
      S.blob([[x, y, r], [x + Math.round(r * 0.8), y - Math.round(r * 0.8), r * 0.65]], "#f4f7ff", "#9aa4c6");
    },
    // +X を向いた頭（中心h・半径r）に目とほほ紅を置く
    face(h, r, closed) {
      for (const sg of [-1, 1]) {
        const e = [h[0] + r * 0.92, h[1] + sg * r * 0.4, h[2] - 0.5];
        if (closed) S.stamp(e, ["KKK"], { K: "#251728" }, 7);
        else S.stamp(e, ["WK", "KK", "KK"], { K: "#251728", W: "#ffffff" }, 7);
        S.stamp([h[0] + r * 0.76, h[1] + sg * r * 0.64, h[2] - r * 0.38], ["aa"], { a: "#ff8c82" }, 5);
      }
    },
    sparkle(p, f, off, color) {
      const t = (f + off) % 24;
      if (t >= 9) return;
      const q = proj(p), r = [1, 1, 2, 3, 3, 2, 2, 1, 1][t], c = color || "#ffe680";
      over.push(() => {
        for (let k = 1; k <= r; k++) { set2(q[0] - k, q[1], C(c)); set2(q[0] + k, q[1], C(c)); set2(q[0], q[1] - k, C(c)); set2(q[0], q[1] + k, C(c)); }
        set2(q[0], q[1], C("#ffffff"));
      });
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      if (p.top !== undefined && oz + s * dz > p.top) {
        s = (p.top - oz) / dz;
        const a = x + s * ex, b = y + s * ey, d = z + s * ez;
        if (a * a + b * b + d * d > 1) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; over = []; curM = null; curT = null; G = null; gid = 0; curId = 0;
    build(f, f * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目（手前の部品の縁の外側）に濃い線を入れ、外周は輪郭線で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 5, o = oid[i];
        px[i] = (col[l] && oid[l] !== o && dep[l] > z) || (col[r] && oid[r] !== o && dep[r] > z) ||
          (col[u] && oid[u] !== o && dep[u] > z) || (col[d] && oid[d] !== o && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const fn of over) fn();
    ctx.putImageData(img, 0, 0);
  }

  const blue = ramp("#2f86d8"), blueD = ramp("#1f58b0"), black = ramp("#322a48"), jaw = ramp("#4a3a5a"), eyeB = ramp("#62bcf0"), wood = ramp("#c28f52"), ringW = ramp("#8a5a2c"), bark = ramp("#6a4428");
  function build(f, ph) {
    OY = 47; K = 0.78; OX = 40;
    const sw = Math.sin(ph * 2), gap = f % 8 < 4 ? 2.6 : 0.7;
    // 輪切りの丸太を足場に
    S.cyl(0, 0, -8, 0, 21, 21, bark, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) {
        const r = Math.hypot(x, y);
        return r > 18.5 ? bark : (r % 5) < 1 ? ringW : wood;
      }
      return noise(Math.atan2(y, x) * 12, z / 5) > 0.66 ? ringW : bark;
    });
    S.yaw(0.12);
    const leg = (a, b, c) => {
      for (const sg of [-1, 1]) {
        const m = p => [p[0], sg * p[1], p[2]];
        S.group(() => {
          S.chain([m(a), m(b)], 2.4, 1.9, black);
          S.chain([m(b), m(c)], 1.6, 1.1, blueD);
          S.chain([m(c), m([c[0] + 3, c[1] + 1, c[2]])], 0.9, 0.9, black);
        });
      }
    };
    leg([-7, 6, 8], [-15, 17, 13], [-23, 20, 1.5]);
    leg([0, 7, 8], [-1, 20, 13], [-4, 26, 1.5]);
    leg([8, 6, 8], [15, 16, 13], [20, 22, 1.5]);
    const spots = [[-17, 4, 3], [-12, -6, 3.4], [-6, 7, 3.6], [-4, -3, 2.6], [3, 4, 3], [4, -7, 3], [-13, 8, 2.4]];
    S.ell(-7, 0, 10, 15, 10, 7.5, blue, (x, y, z) => {
      if (Math.abs(y) < 0.8 && x < 6) return black;
      for (const [a, b, r] of spots) if (Math.hypot(x - a, y - b) < r) return black;
      return blue;
    });
    S.ell(10, 0, 10.5, 6.4, 7.4, 5.6, blue, (x, y) => (Math.hypot(x - 10, Math.abs(y) - 4) < 2.2 ? black : blue));
    S.ell(18, 0, 10, 5.4, 6, 5, black);
    for (const sg of [-1, 1]) {
      S.ell(19.5, sg * 4.6, 12.4, 2.8, 2.6, 2.8, eyeB);
      S.stamp([21, sg * 5.8, 13.6], ["WK", "KK"], { K: "#14101c", W: "#ffffff" }, 6);
      S.chain([[22, sg * 2.5, 8.5], [27, sg * (3 + gap), 8], [29, sg * gap * 0.6, 8]], 1.5, 0.8, jaw, null, 0.7);
      const w = sw * sg * 5 + sw * 3;
      const hi = sg > 0 ? 10 : 0;
      const p = bez([20, sg * 3, 14], [30, sg * 18 + w, 40 + hi], [-4, sg * 28 + w * 0.8, 24 + hi - w * sg * 0.6], 20);
      S.group(() => {
        for (let i = 0; i < p.length - 1; i++) S.chain([p[i], p[i + 1]], 1.1, 1.1, i % 4 < 2 ? black : blue, null, 0.8);
        for (let i = 4; i < p.length; i += 4) S.ball(p[i], 1.7, black);
      });
    }
    S.sparkle([-8, -2, 19], f, 3, "#c4ecff");
    S.sparkle([9, 3, 18], f, 15, "#c4ecff");
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return longhorn_beetle_iso;
}
]);
