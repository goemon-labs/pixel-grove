window.pixelBatch("4221-iso",[
function(){
const calligrapher_iso = (() => {
  // 書道家　12fps・48コマ（アイソメトリック立体）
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

  const skin = ramp("#ffc99c", 0.42), hair = ramp("#3a2c52"), navy = ramp("#30468c"), navyD = ramp("#1f2e64"), white = ramp("#eef0fa", 0.4), red = ramp("#c8262c");
  const ink = flat("#17121f"), inkB = ramp("#2a2038"), woodB = ramp("#d98e34"), ferrule = ramp("#c8a860"), bristle = ramp("#f2e9d8", 0.36);
  function build(f, ph) {
    OY = 62; K = 0.85; OX = 24;
    S.yaw(0.5);
    const u = (f + 20) % 48;
    const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    const sw = u < 34 ? ease((u - 10) / 10) : 1 - ease((u - 34) / 14);
    for (const sg of [-1, 1]) S.ell(3, sg * 6.5, 2, 5.4, 4, 2.2, white);
    S.cyl(0, 0, 3, 20, 13.5, 8.5, navy, (x, y, z) => {
      const a = ((Math.atan2(y, x) / TAU * 14) % 1 + 1) % 1;
      return a < 0.16 ? navyD : navy;
    });
    S.cyl(0, 0, 20, 31, 8.6, 8.2, white, (x, y, z) => {
      if (x > 2 && z > 22 && Math.abs(Math.abs(y) - (z - 25) * 0.8) < 1.3) return red;
      return white;
    });
    S.cyl(0, 0, 19, 22, 9.4, 9.4, navyD);
    S.chain(bez([-9, 0, 45], [-19, -2, 44], [-19 - sw * 3, -3, 26 + Math.sin(ph * 2) * 2], 10), 4.4, 1.6, hair);
    const H = [0, 0, 41];
    S.ell(H[0], H[1], H[2], 10.5, 10.5, 10, skin);
    S.ell(-0.6, 0, 42, 11.6, 11.6, 10.8, hair, (x, y, z) => (x > 3 && z < 47.5 + Math.sin(y * 0.9) * 1.4 && Math.abs(y) < 9 ? null : hair));
    S.ell(-8, 0, 47, 3.4, 4.4, 3.4, red);
    S.face(H, 10.4, false);
    for (const sg of [-1, 1]) S.line([10, sg * 2.4, 44], [9.6, sg * 6, 44], "#17121f", 7);
    S.line([10.4, -1.4, 35], [10.4, 1.4, 35], "#8a3a30", 7);
    S.yaw(0);
    // 大筆（画面に向いた面で振る）
    const a = (8 + sw * 105) * Math.PI / 180;
    const piv = P(5 + sw * 3, 13, 22);
    const at = (ang, d) => [piv[0] + Math.sin(ang) * d * 0.7071, piv[1] - Math.sin(ang) * d * 0.7071, piv[2] + Math.cos(ang) * d];
    const q = d => at(a, d);
    if (u >= 12 && u < 40) {
      const from = (8 + 105 * ease((u - 24) / 16)) * Math.PI / 180;
      if (a - from > 0.04) {
        const pts = [];
        for (let t = from; t <= a; t += 0.06) pts.push(at(t, 30 + Math.sin(t * 7) * 0.6));
        S.group(() => {
          for (let i = 0; i < pts.length; i++) S.ball(pts[i], 0.8 + 2.4 * i / pts.length, ink);
        });
      }
    }
    S.chain([q(-13), q(20)], 2.1, 2.1, woodB);
    S.ball(q(-14), 2.8, red);
    S.chain([q(19), q(23)], 3.8, 3.8, ferrule);
    S.group(() => {
      S.chain([q(24.5), q(28)], 3.8, 4.8, bristle);
      S.chain([q(29), q(37)], 4.8, 0.9, inkB);
    });
    // 腕と手
    S.yaw(0.5);
    const toLocal = w => mv(Rz(-0.5), w);
    const h1 = toLocal(q(-3)), h2 = toLocal(q(8));
    S.chain([[0, -8.5, 29], [3, -10, 22 + sw * 2], h1], 3.8, 3, white);
    S.chain([[0, 8.5, 29], [6, 12, 25 + sw * 3], h2], 3.8, 3, white);
    S.ball(h1, 3, skin);
    S.ball(h2, 3, skin);
    if (u >= 17 && u < 34) {
      const t = (u - 17) / 17;
      for (const [x, z, dx, dz] of [[19, 16, 7, 4], [15, 8, 5, 7], [23, 26, 5, -4], [21, 11, 6, 8], [9, 4, -2, 2]]) {
        const p = proj([0, 0, 0]);
        S.blob([[Math.round(p[0] + x + dx * t), Math.min(74, Math.round(p[1] - z + dz * t + t * t * 3)), 2.2 * (1 - t * 0.55)]], "#17121f");
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return calligrapher_iso;
},
function(){
const gyoji_referee_iso = (() => {
  // 相撲の行司　12fps・48コマ（アイソメトリック立体）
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

  const skin = ramp("#ffc99c", 0.42), gold = ramp("#f0b81e"), goldL = ramp("#ffdc50"), purple = ramp("#6e36a4"), black = ramp("#362a4a"), red = ramp("#c8262c"), white = ramp("#eef0fa", 0.4), woodG = ramp("#8a4a14");
  function build(f, ph) {
    OY = 67; K = 0.9; OX = 40;
    S.yaw(0.5);
    const lift = Math.max(0, Math.min(1, 0.5 - 0.85 * Math.cos(ph))), L = lift * 11;
    const brocade = (x, y, z) => {
      const a = Math.atan2(y, x) * 10;
      const p = ((a + z) % 8 + 8) % 8, q = ((a - z) % 8 + 8) % 8;
      if (p < 1.3 && q < 2.6) return goldL;
      return p < 1 || q < 1 ? gold : purple;
    };
    for (const sg of [-1, 1]) S.ell(3, sg * 6.5, 2, 5.4, 4, 2.2, white);
    S.cyl(0, 0, 3, 20, 13, 8.6, purple, brocade);
    S.cyl(0, 0, 20, 31, 8.8, 8.4, purple, (x, y, z) => {
      if (x > 3) {
        const d = Math.abs(y) - (z - 24) * 0.7;
        if (d < -1.2 && z > 25) return white;
        if (Math.abs(d) < 1.2 && z > 23) return goldL;
      }
      return brocade(x, y, z);
    });
    S.cyl(0, 0, 18, 21.6, 9.6, 9.6, gold);
    const H = [0, 0, 40.5];
    S.ell(H[0], H[1], H[2], 10.5, 10.5, 10, skin);
    S.ell(-0.6, 0, 41.5, 11.4, 11.4, 10.4, black, (x, y, z) => (x > 3 && z < 48 && Math.abs(y) < 8.6 ? null : black));
    // 烏帽子
    S.group(() => {
      S.ell(-1, 0, 49, 8.6, 9, 4.4, black);
      S.chain([[-1, 0, 50], [-4, 0, 57], [-8, 0, 60]], 6.4, 3.6, black, null, 1.2);
    });
    S.line([5, -4, 53], [1, -5, 59], "#8a7cac", 8);
    S.face(H, 10.4, false);
    for (const sg of [-1, 1]) {
      S.line([10, sg * 2.2, 44], [9.4, sg * 6, 45], "#140e1c", 7);
      S.line([8, sg * 8, 42], [9, sg * 2, 31], "#f4f0ff", 8);
    }
    S.ball([11, 0, 31], 1.6, white);
    if (f % 24 < 12) S.stamp([10.6, 0, 35], [".aa.", "aaaa", ".aa."], { a: "#8a2a2a" }, 8);
    else S.line([10.6, -1.6, 35], [10.6, 1.6, 35], "#8a3a30", 8);
    // 左の袖と手
    S.chain([[0, -9, 29], [2, -13, 23], [4, -15, 16]], 3.6, 5.2, purple, brocade);
    S.ball([6, -15.5, 12], 2.8, skin);
    // 軍配を持つ腕
    const hand = [8, 15, 23 + L];
    S.chain([[0, 9, 29], [3, 14, 23 + L * 0.5], hand], 4.2, 3.2, purple, brocade);
    S.ball([4, 13, 22 + L * 0.5], 4.6, purple, brocade);
    S.yaw(0);
    const w = mv(Rz(0.5), hand);
    const g = [w[0] - 3.5, w[1] + 4.5, w[2] + 17];
    S.chain([[w[0], w[1], w[2] - 5], [g[0], g[1], g[2] - 9]], 1.5, 1.5, woodG);
    const disc = (cz, rx, rz, th, mat) => {
      const pts = [];
      for (let i = 0; i < 12; i++) pts.push([Math.cos(i / 12 * TAU) * rx, Math.sin(i / 12 * TAU) * rz]);
      S.slab([g[0], g[1], cz], [1, -1, 0], [0, 0, 1], pts, th, mat);
    };
    S.group(() => { disc(g[2] + 3.5, 10, 9, 2.4, goldL); disc(g[2] - 5, 7.6, 6.6, 2.4, goldL); });
    S.group(() => { disc(g[2] + 3.5, 8, 7, 3.6, black); disc(g[2] - 5, 5.6, 4.6, 3.6, black); });
    disc(g[2] + 3, 4, 4, 4.8, red);
    S.line([g[0] - 2, g[1] + 6, g[2] + 6], [g[0] + 1, g[1] + 3, g[2] + 10], "#ffffff", 6);
    S.ball(w, 3.2, skin);
    const t = Math.sin(ph - 1) * 3;
    S.chain([[w[0], w[1], w[2] - 6], [w[0] - 1 + t * 0.7, w[1] + 1 - t * 0.7, w[2] - 11], [w[0] - 1 + t, w[1] + 1 - t, w[2] - 14]], 1, 2.6, red);
    S.chain([[w[0] + 1, w[1] - 1, w[2] - 6], [w[0] + 4 + t * 0.4, w[1] - 4 - t * 0.4, w[2] - 10], [w[0] + 5 + t * 0.7, w[1] - 5 - t * 0.7, w[2] - 13]], 1, 2.4, red);
    S.ball([w[0], w[1], w[2] - 6], 2, gold);
    S.sparkle([g[0] + 4, g[1] - 5, g[2] + 10], f, 4);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gyoji_referee_iso;
},
function(){
const yamabushi_iso = (() => {
  // 山伏　12fps・48コマ（アイソメトリック立体）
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

  const skin = ramp("#f8ba8c", 0.42), white = ramp("#eceef8", 0.42), whiteD = ramp("#c8cde4"), black = ramp("#362a4a"), orange = ramp("#ff9428"), gold = ramp("#f0b81e"), woodY = ramp("#7a4a20"), straw = ramp("#bc8c44");
  const shell = ramp("#f2c692", 0.42), shellD = ramp("#b8703c"), lip = ramp("#c86048"), lipIn = ramp("#8a3420");
  function build(f, ph) {
    OY = 57; K = 0.75; OX = 34;
    S.yaw(0.2);
    const puff = f % 24 < 16 ? 1 : 0;
    // 錫杖
    S.chain([[1, 18, 0], [1, 18, 47]], 1.5, 1.5, woodY);
    const ring = (c, r, th, mat) => {
      const pts = [];
      for (let i = 0; i <= 20; i++) pts.push([c[0] + Math.cos(i / 20 * TAU) * r * 0.7071, c[1] - Math.cos(i / 20 * TAU) * r * 0.7071, c[2] + Math.sin(i / 20 * TAU) * r * 1.15]);
      S.chain(pts, th, th, mat, null, 0.8);
    };
    ring([1, 18, 54], 6, 1.2, gold);
    S.chain([[1, 18, 47], [1, 18, 58]], 0.9, 0.9, gold);
    S.ball([1, 18, 61], 2, gold);
    S.ball([1, 18, 47], 2.4, gold);
    const j = Math.sin(ph * 4);
    for (const sg of [-1, 1]) ring([1 + sg * 4 + j * 0.6, 18 - sg * 4 - j * 0.6, 49], 2.6, 0.8, gold);
    // 脚絆と草鞋、胴
    for (const sg of [-1, 1]) {
      S.ell(2, sg * 5.5, 1.8, 6, 3.8, 2, straw);
      S.cyl(0, sg * 5.5, 3, 11, 3.2, 3.8, whiteD);
    }
    S.cyl(0, 0, 9, 21, 11.5, 8.6, white, (x, y, z) => (((Math.atan2(y, x) / TAU * 10) % 1 + 1) % 1 < 0.14 ? whiteD : white));
    S.cyl(0, 0, 21, 32, 8.8, 8.2, white, (x, y, z) => (x > 3 && Math.abs(Math.abs(y) - 3.6) < 1.1 ? gold : white));
    S.cyl(0, 0, 19, 22.4, 9.6, 9.6, black);
    for (const [y, z] of [[-4.6, 28], [-4.6, 17], [4.6, 28], [4.6, 17]]) S.ball([z > 22 ? 8.4 : 10, y, z], 2.9, orange);
    const H = [0, 0, 41];
    S.ell(H[0], H[1], H[2], 10.5, 10.5, 10, skin);
    S.ell(-0.8, 0, 41.6, 11.4, 11.4, 10.4, black, (x, y, z) => (x > 2.5 && z < 48.5 && Math.abs(y) < 8.8 ? null : black));
    // 頭巾（額の上の小さな黒い角帽）
    S.cyl(7.6, 0, 48, 54.5, 4.6, 3, black);
    S.line([5, -8, 47], [-4, -9, 39], "#c48a10", 8);
    S.line([5, 8, 47], [-4, 9, 39], "#c48a10", 8);
    for (const sg of [-1, 1]) {
      S.stamp([9.8, sg * 4.2, 40.5], ["a..a", ".aa."], { a: "#140e1c" }, 7);
      S.line([10, sg * 2, 43], [9.4, sg * 6, 45], "#140e1c", 7);
    }
    S.ell(7.2, -4.6, 36.4, 3 + puff * 0.7, 3 + puff * 0.7, 2.6 + puff * 0.5, skin);
    S.ell(7.2, 4.6, 36.4, 3 + puff * 0.7, 3 + puff * 0.7, 2.6 + puff * 0.5, skin);
    // 法螺貝
    S.ball([11, 0, 35], 1.6, gold);
    const spot = (x, y, z) => (noise(x / 2.4, y / 2.4, z / 2.4) > 0.78 ? shellD : shell);
    S.group(() => {
      S.chain([[11.5, -1, 35], [15, -5, 34.5], [18, -10, 33], [20, -14, 32]], 1.6, 6.6, shell, (x, y, z) => ((Math.floor((x + y) / 3.4) % 2) && noise(x / 2, y / 2, z / 2) > 0.5 ? shellD : spot(x, y, z)), 0.9);
      for (const [a, b, c] of [[17, -6, 39], [20, -10, 38.5], [16, -12, 38]]) S.ball([a, b, c], 1.6, shell);
    });
    S.ell(23, -18, 31, 3.6, 4.4, 6, lip);
    S.ell(24.6, -19, 31, 2.4, 2.8, 4, lipIn);
    S.chain([[0, -8.5, 30], [6, -13, 23], [14, -10, 27]], 3.8, 3, white);
    S.ball([15.5, -9, 28], 3, skin);
    S.chain([[0, 8.5, 30], [8, 9, 24], [13, 1, 29]], 3.8, 3, white);
    S.ball([13.5, -0.5, 31], 2.8, skin);
    // 音の輪
    const m = proj([25, -21, 31]);
    for (let k = 0; k < 3; k++) {
      const t = (f / 24 + k / 3) % 1, r = 3 + t * 10, c = t < 0.5 ? "#ffe04a" : "#ffb22a";
      const pts = [];
      for (let i = -10; i <= 10; i++) pts.push([Math.round(m[0] + Math.cos(0.1 + i / 11) * r), Math.round(m[1] + Math.sin(0.1 + i / 11) * r)]);
      S.blob(pts.map(p => [p[0], p[1], 0.6]), c, "#8a4a10");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return yamabushi_iso;
},
function(){
const chocolatier_iso = (() => {
  // ショコラティエ　12fps・48コマ（アイソメトリック立体）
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

  const skin = ramp("#ffc99c", 0.42), hair = ramp("#b4642a"), white = ramp("#f2f3fb", 0.4), brown = ramp("#844428"), red = ramp("#c8262c"), silver = ramp("#c4cce2", 0.46), silverL = ramp("#e8edfa", 0.4);
  const choco = ramp("#6e321a"), chocoL = ramp("#984c26"), wood = ramp("#c08030");
  function build(f, ph) {
    OY = 59; K = 0.72; OX = 35;
    S.yaw(0.35);
    const s = Math.sin(ph * 2), sy = s * 9;
    for (const sg of [-1, 1]) {
      S.ell(-8, sg * 5, 2, 5, 3.6, 2, brown);
      S.cyl(-9, sg * 5, 2, 17, 3.6, 4, hair);
    }
    S.cyl(-9, 0, 15, 36, 9.6, 8.4, white, (x, y, z) => {
      if (x > -5 && z < 28 && Math.abs(y) < 7) return brown;
      if (x > -5 && Math.abs(Math.abs(y) - 4.6) < 1) return brown;
      return white;
    });
    S.ball([-1.4, 0, 34], 2.2, red);
    const H = [-8, 0, 45];
    S.ell(H[0], H[1], H[2], 10.4, 10.4, 9.8, skin);
    S.ell(H[0] - 0.8, 0, H[2] + 0.8, 11.4, 11.4, 10.2, hair, (x, y, z) => (x > H[0] + 2.5 && z < H[2] + 6 && Math.abs(y) < 8.6 ? null : hair));
    S.group(() => {
      S.cyl(-9, 0, 52, 57, 8, 8.4, white);
      for (const [a, b] of [[-5, 0], [3, -5], [3, 5]]) S.ball([-9 + a, b, 59.5], 6, white);
      S.ball([-9, 0, 61], 6.4, white);
    });
    S.face(H, 10.3, f > 44);
    S.stamp([H[0] + 10.4, 0, H[2] - 5.4], ["a...a", ".aaa."], { a: "#8a3a30" }, 7);
    // 銀の台
    for (const x of [3, 17]) for (const y of [-19, 19]) S.cyl(x, y, 0, 17, 1.8, 2.2, silver);
    S.box(10, 0, 18.5, 11, 23, 2.4, silver, (x, y, z, nx, ny, nz) => (nz > 0.9 ? ((((x + y * 0.5) % 17) + 17) % 17 < 2.2 ? flat("#ffffff") : silverL) : silver));
    S.ell(11, 0, 20.8, 8, 18, 1.6, choco);
    S.ell(14, -15, 20.6, 4.6, 4, 1.4, choco);
    const dir = Math.cos(ph * 2) > 0 ? 1 : -1;
    for (const k of [0, 1]) {
      const wy = sy - dir * (9 + k * 6);
      if (Math.abs(wy) > 15) continue;
      S.chain(bez([7, wy - dir * 3, 22], [11, wy + dir * 3, 24.6 - k], [16, wy - dir * 2, 22], 8), 2 - k * 0.5, 1.2, chocoL);
      S.line([9, wy, 25], [12, wy + dir, 25], "#f8c890", 6);
    }
    // へら
    S.slab([12, sy, 25], [0, 1, 0], [1, 0, -0.15], [[-6, -3], [6, -3], [5, 5], [-5, 5]], 1.6, silverL);
    S.line([16.5, sy - 5, 25], [16.5, sy + 5, 25], "#4a2012", 6);
    S.chain([[9, sy - dir, 27], [3, sy - dir * 3, 33]], 1.8, 2.2, wood);
    S.ell(13, sy + dir * 9, 23, 3, 2.6, 2, choco);
    // 両腕
    const h = [3, sy - dir * 3, 33];
    S.chain([[-8, -9, 32], [-4, -14, 26], [h[0] - 1, h[1] - 3, h[2]]], 3.8, 3, white);
    S.chain([[-8, 9, 32], [-4, 14, 26], [h[0] - 1, h[1] + 3, h[2] - 1]], 3.8, 3, white);
    S.ball([h[0], h[1] - 2.6, h[2]], 3, skin);
    S.ball([h[0] + 1, h[1] + 2.6, h[2] - 1], 3, skin);
    S.sparkle([17, -17, 24], f, 0, "#fff2c0");
    S.sparkle([18, 14, 23], f, 12, "#fff2c0");
    S.sparkle([-12, -18, 54], f, 7);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chocolatier_iso;
},
function(){
const tengu_yokai_iso = (() => {
  // 大天狗　12fps・48コマ（アイソメトリック立体）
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

  const red = ramp("#d83428"), white = ramp("#eceef8", 0.42), wing = ramp("#3a3254", 0.6), wingL = ramp("#574c78", 0.55), black = ramp("#362a4a"), purple = ramp("#6e36a4"), orange = ramp("#ff9428"), wood = ramp("#a8601c");
  const green = ramp("#48a438"), greenL = ramp("#80cc48");
  function build(f, ph) {
    OY = 63; K = 0.69; OX = 46;
    S.yaw(0.35);
    const flap = Math.sin(ph * 2), b = -Math.cos(ph * 2) * 2, lift = flap * 8;
    for (const d of [-1, 1]) {
      const o = [-8, d * 5, 29 + b], u = unit([-0.25, d, 0]), v = [0, 0, 1];
      const at = (a, c) => [o[0] + u[0] * a, o[1] + u[1] * a, o[2] + c + lift * a / 28];
      const tips = [[6, 10], [18, 20], [29, 22], [26, 11], [28, 3], [22, -3], [22, -11], [13, -11], [6, -13]];
      for (let i = 0; i < tips.length - 1; i++) {
        const p = [[0, 0], [tips[i][0], tips[i][1] + lift * tips[i][0] / 28], [tips[i + 1][0], tips[i + 1][1] + lift * tips[i + 1][0] / 28]];
        S.slab(o, u, v, p, 2, i % 2 ? wingL : wing);
      }
      S.chain([at(0, 2), at(10, 14), at(29, 22)], 2.4, 1.2, wing);
      for (const [a, c] of [[25, 11], [25, 1], [19, -9]]) S.line(at(4, 1), at(a, c), "#7c6cae", 6);
    }
    // 脚と一本歯の下駄
    for (const sg of [-1, 1]) {
      S.cyl(0, sg * 5.5, 7 + b, 14 + b, 2.8, 3.4, white);
      S.box(1, sg * 5.5, 6 + b, 5.4, 3.4, 1.3, wood);
      S.box(1, sg * 5.5, 2.8 + b, 1.3, 3, 2.2, wood);
    }
    S.cyl(0, 0, 12 + b, 23 + b, 12, 8.6, purple, (x, y, z) => (((Math.atan2(y, x) / TAU * 10) % 1 + 1) % 1 < 0.14 ? black : purple));
    S.cyl(0, 0, 23 + b, 33 + b, 8.8, 8.2, white, (x, y, z) => (x > 3 && Math.abs(Math.abs(y) - 3.6) < 1.1 ? orange : white));
    S.cyl(0, 0, 21.4 + b, 24.8 + b, 9.6, 9.6, black);
    for (const [y, z] of [[-4.6, 31], [-4.6, 20], [4.6, 31], [4.6, 20]]) S.ball([z > 24 ? 8.2 : 10.4, y, z + b], 2.5, orange);
    const H = [0, 0, 42 + b];
    S.ell(H[0], H[1], H[2], 10.4, 10.4, 10, red);
    S.group(() => {
      S.ell(-1.6, 0, 43 + b, 11.6, 11.8, 10.6, white, (x, y, z) => (x > -1 && z < 51.5 + b && Math.abs(y) < 9.6 ? null : white));
      for (const [x, y, z] of [[-6, -9, 36], [-6, 9, 36], [-10, 0, 35], [-9, -6, 33], [-9, 6, 33]]) S.ball([x, y, z + b], 4.2, white);
    });
    S.box(4.6, 0, 55 + b, 2.6, 2.6, 3, black);
    S.box(4.6, 0, 52.6 + b, 3.2, 3.2, 0.8, orange);
    for (const sg of [-1, 1]) {
      S.chain([[10, sg * 2, 45.5 + b], [8, sg * 8, 49 + b]], 1.5, 0.9, white);
      S.stamp([10, sg * 4.2, 43 + b], ["KYY", "KKY"], { K: "#251728", Y: "#ffd830" }, 7);
    }
    // 白いひげと長い鼻
    S.group(() => {
      for (const sg of [-1, 1]) S.chain([[10, sg * 1, 37.4 + b], [9, sg * 7, 35 + b]], 2, 1, white);
      S.chain([[8, 0, 34 + b], [10, 0, 29 + b]], 3, 0.9, white);
    });
    S.group(() => {
      S.chain([[9, 0, 41 + b], [21, 0, 40 + b]], 2.6, 2.6, red);
      S.ball([21.5, 0, 40 + b], 3.3, red);
    });
    S.stamp([22.6, 0.6, 42 + b], ["a.", "aa"], { a: "#ffc0a0" }, 8);
    // 腕と葉団扇
    S.chain([[0, -8.5, 31 + b], [5, -13, 25 + b], [10, -9, 21 + b]], 3.6, 2.6, white);
    S.ball([11, -8, 20.5 + b], 2.8, red);
    const hand = [6, 19, 23 + b];
    S.chain([[0, 8.5, 31 + b], [4, 15, 24 + b], hand], 3.6, 2.6, white);
    S.yaw(0);
    const h = mv(Rz(0.35), hand);
    const wave = Math.sin(ph * 4) * 0.22;
    const c = [h[0] - 2, h[1] + 3, h[2] + 9];
    S.chain([[h[0], h[1], h[2] - 4], c], 1.4, 1.4, wood);
    const U = [0.7071, -0.7071, 0], V = [0, 0, 1];
    [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5, 2.1].forEach((a, i) => {
      const A = a + wave, l = 13 - Math.abs(a - 0.2) * 1.2;
      const R = (ang, r) => [Math.sin(ang) * r, Math.cos(ang) * r];
      S.slab(c, U, V, [[0, 0], R(A - 0.34, 7), R(A, l), R(A + 0.34, 7)], 1.6 + (i % 2) * 0.4, i % 2 ? greenL : green);
      const tip = R(A, l - 2);
      S.line(c, [c[0] + U[0] * tip[0], c[1] + U[1] * tip[0], c[2] + tip[1]], "#d8f890", 6);
    });
    S.ball(h, 3, red);
    // 風の渦
    const base = proj(h);
    for (let k = 0; k < 2; k++) {
      const t = (f / 24 + k * 0.5) % 1;
      const cx = base[0] - 1 + t * 2 - k * 3, cy = base[1] + 12 - k * 3 + t * 2, sz = 4.5 + t * 4.5;
      const pts = [];
      for (let q = 0; q < 1; q += 0.025) {
        const a = q * 8.5 - f * 0.52 + k * 3, r = sz * (0.2 + q * 0.8);
        pts.push([Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.7), 0.7]);
      }
      S.blob(pts, "#c4f2ff", "#2a6aa0");
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tengu_yokai_iso;
},
function(){
const yukionna_iso = (() => {
  // 雪女　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 39, OY = 65, K = 1;
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const kimono = ramp("#e9f0ff", 0.42), shade2 = ramp("#b9c8ee", 0.45), skin = ramp("#d4e4fb", 0.4), hair = ramp("#35356e", 0.5);
  const hairHi = ramp("#5c60a8", 0.4), obi = ramp("#7a58b8"), pink = flat("#e79ac6"), dark = flat("#232352"), lip = flat("#8a5a9a");
  const flower = ramp("#4aa8f0"), snow = hex("#ffffff"), ice = hex("#4fb4ee");

  function build(t, ph) {
    const sw = Math.sin(ph), sw2 = Math.sin(ph * 2 - 1);
    S.with(Rz(1.3), null, null, () => {
      // 長い黒髪（背中でなびく）
      S.chain([[-5, 0, 45], [-9, sw, 34], [-12 - sw2, 3 * sw, 22], [-15 - 2 * sw, 5 * sw, 12]], 8, 3.2, hair);
      S.chain([[-5, -6, 42], [-9, -9 + 2 * sw2, 28], [-13, -11 + 3 * sw2, 17]], 4, 1.6, hair);
      // 着物の裾と胴
      const fold = (lx, ly, lz) => (lz < 4 || Math.abs(ly - lx * 0.3 + 3) < 0.7 && lz < 19 ? shade2 : kimono);
      S.cyl(0, 0, 0, 22, 13, 7, kimono, fold);
      S.cyl(0, 0, 22, 27, 7.6, 7.4, obi, (lx, ly, lz) => (lz > 23.6 && lz < 25 ? pink : obi));
      S.cyl(0, 0, 27, 36, 7.2, 5.6, kimono, (lx, ly, lz) => (lx > 2 && Math.abs(Math.abs(ly) - (lz - 27) * 0.55) < 0.9 ? shade2 : kimono));
      // 頭と顔
      S.ell(0.5, 0, 43, 8.6, 8.4, 8.6, skin);
      S.ell(-1, 0, 44.6, 10, 10, 9.6, hair, (lx, ly, lz) => {
        if (lx > 2.5 && lz < 48.5 - Math.abs(ly) * 0.15 && Math.abs(ly) < 7.6) return null;
        return lz > 49 && lz < 52 && lx > -4 ? hairHi : hair;
      });
      for (const sg of [-1, 1]) {
        S.chain([[4, sg * 8, 46], [4, sg * 8.6, 36], [3 - sw2, sg * 9.6 + sw, 27]], 2.4, 1.1, hair);
        S.box(8.9, sg * 3, 44.6, 0.5, 1.4, 0.5, dark);
      }
      S.box(9.2, 0, 40.2, 0.4, 0.9, 0.5, lip);
      // 口元を隠す右袖
      S.tube([0, 8, 33], [10, 3, 35], 4, 3.4, kimono);
      S.slab([[10, 7, 39], [10, -1, 38], [9, 0, 30], [6, 7, 24 + sw], [5, 9, 34]], 3.4, kimono, (lx, ly, lz) => (lz < 28 ? shade2 : kimono));
      S.ball([11, 0, 38], 1.8, skin);
      // 左袖（風になびく）
      S.tube([0, -7, 33], [3, -11, 27], 3.6, 3.8, kimono);
      S.slab([[4, -9, 31], [4, -13, 28], [-1 - 2 * sw, -16 - sw2, 16], [1, -10, 15 + sw]], 3, kimono, (lx, ly, lz) => (lz < 19 ? shade2 : kimono));
      S.ball([5, -11.5, 26], 1.6, skin);
      // 髪飾り
      S.ball([1, -9.4, 49], 2.4, flower);
      S.ball([2.6, -9.6, 49.4], 0.9, flat("#dff4ff"));
      // 吐息と雪の結晶
      for (let k = 0; k < 6; k++) {
        const u = (t / 48 * 2 + k / 6) % 1;
        const p = [12 + u * 15, 1 + Math.sin(u * 5 + k * 2) * 6, 39 + u * (k % 2 ? 13 : -11)];
        S.spark(p, u < 0.2 || u > 0.85 ? 0 : k % 3 === 0 ? 2 : 1, k % 2 ? snow : ice, ice);
      }
    });
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return yukionna_iso;
},
function(){
const salamander_spirit_iso = (() => {
  // サラマンダー　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 37, OY = 62, K = 0.895;
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#f4691c"), dark = ramp("#c8361a"), belly = ramp("#ffd27a", 0.45), spot = ramp("#ffd83a", 0.4);
  const eyeY = ramp("#ffe13c", 0.35), pupil = flat("#2a1420"), white = flat("#ffffff"), flameR = flat("#e8321c"), flameO = flat("#ff8a1e"), flameY = flat("#ffd83a");
  const ember = hex("#ff6a1c"), emberY = hex("#ffd83a"), claw = flat("#fff0c8");

  function build(t, ph) {
    const sw = Math.sin(ph), flick = (k) => Math.sin(ph * 4 + k * 2.1);
    const spots = (lx, ly, lz) => {
      if (lz < 10) return belly;
      return Math.sin(lx * 0.75) * Math.sin(ly * 0.8 + 1) * Math.sin(lz * 0.7 + 2) > 0.34 ? spot : body;
    };
    S.with(Rz(1.75), null, null, () => {
      // 尾と尾の炎
      const tail = [[-9, 0, 12], [-18, 2 * sw, 12], [-23, 6 * sw, 19], [-21, 8 * sw, 29]];
      S.chain(tail, 5.6, 2, body, (lx, ly, lz) => (lz < 8 ? belly : body));
      const tip = tail[3];
      S.ball([tip[0], tip[1], tip[2] + 2], 3.4, flameR);
      S.tube([tip[0], tip[1], tip[2] + 2], [tip[0] - 1, tip[1] + flick(0), tip[2] + 13 + flick(1)], 3.6, 0.2, flameR);
      S.tube([tip[0] + 2, tip[1] + 1.4, tip[2] + 2], [tip[0] + 3.4, tip[1] + 2 + flick(2), tip[2] + 9 + flick(3)], 2.8, 0.2, flameO);
      S.tube([tip[0] - 2, tip[1] - 1, tip[2] + 3], [tip[0] - 6, tip[1] - 2 + flick(4), tip[2] + 9 + flick(5)], 2.2, 0.2, flameO);
      S.ball([tip[0] + 3.4, tip[1] + 2.6, tip[2] + 3], 1.6, flameY);
      // 脚
      for (const [x, y] of [[9, 8], [-8, 8], [9, -8], [-8, -8]]) {
        S.tube([x * 0.85, y * 0.55, 11], [x + 2, y * 1.25, 2.5], 3.6, 2.6, body);
        S.ell(x + 3.6, y * 1.3, 1.8, 3.8, 2.8, 1.8, dark);
        for (let c = -1; c <= 1; c++) S.ball([x + 6.8, y * 1.3 + c * 1.8, 1], 0.8, claw);
      }
      // 胴
      S.ell(-1, 0, 13, 13.5, 8.4, 8, body, spots);
      // 背の炎のたてがみ
      for (let k = 0; k < 4; k++) {
        const x = 8 - k * 5.6, h = 9 + 2.6 * flick(k) - k * 0.6, z = 19 - k * k * 0.25;
        S.tube([x, 0, z - 2], [x - 3 + flick(k + 3), 0, z + h], 3.4, 0.3, flameR);
        S.tube([x + 1.4, 0.6, z - 1], [x - 0.6, 0.8, z + h * 0.65], 2.2, 0.2, k % 2 ? flameY : flameO);
      }
      // 頭
      S.ell(13, 0, 21, 8.8, 8.6, 8, body, spots);
      S.ell(20, 0, 18.4, 6, 6.4, 4.4, body, (lx, ly, lz) => (lz < 17.4 ? belly : body));
      S.box(25.4, 0, 17.6, 1, 2.8, 0.4, dark);
      for (const sg of [-1, 1]) {
        S.ball([17, sg * 6.6, 24.6], 3.5, eyeY);
        S.ell(19.6, sg * 7.8, 24.8, 1.2, 1.2, 2.2, pupil);
        S.ball([20.6, sg * 8, 26.4], 0.8, white);
        S.ball([25, sg * 2, 20.4], 0.7, pupil);
      }
      // 火の粉
      for (let k = 0; k < 6; k++) {
        const u = (t / 48 * 2 + k * 0.37) % 1;
        const base = k % 2 ? [tip[0], tip[1], tip[2] + 6] : [2 - k * 3, 0, 25];
        S.spark([base[0] - u * 4 + Math.sin(u * 6 + k) * 2, base[1], base[2] + u * 13], u < 0.45 && k % 3 === 0 ? 1 : 0, k % 2 ? emberY : ember, ember);
      }
    });
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return salamander_spirit_iso;
},
function(){
const hippogriff_iso = (() => {
  // ヒッポグリフ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 39, OY = 68, K = 0.861;
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const coat = ramp("#b0672c"), coatD = ramp("#7a4220"), white = ramp("#f1ece0", 0.45), tip = ramp("#e8c48c", 0.45);
  const gold = ramp("#f4b41c"), hoof = ramp("#8a8494"), dark = flat("#2a1420"), iris = flat("#ffd83a"), glint = flat("#ffffff");

  function build(t, ph) {
    const flap = Math.sin(ph), paw = Math.sin(ph * 2);
    S.with(Rz(1.75), null, null, () => {
      // 翼（奥→手前）
      const wing = (sg) => {
        const a = 0.55 + 0.48 * flap;
        const U = [-0.2, sg * Math.cos(a), Math.sin(a)], B = [-1, 0, -0.35];
        const P = (u, b) => [3 + U[0] * u + B[0] * b, sg * 6 + U[1] * u + B[1] * b, 36 + U[2] * u + B[2] * b];
        S.slab([P(0, 2), P(13, 2), P(24, 9), P(15, 14), P(0, 11)], 1.6, coat, (lx, ly, lz) => {
          const d = sub([lx, ly, lz], P(0, 0)), u = dot3(d, U);
          const b = -(d[0] + d[2] * 0.35) / 1.1;
          if (b < 4.5) return coatD;
          if (b > 8.5) return Math.floor((u + 40) / 3) % 2 ? tip : white;
          return Math.floor((u + 40) / 3.4) % 2 ? coat : tip;
        });
        S.chain([P(0, 1), P(13, 1), P(23, 8)], 2.6, 1.2, coatD);
        for (let k = 0; k < 4; k++) S.tube(P(5 + k * 4.6, 9), P(9 + k * 4.6, 17 - k * 1.4), 1.8, 0.5, k % 2 ? tip : white);
      };
      wing(1);
      // 尾
      S.chain([[-13, 0, 24], [-19, 2 * flap, 22], [-21, 3 * flap, 13], [-19, 4 * flap, 5]], 4, 1.8, coatD);
      // 後ろ脚
      for (const sg of [-1, 1]) {
        S.tube([-9, sg * 5, 22], [-2, sg * 6, 13], 4.6, 2.8, coat);
        S.tube([-2, sg * 6, 13], [-7, sg * 6, 3], 2.6, 2, coatD);
        S.cyl(-6.4, sg * 6, 0, 3.4, 3, 2.4, hoof);
      }
      // 胴（立ち上がり）
      S.ell(-8, 0, 23, 8.6, 8, 8.6, coat);
      S.tube([-8, 0, 23], [3, 0, 33], 8, 7.4, coat);
      S.ell(4, 0, 33, 8.4, 7.8, 8.4, coat, (lx, ly, lz) => (lx + lz > 39 ? white : coat));
      S.tube([6, 0, 36], [10, 0, 46], 5.8, 4.6, white);
      // 頭・くちばし・目
      S.ell(11.5, 0, 48, 7, 6, 6, white);
      for (const sg of [-1, 1]) {
        S.tube([8, sg * 3.6, 52], [3, sg * 5, 57], 2, 0.3, tip);
        S.ball([14.6, sg * 4.6, 49.4], 2.7, iris);
        S.ball([16.4, sg * 5.8, 49.4], 1.5, dark);
        S.box(15, sg * 4.8, 52.2, 2.2, 1, 0.6, coatD);
      }
      S.tube([16, 0, 47.6], [23, 0, 46], 3.4, 2, gold);
      S.chain([[22.6, 0, 46], [24.4, 0, 44], [23.6, 0, 41.8]], 2, 0.6, gold);
      S.tube([16, 0, 44.6], [20.5, 0, 43.4], 1.8, 0.7, ramp("#c07c10"));
      // 前脚の鉤爪
      for (const sg of [-1, 1]) {
        const lift = paw * sg * 2.6;
        S.tube([6, sg * 5.6, 31], [13, sg * 6.4, 25 + lift * 0.5], 3.6, 2.4, white);
        S.tube([13, sg * 6.4, 25 + lift * 0.5], [20, sg * 6.4, 28 + lift], 2.2, 1.8, gold);
        for (let c = -1; c <= 1; c++) S.chain([[20, sg * 6.4, 28 + lift], [23.4, sg * 6.4 + c * 2.6, 27.4 + lift], [24.2, sg * 6.4 + c * 3, 24.8 + lift]], 1.2, 0.6, c ? gold : ramp("#c07c10"));
      }
      wing(-1);
    });
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hippogriff_iso;
},
function(){
const golden_pagoda_iso = (() => {
  // 黄金の仏塔　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 40, OY = 54, K = 0.791;
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const gold = ramp("#f0b41e"), goldHi = ramp("#ffe476", 0.45), goldD = ramp("#c47c10"), stone = ramp("#dcdce8", 0.45), stoneD = ramp("#a9a9c0", 0.5);
  const white = hex("#ffffff"), pale = hex("#fff0a0");

  function build(t, ph) {
    const sweep = -40 + 100 * (t % 48) / 48;
    const shine = (base) => (lx, ly, lz) => (Math.abs(lz * 0.8 + (lx - ly) * 0.6 - sweep) < 2.6 ? goldHi : base);
    // 白い基壇
    const panel = (lx, ly, lz, nx, ny, nz) => (nz < 0.5 && lz > 1.4 && lz < 4.6 && (Math.floor((lx + ly + 60) / 4) % 2) ? stoneD : stone);
    S.box(0, 0, 3, 21, 21, 3, stone, panel);
    S.box(0, 0, 7.6, 17, 17, 1.6, stone, (lx, ly, lz, nx, ny, nz) => (nz < 0.5 && lz < 7.4 ? gold : stone));
    // 四隅の小塔
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const x = sx * 15, y = sy * 15, z = sx + sy > -1 || sx !== sy ? 9 : 9;
      S.cyl(x, y, z, z + 2.4, 3.6, 3.6, goldD);
      S.cyl(x, y, z + 2.4, z + 12, 3.2, 0.3, gold, shine(gold));
      S.ball([x, y, z + 12.6], 1, goldHi);
    }
    // 塔身（鐘形）
    S.cyl(0, 0, 9, 12.4, 13.4, 13.4, gold, shine(gold));
    S.cyl(0, 0, 12.4, 15, 12, 11.4, goldD);
    S.cyl(0, 0, 15, 24, 11, 8, gold, shine(gold));
    S.ell(0, 0, 24, 8, 8, 6, gold, shine(gold));
    S.cyl(0, 0, 15.4, 16.6, 11.6, 11.2, goldHi);
    S.cyl(0, 0, 29, 31.4, 5.4, 5.4, goldD);
    S.cyl(0, 0, 31.4, 46, 4.2, 1, gold, shine(gold));
    for (let k = 0; k < 4; k++) S.cyl(0, 0, 33 + k * 3.2, 34.2 + k * 3.2, 5 - k * 0.8, 4.8 - k * 0.8, goldHi);
    S.cyl(0, 0, 46, 52, 0.9, 0.5, goldD);
    S.ball([0, 0, 48.4], 2, goldHi);
    S.ball([0, 0, 52.4], 1.3, goldHi);
    // 鈴飾り
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.2, c = Math.cos(a), s = Math.sin(a);
      const d = Math.sin(ph * 2 + k * 1.3) * 1.3;
      const top = [c * 13.6, s * 13.6, 14], bot = [c * 14.2 - d * s, s * 14.2 + d * c, 11];
      S.line(top, bot, goldD[0], 3);
      S.ball(bot, 1.5, goldHi);
    }
    // 金の面のきらめき
    const glints = [[8, 7, 21, 0], [6, -3, 30, 16], [2, 10, 13, 32]];
    for (const [x, y, z, at] of glints) {
      const u = (t - at + 48) % 48;
      if (u < 8) S.spark([x, y, z], u < 2 || u > 5 ? 1 : 2, white, pale);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return golden_pagoda_iso;
},
function(){
const yaoya_greengrocer_iso = (() => {
  // 町の八百屋　12fps・48コマ（2:1アイソメ立体）
  const size = 80, OX = 40, OY = 59, K = 0.81;
  const N = 48, TAU = Math.PI * 2;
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
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, edgeGap = 7;
  function world(p) { return curM ? plus(mv(curM, p), curT) : p; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }

  // 部品を置く道具。+X=右下、+Y=左下、+Z=上
  const S = {
    with(M, pivot, move, draw) {
      const oM = curM, oT = curT, p = pivot || [0, 0, 0];
      const tl = plus(sub(p, mv(M, p)), move || [0, 0, 0]);
      curT = oM ? plus(mv(oM, tl), oT) : tl;
      curM = oM ? mul(oM, M) : M;
      draw();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    slab(pts, th, mat, pat) { // 同じ平面上の凸多角形に厚みを付けた板・柱
      const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      let c = [0, 0, 0];
      for (const p of pts) c = plus(c, p);
      c = [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
      const d = dot3(n, pts[0]);
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], th / 2 - d];
      let r = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let m = norm(cross(sub(pts[(i + 1) % pts.length], p), n));
        if (dot3(m, sub(c, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
        r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      }
      add(0, { pl, c, r: r + th / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱。pat の lz は a からの距離
      const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]), w = norm(d);
      const u = norm(cross(Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.with([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], null, a, () => S.cyl(0, 0, 0, len, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]); seg.push(Math.hypot(d[0], d[1], d[2])); tot += seg[i]; }
      const n = Math.max(1, Math.round(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    line(a, b, color, bias) { lines.push([world(a), world(b), color, bias || 0]); },
    proj(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    spark(p, r, c1, c2, dx, dy) { const q = S.proj(p); sparks.push([q[0] + (dx || 0), q[1] + (dy || 0), r, c1, c2 || c1]); }
  };

  const LX = -0.256, LY = 0.512, LZ = 0.82; // 上面＝明、左面＝中、右面＝暗
  function shade(l) { return l > 0.92 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s = -1e30;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = (q[5] - q[4]) / (q[3] - q[2]);
      for (let e = 2; e <= 3; e++) {
        const v = (q[e] - oz) / dz, x = ux + v * dx, y = uy + v * dy, r = q[e + 2];
        if (x * x + y * y <= r * r && v > s) { s = v; hnx = 0; hny = 0; hnz = e === 3 ? 1 : -1; }
      }
      const w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D >= 0 && Math.abs(A) > 1e-9) {
        for (let e = -1; e <= 1; e += 2) {
          const v = (-B + e * Math.sqrt(D)) / A, z = oz + v * dz;
          if (v <= s || z < q[2] || z > q[3]) continue;
          const x = ux + v * dx, y = uy + v * dy, r = q[4] + kk * (z - q[2]);
          if (r < 0) continue;
          const l = Math.hypot(x, y, kk * r) || 1;
          s = v; hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
      }
      if (s < -1e29) return false;
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias] of lines) {
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(ax + (bx - ax) * k), y = Math.floor(ay + (by - ay) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + bias;
        if (d <= dep[i]) continue;
        dep[i] = d; oid[i] = -1; col[i] = color; lin[i] = color;
      }
    }
    // 輪郭：外周と、手前の部品の縁
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + edgeGap, o = oid[i];
          const edge = (j) => col[j] && oid[j] !== o && dep[j] > d;
          px[i] = o > 0 && (edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size)) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const [qx, qy, r, c1, c2] of sparks) {
      for (let k = -r; k <= r; k++) {
        for (let e = 0; e < 2; e++) {
          const x = qx + (e ? 0 : k), y = qy + (e ? k : 0);
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 0 ? c2 : c1;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#b4753a"), woodD = ramp("#7a4a2a"), wall = ramp("#8a5a34"), floor = ramp("#c9b290", 0.45);
  const green = ramp("#1e7c3a"), cream = ramp("#f6efd8", 0.4), tomato = ramp("#e23a2c"), cabbage = ramp("#7cc84a"), eggp = ramp("#6a3a90");
  const carrot = ramp("#f2801c"), banana = ramp("#f8d42c", 0.4), orange = ramp("#fca11c"), daikon = ramp("#f8f6ee", 0.35);

  function build(t, ph) {
    const sw = Math.sin(ph);
    S.box(0, 0, 1, 23, 14, 1, floor);
    // 奥の壁と柱
    S.box(0, -12, 21, 21, 1.4, 19, wall, (lx, ly, lz) => (Math.floor((lx + 30) / 5) % 2 ? wall : woodD));
    for (const x of [-20.6, 20.6]) {
      S.box(x, -11, 21, 1.6, 1.6, 19, woodD);
      S.box(x, 3.6, 20, 1.4, 1.4, 19, wood);
    }
    // 奥の棚
    for (const z of [17, 28]) {
      S.box(0, -8, z, 19, 3, 0.9, wood);
      for (let k = 0; k < 8; k++) {
        const x = -16 + k * 4.6, m = z > 20 ? [cabbage, cabbage, carrot, tomato][k >> 1] : [tomato, eggp, orange, cabbage][k >> 1];
        S.ball([x, -7.4, z + 3], 2.4, m);
      }
    }
    // 手前の木箱と野菜
    const crate = (cx, cy, z, hx) => {
      S.box(cx, cy, z + 3.4, hx, 4.6, 3.4, wood, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? woodD : Math.abs(lz - z - 3.4) < 0.6 ? woodD : wood));
    };
    const pile = (cx, cy, z, mat, r, leaf) => {
      for (const [dx, dy, dz] of [[-3.6, -1.6, 0], [0, -1.8, 0.4], [3.6, -1.6, 0], [-2, 2, 0], [2, 2, 0], [0, 0, 2.6]]) {
        S.ball([cx + dx, cy + dy, z + dz], r, mat);
        if (leaf) S.ball([cx + dx, cy + dy, z + dz + r], 0.8, green);
      }
    };
    crate(-13.6, 5, 2, 6.4); pile(-13.6, 5, 9.6, tomato, 2.3, true);
    crate(0, 5, 2, 6.4); pile(0, 5, 9.4, cabbage, 2.7);
    crate(13.6, 5, 2, 6.4);
    for (let k = 0; k < 4; k++) S.tube([8.8 + k * 3.2, 0.6, 10.4], [9.8 + k * 3.2, 9, 11], 1.7, 1.5, eggp);
    for (let k = 0; k < 4; k++) S.tube([-18 + k * 2.6, 11, 4], [-17 + k * 2.6, 17, 3], 1.7, 0.5, carrot);
    for (let k = 0; k < 4; k++) S.ball([-17.6 + k * 2.7, 10.4, 5.2], 0.9, green);
    for (let k = 0; k < 3; k++) S.chain([[-4 + k, 12, 3 + k * 1.4], [1, 14.6, 2.6 + k * 1.4], [6 - k, 12, 4 + k * 1.4]], 1.4, 1.2, banana);
    for (const [x, y, z] of [[11, 12, 4], [15.4, 12, 4], [13.2, 11.6, 7.4], [19.4, 11.4, 4]]) S.ball([x, y, z], 2.3, orange);
    // 縞の庇と、ひらめく裾
    for (let k = 0; k < 8; k++) {
      const x0 = -24 + k * 6, x1 = x0 + 6, m = k % 2 ? cream : green;
      S.slab([[x0, -13, 45], [x1, -13, 45], [x1, 5, 39], [x0, 5, 39]], 1.6, m);
      const d = Math.sin(ph * 2 - k * 0.9);
      S.slab([[x0, 5.2, 39.4], [x1, 5.2, 39.4], [x1, 6 + d, 36], [x0 + 3, 6.4 + d * 1.3, 34.4 + d * 0.5], [x0, 6 + d, 36]], 0.9, m);
    }
    // 屋根の看板（大根の絵）
    S.box(0, -12, 46.6, 12, 1.2, 4.4, wood, (lx, ly, lz) => (Math.abs(lx) > 10.6 || Math.abs(lz - 46.6) > 3.2 ? woodD : wood));
    S.tube([-6, -10.4, 46.4], [4, -10.4, 46.4], 2.4, 1.2, daikon);
    for (const d of [-1.8, 0.4, 2.4]) S.tube([-6, -10.4, 46.4], [-10, -10.4, 46.4 + d], 1, 0.6, green);
    // 吊り籠
    const bx = 22 + sw * 0.6, by = 9 + sw * 2.4;
    S.line([21, 5, 39], [bx, by, 23], woodD[0], 2);
    S.cyl(bx, by, 17, 22, 3, 4.6, wood, (lx, ly, lz) => (Math.floor(lz) % 2 ? wood : woodD));
    for (const d of [-2, 2]) S.ball([bx + d, by - d * 0.4, 23], 2, tomato);
    S.ball([bx, by + 0.6, 23.8], 2, orange);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return yaoya_greengrocer_iso;
}
]);
